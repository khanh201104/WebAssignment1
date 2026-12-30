// ==========================================================================
// SmartRoom Mini — Interactive Study Book Controller (TV3 Defense Book)
// Zero external dependencies • Works directly via file:// or HTTP server
// ==========================================================================

(function () {
  const D = window.STUDY_DATA;
  const DD = window.DEEP_DIVE;
  const G = window.DIAGRAMS;
  const STORE_KEY = "smartroom_tv3_book_v1";

  const defaultState = {
    chapter: "cheatsheet",
    readChapters: [],
    masteredCards: [],
    quizAnswers: {},
    theme: "light",
    cramMode: false
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch {
      return { ...defaultState };
    }
  }
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch {}
  }

  let state = loadState();

  // Ephemeral UI state
  let selectedArch = "broker";
  let activeFlowIdx = 0;
  let activeFlowStep = 0;
  let flowTimer = null;
  let tlsStep = 0;
  let rcSelectedNode = 13;
  let rcInput = { rawMode: "normal", temp: 29.4, hum: 64.2, light_pct: 35, motion: 0, away_mode: false, temp_alarm: 38 };
  let fileCat = "all";
  let fileSearch = "";
  let fileSubTab = "anatomy";
  let selectedFilePath = D.files[0].path;
  let apiCat = "all";
  let rbacActor = "other";
  let rbacAction = "telemetry_get";
  let selectedPmId = "API-04";
  let tlsCompareMode = "after";
  let galleryCat = "ALL";
  let lightboxIdx = 0;
  let fcCat = "ALL";
  let fcOrder = D.flashcards.map((_, i) => i);
  let fcPos = 0;
  let fcFlipped = false;
  let econParams = { rooms: 1, savedKwh: 151, opexPct: 0, tariff: 3000 };
  let timerSec = 150;
  let timerInterval = null;

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }
  function g(term, display) {
    return `<button type="button" class="gterm" data-term="${esc(term)}">${esc(display || term)}</button>`;
  }

  // ------------------------------------------------------------------------
  // Theme, Cram Mode, Sidebar & Progress
  // ------------------------------------------------------------------------
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.getElementById("theme-toggle").textContent = state.theme === "dark" ? "☀" : "☾";
  }
  function applyCram() {
    document.body.classList.toggle("cram-mode", state.cramMode);
    document.getElementById("cram-toggle").classList.toggle("active", state.cramMode);
  }
  function updateProgressUI() {
    const chDone = state.readChapters.length;
    const chTotal = D.chapters.length;
    const cardDone = state.masteredCards.length;
    const cardTotal = D.flashcards.length;
    const qAnswered = Object.keys(state.quizAnswers).length;
    const qCorrect = D.quiz.reduce((acc, q, idx) => acc + (state.quizAnswers[idx] === q.ans ? 1 : 0), 0);

    // Weighted overall mastery: 50% chapters + 30% flashcards + 20% quiz
    const pct = Math.round(
      (chDone / chTotal) * 50 +
      (cardDone / cardTotal) * 30 +
      (qCorrect / D.quiz.length) * 20
    );

    document.getElementById("overall-progress-pct").textContent = pct + "%";
    document.getElementById("overall-progress-fill").style.width = pct + "%";
    document.getElementById("stat-chapters").textContent = `${chDone}/${chTotal} chương`;
    document.getElementById("stat-cards").textContent = `${cardDone}/${cardTotal} thẻ`;
    document.getElementById("stat-quiz").textContent = qAnswered ? `Quiz: ${qCorrect}/${D.quiz.length}` : "Quiz: —";
  }

  function renderSidebar() {
    const nav = document.getElementById("chapter-nav");
    let lastPart = "";
    nav.innerHTML = D.chapters.map((ch) => {
      const partHdr = ch.part !== lastPart ? `<div class="nav-part-label">${esc(ch.part)}</div>` : "";
      lastPart = ch.part;
      const isAct = ch.id === state.chapter;
      const isDone = state.readChapters.includes(ch.id);
      return `
        ${partHdr}
        <button type="button" class="nav-item${isAct ? " active" : ""}${isDone ? " done" : ""}" data-nav="${ch.id}">
          <span class="nav-num">${ch.num}</span>
          <span class="nav-title-txt">${esc(ch.title)}</span>
          <span class="nav-check">${isDone ? "✓" : ""}</span>
        </button>
      `;
    }).join("");
    nav.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goChapter(btn.getAttribute("data-nav"));
        closeSidebarMobile();
      });
    });
  }

  function openSidebarMobile() {
    document.getElementById("sidebar").classList.add("open");
    document.getElementById("sidebar-backdrop").classList.add("open");
  }
  function closeSidebarMobile() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop").classList.remove("open");
  }

  // ------------------------------------------------------------------------
  // Chapter Renderers (01 -> 10)
  // ------------------------------------------------------------------------
  function cramBanner() {
    return `<div class="cram-banner">⚡ <span><strong>Chế độ Ôn gấp đang bật:</strong> Đã thu gọn văn xuôi giải thích phụ, chỉ giữ sơ đồ, bảng số liệu &amp; ý cốt lõi để lướt nhanh trước khi vào phòng vấn đáp.</span></div>`;
  }

  function chHeader(ch, lead) {
    return `
      ${cramBanner()}
      <header class="ch-header">
        <div class="ch-eyebrow">${esc(ch.part)} • Chương ${ch.num}</div>
        <h1 class="ch-title">${esc(ch.title)}</h1>
        <p class="ch-lead detail-prose">${lead}</p>
      </header>
    `;
  }

  const renderers = {
    // ★ — TV3 Quick Summary Cheat Sheet (Strictly TV3, NO test/QA scripts)
    cheatsheet() {
      const setupFiles = [
        {
          file: ".env.example → .env",
          tag: "Setup",
          fn: "Biến môi trường cục bộ",
          flow: "Nạp cổng 8080/8883, TTL 2592000s (30d), PW mạnh ≥12 ký tự vào Docker & Python.",
          tip: "File .env thật bị .gitignore chặn, cấm commit."
        },
        {
          file: ".gitignore",
          tag: "Bảo vệ Git",
          fn: "Danh sách loại trừ",
          flow: "Chặn .env, .env.runtime, *.key, *.crt, *.srl, secrets.h, ca_cert.h, test.md.",
          tip: "Giữ lịch sử Git 0 secret."
        },
        {
          file: "backend/certs/gen_certs.ps1",
          tag: "Setup • TLS",
          fn: "Invoke-OpenSsl(), ca.ext, san.ext, pkcs8 -topk8 -nocrypt",
          flow: "IP LAN → sinh Root CA (ca.crt/ca.key) + Server Cert (SAN) + server.key PKCS#8 không PW.",
          tip: "Bắt buộc BasicConstraints=CA:TRUE (OpenSSL 3.x) & PKCS#8 (Netty). Đổi Hotspot 4G → chạy lại!"
        },
        {
          file: "backend/certs/README_CERTS.md",
          tag: "Hướng dẫn",
          fn: "5 bước cấp lại cert",
          flow: "Khi đổi IP LAN → chạy gen_certs.ps1 -ServerIP mới → docker compose up -d → gửi ca.crt cho TV2.",
          tip: "CHỈ gửi ca.crt, tuyệt đối giữ kín ca.key/server.key."
        },
        {
          file: "backend/thingsboard/tb.env.example",
          tag: "Mẫu cấu hình",
          fn: "Biến SSL & Retention",
          flow: "Chuẩn hóa MQTT_SSL_ENABLED=true, cổng 8883, PEM cert/key, PW rỗng, TTL 2592000s.",
          tip: "Tham chiếu trực tiếp trong docker-compose.yml."
        },
        {
          file: "backend/thingsboard/setup_thingsboard.py",
          tag: "Setup • M1",
          fn: "load_env_file() • mask_secret() • wait_for_thingsboard() • harden_default_account() • get_or_create_device_profile() • get_or_create_customer() • ensure_customer_user() • get_or_create_device()",
          flow: ".env → chờ JSON minimumLength → đổi 3 PW mặc định → tạo Profile + xuất device_profile.json → tạo Room1/Other (kích hoạt không SMTP) → tạo Node01 + inactivityTimeout=20000 → ghi .env.runtime (che token 8MqJ...wiKk).",
          tip: "Thiết kế idempotent (chạy lại nhiều lần không trùng). KHÔNG chạy lúc dữ liệu 5s bay qua!"
        },
        {
          file: "backend/thingsboard/setup_rule_chain.py",
          tag: "Setup • M2",
          fn: "make_filter_node() • make_create_alarm_node() • make_clear_alarm_node() • main()",
          flow: "Đăng nhập Tenant → giữ 7 core node TB + gắn 11 node SmartRoom → POST /api/ruleChain/metadata → xuất JSON sạch.",
          tip: "⚠ Bản M2 gốc gán cứng 38/35°C (nối 0→9, 0→13). Bản SỐNG hiện tại là smartroom_root_rule.json sau ebf0a59!"
        },
        {
          file: "README.md & HUONG_DAN_TEST.md",
          tag: "PM • Điều phối",
          fn: "Single Source of Truth",
          flow: "Chốt ranh giới thư mục 4 TV, hợp đồng JSON v1, nhánh Git & hướng dẫn ghép mạch thật (Relay H, Buzzer LOW, chống sụt áp).",
          tip: "README.md là phân công CUỐI (khác bản nháp De_Xuat ngày 1)."
        }
      ];
      const runtimeFiles = [
        {
          file: "docker-compose.yml",
          tag: "Runtime • Hạ tầng",
          fn: "ports • environment • volumes (:ro) • wget healthcheck",
          flow: "Khởi chạy thingsboard/tb-postgres:latest: mở 8080/8883/1883*, nạp TTL 30d & SSL PEM, mount ./backend/certs:/certs:ro, lưu dữ liệu ở volume tb-data & log ở tb-logs.",
          tip: "Dùng wget (image thiếu curl), PW key rỗng; 1883 giữ tạm (vận hành thật phải đóng)."
        },
        {
          file: "backend/certs/server.crt + server.key",
          tag: "Runtime • TLS",
          fn: "Netty TLSv1.3 Termination",
          flow: "Gắn chỉ đọc vào /certs. Mỗi kết nối MQTTS 8883 từ ESP32/TV2 đều bắt tay TLS_AES_256_GCM_SHA384 bằng cặp tệp này.",
          tip: "Khóa PKCS#8 không mật khẩu; 0 byte plaintext lộ trên đường truyền."
        },
        {
          file: "backend/thingsboard/device_profile.json",
          tag: "Runtime • Profile",
          fn: "SmartRoom_Profile (MQTT JSON)",
          flow: "Đã nạp vào DB: quy định topic v1/devices/me/{telemetry,attributes}, payload JSON & inactivityTimeout=20000 ms (20s).",
          tip: "Quá 20s im lặng → ThingsBoard tự đổi SERVER_SCOPE active=false (TV4 báo Offline)."
        },
        {
          file: "backend/thingsboard/rule_chains/smartroom_root_rule.json",
          tag: "Runtime • LÕI JS",
          fn: "18 node / 17 kết nối (#6 → #2 → #1,#5,#7 → #8|#0 → #13 → #9..#12 & #14..#17)",
          flow: "Code JS thực thi trực tiếp trên TỪNG gói tin: lọc miền vật lý → lưu DB (useServerTs:false) → nạp cs_away_mode & ss_temp_alarm → tạo/clear Alarm MAJOR (trễ 3°C) & CRITICAL.",
          tip: "Bản nâng cấp động ở commit ebf0a59! Node #14 so chuỗi 'true' vì metadata map là String."
        }
      ];
      return `
        <section class="sheet-hero">
          <div style="flex:1;min-width:260px">
            <div class="hero-kicker" style="margin-bottom:8px">★ SHEET TÓM TẮT NHANH • CHỈ RIÊNG TV3 (KHÔNG GỒM TEST/QA)</div>
            <h1>Luồng dữ liệu &amp; Mã nguồn TV3 trong 2 phút</h1>
            <p>“Em là <strong>TV3 — PM, Backend &amp; Bảo mật</strong>. Dựng ThingsBoard CE + PostgreSQL bằng <strong>1 lệnh Docker</strong>, mã hóa <strong>MQTTS TLSv1.3 cổng 8883</strong>, viết logic <strong>Rule Chain 18 node</strong> (lọc rác + Alarm động), cấu hình <strong>JWT / cô lập Customer</strong> và điều phối merge 4 PR (<code>ebf0a59</code>).”</p>
          </div>
          <div class="sheet-actions">
            <button type="button" class="btn-primary" id="print-sheet-btn">🖨 In A4 / Lưu PDF</button>
            <button type="button" class="btn-ghost-light" data-jump="explorer">Mở giải phẫu sâu →</button>
          </div>
        </section>

        <nav class="sheet-jumps" aria-label="Nhảy nhanh tới mục">
          <button type="button" class="chip" data-scroll-sec="sh-flow">1. Luồng 3.1 → 3.4</button>
          <button type="button" class="chip" data-scroll-sec="sh-rc">2. Rule Chain 18 Node</button>
          <button type="button" class="chip" data-scroll-sec="sh-runtime">3. File Runtime (chạy thật)</button>
          <button type="button" class="chip" data-scroll-sec="sh-setup">4. File Setup (chạy 1 lần)</button>
          <button type="button" class="chip" data-scroll-sec="sh-store">5. Nơi lưu gói tin</button>
          <button type="button" class="chip" data-scroll-sec="sh-sec">6. Bảo mật &amp; 4 Credential</button>
          <button type="button" class="chip" data-scroll-sec="sh-off">7. Mất mạng phía TV3</button>
          <button type="button" class="chip" data-scroll-sec="sh-traps">8. 5 Câu bẫy</button>
        </nav>

        <h2 id="sh-flow" class="sec-title" style="margin-top:14px">1. Luồng dữ liệu đi qua TV3 (Chặng 3.1 → 3.4)</h2>
        <div class="diagram-box" style="margin-top:8px">${G.renderTV3PipelineSVG()}</div>
        <div class="stage-grid">
          <div class="stage-card">
            <span class="badge tv3">Chặng 3.1 • Transport TLS</span>
            <h4>Cổng MQTTS 8883, Xác thực &amp; Inactivity</h4>
            <ul>
              <li>Netty giải mã <strong>TLSv1.3</strong> (<code>AES-256-GCM</code>) bằng <code>server.crt</code> + <code>server.key</code> (PKCS#8, PW rỗng) gắn <code>/certs:ro</code>.</li>
              <li>Đối chiếu <code>TB_ACCESS_TOKEN</code> (MQTT username). Sai → ngắt <code>rc=4/5</code>.</li>
              <li>JSON vỡ cú pháp → <strong>ngắt TCP ngay</strong>, không vào Rule Chain.</li>
              <li>Cập nhật <code>SERVER_SCOPE</code>: <code>active=true</code>, <code>lastActivityTime</code> (im lặng &gt; <code>20s</code> → <code>active=false</code>).</li>
            </ul>
            <div class="stage-io"><strong>File runtime:</strong> <code>docker-compose.yml</code> • <code>server.{crt,key}</code> • <code>device_profile.json</code></div>
          </div>

          <div class="stage-card">
            <span class="badge tv3">Chặng 3.2 • Rule Engine (Lọc)</span>
            <h4>Định tuyến &amp; Validate bằng JS</h4>
            <ul>
              <li><code>#6 Device Profile</code> → <code>#2 Message Type Switch</code> rẽ nhánh:</li>
              <li><code>Post attributes</code> → <code>#1 Save Client Attributes</code> (chỉ ghi khi giá trị đổi).</li>
              <li><code>RPC Request to Device</code> → <code>#5 RPC Call Request</code> (chiều ngược, timeout 60s).</li>
              <li><code>Post telemetry</code> → <code>#7 Validate JS</code> (đổi từ TBEL do TB 4.2 lỗi <code>instanceof Number</code>): chặn rỗng, NaN/string, <code>temp∉[-20,100]</code>, <code>hum/light∉[0,100]</code>, <code>motion∉{0,1}</code> → sai sang <code>#8 tb-logs</code>.</li>
            </ul>
            <div class="stage-io"><strong>File runtime:</strong> <code>smartroom_root_rule.json</code> (Node <code>#6, #2, #1, #5, #7, #8</code>)</div>
          </div>

          <div class="stage-card">
            <span class="badge ok">Chặng 3.3 • Storage &amp; Alarm</span>
            <h4>PostgreSQL (<code>tb-data</code>) &amp; 2 Máy trạng thái Alarm</h4>
            <ul>
              <li><code>#0 Save Timeseries</code>: <strong><code>useServerTs: false</code></strong> (giữ nguyên mốc <code>ts</code> UTC gốc của TV2 khi gửi bù!). Lưu volume <code>tb-data</code>, <strong>TTL 30 ngày</strong> (<code>2.592.000s</code>).</li>
              <li><code>#13 Fetch</code> (<code>ebf0a59</code>): nạp <code>cs_away_mode</code> (chuỗi) + <code>ss_temp_alarm</code> (động).</li>
              <li><strong>Overheat (<code>MAJOR</code>):</strong> <code>#9</code> <code>temp &gt; th</code> (mặc định 38) → <code>#10</code> tạo; <code>#11</code> <code>temp ≤ th-3</code> (trễ 3°C) → <code>#12</code> Clear.</li>
              <li><strong>Intrusion (<code>CRITICAL</code>):</strong> <code>#14</code> <code>cs_away_mode==='true' &amp;&amp; motion===1</code> → <code>#15</code> tạo; <code>#16</code> → <code>#17</code> Clear.</li>
            </ul>
            <div class="stage-io"><strong>File runtime:</strong> <code>smartroom_root_rule.json</code> (<code>#0, #13, #9..#17</code>) + PostgreSQL <code>tb-data</code></div>
          </div>

          <div class="stage-card">
            <span class="badge tv2">Chặng 3.4 • Cổng 8080 JWT/RBAC</span>
            <h4>Phân quyền &amp; Cấp 2 kênh cho TV4</h4>
            <ul>
              <li>REST đọc header <code>X-Authorization: Bearer &lt;JWT&gt;</code>; WebSocket <code>/api/ws</code> đọc JSON đầu <code>authCmd</code>.</li>
              <li>Không/sai JWT → <strong><code>401</code></strong> • <code>SmartRoom_Other</code> chạm <code>Room1</code> → <strong><code>403</code></strong> • <code>Room1</code> → <strong><code>200</code></strong>.</li>
              <li><strong>Push WS <code>/api/ws</code>:</strong> <code>cmdId 1</code> TIMESERIES • <code>cmdId 2</code> CLIENT_SCOPE • <code>cmdId 3</code> SERVER_SCOPE.</li>
              <li><strong>REST:</strong> lịch sử (có <code>startTs/endTs/limit</code>), Alarm (<code>ack/clear</code>), đổi ngưỡng <code>SHARED_SCOPE</code>, RPC <code>twoway</code>.</li>
            </ul>
            <div class="stage-io"><strong>Quyền tạo sẵn từ:</strong> <code>setup_thingsboard.py</code> (chạy bởi Spring Security cổng <code>9090→8080</code>)</div>
          </div>
        </div>
        <div class="callout" style="padding:10px 14px;font-size:13px;margin:8px 0 0">
          <strong>Chiều ngược (TV4 → TV3 → TV2):</strong> (1) <em>RPC:</em> <code>POST /api/rpc/twoway/{id}</code> → kiểm RBAC → <code>Node #5</code> → topic <code>v1/devices/me/rpc/request/$id</code> (8883) → TV2/TV1 thực thi → trả <code>rpc/response/$id</code> + <code>CLIENT_SCOPE</code> mới. &nbsp;•&nbsp; (2) <em>Ngưỡng:</em> <code>POST .../SHARED_SCOPE</code> → lưu DB → đẩy xuống TV2 (lưu NVS) &amp; <code>Node #13</code> đọc ngay <code>ss_temp_alarm</code>.
        </div>

        <h2 id="sh-rc" class="sec-title">2. Nhớ nhanh sơ đồ Rule Chain (18 node — bản sống sau <code>ebf0a59</code>)</h2>
        <div class="rc-mini-chain">
          <span class="rc-chip tv3">#6 Profile</span><span>→</span>
          <span class="rc-chip tv3">#2 Switch</span><span>→</span>
          <span class="rc-chip">#1 Client Attr</span>
          <span class="rc-chip">#5 RPC Req</span>
          <span class="rc-chip">#3/#4 Log</span><span>|</span>
          <span class="rc-chip tv3">#7 Validate JS</span><span>→</span>
          <span class="rc-chip err">False: #8 tb-logs</span><span>|</span>
          <span class="rc-chip ok">True: #0 Save TS (useServerTs:false)</span><span>→</span>
          <span class="rc-chip tv3">#13 Fetch away_mode + temp_alarm</span><span>→</span>
          <span class="rc-chip warn">#9/#10 MAJOR (&gt;th) • #11/#12 Clear (≤th-3)</span>
          <span class="rc-chip err">#14/#15 CRITICAL • #16/#17 Clear</span>
        </div>

        <h2 id="sh-runtime" class="sec-title">3. Các file TV3 chạy thật (Runtime — dữ liệu đi qua liên tục)</h2>
        <div class="table-wrap">
          <table class="sheet-file-table">
            <thead><tr><th>Tệp / Cấu hình</th><th>Khối / Hàm chính</th><th>Luồng xử lý dữ liệu</th><th>Lưu ý vấn đáp</th></tr></thead>
            <tbody>
              ${runtimeFiles.map((r) => `
                <tr>
                  <td><code style="font-size:11.6px">${esc(r.file)}</code><div style="margin-top:4px"><span class="badge ok">${esc(r.tag)}</span></div></td>
                  <td style="font-family:var(--font-mono);font-size:11.1px;color:var(--ink-secondary)">${esc(r.fn)}</td>
                  <td style="font-size:12.6px">${esc(r.flow)}</td>
                  <td style="font-size:12.2px;color:var(--tv3-strong)">${esc(r.tip)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <h2 id="sh-setup" class="sec-title">4. Các file TV3 chạy 1 lần (Setup &amp; PM — không gồm file Test)</h2>
        <div class="table-wrap">
          <table class="sheet-file-table">
            <thead><tr><th>Tệp mã nguồn</th><th>Hàm / Phần chính</th><th>Tác dụng (tạo gì cho Runtime?)</th><th>Lưu ý vấn đáp</th></tr></thead>
            <tbody>
              ${setupFiles.map((r) => `
                <tr>
                  <td><code style="font-size:11.6px">${esc(r.file)}</code><div style="margin-top:4px"><span class="badge tv2">${esc(r.tag)}</span></div></td>
                  <td style="font-family:var(--font-mono);font-size:10.9px;color:var(--ink-secondary)">${esc(r.fn)}</td>
                  <td style="font-size:12.6px">${esc(r.flow)}</td>
                  <td style="font-size:12.2px;color:var(--warn)">${esc(r.tip)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <h2 id="sh-store" class="sec-title">5. Gói tin &amp; Dữ liệu TV3 được lưu ở đâu?</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Vị trí trên Server</th><th>Loại dữ liệu</th><th>Cơ chế giữ / xóa</th></tr></thead>
            <tbody>
              <tr><td><strong>Volume <code>tb-data</code></strong> (PostgreSQL <code>/data</code>)</td><td>Telemetry (<code>ts_kv</code>), Attributes 3 scope (<code>attribute_kv</code>), Alarm (<code>alarm</code>), Device/Customer/Rule Chain</td><td>Bền qua <code>docker compose restart</code> (chỉ mất nếu <code>down -v</code>). Telemetry tự xóa sau <strong>30 ngày</strong> (<code>2.592.000s</code>). Trùng <code>(entity_id, key, ts)</code> tự ghi đè sạch.</td></tr>
              <tr><td><strong>Volume <code>tb-logs</code></strong> (<code>/var/log/thingsboard</code>)</td><td>Gói rác bị <code>Node #7</code> chặn → <code>Node #8</code> ghi <code>[REJECTED TELEMETRY]</code></td><td><strong>KHÔNG</strong> ghi vào PostgreSQL; theo vòng xoay log ThingsBoard.</td></tr>
              <tr><td><strong>RAM (<code>TB_QUEUE_TYPE=in-memory</code>)</strong></td><td>Hàng đợi tạm message đang chạy qua Rule Engine</td><td>Chỉ tồn tại trong phiên xử lý trước khi ghi xuống PostgreSQL.</td></tr>
              <tr><td><strong>Không lưu ở đâu cả</strong></td><td>JSON vỡ cú pháp (<code>{temp: 25...</code>) hoặc sai <code>TB_ACCESS_TOKEN</code></td><td>Broker ngắt TCP ngay ở Chặng 3.1.</td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="sh-sec" class="sec-title">6. Chốt Bảo mật &amp; 4 Loại Credential (Nhớ trong 20 giây)</h2>
        <div class="grid-2">
          <div class="card">
            <h3 class="sub-title" style="margin-top:0">4 Loại Credential khác nhau hoàn toàn</h3>
            <ul style="margin:0;padding-left:18px;font-size:12.8px;line-height:1.65">
              <li><strong>JWT Access Token:</strong> User/Web gọi REST (<code>X-Authorization: Bearer</code>) &amp; WS (<code>authCmd</code>).</li>
              <li><strong>Device Access Token:</strong> ESP32 gửi MQTT (<code>username</code>), 1 token/thiết bị, che log <code>8MqJ...wiKk</code>.</li>
              <li><strong>Activation Token:</strong> Dùng 1 lần trong <code>setup_thingsboard.py</code> để kích hoạt user không cần SMTP.</li>
              <li><strong>X.509 v3 / PKCS#8 Cert:</strong> <code>ca.crt</code> (TV2 xác minh server) + <code>server.crt/key</code> (Docker mã hóa 8883).</li>
            </ul>
          </div>
          <div class="card">
            <h3 class="sub-title" style="margin-top:0">Điểm chốt Bảo mật &amp; Pháp lý</h3>
            <ul style="margin:0;padding-left:18px;font-size:12.8px;line-height:1.65">
              <li><strong><code>401</code> vs <code>403</code>:</strong> <code>401</code> = thiếu/sai JWT • <code>403</code> = đúng JWT nhưng khác hộ (<code>Other</code> → <code>Room1</code>).</li>
              <li><strong>Đổi 3 PW mặc định:</strong> <code>sysadmin</code>, <code>tenant</code>, <code>customer</code> (cũ <code>401</code>, mới <code>200</code>).</li>
              <li><strong>Cổng Docker:</strong> chỉ mở <code>8080</code>, <code>8883</code>, <code>1883*</code> (đóng CoAP &amp; PostgreSQL nội bộ).</li>
              <li><strong>Luật Bảo vệ DLCN 2025:</strong> <code>motion</code> tối giản (0 camera/mic), tự host LAN, TTL <strong>30 ngày</strong>.</li>
            </ul>
          </div>
        </div>

        <h2 id="sh-off" class="sec-title">7. Mất mạng / Restart server ở phía TV3</h2>
        <div class="card-alt" style="font-size:13.2px">
          <ul style="margin:0;padding-left:18px;line-height:1.7">
            <li>Sau <strong>~20s</strong> mất gói (<code>inactivityTimeout=20000</code>), ThingsBoard đổi <code>SERVER_SCOPE.active = false</code> → TV4 hiện <strong>Offline</strong>; nếu bấm nút lúc này RPC chờ 5s rồi trả <code>408/504</code>.</li>
            <li>Nếu restart Docker, toàn bộ dữ liệu cũ trong <strong><code>tb-data</code> còn nguyên</strong>; Cloud không sinh Alarm mới trong lúc mất kết nối (nhưng còi vật lý TV1 vẫn kêu tại phòng).</li>
            <li>Khi mạng lên lại: TV2 nối lại hỏi 5 <code>sharedKeys</code> (tránh sót ngưỡng vừa sửa) và xả gói bù kèm <code>ts</code> quá khứ → <strong><code>useServerTs: false</code></strong> giúp DB ghép liền khoảng trống biểu đồ.</li>
          </ul>
        </div>

        <h2 id="sh-traps" class="sec-title">8. 5 Câu Bẫy Thầy Hay Hỏi Nhất về TV3</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Câu hỏi xoáy</th><th>Trả lời 1 câu chuẩn xác</th></tr></thead>
            <tbody>
              <tr><td><strong>1. Lúc ESP32 gửi gói 5s, <code>setup_thingsboard.py</code> có chạy không?</strong></td><td><strong>KHÔNG</strong> — nó chỉ chạy 1 lần lúc Setup. Lúc chạy thật dữ liệu chỉ đi qua <code>server.{crt,key}</code>, <code>device_profile.json</code> và <code>smartroom_root_rule.json</code>.</td></tr>
              <tr><td><strong>2. Sao <code>setup_rule_chain.py</code> khác <code>smartroom_root_rule.json</code>?</strong></td><td>File <code>.py</code> là bản M2 tĩnh <code>38/35°C</code>; file <code>.json</code> là bản <strong>mới nhất sau <code>ebf0a59</code></strong> (<code>0→13→9,14</code>, đọc động <code>ss_temp_alarm</code>).</td></tr>
              <tr><td><strong>3. Commit <code>ebf0a59</code> TV3 đã sửa những gì?</strong></td><td>Đồng nhất 3 tầng: Rule Chain đọc động <code>temp_alarm</code>, vá Backoff/<code>state_dirty</code> (TV2), thu hẹp validate ngưỡng &amp; vá tooltip <code>sensor-chart.tsx</code> (TV4).</td></tr>
              <tr><td><strong>4. Sao <code>Node #14</code> viết <code>=== 'true'</code> thay vì boolean?</strong></td><td>Vì <code>TbGetAttributesNode</code> copy thuộc tính vào <code>metadata</code> dạng <strong>chuỗi (String)</strong>.</td></tr>
              <tr><td><strong>5. Đổi Hotspot 4G lỗi TLS / sao <code>1883</code> còn mở?</strong></td><td>Đổi mạng → IP LAN đổi ngoài <code>SAN</code> → chạy lại <code>gen_certs.ps1 -ServerIP &lt;IP&gt;</code>, gửi lại <code>ca.crt</code> cho TV2. Cổng <code>1883</code> chỉ giữ tạm đối chứng, triển khai thật phải đóng!</td></tr>
            </tbody>
          </table>
        </div>
      `;
    },

    // 01 — Overview
    overview() {
      const ch = D.chapters.find((c) => c.id === "overview");
      return `
        ${cramBanner()}
        <section class="hero-card">
          <div class="hero-kicker">📘 SỔ TAY TƯƠNG TÁC · IT4735 (SoICT – HUST)</div>
          <h1>Chi tiết kỹ thuật &amp; vai trò mã nguồn TV3</h1>
          <p>Học nhanh toàn bộ hạ tầng <strong>Docker ThingsBoard CE</strong>, bảo mật <strong>MQTTS TLS 8883</strong>, <strong>Rule Chain 18 node</strong>, bộ test <strong>API/JWT &amp; 4 kịch bản bất lợi</strong>, cùng bản đồ liên kết với <strong>TV1, TV2, TV4</strong> để tự tin trả lời mọi câu hỏi vấn đáp.</p>
          <div class="hero-actions">
            <button type="button" class="btn-primary" data-jump="links">Khám phá sơ đồ liên kết 4 TV →</button>
            <button type="button" class="btn-ghost-light" data-jump="rulechain">Thử Rule Chain Live</button>
            <button type="button" class="btn-ghost-light" data-jump="viva">Ôn Flashcards &amp; Quiz</button>
          </div>
        </section>

        <div class="kpi-grid">
          <div class="kpi-card"><div class="kpi-label">Docker NFR-07</div><div class="kpi-value teal">46.85s</div><div class="kpi-note">Mục tiêu ≤ 180s • TTL 30d</div></div>
          <div class="kpi-card"><div class="kpi-label">Wireshark TLS</div><div class="kpi-value ok">0 frame</div><div class="kpi-note">Lộ 'temp' trên cổng 8883</div></div>
          <div class="kpi-card"><div class="kpi-label">Postman &amp; RBAC</div><div class="kpi-value indigo">9 / 9</div><div class="kpi-note">RPC 106,8ms • 401 &amp; 403</div></div>
          <div class="kpi-card"><div class="kpi-label">Kịch bản bất lợi</div><div class="kpi-value ok">4 / 4</div><div class="kpi-note">KB-1..KB-4 đều PASS</div></div>
          <div class="kpi-card"><div class="kpi-label">Chịu tải KB-4</div><div class="kpi-value amber">442.5</div><div class="kpi-note">tin/phút (≥ 200) • 0 drop</div></div>
          <div class="kpi-card"><div class="kpi-label">Độ tin cậy 60s</div><div class="kpi-value teal">100%</div><div class="kpi-note">12/12 gói • 0 can thiệp</div></div>
        </div>

        <div class="callout">
          <div class="callout-title">⚡ Tóm tắt 30 giây trước mặt thầy (Elevator Pitch)</div>
          “Trong dự án <strong>SmartRoom Mini</strong>, em là <strong>Thành viên 3 (PM, Backend, Bảo mật &amp; QA)</strong> — sở hữu độc quyền <code>backend/</code>, <code>docker-compose.yml</code> và <code>docs/</code>. Em dựng hạ tầng ThingsBoard CE + PostgreSQL bằng <strong>1 lệnh Docker</strong>, tự sinh chứng chỉ <strong>X.509 v3 / PKCS#8</strong> cho MQTTS cổng <strong>8883</strong>, thiết kế <strong>Rule Chain 18 node</strong> lọc dữ liệu rác &amp; sinh Alarm động, kiểm thử <strong>9/9 REST API (JWT 401/403)</strong> và <strong>4/4 kịch bản bất lợi</strong>, audit Git sạch <strong>0 bí mật</strong>, đồng thời điều phối tích hợp &amp; merge toàn bộ <strong>PR #1 → #4</strong> (đồng nhất 3 tầng ở commit <code>ebf0a59</code>).”
        </div>

        <h2 class="sec-title">Phân công 4 Thành viên &amp; Vùng Sở hữu Độc quyền</h2>
        <div class="grid-4">
          ${D.members.map((m) => `
            <div class="role-card ${m.id}">
              <span class="badge ${m.id}">${esc(m.code)}</span>
              <h4>${esc(m.title)}</h4>
              <div style="font-family:var(--font-mono);font-size:10.8px;color:var(--ink-muted)">${esc(m.branch)}</div>
              <p class="detail-prose">${esc(m.summary)}</p>
              <div style="font-size:11.2px;color:var(--ink-muted);margin-top:auto"><strong>Thư mục:</strong> ${m.dirs.map((d) => `<code>${esc(d)}</code>`).join(" ")}</div>
            </div>
          `).join("")}
        </div>

        <div class="callout warn mt-20">
          <div class="callout-title">⚠ Minh bạch học thuật — 3 điểm PHẢI nói thật khi thầy hỏi</div>
          <ul style="margin:6px 0 0;padding-left:18px;font-size:13.6px;">
            <li><strong>Chạy thử 24–72h:</strong> Đã xong phiên xác minh công cụ tự động <strong>60s (12/12 = 100%)</strong>; Mục #12 Checklist bảo mật đang chờ gộp log chạy liên tục <strong>24–72h</strong> trên mạch ESP32 thật.</li>
            <li><strong>Phân công ở Đề xuất cũ vs README cuối:</strong> File <code>De_Xuat_Du_An_SmartHome_IT4735.md</code> mục 1.1 là bản nháp ngày 1 (ghi TV3 làm Dashboard). Bản <strong>chính thức</strong> là <code>README.md</code> &amp; Git branches (TV3 = PM, Backend, Bảo mật &amp; QA).</li>
            <li><strong>Cổng 1883 còn mở:</strong> Giữ tạm trong <code>docker-compose.yml</code> để đối chứng Wireshark M2; khuyến nghị đóng cổng 1883 khi triển khai thực tế.</li>
          </ul>
        </div>
        <div class="card-alt mt-16 detail-prose">
          <strong>Mẹo học nhanh trong 15 phút:</strong> (1) Xem <em>Chương 02</em> nắm sơ đồ liên kết → (2) Bấm thử <em>Chương 04</em> (Rule Chain Live) → (3) Mở <em>Chương 05</em> xem giải phẫu hàm &amp; <em>Chương 07</em> (API Deep-Dive: RBAC simulator, Postman 9/9, 4 loại token) → (4) Lướt <em>Chương 09</em> (7 lỗi thật) → (5) Lật <em>${D.flashcards.length} Flashcards &amp; làm Quiz</em> ở Chương 11.
        </div>
      `;
    },

    // 02 — Architecture & Cross-Team Links
    links() {
      const ch = D.chapters.find((c) => c.id === "links");
      const info = D.archNodes[selectedArch];
      const flow = D.flows[activeFlowIdx];
      return `
        ${chHeader(ch, "Nhấp vào từng ô trên sơ đồ 4 lớp để xem file sở hữu và mối liên kết với TV3. Sau đó bấm <strong>Phát</strong> để xem dữ liệu thực chạy qua cả 4 thành viên theo từng bước.")}

        <h2 class="sec-title">Sơ đồ Kiến trúc 4 Lớp (Tương tác)</h2>
        <div class="diagram-box">
          <div id="arch-svg-wrap">${G.renderArchSVG(selectedArch)}</div>
          <div id="arch-inspector" class="inspector-panel">
            ${renderArchInspector(info)}
          </div>
        </div>

        <h2 class="sec-title">Trình Mô phỏng 5 Luồng Dữ liệu Đầu–Cuối</h2>
        <div class="chip-bar">
          ${D.flows.map((f, i) => `<button type="button" class="chip${i === activeFlowIdx ? " active" : ""}" data-flow="${i}">${esc(f.label)}</button>`).join("")}
        </div>
        <div class="card">
          <div class="ctrl-row" style="justify-content:space-between">
            <div><span class="badge tv3">${esc(flow.badge)}</span> <strong style="margin-left:6px">${esc(flow.label)}</strong></div>
            <div class="ctrl-row" style="margin:0">
              <button type="button" class="btn-teal" id="flow-play-btn">${flowTimer ? "⏸ Tạm dừng" : "▶ Tự chạy"}</button>
              <button type="button" class="btn-outline" id="flow-step-btn">Bước tiếp →</button>
              <button type="button" class="btn-outline" id="flow-reset-btn">↺</button>
            </div>
          </div>
          <div class="flow-steps" id="flow-steps-wrap">
            ${renderFlowSteps(flow)}
          </div>
        </div>

        <h2 class="sec-title">Ma trận Phụ thuộc Chéo (TV3 ↔ TV1, TV2, TV4)</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Chiều liên kết</th><th>Hợp đồng / Tệp trao đổi</th><th>Chi tiết kỹ thuật</th><th>Hậu quả nếu lệch</th></tr>
            </thead>
            <tbody>
              ${D.crossTeamMatrix.map((row) => `
                <tr>
                  <td><span class="badge tv3">${esc(row.pair)}</span></td>
                  <td><code style="font-size:11.6px">${esc(row.artifact)}</code><div class="muted" style="font-size:11px;margin-top:3px">${esc(row.direction)}</div></td>
                  <td>${esc(row.detail)}</td>
                  <td style="font-size:12.5px;color:var(--err)">${esc(row.ifBroken)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <h2 class="sec-title">Lịch sử Tích hợp Git &amp; Vai trò PM của TV3</h2>
        <p class="detail-prose muted" style="margin-top:-4px">Mỗi thành viên code trên 1 nhánh độc quyền → mở PR vào <code>dev</code> → TV3 duyệt Zero-Conflict &amp; Zero-Secret. Đỉnh cao tích hợp là commit <code>ebf0a59</code>.</p>
        <div class="card">
          ${D.gitHistory.map((c) => `
            <div style="display:flex;gap:12px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--border)">
              <code style="flex-shrink:0;font-size:11.5px">${esc(c.hash)}</code>
              <span class="badge ${c.cls}" style="flex-shrink:0">${esc(c.tag)}</span>
              <span style="font-size:13.2px">${esc(c.msg)}</span>
            </div>
          `).join("")}
        </div>
      `;
    },

    // 03 — Docker & TLS Certificates
    infra() {
      const ch = D.chapters.find((c) => c.id === "infra");
      const tlsDetails = [
        {
          title: "Bước 1 — Sinh Root CA X.509 v3 (gen_certs.ps1)",
          code: `basicConstraints=critical,CA:TRUE\nkeyUsage=critical,keyCertSign,cRLSign\nsubjectKeyIdentifier=hash\n# Tạo ca.key (RSA 2048-bit, GIỮ KÍN) + ca.crt (hạn 365 ngày, CN=SmartRoom-IT4735-CA)`,
          note: "Tại sao cần ca.ext? OpenSSL 3.x & Python 3.14 SSL từ chối Root CA thiếu BasicConstraints=CA:TRUE (lỗi SSLCertVerificationError)."
        },
        {
          title: "Bước 2 — Sinh Server Cert kèm SAN & chuyển PKCS#8",
          code: `subjectAltName=DNS:localhost,IP:127.0.0.1,IP:$ServerIP\nextendedKeyUsage=serverAuth\nopenssl pkcs8 -topk8 -nocrypt -in server_rsa.key -out server.key\nopenssl verify -CAfile ca.crt server.crt   # -> server.crt: OK`,
          note: "ThingsBoard/Netty bắt buộc private key chuẩn PKCS#8 (-----BEGIN PRIVATE KEY-----) không mật khẩu, và SAN phải khớp IP LAN chạy Docker!"
        },
        {
          title: "Bước 3 — Gắn read-only vào Docker & phát ca.crt cho TV2",
          code: `volumes:\n  - ./backend/certs:/certs:ro\nenvironment:\n  - MQTT_SSL_ENABLED=true\n  - MQTT_SSL_PEM_CERT=/certs/server.crt\n  - MQTT_SSL_PEM_KEY=/certs/server.key\n  - MQTT_SSL_PEM_KEY_PASSWORD=     # Bắt buộc rỗng!`,
          note: "CHỈ gửi nội dung ca.crt cho TV2 dán vào firmware/include/ca_cert.h. Tuyệt đối KHÔNG gửi ca.key / server.key và không commit *.crt, *.key."
        },
        {
          title: "Bước 4 — Bắt tay TLSv1.3 & Negative CA Test",
          code: `# Client (ESP32 WiFiClientSecure.setCACert / Python paho ssl.CERT_REQUIRED):\n1. Đồng bộ giờ UTC qua NTP (bắt buộc để kiểm tra hạn cert 365 ngày)\n2. Kiểm tra chữ ký server.crt bởi ca.crt + khớp IP SAN\n3. Thiết lập phiên TLSv1.3 (TLS_AES_256_GCM_SHA384) -> 0 plaintext!`,
          note: "Trong test_mqtts_e2e.py có Negative CA Test: bỏ ca_certs → BẮT BUỘC ném SSLCertVerificationError (chứng minh không lén dùng CERT_NONE)."
        }
      ];
      const td = tlsDetails[tlsStep];
      return `
        ${chHeader(ch, `Giải phẫu 2 trụ cột hạ tầng của TV3: <code>docker-compose.yml</code> (khởi chạy 1 lệnh) và chuỗi tin cậy ${g("X.509 v3")} / ${g("PKCS#8")} cho cổng MQTTS <code>8883</code>.`)}

        <h2 class="sec-title">Cơ chế Đóng gói Docker &amp; Cổng Dịch vụ</h2>
        <div class="grid-3">
          <div class="card">
            <span class="badge tv3">Cổng 8080 → 9090</span>
            <h3 class="sub-title">HTTP Web UI &amp; REST/WS</h3>
            <p class="muted">Phục vụ ThingsBoard UI, REST API (JWT) và WebSocket <code>/api/ws</code> cho Dashboard TV4 &amp; Postman TV3.</p>
          </div>
          <div class="card">
            <span class="badge ok">Cổng 8883 → 8883</span>
            <h3 class="sub-title">MQTTS TLSv1.3 (Bắt buộc)</h3>
            <p class="muted">Kênh chính thức cho ESP32 (TV2) &amp; script QA. Dùng <code>server.crt</code> + <code>server.key</code> gắn <code>:ro</code>.</p>
          </div>
          <div class="card">
            <span class="badge warn">Cổng 1883 (Dev / Đối chứng)</span>
            <h3 class="sub-title">MQTT thường (Khuyến nghị đóng)</h3>
            <p class="muted">Giữ tạm để chụp đối chứng Wireshark M2-01 vs M2-02. CoAP 5683–5688 &amp; PostgreSQL nội bộ đã đóng hoàn toàn.</p>
          </div>
        </div>

        <div class="callout mt-16">
          <div class="callout-title">🔑 3 biến cấu hình “ăn điểm” trong <code>docker-compose.yml</code></div>
          <ul style="margin:6px 0 0;padding-left:18px;font-size:13.6px;">
            <li><code>SQL_TTL_TS_TS_KEY_VALUE_TTL=2592000</code> → Lưu dữ liệu tối thiểu <strong>30 ngày</strong> (${g("TTL")}) đáp ứng NFR-03 &amp; Luật Bảo vệ DLCN 2025.</li>
            <li><code>tb-data:/data</code> → Docker Named Volume giúp <strong>dữ liệu không mất</strong> khi chạy <code>docker compose restart</code> (đã kiểm chứng KB-2!).</li>
            <li><code>wget -q --spider .../userPasswordPolicy || exit 1</code> → Thay thế <code>curl</code> vì image không có sẵn curl (healthy sau <strong>46,85s</strong>).</li>
          </ul>
        </div>

        <h2 class="sec-title">Chuỗi Chứng chỉ ${g("X.509 v3")} &amp; Bắt tay ${g("TLSv1.3")} (Tương tác)</h2>
        <div class="diagram-box">
          <div id="tls-svg-wrap">${G.renderTlsHandshakeSVG(tlsStep)}</div>
          <div id="tls-inspector" class="inspector-panel">
            <h4 style="margin:0 0 8px">${esc(td.title)}</h4>
            <pre><code>${esc(td.code)}</code></pre>
            <p style="margin:8px 0 0;font-size:13.2px;color:var(--ink-secondary)">${esc(td.note)}</p>
          </div>
        </div>

        <h2 class="sec-title">Quy trình Tự động 6 Bước của <code>setup_thingsboard.py</code> (${g("Idempotent")})</h2>
        <div class="grid-2">
          ${[
            ["1. Chờ JSON thật", "Poll /api/noauth/userPasswordPolicy đến khi nhận JSON có key 'minimumLength' (tránh HTTP 200 rỗng)."],
            ["2. Đổi 3 PW mặc định", "Đổi sysadmin, tenant, customer bằng PW trong .env. Xác nhận PW cũ → HTTP 401, PW mới → HTTP 200."],
            ["3. Device Profile", "Tạo SmartRoom_Profile (MQTT JSON) & export sạch ra backend/thingsboard/device_profile.json."],
            ["4. 2 Customer không SMTP", "Tạo SmartRoom_Room1 & SmartRoom_Other; kích hoạt user qua API activationLink → /api/noauth/activate."],
            ["5. Device + Timeout 20s", "Tạo SmartRoom_Node01, gắn SERVER_SCOPE inactivityTimeout=20000ms, ghi ID/token vào .env.runtime (che log dạng 8MqJ...wiKk)."],
            ["6. Tự kiểm RBAC", "Room1 GET → HTTP 200, Other GET → HTTP 403, No-JWT GET → HTTP 401. Sai bất kỳ mục nào → exit(1)!"]
          ].map(([t, d]) => `<div class="card-alt"><strong>${esc(t)}</strong><p style="margin:4px 0 0;font-size:13px;color:var(--ink-secondary)">${esc(d)}</p></div>`).join("")}
        </div>
      `;
    },

    // 04 — Rule Engine & Live Sandbox
    rulechain() {
      const ch = D.chapters.find((c) => c.id === "rulechain");
      const ev = G.evaluateRuleChain(rcInput);
      const selNode = D.ruleChain.nodes.find((n) => n.id === rcSelectedNode) || D.ruleChain.nodes[0];
      return `
        ${chHeader(ch, `Mô phỏng trực tiếp logic thật của <strong>18 node, 17 kết nối</strong> trong <code>smartroom_root_rule.json</code> (sau commit <code>ebf0a59</code>). Kéo thanh trượt hoặc chọn mẫu lỗi để xem gói tin đi qua node nào!`)}

        <div class="callout indigo">
          <div class="callout-title">🔍 Phát hiện kỹ thuật quan trọng (Dễ bị thầy hỏi!)</div>
          Có <strong>2 phiên bản</strong> trong repo: <code>setup_rule_chain.py</code> (bản M2 ban đầu — gán cứng 38°C/35°C) và <code>smartroom_root_rule.json</code> (bản <strong>MỚI NHẤT sau commit <code>ebf0a59</code></strong> — đổi thứ tự <code>Save Timeseries → Fetch away_mode &amp; temp_alarm → 2 nhánh Alarm</code> để đọc động <code>metadata.ss_temp_alarm</code> và clear ở <code>th - 3</code>).
        </div>

        <h2 class="sec-title">Sandbox Thử nghiệm Rule Chain Thời gian thực</h2>
        <div class="sandbox-grid">
          <div class="card">
            <h3 class="sub-title" style="margin-top:0">Đầu vào Telemetry / Thuộc tính</h3>
            <div class="chip-bar" style="margin-top:6px">
              <button type="button" class="chip${rcInput.rawMode === "normal" ? " active" : ""}" data-rc-preset="normal">Bình thường</button>
              <button type="button" class="chip${rcInput.rawMode === "overheat" ? " active" : ""}" data-rc-preset="overheat">Quá nhiệt 39.5°C</button>
              <button type="button" class="chip${rcInput.rawMode === "intrusion" ? " active" : ""}" data-rc-preset="intrusion">Đột nhập</button>
              <button type="button" class="chip${rcInput.rawMode === "hysteresis" ? " active" : ""}" data-rc-preset="hysteresis">Vùng trễ 36.5°C</button>
              <button type="button" class="chip${rcInput.rawMode === "bad_syntax" ? " active" : ""}" data-rc-preset="bad_syntax">JSON vỡ</button>
              <button type="button" class="chip${rcInput.rawMode === "extreme" ? " active" : ""}" data-rc-preset="extreme">temp=999.9</button>
              <button type="button" class="chip${rcInput.rawMode === "string_temp" ? " active" : ""}" data-rc-preset="string_temp">temp="abc"</button>
              <button type="button" class="chip${rcInput.rawMode === "bad_motion" ? " active" : ""}" data-rc-preset="bad_motion">motion=9</button>
              <button type="button" class="chip${rcInput.rawMode === "empty" ? " active" : ""}" data-rc-preset="empty">{}</button>
            </div>

            <div class="slider-field">
              <label><span>Nhiệt độ (<code>temp</code>)</span><span id="val-temp">${rcInput.temp}°C</span></label>
              <input id="sl-temp" type="range" min="-25" max="105" step="0.5" value="${rcInput.temp}" />
            </div>
            <div class="slider-field">
              <label><span>Độ ẩm (<code>hum</code>)</span><span id="val-hum">${rcInput.hum}%</span></label>
              <input id="sl-hum" type="range" min="-10" max="110" step="1" value="${rcInput.hum}" />
            </div>
            <div class="slider-field">
              <label><span>Shared Attr <code>temp_alarm</code></span><span id="val-th">${rcInput.temp_alarm}°C (clear ≤ ${rcInput.temp_alarm - 3})</span></label>
              <input id="sl-th" type="range" min="30" max="80" step="1" value="${rcInput.temp_alarm}" />
            </div>
            <div class="ctrl-row">
              <label style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer">
                <input id="chk-motion" type="checkbox" ${rcInput.motion === 1 ? "checked" : ""} /> motion = 1 (PIR)
              </label>
              <label style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer">
                <input id="chk-away" type="checkbox" ${rcInput.away_mode ? "checked" : ""} /> away_mode = true
              </label>
            </div>

            <div class="sandbox-result" id="rc-result-box">
              ${renderRcResultHTML(ev)}
            </div>
          </div>

          <div class="diagram-box" style="margin:0">
            <div style="font-size:12px;color:var(--ink-muted);margin-bottom:8px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px">
              <span><strong>Đồ thị 18 Node • 17 Kết nối</strong> (nhấp node bất kỳ để xem giải thích)</span>
              <span><code>useServerTs: false</code> • <code>scriptLang: "JS"</code></span>
            </div>
            <div id="rc-svg-wrap">${G.renderRuleChainSVG(rcSelectedNode, ev)}</div>
            <div id="rc-node-inspector" class="inspector-panel">
              <div class="inspector-head">
                <strong>Node #${selNode.id}: ${esc(selNode.name)}</strong>
                <span class="badge tv2">${esc(selNode.type)}</span>
              </div>
              <p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(selNode.desc)}</p>
            </div>
          </div>
        </div>
      `;
    },

    // 05 — Code Explorer (Deep Anatomy + Dependency Graph)
    explorer() {
      const ch = D.chapters.find((c) => c.id === "explorer");
      const cats = [
        ["all", `Tất cả (${D.files.length})`],
        ["infra", "Docker & Env"],
        ["certs", "Chứng chỉ TLS"],
        ["tb", "ThingsBoard & Rule"],
        ["qa", "Tests & QA"],
        ["docs", "Bảo mật / Docs"],
        ["pm", "Điều phối PM"]
      ];
      return `
        ${chHeader(ch, "Bản đồ phụ thuộc & giải phẫu sâu toàn bộ mã nguồn TV3: <strong>luồng gọi hàm, bảng hàm kèm số dòng thật, đọc từ đâu → xuất cho ai, mã nguồn chú thích và 3 câu hỏi xoáy kèm đáp án</strong> cho từng tệp cốt lõi.")}

        <div class="diagram-box" style="margin-top:8px">
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:6px"><strong>Bản đồ Phụ thuộc Mã nguồn TV3</strong> (nhấp hộp bất kỳ để nhảy tới giải phẫu chi tiết tệp đó)</div>
          <div id="code-graph-wrap">${G.renderCodeGraphSVG(selectedFilePath)}</div>
        </div>

        <div class="ctrl-row" style="justify-content:space-between;margin-top:16px">
          <div class="chip-bar" style="margin:0">
            ${cats.map(([id, lbl]) => `<button type="button" class="chip${fileCat === id ? " active" : ""}" data-fcat="${id}">${esc(lbl)}</button>`).join("")}
          </div>
          <input id="file-search-input" type="search" value="${esc(fileSearch)}" placeholder="Lọc tên file / tên hàm / từ khóa..." style="padding:7px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface);color:var(--ink);font-size:13px;min-width:220px" />
        </div>
        <div class="explorer-layout mt-12">
          <div id="file-list" class="file-list">${renderFileListHTML()}</div>
          <div id="file-detail" class="card code-detail">${renderFileDetailHTML()}</div>
        </div>
      `;
    },

    // 06 — Security 12 Items & Wireshark Compare
    security() {
      const ch = D.chapters.find((c) => c.id === "security");
      const isBefore = tlsCompareMode === "before";
      return `
        ${chHeader(ch, `Đối chứng gói tin thực tế trước/sau ${g("TLSv1.3")} bằng <code>tshark</code>, rà soát <strong>12 mục kiểm tra bảo mật</strong> (Chương 4 Mục 4.5.5), OWASP IoT Top 10 &amp; Luật Bảo vệ DLCN 2025.`)}

        <h2 class="sec-title">So sánh Gói tin Wireshark / tshark (1883 vs 8883)</h2>
        <div class="card">
          <div class="tls-compare-tabs">
            <button type="button" class="chip${isBefore ? " active" : ""}" style="${isBefore ? 'background:var(--err);border-color:var(--err)' : ''}" data-tls-cmp="before">⚠ TRƯỚC TLS — Cổng 1883 (Lộ plaintext)</button>
            <button type="button" class="chip${!isBefore ? " active" : ""}" style="${!isBefore ? 'background:var(--ok);border-color:var(--ok)' : ''}" data-tls-cmp="after">🔒 SAU TLS — Cổng 8883 (TLSv1.3 AES-256-GCM)</button>
          </div>
          <div class="tls-img-frame" id="tls-cmp-img" data-open-file="${isBefore ? "assets/m2_01_wireshark_before_tls.png" : "assets/m2_02_wireshark_after_tls.png"}">
            <img src="${isBefore ? "assets/m2_01_wireshark_before_tls.png" : "assets/m2_02_wireshark_after_tls.png"}" alt="Ảnh bắt gói tin tshark" />
          </div>
          <div class="callout ${isBefore ? "err" : ""}" style="margin-bottom:0">
            ${isBefore
              ? "<strong>Phát hiện trên cổng 1883:</strong> Bắt được rõ <code>v1/devices/me/telemetry</code> và payload JSON <code>{\"v\":1,\"temp\":29.4,\"hum\":64.2,\"light_pct\":35,\"motion\":0}</code> — <strong>2 gói tin lộ chuỗi 'temp'</strong>. Kẻ tấn công cùng Wi-Fi có thể nghe lén/giả mạo!"
              : "<strong>Kết quả sau khi bật MQTTS 8883:</strong> Giao thức <code>TLSv1.3</code> (<code>TLS_AES_256_GCM_SHA384</code>). Lọc <code>frame contains 74:65:6d:70</code> ('temp') trả về <strong>0 gói tin</strong>! Không thể đọc topic, Access Token hay thông số cảm biến."
            }
          </div>
        </div>

        <h2 class="sec-title">Danh mục 12 Mục Bảo mật (11/12 Hoàn thành • 1 Chờ Log 24–72h)</h2>
        ${D.securityChecklist.map((item) => `
          <div class="checklist-item">
            <span class="chk-box ${item.done ? "done" : "pending"}">${item.done ? "✓" : "⏳"}</span>
            <div style="flex:1">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                <strong>#${item.id}. ${esc(item.title)}</strong>
                <span class="badge ${item.done ? "tv2" : "warn"}">${esc(item.owasp)}</span>
                ${item.evidence ? `<button type="button" class="badge tv3" style="cursor:pointer" data-open-file="assets/${esc(item.evidence)}">🖼 Xem minh chứng</button>` : ""}
              </div>
              <div style="font-size:13px;color:var(--ink-secondary);margin-top:3px">${esc(item.detail)}</div>
            </div>
          </div>
        `).join("")}

        <h2 class="sec-title">Bảng Danh mục Tài sản (Asset Inventory — Mục #8)</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Mã</th><th>Thành phần</th><th>Vị trí</th><th>Cổng / Giao thức</th><th>Xác thực &amp; Ghi chú</th></tr></thead>
            <tbody>
              ${D.assetsInventory.map((a) => `
                <tr>
                  <td><code>${esc(a.id)}</code></td>
                  <td><strong>${esc(a.name)}</strong></td>
                  <td>${esc(a.where)}</td>
                  <td><code>${esc(a.ports)}</code></td>
                  <td style="font-size:12.6px">${esc(a.auth)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    },

    // 07 — Dedicated API Deep-Dive
    "api-deep"() {
      const ch = D.chapters.find((c) => c.id === "api-deep");
      const actObj = DD.rbacActions.find((a) => a.id === rbacAction) || DD.rbacActions[0];
      const rRes = actObj.results[rbacActor];
      const pmItem = DD.postmanSuite.find((p) => p.id === selectedPmId) || DD.postmanSuite[0];
      const apiCats = [
        ["all", `Tất cả (${DD.apiCatalog.length})`],
        ["auth", "Auth & RBAC"],
        ["data", "Telemetry & Attr"],
        ["rpc", "RPC & Alarm"],
        ["sys", "Admin / WS / MQTT"]
      ];
      const filteredApis = DD.apiCatalog.filter((x) => apiCat === "all" || x.cat === apiCat);
      return `
        ${chHeader(ch, `Cẩm nang trả lời sâu mọi câu hỏi về ${g("JWT")}, ${g("RBAC")}, <strong>4 loại token</strong>, <strong>18 endpoint REST / WS / MQTTS</strong>, bộ <strong>9/9 Postman</strong> kèm lệnh <code>curl</code> và biểu đồ tuần tự <strong>Two-Way RPC</strong>.`)}

        <h2 class="sec-title">1. Mô phỏng Phân quyền RBAC &amp; Mã HTTP (200 / 401 / 403)</h2>
        <div class="card">
          <div class="rbac-sim-box">
            <div>
              <label style="font-size:12px;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:5px">AI GỌI API? (ACTOR)</label>
              <select id="rbac-actor-sel">
                ${DD.rbacActors.map((ac) => `<option value="${ac.id}"${ac.id === rbacActor ? " selected" : ""}>${esc(ac.label)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label style="font-size:12px;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:5px">HÀNH ĐỘNG (ENDPOINT)</label>
              <select id="rbac-action-sel">
                ${DD.rbacActions.map((ac) => `<option value="${ac.id}"${ac.id === rbacAction ? " selected" : ""}>${esc(ac.label)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div id="rbac-result-wrap">${renderRbacResultHTML(actObj, rRes)}</div>
        </div>

        <h2 class="sec-title">2. Phân biệt 4 Loại Token / Credential trong Hệ thống</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Loại Credential</th><th>Vị trí truyền</th><th>Ai cấp / Dùng</th><th>Phạm vi &amp; Nếu sai</th></tr></thead>
            <tbody>
              ${DD.tokenTypes.map((t) => `
                <tr>
                  <td><strong>${esc(t.name)}</strong><div class="muted" style="font-size:11.5px;margin-top:3px">${esc(t.storage)}</div></td>
                  <td><code style="font-size:11.4px">${esc(t.where)}</code></td>
                  <td style="font-size:12.6px"><strong>Cấp:</strong> <code>${esc(t.issuedBy)}</code><br/><strong>Dùng:</strong> ${esc(t.usedBy)}</td>
                  <td style="font-size:12.6px">${esc(t.scope)}<div style="color:var(--err);margin-top:4px;font-size:12px"><strong>Sai:</strong> ${esc(t.ifInvalid)}</div></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>

        <h2 class="sec-title">3. Biểu đồ Tuần tự Two-Way RPC (106,8 ms • Command → Execute → Report)</h2>
        <div class="diagram-box">${G.renderRpcSequenceSVG()}</div>

        <h2 class="sec-title">4. Biểu đồ Độ trễ 9/9 REST API &amp; Bảo mật RBAC</h2>
        <div class="diagram-box">
          ${G.renderApiChartSVG()}
          <div class="ctrl-row" style="justify-content:space-between;margin-top:10px">
            <span class="muted">Đo thực tế từ <code>test_api_security.py</code> • Khớp 100% Postman Suite</span>
            <button type="button" class="btn-outline" data-open-file="assets/m3_01_api_security_401_403.png">🖼 Mở ảnh minh chứng M3-01</button>
          </div>
        </div>

        <h2 class="sec-title">5. Trình Xem Chi tiết 9 Request Postman Suite (Header, Body, Test &amp; curl)</h2>
        <div class="postman-card">
          <div class="pm-list" id="pm-list">
            ${DD.postmanSuite.map((p) => `
              <button type="button" class="pm-item${p.id === selectedPmId ? " active" : ""}" data-pm="${p.id}">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                  <span><span class="method-badge ${p.method}">${p.method}</span> <strong style="font-family:var(--font-mono);font-size:12px">${p.id}</strong></span>
                  <span class="badge ${p.http === 200 ? "ok" : p.http === 401 ? "err" : "warn"}">${p.http} • ${p.ms}ms</span>
                </div>
                <span style="font-size:12px;color:var(--ink-secondary)">${esc(p.title)}</span>
              </button>
            `).join("")}
          </div>
          <div class="card" id="pm-detail">${renderPostmanDetailHTML(pmItem)}</div>
        </div>

        <h2 class="sec-title">6. Bảng Tra cứu 18 Endpoint (REST • WebSocket • MQTTS)</h2>
        <div class="chip-bar">
          ${apiCats.map(([id, lbl]) => `<button type="button" class="chip${apiCat === id ? " active" : ""}" data-apicat="${id}">${esc(lbl)}</button>`).join("")}
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Giao thức</th><th>Endpoint / Topic</th><th>Xác thực &amp; Bên gọi</th><th>Chức năng &amp; Tham số chính</th></tr></thead>
            <tbody>
              ${filteredApis.map((a) => {
                const mCls = a.method === "GET" ? "GET" : a.method === "POST" ? "POST" : a.method === "WS" ? "WS" : a.method === "MQTTS" ? "MQTTS" : "OTHER";
                return `
                  <tr>
                    <td><span class="method-badge ${mCls}">${esc(a.method)}</span></td>
                    <td><code style="font-size:11.6px;word-break:break-all">${esc(a.path)}</code></td>
                    <td style="font-size:12.2px"><span class="badge tv2">${esc(a.auth)}</span><div class="muted" style="margin-top:3px;font-size:11.4px">Gọi: ${esc(a.caller)}</div></td>
                    <td style="font-size:12.6px"><strong>${esc(a.desc)}</strong><div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted);margin-top:3px">${esc(a.params)}</div><div style="font-size:11.8px;color:var(--tv3-strong);margin-top:3px">💡 ${esc(a.note)}</div></td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>

        <h2 class="sec-title">7. 8 Câu hỏi Xoáy Chuyên sâu về API, JWT &amp; WebSocket</h2>
        ${DD.apiViva.map((qa, i) => `
          <details class="mini-qa"${i < 2 ? " open" : ""}>
            <summary>Q${i + 1}: ${esc(qa.q)}</summary>
            <div class="qa-ans">${esc(qa.a)}</div>
          </details>
        `).join("")}
      `;
    },

    // 08 — 4 Adverse Scenarios & Reliability
    testing() {
      const ch = D.chapters.find((c) => c.id === "testing");
      return `
        ${chHeader(ch, "Tổng hợp định lượng <strong>4 kịch bản kiểm thử bất lợi bắt buộc (KB-1 → KB-4)</strong>, dòng thời gian <strong>Exponential Backoff</strong>, biểu đồ chịu tải <strong>MQTTS 8883</strong> và xác minh độ tin cậy <strong>60s</strong>.")}

        <h2 class="sec-title">4 Kịch bản Kiểm thử Bất lợi Bắt buộc (KB-1 → KB-4)</h2>
        <div class="grid-2">
          <div class="card">
            <div style="display:flex;justify-content:space-between"><span class="badge ok">KB-1 • PASS</span><code>test_adverse_offline_recovery.py</code></div>
            <h3 class="sub-title">Mất mạng &amp; Gửi bù đúng mốc UTC</h3>
            <p class="muted">Ghi đệm 5 gói (26.1°C..26.5°C, cách 3s) với mốc ts lùi 90s quá khứ → nối lại MQTTS 8883 xả cách 200ms/gói → <strong>DB khớp đủ 5/5 đúng ts gốc (0% mất dữ liệu)</strong>.</p>
          </div>
          <div class="card">
            <div style="display:flex;justify-content:space-between"><span class="badge ok">KB-3 • PASS</span><code>test_adverse_malformed.py</code></div>
            <h3 class="sub-title">5/5 Payload lỗi &amp; độc hại bị chặn</h3>
            <p class="muted">Gửi mốc chuẩn 29.1°C rồi bắn 5 mẫu: JSON vỡ, <code>"abc"/null</code>, <code>temp=999.9, hum=-50</code>, <code>motion=9</code>, <code>{}</code>. Broker ngắt JSON vỡ, Rule Chain lọc phần còn lại → DB vẫn giữ <strong>29.1°C / motion=0</strong>.</p>
          </div>
        </div>

        <div class="diagram-box mt-16">${G.renderBackoffSVG()}</div>
        <div class="diagram-box">${G.renderBurstChartSVG()}</div>

        <h2 class="sec-title">Xác minh Độ tin cậy (Phiên 60s) &amp; Kế hoạch Chạy thật 24–72h</h2>
        <div class="grid-2">
          <div class="card" style="border-left:4px solid var(--ok)">
            <span class="badge ok">ĐÃ ĐO THỰC TẾ — PHIÊN 60 GIÂY</span>
            <h3 class="sub-title">Xác minh công cụ &amp; pipeline MQTTS 8883</h3>
            <ul style="margin:6px 0 0;padding-left:18px;font-size:13.5px">
              <li>Tỷ lệ nhận đủ (<code>NFR-04 ≥ 98%</code>): <strong>12 / 12 = 100,00%</strong></li>
              <li>Uptime liên tục max: <strong>60,00s</strong> (<code>max_gap = 5,00s</code>)</li>
              <li>Số lần can thiệp thủ công: <strong>0 lần</strong></li>
            </ul>
            <button type="button" class="btn-outline mt-12" data-open-file="assets/m4_01_reliability_summary.png">🖼 Xem ảnh M4-01</button>
          </div>
          <div class="card-alt" style="border-left:4px solid var(--warn)">
            <span class="badge warn">VIỆC CÒN LẠI (MỤC #12)</span>
            <h3 class="sub-title">Lệnh tổng hợp sau khi chạy ESP32 thật 24–72h</h3>
            <pre><code>python backend/tests/reliability_summary.py \\
  --from-api --duration-hours 24 \\
  --expected-interval 5 --interventions 0</code></pre>
            <p class="muted" style="margin:8px 0 0">Truy vấn trực tiếp PostgreSQL/ThingsBoard REST API (<code>orderBy=ASC, limit=100000</code>) để đối soát độc lập — không phụ thuộc log client.</p>
          </div>
        </div>
      `;
    },

    // 09 — Error Log & Economic Sensitivity Calculator
    "errors-econ"() {
      const ch = D.chapters.find((c) => c.id === "errors-econ");
      const ec = G.renderEconChartSVG(econParams);
      const totalBom = D.bom.reduce((s, r) => s + r.qty * r.price, 0);
      return `
        ${chHeader(ch, "7 sự cố kỹ thuật thực tế TV3 đã tự debug (giúp trả lời cực thuyết phục khi thầy hỏi <em>“Em gặp lỗi gì?”</em>) và <strong>máy tính độ nhạy kinh tế tương tác</strong> 5 năm.")}

        <h2 class="sec-title">Nhật ký 7 Lỗi Thực tế &amp; Bài học Kinh nghiệm</h2>
        <div id="error-acc">
          ${D.errors.map((e, i) => `
            <div class="accordion-item${i === 0 ? " open" : ""}">
              <button type="button" class="accordion-btn" data-acc="${i}">
                <span style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                  <span class="badge ${e.stage.includes("ebf") ? "warn" : "tv3"}">${esc(e.stage)}</span>
                  <span>${esc(e.title)}</span>
                </span>
                <span class="acc-chevron">▾</span>
              </button>
              <div class="accordion-body">
                <p style="margin:0 0 6px"><strong>Hiện tượng:</strong> ${esc(e.symptom)}</p>
                <p style="margin:0 0 6px"><strong>Nguyên nhân gốc:</strong> ${esc(e.cause)}</p>
                <p style="margin:0 0 6px"><strong>Cách khắc phục:</strong> ${esc(e.fix)}</p>
                <div class="badge ok" style="white-space:normal;border-radius:8px;padding:6px 10px">✅ Kết quả: ${esc(e.result)}</div>
              </div>
            </div>
          `).join("")}
        </div>

        <h2 class="sec-title">Máy tính Độ nhạy Kinh tế 5 Năm (Tương tác)</h2>
        <div class="econ-grid">
          <div class="card">
            <div class="chip-bar" style="margin-top:0">
              <button type="button" class="chip" data-econ-preset="base">Base Case</button>
              <button type="button" class="chip" data-econ-preset="cons">Thận trọng</button>
              <button type="button" class="chip" data-econ-preset="multi">Chung server 4 phòng</button>
            </div>
            <div class="slider-field">
              <label><span>Số phòng dùng chung 1 host LAN</span><span id="ev-rooms">${econParams.rooms} phòng</span></label>
              <input id="es-rooms" type="range" min="1" max="5" step="1" value="${econParams.rooms}" />
            </div>
            <div class="slider-field">
              <label><span>Điện tiết kiệm / năm / phòng</span><span id="ev-kwh">${econParams.savedKwh} kWh</span></label>
              <input id="es-kwh" type="range" min="60" max="220" step="1" value="${econParams.savedKwh}" />
            </div>
            <div class="slider-field">
              <label><span>Biến động OpEx</span><span id="ev-opex">${econParams.opexPct >= 0 ? "+" : ""}${econParams.opexPct}%</span></label>
              <input id="es-opex" type="range" min="-20" max="40" step="5" value="${econParams.opexPct}" />
            </div>
            <div class="slider-field">
              <label><span>Đơn giá điện</span><span id="ev-tariff">${econParams.tariff.toLocaleString("vi-VN")} đ/kWh</span></label>
              <input id="es-tariff" type="range" min="2000" max="4500" step="100" value="${econParams.tariff}" />
            </div>
            <div id="econ-kpis" class="sandbox-result">
              ${renderEconKpis(ec)}
            </div>
          </div>

          <div class="diagram-box" style="margin:0">
            <div id="econ-svg-wrap">${ec.svg}</div>
            <p class="muted" style="margin:8px 0 0;font-size:12.4px">CapEx mỗi phòng: <strong>500.000 đ</strong> (BOM 440k + lắp đặt 60k). Host LAN cố định <strong>100.000 đ/năm</strong> chia đều theo số phòng + <strong>85.000 đ/năm</strong> (điện ESP32 40k + bảo trì 45k).</p>
          </div>
        </div>

        <h2 class="sec-title">Bảng Dự toán Vật tư (BOM — 01 Nút SmartRoom Mini)</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Linh kiện</th><th class="num">SL</th><th class="num">Đơn giá (VNĐ)</th><th class="num">Thành tiền (VNĐ)</th></tr></thead>
            <tbody>
              ${D.bom.map((b) => `
                <tr><td>${esc(b.item)}</td><td class="num">${b.qty}</td><td class="num">${b.price.toLocaleString("vi-VN")}</td><td class="num">${(b.qty * b.price).toLocaleString("vi-VN")}</td></tr>
              `).join("")}
              <tr style="font-weight:800;background:var(--tv3-bg)"><td colspan="3">Tổng chi phí phần cứng (BOM) • CapEx kèm lắp đặt = 500.000 đ</td><td class="num">${totalBom.toLocaleString("vi-VN")} đ</td></tr>
            </tbody>
          </table>
        </div>
      `;
    },

    // 10 — Evidence Gallery
    gallery() {
      const ch = D.chapters.find((c) => c.id === "gallery");
      const cats = ["ALL", "M1", "M2", "M3", "M4", "DEMO"];
      return `
        ${chHeader(ch, "Toàn bộ <strong>15 hình ảnh minh chứng thật</strong> đã được đóng gói cục bộ trong thư mục <code>Baove/assets/</code> (mở ngoại tuyến 100%, không chứa bí mật). Nhấp bất kỳ ảnh nào để phóng to và xem các điểm cần chỉ cho thầy!")}
        <div class="chip-bar">
          ${cats.map((c) => `<button type="button" class="chip${galleryCat === c ? " active" : ""}" data-gcat="${c}">${c === "ALL" ? "Tất cả (15)" : c === "DEMO" ? "Mạch thật & Wokwi (4)" : c}</button>`).join("")}
        </div>
        <div id="gallery-grid" class="gallery-grid">${renderGalleryCardsHTML()}</div>
      `;
    },

    // 11 — Viva Studio: Flashcards, Quiz & 2:30 Script Timer
    viva() {
      const ch = D.chapters.find((c) => c.id === "viva");
      const fcCats = ["ALL", ...new Set(D.flashcards.map((f) => f.cat))];
      return `
        ${chHeader(ch, `Phòng tập phản xạ trước giờ bảo vệ: lật <strong>${D.flashcards.length} Flashcards</strong> (có sẵn các câu bẫy API/mã nguồn thầy hay hỏi), làm <strong>Quiz 12 câu</strong> chấm điểm tức thì, và bấm giờ <strong>kịch bản 2 phút 30 giây</strong> của TV3.`)}

        <h2 class="sec-title">1. Thẻ ghi nhớ Vấn đáp (${D.flashcards.length} Flashcards • Space lật, ←/→ đổi thẻ)</h2>
        <div class="chip-bar">
          ${fcCats.map((c) => `<button type="button" class="chip${fcCat === c ? " active" : ""}" data-fccat="${esc(c)}">${c === "ALL" ? `Tất cả (${D.flashcards.length})` : esc(c)}</button>`).join("")}
          <button type="button" class="chip" id="fc-shuffle-btn">🔀 Xáo trộn</button>
        </div>
        <div id="fc-area">${renderFlashcardHTML()}</div>

        <h2 class="sec-title">2. Kịch bản Thuyết trình 2:30 của TV3 (Đồng hồ Đếm ngược)</h2>
        <div class="timer-box">
          <div>
            <div style="font-size:11.5px;text-transform:uppercase;letter-spacing:0.06em;opacity:0.8">Slot của TV3 trong nhóm (Phút 2:30 – 5:00)</div>
            <div id="timer-display" class="timer-display">${formatTimer(timerSec)}</div>
          </div>
          <div class="ctrl-row" style="margin:0">
            <button type="button" class="btn-primary" id="timer-start-btn">${timerInterval ? "⏸ Tạm dừng" : "▶ Bắt đầu 2:30"}</button>
            <button type="button" class="btn-ghost-light" id="timer-reset-btn">↺ Đặt lại</button>
          </div>
        </div>
        <div id="script-slots">${renderScriptSlotsHTML()}</div>

        <h2 class="sec-title">3. Kiểm tra nhanh 12 câu (Trắc nghiệm)</h2>
        <div class="ctrl-row" style="justify-content:space-between">
          <div id="quiz-score-banner" class="badge tv3" style="font-size:12.5px;padding:6px 12px">${getQuizBannerText()}</div>
          <button type="button" class="btn-outline" id="quiz-reset-btn">↺ Làm lại toàn bộ Quiz</button>
        </div>
        <div id="quiz-area" class="mt-12">${renderQuizHTML()}</div>
      `;
    }
  };

  // ------------------------------------------------------------------------
  // Sub-render Helpers
  // ------------------------------------------------------------------------
  function renderArchInspector(info) {
    return `
      <div class="inspector-head">
        <div>
          <span class="badge ${info.badgeClass}">${esc(info.badge)}</span>
          <strong style="margin-left:8px;font-size:15px">${esc(info.title)}</strong>
        </div>
        <code style="font-size:11.5px">${esc(info.proto)}</code>
      </div>
      <div style="font-size:12.6px;color:var(--ink-muted);margin-bottom:6px"><strong>Phụ trách:</strong> ${esc(info.owner)} • <strong>Files:</strong> ${info.files.map((f) => `<code>${esc(f)}</code>`).join(" ")}</div>
      <p style="margin:0 0 8px;color:var(--ink-secondary)">${esc(info.desc)}</p>
      <div style="font-size:12.8px;background:var(--tv3-bg);border:1px solid var(--tv3-border);padding:8px 11px;border-radius:7px;color:var(--tv3-strong)"><strong>🔗 Liên kết với TV3:</strong> ${esc(info.tv3Link)}</div>
    `;
  }

  function renderFlowSteps(flow) {
    return flow.steps.map((s, idx) => `
      <div class="flow-step${idx === activeFlowStep ? " active" : idx < activeFlowStep ? " passed" : ""}" data-fstep="${idx}" style="cursor:pointer">
        <span class="step-num">${idx < activeFlowStep ? "✓" : idx + 1}</span>
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="badge ${s.cls}">${esc(s.who)}</span>
            <strong>${esc(s.title)}</strong>
          </div>
          <div style="font-size:13px;color:var(--ink-secondary);margin-top:3px">${esc(s.desc)}</div>
        </div>
      </div>
    `).join("");
  }

  function renderRcResultHTML(ev) {
    if (ev.brokerRejected) {
      return `
        <div class="alarm-pill critical">⛔ BROKER REJECT (TCP Disconnect)</div>
        <p style="margin:8px 0 4px;font-size:12.5px"><code>${esc(ev.payloadStr)}</code></p>
        <p style="margin:0;font-size:12.6px;color:var(--err)">${esc(ev.rejectReason)}</p>
      `;
    }
    return `
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
        <span class="alarm-pill ${ev.valid ? "safe" : "critical"}">${ev.valid ? "✓ Telemetry HỢP LỆ" : "✕ BỊ LỌC (Log Invalid)"}</span>
      </div>
      <div style="font-size:11.6px;font-family:var(--font-mono);background:var(--surface);padding:6px 8px;border-radius:6px;border:1px solid var(--border);margin-bottom:8px;word-break:break-all">${esc(ev.payloadStr)}</div>
      ${!ev.valid ? `<div style="font-size:12.6px;color:var(--err)"><strong>Lý do chặn:</strong> ${esc(ev.rejectReason)}</div>` : `
        <div style="font-size:12.6px;margin-bottom:6px"><strong>🔥 Overheat:</strong> <span class="alarm-pill ${ev.overheatCls}" style="padding:3px 8px;font-size:11.4px">${esc(ev.overheatStatus)}</span></div>
        <div style="font-size:12.6px"><strong>🚨 Intrusion:</strong> <span class="alarm-pill ${ev.intrusionCls}" style="padding:3px 8px;font-size:11.4px">${esc(ev.intrusionStatus)}</span></div>
      `}
    `;
  }

  function renderRbacResultHTML(actObj, rRes) {
    return `
      <div class="rbac-result-card">
        <div class="http-code-big ${rRes.cls}">${rRes.code}</div>
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px">
            <code style="font-size:11.8px">${esc(actObj.endpoint)}</code>
            <span class="badge tv2">${esc(actObj.ref)}</span>
            <span class="badge ${rRes.cls}">${esc(rRes.ms)}</span>
          </div>
          <div style="font-size:13.4px;color:var(--ink-secondary)">${esc(rRes.why)}</div>
        </div>
      </div>
    `;
  }

  function renderPostmanDetailHTML(p) {
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <div>
          <span class="method-badge ${p.method}">${p.method}</span>
          <strong style="margin-left:6px;font-size:15px">${p.id}: ${esc(p.title)}</strong>
        </div>
        <span class="badge ${p.http === 200 ? "ok" : p.http === 401 ? "err" : "warn"}">HTTP ${p.http} • ${p.ms} ms</span>
      </div>
      <div style="font-size:12.2px;margin-bottom:8px"><strong>URL:</strong> <code style="word-break:break-all">${esc(p.url)}</code></div>
      <div style="font-size:12.2px;margin-bottom:8px"><strong>Headers:</strong><pre style="padding:9px 12px;margin-top:4px"><code>${esc(p.headers)}</code></pre></div>
      <div class="grid-2">
        <div><strong style="font-size:12px">Request Body</strong><pre style="padding:10px 12px;margin-top:4px;font-size:11.8px"><code>${esc(p.body)}</code></pre></div>
        <div><strong style="font-size:12px">Response JSON</strong><pre style="padding:10px 12px;margin-top:4px;font-size:11.8px"><code>${esc(p.resp)}</code></pre></div>
      </div>
      <div style="margin-top:10px"><strong style="font-size:12px">Postman Assertion (<code>pm.test</code>)</strong><pre style="padding:9px 12px;margin-top:4px;font-size:11.8px"><code>${esc(p.test)}</code></pre></div>
      <div class="code-block-wrap" style="margin-top:10px">
        <button type="button" class="copy-btn" data-copy="${esc(p.curl)}">Copy curl</button>
        <pre style="padding:10px 12px;font-size:11.6px"><code>${esc(p.curl)}</code></pre>
      </div>
      <div style="font-size:12.8px;color:var(--tv3-strong);background:var(--tv3-bg);border:1px solid var(--tv3-border);padding:8px 11px;border-radius:7px">💡 ${esc(p.note)}</div>
    `;
  }

  function filteredFiles() {
    const q = fileSearch.trim().toLowerCase();
    return D.files.filter((f) => {
      if (fileCat !== "all" && f.cat !== fileCat) return false;
      if (!q) return true;
      const ana = DD.fileAnatomy[f.path];
      const fnMatch = ana && ana.functions.some((fn) => fn.name.toLowerCase().includes(q) || fn.desc.toLowerCase().includes(q));
      return f.path.toLowerCase().includes(q) || f.role.toLowerCase().includes(q) || f.viva.toLowerCase().includes(q) || fnMatch;
    });
  }
  function renderFileListHTML() {
    const list = filteredFiles();
    if (!list.length) return `<div class="muted" style="padding:14px">Không tìm thấy file khớp từ khóa.</div>`;
    return list.map((f) => {
      const hasDeep = Boolean(DD.fileAnatomy[f.path]);
      return `
        <button type="button" class="file-item${f.path === selectedFilePath ? " active" : ""}" data-fpath="${esc(f.path)}">
          <div class="fi-name">${esc(f.path)}</div>
          <div class="fi-meta">
            <span>${f.lines} dòng • ${(f.bytes / 1024).toFixed(1)} KB ${hasDeep ? "· 🔬 Sâu" : ""}</span>
            <span>${f.protect === "exclusive" ? "🟢" : "🟡"}</span>
          </div>
        </button>
      `;
    }).join("");
  }
  function renderFileDetailHTML() {
    const f = D.files.find((x) => x.path === selectedFilePath) || D.files[0];
    const ana = DD.fileAnatomy[f.path];
    const activeTab = ana ? fileSubTab : "code";
    const diffBanner = (f.path.includes("setup_rule_chain.py") || f.path.includes("smartroom_root_rule.json"))
      ? `<div class="callout warn" style="margin:8px 0 10px;padding:10px 13px;font-size:12.6px"><strong>⚠ Lưu ý 2 phiên bản:</strong> <code>setup_rule_chain.py</code> (bản M2 gán cứng 38/35°C, nối <code>0→9</code> &amp; <code>0→13</code>) vs <code>smartroom_root_rule.json</code> (bản sống sau <code>ebf0a59</code>, nối <code>0→13→9,14</code> &amp; đọc động <code>metadata.ss_temp_alarm</code>).</div>`
      : "";
    return `
      <div class="code-head">
        <div>
          <div class="code-path">${esc(f.path)}</div>
          <div class="muted" style="font-size:12px;margin-top:2px">${f.lines} dòng • ${f.bytes.toLocaleString("vi-VN")} bytes • Chủ sở hữu: <strong>${esc(f.owner)}</strong></div>
        </div>
        <span class="badge ${f.protect === "exclusive" ? "ok" : "warn"}">${f.protect === "exclusive" ? "🟢 Độc quyền TV3" : "🟡 Dùng chung (PR duyệt)"}</span>
      </div>
      <p style="margin:0 0 8px"><strong>Vai trò:</strong> ${esc(f.role)}</p>
      ${diffBanner}
      ${ana ? `
        <div class="io-strip">
          <div class="io-box"><strong>← Đọc / Phụ thuộc từ</strong><div class="io-tags">${ana.inputs.map((x) => `<span class="badge tv2">${esc(x)}</span>`).join("")}</div></div>
          <div class="io-box"><strong>→ Xuất / Cung cấp cho</strong><div class="io-tags">${ana.outputs.map((x) => `<span class="badge ok">${esc(x)}</span>`).join("")}</div></div>
        </div>
        <div class="subtab-bar">
          <button type="button" class="subtab-btn${activeTab === "anatomy" ? " active" : ""}" data-fsub="anatomy">🔬 Giải phẫu hàm (${ana.functions.length})</button>
          <button type="button" class="subtab-btn${activeTab === "code" ? " active" : ""}" data-fsub="code">💻 Mã nguồn chú thích</button>
          <button type="button" class="subtab-btn${activeTab === "qa" ? " active" : ""}" data-fsub="qa">🎯 Hỏi xoáy (${ana.qas.length} Q&amp;A)</button>
        </div>
      ` : ""}
      ${activeTab === "anatomy" && ana ? `
        <div style="font-size:12px;font-weight:700;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em">Luồng thực thi từng bước</div>
        <div class="pipeline-row">
          ${ana.pipeline.map((st, i) => `<span class="pipe-step">${i + 1}. ${esc(st)}</span>${i < ana.pipeline.length - 1 ? '<span class="pipe-arrow">→</span>' : ""}`).join("")}
        </div>
        <div class="table-wrap" style="margin:8px 0">
          <table>
            <thead><tr><th>Hàm / Khối</th><th>Dòng</th><th>Chữ ký / Tham số</th><th>Tác dụng</th></tr></thead>
            <tbody>
              ${ana.functions.map((fn) => `
                <tr>
                  <td><code style="font-size:11.6px">${esc(fn.name)}</code></td>
                  <td style="font-family:var(--font-mono);font-size:11.4px;white-space:nowrap;color:var(--tv3-strong)">${esc(fn.lines)}</td>
                  <td style="font-family:var(--font-mono);font-size:11px;color:var(--ink-muted)">${esc(fn.sig)}</td>
                  <td style="font-size:12.6px">${esc(fn.desc)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <div style="font-size:12.8px;background:var(--tv2-bg);border:1px solid var(--tv2-border);padding:8px 11px;border-radius:8px;margin-top:8px"><strong>🔗 Liên kết thành viên:</strong> ${esc(f.links)}</div>
      ` : activeTab === "qa" && ana ? `
        ${ana.qas.map((qa, i) => `
          <details class="mini-qa" open>
            <summary>Q${i + 1}: ${esc(qa.q)}</summary>
            <div class="qa-ans">${esc(qa.a)}</div>
          </details>
        `).join("")}
      ` : `
        <p style="margin:0 0 8px;font-size:13.4px;color:var(--ink-secondary)"><strong>Vì sao cần:</strong> ${esc(f.why)}</p>
        <div style="font-size:12.8px;background:var(--tv2-bg);border:1px solid var(--tv2-border);padding:8px 11px;border-radius:8px;margin-bottom:10px"><strong>🔗 Liên kết thành viên:</strong> ${esc(f.links)}</div>
        <div class="code-block-wrap">
          <button type="button" class="copy-btn" data-copy="${esc(f.snippet)}">Copy</button>
          <pre><code>${esc(f.snippet)}</code></pre>
        </div>
        <div style="font-size:12.8px;background:var(--tv3-bg);border:1px solid var(--tv3-border);padding:10px 12px;border-radius:8px"><strong>🎯 Gợi ý nhanh:</strong> ${esc(f.viva)}</div>
      `}
    `;
  }

  function renderEconKpis(ec) {
    const pbTxt = Number.isFinite(ec.payback) ? `${ec.payback.toFixed(1)} năm` : "Không hoàn vốn";
    const pbCls = ec.payback <= 5 ? "safe" : ec.payback <= 10 ? "major" : "critical";
    return `
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>OpEx / năm / phòng:</span><strong>${ec.annualOpex.toLocaleString("vi-VN")} đ</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><span>Tiết kiệm điện / năm:</span><strong>${ec.annualSave.toLocaleString("vi-VN")} đ</strong></div>
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><span>Lợi ích ròng / năm:</span><strong style="color:${ec.annualNet >= 0 ? 'var(--ok)' : 'var(--err)'}">${(ec.annualNet >= 0 ? "+" : "") + ec.annualNet.toLocaleString("vi-VN")} đ</strong></div>
      <div class="alarm-pill ${pbCls}" style="width:100%;justify-content:center">Hoàn vốn: ${pbTxt} • Lãi 5 năm: ${(ec.fiveYrNet >= 0 ? "+" : "") + Math.round(ec.fiveYrNet / 1000)}k đ</div>
    `;
  }

  function renderGalleryCardsHTML() {
    const items = D.gallery.map((it, idx) => ({ ...it, idx })).filter((it) => galleryCat === "ALL" || it.cat === galleryCat);
    return items.map((it) => `
      <div class="gallery-card" data-lb="${it.idx}" role="button" tabindex="0">
        <div class="gallery-thumb"><img src="${esc(it.file)}" alt="${esc(it.title)}" loading="lazy" /></div>
        <div class="gallery-info">
          <div style="display:flex;align-items:center;gap:6px"><span class="badge ${it.cls}">${esc(it.badge)}</span></div>
          <h4>${esc(it.title)}</h4>
          <p>${esc(it.desc)}</p>
        </div>
      </div>
    `).join("");
  }

  function filteredFcIndices() {
    return fcOrder.filter((origIdx) => fcCat === "ALL" || D.flashcards[origIdx].cat === fcCat);
  }
  function renderFlashcardHTML() {
    const list = filteredFcIndices();
    if (!list.length) return `<div class="muted">Không có thẻ nào.</div>`;
    if (fcPos >= list.length) fcPos = 0;
    if (fcPos < 0) fcPos = list.length - 1;
    const origIdx = list[fcPos];
    const card = D.flashcards[origIdx];
    const mastered = state.masteredCards.includes(origIdx);
    return `
      <div class="fc-stage">
        <div class="fc-card${fcFlipped ? " flipped" : ""}" id="fc-card" tabindex="0" role="button" aria-label="Nhấp để lật thẻ">
          <div class="fc-face">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <span class="badge ${card.cat === "Câu bẫy" ? "warn" : "tv3"}">${esc(card.cat)}</span>
              <span class="muted" style="font-family:var(--font-mono);font-size:12px">Thẻ ${fcPos + 1} / ${list.length} ${mastered ? "· ✅ Đã thuộc" : ""}</span>
            </div>
            <div class="fc-q">${esc(card.q)}</div>
            <div class="muted" style="font-size:12px">Nhấp vào thẻ (hoặc nhấn phím Space) để xem đáp án chuẩn →</div>
          </div>
          <div class="fc-face fc-back">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge ok">ĐÁP ÁN CHUẨN</span>
              <span class="muted" style="font-size:11.5px">Nhấp để quay lại câu hỏi</span>
            </div>
            <div class="fc-a">${esc(card.a)}</div>
            <div class="fc-tip">💡 ${esc(card.tip)}</div>
          </div>
        </div>
      </div>
      <div class="ctrl-row" style="justify-content:space-between">
        <button type="button" class="btn-outline" id="fc-prev">← Thẻ trước</button>
        <button type="button" class="${mastered ? "btn-outline" : "btn-teal"}" id="fc-master">${mastered ? "✓ Đã thuộc (bỏ đánh dấu)" : "Đánh dấu Đã thuộc"}</button>
        <button type="button" class="btn-outline" id="fc-next">Thẻ tiếp →</button>
      </div>
    `;
  }

  function getQuizBannerText() {
    const ans = Object.keys(state.quizAnswers).length;
    const ok = D.quiz.reduce((s, q, i) => s + (state.quizAnswers[i] === q.ans ? 1 : 0), 0);
    return `Đã trả lời: ${ans}/${D.quiz.length} • Đúng: ${ok}/${D.quiz.length}`;
  }
  function renderQuizHTML() {
    return D.quiz.map((q, qi) => {
      const picked = state.quizAnswers[qi];
      const hasPick = picked !== undefined;
      return `
        <div class="quiz-card">
          <div style="font-weight:700;font-size:14.5px;margin-bottom:6px"><span class="badge tv2" style="margin-right:6px">Câu ${qi + 1}</span>${esc(q.q)}</div>
          ${q.opts.map((opt, oi) => {
            let cls = "quiz-opt";
            if (hasPick) {
              if (oi === q.ans) cls += " correct";
              else if (oi === picked) cls += " wrong";
            }
            return `<button type="button" class="${cls}" data-q="${qi}" data-o="${oi}" ${hasPick ? "disabled" : ""}><strong>${String.fromCharCode(65 + oi)}.</strong><span>${esc(opt)}</span></button>`;
          }).join("")}
          ${hasPick ? `<div class="quiz-exp">${picked === q.ans ? "✅ <strong>Chính xác!</strong> " : "❌ <strong>Chưa đúng.</strong> "}${esc(q.exp)}</div>` : ""}
        </div>
      `;
    }).join("");
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  function renderScriptSlotsHTML() {
    const elapsed = 150 - timerSec;
    return D.scriptSlots.map((sl) => {
      const active = timerInterval && elapsed >= sl.start && elapsed < sl.end;
      return `
        <div class="script-slot${active ? " active" : ""}">
          <div class="script-time">${esc(sl.range)}</div>
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><strong>${esc(sl.title)}</strong><span class="badge tv3">${esc(sl.show)}</span></div>
            <p style="margin:4px 0 0;font-size:13.2px;color:var(--ink-secondary)">“${esc(sl.say)}”</p>
          </div>
        </div>
      `;
    }).join("");
  }

  // ------------------------------------------------------------------------
  // Bind Interactive Handlers after Chapter Render
  // ------------------------------------------------------------------------
  function bindChapterEvents() {
    const view = document.getElementById("chapter-view");

    view.querySelectorAll("[data-jump]").forEach((el) => {
      el.addEventListener("click", () => goChapter(el.getAttribute("data-jump")));
    });

    view.querySelectorAll("[data-scroll-sec]").forEach((el) => {
      el.addEventListener("click", () => {
        const target = document.getElementById(el.getAttribute("data-scroll-sec"));
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });

    const printBtn = document.getElementById("print-sheet-btn");
    if (printBtn) printBtn.addEventListener("click", () => window.print());

    view.querySelectorAll("[data-open-file]").forEach((el) => {
      el.addEventListener("click", () => {
        const f = el.getAttribute("data-open-file");
        const idx = D.gallery.findIndex((it) => it.file === f);
        if (idx >= 0) openLightbox(idx);
      });
    });

    // Glossary tooltips
    view.querySelectorAll(".gterm").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        showGlossary(btn.getAttribute("data-term"), btn);
      });
    });

    // Architecture SVG nodes
    view.querySelectorAll("[data-arch]").forEach((node) => {
      node.addEventListener("click", () => {
        selectedArch = node.getAttribute("data-arch");
        document.getElementById("arch-svg-wrap").innerHTML = G.renderArchSVG(selectedArch);
        document.getElementById("arch-inspector").innerHTML = renderArchInspector(D.archNodes[selectedArch]);
        bindArchRebind();
      });
    });

    // Flow Tracer
    view.querySelectorAll("[data-flow]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopFlowTimer();
        activeFlowIdx = Number(btn.getAttribute("data-flow"));
        activeFlowStep = 0;
        renderChapter();
      });
    });
    const flowPlay = document.getElementById("flow-play-btn");
    if (flowPlay) {
      flowPlay.addEventListener("click", () => {
        if (flowTimer) stopFlowTimer();
        else {
          flowTimer = setInterval(() => {
            const len = D.flows[activeFlowIdx].steps.length;
            activeFlowStep = (activeFlowStep + 1) % len;
            const wrap = document.getElementById("flow-steps-wrap");
            if (wrap) { wrap.innerHTML = renderFlowSteps(D.flows[activeFlowIdx]); bindFlowStepClicks(); }
          }, 2200);
        }
        flowPlay.textContent = flowTimer ? "⏸ Tạm dừng" : "▶ Tự chạy";
      });
      document.getElementById("flow-step-btn").addEventListener("click", () => {
        stopFlowTimer();
        flowPlay.textContent = "▶ Tự chạy";
        activeFlowStep = (activeFlowStep + 1) % D.flows[activeFlowIdx].steps.length;
        document.getElementById("flow-steps-wrap").innerHTML = renderFlowSteps(D.flows[activeFlowIdx]);
        bindFlowStepClicks();
      });
      document.getElementById("flow-reset-btn").addEventListener("click", () => {
        stopFlowTimer();
        flowPlay.textContent = "▶ Tự chạy";
        activeFlowStep = 0;
        document.getElementById("flow-steps-wrap").innerHTML = renderFlowSteps(D.flows[activeFlowIdx]);
        bindFlowStepClicks();
      });
      bindFlowStepClicks();
    }

    // TLS Stepper
    bindTlsNodes();

    // Rule Chain Sandbox
    if (document.getElementById("rc-svg-wrap")) {
      const updateRc = () => {
        const ev = G.evaluateRuleChain(rcInput);
        document.getElementById("val-temp").textContent = rcInput.temp + "°C";
        document.getElementById("val-hum").textContent = rcInput.hum + "%";
        document.getElementById("val-th").textContent = `${rcInput.temp_alarm}°C (clear ≤ ${rcInput.temp_alarm - 3})`;
        document.getElementById("rc-result-box").innerHTML = renderRcResultHTML(ev);
        document.getElementById("rc-svg-wrap").innerHTML = G.renderRuleChainSVG(rcSelectedNode, ev);
        bindRcNodes();
      };
      view.querySelectorAll("[data-rc-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.getAttribute("data-rc-preset");
          if (p === "normal") rcInput = { ...rcInput, rawMode: "normal", temp: 29.4, hum: 64.2, motion: 0, away_mode: false };
          else if (p === "overheat") rcInput = { ...rcInput, rawMode: "normal", temp: 39.5, hum: 50, motion: 0, away_mode: false };
          else if (p === "intrusion") rcInput = { ...rcInput, rawMode: "normal", temp: 28, hum: 60, motion: 1, away_mode: true };
          else if (p === "hysteresis") rcInput = { ...rcInput, rawMode: "normal", temp: Math.max(30, rcInput.temp_alarm - 1.5), hum: 55, motion: 0, away_mode: false };
          else rcInput = { ...rcInput, rawMode: p };
          renderChapter();
        });
      });
      ["sl-temp", "sl-hum", "sl-th"].forEach((id) => {
        document.getElementById(id).addEventListener("input", (e) => {
          rcInput.rawMode = "normal";
          const v = Number(e.target.value);
          if (id === "sl-temp") rcInput.temp = v;
          if (id === "sl-hum") rcInput.hum = v;
          if (id === "sl-th") rcInput.temp_alarm = v;
          updateRc();
        });
      });
      document.getElementById("chk-motion").addEventListener("change", (e) => { rcInput.rawMode = "normal"; rcInput.motion = e.target.checked ? 1 : 0; updateRc(); });
      document.getElementById("chk-away").addEventListener("change", (e) => { rcInput.rawMode = "normal"; rcInput.away_mode = e.target.checked; updateRc(); });
      bindRcNodes();
    }

    // Code Explorer + Dependency Graph + Subtabs
    if (document.getElementById("file-list")) {
      view.querySelectorAll("[data-fcat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          fileCat = btn.getAttribute("data-fcat");
          const lf = filteredFiles();
          if (lf.length && !lf.some((x) => x.path === selectedFilePath)) selectedFilePath = lf[0].path;
          renderChapter();
        });
      });
      document.getElementById("file-search-input").addEventListener("input", (e) => {
        fileSearch = e.target.value;
        document.getElementById("file-list").innerHTML = renderFileListHTML();
        bindFileItems();
      });
      bindFileItems();
      bindFileSubtabs();
      bindCopyBtn();
      bindCodeGraphNodes();
    }

    // API Deep-Dive (RBAC Simulator, Postman Suite, Catalog Filters)
    const rbacActorSel = document.getElementById("rbac-actor-sel");
    if (rbacActorSel) {
      const updateRbac = () => {
        const actObj = DD.rbacActions.find((a) => a.id === rbacAction) || DD.rbacActions[0];
        document.getElementById("rbac-result-wrap").innerHTML = renderRbacResultHTML(actObj, actObj.results[rbacActor]);
      };
      rbacActorSel.addEventListener("change", (e) => { rbacActor = e.target.value; updateRbac(); });
      document.getElementById("rbac-action-sel").addEventListener("change", (e) => { rbacAction = e.target.value; updateRbac(); });
      view.querySelectorAll("[data-pm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedPmId = btn.getAttribute("data-pm");
          view.querySelectorAll("[data-pm]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-pm") === selectedPmId));
          const p = DD.postmanSuite.find((x) => x.id === selectedPmId);
          document.getElementById("pm-detail").innerHTML = renderPostmanDetailHTML(p);
          bindCopyBtn();
        });
      });
      view.querySelectorAll("[data-apicat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          apiCat = btn.getAttribute("data-apicat");
          renderChapter();
        });
      });
      bindCopyBtn();
    }

    // TLS Compare Toggle
    view.querySelectorAll("[data-tls-cmp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tlsCompareMode = btn.getAttribute("data-tls-cmp");
        renderChapter();
      });
    });

    // Error Accordion
    view.querySelectorAll("[data-acc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.closest(".accordion-item").classList.toggle("open");
      });
    });

    // Economic Sensitivity Sliders
    if (document.getElementById("econ-svg-wrap")) {
      const updateEcon = () => {
        document.getElementById("ev-rooms").textContent = econParams.rooms + " phòng";
        document.getElementById("ev-kwh").textContent = econParams.savedKwh + " kWh";
        document.getElementById("ev-opex").textContent = (econParams.opexPct >= 0 ? "+" : "") + econParams.opexPct + "%";
        document.getElementById("ev-tariff").textContent = econParams.tariff.toLocaleString("vi-VN") + " đ/kWh";
        const ec = G.renderEconChartSVG(econParams);
        document.getElementById("econ-svg-wrap").innerHTML = ec.svg;
        document.getElementById("econ-kpis").innerHTML = renderEconKpis(ec);
      };
      ["es-rooms", "es-kwh", "es-opex", "es-tariff"].forEach((id) => {
        document.getElementById(id).addEventListener("input", (e) => {
          const v = Number(e.target.value);
          if (id === "es-rooms") econParams.rooms = v;
          if (id === "es-kwh") econParams.savedKwh = v;
          if (id === "es-opex") econParams.opexPct = v;
          if (id === "es-tariff") econParams.tariff = v;
          updateEcon();
        });
      });
      view.querySelectorAll("[data-econ-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = btn.getAttribute("data-econ-preset");
          if (p === "base") econParams = { rooms: 1, savedKwh: 151, opexPct: 0, tariff: 3000 };
          if (p === "cons") econParams = { rooms: 1, savedKwh: 90, opexPct: 20, tariff: 3000 };
          if (p === "multi") econParams = { rooms: 4, savedKwh: 90, opexPct: 20, tariff: 3000 };
          renderChapter();
        });
      });
    }

    // Gallery
    view.querySelectorAll("[data-gcat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        galleryCat = btn.getAttribute("data-gcat");
        renderChapter();
      });
    });
    view.querySelectorAll("[data-lb]").forEach((el) => {
      el.addEventListener("click", () => openLightbox(Number(el.getAttribute("data-lb"))));
    });

    // Flashcards
    view.querySelectorAll("[data-fccat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fcCat = btn.getAttribute("data-fccat");
        fcPos = 0; fcFlipped = false;
        renderChapter();
      });
    });
    const shuf = document.getElementById("fc-shuffle-btn");
    if (shuf) {
      shuf.addEventListener("click", () => {
        for (let i = fcOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [fcOrder[i], fcOrder[j]] = [fcOrder[j], fcOrder[i]];
        }
        fcPos = 0; fcFlipped = false;
        refreshFc();
      });
      bindFcEvents();
    }

    // Timer
    const tStart = document.getElementById("timer-start-btn");
    if (tStart) {
      tStart.addEventListener("click", () => {
        if (timerInterval) { clearInterval(timerInterval); timerInterval = null; tStart.textContent = "▶ Tiếp tục"; }
        else {
          if (timerSec <= 0) timerSec = 150;
          tStart.textContent = "⏸ Tạm dừng";
          timerInterval = setInterval(() => {
            timerSec = Math.max(0, timerSec - 1);
            const disp = document.getElementById("timer-display");
            const slots = document.getElementById("script-slots");
            if (disp) disp.textContent = formatTimer(timerSec);
            if (slots) slots.innerHTML = renderScriptSlotsHTML();
            if (timerSec === 0) { clearInterval(timerInterval); timerInterval = null; if (tStart) tStart.textContent = "✓ Hết 2:30"; }
          }, 1000);
        }
      });
      document.getElementById("timer-reset-btn").addEventListener("click", () => {
        if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
        timerSec = 150;
        document.getElementById("timer-display").textContent = formatTimer(timerSec);
        document.getElementById("script-slots").innerHTML = renderScriptSlotsHTML();
        tStart.textContent = "▶ Bắt đầu 2:30";
      });
    }

    // Quiz
    view.querySelectorAll("[data-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qi = Number(btn.getAttribute("data-q"));
        const oi = Number(btn.getAttribute("data-o"));
        state.quizAnswers[qi] = oi;
        saveState();
        updateProgressUI();
        document.getElementById("quiz-area").innerHTML = renderQuizHTML();
        document.getElementById("quiz-score-banner").textContent = getQuizBannerText();
        bindChapterEventsQuizOnly();
      });
    });
    const qReset = document.getElementById("quiz-reset-btn");
    if (qReset) qReset.addEventListener("click", () => { state.quizAnswers = {}; saveState(); updateProgressUI(); renderChapter(); });
  }

  function bindChapterEventsQuizOnly() {
    document.querySelectorAll("[data-q]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qi = Number(btn.getAttribute("data-q"));
        const oi = Number(btn.getAttribute("data-o"));
        state.quizAnswers[qi] = oi;
        saveState(); updateProgressUI();
        document.getElementById("quiz-area").innerHTML = renderQuizHTML();
        document.getElementById("quiz-score-banner").textContent = getQuizBannerText();
        bindChapterEventsQuizOnly();
      });
    });
  }
  function bindArchRebind() {
    document.querySelectorAll("[data-arch]").forEach((node) => {
      node.addEventListener("click", () => {
        selectedArch = node.getAttribute("data-arch");
        document.getElementById("arch-svg-wrap").innerHTML = G.renderArchSVG(selectedArch);
        document.getElementById("arch-inspector").innerHTML = renderArchInspector(D.archNodes[selectedArch]);
        bindArchRebind();
      });
    });
  }
  function bindFlowStepClicks() {
    document.querySelectorAll("[data-fstep]").forEach((el) => {
      el.addEventListener("click", () => {
        activeFlowStep = Number(el.getAttribute("data-fstep"));
        document.getElementById("flow-steps-wrap").innerHTML = renderFlowSteps(D.flows[activeFlowIdx]);
        bindFlowStepClicks();
      });
    });
  }
  function bindTlsNodes() {
    document.querySelectorAll("[data-tls-step]").forEach((el) => {
      el.addEventListener("click", () => {
        tlsStep = Number(el.getAttribute("data-tls-step"));
        renderChapter();
      });
    });
  }
  function bindRcNodes() {
    document.querySelectorAll("[data-rc-node]").forEach((el) => {
      el.addEventListener("click", () => {
        rcSelectedNode = Number(el.getAttribute("data-rc-node"));
        const n = D.ruleChain.nodes.find((x) => x.id === rcSelectedNode);
        const ev = G.evaluateRuleChain(rcInput);
        document.getElementById("rc-svg-wrap").innerHTML = G.renderRuleChainSVG(rcSelectedNode, ev);
        document.getElementById("rc-node-inspector").innerHTML = `<div class="inspector-head"><strong>Node #${n.id}: ${esc(n.name)}</strong><span class="badge tv2">${esc(n.type)}</span></div><p style="margin:0;font-size:13px;color:var(--ink-secondary)">${esc(n.desc)}</p>`;
        bindRcNodes();
      });
    });
  }
  function bindFileItems() {
    document.querySelectorAll("[data-fpath]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedFilePath = btn.getAttribute("data-fpath");
        refreshExplorerDetail();
      });
    });
  }
  function bindFileSubtabs() {
    document.querySelectorAll("[data-fsub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        fileSubTab = btn.getAttribute("data-fsub");
        document.getElementById("file-detail").innerHTML = renderFileDetailHTML();
        bindFileSubtabs();
        bindCopyBtn();
      });
    });
  }
  function bindCodeGraphNodes() {
    document.querySelectorAll("[data-cg-path]").forEach((el) => {
      el.addEventListener("click", () => {
        const p = el.getAttribute("data-cg-path");
        if (D.files.some((f) => f.path === p)) {
          selectedFilePath = p;
          fileCat = "all";
          refreshExplorerDetail();
          const detail = document.getElementById("file-detail");
          if (detail) detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });
  }
  function refreshExplorerDetail() {
    document.querySelectorAll("[data-fpath]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-fpath") === selectedFilePath));
    const cgWrap = document.getElementById("code-graph-wrap");
    if (cgWrap) { cgWrap.innerHTML = G.renderCodeGraphSVG(selectedFilePath); bindCodeGraphNodes(); }
    document.getElementById("file-detail").innerHTML = renderFileDetailHTML();
    bindFileSubtabs();
    bindCopyBtn();
  }
  function bindCopyBtn() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const txt = btn.getAttribute("data-copy");
        if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
        btn.textContent = "Đã copy!";
        setTimeout(() => (btn.textContent = "Copy"), 1300);
      });
    });
  }
  function refreshFc() {
    const area = document.getElementById("fc-area");
    if (!area) return;
    area.innerHTML = renderFlashcardHTML();
    bindFcEvents();
  }
  function bindFcEvents() {
    const card = document.getElementById("fc-card");
    if (!card) return;
    card.addEventListener("click", () => { fcFlipped = !fcFlipped; card.classList.toggle("flipped", fcFlipped); });
    document.getElementById("fc-prev").addEventListener("click", () => { fcPos--; fcFlipped = false; refreshFc(); });
    document.getElementById("fc-next").addEventListener("click", () => { fcPos++; fcFlipped = false; refreshFc(); });
    document.getElementById("fc-master").addEventListener("click", () => {
      const list = filteredFcIndices();
      const origIdx = list[fcPos];
      const has = state.masteredCards.includes(origIdx);
      state.masteredCards = has ? state.masteredCards.filter((i) => i !== origIdx) : [...state.masteredCards, origIdx];
      saveState(); updateProgressUI(); refreshFc();
    });
  }

  function stopFlowTimer() {
    if (flowTimer) { clearInterval(flowTimer); flowTimer = null; }
  }

  // ------------------------------------------------------------------------
  // Chapter Router
  // ------------------------------------------------------------------------
  function goChapter(id) {
    if (!D.chapters.some((c) => c.id === id)) return;
    stopFlowTimer();
    state.chapter = id;
    saveState();
    renderChapter();
    renderSidebar();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderChapter() {
    const idx = D.chapters.findIndex((c) => c.id === state.chapter);
    const ch = D.chapters[idx] || D.chapters[0];

    document.getElementById("crumb-part").textContent = ch.part;
    document.getElementById("crumb-title").textContent = ch.title;
    document.getElementById("crumb-time").textContent = `⏱ ~${ch.time}`;

    document.getElementById("chapter-view").innerHTML = renderers[ch.id]();

    // Footer buttons
    const prevBtn = document.getElementById("prev-chapter-btn");
    const nextBtn = document.getElementById("next-chapter-btn");
    prevBtn.disabled = idx <= 0;
    nextBtn.disabled = idx >= D.chapters.length - 1;
    document.getElementById("prev-chapter-label").textContent = idx > 0 ? D.chapters[idx - 1].title : "—";
    document.getElementById("next-chapter-label").textContent = idx < D.chapters.length - 1 ? D.chapters[idx + 1].title : "—";

    const isDone = state.readChapters.includes(ch.id);
    const markBtn = document.getElementById("mark-read-btn");
    markBtn.classList.toggle("done", isDone);
    document.getElementById("mark-read-icon").textContent = isDone ? "✓" : "○";
    document.getElementById("mark-read-text").textContent = isDone ? "Đã nắm vững chương này" : "Đánh dấu đã nắm vững";

    bindChapterEvents();
    updateProgressUI();
  }

  // ------------------------------------------------------------------------
  // Global Search (Ctrl+K)
  // ------------------------------------------------------------------------
  function buildSearchIndex() {
    const idx = [];
    D.chapters.forEach((ch) => idx.push({ type: "Chương", badge: "tv3", title: `${ch.num}. ${ch.title}`, snippet: ch.part, action: () => goChapter(ch.id) }));
    D.files.forEach((f) => idx.push({ type: "File", badge: "tv2", title: f.path, snippet: f.role, action: () => { fileCat = "all"; selectedFilePath = f.path; goChapter("explorer"); } }));
    DD.apiCatalog.forEach((a) => idx.push({ type: "API", badge: "tv4", title: `${a.method} ${a.path}`, snippet: `${a.desc} — ${a.params}`, action: () => { apiCat = "all"; goChapter("api-deep"); } }));
    DD.postmanSuite.forEach((p) => idx.push({ type: "Postman", badge: "ok", title: `${p.id}: ${p.title}`, snippet: `HTTP ${p.http} (${p.ms} ms) — ${p.note}`, action: () => { selectedPmId = p.id; goChapter("api-deep"); } }));
    Object.entries(DD.fileAnatomy).forEach(([fpath, ana]) => {
      ana.functions.forEach((fn) => idx.push({ type: "Hàm", badge: "tv3", title: `${fn.name} (${fpath.split("/").pop()} ${fn.lines})`, snippet: fn.desc, action: () => { fileCat = "all"; selectedFilePath = fpath; fileSubTab = "anatomy"; goChapter("explorer"); } }));
    });
    D.errors.forEach((e) => idx.push({ type: "Lỗi", badge: "warn", title: `[${e.stage}] ${e.title}`, snippet: e.fix, action: () => goChapter("errors-econ") }));
    D.flashcards.forEach((fc, i) => idx.push({ type: "Q&A", badge: "ok", title: fc.q, snippet: fc.a, action: () => { fcCat = "ALL"; fcOrder = D.flashcards.map((_, k) => k); fcPos = i; fcFlipped = true; goChapter("viva"); } }));
    Object.entries(D.glossary).forEach(([term, gObj]) => idx.push({ type: "Thuật ngữ", badge: "tv4", title: term, snippet: gObj.def, action: () => goChapter("overview") }));
    return idx;
  }
  const SEARCH_INDEX = buildSearchIndex();
  let currentSearchActions = [];

  function openSearch() {
    document.getElementById("search-modal").hidden = false;
    const inp = document.getElementById("search-input");
    inp.value = "";
    renderSearchResults("");
    setTimeout(() => inp.focus(), 40);
  }
  function closeSearch() { document.getElementById("search-modal").hidden = true; }
  function renderSearchResults(qRaw) {
    const q = qRaw.trim().toLowerCase();
    const hits = SEARCH_INDEX.filter((it) => !q || it.title.toLowerCase().includes(q) || it.snippet.toLowerCase().includes(q)).slice(0, 20);
    currentSearchActions = hits.map((h) => h.action);
    const box = document.getElementById("search-results");
    if (!hits.length) { box.innerHTML = `<div class="muted" style="padding:18px;text-align:center">Không tìm thấy kết quả cho "${esc(qRaw)}".</div>`; return; }
    box.innerHTML = hits.map((h, i) => `
      <button type="button" class="sr-item" data-sr="${i}">
        <div class="sr-title"><span class="badge ${h.badge}">${esc(h.type)}</span><span>${esc(h.title)}</span></div>
        <div class="sr-snippet">${esc(h.snippet.slice(0, 120))}${h.snippet.length > 120 ? "…" : ""}</div>
      </button>
    `).join("");
    box.querySelectorAll("[data-sr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fn = currentSearchActions[Number(btn.getAttribute("data-sr"))];
        closeSearch();
        if (fn) fn();
      });
    });
  }

  // ------------------------------------------------------------------------
  // Lightbox Modal
  // ------------------------------------------------------------------------
  function openLightbox(idx) {
    lightboxIdx = (idx + D.gallery.length) % D.gallery.length;
    const it = D.gallery[lightboxIdx];
    const b = document.getElementById("lightbox-badge");
    b.className = "badge " + it.cls;
    b.textContent = it.badge;
    document.getElementById("lightbox-title").textContent = it.title;
    document.getElementById("lightbox-img").src = it.file;
    document.getElementById("lightbox-img").alt = it.title;
    document.getElementById("lightbox-caption").textContent = it.desc;
    document.getElementById("lightbox-points").innerHTML = it.points.map((p) => `<span class="badge tv3">✓ ${esc(p)}</span>`).join("");
    document.getElementById("lightbox-counter").textContent = `${lightboxIdx + 1} / ${D.gallery.length}`;
    document.getElementById("lightbox-modal").hidden = false;
  }
  function closeLightbox() { document.getElementById("lightbox-modal").hidden = true; }

  // ------------------------------------------------------------------------
  // Glossary Popover
  // ------------------------------------------------------------------------
  function showGlossary(term, anchor) {
    const info = D.glossary[term];
    if (!info) return;
    const pop = document.getElementById("glossary-popover");
    document.getElementById("gp-term").textContent = term;
    document.getElementById("gp-def").textContent = info.def;
    document.getElementById("gp-context").textContent = "Trong SmartRoom: " + info.ctx;
    pop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const top = Math.min(window.innerHeight - 190, r.bottom + 8);
    const left = Math.max(12, Math.min(window.innerWidth - 344, r.left));
    pop.style.top = top + "px";
    pop.style.left = left + "px";
  }
  function hideGlossary() { document.getElementById("glossary-popover").hidden = true; }

  // ------------------------------------------------------------------------
  // Boot & Global Events
  // ------------------------------------------------------------------------
  function init() {
    applyTheme();
    applyCram();
    renderSidebar();
    renderChapter();

    document.getElementById("theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      saveState(); applyTheme();
    });
    document.getElementById("quick-sheet-btn").addEventListener("click", () => goChapter("cheatsheet"));
    document.getElementById("cram-toggle").addEventListener("click", () => {
      state.cramMode = !state.cramMode;
      saveState(); applyCram();
    });
    document.getElementById("menu-toggle").addEventListener("click", openSidebarMobile);
    document.getElementById("sidebar-close").addEventListener("click", closeSidebarMobile);
    document.getElementById("sidebar-backdrop").addEventListener("click", closeSidebarMobile);

    document.getElementById("search-toggle").addEventListener("click", openSearch);
    document.getElementById("sidebar-search-btn").addEventListener("click", openSearch);
    document.getElementById("search-close").addEventListener("click", closeSearch);
    document.getElementById("search-input").addEventListener("input", (e) => renderSearchResults(e.target.value));
    document.getElementById("search-modal").addEventListener("click", (e) => { if (e.target.id === "search-modal") closeSearch(); });

    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.getElementById("lightbox-prev").addEventListener("click", () => openLightbox(lightboxIdx - 1));
    document.getElementById("lightbox-next").addEventListener("click", () => openLightbox(lightboxIdx + 1));
    document.getElementById("lightbox-modal").addEventListener("click", (e) => { if (e.target.id === "lightbox-modal") closeLightbox(); });

    document.getElementById("gp-close").addEventListener("click", hideGlossary);
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".glossary-popover") && !e.target.closest(".gterm")) hideGlossary();
    });

    document.getElementById("prev-chapter-btn").addEventListener("click", () => {
      const i = D.chapters.findIndex((c) => c.id === state.chapter);
      if (i > 0) goChapter(D.chapters[i - 1].id);
    });
    document.getElementById("next-chapter-btn").addEventListener("click", () => {
      const i = D.chapters.findIndex((c) => c.id === state.chapter);
      if (i < D.chapters.length - 1) goChapter(D.chapters[i + 1].id);
    });
    document.getElementById("mark-read-btn").addEventListener("click", () => {
      const id = state.chapter;
      const has = state.readChapters.includes(id);
      state.readChapters = has ? state.readChapters.filter((x) => x !== id) : [...state.readChapters, id];
      saveState(); renderSidebar(); renderChapter();
    });
    document.getElementById("reset-progress-btn").addEventListener("click", () => {
      if (!confirm("Đặt lại toàn bộ tiến độ đọc, thẻ đã thuộc và kết quả Quiz?")) return;
      state = { ...defaultState, theme: state.theme };
      saveState(); renderSidebar(); renderChapter();
    });

    // Scroll reading hairline
    window.addEventListener("scroll", () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
      document.getElementById("scroll-progress").style.width = pct + "%";
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape") { closeSearch(); closeLightbox(); hideGlossary(); return; }
      if (!document.getElementById("lightbox-modal").hidden) {
        if (e.key === "ArrowLeft") openLightbox(lightboxIdx - 1);
        if (e.key === "ArrowRight") openLightbox(lightboxIdx + 1);
        return;
      }
      if (state.chapter === "viva" && !e.target.closest("input, textarea")) {
        if (e.key === " ") {
          const card = document.getElementById("fc-card");
          if (card) { e.preventDefault(); fcFlipped = !fcFlipped; card.classList.toggle("flipped", fcFlipped); }
        }
        if (e.key === "ArrowLeft") { fcPos--; fcFlipped = false; refreshFc(); }
        if (e.key === "ArrowRight") { fcPos++; fcFlipped = false; refreshFc(); }
      }
    });
  }

  init();
})();
