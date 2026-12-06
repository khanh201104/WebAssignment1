const AuditLog = require("../models/AuditLog");

async function logAction({ req, actor, action, targetType = null, targetId = null, detail = "" }) {
  try {
    const user = actor || req?.user || null;
    await AuditLog.create({
      actorId: user?._id || null,
      actorEmail: user?.email || null,
      actorName: user?.fullName || null,
      action,
      targetType,
      targetId: targetId ? String(targetId) : null,
      detail,
      ip: req?.ip || req?.socket?.remoteAddress || null,
    });
  } catch (err) {
    console.error("AuditLog Error:", err.message);
  }
}

module.exports = { logAction };
