const express = require("express");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const User = require("../models/User");
const { authenticate, requirePermission } = require("../middleware/auth");
const { missingPermissions } = require("../utils/rbac");
const { fail, detail, notAllowedFields, isObjectId, parsePaging, parseSort, escapeRegex, pageMeta, roleView, userView } = require("../utils/http");
const { logAction } = require("../utils/audit");

const router = express.Router();
router.use(authenticate);

// Số người dùng (chưa bị xóa) đang mang role
const countUsers = (roleId) => User.countDocuments({ roles: roleId, status: { $ne: "deleted" } });

// Kiểm tra mảng mã quyền: đúng kiểu và tồn tại trong danh mục
async function checkPermissionList(perms) {
  if (!Array.isArray(perms) || !perms.every((p) => typeof p === "string"))
    return { status: 400, code: "VALIDATION_ERROR", details: [detail("permissions", "INVALID_TYPE", "permissions phải là mảng mã quyền.")] };
  const known = new Set((await Permission.find({ code: { $in: perms } })).map((p) => p.code));
  const unknown = perms.filter((p) => !known.has(p));
  if (unknown.length)
    return { status: 400, code: "PERMISSION_NOT_FOUND", details: unknown.map((p) => detail("permissions", "NOT_FOUND", `Quyền '${p}' không tồn tại.`)) };
  return null;
}

async function loadRole(req, res, next) {
  const { roleId } = req.params;
  const role = isObjectId(roleId) ? await Role.findById(roleId) : null;
  if (!role) return fail(res, 404, "ROLE_NOT_FOUND", "Không tìm thấy vai trò.");
  req.role = role;
  next();
}

router.get("/", requirePermission("roles:read"), async (req, res) => {
  const q = req.query;
  const details = [];
  const { page, limit } = parsePaging(q, details);
  const sort = parseSort(q.sort || "name", ["name", "code", "createdAt"], details);
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = {};
  if (q.q && String(q.q).trim()) {
    const re = { $regex: escapeRegex(String(q.q).trim()), $options: "i" };
    filter.$or = [{ name: re }, { code: re }];
  }

  const [roles, totalItems] = await Promise.all([
    Role.find(filter).sort({ ...sort, _id: 1 }).skip((page - 1) * limit).limit(limit),
    Role.countDocuments(filter),
  ]);
  const counts = await Promise.all(roles.map((r) => countUsers(r._id)));
  res.json({ data: roles.map((r, i) => roleView(r, counts[i])), meta: pageMeta(page, limit, totalItems) });
});

router.post("/", requirePermission("roles:create"), async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["code", "name", "description", "permissions"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const perms = body.permissions === undefined ? [] : body.permissions;
  const permErr = await checkPermissionList(perms);
  if (permErr) return fail(res, permErr.status, permErr.code, "Danh sách quyền không hợp lệ.", permErr.details);

  const uniquePerms = [...new Set(perms)];
  const missing = missingPermissions(uniquePerms, req.permissions);
  if (missing.length) {
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể cấp quyền mà bạn không có: ${missing.join(", ")}.`);
  }

  if (body.code && (await Role.exists({ code: String(body.code).trim() }))) {
    return fail(res, 409, "ROLE_CODE_EXISTS", "Mã vai trò đã tồn tại.");
  }

  const role = await Role.create({
    code: body.code,
    name: body.name,
    description: body.description === undefined || body.description === "" ? null : body.description,
    permissions: uniquePerms,
  });
  await logAction({ req, action: "roles.create", targetType: "Role", targetId: role._id, detail: role.code });
  res.status(201).location(`${req.baseUrl}/${role._id}`).json(roleView(role, 0));
});

router.get("/:roleId", requirePermission("roles:read"), loadRole, async (req, res) => {
  const count = await countUsers(req.role._id);
  res.json(roleView(req.role, count));
});

router.patch("/:roleId", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["name", "description"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  if ("name" in body) req.role.name = body.name;
  if ("description" in body) req.role.description = body.description === "" ? null : body.description;
  await req.role.save();
  const count = await countUsers(req.role._id);
  await logAction({ req, action: "roles.update", targetType: "Role", targetId: req.role._id, detail: req.role.code });
  res.json(roleView(req.role, count));
});

router.delete("/:roleId", requirePermission("roles:delete"), loadRole, async (req, res) => {
  if (req.role.isSystem) return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể xóa vai trò hệ thống.");
  const used = await countUsers(req.role._id);
  if (used > 0) return fail(res, 409, "ROLE_IN_USE", `Không thể xóa vai trò đang được gán cho ${used} người dùng.`);
  await req.role.deleteOne();
  await logAction({ req, action: "roles.delete", targetType: "Role", targetId: req.role._id, detail: req.role.code });
  res.status(204).end();
});

router.get("/:roleId/permissions", requirePermission("roles:read"), loadRole, async (req, res) => {
  const perms = await Permission.find({ code: { $in: req.role.permissions } }).sort({ resource: 1, code: 1 });
  const data = perms.map((p) => ({ code: p.code, resource: p.resource, action: p.action, description: p.description }));
  res.json({ data, meta: { totalItems: data.length } });
});

router.put("/:roleId/permissions", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["permissions"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const permErr = await checkPermissionList(body.permissions);
  if (permErr) return fail(res, permErr.status, permErr.code, "Danh sách quyền không hợp lệ.", permErr.details);

  if (req.role.isSystem) return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể thay đổi bộ quyền của vai trò hệ thống.");

  const nextPerms = [...new Set(body.permissions)];
  const oldSet = new Set(req.role.permissions);
  const nextSet = new Set(nextPerms);
  const added = nextPerms.filter((p) => !oldSet.has(p));
  const removed = req.role.permissions.filter((p) => !nextSet.has(p));
  const missing = missingPermissions([...added, ...removed], req.permissions);
  if (missing.length) {
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể thay đổi quyền mà bạn không có: ${missing.join(", ")}.`);
  }

  req.role.permissions = nextPerms;
  await req.role.save();
  const count = await countUsers(req.role._id);
  await logAction({ req, action: "roles.permissions_update", targetType: "Role", targetId: req.role._id, detail: req.role.code });
  res.json(roleView(req.role, count));
});

router.get("/:roleId/users", requirePermission("roles:read", "users:read"), loadRole, async (req, res) => {
  const q = req.query;
  const details = [];
  const { page, limit } = parsePaging(q, details);
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = { roles: req.role._id, status: { $ne: "deleted" } };
  const [items, totalItems] = await Promise.all([
    User.find(filter).sort({ fullName: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).populate("roles"),
    User.countDocuments(filter),
  ]);
  res.json({ data: items.map(userView), meta: pageMeta(page, limit, totalItems) });
});

module.exports = router;
