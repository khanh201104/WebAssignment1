const crypto = require("crypto");
const express = require("express");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", requirePermission("permissions:read"), async (req, res) => {
  const filter = {};
  if (req.query.resource) filter.resource = String(req.query.resource).trim();
  const items = await Permission.find(filter).sort({ resource: 1, code: 1 });
  const data = items.map((p) => ({
    code: p.code,
    resource: p.resource,
    action: p.action,
    description: p.description,
  }));
  const body = { data, meta: { totalItems: data.length } };
  const etag = `"${crypto.createHash("sha256").update(JSON.stringify(body)).digest("hex")}"`;
  res.set("ETag", etag);
  res.set("Cache-Control", "private, must-revalidate");
  if (req.get("If-None-Match") === etag) return res.status(304).end();
  res.json(body);
});

module.exports = router;
