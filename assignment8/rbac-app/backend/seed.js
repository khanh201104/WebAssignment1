require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");
const RefreshToken = require("./models/RefreshToken");
const RevokedToken = require("./models/RevokedToken");
const AuditLog = require("./models/AuditLog");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem role và quyền của role"],
  ["roles:create", "Tạo role"],
  ["roles:update", "Sửa role, thay bộ quyền của role"],
  ["roles:delete", "Xóa role"],
  ["roles:assign", "Gán / gỡ role cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({ code, resource: code.split(":")[0], action: code.split(":")[1], description }));

const ROLES = [
  { code: "super-admin", name: "Quản trị viên tối cao", description: "Toàn quyền quản trị hệ thống", isSystem: true, permissions: PERMISSIONS.map((p) => p.code) },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    description: "Quản lý danh sách người dùng và gán vai trò phù hợp",
    isSystem: true,
    permissions: ["users:read", "users:create", "users:update", "roles:read", "roles:assign", "permissions:read"],
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    description: "Xem danh sách người dùng, vai trò và danh mục quyền",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  {
    code: "member",
    name: "Thành viên",
    description: "Người dùng cơ bản, chỉ xem hồ sơ cá nhân",
    isSystem: true,
    permissions: [],
  },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Hỗ trợ xem danh sách người dùng và vai trò",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

const USERS = [
  { email: "20225001@sis.hust.edu.vn", fullName: "Nguyễn Minh Khánh", phone: "+84912345001", password: "Admin@2026", roles: ["super-admin"] },
  { email: "20225002@sis.hust.edu.vn", fullName: "Trần Thị Lan Anh", phone: "+84912345002", password: "Manager@2026", roles: ["user-manager"] },
  { email: "20225003@sis.hust.edu.vn", fullName: "Lê Hoàng Nam", phone: "+84912345003", password: "Auditor@2026", roles: ["auditor"] },
  { email: "20225004@sis.hust.edu.vn", fullName: "Phạm Quốc Bảo", phone: "+84912345004", password: "Member@2026", roles: ["member"] },
  { email: "20225005@sis.hust.edu.vn", fullName: "Đỗ Thị Thu Hà", phone: "+84912345005", password: "Member@2026", roles: ["tro-giang"] },
  { email: "an.nguyen@sis.hust.edu.vn", fullName: "Nguyễn Văn An", phone: "+84912345006", password: "Member@2026", roles: ["member"] },
  { email: "20225007@sis.hust.edu.vn", fullName: "Vũ Đức Anh", phone: "+84912345007", password: "Member@2026", roles: ["member"] },
  { email: "20225008@sis.hust.edu.vn", fullName: "Hoàng Thị Mai", phone: "+84912345008", password: "Member@2026", roles: ["member"] },
  { email: "20225009@sis.hust.edu.vn", fullName: "Bùi Quang Huy", phone: "+84912345009", password: "Member@2026", roles: ["member"] },
  { email: "20225010@sis.hust.edu.vn", fullName: "Đặng Ngọc Linh", phone: "+84912345010", password: "Member@2026", roles: ["member"] },
  { email: "20225011@sis.hust.edu.vn", fullName: "Nguyễn Thị Phương Thảo", phone: "+84912345011", password: "Member@2026", roles: ["tro-giang"] },
  { email: "20225012@sis.hust.edu.vn", fullName: "Trịnh Xuân Tùng", phone: "+84912345012", password: "Member@2026", status: "locked", roles: ["member"] },
  { email: "20225013@sis.hust.edu.vn", fullName: "Ngô Gia Bách", phone: "+84912345013", password: "Manager@2026", roles: ["user-manager"] },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([
    Permission.deleteMany({}),
    Role.deleteMany({}),
    User.deleteMany({}),
    RefreshToken.deleteMany({}),
    RevokedToken.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);
  await Promise.all([Permission.init(), Role.init(), User.init()]); // tạo unique index

  await Permission.insertMany(PERMISSIONS);
  const roles = await Role.insertMany(ROLES);
  const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

  const baseTime = Date.now() - USERS.length * 60000;
  for (let i = 0; i < USERS.length; i++) {
    const u = USERS[i];
    const ts = new Date(baseTime + (USERS.length - i) * 60000);
    await User.create({
      email: u.email,
      fullName: u.fullName,
      phone: u.phone ?? null,
      passwordHash: await bcrypt.hash(u.password, 10),
      status: u.status || "active",
      roles: u.roles.map((code) => roleId[code]),
      createdAt: ts,
      updatedAt: ts,
    });
  }
  console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role, ${USERS.length} người dùng.`);
  await mongoose.disconnect();
})();
