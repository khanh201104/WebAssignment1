// ==========================================================================
// SmartRoom Mini — Deep-Dive Dataset: REST/WS API & TV3 Source Code Anatomy
// 100% factual, extracted verbatim from repository files & real test runs.
// ZERO real passwords, tokens, or private keys stored here.
// ==========================================================================

window.DEEP_DIVE = {
  // ------------------------------------------------------------------------
  // 1. Token / Credential Taxonomy (4 types)
  // ------------------------------------------------------------------------
  tokenTypes: [
    {
      name: "JWT Access Token",
      where: "Header: X-Authorization: Bearer <JWT>",
      issuedBy: "POST /api/auth/login",
      usedBy: "TV3 (Postman/Python), TV4 (Web Dashboard REST & WS /api/ws)",
      scope: "Theo vai trò: SYS_ADMIN, TENANT_ADMIN, hoặc CUSTOMER_USER (cô lập theo từng Customer).",
      storage: "TV4 giữ trong bộ nhớ RAM (hoặc phiên ThingsBoard iframe); TV3 đọc biến cục bộ khi chạy script — KHÔNG commit Git.",
      ifInvalid: "Thiếu/hết hạn → HTTP 401 Unauthorized. Hợp lệ nhưng sai chủ sở hữu → HTTP 403 Forbidden."
    },
    {
      name: "Device Access Token",
      where: "MQTT CONNECT username (password để trống)",
      issuedBy: "GET /api/device/{id}/credentials",
      usedBy: "TV2 (ESP32 secrets.h), TV3 (script M2/M3/KB/sim)",
      scope: "Chỉ đại diện duy nhất 01 thiết bị (v1/devices/me/*); không gọi được REST API người dùng.",
      storage: "secrets.h (gitignored) & .env.runtime (gitignored). Log/ảnh che còn 8MqJ...wiKk qua mask_secret().",
      ifInvalid: "Broker MQTT trả return code rc=4 hoặc rc=5 (Not authorized)."
    },
    {
      name: "Activation Token",
      where: "Body JSON: {\"activateToken\":\"...\",\"password\":\"...\"}",
      issuedBy: "GET /api/user/{uid}/activationLink",
      usedBy: "TV3 (setup_thingsboard.py — hàm ensure_customer_user)",
      scope: "Dùng đúng 01 lần để kích hoạt tài khoản Customer không cần máy chủ email SMTP.",
      storage: "Chỉ sống trong RAM lúc chạy setup_thingsboard.py.",
      ifInvalid: "Token sai hoặc đã kích hoạt → API /api/noauth/activate trả 4xx."
    },
    {
      name: "X.509 v3 CA & PKCS#8 Key",
      where: "TLSv1.3 handshake (cổng MQTTS 8883)",
      issuedBy: "backend/certs/gen_certs.ps1 (OpenSSL)",
      usedBy: "Docker ThingsBoard (server.crt + server.key) & ESP32/Python (ca.crt)",
      scope: "Xác thực máy chủ theo SAN (IP LAN) & mã hóa AES-256-GCM toàn bộ kênh MQTT.",
      storage: "backend/certs/ (gitignored); chỉ ca.crt phát cho TV2. Khóa riêng *.key tuyệt đối giữ kín.",
      ifInvalid: "Thiếu CA / sai IP SAN → SSLCertVerificationError (Python) / rc=-2 (ESP32)."
    }
  ],

  // ------------------------------------------------------------------------
  // 2. Interactive Auth & RBAC Matrix Simulator
  // ------------------------------------------------------------------------
  rbacActors: [
    { id: "anon", label: "Không có JWT (Anonymous)", badge: "err" },
    { id: "other", label: "SmartRoom_Other (Non-Owner)", badge: "warn" },
    { id: "room1", label: "SmartRoom_Room1 (Owner)", badge: "ok" },
    { id: "tenant", label: "Tenant Admin", badge: "tv3" }
  ],
  rbacActions: [
    {
      id: "telemetry_get",
      label: "GET Telemetry 24h (limit=100)",
      endpoint: "GET /api/plugins/telemetry/DEVICE/{id}/values/timeseries",
      ref: "API-04 / 07 / 08",
      results: {
        anon: { code: 401, ms: "12.2 ms", cls: "err", why: "Thiếu header X-Authorization: Bearer <JWT> → Spring Security chặn trước khi vào controller." },
        other: { code: 403, ms: "17.6 ms", cls: "warn", why: "JWT hợp lệ nhưng customerId của SmartRoom_Other ≠ customerId chủ sở hữu SmartRoom_Node01." },
        room1: { code: 200, ms: "353.3 ms", cls: "ok", why: "Đúng chủ sở hữu! Trả JSON chuỗi thời gian temp/hum/light_pct/motion (NFR-03 ≤ 1500 ms)." },
        tenant: { code: 200, ms: "< 350 ms", cls: "ok", why: "Tenant Admin quản trị toàn bộ thiết bị trong tenant." }
      }
    },
    {
      id: "rpc_post",
      label: "POST Two-Way RPC setLight",
      endpoint: "POST /api/rpc/twoway/{id}",
      ref: "API-05 / 09",
      results: {
        anon: { code: 401, ms: "~12 ms", cls: "err", why: "Bắt buộc xác thực JWT trước khi gửi lệnh điều khiển phần cứng." },
        other: { code: 403, ms: "41.6 ms", cls: "warn", why: "Ngăn người lạ bật/tắt đèn, quạt hoặc tắt còi chống trộm phòng Room1!" },
        room1: { code: 200, ms: "106.8 ms", cls: "ok", why: "Chuyển tiếp xuống MQTTS 8883, ESP32 thực thi & trả {\"ok\":true,...} (NFR-01 ≤ 2000 ms)." },
        tenant: { code: 200, ms: "~110 ms", cls: "ok", why: "Tenant Admin có quyền gọi RPC xuống mọi thiết bị thuộc tenant." }
      }
    },
    {
      id: "alarm_get",
      label: "GET Danh sách Alarm",
      endpoint: "GET /api/alarm/DEVICE/{id}?pageSize=20&page=0",
      ref: "API-06",
      results: {
        anon: { code: 401, ms: "~12 ms", cls: "err", why: "Không JWT → chặn truy cập thông tin an ninh/cảnh báo phòng." },
        other: { code: 403, ms: "~18 ms", cls: "warn", why: "Không được xem cảnh báo xâm nhập (Intrusion) của hộ khác." },
        room1: { code: 200, ms: "45.7 ms", cls: "ok", why: "Trả phân trang JSON {data:[...], totalElements, hasNext}; Room1 có thể Ack/Clear." },
        tenant: { code: 200, ms: "~45 ms", cls: "ok", why: "Xem & quản trị mọi Alarm trong tenant." }
      }
    },
    {
      id: "shared_post",
      label: "POST Đổi ngưỡng (SHARED_SCOPE)",
      endpoint: "POST /api/plugins/telemetry/DEVICE/{id}/SHARED_SCOPE",
      ref: "TV4 Dashboard",
      results: {
        anon: { code: 401, ms: "~12 ms", cls: "err", why: "Chặn chỉnh sửa ngưỡng tự động hóa khi chưa đăng nhập." },
        other: { code: 403, ms: "~18 ms", cls: "warn", why: "Ngăn người lạ nâng temp_alarm lên 80°C để vô hiệu hóa báo quá nhiệt!" },
        room1: { code: 200, ms: "—", cls: "ok", why: "Lưu ngưỡng → ThingsBoard đẩy xuống TV2 (NVS) & Rule Chain đọc metadata.ss_temp_alarm." },
        tenant: { code: 200, ms: "—", cls: "ok", why: "Cập nhật ngưỡng dùng chung cho thiết bị." }
      }
    },
    {
      id: "device_create",
      label: "POST Tạo / Xóa thiết bị",
      endpoint: "POST /api/device | DELETE /api/device/{id}",
      ref: "KB-4 / M1",
      results: {
        anon: { code: 401, ms: "~10 ms", cls: "err", why: "Chưa xác thực." },
        other: { code: 403, ms: "~15 ms", cls: "warn", why: "CUSTOMER_USER không có quyền tạo/xóa tài nguyên thiết bị." },
        room1: { code: 403, ms: "~15 ms", cls: "warn", why: "Ngay cả chủ hộ Room1 cũng chỉ được đọc/điều khiển, KHÔNG tự tạo/xóa thiết bị." },
        tenant: { code: 200, ms: "—", cls: "ok", why: "Chỉ TENANT_ADMIN (ví dụ setup_thingsboard.py & test_adverse_burst.py) mới được phép." }
      }
    }
  ],

  // ------------------------------------------------------------------------
  // 3. Full 18-Endpoint Reference Catalog
  // ------------------------------------------------------------------------
  apiCatalog: [
    // Auth & RBAC
    { cat: "auth", method: "POST", path: "/api/auth/login", auth: "Public", caller: "TV3, TV4", desc: "Đăng nhập email/password, trả { token (JWT), refreshToken }.", params: "Body: {\"username\":\"...\",\"password\":\"...\"}", note: "Mật khẩu mặc định đã bị từ chối (HTTP 401) sau M1." },
    { cat: "auth", method: "POST", path: "/api/auth/changePassword", auth: "JWT", caller: "TV3 (M1)", desc: "Đổi mật khẩu tài khoản mặc định sysadmin, tenant, customer.", params: "Body: {\"currentPassword\":\"...\",\"newPassword\":\"...\"}", note: "Gọi trong harden_default_account() (setup_thingsboard.py L82)." },
    { cat: "auth", method: "GET", path: "/api/noauth/userPasswordPolicy", auth: "Public", caller: "Docker, TV3", desc: "Trả chính sách mật khẩu JSON (minimumLength...); dùng làm Healthcheck.", params: "Không có", note: "Phải kiểm tra có key 'minimumLength' tránh HTTP 200 rỗng khi mới boot." },
    { cat: "auth", method: "POST", path: "/api/noauth/activate", auth: "Activation", caller: "TV3 (M1)", desc: "Kích hoạt Customer user & đặt mật khẩu mà không cần SMTP server.", params: "Query: sendActivationMail=false | Body: {\"activateToken\":\"...\",\"password\":\"...\"}", note: "Token lấy từ GET /api/user/{uid}/activationLink." },

    // Telemetry & Attributes
    { cat: "data", method: "POST", path: "/api/entitiesQuery/find", auth: "JWT", caller: "TV4", desc: "Tìm UUID thiết bị theo tên chính xác 'SmartRoom_Node01' trong phạm vi tài khoản.", params: "entityFilter=DEVICE, keyFilters: name EQUAL SmartRoom_Node01", note: "Giúp Dashboard JSON TV4 KHÔNG cần hardcode UUID!" },
    { cat: "data", method: "GET", path: "/api/plugins/telemetry/DEVICE/{id}/values/timeseries", auth: "JWT (RBAC)", caller: "TV3, TV4", desc: "Truy vấn dữ liệu lịch sử theo cửa sổ thời gian UTC ms (có limit).", params: "keys=temp,hum,light_pct,motion & startTs & endTs & limit=100 & agg=NONE & orderBy=DESC|ASC & useStrictDataTypes=true", note: "API-04: 353,3ms ≤ 1500ms (NFR-03). reliability_summary dùng orderBy=ASC & limit=100000." },
    { cat: "data", method: "GET", path: "/api/plugins/telemetry/DEVICE/{id}/values/attributes/{scope}", auth: "JWT (RBAC)", caller: "TV4", desc: "Đọc thuộc tính theo scope: CLIENT_SCOPE, SHARED_SCOPE, hoặc SERVER_SCOPE.", params: "keys=light_on,fan_on,... (hoặc active,lastActivityTime)", note: "TV4 dùng CLIENT_SCOPE xác nhận trạng thái thật & SERVER_SCOPE xem Online/Offline." },
    { cat: "data", method: "POST", path: "/api/plugins/telemetry/DEVICE/{id}/SHARED_SCOPE", auth: "JWT (RBAC)", caller: "TV4", desc: "Lưu 5 ngưỡng tự động từ Web; ThingsBoard đẩy xuống ESP32 & Rule Chain.", params: "Body: {temp_fan_on, temp_fan_off, temp_alarm, light_th, timeout_s}", note: "Đã đồng nhất miền giá trị giữa thingsboard.ts & json_codec.cpp ở ebf0a59." },
    { cat: "data", method: "POST", path: "/api/plugins/telemetry/DEVICE/{id}/SERVER_SCOPE", auth: "JWT (Tenant)", caller: "TV3 (M1)", desc: "Cấu hình thuộc tính phía server (không gửi xuống thiết bị).", params: "Body: {\"inactivityTimeout\": 20000}", note: "Ngưỡng 20s để Dashboard tự báo Offline sau ~20–22s mất gói." },

    // RPC & Alarms
    { cat: "rpc", method: "POST", path: "/api/rpc/twoway/{id}", auth: "JWT (RBAC)", caller: "TV3, TV4", desc: "Gửi lệnh RPC hai chiều xuống ESP32 và chờ ACK trả về đồng bộ.", params: "Body: {\"method\":\"setLight|setFan|setAwayMode|setAutoMode|silenceBuzzer\",\"params\":true|false,\"timeout\":5000}", note: "API-05: 106,8ms ≤ 2000ms (NFR-01). Reply chuẩn: {\"ok\":true,\"method\":...,\"light_on\":...}." },
    { cat: "rpc", method: "GET", path: "/api/alarm/DEVICE/{id}", auth: "JWT (RBAC)", caller: "TV3, TV4", desc: "Lấy danh sách cảnh báo phân trang của thiết bị (Overheat, Intrusion).", params: "pageSize=10|20 & page=0 & sortProperty=createdTime & sortOrder=DESC", note: "Trạng thái: ACTIVE_UNACK, ACTIVE_ACK, CLEARED_UNACK, CLEARED_ACK." },
    { cat: "rpc", method: "POST", path: "/api/alarm/{alarmId}/{ack|clear}", auth: "JWT (RBAC)", caller: "TV4", desc: "Người dùng xác nhận đã đọc (ack) hoặc xóa thủ công (clear) cảnh báo.", params: "Path: alarmId (UUID của Alarm, KHÔNG phải Device ID)", note: "Tách biệt khỏi còi cục bộ: giữ BTN2 chỉ im còi, Alarm vẫn còn để theo dõi." },

    // Admin, WS & MQTT Device
    { cat: "sys", method: "GET", path: "/api/device/{id} & /credentials", auth: "JWT", caller: "TV3 (M1, KB-4)", desc: "Lấy thông tin thiết bị (kiểm tra RBAC 200/403/401) & đọc Device Access Token.", params: "Path: id (UUID)", note: "setup_thingsboard.py lưu token vào .env.runtime (gitignored), che log." },
    { cat: "sys", method: "POST / DEL", path: "/api/device", auth: "JWT (Tenant)", caller: "TV3 (M1, KB-4)", desc: "Tạo mới hoặc xóa thiết bị (dọn sạch 10 thiết bị SmartRoom_Burst_01..10).", params: "Body: {\"name\":\"...\",\"type\":\"SmartRoom_Profile\"}", note: "Trong KB-4 xóa nằm ở khối finally đảm bảo không để rác DB dù test lỗi." },
    { cat: "sys", method: "GET / POST", path: "/api/ruleChains & /api/ruleChain/metadata", auth: "JWT (Tenant)", caller: "TV3 (M2)", desc: "Đọc Root Rule Chain, cập nhật 18 node/17 kết nối & export JSON sạch.", params: "Body: {ruleChainId, firstNodeIndex:6, nodes, connections}", note: "Có thêm POST /api/ruleChain/testScript dùng để debug JS vs TBEL." },
    { cat: "sys", method: "WS", path: "/api/ws", auth: "JWT (authCmd)", caller: "TV4", desc: "WebSocket đẩy dữ liệu thời gian thực (Timeseries + Client + Server Attr).", params: "Send: {\"authCmd\":{\"cmdId\":0,\"token\":\"<JWT>\"},\"cmds\":[cmdId 1..3]}", note: "Tự reconnect Exponential Backoff 1s → 30s trong telemetry-stream.ts." },
    { cat: "sys", method: "MQTTS", path: "v1/devices/me/telemetry & attributes", auth: "Device Token", caller: "TV2, TV3 QA", desc: "Uplink đo 5s + Client Attr; Downlink nhận Shared Attr & response khi reconnect.", params: "TLSv1.3 port 8883, QoS 1, JSON schema v=1, ts=UTC ms", note: "Attributes request/1 lấy lại ngưỡng ngay sau khi ESP32 reconnect." },
    { cat: "sys", method: "MQTTS", path: "v1/devices/me/rpc/request/+ & response/$id", auth: "Device Token", caller: "TV2, TV3 QA", desc: "Kênh RPC 2 chiều MQTT phía thiết bị. json_codec.cpp hỗ trợ cả get* và set*.", params: "GET: getLight/Fan/AwayMode/AutoMode/State | SET: setLight/Fan/AwayMode/AutoMode | silenceBuzzer", note: "parse_onoff() chấp nhận bool/1/0/\"on\"/\"true\", từ chối rác tránh tắt nhầm!" }
  ],

  // ------------------------------------------------------------------------
  // 4. Complete 9/9 Postman Collection Details
  // ------------------------------------------------------------------------
  postmanSuite: [
    {
      id: "API-01", method: "POST", title: "Login Tenant Admin (Lấy JWT)",
      url: "{{base_url}}/api/auth/login", headers: "Content-Type: application/json",
      body: `{\n  "username": "{{admin_email}}",\n  "password": "{{admin_password}}"\n}`,
      resp: `{ "token": "<JWT_ADMIN>", "refreshToken": "<REFRESH>" }`,
      test: `pm.response.to.have.status(200);\npm.expect(json.token).to.be.a('string');\npm.environment.set('jwt_token', json.token);`,
      curl: `curl -X POST http://localhost:8080/api/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"tenant@thingsboard.org","password":"<TENANT_PW>"}'`,
      http: 200, ms: 110.7, note: "Lấy JWT quyền cao nhất để quản trị Profile/Device/Rule Chain."
    },
    {
      id: "API-02", method: "POST", title: "Login Customer Room1 (Owner)",
      url: "{{base_url}}/api/auth/login", headers: "Content-Type: application/json",
      body: `{\n  "username": "{{room1_email}}",\n  "password": "{{room1_password}}"\n}`,
      resp: `{ "token": "<JWT_ROOM1>", "refreshToken": "<REFRESH>" }`,
      test: `pm.response.to.have.status(200);\npm.environment.set('room1_jwt', json.token);`,
      curl: `curl -X POST http://localhost:8080/api/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"room1@smartroom.local","password":"<ROOM1_PW>"}'`,
      http: 200, ms: 137.3, note: "Chủ hộ sở hữu SmartRoom_Node01 (SmartRoom_Room1)."
    },
    {
      id: "API-03", method: "POST", title: "Login Customer Other (Non-Owner)",
      url: "{{base_url}}/api/auth/login", headers: "Content-Type: application/json",
      body: `{\n  "username": "{{other_email}}",\n  "password": "{{other_password}}"\n}`,
      resp: `{ "token": "<JWT_OTHER>", "refreshToken": "<REFRESH>" }`,
      test: `pm.response.to.have.status(200);\npm.environment.set('other_customer_jwt', json.token);`,
      curl: `curl -X POST http://localhost:8080/api/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"other@smartroom.local","password":"<OTHER_PW>"}'`,
      http: 200, ms: 115.9, note: "Tài khoản hàng xóm dùng để chứng minh cô lập RBAC 403 ở API-08/09."
    },
    {
      id: "API-04", method: "GET", title: "Get 24h Time-Series Telemetry (limit=100)",
      url: "{{base_url}}/api/plugins/telemetry/DEVICE/{{device_id}}/values/timeseries?keys=temp,hum,light_pct,motion&startTs={{start_ts}}&endTs={{end_ts}}&limit=100",
      headers: "X-Authorization: Bearer {{room1_jwt}}",
      body: "(Không có body — GET request; Pre-request script tự tính start_ts = now - 86400000)",
      resp: `{\n  "temp": [{ "ts": 1796708130834, "value": "27.59" }],\n  "hum":  [{ "ts": 1796708130834, "value": "60.95" }]\n}`,
      test: `pm.response.to.have.status(200);\npm.expect(pm.response.responseTime).to.be.below(1500); // NFR-03\npm.expect(data).to.be.an('object');`,
      curl: `curl "http://localhost:8080/api/plugins/telemetry/DEVICE/<UUID>/values/timeseries?keys=temp,hum,light_pct,motion&startTs=<START>&endTs=<END>&limit=100" \\\n  -H "X-Authorization: Bearer <JWT_ROOM1>"`,
      http: 200, ms: 353.3, note: "Đo thực tế 353,3 ms — nhanh hơn giới hạn NFR-03 (1500 ms) hơn 4,2 lần! Luôn có limit=100."
    },
    {
      id: "API-05", method: "POST", title: "Send Two-Way RPC (setLight)",
      url: "{{base_url}}/api/rpc/twoway/{{device_id}}",
      headers: "Content-Type: application/json\nX-Authorization: Bearer {{room1_jwt}}",
      body: `{\n  "method": "setLight",\n  "params": true,\n  "timeout": 5000\n}`,
      resp: `{ "ok": true, "method": "setLight", "light_on": true }`,
      test: `pm.response.to.have.status(200);\npm.expect(pm.response.responseTime).to.be.below(2000); // NFR-01`,
      curl: `curl -X POST http://localhost:8080/api/rpc/twoway/<UUID> \\\n  -H "Content-Type: application/json" \\\n  -H "X-Authorization: Bearer <JWT_ROOM1>" \\\n  -d '{"method":"setLight","params":true,"timeout":5000}'`,
      http: 200, ms: 106.8, note: "Đo thực tế 106,8 ms qua luồng MQTTS 8883 — nhanh hơn NFR-01 (2000 ms) ~18,7 lần!"
    },
    {
      id: "API-06", method: "GET", title: "Get Device Alarms (Room1 Owner)",
      url: "{{base_url}}/api/alarm/DEVICE/{{device_id}}?pageSize=20&page=0",
      headers: "X-Authorization: Bearer {{room1_jwt}}",
      body: "(Không có body — GET request)",
      resp: `{\n  "data": [{ "type": "Overheat", "severity": "MAJOR", "status": "CLEARED_UNACK" }],\n  "totalElements": 2, "hasNext": false\n}`,
      test: `pm.response.to.have.status(200);\npm.expect(json.data).to.be.an('array');`,
      curl: `curl "http://localhost:8080/api/alarm/DEVICE/<UUID>?pageSize=20&page=0" \\\n  -H "X-Authorization: Bearer <JWT_ROOM1>"`,
      http: 200, ms: 45.7, note: "Đảm bảo chủ hộ đọc được lịch sử cảnh báo quá nhiệt & xâm nhập."
    },
    {
      id: "API-07", method: "GET", title: "Security: Telemetry không kèm JWT (→ 401)",
      url: "{{base_url}}/api/plugins/telemetry/DEVICE/{{device_id}}/values/timeseries?keys=temp&limit=10",
      headers: "(Cố tình bỏ header X-Authorization)",
      body: "(Không có body)",
      resp: `{ "status": 401, "message": "Authentication failed", "errorCode": 10 }`,
      test: `pm.response.to.have.status(401);`,
      curl: `curl -i "http://localhost:8080/api/plugins/telemetry/DEVICE/<UUID>/values/timeseries?keys=temp&limit=10"`,
      http: 401, ms: 12.2, note: "Chứng minh API không mở công khai — thiếu JWT bị chặn ngay sau 12,2 ms!"
    },
    {
      id: "API-08", method: "GET", title: "Security: Other Customer GET Room1 (→ 403)",
      url: "{{base_url}}/api/plugins/telemetry/DEVICE/{{device_id}}/values/timeseries?keys=temp&limit=10",
      headers: "X-Authorization: Bearer {{other_customer_jwt}}",
      body: "(Không có body)",
      resp: `{ "status": 403, "message": "You don't have permission to perform this operation!", "errorCode": 20 }`,
      test: `pm.response.to.have.status(403);`,
      curl: `curl -i "http://localhost:8080/api/plugins/telemetry/DEVICE/<UUID>/values/timeseries?keys=temp&limit=10" \\\n  -H "X-Authorization: Bearer <JWT_OTHER>"`,
      http: 403, ms: 17.6, note: "Chứng minh cô lập dữ liệu giữa 2 hộ gia đình (OWASP I3)."
    },
    {
      id: "API-09", method: "POST", title: "Security: Other Customer RPC Room1 (→ 403)",
      url: "{{base_url}}/api/rpc/twoway/{{device_id}}",
      headers: "Content-Type: application/json\nX-Authorization: Bearer {{other_customer_jwt}}",
      body: `{\n  "method": "setLight",\n  "params": false,\n  "timeout": 3000\n}`,
      resp: `{ "status": 403, "message": "You don't have permission to perform this operation!", "errorCode": 20 }`,
      test: `pm.response.to.have.status(403);`,
      curl: `curl -i -X POST http://localhost:8080/api/rpc/twoway/<UUID> \\\n  -H "Content-Type: application/json" \\\n  -H "X-Authorization: Bearer <JWT_OTHER>" \\\n  -d '{"method":"setLight","params":false,"timeout":3000}'`,
      http: 403, ms: 41.6, note: "Ngăn điều khiển trái phép (tắt đèn/báo động phòng người khác)!"
    }
  ],

  // ------------------------------------------------------------------------
  // 5. 8 Tough API & JWT Viva Questions
  // ------------------------------------------------------------------------
  apiViva: [
    { q: "Tại sao ThingsBoard dùng header X-Authorization thay vì Authorization chuẩn?", a: "Đây là quy ước REST API mặc định của ThingsBoard CE (giá trị vẫn là 'Bearer <JWT>'). Trong WebSocket /api/ws, browser không set được custom header lúc handshake nên ThingsBoard nhận token trong khung JSON đầu tiên: {\"authCmd\":{\"cmdId\":0,\"token\":\"<JWT>\"}}." },
    { q: "Tại sao API-04 bắt buộc truyền startTs, endTs và limit=100 (thêm agg=NONE)?", a: "Tránh truy vấn không giới hạn kéo hàng trăm nghìn dòng dữ liệu 30 ngày làm chậm trình duyệt và quá tải PostgreSQL (NFR-03 ≤ 1500ms). Ở bản TV4 còn thêm orderBy=DESC rồi sort tăng dần ở client để luôn lấy đúng 100 điểm MỚI NHẤT." },
    { q: "Nếu chỉ gọi RPC oneway thay vì twoway thì có sao không?", a: "Có! RPC oneway chỉ báo broker đã nhận lệnh, KHÔNG biết ESP32 có thực sự bật đèn hay chưa. SmartRoom dùng /api/rpc/twoway/{id} (timeout 5000ms) VÀ TV4 còn đọc lại Client Attributes trước khi báo xác nhận trạng thái thật." },
    { q: "Vì sao test_api_security.py phải chạy thêm thread start_rpc_responder()?", a: "Để giả lập chính ESP32 đang nghe v1/devices/me/rpc/request/+ qua MQTTS 8883 và trả lời v1/devices/me/rpc/response/$req_id + cập nhật Client Attributes. Nhờ vậy API-05 đo được độ trễ vòng tròn thật (106,8 ms), không bị HTTP 408/504 timeout." },
    { q: "Lý do reliability_summary.py đặt limit=100000 và orderBy=ASC còn TV4 đặt limit=100 và DESC?", a: "Mục đích ngược nhau: TV4 cần vẽ biểu đồ mượt thời gian thực nên lấy 100 điểm mới nhất (DESC). Còn reliability_summary.py chạy để kiểm toán đủ 100% số gói trong 24–72h (24h × 720 gói/h = 17.280 gói) theo thứ tự thời gian tăng dần để tính khoảng trống max_gap_s." },
    { q: "Khi Room1 gọi POST /api/plugins/telemetry/.../SHARED_SCOPE, có cần TV2 làm gì thêm?", a: "Có! Khi ESP32 đang online, broker tự đẩy xuống topic v1/devices/me/attributes. Còn nếu ESP32 bị mất mạng rồi mới kết nối lại, subscribe chỉ nhận thay đổi MỚI — nên mqtt_tls.cpp (TV2) gửi thêm v1/devices/me/attributes/request/1 hỏi lại cả 5 khóa sharedKeys!" },
    { q: "Tại sao Postman collection có Pre-request script còn file Environment để trống start_ts/end_ts?", a: "Vì nếu hardcode timestamp tĩnh thì hôm sau chạy lại collection sẽ bị trượt ra khỏi cửa sổ 24 giờ gần nhất. Pre-request script tính động Date.now() mỗi lần bấm Run Collection!" },
    { q: "Làm sao phân biệt errorCode / HTTP status khi gọi API lấy chuỗi thời gian bị lỗi?", a: "401 = thiếu/sai/hết hạn JWT; 403 = đúng JWT nhưng khác Customer/không đủ quyền; 404 = sai Device UUID; 408/504 = thiết bị ESP32 đang Offline hoặc không trả rpc/response trong thời gian timeout 5s." }
  ],

  // ------------------------------------------------------------------------
  // 6. Deep Technical Anatomy of Core TV3 Source Files (exact line numbers!)
  // ------------------------------------------------------------------------
  fileAnatomy: {
    "docker-compose.yml": {
      inputs: [".env", "backend/certs/server.crt", "backend/certs/server.key"],
      outputs: ["HTTP 8080 (TV4/QA)", "MQTTS 8883 (TV2/QA)", "tb-data volume"],
      pipeline: ["Mount certs (:ro) & volumes (tb-data, tb-logs)", "Inject TTL 2592000s & MQTT_SSL_* env", "Run Spring Boot + Netty + PostgreSQL", "Poll wget healthcheck every 10s (start_period 30s)"],
      functions: [
        { name: "ports mapping", lines: "L6-L9", sig: "8080:9090, 1883:1883, 8883:8883", desc: "Chỉ phơi 3 cổng TCP cần thiết; ẩn CoAP 5683–5688 & PostgreSQL 5432." },
        { name: "SQL_TTL_TS_TS_KEY_VALUE_TTL", lines: "L12", sig: "default 2592000 (s)", desc: "Tự dọn bản ghi cũ hơn 30 ngày (NFR-03 & Luật Bảo vệ DLCN 2025)." },
        { name: "MQTT_SSL_* block", lines: "L14-L19", sig: "PEM /certs/server.{crt,key}", desc: "Bật TLS cổng 8883; bắt buộc MQTT_SSL_PEM_KEY_PASSWORD= rỗng." },
        { name: "volumes", lines: "L20-L23", sig: "tb-data, tb-logs, ./backend/certs:ro", desc: "Tách dữ liệu khỏi vòng đời container & bảo vệ cert chế độ chỉ đọc." },
        { name: "healthcheck", lines: "L24-L29", sig: "wget --spider .../userPasswordPolicy", desc: "Thay curl không có sẵn; retries=20 × 10s = max 200s (thực tế 46,85s)." }
      ],
      qas: [
        { q: "Vì sao gắn ./backend/certs:/certs:ro (read-only)?", a: "Nguyên tắc đặc quyền tối thiểu: tiến trình bên trong container chỉ cần đọc server.crt/server.key, không bao giờ được phép ghi đè hoặc sửa khóa." },
        { q: "TB_QUEUE_TYPE=in-memory có nhược điểm gì?", a: "Phù hợp mô hình đồ án gọn nhẹ (1 node Docker, 0 cần Kafka/Redis); nếu mở rộng quy mô hàng nghìn thiết bị thật thì chuyển sang Kafka để bền vững message queue." },
        { q: "Nếu xóa container bằng `docker compose down` thì dữ liệu có mất không?", a: "KHÔNG — vì dữ liệu nằm trong named volume tb-data. Chỉ mất khi cố tình thêm cờ `-v` (`docker compose down -v`)." }
      ]
    },
    "backend/certs/gen_certs.ps1": {
      inputs: ["Tham số -ServerIP (hoặc tự dò IP LAN)", "Git OpenSSL 3.x"],
      outputs: ["ca.crt (gửi TV2)", "ca.key (giữ kín)", "server.crt + server.key PKCS#8 (Docker)"],
      pipeline: ["Tự phát hiện IPv4 LAN (bỏ 127.* / 169.254.*)", "Sinh Root CA RSA-2048 kèm ca.ext (CA:TRUE)", "Sinh Server CSR + ký với san.ext (IP SAN)", "Convert PKCS#1 → PKCS#8 không mật khẩu", "Dọn file tạm (.csr/.ext/server_rsa.key) & openssl verify"],
      functions: [
        { name: "IP auto-detect", lines: "L12-L17", sig: "Get-NetIPAddress Wi-Fi|Ethernet", desc: "Tự tìm IP LAN máy chạy Docker; fallback 192.168.0.104 nếu không thấy." },
        { name: "Invoke-OpenSsl()", lines: "L27-L38", sig: "ArgsList: string[]", desc: "Bọc lệnh OpenSSL, bắt stderr an toàn trong PowerShell 5.1 & kiểm tra $LASTEXITCODE." },
        { name: "ca.ext (X.509 v3)", lines: "L41-L45", sig: "basicConstraints=critical,CA:TRUE", desc: "Bắt buộc cho OpenSSL 3.x / Python 3.14 SSL; cho phép ký chứng chỉ con." },
        { name: "san.ext", lines: "L52-L58", sig: "SAN=DNS:localhost,IP:127.0.0.1,IP:$ServerIP", desc: "Ghi cả localhost (test Python) lẫn IP LAN (ESP32 thật qua Wi-Fi)." },
        { name: "pkcs8 -topk8 -nocrypt", lines: "L65", sig: "server_rsa.key → server.key", desc: "Chuyển sang định dạng PKCS#8 không mật khẩu mà Netty/ThingsBoard bắt buộc." }
      ],
      qas: [
        { q: "Tại sao xóa file server_rsa.key, ca.csr, ca.ext sau khi ký?", a: "Giữ thư mục backend/certs/ gọn sạch, tránh để sót khóa RSA định dạng cũ gây nhầm lẫn khi gắn vào Docker hoặc khi audit bảo mật." },
        { q: "Vì sao SAN phải ghi cả IP:127.0.0.1, DNS:localhost lẫn IP LAN?", a: "Test tự động trên máy TV3 kết nối tới localhost:8883, trong khi mạch ESP32 của TV1/TV2 kết nối qua IP LAN (ví dụ 192.168.x.x:8883) — cả 2 đều phải pass kiểm tra hostname." },
        { q: "Vì sao ca.crt hạn 365 ngày lại liên quan đến NTP trên ESP32?", a: "ESP32 khởi động mặc định đồng hồ năm 1970 (nhỏ hơn ngày NotBefore của chứng chỉ) → nếu TV2 không đồng bộ NTP UTC trước khi handshake thì TLS sẽ từ chối vì 'cert chưa có hiệu lực'!" }
      ]
    },
    "backend/thingsboard/setup_thingsboard.py": {
      inputs: [".env (mật khẩu mạnh, URL)", "ThingsBoard HTTP 8080"],
      outputs: ["device_profile.json (sạch)", ".env.runtime (gitignored)", "summary JSON (cho M1 PNG)"],
      pipeline: ["wait_for_thingsboard() đo boot (NFR-07)", "harden_default_account() đổi 3 PW mặc định", "get_or_create_device_profile() + export JSON", "get_or_create_customer() + ensure_customer_user() ×2", "get_or_create_device() + inactivityTimeout=20000", "Tự chạy 3 kiểm tra RBAC (200 / 403 / 401)"],
      functions: [
        { name: "load_env_file()", lines: "L26-L37", sig: "(path: str) -> dict", desc: "Tự parse file .env (bỏ comment #, cắt dấu ngoặc) không cần cài python-dotenv." },
        { name: "mask_secret()", lines: "L40-L43", sig: "(val: str) -> str", desc: "Che token/bí mật còn 4 ký tự đầu + 4 cuối (8MqJ...wiKk) khi in log & summary." },
        { name: "wait_for_thingsboard()", lines: "L46-L61", sig: "(base_url, timeout_s=180) -> float", desc: "Poll mỗi 2s, bắt buộc HTTP 200 JSON có key 'minimumLength'; trả số giây boot (46,85s)." },
        { name: "harden_default_account()", lines: "L82-L105", sig: "(base_url, email, default_pw, new_pw)", desc: "Idempotent: nếu đăng nhập PW cũ được thì đổi; sau đó kiểm tra PW cũ=401 & PW mới=200." },
        { name: "ensure_customer_user()", lines: "L160-L219", sig: "(..., customer_id, email, password)", desc: "Tạo user sendActivationMail=false → lấy activationLink → POST /api/noauth/activate." },
        { name: "get_or_create_device()", lines: "L222-L267", sig: "(..., name, profile_id, room1_id)", desc: "Tạo SmartRoom_Node01, đặt SERVER_SCOPE inactivityTimeout=20000, gán Room1, lấy token." }
      ],
      qas: [
        { q: "Tại sao gọi script này là 'idempotent'?", a: "Mỗi hàm đều có tiền tố get_or_create_* hoặc kiểm tra login PW mới trước — chạy lần 2, lần 3 vẫn giữ nguyên tài nguyên cũ, không báo lỗi trùng tên hay ghi đè sai!" },
        { q: "Tại sao export device_profile.json lại tạo dict sanitized_profile mới?", a: "Loại bỏ các trường id, tenantId, createdTime nội bộ của DB máy TV3 để bất kỳ ai import lại trên máy khác đều sạch và không xung đột UUID." },
        { q: "Nếu 1 trong 3 check RBAC cuối fail thì script làm gì?", a: "In FAIL, vẫn lưu summary JSON để truy vết, rồi gọi sys.exit(1) (fail-fast) để chặn pipeline không được coi là hoàn tất!" }
      ]
    },
    "backend/thingsboard/setup_rule_chain.py": {
      inputs: [".env (Tenant login)", "Root Rule Chain hiện tại trên TB"],
      outputs: ["Metadata 18 node / 17 kết nối", "smartroom_root_rule.json (bản M2)"],
      pipeline: ["Login Tenant Admin & tìm Rule Chain root=true", "Giữ nguyên 7 core node chuẩn ThingsBoard", "Gắn thêm 11 node SmartRoom (Validate, Log, Overheat, Intrusion)", "POST /api/ruleChain/metadata lưu trực tiếp", "Loại bỏ ID nội bộ & export JSON sạch"],
      functions: [
        { name: "make_filter_node()", lines: "L34-L46", sig: "(name, js_script, x, y)", desc: "Tạo TbJsFilterNode với scriptLang='JS' (tránh lỗi TBEL trên TB 4.2)." },
        { name: "make_create_alarm_node()", lines: "L49-L70", sig: "(name, alarm_type, severity, details_js, x, y)", desc: "Bật propagate=true & propagateToOwner=true để Customer Room1 thấy Alarm trên Web!" },
        { name: "make_clear_alarm_node()", lines: "L73-L86", sig: "(name, alarm_type, details_js, x, y)", desc: "Tạo TbClearAlarmNode tự xóa cảnh báo khi điều kiện quay về an toàn." },
        { name: "main() — nodes[0..17]", lines: "L89-L300", sig: "7 core + 11 SmartRoom nodes", desc: "Lắp validate_js, Check Overheat, Fetch away_mode, Check Intrusion & 17 connections." }
      ],
      qas: [
        { q: "Điểm khác nhau cốt lõi giữa setup_rule_chain.py và smartroom_root_rule.json hiện tại?", a: "setup_rule_chain.py là script dựng bản M2 (gán cứng 38/35°C, Save Timeseries nối thẳng 9 & 13). Sau đó ở commit ebf0a59, TV3 cập nhật trực tiếp file JSON smartroom_root_rule.json: đổi nối 0→13→(9 & 14) và đọc động metadata.ss_temp_alarm." },
        { q: "Vì sao phải đặt propagateToOwner=true trên Create Alarm node?", a: "Nếu để false, Alarm chỉ hiện ở mức Tenant Admin mà tài khoản Customer Room1 trên Dashboard TV4 sẽ KHÔNG thấy cảnh báo!" },
        { q: "Tại sao script giữ lại 7 core node gốc (by_name[nm])?", a: "Để không làm hỏng các luồng mặc định của ThingsBoard như lưu Client Attributes (1), xử lý RPC Request (5) hay Device Profile Node (6)." }
      ]
    },
    "backend/thingsboard/rule_chains/smartroom_root_rule.json": {
      inputs: ["MQTTS Telemetry & Attributes (TV2)", "Shared Attr temp_alarm (TV4)"],
      outputs: ["PostgreSQL Timeseries", "MAJOR Overheat & CRITICAL Intrusion Alarm", "Log [REJECTED TELEMETRY]"],
      pipeline: ["Node 6 (Profile) → Node 2 (Switch)", "Telemetry → Node 7 (Validate JS) → True: Node 0 (Save TS) / False: Node 8 (Log)", "Node 0 → Node 13 (Fetch cs_away_mode & ss_temp_alarm)", "Song song: Node 9 (Overheat > th / ≤ th-3) & Node 14 (Intrusion)"],
      functions: [
        { name: "Node 0: Save Timeseries", lines: "L11-L26", sig: "useServerTs: false, defaultTTL: 0", desc: "Giữ mốc ts UTC quá khứ (KB-1); dùng TTL mặc định 30 ngày từ Docker env." },
        { name: "Node 7: Validate Telemetry", lines: "L123-L137", sig: "TbJsFilterNode (JS)", desc: "Chặn rỗng, NaN/string, temp∉[-20,100], hum/light∉[0,100], motion∉{0,1}." },
        { name: "Node 13: Fetch Attributes", lines: "L223-L243", sig: "client:[away_mode], shared:[temp_alarm]", desc: "Điểm nâng cấp ebf0a59! Đưa cs_away_mode & ss_temp_alarm vào metadata." },
        { name: "Node 9 & 11: Overheat", lines: "L151-L207", sig: "temp > th / temp <= (th - 3)", desc: "Hysteresis động 3°C (fallback th=38 → clear≤35), khớp auto_edge.cpp." },
        { name: "Node 14 & 16: Intrusion", lines: "L246-L299", sig: "cs_away_mode==='true' && motion===1", desc: "Lưu ý ThingsBoard convert boolean attribute thành chuỗi 'true'/'false' trong metadata!" }
      ],
      qas: [
        { q: "Tại sao Node 14 lại so sánh === 'true' (chuỗi) chứ không phải === true (boolean)?", a: "Rất tinh tế! Khi TbGetAttributesNode copy Client Attribute vào metadata map (Map<String,String>), mọi giá trị đều bị đổi sang chuỗi ('true'/'false') nên phải dùng === 'true'!" },
        { q: "Nếu chưa từng đặt Shared Attribute temp_alarm thì Node 9 chạy thế nào?", a: "metadata.ss_temp_alarm là undefined → Number(undefined) là NaN → !isFinite(th) đúng → tự fallback về ngưỡng mặc định th = 38°C!" },
        { q: "Node 7 có chặn được JSON vỡ cú pháp '{temp:25' không?", a: "Không tới Node 7 — ThingsBoard MQTT Broker tự ngắt TCP ngay khi parse JSON thất bại ở tầng transport trước khi đẩy vào Rule Chain." }
      ]
    },
    "backend/tests/test_mqtts_e2e.py": {
      inputs: [".env", ".env.runtime", "backend/certs/ca.crt"],
      outputs: ["5/5 PASS (M2-03)", "summary JSON"],
      pipeline: ["1. Negative CA test (bỏ ca_certs → phải bị từ chối)", "2. Publish Client Attr + valid telemetry 29.4°C", "3. Publish rác 999.9°C → DB vẫn 29.4°C", "4. Overheat 39.5→MAJOR, 34.0→CLEARED", "5. Intrusion away+M=1→CRITICAL, safe→CLEARED"],
      functions: [
        { name: "mqtts_publish()", lines: "L52-L61", sig: "tls_set(ca_certs, CERT_REQUIRED, TLS_CLIENT)", desc: "Publish QoS 1 ép xác minh CA chuẩn TLSv1.2/1.3, chờ PUBACK bằng wait_for_publish(5)." },
        { name: "get_latest_telemetry()", lines: "L64-L72", sig: "useStrictDataTypes='true'", desc: "Bắt ThingsBoard trả số float thật (29.4) thay vì chuỗi \"29.4\" để so sánh chính xác." },
        { name: "find_alarm_status()", lines: "L86-L90", sig: "(alarms, alarm_type) -> (status, severity)", desc: "Duyệt mảng sắp createdTime DESC lấy trạng thái mới nhất của Overheat / Intrusion." }
      ],
      qas: [
        { q: "Tại sao cần truyền useStrictDataTypes='true' khi đọc telemetry?", a: "Mặc định ThingsBoard trả mọi value dạng chuỗi JSON (\"29.4\"); bật tham số này giúp API trả kiểu số thật (29.4) nên kiểm chứng trực tiếp == 29.4." },
        { q: "Tại sao có time.sleep(1.5..2.5) giữa publish và GET?", a: "Rule Engine xử lý bất đồng bộ qua actor queue (mất ~vài chục đến vài trăm ms) nên chờ nhẹ để tránh đọc DB trước khi node Alarm kịp ghi." },
        { q: "Ý nghĩa của bước Negative CA test?", a: "Kiểm thử phủ định: chứng minh xác thực TLS thực sự đang hoạt động nghiêm ngặt, không bị vô tình tắt bởi CERT_NONE." }
      ]
    },
    "backend/tests/test_api_security.py": {
      inputs: [".env", ".env.runtime", "backend/certs/ca.crt"],
      outputs: ["9/9 PASS (M3-01)", "summary JSON"],
      pipeline: ["Bật thread nền start_rpc_responder() (MQTTS 8883)", "API-01..03 login lấy 3 JWT riêng", "API-04 GET 24h (353,3ms) & API-05 RPC (106,8ms) & API-06 Alarm", "API-07 (401 no-JWT) & API-08/09 (403 Other Customer)", "finally: ngắt loop_stop() & disconnect() sạch sẽ"],
      functions: [
        { name: "start_rpc_responder()", lines: "L36-L64", sig: "subscribe v1/devices/me/rpc/request/+", desc: "Giả lập ESP32 nhận lệnh RPC, trả rpc/response/{req_id} & publish lại Client Attr." },
        { name: "login()", lines: "L67-L72", sig: "time.perf_counter() -> (status, token, ms)", desc: "Đo thời gian chính xác bằng monotonic perf_counter (không lệch theo đồng hồ hệ thống)." },
        { name: "main() — API-01..09", lines: "L75-L195", sig: "9 checks khớp 100% Postman Suite", desc: "Kiểm cả HTTP code, cấu trúc JSON lẫn ngưỡng hiệu năng NFR-01/03." }
      ],
      qas: [
        { q: "Tại sao dùng time.perf_counter() thay vì time.time() để đo ms?", a: "perf_counter() có độ phân giải microsecond và đơn điệu (monotonic), không bị nhảy khi OS đồng bộ NTP giữa chừng." },
        { q: "Vì sao bọc toàn bộ API-01..09 trong try ... finally?", a: "Dù bất kỳ assert nào lỗi, luồng MQTT responder nền vẫn được loop_stop() + disconnect() sạch, không làm treo tiến trình Python." },
        { q: "Nếu test_api_security.py chạy khi ESP32 thật đang online thì sao?", a: "Do start_rpc_responder() dùng client_id='m3_rpc_responder' nhưng chung Device Access Token, ThingsBoard sẽ đá phiên kia — nên chỉ chạy script khi ngắt tạm ESP32 hoặc kiểm qua Postman trực tiếp với mạch thật." }
      ]
    },
    "backend/tests/SmartRoom_API.postman_collection.json": {
      inputs: ["SmartRoom_Local.postman_environment.json"],
      outputs: ["9/9 Postman Runner assertions xanh"],
      pipeline: ["Pre-request script tự cập nhật start_ts / end_ts 24h", "Lưu tự động jwt_token, room1_jwt, other_customer_jwt", "Chạy chức năng (API-04..06) + Bảo mật (API-07..09)"],
      functions: [
        { name: "Pre-request event", lines: "L7-L18", sig: "end_ts = Date.now(), start_ts = -24h", desc: "Luôn lấy đúng cửa sổ 24 giờ gần nhất mà không cần sửa tay." },
        { name: "Requests 1–3", lines: "L20-L106", sig: "POST /api/auth/login ×3", desc: "Lưu 3 JWT riêng vào biến environment để chuỗi sau tái sử dụng." },
        { name: "Requests 4–6", lines: "L107-L185", sig: "Telemetry, RPC, Alarms", desc: "Kiểm pm.response.responseTime < 1500ms (NFR-03) và < 2000ms (NFR-01)." },
        { name: "Requests 7–9", lines: "L186-L250", sig: "401 / 403 / 403", desc: "Khẳng định chặn truy cập ẩn danh và cô lập Customer." }
      ],
      qas: [
        { q: "Có commit file environment kèm mật khẩu thật không?", a: "Tuyệt đối KHÔNG — SmartRoom_Local.postman_environment.json chỉ chứa placeholder DIEN_MAT_KHAU_..._TRONG_ENV." },
        { q: "Khác biệt giữa test bằng Postman và test_api_security.py?", a: "Postman trực quan để demo/chạy tay từng request trên lớp; còn test_api_security.py tự động dựng RPC responder & xuất JSON vẽ minh chứng M3-01." },
        { q: "Có thể dùng biến environment nào để chạy Postman sang máy TV4?", a: "Chỉ cần đổi base_url sang http://<IP_LAN_TV3>:8080 trong Postman Local Environment." }
      ]
    },
    "backend/tests/test_adverse_offline_recovery.py": {
      inputs: [".env", ".env.runtime", "ca.crt"],
      outputs: ["KB-1 PASS: 5/5 đúng mốc ts quá khứ"],
      pipeline: ["Tạo file tạm offline_queue.jsonl (5 dòng ts lùi 90s)", "Kết nối MQTTS 8883, xả từng dòng cách 200ms", "Xóa file tạm & ngủ 2s chờ Rule Engine", "GET timeseries theo đúng khung [base_past_ms-1000, +20000]", "So khớp dict {ts: value} đủ 5/5 điểm"],
      functions: [
        { name: "tempfile queue sim", lines: "L50-L66", sig: "offline_queue.jsonl (5 msgs, step 3s)", desc: "Mô phỏng hệt file /offline_queue.jsonl trên LittleFS của TV2." },
        { name: "drain loop", lines: "L74-L85", sig: "QoS 1, sleep(0.2s)", desc: "Xả đúng nhịp 200ms/gói như DRAIN_INTERVAL_MS của TV2, tránh nghẽn." },
        { name: "DB reconciliation", lines: "L95-L115", sig: "rows = {int(ts): float(val)}", desc: "Đối soát 1–1 từng cặp (ts gốc, temp) thay vì chỉ đếm số lượng." }
      ],
      qas: [
        { q: "Vì sao phải kiểm đúng cặp (ts, value) thay vì chỉ đếm len == 5?", a: "Nếu Rule Chain lỡ dùng useServerTs: true thì vẫn lưu đủ 5 bản tin nhưng SAI mốc thời gian quá khứ — đối soát dict theo ts bắt được lỗi đó ngay!" },
        { q: "Gửi bù 1 gói bị trùng thì DB có bị nhân đôi không?", a: "Không — PostgreSQL/ThingsBoard khóa theo (entity_id, key, ts) nên gói gửi lại cùng ts sẽ ghi đè sạch." },
        { q: "KB-1 này thay thế được test rút Wi-Fi trên mạch thật chưa?", a: "Chưa — nó chứng minh tầng Broker/Rule Chain/DB của TV3 xử lý chuẩn; phần LittleFS & LCD OFF/ONL thật được xác nhận khi ghép TV1/TV2." }
      ]
    },
    "backend/tests/test_adverse_restart.py": {
      inputs: [".env", ".env.runtime", "Docker CLI"],
      outputs: ["KB-2 PASS: Backoff 6 lần / 65,78s"],
      pipeline: ["Gửi mốc 27.7°C trước restart", "Chạy subprocess `docker compose restart`", "Vòng lặp Exponential Backoff (2→4→8→16→30s) thử gửi 28.8°C", "Chờ REST API hồi phục JSON hợp lệ", "Kiểm cả 27.7°C & 28.8°C còn nguyên trong DB"],
      functions: [
        { name: "subprocess restart", lines: "L70-L76", sig: "docker compose restart", desc: "Tự động restart container thật; hỗ trợ đường dẫn Docker Desktop trên Windows." },
        { name: "Backoff loop", lines: "L79-L94", sig: "backoff = min(backoff * 2, 30)", desc: "Thử lại tối đa 180s; thực tế thành công lần 6 sau 65,78s." },
        { name: "Post-restart API poll", lines: "L100-L115", sig: "retry 20× kiểm tra JSON token", desc: "Chờ Spring Boot sẵn sàng sau restart rồi mới đọc kiểm tra DB." }
      ],
      qas: [
        { q: "Tại sao cộng lại 2+4+8+16+30 = 60s nhưng kết quả lại là 65,78s?", a: "Do cộng thêm thời gian thực thi lệnh `docker compose restart` và thời gian socket timeout của từng lần kết nối thử bị từ chối!" },
        { q: "Tại sao phải giới hạn max backoff = 30s?", a: "Nếu không có trần (cap), thời gian chờ tăng vô hạn (64s, 128s, 256s...) khiến thiết bị phục hồi quá chậm sau sự cố ngắn." },
        { q: "KB-2 chứng minh thêm điều gì về docker-compose.yml?", a: "Chứng minh dữ liệu thực sự nằm trên Docker Named Volume tb-data bền vững chứ không nằm trong RAM/lớp writable của container." }
      ]
    },
    "backend/tests/test_adverse_malformed.py": {
      inputs: ["BAD_PAYLOADS (5 mẫu)", "ca.crt"],
      outputs: ["KB-3 PASS: 5/5 bị loại, DB giữ 29.1°C"],
      pipeline: ["Gửi mốc hợp lệ 29.1°C, motion=0", "Vòng lặp 5 mẫu độc hại — MỖI mẫu mở 1 session MQTTS riêng", "Đợi 2s, gọi REST API xác nhận DB vẫn 29.1°C / motion=0"],
      functions: [
        { name: "BAD_PAYLOADS", lines: "L23-L29", sig: "5 mẫu: vỡ JSON, string, 999.9, motion=9, {}", desc: "Bao phủ cả lỗi cú pháp, lỗi kiểu dữ liệu, ngoài miền vật lý & rỗng." },
        { name: "mqtts_pub_once()", lines: "L46-L63", sig: "fresh client_id per payload", desc: "Tách session độc lập để gói JSON vỡ không làm đứt 4 mẫu test còn lại." }
      ],
      qas: [
        { q: "Vì sao phải đặt thêm Filter ở Backend dù TV1/TV2 đã lọc NaN trên ESP32?", a: "Nguyên tắc Zero Trust / Phòng thủ chiều sâu: giả sử kẻ tấn công có token hoặc lỗi firmware gửi dữ liệu bẩn qua MQTT thì Cloud vẫn không bị làm bẩn DB hoặc tạo Alarm giả." },
        { q: "Gói đầu tiên được xử lý ở tầng nào khác 4 gói sau?", a: "Gói '{temp: 25, invalid_json' bị broker ngắt kết nối ngay (lỗi cú pháp); 4 gói sau parse được JSON nên đi vào Rule Chain và bị Node 7 (Validate) chặn." },
        { q: "Còn kiểu payload độc hại nào có thể kiểm thử thêm?", a: "Payload cực lớn (DoS kích thước > giới hạn buffer), giá trị Infinity/NaN, hoặc timestamp ts lệch xa tương lai/quá khứ." }
      ]
    },
    "backend/tests/test_adverse_burst.py": {
      inputs: ["NUM_WORKERS=10, MSGS=20, INTERVAL=1.2s"],
      outputs: ["KB-4 PASS: 200/200 (442,5 tin/phút), 0 drop Node01"],
      pipeline: ["Tạo 10 thiết bị ảo SmartRoom_Burst_01..10 (token riêng)", "Chạy song song 1 thread monitor_loop cho Node01 thật", "Bắn đồng thời 10 thread burst_worker × 20 tin MQTTS 8883", "Kiểm tỷ lệ ≥ 99%, rate ≥ 200/phút, real_drops == 0, API 200", "finally: DELETE sạch 10 thiết bị ảo"],
      functions: [
        { name: "monitor_loop()", lines: "L97-L105", sig: "SmartRoom_Node01 mỗi 3s", desc: "Đo xem lưu lượng đột biến có làm rớt kết nối thiết bị thật hay không." },
        { name: "burst_worker()", lines: "L107-L132", sig: "10 threads, random temp/hum/light/motion", desc: "Mỗi worker mở phiên TLSv1.3 riêng với token riêng, chờ PUBACK QoS 1." },
        { name: "finally cleanup", lines: "L153-L159", sig: "DELETE /api/device/{did}", desc: "Giữ DB ThingsBoard sạch sẽ dù bài test PASS hay FAIL." }
      ],
      qas: [
        { q: "Vì sao dùng threading.Lock() khi cộng biến sent_ok / failed?", a: "10 luồng chạy song song cùng ghi vào 1 biến đếm; dùng Lock tránh race condition làm sai số liệu tổng kết." },
        { q: "Tại sao 200 tin / (20×1.2s = 24s) thực đo lại mất 27,12s?", a: "27,12s bao gồm thêm ~3s bắt tay TLSv1.3 ban đầu cho cả 10 kết nối đồng thời và độ trễ mạng/PUBACK — vẫn đạt 442,5 tin/phút (2,2× ngưỡng)." },
        { q: "Kết quả thực đo cho thấy server Docker chịu tải mở rộng ra sao?", a: "Nếu chu kỳ gửi là 5s/gói (12 tin/phút/thiết bị), 442,5 tin/phút tương đương ~36 thiết bị phát đồng thời ở tốc độ thử nghiệm này." }
      ]
    },
    "backend/tests/sim_device_stability.py": {
      inputs: ["--duration-seconds 60 (hoặc --hours 24/72), --interval 5"],
      outputs: ["Client Attr fw_ver='1.0.0-sim'", "Telemetry JSON v1 + summary JSON"],
      pipeline: ["Kết nối MQTTS 8883 xác minh ca.crt", "Gửi Client Attr khởi tạo đúng hợp đồng README", "Vòng lặp điều nhịp theo time.monotonic() mỗi 5s", "Gửi sóng sin temp/hum tự nhiên, chờ 2s & xuất JSON"],
      functions: [
        { name: "target_mono pacing", lines: "L90-L94", sig: "t_start_mono + i * interval", desc: "Chống trôi chu kỳ (drift): không dùng sleep(5) mù mà bù thời gian publish." },
        { name: "init_attrs publish", lines: "L71-L82", sig: "fw_ver: '1.0.0-sim', offline_buffered: 0", desc: "Xác nhận đồng bộ fw_ver cho Checklist bảo mật mục #9." }
      ],
      qas: [
        { q: "Vì sao dùng time.monotonic() để điều nhịp thay vì time.sleep(5) đơn thuần?", a: "Mỗi lần publish QoS 1 tốn vài chục ms; sleep(5) cố định sẽ bị trôi dần thời gian sau 17.280 gói (24h). Tính target_mono giúp chu kỳ giữ chính xác 5,00s." },
        { q: "Có dùng file này để 'fake' kết quả 24h không?", a: "KHÔNG — TV3 chỉ chạy 60s (12 gói) để xác minh pipeline công cụ và ghi trung thực đang chờ log 24–72h từ mạch ESP32 thật." },
        { q: "Muốn chạy dài 24 giờ trên máy thì gọi lệnh gì?", a: "python backend/tests/sim_device_stability.py --hours 24 --interval 5 --summary-out run24.json." }
      ]
    },
    "backend/tests/reliability_summary.py": {
      inputs: ["--from-api + --sim-summary (hoặc --duration-hours 24)"],
      outputs: ["3 chỉ tiêu: tỷ lệ nhận đủ %, max gap & uptime, can thiệp"],
      pipeline: ["Đọc ts từ PostgreSQL qua REST API (orderBy=ASC, limit=100000)", "Khử trùng mốc ts bằng set() & sort tăng dần", "compute_continuity_metrics() đo max_gap_s & chuỗi uptime dài nhất", "Đánh giá NFR-04 ≥ 98% (exit 1 nếu chưa đạt)"],
      functions: [
        { name: "query_timeseries_from_api()", lines: "L36-L66", sig: "limit=100000, orderBy='ASC'", desc: "Đối soát độc lập từ DB ThingsBoard thay vì tin hoàn toàn log phía client." },
        { name: "compute_continuity_metrics()", lines: "L69-L97", sig: "gap_threshold = max(interval*4, 25s)", desc: "Quét O(n) tính khoảng hở lớn nhất & chuỗi liên tục dài nhất không gián đoạn." }
      ],
      qas: [
        { q: "Tại sao đặt ngưỡng gián đoạn gap_threshold = max(interval*4, 25s)?", a: "Cho phép dung sai nhẹ nếu mạng chập chờn mất 1–2 gói thoáng qua, nhưng vẫn bắt được mọi đợt mất kết nối thực sự (≥ 25s, khớp inactivity 20s)." },
        { q: "Vì sao phải bọc sorted({int(pt['ts']) for pt in pts})?", a: "Loại bỏ trùng lặp nếu có bản tin gửi bù cùng ts, đảm bảo không tính khống tỷ lệ nhận đủ > 100%." },
        { q: "Độ phức tạp thuật toán của compute_continuity_metrics()?", a: "O(n) cho vòng quét và O(n log n) cho sắp xếp — chạy hàng trăm nghìn điểm dữ liệu chỉ trong vài ms." }
      ]
    },
    "backend/tests/render_evidence.py": {
      inputs: ["title, subtitle, lines[(tag, text)], badge"],
      outputs: ["11 PNG sắc nét 1480px trong docs/*/evidences/"],
      pipeline: ["Tạo canvas RGB 1480×H nền #0B1120", "Vẽ header macOS-style + badge PASS/FAIL", "Đổ từng dòng monospace theo bảng màu tag (cmd/ok/warn/err/sep)", "Lưu PNG optimize=True"],
      functions: [
        { name: "_font()", lines: "L15-L18", sig: "consola.ttf / segoeui.ttf fallback", desc: "Tự fallback load_default() nếu chạy ngoài Windows." },
        { name: "render_terminal_evidence()", lines: "L21-L92", sig: "lines: list[tuple[str, str]]", desc: "Tái sử dụng thống nhất cho toàn bộ M1–M4; tự cắt dòng dài >128 ký tự tránh tràn lề." }
      ],
      qas: [
        { q: "Thầy hỏi ảnh terminal này là tự gõ hay kết quả chạy thật?", a: "Là kết quả chạy thật từ các script M1–M4 (có timestamp UTC & UUID thiết bị thật) được render sạch ra PNG 1480px cho báo cáo đẹp; thầy có thể kiểm chứng ngay bằng cách chạy lại từng script Python gốc." },
        { q: "Ảnh PNG có nguy cơ lộ bí mật không?", a: "Không — mọi script đều mask_secret() trước khi ghi summary, và toàn bộ 11 ảnh đã được kiểm tra không chứa password/token/private key thật." }
      ]
    }
  },

  // ------------------------------------------------------------------------
  // 7. Interactive Source Code Dependency Graph (Chapter 05 SVG)
  // ------------------------------------------------------------------------
  codeGraph: {
    nodes: [
      { id: "env", x: 16, y: 24, w: 128, h: 46, path: ".env.example", label: ".env / .gitignore", sub: "Bí mật cục bộ", grp: "infra" },
      { id: "cert", x: 16, y: 94, w: 128, h: 46, path: "backend/certs/gen_certs.ps1", label: "gen_certs.ps1", sub: "CA X.509 & PKCS#8", grp: "certs" },
      { id: "dc", x: 184, y: 58, w: 146, h: 52, path: "docker-compose.yml", label: "docker-compose.yml", sub: "M1: TB + Postgres + 8883", grp: "infra" },
      { id: "setup_tb", x: 368, y: 22, w: 160, h: 50, path: "backend/thingsboard/setup_thingsboard.py", label: "setup_thingsboard.py", sub: "PW • Profile • RBAC", grp: "tb" },
      { id: "setup_rc", x: 368, y: 94, w: 160, h: 50, path: "backend/thingsboard/setup_rule_chain.py", label: "setup_rule_chain.py", sub: "Dựng 18 node (M2)", grp: "tb" },
      { id: "rc_json", x: 564, y: 94, w: 166, h: 50, path: "backend/thingsboard/rule_chains/smartroom_root_rule.json", label: "smartroom_root_rule.json", sub: "Bản động ebf0a59", grp: "tb" },
      { id: "prof", x: 564, y: 22, w: 166, h: 50, path: "backend/thingsboard/device_profile.json", label: "device_profile.json", sub: "Inactivity 20s", grp: "tb" },

      { id: "e2e", x: 16, y: 196, w: 146, h: 48, path: "backend/tests/test_mqtts_e2e.py", label: "test_mqtts_e2e.py", sub: "M2: CA + Alarm 5/5", grp: "qa" },
      { id: "apisec", x: 184, y: 196, w: 146, h: 48, path: "backend/tests/test_api_security.py", label: "test_api_security.py", sub: "M3: 9/9 API/401/403", grp: "qa" },
      { id: "postman", x: 184, y: 266, w: 146, h: 48, path: "backend/tests/SmartRoom_API.postman_collection.json", label: "Postman Suite (9)", sub: "Khớp 100% API test", grp: "qa" },
      { id: "adv12", x: 368, y: 196, w: 160, h: 48, path: "backend/tests/test_adverse_offline_recovery.py", label: "adverse_offline (KB-1)", sub: "5/5 đúng ts quá khứ", grp: "qa" },
      { id: "adv2", x: 368, y: 266, w: 160, h: 48, path: "backend/tests/test_adverse_restart.py", label: "adverse_restart (KB-2)", sub: "Backoff 65,78s", grp: "qa" },
      { id: "adv3", x: 564, y: 196, w: 166, h: 48, path: "backend/tests/test_adverse_malformed.py", label: "adverse_malformed (KB-3)", sub: "Chặn 5/5 rác", grp: "qa" },
      { id: "adv4", x: 564, y: 266, w: 166, h: 48, path: "backend/tests/test_adverse_burst.py", label: "adverse_burst (KB-4)", sub: "442,5 tin/phút", grp: "qa" },

      { id: "sim", x: 766, y: 58, w: 148, h: 52, path: "backend/tests/sim_device_stability.py", label: "sim_device_stability", sub: "M4: 60s / 24–72h", grp: "qa" },
      { id: "rel", x: 766, y: 142, w: 148, h: 52, path: "backend/tests/reliability_summary.py", label: "reliability_summary", sub: "NFR-04 ≥ 98%", grp: "qa" },
      { id: "ren", x: 766, y: 230, w: 148, h: 52, path: "backend/tests/render_evidence.py", label: "render_evidence.py", sub: "11 PNG 1480px", grp: "docs" }
    ],
    edges: [
      ["env", "dc"], ["cert", "dc"], ["dc", "setup_tb"], ["dc", "setup_rc"],
      ["setup_tb", "prof"], ["setup_rc", "rc_json"], ["cert", "e2e"],
      ["rc_json", "e2e"], ["prof", "apisec"], ["apisec", "postman"],
      ["dc", "adv2"], ["rc_json", "adv3"], ["dc", "adv4"], ["rc_json", "adv12"],
      ["sim", "rel"], ["rel", "ren"], ["apisec", "ren"], ["adv4", "ren"]
    ]
  }
};
