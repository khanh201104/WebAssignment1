// ==========================================================================
// SmartRoom Mini (IT4735) — Structured Knowledge Base for TV3 Defense Book
// 100% factual data extracted directly from the repository.
// ZERO real passwords, tokens, or private keys stored here.
// ==========================================================================

window.STUDY_DATA = {
  chapters: [
    { id: "cheatsheet", num: "★", part: "Ôn nhanh trước giờ G", title: "Sheet Tóm Tắt Nhanh TV3", time: "2 phút" },
    { id: "overview", num: "01", part: "Phần I • Tổng quan", title: "Bìa & Toàn cảnh 5 phút", time: "3 phút" },
    { id: "links", num: "02", part: "Phần I • Tổng quan", title: "Kiến trúc & Liên kết 4 TV", time: "5 phút" },
    { id: "infra", num: "03", part: "Phần II • Giải phẫu TV3", title: "Docker & Chứng chỉ TLS", time: "5 phút" },
    { id: "rulechain", num: "04", part: "Phần II • Giải phẫu TV3", title: "Rule Engine & Alarm Live", time: "6 phút" },
    { id: "explorer", num: "05", part: "Phần II • Giải phẫu TV3", title: "Kho mã nguồn TV3 (Sâu)", time: "10 phút" },
    { id: "security", num: "06", part: "Phần III • Kiểm chứng", title: "Bảo mật 12 mục & Wireshark", time: "5 phút" },
    { id: "api-deep", num: "07", part: "Phần III • Kiểm chứng", title: "API Deep-Dive: JWT, RPC & WS", time: "8 phút" },
    { id: "testing", num: "08", part: "Phần III • Kiểm chứng", title: "4 Kịch bản Bất lợi & Độ tin cậy", time: "5 phút" },
    { id: "errors-econ", num: "09", part: "Phần III • Kiểm chứng", title: "Nhật ký 7 Lỗi & Kinh tế", time: "5 phút" },
    { id: "gallery", num: "10", part: "Phần IV • Minh chứng & Ôn thi", title: "Thư viện 15 Ảnh Minh chứng", time: "3 phút" },
    { id: "viva", num: "11", part: "Phần IV • Minh chứng & Ôn thi", title: "Flashcards, Quiz & Kịch bản 2:30", time: "10 phút" }
  ],

  members: [
    {
      id: "tv1",
      code: "TV1",
      title: "Phần cứng, Cảm biến & Biên",
      branch: "feat/tv1-hw-edge",
      dirs: ["firmware/src/hw_edge/", "firmware/wokwi/"],
      pr: "PR #2 → dev (merged 31bbb22)",
      summary: "Đọc DHT22 (GPIO4), PIR (GPIO27), LDR (GPIO34/ADC1), 2 nút INPUT_PULLUP (GPIO32/33), điều khiển Đèn/Quạt/Buzzer 5V DC, LCD 16x2 I2C, chạy 4 luật tự động hoàn toàn non-blocking khi mất mạng.",
      connectsToTV3: "Cùng dùng Pinout config.h và schema JSON v1; luật quá nhiệt (38°C / 35°C) và Away+PIR phải khớp 100% với Rule Chain của TV3; TV3 viết HUONG_DAN_TEST.md & sơ đồ Wokwi hỗ trợ TV1 lắp mạch thật."
    },
    {
      id: "tv2",
      code: "TV2",
      title: "Mạng, MQTTS/TLS & LittleFS",
      branch: "feat/tv2-mqtt-tls",
      dirs: ["firmware/src/net_mqtt/"],
      pr: "PR #3 → dev (merged 0ca4568)",
      summary: "Task mạng FreeRTOS trên Core 0: Wi-Fi + Hotspot dự phòng, đồng bộ NTP UTC, MQTTS cổng 8883 xác minh CA (cấm setInsecure), Exponential Backoff (2→30s), giải mã JSON v1, lưu ngưỡng NVS & đệm vòng LittleFS 100 gói.",
      connectsToTV3: "Nhận ca.crt & TB_ACCESS_TOKEN (được sinh bởi gen_certs.ps1 & setup_thingsboard.py của TV3). Trong commit ebf0a59, TV3 vá lỗi tính mốc g_last_try_ms cho Backoff và bổ sung state_dirty sau khi xả xong LittleFS."
    },
    {
      id: "tv3",
      code: "TV3 • BẠN",
      title: "PM, Backend, Bảo mật & QA",
      branch: "feat/tv3-backend-qa",
      dirs: ["backend/", "docker-compose.yml", "docs/", ".env.example", ".gitignore"],
      pr: "PR #1 → dev (merged cf96088) + Tích hợp ebf0a59",
      summary: "Dựng hạ tầng ThingsBoard CE + PostgreSQL bằng 1 lệnh Docker, sinh chứng chỉ X.509 v3 / PKCS#8 cho MQTTS 8883, thiết kế Rule Chain 18 node lọc rác & Alarm động, đổi mật khẩu mặc định, RBAC 2 Customer, bộ test 9 API & 4 kịch bản bất lợi, Checklist bảo mật 12 mục, phân tích kinh tế & duyệt merge toàn bộ 4 PR.",
      connectsToTV3: "Là trung tâm hợp đồng (Single Source of Truth) cho TV1, TV2 và TV4."
    },
    {
      id: "tv4",
      code: "TV4",
      title: "Web Dashboard, UI/UX & Demo",
      branch: "feat/tv4-frontend-ui",
      dirs: ["web/", "docs/slides/", "docs/demo/"],
      pr: "PR #4 → dev (merged 6080287)",
      summary: "React/Vite + shadcn/ui nhúng thẳng vào HTML Card của ThingsBoard (smartroom_main_dashboard.json). Giao tiếp REST + WebSocket /api/ws bằng JWT, biểu đồ UTC+7 (limit=100), 4 công tắc RPC theo Client Attributes, form ngưỡng Shared Attributes & bảng Alarm Ack/Clear.",
      connectsToTV3: "Gọi REST API/WS được cấu hình JWT/RBAC và inactivityTimeout=20s từ TV3; hưởng lợi từ Rule Chain động ss_temp_alarm. Trong ebf0a59, TV3 đồng nhất dải validate ngưỡng trên thingsboard.ts khớp json_codec.cpp (TV2) và vá lỗi tooltip sensor-chart.tsx."
    }
  ],

  crossTeamMatrix: [
    {
      pair: "TV3 → TV2",
      artifact: "ca.crt + IP SAN + TB_ACCESS_TOKEN + MQTTS 8883",
      direction: "Cung cấp hạ tầng & khóa tin cậy",
      detail: "TV3 chạy gen_certs.ps1 (X.509 v3, SAN=IP LAN) và setup_thingsboard.py. TV3 gửi ca.crt (KHÔNG gửi ca.key) và Access Token riêng (qua kênh kín, không push Git) để TV2 dán vào ca_cert.h và secrets.h.",
      ifBroken: "ESP32 báo lỗi rc=-2 (TLS handshake fail / sai SAN / thiếu CA) hoặc rc=4/5 (sai Access Token)."
    },
    {
      pair: "TV2 → TV3",
      artifact: "JSON v1 Telemetry, Client Attributes, RPC Response",
      direction: "Hợp đồng dữ liệu Uplink",
      detail: "Topic v1/devices/me/telemetry (ts UTC ms + temp/hum/light_pct/motion), Client Attributes (light_on, fan_on, away_mode, auto_mode, fw_ver, source, offline_buffered). Rule Chain TV3 kiểm tra kiểu số & miền vật lý trước khi lưu DB.",
      ifBroken: "Validate SmartRoom Telemetry chặn gói tin, ghi [REJECTED TELEMETRY] và không lưu vào PostgreSQL."
    },
    {
      pair: "TV1 ↔ TV3",
      artifact: "Luật 3/4 (38°C/35°C, Away+PIR) & HUONG_DAN_TEST.md",
      direction: "Đồng bộ logic biên ↔ Cloud + Hỗ trợ lắp mạch",
      detail: "TV1 bật còi cục bộ khi temp > 38°C (tắt khi ≤ 35°C) và away_mode && motion == 1. Rule Chain TV3 chạy cùng điều kiện để tạo MAJOR/CRITICAL Alarm nên còi thật và Alarm Web luôn khớp. TV3 cũng vẽ so_do_mach_wokwi.png/.svg và viết HUONG_DAN_TEST.md.",
      ifBroken: "Lệch trạng thái: còi kêu nhưng Web không hiện Alarm hoặc ngược lại (được giải quyết nhờ ss_temp_alarm động ở ebf0a59)."
    },
    {
      pair: "TV3 → TV4",
      artifact: "REST API (JWT), WebSocket /api/ws, RBAC, inactivityTimeout=20s",
      direction: "Nền tảng API & Phân quyền cho Dashboard",
      detail: "TV3 cung cấp 2 tài khoản Customer (Room1 owner = 200, Other = 403), đặt SERVER_SCOPE inactivityTimeout=20000ms để TV4 báo Online/Offline chính xác (~20–22s), và cấu hình Rule Chain để TV4 lấy Alarm Ack/Clear.",
      ifBroken: "TV4 không phân biệt được thiết bị mất mạng, hoặc user lạ có thể xem/điều khiển phòng người khác."
    },
    {
      pair: "TV4 → TV2 & TV3",
      artifact: "Shared Attributes (temp_alarm, temp_fan_on...) & RPC Two-Way",
      direction: "Đồng bộ cấu hình ngưỡng & lệnh điều khiển",
      detail: "Khi người dùng lưu ngưỡng trên Web, TV4 gọi POST .../SHARED_SCOPE → ThingsBoard (TV3) đẩy xuống ESP32 (TV2 lưu NVS) đồng thời Rule Chain (TV3) đọc metadata.ss_temp_alarm để cập nhật ngưỡng Alarm Overheat động.",
      ifBroken: "Nếu validate lệch (ví dụ trước ebf0a59 Web cho nhập -20..100°C nhưng ESP32 chỉ nhận 20..50°C), Web báo lưu OK nhưng ESP32 âm thầm từ chối."
    },
    {
      pair: "TV3 (PM) → Cả nhóm",
      artifact: "PR #1→#4, Commit ebf0a59, .gitignore, Security Audit",
      direction: "Điều phối tích hợp Zero-Conflict",
      detail: "Duyệt PR từng nhánh vào dev, kiểm tra 0 file bí mật, 0 lệnh setInsecure(), 0 xung đột chéo thư mục (m4_02_git_audit_and_pr.png). Đồng nhất TV2+TV3+TV4 tại commit ebf0a59.",
      ifBroken: "Dễ rò rỉ .env/secrets.h lên GitHub, merge conflict trên state.h hoặc lệch đặc tả giữa 3 tầng."
    }
  ],

  archNodes: {
    sens: {
      badge: "TV1 • Cảm biến",
      badgeClass: "tv1",
      title: "Cảm biến & Nút bấm đầu vào (Lớp 1)",
      owner: "TV1 (firmware/src/hw_edge/sensors.cpp, actuators.cpp)",
      proto: "GPIO Digital / Analog ADC1_CH6 / INPUT_PULLUP",
      files: ["config.h", "sensors.cpp", "actuators.cpp"],
      desc: "DHT22 (GPIO 4, 3.3V) đo nhiệt/ẩm mỗi 2s có lọc NaN; PIR HC-SR501 (GPIO 27, VCC 5V/OUT 3.3V) đọc liên tục; LDR 4 chân AO (GPIO 34 — bắt buộc ADC1 vì ADC2 xung đột Wi-Fi); 2 nút nhấn chống dội 50ms (GPIO 32=Đèn, GPIO 33=Quạt/giữ 2s tắt còi).",
      tv3Link: "TV3 kiểm tra lại chính các miền giá trị vật lý này ở Validate SmartRoom Telemetry phía Cloud (phòng thủ chiều sâu)."
    },
    esp: {
      badge: "TV1 + TV2 • ESP32",
      badgeClass: "tv2",
      title: "ESP32 DevKit V1 — Dual-Core (Lớp 1)",
      owner: "TV1 (Core 1: hw_loop) ↔ state.h ↔ TV2 (Core 0: net_task)",
      proto: "FreeRTOS Queue + g_ctx (SystemContext)",
      files: ["main.cpp", "state.h", "auto_edge.cpp", "mqtt_tls.cpp", "json_codec.cpp", "offline_buffer.cpp"],
      desc: "Core 1 chạy vòng lặp non-blocking millis() (4 luật tự động, Manual Override 120s, LCD 16x2). Core 0 chạy task mạng FreeRTOS (stack 12KB cho TLS handshake), đồng bộ NTP UTC, đệm vòng LittleFS tối đa 100 gói JSON (~8 phút mất mạng), lưu ngưỡng vào NVS.",
      tv3Link: "TV3 cấp ca.crt + Access Token cho Core 0, đồng bộ quy tắc Alarm với Core 1, và đã vá 2 lỗi nhỏ trong mqtt_tls.cpp ở commit ebf0a59."
    },
    act: {
      badge: "TV1 • Chấp hành",
      badgeClass: "tv1",
      title: "Tải mô phỏng 5V DC & LCD 16x2 (Lớp 1)",
      owner: "TV1 (actuators.cpp, lcd_display.cpp)",
      proto: "GPIO Digital OUT / I2C (0x27 hoặc 0x3F)",
      files: ["actuators.cpp", "lcd_display.cpp", "config.h"],
      desc: "Relay 1 + LED xanh = Đèn (GPIO 26, HIGH=BẬT); Relay 2 + LED đỏ = Quạt (GPIO 25, HIGH=BẬT); Active Buzzer (GPIO 18, kích mức THẤP LOW=kêu); LCD 16x2 I2C (SDA 21 / SCL 22) hiện T/H/L và ONL/OFF. Toàn bộ 5V DC — tuyệt đối không đấu 220V AC.",
      tv3Link: "Khớp Mục #10 trong Checklist Bảo mật 12 mục (an toàn điện vật lý) của TV3."
    },
    wifi: {
      badge: "Lớp 2 • Mạng",
      badgeClass: "tv2",
      title: "Wi-Fi 2.4GHz & Hotspot 4G dự phòng",
      owner: "Hạ tầng sẵn có + cấu hình backup bởi TV2 (wifi_ntp.cpp)",
      proto: "IEEE 802.11n • TCP/IP • MQTTS 8883 (TLSv1.3)",
      files: ["wifi_ntp.cpp", "secrets.h (local)"],
      desc: "Tự nối Wi-Fi chính; thất bại sau 15s chuyển sang Hotspot 4G (BACKUP_SSID). Khi lên mạng lập tức đồng bộ NTP UTC (pool.ntp.org / time.google.com) trước khi bắt tay TLS.",
      tv3Link: "TV3 chạy gen_certs.ps1 -ServerIP <IP_LAN> để ghi SAN khớp địa chỉ máy chạy Docker, và mở rule Windows Firewall 8080/8883."
    },
    broker: {
      badge: "TV3 • MQTTS Broker",
      badgeClass: "tv3",
      title: "ThingsBoard MQTTS TLS Broker (Cổng 8883)",
      owner: "TV3 (docker-compose.yml, backend/certs/gen_certs.ps1)",
      proto: "TLSv1.3 (TLS_AES_256_GCM_SHA384) • QoS 1",
      files: ["docker-compose.yml", "gen_certs.ps1", "device_profile.json"],
      desc: "Xác thực từng thiết bị bằng Access Token riêng. Đọc server.crt và khóa PKCS#8 server.key gắn read-only (:ro) từ ./backend/certs vào /certs trong container. Đặt MQTT_SSL_PEM_KEY_PASSWORD= (rỗng) để Netty mở khóa không lỗi. InactivityTimeout=20000ms phát hiện Offline.",
      tv3Link: "Đây là lõi hạ tầng của TV3 — được chứng minh bằng Wireshark (0 frame lộ 'temp') và Negative CA test."
    },
    rule: {
      badge: "TV3 • Rule Engine",
      badgeClass: "tv3",
      title: "Root Rule Chain (18 node, 17 kết nối)",
      owner: "TV3 (setup_rule_chain.py, smartroom_root_rule.json)",
      proto: "JS Filter / Metadata Fetch / Alarm Nodes",
      files: ["smartroom_root_rule.json", "setup_rule_chain.py"],
      desc: "Chặn JSON rác/ngoài ngưỡng vật lý (temp [-20..100], hum/light [0..100], motion {0,1}), lưu chuỗi thời gian, lấy cs_away_mode & ss_temp_alarm vào metadata, tạo/tự xóa MAJOR Alarm (Overheat > th, clear ≤ th-3) và CRITICAL Alarm (Intrusion).",
      tv3Link: "Kết nối trực tiếp dữ liệu TV2 vào DB và đẩy cảnh báo lên UI TV4 — xem trình mô phỏng live ở Chương 04!"
    },
    db: {
      badge: "TV3 • PostgreSQL",
      badgeClass: "tv3",
      title: "PostgreSQL Time-Series (Lưu ≥ 30 ngày)",
      owner: "TV3 (docker-compose.yml volume tb-data)",
      proto: "SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000",
      files: ["docker-compose.yml", "tb.env.example"],
      desc: "Lưu trữ bền vững trong Docker volume tb-data (không mất khi docker compose restart — đã kiểm chứng KB-2!). Giới hạn lưu giữ 30 ngày (2.592.000 giây) đáp ứng cả NFR-03 lẫn nguyên tắc tối giản hóa dữ liệu của Luật Bảo vệ DLCN 2025.",
      tv3Link: "Nguồn dữ liệu gốc cho REST API lịch sử của TV4 và script reliability_summary.py của TV3."
    },
    api: {
      badge: "TV3 • REST/WS JWT",
      badgeClass: "tv3",
      title: "REST API & WebSocket (JWT + RBAC)",
      owner: "TV3 (setup_thingsboard.py, test_api_security.py)",
      proto: "HTTP 8080 • WS /api/ws • X-Authorization: Bearer JWT",
      files: ["setup_thingsboard.py", "SmartRoom_API.postman_collection.json"],
      desc: "Phân quyền 3 cấp (SysAdmin / Tenant / Customer) và cô lập 2 Customer (SmartRoom_Room1 vs SmartRoom_Other). Không JWT → 401; Customer khác đọc/RPC Room1 → 403; Chủ hộ → 200.",
      tv3Link: "Tất cả truy vấn biểu đồ, điều khiển RPC, lưu ngưỡng và Ack/Clear Alarm của TV4 đều đi qua lớp cổng JWT này."
    },
    web: {
      badge: "TV4 • Frontend",
      badgeClass: "tv4",
      title: "Web Dashboard React + shadcn/ui",
      owner: "TV4 (web/src/*, web/dashboards/smartroom_main_dashboard.json)",
      proto: "REST + WebSocket /api/ws • UTC+7 (Asia/Ho_Chi_Minh)",
      files: ["thingsboard.ts", "telemetry-stream.ts", "sensor-chart.tsx", "smartroom_main_dashboard.json"],
      desc: "Hiển thị 4 thông số đo + biểu đồ lịch sử tối đa 100 điểm/khóa. Công tắc CHỈ đổi màu khi nhận lại Client Attributes từ ESP32 (Command→Execute→Report State). Đóng gói gọn trong HTML Card của ThingsBoard JSON.",
      tv3Link: "Nhận xác thực JWT/RBAC, inactivity 20s và Alarm từ TV3. Đồng bộ validate ngưỡng tại ebf0a59."
    },
    qa: {
      badge: "TV3 • QA & Security",
      badgeClass: "tv3",
      title: "Bộ Kiểm thử Tự động & Minh chứng",
      owner: "TV3 (backend/tests/*, docs/security/*, docs/testing/*)",
      proto: "Python paho-mqtt + requests + tshark + Postman",
      files: ["test_mqtts_e2e.py", "test_api_security.py", "test_adverse_*.py", "reliability_summary.py"],
      desc: "Tự động kiểm chứng M1 (Docker/PW/RBAC), M2 (TLS/Wireshark/Rule Chain), M3 (9/9 API + 4/4 kịch bản bất lợi), M4 (60s sim 100% + Git audit 0 secret) và xuất 11 ảnh minh chứng PNG chuẩn.",
      tv3Link: "Bảo chứng định lượng toàn bộ NFR-01, NFR-03, NFR-04, NFR-05, NFR-07 trước giảng viên."
    }
  },

  flows: [
    {
      id: "telemetry",
      label: "1. Đo & Giám sát (5s)",
      badge: "Uplink",
      steps: [
        { who: "TV1", cls: "tv1", title: "Đọc cảm biến & ghi g_ctx.sensor", desc: "DHT22 & LDR mỗi 2s (lọc NaN, lấy TB 5 mẫu ADC1), PIR đọc mỗi vòng. Ghi vào g_ctx.sensor trong state.h." },
        { who: "TV2", cls: "tv2", title: "Đóng gói JSON v1 + mốc UTC ms", desc: "json_codec.cpp lấy net_get_utc_ms() (NTP UTC) và xuất {\"ts\":...,\"values\":{\"v\":1,\"temp\":29.4,\"hum\":64.2,\"light_pct\":35,\"motion\":0}}." },
        { who: "TV2 → TV3", cls: "tv3", title: "Publish MQTTS 8883 (QoS 1, TLSv1.3)", desc: "Gửi tới v1/devices/me/telemetry. Đường truyền mã hóa AES-256-GCM, xác minh server.crt bằng Root CA ca.crt (tshark thấy 0 plaintext)." },
        { who: "TV3", cls: "tv3", title: "Rule Engine lọc rác & lưu PostgreSQL", desc: "Validate SmartRoom Telemetry kiểm tra kiểu số & miền vật lý → Save Timeseries ghi vào tb-data (TTL 30 ngày)." },
        { who: "TV4", cls: "tv4", title: "WebSocket đẩy tức thì & vẽ UTC+7", desc: "telemetry-stream.ts nhận frame mới qua /api/ws, mergeLiveHistory() giữ tối đa 100 điểm và quy đổi sang Asia/Ho_Chi_Minh." }
      ]
    },
    {
      id: "rpc",
      label: "2. Điều khiển 2 chiều (RPC)",
      badge: "Downlink + ACK",
      steps: [
        { who: "TV4", cls: "tv4", title: "Người dùng bấm công tắc Đèn trên Web", desc: "Gọi POST /api/rpc/twoway/{id} với JWT của SmartRoom_Room1, body {\"method\":\"setLight\",\"params\":true,\"timeout\":5000}." },
        { who: "TV3", cls: "tv3", title: "Xác thực JWT & RBAC Customer", desc: "ThingsBoard kiểm tra quyền sở hữu (Room1=OK, Other=HTTP 403, không JWT=HTTP 401), chuyển tiếp qua node RPC Call Request xuống MQTT." },
        { who: "TV2", cls: "tv2", title: "Nhận RPC trên Core 0 → chuyển Queue Core 1", desc: "Callback on_mqtt_message() nhận topic v1/devices/me/rpc/request/$id, đẩy sang g_in_q để tránh tranh chấp bộ nhớ với hw_loop()." },
        { who: "TV1", cls: "tv1", title: "Thực thi GPIO 26 + Manual Override 120s", desc: "hw_set_light(true, \"remote\", true) bật Relay 1/LED xanh, tạm nhường Auto 120s, đặt last_source=\"remote\" và state_dirty=true." },
        { who: "TV2 → TV4", cls: "tv4", title: "Gửi ACK RPC + Client Attributes → Web đổi màu", desc: "ESP32 trả rpc/response/$id ({\"ok\":true,...}) và publish v1/devices/me/attributes. Đo thực tế API-05: 106,8 ms (NFR-01 ≤ 2000 ms)!" }
      ]
    },
    {
      id: "overheat",
      label: "3. Quá nhiệt > 38°C",
      badge: "MAJOR Alarm",
      steps: [
        { who: "TV1", cls: "tv1", title: "Tự chủ tại phòng (không chờ Cloud)", desc: "DHT22 đọc T > 38°C (temp_alarm): auto_edge.cpp ép bật Quạt (GPIO 25, bỏ qua cả manual override) và hú còi Active Buzzer (GPIO 18 LOW)." },
        { who: "TV2", cls: "tv2", title: "Gửi Telemetry T=39.5°C & state_dirty", desc: "Gửi telemetry kèm Client Attributes (fan_on:true, buzzer_on:true, source:\"auto\") qua MQTTS 8883." },
        { who: "TV3", cls: "tv3", title: "Fetch ss_temp_alarm → Tạo MAJOR Alarm", desc: "Rule Chain đọc metadata.ss_temp_alarm (mặc định 38°C). T > th đúng → Create Overheat Alarm (severity: MAJOR, propagateToOwner: true)." },
        { who: "TV4", cls: "tv4", title: "Hiển thị cảnh báo MAJOR trên Web", desc: "alarm-panel.tsx hiện cảnh báo Overheat (MAJOR / ACTIVE_UNACK). Chủ nhà có thể nhấn Ack." },
        { who: "TV1 + TV3", cls: "ok", title: "Hạ nhiệt ≤ 35°C (trễ 3°C) → Tự Clear", desc: "T ≤ (th - 3): TV1 tắt còi, TV3 chạy Check Safe Temp → Clear Overheat Alarm (CLEARED_UNACK), chống bật/tắt chập chờn quanh 38°C." }
      ]
    },
    {
      id: "intrusion",
      label: "4. Xâm nhập (Away Mode)",
      badge: "CRITICAL Alarm",
      steps: [
        { who: "TV4 → TV1", cls: "tv4", title: "Bật Away Mode từ xa qua RPC", desc: "Web gọi setAwayMode(true) → TV2 báo Client Attribute away_mode=true lưu trên ThingsBoard." },
        { who: "TV1", cls: "tv1", title: "PIR phát hiện chuyển động → Hú còi ngay", desc: "away_mode==true && motion==1: TV1 kích hoạt Buzzer tức thì (không bật đèn để tránh lộ vị trí nếu đang ngủ/vắng)." },
        { who: "TV2", cls: "tv2", title: "Gửi telemetry motion=1 lên Broker", desc: "Đóng gói JSON v1 qua MQTTS 8883 tới v1/devices/me/telemetry." },
        { who: "TV3", cls: "tv3", title: "Fetch cs_away_mode → CRITICAL Alarm", desc: "Node Fetch away_mode Attribute đưa metadata.cs_away_mode=\"true\". Check Intrusion đúng → Create Intrusion Alarm (CRITICAL)." },
        { who: "TV1 / TV4", cls: "ok", title: "Tắt còi giữ BTN2 2s hoặc tắt Away Mode", desc: "Giữ BTN2 2s / RPC silenceBuzzer im còi cục bộ cho đợt đó (Alarm vẫn còn để theo dõi). Tắt away_mode hoặc motion=0 → Rule Chain tự Clear." }
      ]
    },
    {
      id: "edge",
      label: "5. Mất mạng & Gửi bù",
      badge: "Edge + LittleFS",
      steps: [
        { who: "TV2", cls: "tv2", title: "Mất Wi-Fi / Restart Server → Edge Mode", desc: "Đặt is_online=false. Vòng lặp Exponential Backoff chờ 2s → 4s → 8s → 16s → max 30s (đã vá mốc g_last_try_ms tại ebf0a59)." },
        { who: "TV1 + TV3", cls: "tv1", title: "LCD hiện OFF • Web báo Offline sau 20s", desc: "TV1 vẫn chạy 4 luật + nút vật lý (<0,2s). Trên Cloud, inactivityTimeout=20000ms của TV3 làm Dashboard TV4 tự chuyển Offline (~20–22s)." },
        { who: "TV2", cls: "tv2", title: "Lưu đệm vòng LittleFS (max 100 gói)", desc: "Mỗi 5s ghi nối JSON đã có sẵn mốc ts UTC gốc vào /offline_queue.jsonl (~8 phút mất mạng). Đầy thì bỏ gói cũ nhất, giữ gói mới nhất." },
        { who: "TV2 → TV3", cls: "tv3", title: "Có mạng lại → Xả hàng đợi 200ms/gói", desc: "Đẩy từng bản tin kèm ts quá khứ qua MQTTS 8883 (tránh dội tải). DB PostgreSQL lưu theo (key, ts) nên trùng không sao. (Đã kiểm KB-1: 5/5 điểm khớp!)" },
        { who: "TV2 → TV4", cls: "tv4", title: "Đồng bộ lại state_dirty & nối liền biểu đồ", desc: "Khi buffered giảm về 0, bản vá ebf0a59 đặt state_dirty=true đẩy trạng thái thật cuối cùng lên Web; biểu đồ tự lấp đầy khoảng trống mất mạng." }
      ]
    }
  ],

  gitHistory: [
    { hash: "f4d044d", tag: "TV3 • M1", cls: "tv3", msg: "Docker ThingsBoard CE, đổi 3 mật khẩu mặc định, Device Profile & RBAC 2 Customer" },
    { hash: "7bb79e0", tag: "TV3 • M2", cls: "tv3", msg: "Bật MQTTS TLS 8883, Rule Chain lọc lỗi/Alarm & minh chứng Wireshark tshark" },
    { hash: "0844eee", tag: "TV3 • M3", cls: "tv3", msg: "Bộ test API Postman/JWT 9 request & 4 kịch bản kiểm thử bất lợi (KB-1..KB-4)" },
    { hash: "fcca69a", tag: "TV3 • M4", cls: "tv3", msg: "Báo cáo độ tin cậy 60s, Checklist bảo mật 12 mục & phân tích kinh tế" },
    { hash: "537dd2a", tag: "TV3 • M4", cls: "tv3", msg: "Bổ sung ảnh minh chứng kiểm toán Git & Pull Request #1 (0 secret, 0 conflict)" },
    { hash: "cf96088", tag: "MERGE PR #1", cls: "ok", msg: "Merge feat/tv3-backend-qa → dev" },
    { hash: "31bbb22", tag: "MERGE PR #2", cls: "tv1", msg: "Merge feat/tv1-hw-edge → dev (cảm biến, 4 luật biên, Wokwi 14 ảnh)" },
    { hash: "0ca4568", tag: "MERGE PR #3", cls: "tv2", msg: "Merge feat/tv2-mqtt-tls → dev (FreeRTOS Core 0, TLS 8883, LittleFS)" },
    { hash: "6080287", tag: "MERGE PR #4", cls: "tv4", msg: "Merge feat/tv4-frontend-ui → dev (React + shadcn/ui + WebSocket JSON)" },
    { hash: "ebf0a59", tag: "TV3 • TÍCH HỢP", cls: "warn", msg: "Đồng nhất thông số 3 tầng (Rule Chain động ss_temp_alarm, Backoff/state_dirty TV2, validate ngưỡng & tooltip TV4)" },
    { hash: "6958a2c", tag: "TV3 • HỖ TRỢ", cls: "tv3", msg: "Thêm sơ đồ đấu nối mạch chuẩn Wokwi (docs/so_do_mach_wokwi.png/.svg) cho TV1" },
    { hash: "4996e2a", tag: "TV3 • HỖ TRỢ", cls: "tv3", msg: "Bổ sung HUONG_DAN_TEST.md (264 dòng) hướng dẫn lắp & test mạch thật trên nhánh dev" }
  ],

  ruleChain: {
    nodes: [
      { id: 6, x: 20, y: 185, w: 148, h: 58, name: "Device Profile Node", type: "PROFILE", group: "core", desc: "Điểm vào đầu tiên (firstNodeIndex = 6). Gắn luật từ SmartRoom_Profile rồi chuyển tiếp mọi message với nhãn 'Success'." },
      { id: 2, x: 208, y: 185, w: 150, h: 58, name: "Message Type Switch", type: "SWITCH", group: "core", desc: "Phân loại message thành 5 luồng: Post telemetry, Post attributes, RPC Request from Device, RPC Request to Device, Other." },
      { id: 1, x: 404, y: 20, w: 158, h: 52, name: "Save Client Attributes", type: "ATTR", group: "core", desc: "Lưu trạng thái thật từ ESP32 (light_on, fan_on, away_mode, auto_mode, fw_ver, source, offline_buffered) vào CLIENT_SCOPE." },
      { id: 7, x: 404, y: 102, w: 162, h: 58, name: "Validate Telemetry", type: "JS FILTER", group: "validate", desc: "Chặn bản tin rỗng, sai kiểu số (NaN/string) và ngoài ngưỡng vật lý: temp ∈ [-20, 100], hum ∈ [0, 100], light_pct ∈ [0, 100], motion ∈ {0, 1}." },
      { id: 8, x: 404, y: 268, w: 158, h: 50, name: "Log Invalid Telemetry", type: "LOG", group: "reject", desc: "Ghi log '[REJECTED TELEMETRY]' cho gói bị chặn (nhánh False của Validate). KHÔNG lưu vào PostgreSQL!" },
      { id: 3, x: 404, y: 338, w: 158, h: 46, name: "Log RPC from Device", type: "LOG", group: "core", desc: "Ghi log RPC khởi phát từ thiết bị (giữ node chuẩn của ThingsBoard)." },
      { id: 4, x: 404, y: 400, w: 158, h: 46, name: "Log Other", type: "LOG", group: "core", desc: "Ghi log các loại message khác (Connect/Disconnect...)." },
      { id: 5, x: 404, y: 462, w: 158, h: 46, name: "RPC Call Request", type: "RPC", group: "core", desc: "Chuyển tiếp lệnh RPC từ REST API (TV4) xuống MQTTS topic v1/devices/me/rpc/request/$id (timeout 60s)." },
      { id: 0, x: 610, y: 102, w: 145, h: 58, name: "Save Timeseries", type: "DB SAVE", group: "save", desc: "Lưu bản tin hợp lệ vào PostgreSQL (useServerTs: false → giữ nguyên mốc ts UTC quá khứ khi ESP32 gửi bù LittleFS!)." },
      { id: 13, x: 610, y: 205, w: 162, h: 62, name: "Fetch away & temp_th", type: "METADATA", group: "fetch", desc: "Cập nhật ebf0a59! Đọc clientAttribute 'away_mode' (→ metadata.cs_away_mode) VÀ sharedAttribute 'temp_alarm' (→ metadata.ss_temp_alarm) cho cả 2 nhánh Alarm!" },
      { id: 9, x: 816, y: 74, w: 154, h: 58, name: "Check Overheat (> th)", type: "JS FILTER", group: "overheat", desc: "Đọc động var th = Number(metadata.ss_temp_alarm) || 38; kiểm tra typeof msg.temp === 'number' && msg.temp > th." },
      { id: 10, x: 1012, y: 20, w: 158, h: 54, name: "Create Overheat", type: "MAJOR", group: "alarm-major", desc: "Tạo Alarm type='Overheat', severity='MAJOR', propagateToOwner=true (đẩy lên tài khoản Customer Room1)." },
      { id: 11, x: 1012, y: 112, w: 158, h: 54, name: "Safe Temp (≤ th−3)", type: "JS FILTER", group: "overheat", desc: "Vùng trễ 3°C khớp auto_edge.cpp của TV1: kiểm tra msg.temp <= (th - 3) (mặc định ≤ 35°C)." },
      { id: 12, x: 1012, y: 196, w: 158, h: 52, name: "Clear Overheat Alarm", type: "CLEAR", group: "clear", desc: "Tự động chuyển Alarm Overheat sang CLEARED_UNACK khi nhiệt độ hạ về vùng an toàn." },
      { id: 14, x: 816, y: 280, w: 158, h: 58, name: "Check Intrusion", type: "JS FILTER", group: "intrusion", desc: "Kiểm tra đồng thời: metadata.cs_away_mode === 'true' && msg.motion === 1." },
      { id: 15, x: 1012, y: 274, w: 158, h: 54, name: "Create Intrusion Alarm", type: "CRITICAL", group: "alarm-crit", desc: "Tạo Alarm type='Intrusion', severity='CRITICAL', propagateToOwner=true (ưu tiên cao nhất!)." },
      { id: 16, x: 1012, y: 360, w: 158, h: 54, name: "Check Away Off / M=0", type: "JS FILTER", group: "intrusion", desc: "Kiểm tra metadata.cs_away_mode === 'false' || msg.motion === 0." },
      { id: 17, x: 1012, y: 444, w: 158, h: 52, name: "Clear Intrusion Alarm", type: "CLEAR", group: "clear", desc: "Tự động xóa Alarm Intrusion khi tắt chế độ Away hoặc hết chuyển động." }
    ],
    edges: [
      { from: 6, to: 2, label: "Success" },
      { from: 2, to: 1, label: "Post attr" },
      { from: 2, to: 7, label: "Telemetry" },
      { from: 2, to: 3, label: "RPC Dev" },
      { from: 2, to: 4, label: "Other" },
      { from: 2, to: 5, label: "RPC Req" },
      { from: 7, to: 0, label: "True" },
      { from: 7, to: 8, label: "False" },
      { from: 0, to: 13, label: "Success" },
      { from: 13, to: 9, label: "Success" },
      { from: 13, to: 14, label: "Success" },
      { from: 9, to: 10, label: "True" },
      { from: 9, to: 11, label: "False" },
      { from: 11, to: 12, label: "True" },
      { from: 14, to: 15, label: "True" },
      { from: 14, to: 16, label: "False" },
      { from: 16, to: 17, label: "True" }
    ]
  },

  files: [
    {
      path: "docker-compose.yml",
      cat: "infra",
      lines: 33,
      bytes: 1094,
      owner: "TV3",
      protect: "shared",
      role: "Khởi chạy toàn bộ ThingsBoard CE + PostgreSQL bằng 1 lệnh duy nhất (NFR-07).",
      why: "Giúp tái lập môi trường giống hệt nhau trên mọi máy trong ≤ 3 phút (thực tế: 46,85s), không cần cài Java/PostgreSQL tay, không vendor lock-in.",
      links: "Phơi cổng 8080 (TV4 Web/REST), 8883 (TV2 MQTTS TLS), 1883 (so sánh Wireshark M2); gắn read-only ./backend/certs:/certs:ro; volume tb-data giữ dữ liệu bền vững.",
      snippetLang: "yaml",
      snippet: `services:
  thingsboard:
    image: thingsboard/tb-postgres:latest
    container_name: smartroom_thingsboard
    ports:
      - "\${TB_HTTP_PORT:-8080}:9090"
      - "\${TB_MQTT_PORT:-1883}:1883"
      - "\${TB_MQTTS_PORT:-8883}:8883"
    environment:
      - SQL_TTL_TS_TS_KEY_VALUE_TTL=\${SQL_TTL_TS_TS_KEY_VALUE_TTL:-2592000} # 30 ngày
      - MQTT_SSL_ENABLED=\${MQTT_SSL_ENABLED:-true}
      - MQTT_SSL_CREDENTIALS_TYPE=PEM
      - MQTT_SSL_PEM_CERT=/certs/server.crt
      - MQTT_SSL_PEM_KEY=/certs/server.key
      - MQTT_SSL_PEM_KEY_PASSWORD=    # Bắt buộc rỗng (khóa PKCS#8 không mật khẩu)
    volumes:
      - tb-data:/data
      - ./backend/certs:/certs:ro
    healthcheck:
      test: ["CMD-SHELL", "wget -q --spider http://localhost:9090/api/noauth/userPasswordPolicy || exit 1"]`,
      viva: "Tại sao dùng wget thay vì curl? → Image tb-postgres không cài sẵn curl nên healthcheck cũ bị kẹt 'starting' mãi. Tại sao vẫn mở 1883? → Phục vụ so sánh Wireshark M2 & mạng thử nghiệm; vận hành thật phải đóng 1883."
    },
    {
      path: ".env.example",
      cat: "infra",
      lines: 21,
      bytes: 759,
      owner: "TV3",
      protect: "exclusive",
      role: "Tệp mẫu biến môi trường (cổng, TTL 30 ngày, placeholder mật khẩu mạnh ≥ 12 ký tự).",
      why: "Cho phép thành viên khác copy thành .env cục bộ để chạy setup_thingsboard.py mà không bao giờ phải đưa mật khẩu thật lên GitHub.",
      links: "Được đọc bởi docker-compose.yml và toàn bộ script Python trong backend/.",
      snippetLang: "env",
      snippet: `TB_HTTP_PORT=8080
TB_MQTTS_PORT=8883
MQTT_SSL_ENABLED=true
SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000   # 30 ngày lưu trữ (NFR-03 & Luật DLCN 2025)
TB_SYSADMIN_NEW_PASS=CHANGE_ME_STRONG_PASS_1
TB_TENANT_NEW_PASS=CHANGE_ME_STRONG_PASS_2
TB_ROOM1_EMAIL=room1@smartroom.local
TB_OTHER_EMAIL=other@smartroom.local`,
      viva: "File .env thật nằm ở đâu? → Chỉ trên máy cục bộ, bị .gitignore chặn tuyệt đối."
    },
    {
      path: ".gitignore",
      cat: "infra",
      lines: 43,
      bytes: 674,
      owner: "TV3",
      protect: "shared",
      role: "Chốt chặn tự động cấm commit bí mật (.env, secrets.h, *.key, *.crt) & rác build.",
      why: "Bảo vệ OWASP I1/I6 và Mục #4 Checklist bảo mật (0 bí mật lọt vào lịch sử Git).",
      links: "Bảo vệ cả TV2 (secrets.h, ca_cert.h) lẫn TV3 (.env, .env.runtime, *.key, *.crt, *.srl).",
      snippetLang: "text",
      snippet: `.env
*.env
!*.env.example
firmware/include/secrets.h
firmware/include/ca_cert.h
backend/certs/*.key
backend/certs/*.crt
backend/certs/*.srl
.env.runtime
test.md`,
      viva: "Làm sao chứng minh không rò rỉ bí mật? → Kiểm tra git ls-files và git log (m4_02_git_audit_and_pr.png): 0 file bí mật, 0 chuỗi setInsecure/CERT_NONE."
    },
    {
      path: "backend/certs/gen_certs.ps1",
      cat: "certs",
      lines: 73,
      bytes: 3248,
      owner: "TV3",
      protect: "exclusive",
      role: "Script PowerShell/OpenSSL sinh Root CA X.509 v3 & Server Cert PKCS#8 cho MQTTS 8883.",
      why: "Không dùng cert công cộng (LAN IP không có tên miền) mà tự dựng CA riêng để ESP32 & Python xác minh đầy đủ chuỗi tin cậy (không dùng setInsecure()).",
      links: "Tạo server.crt/server.key gắn vào Docker (TV3) và ca.crt gửi nội bộ cho TV2 nhúng vào firmware/include/ca_cert.h.",
      snippetLang: "powershell",
      snippet: `# 1. Root CA chuẩn X.509 v3 (OpenSSL 3.x / Python 3.14 bắt buộc)
basicConstraints=critical,CA:TRUE
keyUsage=critical,keyCertSign,cRLSign

# 2. Server Cert kèm SAN khớp localhost, 127.0.0.1 và IP LAN
subjectAltName=DNS:localhost,IP:127.0.0.1,IP:$ServerIP

# 3. Chuyển private key sang chuẩn PKCS#8 không mật khẩu (Netty/ThingsBoard yêu cầu)
Invoke-OpenSsl @("pkcs8", "-topk8", "-nocrypt", "-in", "server_rsa.key", "-out", "server.key")
Invoke-OpenSsl @("verify", "-CAfile", "ca.crt", "server.crt")`,
      viva: "2 lỗi từng gặp? → (1) OpenSSL 3.x / Python 3.14 bắt buộc Root CA có BasicConstraints=CA:TRUE; (2) ThingsBoard/Netty đòi khóa server.key chuẩn PKCS#8 không mật khẩu."
    },
    {
      path: "backend/certs/README_CERTS.md",
      cat: "certs",
      lines: 10,
      bytes: 707,
      owner: "TV3",
      protect: "exclusive",
      role: "Hướng dẫn 5 bước tái tạo chứng chỉ TLS trên máy bất kỳ khi đổi mạng/IP LAN.",
      why: "Khi demo đổi sang Hotspot 4G, IP máy chủ đổi → chỉ cần chạy lại script với -ServerIP mới và gửi lại ca.crt cho TV2.",
      links: "Cầu nối thao tác giữa TV3 và TV2 trước ngày bảo vệ.",
      snippetLang: "bash",
      snippet: `powershell -ExecutionPolicy Bypass -File backend/certs/gen_certs.ps1 -ServerIP <IP_LAN>
docker compose up -d
# Copy nội dung ca.crt (KHÔNG copy *.key) cho TV2 dán vào firmware/include/ca_cert.h`,
      viva: "Đổi từ Wi-Fi nhà sang Hotspot 4G trên lớp thì TLS có lỗi không? → Có nếu IP LAN không nằm trong SAN. Phải chạy lại gen_certs.ps1 theo IP mới!"
    },
    {
      path: "backend/thingsboard/tb.env.example",
      cat: "tb",
      lines: 8,
      bytes: 293,
      owner: "TV3",
      protect: "exclusive",
      role: "Mẫu cấu hình biến môi trường riêng cho ThingsBoard CE (TLS 8883 + TTL 30 ngày).",
      why: "Ghi nhận chuẩn hóa toàn bộ thông số SSL & retention dùng chung trong docker-compose.yml.",
      links: "Tham chiếu cho Checklist bảo mật #3, #6, #11.",
      snippetLang: "env",
      snippet: `MQTT_SSL_ENABLED=true
MQTT_SSL_BIND_PORT=8883
MQTT_SSL_CREDENTIALS_TYPE=PEM
MQTT_SSL_PEM_CERT=/certs/server.crt
MQTT_SSL_PEM_KEY=/certs/server.key
MQTT_SSL_PEM_KEY_PASSWORD=
SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000`,
      viva: "Tại sao 2.592.000 giây? → 30 × 24 × 3600 = 2.592.000s (đạt NFR-03 ≥ 30 ngày và tuân thủ giới hạn lưu trữ DLCN)."
    },
    {
      path: "backend/thingsboard/device_profile.json",
      cat: "tb",
      lines: 32,
      bytes: 939,
      owner: "TV3",
      protect: "exclusive",
      role: "Cấu hình export sạch của SmartRoom_Profile (MQTT JSON + inactivityTimeout 20s).",
      why: "Import lặp lại trên máy mới không chứa UUID/mật khẩu nội bộ; quy định ngưỡng phát hiện Offline chuẩn 20.000 ms.",
      links: "TV4 đọc active/lastActivityTime dựa đúng vào ngưỡng 20s này để đổi badge Online → Offline.",
      snippetLang: "json",
      snippet: `{
  "name": "SmartRoom_Profile",
  "transportType": "MQTT",
  "provisionType": "DISABLED",
  "profileData": {
    "transportConfiguration": {
      "deviceTelemetryTopic": "v1/devices/me/telemetry",
      "deviceAttributesTopic": "v1/devices/me/attributes",
      "transportPayloadTypeConfiguration": { "transportPayloadType": "JSON" }
    }
  },
  "serverAttributesConfigured": { "inactivityTimeout": 20000 }
}`,
      viva: "Sao TV4 đo Offline mất ~22 giây dù đặt 20 giây? → Do chu kỳ quét inactivity của ThingsBoard có độ trễ nhỏ vài giây."
    },
    {
      path: "backend/thingsboard/setup_thingsboard.py",
      cat: "tb",
      lines: 396,
      bytes: 15424,
      owner: "TV3",
      protect: "exclusive",
      role: "Tự động hóa khởi tạo & nghiệm thu M1 (idempotent — chạy nhiều lần vẫn an toàn).",
      why: "Đo thời gian boot (NFR-07), đổi mật khẩu mặc định 3 tài khoản (sysadmin/tenant/customer), tạo Profile, 2 Customer (Room1/Other), kích hoạt user không cần SMTP qua activationLink, tạo SmartRoom_Node01 + inactivity 20s, lưu ID/token vào .env.runtime (che log dạng 8MqJ...wiKk) và kiểm tra RBAC 200/403/401.",
      links: "Cung cấp Device UUID, Customer Room1/Other cho TV4 & Access Token cho TV2.",
      snippetLang: "python",
      snippet: `# Kiểm tra JSON hợp lệ chứa "minimumLength" (tránh HTTP 200 rỗng lúc Spring Boot vừa mở port)
if r.status_code == 200 and r.text.strip().startswith("{"):
    if "minimumLength" in r.json(): return round(elapsed, 2)

# Kiểm thử phân quyền & cô lập Customer (M1-RBAC)
r_c1_get   = requests.get(f"{base_url}/api/device/{dev_id}", headers=tb_headers(c1_tok)).status_code # 200
r_c2_get   = requests.get(f"{base_url}/api/device/{dev_id}", headers=tb_headers(c2_tok)).status_code # 403
r_anon_get = requests.get(f"{base_url}/api/device/{dev_id}").status_code                            # 401`,
      viva: "Sao không cần SMTP vẫn kích hoạt được Customer user? → Gọi /api/user/{uid}/activationLink lấy activateToken rồi POST /api/noauth/activate để đặt mật khẩu trực tiếp."
    },
    {
      path: "backend/thingsboard/setup_rule_chain.py",
      cat: "tb",
      lines: 300,
      bytes: 12321,
      owner: "TV3",
      protect: "exclusive",
      role: "Script idempotent dựng nhánh Rule Chain (18 node, 17 kết nối) và export JSON sạch.",
      why: "Giữ nguyên 7 node lõi ThingsBoard + gắn thêm 11 node SmartRoom (Validate JS, Log Invalid, Overheat MAJOR/Clear, Fetch away_mode, Intrusion CRITICAL/Clear). Lưu ý: bản gốc này gán cứng ngưỡng 38/35°C trước commit ebf0a59!",
      links: "Sinh bản đầu của smartroom_root_rule.json (sau đó commit ebf0a59 nâng cấp JSON lên đọc động ss_temp_alarm).",
      snippetLang: "python",
      snippet: `validate_js = (
  "if (msg.temp == null && msg.hum == null && msg.light_pct == null && msg.motion == null) { return false; }\\n"
  "if (msg.temp != null && (typeof msg.temp !== 'number' || isNaN(msg.temp) || msg.temp < -20 || msg.temp > 100)) { return false; }\\n"
  "if (msg.hum != null && (typeof msg.hum !== 'number' || isNaN(msg.hum) || msg.hum < 0 || msg.hum > 100)) { return false; }\\n"
  "if (msg.light_pct != null && (typeof msg.light_pct !== 'number' || isNaN(msg.light_pct) || msg.light_pct < 0 || msg.light_pct > 100)) { return false; }\\n"
  "if (msg.motion != null && (typeof msg.motion !== 'number' || (msg.motion !== 0 && msg.motion !== 1))) { return false; }\\n"
  "return true;"
)`,
      viva: "Điểm thầy có thể soi! → setup_rule_chain.py đang để tĩnh 38/35°C còn smartroom_root_rule.json đã cập nhật động ss_temp_alarm ở commit ebf0a59 — cần biết rõ để giải thích!"
    },
    {
      path: "backend/thingsboard/rule_chains/smartroom_root_rule.json",
      cat: "tb",
      lines: 412,
      bytes: 14339,
      owner: "TV3",
      protect: "exclusive",
      role: "Bản Rule Chain chuẩn mới nhất (sau commit ebf0a59) — lọc rác + Alarm Overheat ĐỘNG + Intrusion.",
      why: "Cho phép TV4 đổi ngưỡng temp_alarm ngay trên Web mà không cần sửa Rule Chain! Đã đổi thứ tự: Save Timeseries (0) → Fetch away_mode & temp_alarm (13) → chạy song song Check Overheat (9) và Check Intrusion (14).",
      links: "Liên kết trực tiếp TV2 (away_mode Client Attr + telemetry), TV4 (temp_alarm Shared Attr + Alarm panel) và TV1 (vùng trễ 3°C khớp auto_edge.cpp).",
      snippetLang: "javascript",
      snippet: `// Node 9: Check Overheat (> th) — đã nâng cấp đọc động ở ebf0a59!
var th = Number(metadata.ss_temp_alarm);
if (!isFinite(th)) { th = 38; }
return typeof msg.temp === 'number' && msg.temp > th;

// Node 11: Check Safe Temp (<= th - 3) — trễ 3°C chống chập chờn
var th = Number(metadata.ss_temp_alarm);
if (!isFinite(th)) { th = 38; }
return typeof msg.temp === 'number' && msg.temp <= (th - 3);`,
      viva: "Tại sao lại đổi scriptLang từ TBEL sang JS? → TBEL trên ThingsBoard 4.2 lỗi biên dịch với 'instanceof Number', chuyển sang JS chuẩn ('typeof ... !== number || isNaN') ổn định 100%."
    },
    {
      path: "backend/tests/test_mqtts_e2e.py",
      cat: "qa",
      lines: 203,
      bytes: 9540,
      owner: "TV3",
      protect: "exclusive",
      role: "Kiểm thử End-to-End M2: Negative CA, Telemetry TLS 8883, lọc rác & 2 loại Alarm.",
      why: "Chứng minh kết nối TLS không tin cậy ca.crt BỊ TỪ CHỐI (SSLCertVerificationError), payload 999.9°C bị chặn, Overheat (MAJOR→CLEARED) và Intrusion (CRITICAL→CLEARED) chạy tự động.",
      links: "Xác nhận hợp đồng MQTTS với TV2 và chuỗi Alarm với TV4.",
      snippetLang: "python",
      snippet: `# 1. Negative CA Test: không nạp ca_certs -> BẮT BUỘC ném SSLCertVerificationError
bad_c.tls_set(cert_reqs=ssl.CERT_REQUIRED, tls_version=ssl.PROTOCOL_TLS_CLIENT)
bad_c.connect(mq_host, mq_port, 10)  # -> Phải bị chặn!

# 3. Payload rác -> DB vẫn giữ nguyên 29.4°C
mqtts_publish(..., {"ts": ts_now + 1000, "values": {"v": 1, "temp": 999.9, "hum": -50.0, ...}})`,
      viva: "Negative test có ý nghĩa gì? → Chứng minh client KHÔNG lén dùng CERT_NONE/setInsecure() — chứng chỉ giả hoặc không tin cậy CA chắc chắn bị ngắt."
    },
    {
      path: "backend/tests/test_api_security.py",
      cat: "qa",
      lines: 199,
      bytes: 8656,
      owner: "TV3",
      protect: "exclusive",
      role: "Kiểm thử tự động 9/9 test case khớp 100% với Postman Suite (JWT, NFR-01/03, 401/403).",
      why: "Dựng luồng nền RPC responder qua MQTTS 8883 để đo thật độ trễ Two-Way RPC (106,8 ms ≤ 2000 ms), truy vấn telemetry 24h (353,3 ms ≤ 1500 ms), và cô lập 401/403.",
      links: "Kiểm chứng toàn bộ API mà TV4 tiêu thụ trên Dashboard.",
      snippetLang: "python",
      snippet: `# API-04: GET 24h Telemetry limit=100 -> đo 353.3 ms (NFR-03 <= 1500 ms)
# API-05: POST Two-Way RPC setLight -> đo 106.8 ms (NFR-01 <= 2000 ms)
# API-07: Anonymous GET Telemetry -> HTTP 401 (12.2 ms)
# API-08: Other Customer GET Room1 -> HTTP 403 (17.6 ms)
# API-09: Other Customer POST RPC Room1 -> HTTP 403 (41.6 ms)`,
      viva: "Sự khác nhau giữa HTTP 401 và 403? → 401 Unauthorized là CHƯA xác thực (thiếu/sai JWT); 403 Forbidden là ĐÃ đăng nhập hợp lệ nhưng KHÔNG CÓ QUYỀN trên thiết bị của Room1."
    },
    {
      path: "backend/tests/SmartRoom_API.postman_collection.json",
      cat: "qa",
      lines: 251,
      bytes: 8237,
      owner: "TV3",
      protect: "exclusive",
      role: "Bộ kiểm thử Postman Collection v2.1 gồm 9 request + script test tự động.",
      why: "Phục vụ demo trực quan trên lớp (chạy Collection Runner xanh 9/9) và kiểm tra bảo mật API chuẩn giáo trình Chương 4 & 5.",
      links: "TV4 có thể import kèm môi trường mẫu để tự kiểm thử endpoint.",
      snippetLang: "javascript",
      snippet: `// Pre-request script tự động tính cửa sổ 24 giờ gần nhất
var now = Date.now();
pm.environment.set('end_ts', String(now));
pm.environment.set('start_ts', String(now - 24 * 60 * 60 * 1000));

// Test assertion cho API-08
pm.test('Co lap du lieu Customer - GET bi chan (HTTP 403)', function () {
  pm.response.to.have.status(403);
});`,
      viva: "Cần truyền tham số nào khi truy vấn lịch sử? → keys, startTs, endTs và limit (tránh query không giới hạn làm treo trình duyệt/server — NFR-03)."
    },
    {
      path: "backend/tests/SmartRoom_Local.postman_environment.json",
      cat: "qa",
      lines: 18,
      bytes: 1029,
      owner: "TV3",
      protect: "exclusive",
      role: "Mẫu biến môi trường Postman sạch (KHÔNG chứa mật khẩu/UUID thật).",
      why: "Cho phép commit lên GitHub an toàn (placeholder DIEN_MAT_KHAU_..._TRONG_ENV).",
      links: "Đi cặp với SmartRoom_API.postman_collection.json.",
      snippetLang: "json",
      snippet: `{"key": "base_url", "value": "http://localhost:8080"},
{"key": "admin_password", "value": "DIEN_MAT_KHAU_TENANT_TRONG_ENV"},
{"key": "device_id", "value": "PASTE_DEVICE_UUID_TRONG_ENV_RUNTIME"}`,
      viva: "Giữ vệ sinh Git: không bao giờ export Postman environment kèm password/JWT thật!"
    },
    {
      path: "backend/tests/test_adverse_offline_recovery.py",
      cat: "qa",
      lines: 134,
      bytes: 5013,
      owner: "TV3",
      protect: "exclusive",
      role: "Kịch bản bất lợi KB-1: Mô phỏng mất mạng 15s, lưu đệm 5 gói ts quá khứ & xả bù.",
      why: "Chứng minh phía Cloud ThingsBoard + PostgreSQL giữ nguyên mốc ts quá khứ (useServerTs=false), đạt 5/5 điểm (0% mất dữ liệu).",
      links: "Đối xứng với logic LittleFS Ring Buffer của TV2 (offline_buffer.cpp).",
      snippetLang: "python",
      snippet: `# 5 bản tin với mốc ts lùi 90s trong quá khứ (26.1°C .. 26.5°C, cách 3s)
msg = {"ts": ts_ms, "values": {"v": 1, "temp": round(26.1 + i * 0.1, 1), ...}}
# Xả từng gói cách nhau 200ms (giống DRAIN_INTERVAL_MS của TV2)
info = c.publish("v1/devices/me/telemetry", line, qos=1)
time.sleep(0.2)`,
      viva: "Tại sao gửi bù không bị gắn nhầm giờ hiện tại? → Vì Rule Chain đặt useServerTs: false và JSON có khóa 'ts' gốc từ NTP UTC."
    },
    {
      path: "backend/tests/test_adverse_restart.py",
      cat: "qa",
      lines: 153,
      bytes: 6065,
      owner: "TV3",
      protect: "exclusive",
      role: "Kịch bản bất lợi KB-2: Restart Docker ThingsBoard & Exponential Backoff reconnect.",
      why: "Gửi 27.7°C → docker compose restart → thử lại 2→4→8→16→30s (6 lần, phục hồi sau 65,78s) → gửi 28.8°C → kiểm tra DB còn đủ cả 2 mốc.",
      links: "Khớp thuật toán Backoff trong mqtt_tls.cpp (TV2). Xác nhận volume tb-data bền vững.",
      snippetLang: "python",
      snippet: `backoff = 2
while (time.time() - t_start) < 180:
    try:
        mqtts_pub(..., {"ts": ts_post, "values": {..., "temp": 28.8}})
        reconnected = True; break
    except Exception:
        time.sleep(backoff)
        backoff = min(backoff * 2, 30)  # 2 -> 4 -> 8 -> 16 -> 30s`,
      viva: "Tại sao dùng Exponential Backoff thay vì thử lại mỗi 0,5s? → Tránh 'bão kết nối' (reconnect storm) đánh sập broker khi server vừa khởi động lại với nhiều thiết bị."
    },
    {
      path: "backend/tests/test_adverse_malformed.py",
      cat: "qa",
      lines: 129,
      bytes: 4747,
      owner: "TV3",
      protect: "exclusive",
      role: "Kịch bản bất lợi KB-3: Bắn 5 payload lỗi/rác qua MQTTS 8883.",
      why: "Gửi mốc chuẩn 29.1°C rồi bắn 5 mẫu: JSON vỡ cú pháp, chuỗi 'abc'/null, temp=999.9 & hum=-50, motion=9, và {}. Xác nhận 5/5 bị loại bỏ, DB vẫn giữ 29.1°C / motion=0.",
      links: "Phòng thủ chiều sâu bổ sung cho việc lọc NaN trên DHT22 (TV1) và kiểm tra parse JSON (TV2).",
      snippetLang: "python",
      snippet: `BAD_PAYLOADS = [
    "{temp: 25, invalid_json",
    '{"v": 1, "temp": "abc", "hum": null}',
    '{"v": 1, "temp": 999.9, "hum": -50}',
    '{"v": 1, "motion": 9}',
    "{}",
]
# Mở session MQTTS riêng từng mẫu (vì broker chủ động ngắt client gửi JSON vỡ cú pháp)`,
      viva: "Điều gì xảy ra ở gói đầu tiên? → ThingsBoard Broker ngắt kết nối TCP/MQTT ngay khi gặp JSON vỡ cú pháp — hành vi bảo vệ chuẩn nên script tách mỗi mẫu 1 session."
    },
    {
      path: "backend/tests/test_adverse_burst.py",
      cat: "qa",
      lines: 181,
      bytes: 7180,
      owner: "TV3",
      protect: "exclusive",
      role: "Kịch bản bất lợi KB-4: Tải đột biến 10 thiết bị ảo (200 tin / 27,12s ≈ 442,5 tin/phút).",
      why: "Tạo tạm SmartRoom_Burst_01..10 (token riêng) bắn song song, đồng thời theo dõi SmartRoom_Node01 (9/9 OK, 0 rớt mạng), rồi dọn sạch 10 thiết bị trong block finally.",
      links: "Chứng minh server Docker dư sức phục vụ mở rộng 1 phòng → 10 phòng (~2,2× ngưỡng 200 tin/phút).",
      snippetLang: "python",
      snippet: `NUM_WORKERS = 10
MSGS_PER_WORKER = 20   # 200 tin tổng cộng
INTERVAL_S = 1.2
# Kết quả thực tế: 200/200 trong 27.12s (~442.5 tin/phút >= 200) | Node01: 9/9, 0 drop`,
      viva: "Tại sao tạo 10 thiết bị ảo thay vì dùng 1 token của Node01? → Vì MQTT broker ngắt phiên cũ nếu nhiều client trùng danh tính/token, đồng thời kiểm tra cô lập phiên thực tế."
    },
    {
      path: "backend/tests/sim_device_stability.py",
      cat: "qa",
      lines: 156,
      bytes: 5948,
      owner: "TV3",
      protect: "exclusive",
      role: "Giả lập ESP32 phát MQTTS 8883 chu kỳ 5s (mặc định 60s hoặc --hours 24/72).",
      why: "Tạo phiên xác minh công cụ & pipeline ngắn hạn 60s (12/12 gói) trước khi chạy thật 24–72h cùng ESP32.",
      links: "Xuất JSON summary đầu vào cho reliability_summary.py.",
      snippetLang: "python",
      snippet: `temp_val = round(27.8 + 0.3 * math.sin(i * 0.5), 2)
hum_val  = round(61.2 + 0.8 * math.cos(i * 0.4), 2)
# Đồng bộ fw_ver: "1.0.0-sim" qua v1/devices/me/attributes (Checklist #9)`,
      viva: "Thành thật khi bảo vệ: đây là giả lập 60s xác minh pipeline, KHÔNG thay thế log chạy thử 24–72h trên mạch ESP32 thật!"
    },
    {
      path: "backend/tests/reliability_summary.py",
      cat: "qa",
      lines: 230,
      bytes: 10158,
      owner: "TV3",
      protect: "exclusive",
      role: "Tổng hợp 3 chỉ tiêu độ tin cậy (NFR-04 ≥ 98%, uptime liên tục max, số lần can thiệp).",
      why: "Hỗ trợ cả --from-api (truy vấn thẳng PostgreSQL/ThingsBoard REST API) lẫn chế độ thủ công để đối soát độc lập không chỉ dựa vào log client.",
      links: "Dùng để nghiệm thu sau đợt chạy 24–72h cùng TV1 & TV2.",
      snippetLang: "python",
      snippet: `def compute_continuity_metrics(timestamps, interval_s, gap_threshold_s):
    # gap_threshold mặc định = max(interval*4, 25s)
    # Tính max_gap_s & longest_continuous_s theo dãy ts UTC thực tế từ DB
    return round(max_gap_s, 2), round(longest_seg_s, 2)`,
      viva: "Sao không chỉ đếm số gói client báo đã publish? → Phải đối soát trực tiếp từ DB qua REST API mới chứng minh không rớt gói ở broker/Rule Engine!"
    },
    {
      path: "backend/tests/render_evidence.py",
      cat: "qa",
      lines: 93,
      bytes: 3260,
      owner: "TV3",
      protect: "exclusive",
      role: "Tiện ích Pillow vẽ 11 ảnh minh chứng Terminal độ phân giải 1480px sắc nét.",
      why: "Chuẩn hóa giao diện bảng kết quả, badge PASS/FAIL và màu sắc nhất quán cho Báo cáo & Slide bảo vệ.",
      links: "Phục vụ cả thư mục docs/security/evidences/ và docs/testing/evidences/.",
      snippetLang: "python",
      snippet: `render_terminal_evidence(
    out_path="...", title="...", subtitle="...",
    lines=[("cmd", "$ ..."), ("ok", "[PASS] ...")],
    badge_text="PASS", badge_ok=True
)`,
      viva: "Lưu ý minh chứng: 11 ảnh là output thực tế được render sạch thành PNG đẹp, đồng thời repo vẫn giữ nguyên script gốc để thầy có thể chạy lại trực tiếp!"
    },
    {
      path: "docs/security/security_checklist_12.md",
      cat: "docs",
      lines: 43,
      bytes: 9569,
      owner: "TV3",
      protect: "exclusive",
      role: "Bảng nghiệm thu 12 mục bảo mật (Chương 4 Mục 4.5.5), OWASP IoT Top 10 & Pháp lý VN 2025.",
      why: "Đạt 11/12 mục hoàn chỉnh, ghi trung thực mục #12 đang chờ gộp log 24–72h từ mạch ESP32 thật; kèm Bảng 1 (Danh mục tài sản) & Bảng 2 (Đối chiếu pháp lý).",
      links: "Tổng hợp bảo mật cho cả 3 tầng TV1 (điện 5V DC), TV2 (setCACert/secrets.h), TV3 (TLS/JWT/TTL).",
      snippetLang: "markdown",
      snippet: `- [x] 1..11: Đổi PW mặc định, Token riêng, MQTTS 8883, Git sạch,
  JWT 401/403, Đóng cổng thừa, Rule Chain lọc rác, Danh mục tài sản,
  fw_ver, Tải 5V DC, TTL 30 ngày & Luật Bảo vệ DLCN 2025
- [ ] 12: Đủ 4/4 KB bất lợi + 6 lỗi + sim 60s; CHỜ gộp log 24–72h mạch thật`,
      viva: "Cảm biến PIR liên quan gì tới luật? → Suy ra giờ có/vắng người trong hộ gia đình → dữ liệu nhạy cảm theo Luật Bảo vệ DLCN 2025 → phải tối giản hóa (0 camera/mic), tự host LAN, TTL 30 ngày & cô lập Customer."
    },
    {
      path: "docs/testing/test_results_and_error_log.md",
      cat: "docs",
      lines: 64,
      bytes: 10126,
      owner: "TV3",
      protect: "shared",
      role: "Tổng hợp kết quả M1–M3, 4 kịch bản bất lợi, thống kê 60s & Nhật ký 6 lỗi thực tế.",
      why: "Minh chứng sống động nhất khi thầy hỏi 'Nhóm gặp khó khăn/lỗi gì và xử lý ra sao?'.",
      links: "Khung chung để TV1/TV2/TV4 bổ sung lỗi và log tích hợp cuối kỳ.",
      snippetLang: "markdown",
      snippet: `6 lỗi thực tế TV3 tự gỡ:
1. curl healthcheck kẹt starting -> đổi sang wget
2. HTTP 200 rỗng khi Spring Boot boot -> check JSON "minimumLength"
3. Netty SSL/Python 3.14 -> PKCS#8 + password rỗng + CA:TRUE
4. TBEL 'instanceof Number' lỗi -> chuyển scriptLang sang JS
5. Windows thiếu Npcap -> alpine+tcpdump --net=container -> tshark -r
6. JSON vỡ làm broker ngắt session -> KB-3 mở session riêng từng mẫu`,
      viva: "Thầy RẤT thích nghe mục Nhật ký lỗi (Error Log) vì chứng tỏ nhóm tự làm, tự debug thật chứ không chép mẫu!"
    },
    {
      path: "docs/report/economic_analysis.md",
      cat: "docs",
      lines: 48,
      bytes: 3808,
      owner: "TV3",
      protect: "exclusive",
      role: "Bảng BOM 440k, CapEx 500k, OpEx 185k/năm, TCO 5 năm 1,425M & Độ nhạy 2 kịch bản.",
      why: "Chứng minh tính khả thi kinh tế chuẩn Chương 1 Mục 1.6 (cả Base Case lãi +268k/năm lẫn trường hợp xấu Conservative Case ~10,4 năm hoàn vốn).",
      links: "Phản biện thẳng đề xuất cải thiện: dùng chung 1 host LAN cho 3–4 phòng để chia nhỏ OpEx cố định.",
      snippetLang: "text",
      snippet: `Base Case        : CapEx 500k | OpEx 185k/năm | Tiết kiệm 453k/năm | Ròng +268k/năm | Hoàn vốn ~1,9 năm
Conservative Case: CapEx 500k | OpEx 222k/năm | Tiết kiệm 270k/năm | Ròng  +48k/năm | Hoàn vốn ~10,4 năm`,
      viva: "Nhấn mạnh tính trung thực: ở kịch bản thận trọng 1 phòng không hoàn vốn theo tiền điện trong 5 năm — giá trị cốt lõi là an ninh + tiện nghi; dùng chung server cho 3–4 phòng mới tối ưu!"
    },
    {
      path: "HUONG_DAN_TEST.md",
      cat: "pm",
      lines: 264,
      bytes: 21314,
      owner: "TV3",
      protect: "shared",
      role: "Tài liệu hướng dẫn lắp ráp mạch thật & kiểm thử toàn diện nhánh dev (TV3 viết cho TV1).",
      why: "Sau khi merge 4 PR (commit ebf0a59), TV3 biên soạn checklist linh kiện, 4 chi tiết dễ sai (Relay H/L, Buzzer Active-LOW, sụt áp brownout, cân chỉnh PIR/LDR) và các bước tích hợp đầy đủ.",
      links: "Kết nối TV3 (PM) ↔ TV1 (lắp mạch thật) + TV2 (secrets.h/ca_cert.h) + TV4 (Dashboard).",
      snippetLang: "markdown",
      snippet: `4 chi tiết phần cứng dễ sai:
1. Relay jumper đặt H khớp RELAY_ON_LEVEL=HIGH
2. Còi Active-LOW (BUZZER_ON_LEVEL=LOW)
3. Nguồn USB 5V >= 1A-2A tránh Brownout reset khi đóng 2 Relay
4. PIR chờ ổn định 30-60s, LDR phải cấp 3.3V (chân AO -> GPIO 34 ADC1)`,
      viva: "Cho thấy vai trò PM thực chất của TV3: không chỉ code backend mà còn lo điều phối tích hợp & tháo gỡ cho đồng đội."
    },
    {
      path: "README.md",
      cat: "pm",
      lines: 340,
      bytes: 32426,
      owner: "TV3",
      protect: "shared",
      role: "Single Source of Truth: kiến trúc 4 lớp, hợp đồng JSON v1, cây thư mục, quy tắc Git & Quick Start.",
      why: "Chốt ranh giới sở hữu thư mục độc quyền (Zero-Conflict) để 4 thành viên làm song song không ghi đè file nhau.",
      links: "File định hướng chung cho cả TV1, TV2, TV3, TV4. Lưu ý: bản README.md là phân công CUỐI CÙNG (thay đổi so với đề cương sơ bộ ban đầu).",
      snippetLang: "text",
      snippet: `TV1: firmware/src/hw_edge/, firmware/wokwi/     (feat/tv1-hw-edge)
TV2: firmware/src/net_mqtt/                     (feat/tv2-mqtt-tls)
TV3: backend/, docker-compose.yml, docs/        (feat/tv3-backend-qa)
TV4: web/, docs/slides/, docs/demo/             (feat/tv4-frontend-ui)`,
      viva: "Nếu thầy hỏi sao De_Xuat_Du_An_SmartHome_IT4735.md mục 1.1 lại ghi phân công khác README.md? → Giải thích ngay: đề xuất ban đầu là bản nháp, khi triển khai nhóm cập nhật phân công chính thức trong README.md & git branch (TV3 = PM, Backend, Bảo mật & QA)!"
    }
  ],

  securityChecklist: [
    { id: 1, done: true, title: "Đổi toàn bộ mật khẩu mặc định ThingsBoard", owasp: "I1", detail: "sysadmin, tenant, customer: mật khẩu cũ đều HTTP 401; mật khẩu mới ≥12 ký tự trong .env → HTTP 200.", evidence: "m1_02_change_default_pw.png" },
    { id: 2, done: true, title: "Mỗi thiết bị có Access Token riêng biệt", owasp: "I1/I7", detail: "SmartRoom_Node01 dùng token riêng (ẩn dạng 8MqJ...wiKk trong log/ảnh, lưu .env.runtime); 10 thiết bị burst có token riêng & đã xóa sạch.", evidence: "m1_03_device_profile_customers.png" },
    { id: 3, done: true, title: "Bật MQTTS 8883 xác minh CA (cấm setInsecure)", owasp: "I7", detail: "X.509 v3 (CA:TRUE) + Server Cert PKCS#8. Giao thức TLSv1.3 (TLS_AES_256_GCM_SHA384). tshark: cổng 1883 lộ JSON, cổng 8883 có 0 frame lộ 'temp'.", evidence: "m2_02_wireshark_after_tls.png" },
    { id: 4, done: true, title: "Không có bí mật bị commit lên Git", owasp: "I1/I6", detail: ".gitignore & .git/info/exclude chặn .env, .env.runtime, *.key, *.crt, secrets.h, test.md. Audit git log sạch 100%, 0 setInsecure/CERT_NONE.", evidence: "m4_02_git_audit_and_pr.png" },
    { id: 5, done: true, title: "API bắt buộc JWT & cô lập Customer (401/403)", owasp: "I3/I9", detail: "9/9 request Postman/Python PASS: không JWT → 401; SmartRoom_Other GET hoặc RPC sang Room1 → 403; Room1 → 200.", evidence: "m3_01_api_security_401_403.png" },
    { id: 6, done: true, title: "Đóng các cổng thừa trong docker-compose.yml", owasp: "I2", detail: "Chỉ mở 8080 (HTTP), 8883 (MQTTS), 1883 (tạm cho LAN/Wireshark M2 — khuyến nghị đóng khi vận hành thật). Đóng hoàn toàn CoAP 5683–5688 & PostgreSQL nội bộ.", evidence: "m1_01_docker_compose_up.png" },
    { id: 7, done: true, title: "Lọc payload sai định dạng & ngoài ngưỡng vật lý", owasp: "I3", detail: "JS validator trong smartroom_root_rule.json chặn temp ngoài [-20..100], hum/light ngoài [0..100], motion ngoài {0,1}. 5/5 mẫu rác KB-3 bị loại bỏ.", evidence: "m3_03_adverse_kb3_kb4.png" },
    { id: 8, done: true, title: "Lập bảng danh mục tài sản (Asset Inventory)", owasp: "I9", detail: "Đủ 6 tài sản (SR-SRV-01, SR-PROF-01, SR-DEV-01, SR-USR-01, SR-USR-02, SR-CA-01) kèm cổng, giao thức & cơ chế xác thực.", evidence: "" },
    { id: 9, done: true, title: "Quy trình cập nhật firmware (fw_ver lên Dashboard)", owasp: "I4", detail: "Báo cáo fw_ver qua Client Attribute ('1.0.0' / '1.0.0-sim'). Quy trình: tăng FW_VER → kiểm tra SHA-256 → xác nhận trên Dashboard → giữ bản ổn định rollback.", evidence: "" },
    { id: 10, done: true, title: "Bảo vệ & an toàn điện vật lý (5V DC)", owasp: "I10", detail: "100% tải mô phỏng chạy 5V DC (USB 5V 2A, Relay cách ly quang kích LED), TUYỆT ĐỐI không đấu nối điện lưới 220V AC.", evidence: "preview_01_opening.jpg" },
    { id: 11, done: true, title: "Lưu giữ 30 ngày & tuân thủ Luật Bảo vệ DLCN 2025", owasp: "I6", detail: "TTL cấu hình cứng 2.592.000s (30 ngày). Tối giản hóa (chỉ motion 0/1, không camera/mic). Đáp ứng Luật An ninh mạng 116/2025/QH15.", evidence: "" },
    { id: 12, done: false, title: "Nhật ký sự cố, 4 kịch bản bất lợi & log 24–72h", owasp: "QA", detail: "ĐÃ XONG 4/4 KB bất lợi, 6 Error Log & phiên xác minh tự động 60s (12/12 = 100%). CHỜ DUY NHẤT: gộp log chạy liên tục 24–72h với mạch ESP32 thật.", evidence: "m4_01_reliability_summary.png" }
  ],

  assetsInventory: [
    { id: "SR-SRV-01", name: "ThingsBoard CE (tb-postgres:latest)", where: "Docker Host LAN", ports: "8080/tcp, 8883/tcp, 1883/tcp*", auth: "JWT RBAC 3 cấp; CoAP & DB đóng với host" },
    { id: "SR-PROF-01", name: "Device Profile SmartRoom_Profile", where: "ThingsBoard Tenant", ports: "MQTTS 8883 + Rule Chain", auth: "inactivityTimeout = 20000 ms" },
    { id: "SR-DEV-01", name: "SmartRoom_Node01 (ESP32 DevKit V1)", where: "Phòng ngủ / Room1", ports: "MQTTS 8883 (TLSv1.3)", auth: "Access Token riêng + xác minh ca.crt" },
    { id: "SR-USR-01", name: "room1@smartroom.local", where: "SmartRoom_Room1", ports: "HTTP 8080 (REST/UI)", auth: "JWT Customer (Owner: 200 OK)" },
    { id: "SR-USR-02", name: "other@smartroom.local", where: "SmartRoom_Other", ports: "HTTP 8080 (REST)", auth: "JWT Customer (Cô lập: 403 Forbidden)" },
    { id: "SR-CA-01", name: "Root CA & Server Cert", where: "backend/certs/ (gitignored)", ports: "X.509 v3 / PKCS#8", auth: "ca.crt phát cho TV2; *.key giữ kín" }
  ],

  apiTests: [
    { id: "API-01", name: "Login Tenant Admin (JWT)", method: "POST", path: "/api/auth/login", http: 200, exp: 200, ms: 110.7, limit: null, pass: true },
    { id: "API-02", name: "Login Customer Room1 (Owner)", method: "POST", path: "/api/auth/login", http: 200, exp: 200, ms: 137.3, limit: null, pass: true },
    { id: "API-03", name: "Login Customer Other (Non-Owner)", method: "POST", path: "/api/auth/login", http: 200, exp: 200, ms: 115.9, limit: null, pass: true },
    { id: "API-04", name: "GET 24h Telemetry (limit=100)", method: "GET", path: ".../values/timeseries", http: 200, exp: 200, ms: 353.3, limit: 1500, pass: true },
    { id: "API-05", name: "POST Two-Way RPC setLight", method: "POST", path: "/api/rpc/twoway/{id}", http: 200, exp: 200, ms: 106.8, limit: 2000, pass: true },
    { id: "API-06", name: "GET Device Alarms (Room1)", method: "GET", path: "/api/alarm/DEVICE/{id}", http: 200, exp: 200, ms: 45.7, limit: null, pass: true },
    { id: "API-07", name: "GET Telemetry không JWT", method: "GET", path: ".../values/timeseries", http: 401, exp: 401, ms: 12.2, limit: null, pass: true },
    { id: "API-08", name: "Other Customer GET Room1", method: "GET", path: ".../values/timeseries", http: 403, exp: 403, ms: 17.6, limit: null, pass: true },
    { id: "API-09", name: "Other Customer POST RPC Room1", method: "POST", path: "/api/rpc/twoway/{id}", http: 403, exp: 403, ms: 41.6, limit: null, pass: true }
  ],

  errors: [
    {
      stage: "M1",
      title: "Container ThingsBoard kẹt mãi ở (health: starting)",
      symptom: "Dịch vụ đã mở cổng 8080/8883 nhưng docker compose ps vẫn báo starting không bao giờ healthy.",
      cause: "Image thingsboard/tb-postgres:latest không cài sẵn curl nên lệnh healthcheck curl -f luôn trả exit code ≠ 0.",
      fix: "Đổi sang wget -q --spider http://localhost:9090/api/noauth/userPasswordPolicy || exit 1 trong docker-compose.yml.",
      result: "Container chuyển Up (healthy) sau 46,85s (NFR-07 ≤ 180s)!"
    },
    {
      stage: "M1",
      title: "Script setup_thingsboard.py nhận HTTP 200 rỗng khi mới boot",
      symptom: "Gọi login/parse JSON ngay sau khi port 9090 mở bị lỗi JSONDecodeError.",
      cause: "Spring Boot mở cổng TCP trước khi hoàn tất nạp controller REST API /api/noauth/userPasswordPolicy.",
      fix: "Trong wait_for_thingsboard(), bắt buộc kiểm tra r.text bắt đầu bằng '{' VÀ có key 'minimumLength' trước khi tiếp tục.",
      result: "Script tự động chạy sạch từ đầu tới cuối 100% không cần sleep mù."
    },
    {
      stage: "M2",
      title: "ThingsBoard từ chối mở cổng 8883 & Python 3.14 báo SSLCertVerificationError",
      symptom: "Container không lắng nghe MQTTS TLS; client Python báo CERTIFICATE_VERIFY_FAILED với Root CA tự ký.",
      cause: "(1) ThingsBoard mặc định MQTT_SSL_PEM_KEY_PASSWORD='server_key_password' và Netty bắt buộc khóa PKCS#8; (2) OpenSSL 3.x / Python 3.14 đòi Root CA có X.509 v3 BasicConstraints=critical,CA:TRUE.",
      fix: "Đặt MQTT_SSL_PEM_KEY_PASSWORD= (rỗng) trong docker-compose.yml; nâng cấp gen_certs.ps1 thêm ca.ext (CA:TRUE) và convert khóa bằng openssl pkcs8 -topk8 -nocrypt.",
      result: "TLSv1.3 (TLS_AES_256_GCM_SHA384) hoạt động hoàn hảo, verify ca.crt OK!"
    },
    {
      stage: "M2",
      title: "TBEL báo lỗi biên dịch biểu thức 'instanceof Number'",
      symptom: "Node Validate Telemetry không chạy đúng trên ThingsBoard CE 4.2 khi viết bằng ngôn ngữ TBEL.",
      cause: "Cú pháp kiểm tra kiểu dữ liệu động của TBEL khác JavaScript tiêu chuẩn.",
      fix: "Test qua /api/ruleChain/testScript và chuyển toàn bộ Filter Node sang scriptLang: 'JS' (typeof msg.temp !== 'number' || isNaN(msg.temp)).",
      result: "Lọc chính xác 100% payload rỗng, sai kiểu và ngoài miền vật lý."
    },
    {
      stage: "M2",
      title: "tshark trên Windows không bắt được loopback/Docker do thiếu Npcap",
      symptom: "Không chụp được gói tin giữa host và container ThingsBoard để chứng minh trước/sau TLS.",
      cause: "Windows không có driver bắt gói mạng ảo container sẵn.",
      fix: "Chạy container alpine + tcpdump gắn --net=container:smartroom_thingsboard để ghi file .pcap chuẩn, rồi dùng tshark.exe -r đọc ngoại tuyến.",
      result: "Minh chứng m2_01 (2 gói lộ 'temp' ở 1883) & m2_02 (0 gói lộ ở 8883) sắc nét!"
    },
    {
      stage: "M3",
      title: "JSON vỡ cú pháp khiến broker ngắt phiên MQTT giữa chừng khi test KB-3",
      symptom: "Gửi 5 mẫu độc hại chung 1 session thì gói đầu '{temp: 25...' làm ThingsBoard đóng TCP, 4 mẫu sau không gửi tới được.",
      cause: "Hành vi bảo vệ đúng chuẩn của ThingsBoard Broker khi nhận frame JSON hỏng cú pháp.",
      fix: "Cập nhật test_adverse_malformed.py mở session MQTTS riêng cho từng mẫu test độc lập.",
      result: "Kiểm chứng trọn vẹn 5/5 payload độc hại, DB vẫn giữ nguyên 29.1°C / motion=0."
    },
    {
      stage: "Tích hợp (ebf0a59)",
      title: "Lệch thông số giữa TV2, TV3 & TV4 + lỗi tooltip biểu đồ",
      symptom: "Sau khi merge 4 PR: Rule Chain gán cứng 38/35°C; Web cho nhập ngưỡng rộng hơn ESP32; Backoff TV2 đo sai mốc nếu handshake tốn thời gian; tooltip biểu đồ có nguy cơ format nhầm value thay vì ts.",
      cause: "4 thành viên phát triển song song nên phát sinh độ lệch nhỏ ở ranh giới liên kết.",
      fix: "Trong commit ebf0a59, TV3 nâng cấp Rule Chain đọc động metadata.ss_temp_alarm, vá g_last_try_ms & g_prev_buffered trong mqtt_tls.cpp, thu hẹp validate thingsboard.ts khớp json_codec.cpp, và sửa sensor-chart.tsx.",
      result: "Cả 3 tầng đồng nhất 100%, unit test TV4 (thingsboard.test.mjs) cập nhật thêm biên 19, 81, 4, 3601."
    }
  ],

  bom: [
    { item: "Kit ESP32 DevKit V1 (30 pin, Wi-Fi/BLE, 4MB Flash)", qty: 1, price: 115000 },
    { item: "Cảm biến nhiệt - ẩm DHT22 (AM2302)", qty: 1, price: 65000 },
    { item: "Cảm biến chuyển động PIR HC-SR501", qty: 1, price: 25000 },
    { item: "Module cảm biến ánh sáng LDR (AO/DO)", qty: 1, price: 15000 },
    { item: "Màn hình LCD 16x2 kèm module I2C", qty: 1, price: 55000 },
    { item: "Module Relay 2 kênh 5V (cách ly quang)", qty: 1, price: 28000 },
    { item: "Còi Active Buzzer 5V", qty: 1, price: 8000 },
    { item: "LED 5mm, trở 220Ω, 2 nút bấm", qty: 1, price: 15000 },
    { item: "Breadboard 830 lỗ, dây Jumper, USB 5V 2A, hộp nhựa", qty: 1, price: 114000 }
  ],

  gallery: [
    { file: "assets/m1_01_docker_compose_up.png", cat: "M1", badge: "M1-01", cls: "tv3", title: "Khởi chạy Docker Compose (NFR-07)", desc: "Up (healthy) sau 46,85s (mục tiêu ≤ 180s), TTL 30 ngày, đóng CoAP 5683.", points: ["46,85 giây", "TTL 2.592.000s", "Chỉ mở 8080/8883/1883"] },
    { file: "assets/m1_02_change_default_pw.png", cat: "M1", badge: "M1-02", cls: "tv3", title: "Đổi 3 mật khẩu mặc định ThingsBoard", desc: "sysadmin, tenant, customer: mật khẩu cũ bị HTTP 401, mật khẩu mới HTTP 200.", points: ["Checklist #1 PASS", "OWASP I1", "Lưu cục bộ trong .env"] },
    { file: "assets/m1_03_device_profile_customers.png", cat: "M1", badge: "M1-03", cls: "tv3", title: "Device Profile, Token ẩn & RBAC", desc: "SmartRoom_Node01 (8MqJ...wiKk), inactivity 20s; Room1=200, Other=403, No-JWT=401.", points: ["inactivityTimeout = 20s", "RBAC 200/403/401", "Token che an toàn"] },
    { file: "assets/m2_01_wireshark_before_tls.png", cat: "M2", badge: "M2-01", cls: "err", title: "Wireshark TRƯỚC TLS (Cổng 1883)", desc: "Lộ rõ plaintext topic & payload JSON chứa 'temp': 29.4 trên đường truyền.", points: ["2 frame lộ 'temp'", "Nguy cơ nghe lén MITM", "So sánh đối chứng M2"] },
    { file: "assets/m2_02_wireshark_after_tls.png", cat: "M2", badge: "M2-02", cls: "ok", title: "Wireshark SAU TLS (Cổng 8883)", desc: "Mã hóa TLSv1.3 AES-256-GCM; 0 frame chứa chuỗi 'temp' hay Access Token.", points: ["TLSv1.3 AES-256-GCM", "0 frame lộ plaintext", "Checklist #3 PASS"] },
    { file: "assets/m2_03_rule_chain_alarms.png", cat: "M2", badge: "M2-03", cls: "tv3", title: "E2E MQTTS 8883 & Rule Chain Alarm", desc: "5/5 PASS: Negative CA bị từ chối, lọc temp=999.9, tạo & tự xóa Overheat/Intrusion.", points: ["Negative CA PASS", "MAJOR Overheat", "CRITICAL Intrusion"] },
    { file: "assets/m3_01_api_security_401_403.png", cat: "M3", badge: "M3-01", cls: "tv3", title: "REST API, JWT, RPC & 401/403 (9/9)", desc: "Khớp 100% Postman Suite: API-04 = 353,3ms, API-05 RPC = 106,8ms, 401 & 403 chặn sạch.", points: ["RPC 106,8ms ≤ 2000ms", "GET 24h 353,3ms ≤ 1500ms", "9/9 PASS"] },
    { file: "assets/m3_02_adverse_kb1_kb2.png", cat: "M3", badge: "M3-02", cls: "tv2", title: "Kịch bản Bất lợi KB-1 & KB-2", desc: "KB-1 gửi bù đủ 5/5 mốc ts quá khứ. KB-2 Backoff 6 lần (65,78s), dữ liệu 27.7°C còn nguyên.", points: ["KB-1: 5/5 đúng ts", "KB-2: Backoff 2→30s", "65,78s phục hồi"] },
    { file: "assets/m3_03_adverse_kb3_kb4.png", cat: "M3", badge: "M3-03", cls: "warn", title: "Kịch bản Bất lợi KB-3 & KB-4", desc: "KB-3 lọc 5/5 payload độc hại. KB-4 chịu tải 200/200 tin (~442,5 tin/phút), Node01 0 rớt.", points: ["KB-3: 5/5 bị lọc", "KB-4: 442,5 tin/phút", "0 drop thiết bị thật"] },
    { file: "assets/m4_01_reliability_summary.png", cat: "M4", badge: "M4-01", cls: "ok", title: "Xác minh Độ tin cậy (Phiên 60s)", desc: "12/12 gói = 100% (NFR-04 ≥ 98%), max gap = 5s, 0 can thiệp. Sẵn sàng mở rộng 24–72h.", points: ["100% (12/12 gói)", "0 can thiệp", "Chờ chạy 24–72h thật"] },
    { file: "assets/m4_02_git_audit_and_pr.png", cat: "M4", badge: "M4-02", cls: "tv3", title: "Kiểm toán Git & Pull Request #1", desc: "34 file đúng vùng độc quyền TV3, 0 file ngoài phạm vi, 0 secret lọt Git, 0 setInsecure.", points: ["0 conflict", "0 leaked secrets", "0 setInsecure/CERT_NONE"] },
    { file: "assets/so_do_mach_wokwi.png", cat: "DEMO", badge: "HW", cls: "tv1", title: "Sơ đồ Đấu nối Mạch Chuẩn Wokwi", desc: "Do TV3 vẽ hỗ trợ TV1 lắp mạch thật: khớp cứng 100% config.h và diagram.json.", points: ["GPIO 34 ADC1 cho LDR", "Tránh Strapping 0/2/12/15", "5V DC an toàn"] },
    { file: "assets/preview_01_opening.jpg", cat: "DEMO", badge: "DEMO 1", cls: "tv4", title: "Mạch thật + WebApp ĐT (Online)", desc: "Ảnh chụp đồng bộ trực tiếp cảm biến thật với LCD 16x2 và ThingsBoard Dashboard (TV4).", points: ["T:20.9°C khớp LCD & Web", "Badge Online • fw 1.0.0", "Split-screen 16:9"] },
    { file: "assets/preview_02_auto.jpg", cat: "DEMO", badge: "DEMO 2", cls: "tv1", title: "Auto Mode — Đèn tự bật khi tối + có người", desc: "Che LDR (<40%) + kích PIR → LED xanh Đèn tự sáng (D:ON) & đồng bộ lên điện thoại.", points: ["Luật 1 PIR + LDR", "Auto Mode = Bật", "Đồng bộ LCD ONL"] },
    { file: "assets/preview_03_edge.jpg", cat: "DEMO", badge: "DEMO 3", cls: "tv2", title: "Edge Mode — Mất mạng vẫn bấm nút tức thì", desc: "Dashboard báo Offline (sau ~20s inactivity của TV3), LCD hiện OFF, BTN1/BTN2 phản hồi <0,2s.", points: ["Dashboard Offline", "LCD báo OFF", "Nút cứng chạy cục bộ"] }
  ],

  flashcards: [
    { cat: "Liên kết TV", q: "TV3 đảm nhận vai trò gì và liên kết thế nào với TV1, TV2, TV4?", a: "TV3 là PM, Backend, Bảo mật & QA (độc quyền backend/, docker-compose.yml, docs/). Liên kết: cấp ca.crt + Access Token cho TV2; đồng bộ luật Alarm (38/35°C, Away+PIR) & hỗ trợ HUONG_DAN_TEST.md cho TV1; cấp REST API JWT, RBAC 2 Customer & inactivity 20s cho TV4; duyệt PR #1–#4 và đồng nhất 3 tầng ở commit ebf0a59.", tip: "Mẹo: Luôn vẽ 3 mũi tên từ TV3 ra TV1, TV2, TV4 — TV3 là 'trung tâm hợp đồng' của cả nhóm." },
    { cat: "Câu bẫy", q: "Sao trong De_Xuat_Du_An_SmartHome_IT4735.md mục 1.1 ghi TV3 làm Dashboard còn README ghi TV3 làm Backend?", a: "File De_Xuat là bản đề cương sơ bộ từ Ngày 1 trước khi chốt phân công cuối. Bản chuẩn thức là README.md và lịch sử nhánh Git (feat/tv3-backend-qa → PR #1, feat/tv4-frontend-ui → PR #4), trong đó TV3 phụ trách PM/Backend/Security/QA và TV4 phụ trách Dashboard/Demo.", tip: "Trả lời thẳng, tự tin, viện dẫn ngay Git branch & PR để thầy thấy sự trung thực và rõ ràng." },
    { cat: "Liên kết TV", q: "Trong commit ebf0a59 (sau khi merge 4 PR), TV3 đã sửa những gì để đồng nhất cả nhóm?", a: "(1) Rule Chain TV3 đọc động ss_temp_alarm thay vì gán cứng 38/35°C; (2) mqtt_tls.cpp (TV2): đặt lại g_last_try_ms sau khi connect lỗi & thêm g_prev_buffered để đồng bộ state_dirty sau khi xả bù; (3) thingsboard.ts (TV4): thu hẹp dải validate ngưỡng khớp json_codec.cpp + sửa guard formatTimestamp; (4) sensor-chart.tsx (TV4): sửa tooltip lấy payload.ts; (5) cập nhật unit test thingsboard.test.mjs & export lại dashboard JSON.", tip: "Đây là bằng chứng 'ăn điểm 10' cho vai trò PM tích hợp!" },
    { cat: "Docker & TLS", q: "Vì sao ThingsBoard/Docker healthcheck của TV3 phải dùng wget thay vì curl?", a: "Image thingsboard/tb-postgres:latest không cài sẵn curl nên lệnh curl -f luôn fail khiến container kẹt mãi ở trạng thái (health: starting). Đổi sang wget -q --spider http://localhost:9090/api/noauth/userPasswordPolicy || exit 1 → healthy sau 46,85s (NFR-07 ≤ 180s).", tip: "Kèm thêm chi tiết phụ: setup_thingsboard.py còn kiểm tra JSON chứa 'minimumLength' để tránh HTTP 200 rỗng." },
    { cat: "Docker & TLS", q: "Tại sao sinh chứng chỉ cho MQTTS 8883 lại phải có PKCS#8 và BasicConstraints=CA:TRUE?", a: "Có 2 lý do kỹ thuật thực tế: (1) Thư viện Netty của ThingsBoard yêu cầu private key chuẩn PKCS#8 (-----BEGIN PRIVATE KEY-----) và biến MQTT_SSL_PEM_KEY_PASSWORD= rỗng; (2) OpenSSL 3.x và Python 3.14 SSL yêu cầu Root CA phải khai báo X.509 v3 BasicConstraints=critical,CA:TRUE, nếu không sẽ ném SSLCertVerificationError.", tip: "Dẫn chứng thêm SAN (Subject Alternative Name): phải có IP LAN hiện tại của máy Docker thì ESP32 mới không báo lỗi." },
    { cat: "Docker & TLS", q: "Nếu mang đồ án lên lớp demo mà đổi từ Wi-Fi nhà sang Hotspot 4G thì TV3 phải làm gì?", a: "IP LAN của máy chạy Docker sẽ đổi → chứng chỉ server.crt cũ không còn khớp SAN. TV3 chạy lại backend/certs/gen_certs.ps1 -ServerIP <IP_MOI>, restart Docker, và gửi lại ca.crt mới (KHÔNG gửi ca.key) cho TV2 cập nhật ca_cert.h (cũng nhớ mở Windows Firewall 8080/8883).", tip: "Mẹo thực chiến: kiểm tra ipconfig trước giờ thuyết trình 15 phút!" },
    { cat: "Câu bẫy", q: "Tại sao docker-compose.yml vẫn mở cổng 1883 (MQTT không mã hóa)?", a: "Cổng 1883 chỉ giữ tạm trong môi trường dev/bài tập để thực hiện phép đo đối chứng Wireshark (M2-01 vs M2-02) và thử nghiệm mạng LAN nội bộ. Thiết bị thật luôn kết nối cổng 8883 (MQTTS TLSv1.3). Tài liệu security_checklist_12.md mục #6 ghi rõ khuyến nghị đóng cổng 1883 khi triển khai thực tế.", tip: "Chủ động nêu hạn chế + hướng khắc phục luôn được đánh giá cao hơn giấu." },
    { cat: "Rule Chain", q: "Khác biệt giữa setup_rule_chain.py và smartroom_root_rule.json hiện tại là gì?", a: "setup_rule_chain.py là script sinh phiên bản M2 ban đầu (gán cứng 38°C/35°C, Save Timeseries rẽ thẳng 2 nhánh). Sau commit ebf0a59, file smartroom_root_rule.json là bản mới nhất: Save Timeseries (0) → Fetch away_mode & temp_alarm (13) → rẽ song song sang Check Overheat (9) và Check Intrusion (14), đọc động metadata.ss_temp_alarm và clear ở (th - 3).", tip: "Câu hỏi cực dễ bị xoáy nếu thầy mở cả 2 file song song — nhớ rõ bản nào là bản sống!" },
    { cat: "Rule Chain", q: "Tại sao Filter Node trong Rule Chain dùng JS mà không dùng TBEL?", a: "Trên ThingsBoard CE 4.2, biểu thức kiểm tra kiểu động 'instanceof Number' trong TBEL gây lỗi biên dịch. TV3 đã test qua /api/ruleChain/testScript và chuyển toàn bộ sang scriptLang: 'JS' dùng typeof msg.temp !== 'number' || isNaN(msg.temp) để chạy ổn định.", tip: "Nhớ nêu endpoint kiểm thử /api/ruleChain/testScript!" },
    { cat: "Rule Chain", q: "Vì sao phải đặt useServerTs: false trong node Save Timeseries?", a: "Để giữ nguyên mốc thời gian 'ts' UTC gốc do ESP32 gắn vào lúc đo (khi mất mạng lưu trong LittleFS). Nếu đặt true, toàn bộ gói gửi bù sẽ bị ghi đè thành giờ hiện tại, làm dồn cục và mất tính liên tục của biểu đồ lịch sử (sai KB-1!).", tip: "Liên kết chặt với NFR-06 (chuẩn hóa UTC NTP) và KB-1 (5/5 đúng mốc quá khứ)." },
    { cat: "Rule Chain", q: "Vì sao Overheat Alarm tạo ở > 38°C nhưng lại Clear ở ≤ 35°C (trễ 3°C)?", a: "Tạo vùng trễ Hysteresis 3°C giúp tránh tình trạng nhiệt độ dao động quanh 38,0°C làm tạo/xóa Alarm liên tục gây nhiễu cho người dùng, đồng thời khớp 100% logic OVERHEAT_CLEAR_DELTA_C = 3 trong auto_edge.cpp của TV1.", tip: "Giống lý do quạt bật 32°C / tắt 30°C (trễ 2°C)." },
    { cat: "API & RBAC", q: "Phân biệt mã lỗi HTTP 401 và HTTP 403 trong bộ test API của TV3?", a: "HTTP 401 Unauthorized (API-07, 12,2ms): gọi API mà không có JWT (hoặc JWT hết hạn/sai) → server chưa biết bạn là ai. HTTP 403 Forbidden (API-08: 17,6ms, API-09: 41,6ms): đã đăng nhập JWT hợp lệ (SmartRoom_Other) nhưng cố truy cập/RPC thiết bị thuộc SmartRoom_Room1 → vi phạm phân quyền.", tip: "Đây là câu hỏi bảo mật kinh điển trong hầu hết buổi vấn đáp IT4735." },
    { cat: "API & RBAC", q: "Làm sao chứng minh hệ thống đáp ứng NFR-01 (độ trễ RPC) và NFR-03 (truy vấn 24h)?", a: "Qua test_api_security.py & Postman: API-05 (Two-Way RPC setLight qua MQTTS) đạt 106,8 ms (≤ 2000 ms, nhanh hơn giới hạn ~18,7 lần); API-04 (GET telemetry 24h có limit=100) đạt 353,3 ms (≤ 1500 ms). Chú ý thêm limit=100 ngăn truy vấn quá tải DB.", tip: "Nhớ nêu rõ cả 2 con số 106,8 ms và 353,3 ms!" },
    { cat: "API & RBAC", q: "Vì sao Web Dashboard TV4 lại báo Offline sau khoảng 20–22 giây khi rút mạng ESP32?", a: "Trong setup_thingsboard.py và device_profile.json, TV3 cấu hình SERVER_SCOPE attribute inactivityTimeout = 20000 ms (20s). Khi broker không nhận gói/keepalive trong 20s, ThingsBoard tự đổi Server Attribute active = false, Dashboard nhận qua WebSocket và chuyển Offline.", tip: "Còn phía TV1 LCD báo 'OFF' dựa vào g_ctx.device.is_online của TV2 (keepalive MQTT 10s)." },
    { cat: "Bất lợi & QA", q: "Tóm tắt ngắn gọn kết quả 4 kịch bản kiểm thử bất lợi bắt buộc (KB-1..KB-4)?", a: "KB-1 (Mất mạng/gửi bù): 5/5 gói khớp mốc ts quá khứ (0% mất). KB-2 (Restart Docker): Backoff 2→4→8→16→30s (6 lần), phục hồi sau 65,78s, dữ liệu 27.7°C & 28.8°C còn nguyên. KB-3 (Payload rác): 5/5 mẫu độc hại bị loại, DB giữ 29.1°C. KB-4 (Tải đột biến 10 thiết bị): 200/200 gói trong 27,12s (~442,5 tin/phút ≥ 200), Node01 rớt 0 lần.", tip: "Mỗi KB nhớ 1 con số neo: 5/5 • 65,78s • 5/5 • 442,5 tin/phút!" },
    { cat: "Bất lợi & QA", q: "Vì sao KB-4 phải tạo 10 thiết bị ảo riêng thay vì bắn 200 tin bằng token của Node01?", a: "Vì theo chuẩn MQTT, nếu nhiều client kết nối bằng cùng client_id/session sẽ đá nhau; đồng thời tách 10 thiết bị ảo SmartRoom_Burst_01..10 có token riêng giúp vừa mô phỏng tải thật từ nhiều phòng, vừa giám sát riêng Node01 có bị ảnh hưởng rớt mạng hay không (kết quả: 0 drop) rồi xóa sạch trong block finally.", tip: "Chứng minh thiết kế test chuẩn kỹ thuật, không làm bẩn DB sản xuất." },
    { cat: "Bất lợi & QA", q: "Chuyện gì xảy ra ở gói rác đầu tiên '{temp: 25, invalid_json' trong KB-3?", a: "ThingsBoard Broker chủ động ngắt kết nối MQTT ngay khi nhận frame JSON hỏng cú pháp (bảo vệ tầng broker). 4 gói sau tuy parse được JSON nhưng sai kiểu ('abc'/null) hoặc ngoài ngưỡng (999.9, motion=9, {}) nên bị JS Validate Node chặn ở tầng Rule Engine.", tip: "Phòng thủ 2 lớp: tầng Broker chặn cú pháp, tầng Rule Engine chặn ngữ nghĩa & miền vật lý!" },
    { cat: "Câu bẫy", q: "Nhóm đã chạy thử liên tục 24–72 giờ trên mạch ESP32 thật chưa?", a: "Trung thực: CHƯA xong log 24–72h mạch thật. Hiện đã hoàn tất phiên xác minh công cụ tự động 60s (12/12 gói = 100%, max gap 5s, 0 can thiệp) qua sim_device_stability.py & reliability_summary.py --from-api. Checklist mục #12 đang để [ ] chờ gộp log 24–72h khi tích hợp mạch ESP32 thật.", tip: "Không bao giờ nói quá phiên 60s thành 24h! Trung thực khoa học luôn được cộng điểm." },
    { cat: "Bảo mật & Pháp lý", q: "Hệ thống phòng trọ nhỏ dùng PIR không camera thì có liên quan gì Luật Bảo vệ DLCN 2025?", a: "Có! Dữ liệu chuyển động PIR vẫn tiết lộ thói quen sinh hoạt / giờ có người hay vắng nhà của hộ gia đình → dữ liệu nhạy cảm về đời tư. Cách tuân thủ: (1) Tối giản hóa (chỉ lưu cờ 0/1, 0 camera/audio); (2) Tự host cục bộ trên LAN (không gửi cloud hãng ngoài); (3) TTL tự xóa sau 30 ngày (2.592.000s); (4) Cô lập JWT/RBAC theo Customer.", tip: "Liên hệ thêm Luật An ninh mạng 116/2025/QH15: xác thực + mã hóa TLS + ghi nhật ký sự cố." },
    { cat: "Bảo mật & Pháp lý", q: "Làm sao chứng minh không có bí mật nào bị rò rỉ trong Git và tại sao m1_03 hiện '8MqJ...wiKk'?", a: ".gitignore & .git/info/exclude chặn .env, .env.runtime, *.key, *.crt, secrets.h, test.md. Trong setup_thingsboard.py có hàm mask_secret() chỉ hiển thị 4 ký tự đầu + 4 ký tự cuối; audit git ls-files / git log xác nhận 0 file bí mật và 0 chuỗi setInsecure/CERT_NONE.", tip: "Chú ý KHÔNG bao giờ mở file AUTH.md hay .env trực tiếp lên màn chiếu khi thuyết trình!" },
    { cat: "Kinh tế", q: "Phân tích kinh tế 2 kịch bản của SmartRoom Mini cho thấy điều gì?", a: "BOM phần cứng = 440.000 đ; CapEx = 500.000 đ; OpEx tự host LAN = 185.000 đ/năm; TCO 5 năm = 1.425.000 đ. Base Case (tiết kiệm 151,1 kWh ≈ 453k/năm): lãi +268k/năm, hoàn vốn ~1,9 năm. Conservative Case (60% tiết kiệm, +20% OpEx): chỉ +48k/năm, hoàn vốn ~10,4 năm (> tuổi thọ 5 năm). Giải pháp: dùng chung 1 host LAN cho 3–4 phòng để chia nhỏ OpEx cố định.", tip: "Biết cả ưu điểm lẫn kịch bản bất lợi → phản biện kinh tế cực kỳ thuyết phục!" },
    { cat: "Docker & TLS", q: "Làm sao bắt gói Wireshark trên Windows khi không có Npcap?", a: "Chạy container alpine có cài tcpdump với tham số --net=container:smartroom_thingsboard để bắt trực tiếp giao diện mạng container ra file .pcap, sau đó phân tích bằng tshark.exe -r trên Windows.", tip: "Chi tiết kỹ thuật nhỏ nhưng chứng tỏ bạn làm thật 100%!" },
    { cat: "API & RBAC", q: "Hệ thống SmartRoom Mini có tất cả mấy loại Token / Credential? Khác nhau thế nào?", a: "Có 4 loại: (1) JWT Access Token (X-Authorization: Bearer <JWT>) cho người dùng gọi REST & WS; (2) Device Access Token (MQTT CONNECT username) cho ESP32/script trên v1/devices/me/*; (3) Activation Token dùng 1 lần kích hoạt Customer không cần SMTP (/api/noauth/activate); (4) Chứng chỉ TLS X.509 v3 & PKCS#8 server.key xác thực kênh truyền cổng 8883.", tip: "Câu hỏi cực hay dùng để phân loại điểm giỏi ở phần bảo mật & API!" },
    { q: "Tại sao ThingsBoard dùng X-Authorization thay vì Authorization và WebSocket /api/ws truyền JWT kiểu gì?", cat: "API & RBAC", a: "ThingsBoard CE quy ước REST header là X-Authorization: Bearer <JWT>. Còn WebSocket trên trình duyệt không đặt được custom header khi bắt tay HTTP Upgrade nên TV4 gửi JWT ngay trong frame JSON đầu tiên: {\"authCmd\":{\"cmdId\":0,\"token\":\"<JWT>\"},\"cmds\":[...]}.", tip: "Nhớ nêu 3 cmdId: 1=TIMESERIES, 2=CLIENT_SCOPE, 3=SERVER_SCOPE." },
    { cat: "API & RBAC", q: "Sự khác biệt giữa tham số limit/orderBy của TV4 (Dashboard) và reliability_summary.py (TV3)?", a: "TV4 lấy limit=100 & orderBy=DESC (rồi sort tăng dần phía client) để vẽ mượt 100 điểm MỚI NHẤT. Ngược lại, reliability_summary.py lấy limit=100000 & orderBy=ASC để kiểm toán ĐẦY ĐỦ 100% số gói trong 24–72h và quét O(n) tính max_gap_s.", tip: "Nắm rõ cả 2 giúp thầy thấy bạn hiểu sâu cách TV3 & TV4 dùng chung REST API!" },
    { cat: "Rule Chain", q: "Vì sao Node 14 (Check Intrusion) lại so sánh metadata.cs_away_mode === 'true' (chuỗi) chứ không phải boolean?", a: "Vì TbGetAttributesNode copy Client Attribute vào metadata map dạng chuỗi (String→String), nên boolean true bị đổi thành chuỗi 'true' / 'false'. Nếu dùng === true sẽ luôn trả về false và KHÔNG BAO GIỜ nổ Alarm xâm nhập!", tip: "Chi tiết rất dễ bị lỗi khi tự tay dựng Rule Chain thật." },
    { cat: "Kho mã nguồn", q: "Vì sao test_api_security.py dùng time.perf_counter() còn sim_device_stability.py dùng time.monotonic()?", a: "Cả hai đều là đồng hồ đơn điệu (không bị nhảy lùi khi OS đồng bộ NTP). perf_counter() cho độ phân giải siêu nhỏ để đo chính xác độ trễ API (ms); monotonic() giúp vòng lặp gửi 5s/gói trong 24h không bị trôi chu kỳ (drift).", tip: "Chứng tỏ code Python của TV3 được viết chuẩn kỹ thuật hệ thống." },
    { cat: "Kho mã nguồn", q: "Vì sao Node 0 (Save Timeseries) và tb-data đảm bảo 0% mất dữ liệu trong cả KB-1 lẫn KB-2?", a: "KB-1: useServerTs=false giữ nguyên mốc ts UTC quá khứ từ LittleFS (khóa PostgreSQL theo entity_id + key + ts nên gửi trùng vẫn ghi đè sạch). KB-2: dữ liệu nằm trong Docker Named Volume tb-data tách khỏi container nên `docker compose restart` không làm mất dữ liệu.", tip: "Gắn kết trực tiếp 2 kịch bản bất lợi với 2 dòng cấu hình cụ thể!" }
  ],

  quiz: [
    {
      q: "Cổng và giao thức nào được bắt buộc dùng cho ESP32 ↔ ThingsBoard để mã hóa dữ liệu?",
      opts: ["HTTP cổng 8080", "MQTT cổng 1883 không TLS", "MQTTS cổng 8883 (TLSv1.3, xác minh ca.crt)", "CoAP cổng 5683 UDP"],
      ans: 2,
      exp: "MQTTS cổng 8883 với TLSv1.3 (TLS_AES_256_GCM_SHA384) xác minh ca.crt (cấm setInsecure()). Đã chứng minh 0 frame lộ 'temp' bằng tshark."
    },
    {
      q: "Vì sao ThingsBoard CE từng từ chối private key server.key trước khi TV3 sửa gen_certs.ps1?",
      opts: ["Thiếu định dạng PKCS#8 không mật khẩu và biến MQTT_SSL_PEM_KEY_PASSWORD rỗng", "Sai port PostgreSQL", "Dùng thuật toán SHA-1", "Chưa tắt tường lửa Windows"],
      ans: 0,
      exp: "Netty trong ThingsBoard yêu cầu server.key chuẩn PKCS#8 và mặc định kỳ vọng password='server_key_password' nên phải đặt MQTT_SSL_PEM_KEY_PASSWORD= (rỗng)."
    },
    {
      q: "Trong Docker Compose, healthcheck mới của TV3 dùng lệnh nào để thay thế curl?",
      opts: ["ping localhost:8080", "wget -q --spider http://localhost:9090/api/noauth/userPasswordPolicy || exit 1", "nc -z 127.0.0.1 1883", "python -c 'import requests'"],
      ans: 1,
      exp: "Image tb-postgres không có sẵn curl nên đổi sang wget; thời gian đạt healthy thực tế là 46,85s (NFR-07 ≤ 180s)."
    },
    {
      q: "Trong smartroom_root_rule.json MỚI NHẤT (sau ebf0a59), node Check Overheat lấy ngưỡng từ đâu?",
      opts: ["Gán cứng số 38 trong script", "metadata.cs_away_mode", "metadata.ss_temp_alarm (Shared Attribute, fallback 38°C)", "File .env trên host"],
      ans: 2,
      exp: "Commit ebf0a59 nâng cấp Fetch node lấy thêm sharedAttributeNames=['temp_alarm'], giúp Rule Chain cập nhật động khi TV4 đổi ngưỡng trên Web."
    },
    {
      q: "Độ trễ thực đo của API-05 (POST Two-Way RPC setLight) trong test_api_security.py là bao nhiêu?",
      opts: ["106,8 ms (NFR-01 ≤ 2000 ms)", "850,0 ms (NFR-01 ≤ 1500 ms)", "1950,2 ms", "353,3 ms"],
      ans: 0,
      exp: "API-05 (RPC 2 chiều) đạt 106,8 ms (≤ 2000 ms); còn 353,3 ms là thời gian của API-04 (GET 24h Telemetry, NFR-03 ≤ 1500 ms)."
    },
    {
      q: "Khi SmartRoom_Other (đã đăng nhập JWT hợp lệ) gửi lệnh RPC sang SmartRoom_Node01 của Room1, server trả mã HTTP nào?",
      opts: ["200 OK", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
      ans: 2,
      exp: "401 chỉ trả về khi KHÔNG có/sai JWT (API-07). Đã xác thực nhưng truy cập tài nguyên người khác phải trả 403 Forbidden (API-08, API-09)."
    },
    {
      q: "Trong kịch bản KB-2 (restart Docker), vòng lặp Exponential Backoff phục hồi sau bao lâu?",
      opts: ["12,5 giây (2 lần thử)", "65,78 giây (6 lần thử: 2→4→8→16→30s)", "179 giây (20 lần thử)", "Không tự phục hồi"],
      ans: 1,
      exp: "Kết quả thực đo KB-2: phục hồi sau 65,78s qua 6 lần thử, cả dữ liệu trước (27.7°C) và sau restart (28.8°C) đều nguyên vẹn trong PostgreSQL."
    },
    {
      q: "Thông lượng thực đo trong KB-4 (10 thiết bị ảo bắn song song 200 gói qua MQTTS 8883) là bao nhiêu?",
      opts: ["~120 tin/phút", "~205 tin/phút", "~442,5 tin/phút (trong 27,12s, 0 drop Node01)", "~1000 tin/phút"],
      ans: 2,
      exp: "200/200 gói trong 27,12s tương đương ~442,5 tin/phút (gấp >2,2 lần yêu cầu ≥ 200 tin/phút), thiết bị thật Node01 gửi 9/9 không rớt lần nào."
    },
    {
      q: "Tại sao node Save Timeseries trong Rule Chain đặt useServerTs: false?",
      opts: ["Để giảm dung lượng PostgreSQL", "Để giữ nguyên mốc ts UTC gốc do ESP32 đo lúc mất mạng khi xả LittleFS (KB-1)", "Để đổi múi giờ sang UTC+7 trong DB", "Vì ThingsBoard 4.2 không hỗ trợ true"],
      ans: 1,
      exp: "DB luôn lưu UTC gốc; giữ ts từ payload giúp biểu đồ nối liền chính xác khoảng mất mạng thay vì dồn hết gói vào lúc vừa có mạng lại."
    },
    {
      q: "Giá trị SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000 tương đương bao nhiêu ngày lưu trữ?",
      opts: ["7 ngày", "14 ngày", "30 ngày", "90 ngày"],
      ans: 2,
      exp: "30 × 24 × 3600 = 2.592.000 giây (đạt NFR-03 ≥ 30 ngày và tuân thủ giới hạn lưu trữ DLCN)."
    },
    {
      q: "Hạng mục nào trong 12 mục Security Checklist vẫn đang chờ hoàn tất cuối cùng?",
      opts: ["Mục #1 — Đổi mật khẩu mặc định", "Mục #3 — Bật MQTTS 8883", "Mục #5 — JWT 401/403", "Mục #12 — Gộp log chạy thử liên tục 24–72h từ mạch ESP32 thật"],
      ans: 3,
      exp: "11/12 mục đã xong hoàn toàn; mục #12 đã xong 4/4 KB bất lợi, 6 Error Log và phiên xác minh 60s, chỉ còn chờ gộp log 24–72h khi tích hợp mạch thật."
    },
    {
      q: "Trong kịch bản kinh tế Thận trọng (Conservative Case), cách cải thiện khả thi nhất để nhanh hoàn vốn là gì?",
      opts: ["Tắt TLS để tiết kiệm CPU", "Dùng chung 1 host dịch vụ LAN cho 3–4 phòng để chia nhỏ OpEx cố định", "Giảm TTL xuống 1 giờ", "Thay ESP32 bằng Arduino Uno"],
      ans: 1,
      exp: "1 phòng ở kịch bản thận trọng hoàn vốn ~10,4 năm (>5 năm). Dùng chung 1 server LAN cho 3–4 phòng giúp chia nhỏ chi phí vận hành 100k/năm."
    }
  ],

  glossary: {
    "TLSv1.3": { def: "Phiên bản mới nhất của giao thức mã hóa lớp vận chuyển, cung cấp bảo mật đường truyền mạnh và bắt tay nhanh (AES-256-GCM).", ctx: "MQTTS cổng 8883 giữa ESP32/Python và ThingsBoard." },
    "PKCS#8": { def: "Chuẩn định dạng tệp khóa bí mật (header -----BEGIN PRIVATE KEY-----) độc lập thuật toán.", ctx: "Netty của ThingsBoard bắt buộc dùng PKCS#8 không mật khẩu cho server.key." },
    "X.509 v3": { def: "Chuẩn chứng chỉ số hỗ trợ phần mở rộng như BasicConstraints (CA:TRUE) và SAN.", ctx: "OpenSSL 3.x / Python 3.14 bắt buộc Root CA có BasicConstraints=critical,CA:TRUE." },
    "SAN": { def: "Subject Alternative Name — danh sách DNS/IP mà chứng chỉ máy chủ hợp lệ.", ctx: "gen_certs.ps1 ghi localhost, 127.0.0.1 và IP LAN thực tế của máy chạy Docker." },
    "JWT": { def: "JSON Web Token — chuỗi xác thực có chữ ký số gửi kèm header X-Authorization: Bearer <token>.", ctx: "Mọi REST API/WebSocket của TV4 đều bắt buộc JWT (thiếu → HTTP 401)." },
    "RBAC": { def: "Role-Based Access Control — phân quyền dựa trên vai trò và quyền sở hữu tài nguyên.", ctx: "3 cấp SysAdmin/Tenant/Customer; Room1=200, Other=403 khi truy cập Node01." },
    "TTL": { def: "Time-To-Live — thời gian sống tối đa của bản ghi trước khi DB tự động xóa.", ctx: "SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000 (30 ngày) đáp ứng NFR-03 & Luật DLCN 2025." },
    "Hysteresis": { def: "Cơ chế 2 ngưỡng (bật khác tắt) tạo vùng đệm chống dao động bật/tắt liên tục.", ctx: "Quạt: bật >32°C, tắt <30°C (trễ 2°C). Overheat Alarm: tạo >38°C, xóa ≤35°C (trễ 3°C)." },
    "Exponential Backoff": { def: "Chiến lược tăng dần thời gian chờ theo cấp số nhân mỗi khi kết nối thất bại.", ctx: "2s → 4s → 8s → 16s → max 30s (dùng trong cả mqtt_tls.cpp & KB-2)." },
    "QoS 1": { def: "Quality of Service mức 1 trong MQTT (At least once) — đảm bảo gửi tới nơi ít nhất 1 lần nhờ PUBACK.", ctx: "Dùng cho telemetry, RPC và gói gửi bù LittleFS; DB ghi đè theo (key, ts) nên trùng không sao." },
    "inactivityTimeout": { def: "Khoảng im lặng tối đa (ms) trước khi ThingsBoard đánh dấu thiết bị Offline (active=false).", ctx: "Cấu hình 20000 ms (20s) trong setup_thingsboard.py & device_profile.json." },
    "Client Attributes": { def: "Thuộc tính do THIẾT BỊ tự báo cáo trạng thái thật lên server (read-only phía Web).", ctx: "light_on, fan_on, away_mode, auto_mode, fw_ver, source, offline_buffered." },
    "Shared Attributes": { def: "Thuộc tính dùng chung do WEB/ADMIN đặt để đẩy cấu hình xuống thiết bị.", ctx: "temp_fan_on, temp_fan_off, temp_alarm, light_th, timeout_s." },
    "Server Attributes": { def: "Thuộc tính nội bộ phía server quản lý (thiết bị không đọc/sửa trực tiếp).", ctx: "inactivityTimeout=20000, active, lastActivityTime." },
    "LittleFS": { def: "Hệ thống tệp gọn nhẹ, bền mất điện cho bộ nhớ Flash trên ESP32.", ctx: "Lưu đệm vòng /offline_queue.jsonl tối đa 100 bản tin (~8 phút mất mạng) kèm ts UTC." },
    "NVS": { def: "Non-Volatile Storage — vùng nhớ key-value bền vững trên ESP32 (thư viện Preferences).", ctx: "TV2 lưu 5 ngưỡng mới nhất vào NVS để mất điện/mất mạng vẫn dùng đúng ngưỡng." },
    "Rule Chain": { def: "Luồng xử lý hướng sự kiện (node đồ thị) bên trong ThingsBoard Rule Engine.", ctx: "18 node, 17 kết nối trong smartroom_root_rule.json lọc rác & sinh/xóa Alarm." },
    "Idempotent": { def: "Tính chất chạy lại nhiều lần vẫn cho đúng 1 trạng thái cuối mà không nhân đôi dữ liệu.", ctx: "Cả setup_thingsboard.py và setup_rule_chain.py đều thiết kế idempotent." }
  },

  scriptSlots: [
    { start: 0, end: 25, range: "0:00 – 0:25", title: "1. Kiến trúc 4 lớp & vai trò PM/Backend", show: "Chương 02 — Sơ đồ 4 lớp", say: "Chào thầy, em phụ trách TV3 (PM, Backend Docker/ThingsBoard, Bảo mật & QA). Toàn bộ hạ tầng server đóng gói trong 1 lệnh docker compose up -d (lên healthy sau 46,85s) kết nối ESP32 qua MQTTS 8883, lưu PostgreSQL TTL 30 ngày, và cung cấp REST/WS JWT cho Dashboard." },
    { start: 25, end: 60, range: "0:25 – 1:00", title: "2. Bảo mật TLS & Wireshark đối chứng", show: "Ảnh m2_01 vs m2_02", say: "Em tự sinh Root CA X.509 v3 và khóa PKCS#8 cho cổng 8883 (không dùng setInsecure). Bắt gói tshark chứng minh: cổng 1883 lộ rõ JSON chứa 'temp':29.4, còn cổng 8883 mã hóa TLSv1.3 AES-256-GCM có 0 frame lộ dữ liệu." },
    { start: 60, end: 95, range: "1:00 – 1:35", title: "3. Rule Chain động & Postman JWT 401/403", show: "Ảnh m2_03 & m3_01", say: "Root Rule Chain 18 node lọc sạch dữ liệu rác, đọc động Shared Attribute temp_alarm để tạo/xóa Overheat (MAJOR, trễ 3°C) và Intrusion (CRITICAL). Bộ test Postman 9/9 PASS: RPC 106,8ms (≤2000ms), GET 24h 353,3ms (≤1500ms), không JWT→401, Customer khác→403." },
    { start: 95, end: 130, range: "1:35 – 2:10", title: "4. 4 Kịch bản bất lợi & Xác minh độ tin cậy", show: "Ảnh m3_02, m3_03, m4_01", say: "Cả 4 kịch bản bất lợi đều PASS: KB-1 gửi bù đủ 5/5 đúng mốc ts quá khứ; KB-2 restart Docker phục hồi Backoff sau 65,78s không mất dữ liệu; KB-3 lọc sạch 5/5 mẫu rác; KB-4 chịu 442,5 tin/phút (0 drop Node01). Đã xác minh công cụ 60s (12/12=100%), chờ gộp log 24–72h mạch thật." },
    { start: 130, end: 150, range: "2:10 – 2:30", title: "5. Kinh tế 2 kịch bản & Chuyển giao TV1", show: "Chương 08 (Biểu đồ Payback)", say: "CapEx 500k, OpEx 185k/năm. Kịch bản cơ sở hoàn vốn ~1,9 năm; thận trọng ~10,4 năm nên khuyến nghị dùng chung 1 host LAN cho 3–4 phòng. Sau đây mời TV1 trình bày phần cứng & demo tự động hóa!" }
  ]
};
