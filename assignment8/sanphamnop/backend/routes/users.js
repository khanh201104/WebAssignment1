const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Role = require("../models/Role");
const { authenticate, requirePermission } = require("../middleware/auth");
const { missingPermissions, isLastSuperAdmin } = require("../utils/rbac");
const { fail, detail, notAllowedFields, isObjectId, parsePaging, parseSort, escapeRegex, pageMeta, userView, roleSummary } = require("../utils/http");
const { logAction } = require("../utils/audit");

const router = express.Router();
router.use(authenticate); // mọi endpoint dưới đây đều cần đăng nhập

// Middleware nạp user theo :userId (bỏ qua user đã xóa mềm)
async function loadUser(req, res, next) {
  const { userId } = req.params;
  const user = isObjectId(userId)
    ? await User.findOne({ _id: userId, status: { $ne: "deleted" } }).populate("roles")
    : null;
  if (!user) return fail(res, 404, "USER_NOT_FOUND", "Không tìm thấy người dùng.");
  req.target = user;
  next();
}

async function loadRole(req, res, next) {
  const { roleId } = req.params;
  const role = isObjectId(roleId) ? await Role.findById(roleId) : null;
  if (!role) return fail(res, 404, "ROLE_NOT_FOUND", "Không tìm thấy vai trò.");
  req.role = role;
  next();
}

router.get("/", requirePermission("users:read"), async (req, res) => {
  const q = req.query;
  const details = [];
  const { page, limit } = parsePaging(q, details);
  const sort = parseSort(q.sort || "-createdAt", ["fullName", "email", "createdAt", "lastLoginAt"], details);
  if (q.status && !["active", "locked"].includes(q.status)) details.push(detail("status", "INVALID_VALUE", "status phải là active hoặc locked."));
  if (q.roleId && !isObjectId(q.roleId)) details.push(detail("roleId", "INVALID_VALUE", "roleId không hợp lệ."));
  if (q.q !== undefined && String(q.q).trim().length > 0 && String(q.q).trim().length < 2) {
    details.push(detail("q", "INVALID_VALUE", "Từ khóa tìm kiếm phải có ít nhất 2 ký tự."));
  }
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = { status: q.status || { $ne: "deleted" } };
  if (q.roleId) filter.roles = q.roleId; // mảng chứa phần tử roleId
  if (q.q && String(q.q).trim().length >= 2) {
    const re = { $regex: escapeRegex(String(q.q).trim()), $options: "i" };
    filter.$or = [{ fullName: re }, { email: re }];
  }

  const [items, totalItems] = await Promise.all([
    User.find(filter).sort({ ...sort, _id: 1 }).skip((page - 1) * limit).limit(limit).populate("roles"),
    User.countDocuments(filter),
  ]);
  res.json({ data: items.map(userView), meta: pageMeta(page, limit, totalItems) });
});

const PASSWORD_RE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

router.post("/", requirePermission("users:create"), async (req, res) => {
  const body = req.body || {};
  // 1. Allow-list: chỉ nhận các trường này
  const details = notAllowedFields(body, ["email", "fullName", "phone", "password", "roleIds"]);
  if (!body.password) details.push(detail("password", "REQUIRED", "Mật khẩu không được để trống."));
  else if (!PASSWORD_RE.test(body.password)) details.push(detail("password", "WEAK_PASSWORD", "Mật khẩu tối thiểu 8 ký tự, có chữ hoa, chữ số và ký tự đặc biệt."));
  if (body.roleIds !== undefined) {
    if (!Array.isArray(body.roleIds)) details.push(detail("roleIds", "INVALID_TYPE", "roleIds phải là mảng ObjectId."));
    else if (body.roleIds.some((id) => !isObjectId(id))) details.push(detail("roleIds", "INVALID_VALUE", "roleIds chứa ID không hợp lệ."));
  }
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  // 2. Vai trò: có roleIds -> cần roles:assign, mọi role phải tồn tại, không vượt quyền người gọi
  let roles = [];
  const roleIds = [...new Set((body.roleIds || []).map(String))];
  if (roleIds.length) {
    if (!req.permissions.has("roles:assign")) return fail(res, 403, "FORBIDDEN", "Gán role khi tạo người dùng cần quyền roles:assign.");
    roles = await Role.find({ _id: { $in: roleIds } });
    if (roles.length !== roleIds.length) return fail(res, 400, "ROLE_NOT_FOUND", "Có role không tồn tại trong roleIds.");
    const missing = missingPermissions(roles.flatMap((r) => r.permissions), req.permissions);
    if (missing.length) {
      return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể gán vai trò vượt quyền của bạn (thiếu: ${missing.join(", ")}).`);
    }
  } else {
    roles = await Role.find({ code: "member" }); // mặc định
  }

  // 3. Email trùng -> 409 (kiểm tra trước để trả lỗi rõ ràng; unique index là lưới an toàn)
  if (body.email && (await User.exists({ email: String(body.email).trim().toLowerCase() })))
    return fail(res, 409, "EMAIL_ALREADY_EXISTS", "Email đã được sử dụng.");

  // 4. Tạo – lỗi validation của schema được error handler chuyển thành 400
  const user = await User.create({
    email: body.email,
    fullName: body.fullName,
    phone: body.phone === "" ? null : (body.phone ?? null),
    passwordHash: await bcrypt.hash(String(body.password), 10),
    roles: roles.map((r) => r._id),
  });
  await user.populate("roles");
  await logAction({ req, action: "users.create", targetType: "User", targetId: user._id, detail: user.email });
  res.status(201).location(`${req.baseUrl}/${user._id}`).json(userView(user));
});

router.get("/:userId", requirePermission("users:read"), loadUser, (req, res) => res.json(userView(req.target)));

router.patch("/:userId", requirePermission("users:update"), loadUser, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["fullName", "phone", "email", "status"]);
  if ("status" in body && !["active", "locked"].includes(body.status)) {
    details.push(detail("status", "INVALID_VALUE", "status phải là active hoặc locked."));
  }
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  if (body.status === "locked") {
    if (String(req.target._id) === String(req.user._id)) {
      return fail(res, 403, "SELF_ACTION_FORBIDDEN", "Không thể tự khóa tài khoản của chính mình.");
    }
    if (await isLastSuperAdmin(req.target)) {
      return fail(res, 409, "LAST_SUPER_ADMIN", "Phải còn ít nhất 1 người dùng active mang vai trò super-admin.");
    }
  }

  if ("email" in body && body.email !== undefined) {
    const normalizedEmail = String(body.email).trim().toLowerCase();
    if (await User.exists({ _id: { $ne: req.target._id }, email: normalizedEmail })) {
      return fail(res, 409, "EMAIL_ALREADY_EXISTS", "Email đã được sử dụng.");
    }
  }

  for (const k of ["fullName", "phone", "email", "status"]) {
    if (k in body) {
      req.target[k] = k === "phone" && body[k] === "" ? null : body[k];
    }
  }
  await req.target.save(); // save() chạy lại validator của schema
  await logAction({ req, action: "users.update", targetType: "User", targetId: req.target._id, detail: Object.keys(body).join(",") });
  res.json(userView(req.target));
});

router.delete("/:userId", requirePermission("users:delete"), loadUser, async (req, res) => {
  if (String(req.target._id) === String(req.user._id)) {
    return fail(res, 403, "SELF_ACTION_FORBIDDEN", "Không thể tự xóa tài khoản của chính mình.");
  }
  if (await isLastSuperAdmin(req.target)) {
    return fail(res, 409, "LAST_SUPER_ADMIN", "Phải còn ít nhất 1 người dùng active mang vai trò super-admin.");
  }
  req.target.status = "deleted";
  await req.target.save();
  await logAction({ req, action: "users.delete", targetType: "User", targetId: req.target._id, detail: req.target.email });
  res.status(204).end();
});

router.get("/:userId/roles", requirePermission("users:read"), loadUser, (req, res) => {
  const data = (req.target.roles || []).filter((r) => r && r.code).map(roleSummary);
  res.json({ data, meta: { totalItems: data.length } });
});

router.get("/:userId/permissions", requirePermission("users:read"), loadUser, (req, res) => {
  const sourceMap = new Map();
  for (const r of req.target.roles || []) {
    if (!r || !r.code) continue;
    const summary = roleSummary(r);
    for (const p of r.permissions || []) {
      if (!sourceMap.has(p)) sourceMap.set(p, []);
      sourceMap.get(p).push(summary);
    }
  }
  const data = [...sourceMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([code, sources]) => ({ code, sources }));
  res.json({ data, meta: { totalItems: data.length } });
});

// PUT /users/:userId/roles/:roleId — idempotent
router.put("/:userId/roles/:roleId", requirePermission("roles:assign"), loadUser, loadRole, async (req, res) => {
  const missing = missingPermissions(req.role.permissions, req.permissions);
  if (missing.length)
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể gán role '${req.role.code}' vì bạn không có quyền: ${missing.join(", ")}.`);
  await User.updateOne({ _id: req.target._id }, { $addToSet: { roles: req.role._id } }); // không tạo bản trùng
  await logAction({ req, action: "users.role_assign", targetType: "User", targetId: req.target._id, detail: req.role.code });
  res.status(204).end();
});

router.delete("/:userId/roles/:roleId", requirePermission("roles:assign"), loadUser, loadRole, async (req, res) => {
  if (String(req.target._id) === String(req.user._id)) {
    return fail(res, 403, "SELF_ACTION_FORBIDDEN", "Không thể tự gỡ vai trò của chính mình.");
  }
  const missing = missingPermissions(req.role.permissions, req.permissions);
  if (missing.length) {
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể gỡ role '${req.role.code}' vì bạn không có quyền: ${missing.join(", ")}.`);
  }
  if (req.role.code === "super-admin" && (await isLastSuperAdmin(req.target))) {
    return fail(res, 409, "LAST_SUPER_ADMIN", "Phải còn ít nhất 1 người dùng active mang vai trò super-admin.");
  }
  await User.updateOne({ _id: req.target._id }, { $pull: { roles: req.role._id } });
  await logAction({ req, action: "users.role_remove", targetType: "User", targetId: req.target._id, detail: req.role.code });
  res.status(204).end();
});

module.exports = router;
