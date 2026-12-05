const express = require("express");
const AuditLog = require("../models/AuditLog");
const { authenticate, requirePermission } = require("../middleware/auth");
const { fail, parsePaging, pageMeta } = require("../utils/http");

const router = express.Router();
router.use(authenticate);

router.get("/", requirePermission("users:read"), async (req, res) => {
  const details = [];
  const { page, limit } = parsePaging(req.query, details);
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = {};
  if (req.query.action && String(req.query.action).trim()) {
    filter.action = String(req.query.action).trim();
  }

  const [items, totalItems] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  const data = items.map((item) => ({
    id: String(item._id),
    actorId: item.actorId ? String(item.actorId) : null,
    actorEmail: item.actorEmail,
    actorName: item.actorName,
    action: item.action,
    targetType: item.targetType,
    targetId: item.targetId,
    detail: item.detail,
    ip: item.ip,
    createdAt: item.createdAt,
  }));
  res.json({ data, meta: pageMeta(page, limit, totalItems) });
});

module.exports = router;
