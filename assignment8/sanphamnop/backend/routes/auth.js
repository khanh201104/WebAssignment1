const crypto = require("crypto");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const RefreshToken = require("../models/RefreshToken");
const RevokedToken = require("../models/RevokedToken");
const { authenticate } = require("../middleware/auth");
const { fail, detail, notAllowedFields, userView } = require("../utils/http");
const { logAction } = require("../utils/audit");

const router = express.Router();
const ACCESS_TTL = Number(process.env.ACCESS_TOKEN_TTL || 3600);
const REFRESH_TTL = Number(process.env.REFRESH_TOKEN_TTL || 604800);
const PASSWORD_RE = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const failedLoginMap = new Map();

const sha256 = (v) => crypto.createHash("sha256").update(String(v)).digest("hex");

function pruneAttempts(key, now) {
  const list = (failedLoginMap.get(key) || []).filter((ts) => now - ts < LOGIN_WINDOW_MS);
  if (list.length) failedLoginMap.set(key, list);
  else failedLoginMap.delete(key);
  return list;
}

async function issueTokens(userId) {
  const accessToken = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: ACCESS_TTL });
  const refreshToken = crypto.randomBytes(40).toString("hex");
  await RefreshToken.create({
    userId,
    tokenHash: sha256(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL * 1000),
  });
  return { tokenType: "Bearer", accessToken, expiresIn: ACCESS_TTL, refreshToken };
}

router.post("/auth/tokens", async (req, res) => {
  const { grantType, email, password, refreshToken } = req.body || {};

  if (grantType === "refresh_token") {
    if (!refreshToken) {
      return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", [
        detail("refreshToken", "REQUIRED", "Thiếu refreshToken."),
      ]);
    }
    const stored = await RefreshToken.findOne({
      tokenHash: sha256(refreshToken),
      revoked: false,
      expiresAt: { $gt: new Date() },
    });
    if (!stored) return fail(res, 401, "INVALID_TOKEN", "Refresh token không hợp lệ hoặc đã hết hạn.");

    const user = await User.findOne({ _id: stored.userId, status: { $ne: "deleted" } });
    if (!user) return fail(res, 401, "INVALID_TOKEN", "Phiên đăng nhập không còn hiệu lực.");
    if (user.status === "locked") return fail(res, 403, "ACCOUNT_LOCKED", "Tài khoản đã bị khóa.");

    stored.revoked = true;
    await stored.save();
    const tokens = await issueTokens(user._id);
    await logAction({ req, actor: user, action: "auth.refresh", targetType: "User", targetId: user._id });
    res.set("Cache-Control", "no-store");
    return res.json(tokens);
  }

  const details = [];
  if (grantType !== "password") details.push(detail("grantType", "UNSUPPORTED", "grantType phải là 'password'."));
  if (!email) details.push(detail("email", "REQUIRED", "Thiếu email."));
  if (!password) details.push(detail("password", "REQUIRED", "Thiếu mật khẩu."));
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const normalizedEmail = String(email).trim().toLowerCase();
  const limitKey = `${normalizedEmail}|${req.ip || ""}`;
  const now = Date.now();
  const attempts = pruneAttempts(limitKey, now);
  if (attempts.length >= LOGIN_MAX_ATTEMPTS) {
    const retryAfter = Math.max(1, Math.ceil((attempts[0] + LOGIN_WINDOW_MS - now) / 1000));
    res.set("Retry-After", String(retryAfter));
    return fail(res, 429, "TOO_MANY_REQUESTS", "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau.");
  }

  const user = await User.findOne({ email: normalizedEmail, status: { $ne: "deleted" } }).select("+passwordHash");
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) {
    attempts.push(now);
    failedLoginMap.set(limitKey, attempts);
    await logAction({ req, actor: user || { email: normalizedEmail }, action: "auth.login_failed", targetType: "User", targetId: user?._id || null, detail: normalizedEmail });
    return fail(res, 401, "INVALID_CREDENTIALS", "Email hoặc mật khẩu không đúng.");
  }

  if (user.status === "locked") {
    await logAction({ req, actor: user, action: "auth.login_locked", targetType: "User", targetId: user._id });
    return fail(res, 403, "ACCOUNT_LOCKED", "Tài khoản đã bị khóa.");
  }

  failedLoginMap.delete(limitKey);
  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user._id);
  await logAction({ req, actor: user, action: "auth.login", targetType: "User", targetId: user._id });
  res.set("Cache-Control", "no-store");
  return res.json(tokens);
});

router.post("/auth/logout", authenticate, async (req, res) => {
  const tokenHash = sha256(req.accessToken);
  const expiresAt = req.tokenExp ? new Date(req.tokenExp * 1000) : new Date(Date.now() + ACCESS_TTL * 1000);
  await RevokedToken.updateOne({ tokenHash }, { $setOnInsert: { tokenHash, expiresAt } }, { upsert: true });
  if (req.body && req.body.refreshToken) {
    await RefreshToken.updateOne({ tokenHash: sha256(req.body.refreshToken) }, { revoked: true });
  }
  await logAction({ req, action: "auth.logout", targetType: "User", targetId: req.user._id });
  res.status(204).end();
});

router.get("/me", authenticate, (req, res) => {
  res.json({ ...userView(req.user), permissions: [...req.permissions].sort() });
});

router.patch("/me", authenticate, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["fullName", "phone"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  if ("fullName" in body) req.user.fullName = body.fullName;
  if ("phone" in body) req.user.phone = body.phone === "" ? null : body.phone;
  await req.user.save();
  await logAction({ req, action: "me.update", targetType: "User", targetId: req.user._id });
  res.json({ ...userView(req.user), permissions: [...req.permissions].sort() });
});

router.put("/me/password", authenticate, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["currentPassword", "newPassword"]);
  if (!body.currentPassword) details.push(detail("currentPassword", "REQUIRED", "Vui lòng nhập mật khẩu hiện tại."));
  if (!body.newPassword) details.push(detail("newPassword", "REQUIRED", "Mật khẩu mới không được để trống."));
  else if (!PASSWORD_RE.test(body.newPassword)) {
    details.push(detail("newPassword", "WEAK_PASSWORD", "Mật khẩu tối thiểu 8 ký tự, có chữ hoa, chữ số và ký tự đặc biệt."));
  }
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const user = await User.findById(req.user._id).select("+passwordHash");
  const ok = user && (await bcrypt.compare(String(body.currentPassword), user.passwordHash));
  if (!ok) {
    return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", [
      detail("currentPassword", "INVALID_VALUE", "Mật khẩu hiện tại không đúng."),
    ]);
  }

  user.passwordHash = await bcrypt.hash(String(body.newPassword), 10);
  await user.save();
  await RefreshToken.updateMany({ userId: user._id, revoked: false }, { revoked: true });
  await logAction({ req, action: "me.password_change", targetType: "User", targetId: user._id });
  res.status(204).end();
});

module.exports = router;
