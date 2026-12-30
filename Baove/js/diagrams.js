// ==========================================================================
// SmartRoom Mini — Interactive SVG Diagrams, Charts & Simulators (100% offline)
// ==========================================================================

window.DIAGRAMS = (function () {
  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  // ------------------------------------------------------------------------
  // 1. Clickable 4-Layer Architecture SVG
  // ------------------------------------------------------------------------
  function renderArchSVG(selectedId) {
    const colors = {
      tv1: { fill: "var(--tv1-bg)", stroke: "var(--tv1)", text: "var(--tv1-strong)" },
      tv2: { fill: "var(--tv2-bg)", stroke: "var(--tv2)", text: "var(--tv2-strong)" },
      tv3: { fill: "var(--tv3-bg)", stroke: "var(--tv3)", text: "var(--tv3-strong)" },
      tv4: { fill: "var(--tv4-bg)", stroke: "var(--tv4)", text: "var(--tv4-strong)" }
    };
    const nodes = [
      { id: "sens", x: 34, y: 48, w: 196, h: 68, role: "tv1", tag: "TV1", title: "Cảm biến & 2 Nút bấm", sub: "DHT22 • PIR • LDR(ADC1)" },
      { id: "esp", x: 256, y: 48, w: 236, h: 68, role: "tv2", tag: "TV1 ↔ TV2", title: "ESP32 DevKit V1 (Dual-Core)", sub: "hw_edge ↔ state.h ↔ net_mqtt" },
      { id: "act", x: 518, y: 48, w: 198, h: 68, role: "tv1", tag: "TV1", title: "Chấp hành 5V DC & LCD", sub: "Relay Đèn/Quạt • Còi • I2C" },

      { id: "wifi", x: 165, y: 176, w: 420, h: 50, role: "tv2", tag: "LỚP 2", title: "Wi-Fi 2.4GHz / Hotspot 4G dự phòng", sub: "MQTTS (TLSv1.3 • cổng 8883 • QoS 1 • NTP UTC)" },

      { id: "broker", x: 34, y: 278, w: 164, h: 68, role: "tv3", tag: "TV3", title: "MQTTS Broker", sub: "8883 • CA X.509 • PKCS#8" },
      { id: "rule", x: 214, y: 278, w: 164, h: 68, role: "tv3", tag: "TV3", title: "Rule Engine", sub: "18 node • Lọc • Alarm động" },
      { id: "db", x: 394, y: 278, w: 152, h: 68, role: "tv3", tag: "TV3", title: "PostgreSQL", sub: "TTL 30 ngày • tb-data" },
      { id: "api", x: 562, y: 278, w: 154, h: 68, role: "tv3", tag: "TV3", title: "REST & WS API", sub: "JWT • RBAC 401/403" },

      { id: "web", x: 64, y: 414, w: 290, h: 62, role: "tv4", tag: "TV4", title: "Web Dashboard (React + shadcn)", sub: "Biểu đồ UTC+7 • RPC 2 chiều • Ngưỡng" },
      { id: "qa", x: 396, y: 414, w: 290, h: 62, role: "tv3", tag: "TV3", title: "Postman Suite & QA Scripts", sub: "9/9 API • 4 KB bất lợi • tshark TLS" }
    ];

    const band = (y, h, label, tint) => `
      <rect x="14" y="${y}" width="722" height="${h}" rx="12" fill="${tint}" stroke="var(--border)" stroke-width="1"/>
      <text x="26" y="${y + 19}" font-size="10.2" font-weight="700" letter-spacing="0.06em" fill="var(--ink-muted)">${esc(label)}</text>
    `;

    const drawNodes = nodes.map((n) => {
      const c = colors[n.role];
      const sel = selectedId === n.id ? " selected" : "";
      const isWifi = n.id === "wifi";
      return `
        <g class="arch-node${sel}" data-arch="${n.id}" tabindex="0" role="button" aria-label="${esc(n.title)}">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="${c.fill}" stroke="${c.stroke}" stroke-width="${selectedId === n.id ? 3 : 1.6}"/>
          ${isWifi ? `
            <text x="${n.x + n.w / 2}" y="${n.y + 21}" text-anchor="middle" font-size="12.6" font-weight="700" fill="var(--ink)">${esc(n.title)}</text>
            <text x="${n.x + n.w / 2}" y="${n.y + 39}" text-anchor="middle" font-size="10.5" fill="var(--ink-secondary)">${esc(n.sub)}</text>
          ` : `
            <text x="${n.x + 12}" y="${n.y + 18}" font-size="9.6" font-weight="800" fill="${c.stroke}">${esc(n.tag)}</text>
            <text x="${n.x + 12}" y="${n.y + 36}" font-size="12.4" font-weight="700" fill="var(--ink)">${esc(n.title)}</text>
            <text x="${n.x + 12}" y="${n.y + 52}" font-size="10.4" fill="var(--ink-secondary)">${esc(n.sub)}</text>
          `}
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 750 510" role="img" aria-label="Sơ đồ kiến trúc 4 lớp SmartRoom Mini">
        <defs>
          <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--tv3)"/>
          </marker>
          <marker id="arr-ind" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--tv2)"/>
          </marker>
        </defs>

        ${band(16, 114, "LỚP 1 — CẢM NHẬN & THIẾT BỊ BIÊN (TV1 + TV2)", "var(--surface-alt)")}
        ${band(146, 92, "LỚP 2 — MẠNG & TRUYỀN TẢI MÃ HÓA", "var(--surface-alt)")}
        ${band(250, 108, "LỚP 3 — HẠ TẦNG THINGSBOARD CE / DOCKER (ĐỘC QUYỀN TV3)", "var(--tv3-bg)")}
        ${band(386, 102, "LỚP 4 — ỨNG DỤNG (TV4) & QA (TV3)", "var(--surface-alt)")}

        <!-- Layer 1 arrows -->
        <line x1="230" y1="82" x2="254" y2="82" stroke="var(--tv1)" stroke-width="2" marker-end="url(#arr-ind)"/>
        <line x1="492" y1="82" x2="516" y2="82" stroke="var(--tv1)" stroke-width="2" marker-end="url(#arr-ind)"/>
        <line x1="374" y1="118" x2="374" y2="174" stroke="var(--tv2)" stroke-width="2.2" marker-start="url(#arr-ind)" marker-end="url(#arr-ind)"/>
        <!-- Layer 2 -> Layer 3 Broker -->
        <path d="M 165 201 L 116 201 L 116 276" fill="none" stroke="var(--tv3)" stroke-width="2.2" marker-start="url(#arr-teal)" marker-end="url(#arr-teal)"/>

        <!-- Layer 3 internal pipeline -->
        <line x1="198" y1="312" x2="212" y2="312" stroke="var(--tv3)" stroke-width="2" marker-end="url(#arr-teal)"/>
        <line x1="378" y1="312" x2="392" y2="312" stroke="var(--tv3)" stroke-width="2" marker-end="url(#arr-teal)"/>
        <line x1="546" y1="312" x2="560" y2="312" stroke="var(--tv3)" stroke-width="2" marker-end="url(#arr-teal)"/>

        <!-- Layer 3 -> Layer 4 routed cleanly in the gap (y=371), dropping RIGHT of the 'LỚP 4' label -->
        <path d="M 639 346 L 639 371 L 328 371 L 328 412" fill="none" stroke="var(--tv4)" stroke-width="2.2" marker-end="url(#arr-teal)"/>
        <path d="M 639 371 L 542 371 L 542 412" fill="none" stroke="var(--tv3)" stroke-width="2.2" marker-end="url(#arr-teal)"/>

        ${drawNodes}
        <text x="375" y="502" text-anchor="middle" font-size="10.2" fill="var(--ink-muted)">Nhấp vào bất kỳ ô nào để xem file sở hữu, giao thức và mối liên kết với TV3</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 2. X.509 v3 / PKCS#8 Certificate Chain & TLS 1.3 Stepper SVG
  // ------------------------------------------------------------------------
  function renderTlsHandshakeSVG(activeStep) {
    const steps = [
      { idx: 0, title: "1. Root CA (X.509 v3)", sub: "ca.crt (CA:TRUE) • ca.key (giữ kín)", note: "Tạo 1 lần bởi gen_certs.ps1" },
      { idx: 1, title: "2. Server Cert (SAN)", sub: "server.crt + PKCS#8 server.key", note: "Ký bởi CA • IP LAN trong SAN" },
      { idx: 2, title: "3. Phân phối an toàn", sub: "Docker ← server.* | TV2 ← ca.crt", note: "TUYỆT ĐỐI không gửi *.key" },
      { idx: 3, title: "4. Bắt tay TLSv1.3", sub: "ESP32/Py kiểm tra CA + SAN + NTP", note: "AES-256-GCM • 0 plaintext!" }
    ];
    return `
      <svg viewBox="0 0 760 156" role="img" aria-label="Chuỗi tin cậy X.509 và bắt tay TLSv1.3">
        ${steps.map((s, i) => {
          const x = 14 + i * 188;
          const on = i === activeStep;
          const done = i < activeStep;
          const fill = on ? "var(--tv3-bg)" : done ? "var(--ok-bg)" : "var(--surface-alt)";
          const stroke = on ? "var(--tv3)" : done ? "var(--ok)" : "var(--border-strong)";
          return `
            <g class="arch-node" data-tls-step="${i}" style="cursor:pointer">
              <rect x="${x}" y="18" width="168" height="106" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${on ? 2.8 : 1.5}"/>
              <text x="${x + 12}" y="42" font-size="11.6" font-weight="800" fill="${on ? 'var(--tv3-strong)' : done ? 'var(--ok)' : 'var(--ink)'}">${esc(s.title)}</text>
              <text x="${x + 12}" y="66" font-size="10.2" font-family="var(--font-mono)" fill="var(--ink-secondary)">${esc(s.sub)}</text>
              <rect x="${x + 12}" y="82" width="144" height="26" rx="6" fill="var(--surface)" stroke="var(--border)"/>
              <text x="${x + 84}" y="99" text-anchor="middle" font-size="9.8" font-weight="600" fill="var(--ink-muted)">${esc(s.note)}</text>
            </g>
            ${i < 3 ? `<line x1="${x + 168}" y1="71" x2="${x + 186}" y2="71" stroke="var(--tv3)" stroke-width="2.2"/><polygon points="${x + 181},66 ${x + 189},71 ${x + 181},76" fill="var(--tv3)"/>` : ""}
          `;
        }).join("")}
        <text x="380" y="144" text-anchor="middle" font-size="10.2" fill="var(--ink-muted)">Nhấp vào từng bước để xem chi tiết lệnh OpenSSL &amp; cấu hình liên quan</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 3. Exact 18-Node Interactive Rule Chain SVG + Live Sandbox Evaluator
  // ------------------------------------------------------------------------
  function evaluateRuleChain(inp) {
    const { rawMode, temp, hum, light_pct, motion, away_mode, temp_alarm } = inp;
    const activeNodes = [6, 2, 7];
    const activeEdges = ["6->2", "2->7"];
    let valid = true;
    let rejectReason = "";
    let overheatStatus = "Không đổi";
    let overheatCls = "safe";
    let intrusionStatus = "Không đổi";
    let intrusionCls = "safe";
    let payload = {};

    if (rawMode === "bad_syntax") {
      return {
        brokerRejected: true,
        payloadStr: "{temp: 25, invalid_json",
        activeNodes: [],
        activeEdges: [],
        valid: false,
        rejectReason: "ThingsBoard MQTT Broker ngắt kết nối TCP ngay vì JSON vỡ cú pháp (tầng bảo vệ trước Rule Chain)!",
        overheatStatus: "Không kích hoạt",
        overheatCls: "safe",
        intrusionStatus: "Không kích hoạt",
        intrusionCls: "safe"
      };
    }

    if (rawMode === "empty") payload = {};
    else if (rawMode === "string_temp") payload = { v: 1, temp: "abc", hum: null };
    else if (rawMode === "extreme") payload = { v: 1, temp: 999.9, hum: -50, light_pct: 35, motion: 0 };
    else if (rawMode === "bad_motion") payload = { v: 1, motion: 9 };
    else payload = { v: 1, temp, hum, light_pct, motion };

    // Exact JS logic from smartroom_root_rule.json Node 7
    const allNull = payload.temp == null && payload.hum == null && payload.light_pct == null && payload.motion == null;
    if (allNull) { valid = false; rejectReason = "Tất cả 4 trường cảm biến đều null/trống."; }
    else if (payload.temp != null && (typeof payload.temp !== "number" || isNaN(payload.temp) || payload.temp < -20 || payload.temp > 100)) {
      valid = false; rejectReason = `temp = ${payload.temp} sai kiểu số hoặc ngoài miền [-20, 100]°C.`;
    } else if (payload.hum != null && (typeof payload.hum !== "number" || isNaN(payload.hum) || payload.hum < 0 || payload.hum > 100)) {
      valid = false; rejectReason = `hum = ${payload.hum} ngoài miền [0, 100]%.`;
    } else if (payload.light_pct != null && (typeof payload.light_pct !== "number" || isNaN(payload.light_pct) || payload.light_pct < 0 || payload.light_pct > 100)) {
      valid = false; rejectReason = `light_pct = ${payload.light_pct} ngoài miền [0, 100]%.`;
    } else if (payload.motion != null && (typeof payload.motion !== "number" || (payload.motion !== 0 && payload.motion !== 1))) {
      valid = false; rejectReason = `motion = ${payload.motion} không thuộc tập nhị phân {0, 1}.`;
    }

    if (!valid) {
      activeNodes.push(8);
      activeEdges.push("7->8");
      return {
        brokerRejected: false,
        payloadStr: JSON.stringify(payload),
        activeNodes,
        activeEdges,
        valid: false,
        rejectReason,
        overheatStatus: "Bị chặn trước DB",
        overheatCls: "safe",
        intrusionStatus: "Bị chặn trước DB",
        intrusionCls: "safe"
      };
    }

    // Valid -> Save Timeseries (0) -> Fetch metadata (13) -> Both branches
    activeNodes.push(0, 13, 9, 14);
    activeEdges.push("7->0", "0->13", "13->9", "13->14");

    const th = isFinite(Number(temp_alarm)) ? Number(temp_alarm) : 38;
    const clearTh = th - 3;

    if (typeof payload.temp === "number" && payload.temp > th) {
      activeNodes.push(10);
      activeEdges.push("9->10");
      overheatStatus = `CREATE MAJOR (${payload.temp}°C > ${th}°C)`;
      overheatCls = "major";
    } else {
      activeNodes.push(11);
      activeEdges.push("9->11");
      if (typeof payload.temp === "number" && payload.temp <= clearTh) {
        activeNodes.push(12);
        activeEdges.push("11->12");
        overheatStatus = `CLEAR Overheat (${payload.temp}°C ≤ ${clearTh}°C)`;
        overheatCls = "safe";
      } else {
        overheatStatus = `Vùng trễ Hysteresis (${clearTh}°C < ${payload.temp}°C ≤ ${th}°C) — giữ nguyên`;
        overheatCls = "safe";
      }
    }

    if (away_mode === true && payload.motion === 1) {
      activeNodes.push(15);
      activeEdges.push("14->15");
      intrusionStatus = "CREATE CRITICAL (away=true & motion=1)";
      intrusionCls = "critical";
    } else {
      activeNodes.push(16);
      activeEdges.push("14->16");
      if (away_mode === false || payload.motion === 0) {
        activeNodes.push(17);
        activeEdges.push("16->17");
        intrusionStatus = "CLEAR Intrusion (an toàn)";
        intrusionCls = "safe";
      }
    }

    return {
      brokerRejected: false,
      payloadStr: JSON.stringify(payload),
      activeNodes,
      activeEdges,
      valid: true,
      rejectReason: "",
      overheatStatus,
      overheatCls,
      intrusionStatus,
      intrusionCls,
      th,
      clearTh
    };
  }

  function renderRuleChainSVG(selectedNodeId, evalRes) {
    const { nodes, edges } = window.STUDY_DATA.ruleChain;
    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const activeSet = new Set(evalRes ? evalRes.activeNodes : []);
    const edgeSet = new Set(evalRes ? evalRes.activeEdges : []);

    const groupPalette = {
      core: { fill: "var(--surface-alt)", stroke: "var(--border-strong)" },
      validate: { fill: "var(--tv2-bg)", stroke: "var(--tv2)" },
      reject: { fill: "var(--err-bg)", stroke: "var(--err)" },
      save: { fill: "var(--tv3-bg)", stroke: "var(--tv3)" },
      fetch: { fill: "var(--tv2-bg)", stroke: "var(--tv2)" },
      overheat: { fill: "var(--warn-bg)", stroke: "var(--warn)" },
      intrusion: { fill: "var(--tv4-bg)", stroke: "var(--tv4)" },
      "alarm-major": { fill: "var(--warn-bg)", stroke: "var(--warn)" },
      "alarm-crit": { fill: "var(--err-bg)", stroke: "var(--err)" },
      clear: { fill: "var(--ok-bg)", stroke: "var(--ok)" }
    };

    const drawEdges = edges.map((e) => {
      const a = nodeMap[e.from];
      const b = nodeMap[e.to];
      const key = `${e.from}->${e.to}`;
      const isActive = edgeSet.has(key);
      const x1 = a.x + a.w;
      const y1 = a.y + a.h / 2;
      let x2 = b.x;
      let y2 = b.y + b.h / 2;
      let d;
      if (b.x > a.x + a.w - 10) {
        const mx = (x1 + x2) / 2;
        d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      } else {
        // Vertical branch (e.g. 7->8, 9->11, 11->12, 14->16, 16->17)
        const sx = a.x + a.w / 2;
        const sy = a.y + a.h;
        x2 = b.x + b.w / 2;
        y2 = b.y;
        d = `M ${sx} ${sy} L ${x2} ${y2}`;
      }
      const stroke = isActive ? (key === "7->8" || key === "14->15" ? "var(--err)" : key === "9->10" ? "var(--warn)" : "var(--tv3)") : "var(--border-strong)";
      const opacity = evalRes ? (isActive ? 1 : 0.25) : 0.72;
      const sw = isActive ? 3 : 1.5;
      let lx = b.x > a.x + a.w - 10 ? (x1 + x2) / 2 : a.x + a.w / 2 + 8;
      let ly = b.x > a.x + a.w - 10 ? (y1 + y2) / 2 - 6 : (a.y + a.h + b.y) / 2 + 4;
      let anchor = b.x > a.x + a.w - 10 ? "middle" : "start";
      if (e.from === 2) {
        lx = x2 - 6;
        ly = e.to === 1 ? y2 + 14 : e.to === 7 ? y2 + 4 : y2 - 4;
        anchor = "end";
      }
      return `
        <path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}" marker-end="${isActive ? 'url(#rc-arr-on)' : 'url(#rc-arr-off)'}"/>
        <text x="${lx}" y="${ly}" font-size="8.6" font-weight="700" fill="${isActive ? stroke : 'var(--ink-muted)'}" opacity="${opacity}" text-anchor="${anchor}">${esc(e.label)}</text>
      `;
    }).join("");

    const drawNodes = nodes.map((n) => {
      const p = groupPalette[n.group];
      const isAct = activeSet.has(n.id);
      const isSel = selectedNodeId === n.id;
      const opacity = evalRes ? (isAct ? 1 : 0.36) : 1;
      const shortName = n.name.length > 24 ? n.name.slice(0, 23) + "…" : n.name;
      return `
        <g class="arch-node${isSel ? ' selected' : ''}" data-rc-node="${n.id}" opacity="${opacity}" style="cursor:pointer">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="9" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${isSel ? 3 : isAct ? 2.6 : 1.5}"/>
          <text x="${n.x + 9}" y="${n.y + 17}" font-size="8.4" font-weight="800" font-family="var(--font-mono)" fill="${p.stroke}">#${n.id} • ${esc(n.type)}</text>
          <text x="${n.x + 9}" y="${n.y + 36}" font-size="10.6" font-weight="700" fill="var(--ink)">${esc(shortName)}</text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 1192 528" role="img" aria-label="Sơ đồ 18 node Root Rule Chain SmartRoom Mini">
        <defs>
          <marker id="rc-arr-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--tv3)"/>
          </marker>
          <marker id="rc-arr-off" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)"/>
          </marker>
        </defs>
        ${drawEdges}
        ${drawNodes}
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 4. REST API Latency Bar Chart SVG (API-01 .. API-09)
  // ------------------------------------------------------------------------
  function renderApiChartSVG() {
    const tests = window.STUDY_DATA.apiTests;
    const maxMs = 420;
    const left = 252;
    const barW = 330;
    const rowH = 34;
    const top = 36;
    const H = top + tests.length * rowH + 46;

    const bars = tests.map((t, i) => {
      const y = top + i * rowH;
      const w = Math.max(8, (t.ms / maxMs) * barW);
      const col = t.http === 401 ? "var(--tv2)" : t.http === 403 ? "var(--warn)" : t.id === "API-05" || t.id === "API-04" ? "var(--tv3)" : "var(--ok)";
      const nfrTag = t.limit ? ` (≤ ${t.limit} ms)` : "";
      return `
        <text x="${left - 12}" y="${y + 18}" text-anchor="end" font-size="11.2" font-weight="600" fill="var(--ink)">${esc(t.id)} · ${esc(t.name.replace(/ \(.*\)/, ""))}</text>
        <rect x="${left}" y="${y + 5}" width="${barW}" height="18" rx="5" fill="var(--bg-subtle)"/>
        <rect x="${left}" y="${y + 5}" width="${w.toFixed(1)}" height="18" rx="5" fill="${col}"/>
        <text x="${left + w + 8}" y="${y + 18}" font-size="10.8" font-family="var(--font-mono)" font-weight="700" fill="var(--ink-secondary)">${t.ms.toFixed(1)} ms</text>
        <text x="826" y="${y + 18}" text-anchor="end" font-size="10.6" font-weight="700" fill="${t.http === 200 ? 'var(--ok)' : col}">HTTP ${t.http}${esc(nfrTag)}</text>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 840 ${H}" role="img" aria-label="Biểu đồ độ trễ 9 API test">
        <text x="${left}" y="19" font-size="10.8" font-weight="700" fill="var(--ink-muted)">ĐỘ TRỄ ĐO THỰC TẾ (ms) — TẤT CẢ 9/9 ĐẠT PASS</text>
        <text x="826" y="19" text-anchor="end" font-size="10.8" font-weight="700" fill="var(--ink-muted)">KẾT QUẢ &amp; NGƯỠNG</text>
        ${bars}
        <text x="${left}" y="${H - 22}" font-size="10" font-family="var(--font-mono)" fill="var(--ink-muted)">0 ms</text>
        <text x="${left + barW * 0.5}" y="${H - 22}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="var(--ink-muted)">210 ms</text>
        <text x="${left + barW}" y="${H - 22}" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="var(--ink-muted)">420 ms</text>
        <text x="420" y="${H - 5}" text-anchor="middle" font-size="10.2" fill="var(--ink-muted)">API-04 (353,3 ms ≤ 1500 ms NFR-03) • API-05 RPC (106,8 ms ≤ 2000 ms NFR-01 — nhanh hơn ngưỡng ~18,7×)</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 5. Exponential Backoff Timeline SVG (KB-2)
  // ------------------------------------------------------------------------
  function renderBackoffSVG() {
    const waits = [
      { label: "Lần 1", s: 2, cum: 2 },
      { label: "Lần 2", s: 4, cum: 6 },
      { label: "Lần 3", s: 8, cum: 14 },
      { label: "Lần 4", s: 16, cum: 30 },
      { label: "Lần 5", s: 30, cum: 60 },
      { label: "Lần 6 ✓", s: 5.78, cum: 65.78, ok: true }
    ];
    const total = 65.78;
    const x0 = 26;
    const fullW = 708;
    let cur = x0;
    const segs = waits.map((w) => {
      const segW = Math.max(40, (w.s / total) * fullW);
      const sx = cur;
      cur += segW;
      const fill = w.ok ? "var(--ok)" : "var(--tv2)";
      const op = w.ok ? 1 : 0.45 + (w.s / 30) * 0.55;
      return `
        <rect x="${sx + 2}" y="42" width="${segW - 4}" height="42" rx="7" fill="${fill}" opacity="${op.toFixed(2)}"/>
        <text x="${sx + segW / 2}" y="60" text-anchor="middle" font-size="10.2" font-weight="800" fill="#ffffff">${esc(w.label)}</text>
        <text x="${sx + segW / 2}" y="76" text-anchor="middle" font-size="10.4" font-family="var(--font-mono)" fill="#ffffff">${w.ok ? 'OK!' : '+' + w.s + 's'}</text>
        <text x="${sx + segW}" y="102" text-anchor="end" font-size="9.5" font-family="var(--font-mono)" fill="var(--ink-muted)">${w.cum}s</text>
      `;
    }).join("");
    return `
      <svg viewBox="0 0 760 124" role="img" aria-label="Biểu đồ Exponential Backoff KB-2">
        <text x="26" y="24" font-size="11.2" font-weight="700" fill="var(--ink)">KB-2: Restart Docker → Exponential Backoff thực tế (2s → 4s → 8s → 16s → max 30s) • Phục hồi sau 65,78s</text>
        ${segs}
        <text x="26" y="102" font-size="9.5" font-family="var(--font-mono)" fill="var(--ink-muted)">0s</text>
        <text x="380" y="119" text-anchor="middle" font-size="10" fill="var(--ink-muted)">Dữ liệu PostgreSQL (volume tb-data): trước restart (27.7°C) &amp; sau restart (28.8°C) đều nguyên vẹn</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 6. Burst Throughput Comparison SVG (KB-4)
  // ------------------------------------------------------------------------
  function renderBurstChartSVG() {
    return `
      <svg viewBox="0 0 760 116" role="img" aria-label="Biểu đồ chịu tải KB-4">
        <text x="24" y="22" font-size="11.2" font-weight="700" fill="var(--ink)">KB-4: Thông lượng MQTTS 8883 với 10 thiết bị ảo (200/200 gói trong 27,12s)</text>
        <text x="150" y="54" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--ink-secondary)">Mục tiêu tối thiểu</text>
        <rect x="164" y="39" width="440" height="22" rx="6" fill="var(--bg-subtle)"/>
        <rect x="164" y="39" width="180" height="22" rx="6" fill="var(--warn)"/>
        <text x="354" y="54" font-size="11" font-family="var(--font-mono)" font-weight="700" fill="var(--ink)">200 tin/phút</text>

        <text x="150" y="88" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--ink)">Thực đo hệ thống</text>
        <rect x="164" y="73" width="440" height="22" rx="6" fill="var(--bg-subtle)"/>
        <rect x="164" y="73" width="398" height="22" rx="6" fill="var(--ok)"/>
        <text x="572" y="88" font-size="11" font-family="var(--font-mono)" font-weight="800" fill="var(--ok)">442,5 tin/phút (2,2×)</text>
        <text x="380" y="110" text-anchor="middle" font-size="10" fill="var(--ink-muted)">Thiết bị thật SmartRoom_Node01 chạy song song: gửi 9/9 thành công • 0 lần rớt kết nối • Dọn sạch 10 thiết bị tạm</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 7. Interactive Economic Sensitivity 5-Year Cumulative Cashflow SVG
  // ------------------------------------------------------------------------
  function renderEconChartSVG(params) {
    const { rooms, savedKwh, opexPct, tariff } = params;
    const capexPerRoom = 500000;
    const sharedHostOpex = 100000; // host điện LAN cố định chia đều cho N phòng
    const nodeElecMaint = 85000;   // 40k điện ESP32 + 45k bảo trì/phòng
    const annualOpex = Math.round(((sharedHostOpex / rooms) + nodeElecMaint) * (1 + opexPct / 100));
    const annualSave = Math.round(savedKwh * tariff);
    const annualNet = annualSave - annualOpex;
    const payback = annualNet > 0 ? capexPerRoom / annualNet : Infinity;

    // Reference Base Case (1 phòng, 151.1 kWh, 3000đ, OpEx 185k -> +268k/yr)
    const basePts = [0, 1, 2, 3, 4, 5].map((y) => -500000 + y * (453000 - 185000));
    const userPts = [0, 1, 2, 3, 4, 5].map((y) => -capexPerRoom + y * annualNet);

    const allVals = [...basePts, ...userPts, 0];
    const minV = Math.min(-600000, ...allVals) - 80000;
    const maxV = Math.max(900000, ...allVals) + 120000;

    const L = 74, R = 28, T = 30, B = 38;
    const W = 680 - L - R;
    const H = 260 - T - B;
    const px = (y) => L + (y / 5) * W;
    const py = (v) => T + ((maxV - v) / (maxV - minV)) * H;

    const toPath = (arr) => arr.map((v, i) => `${i === 0 ? 'M' : 'L'} ${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(" ");
    const zeroY = py(0);

    const yTicks = [-500000, 0, 500000, 1000000, 1500000].filter((v) => v >= minV && v <= maxV);

    return {
      annualOpex,
      annualSave,
      annualNet,
      payback,
      fiveYrNet: userPts[5],
      svg: `
        <svg viewBox="0 0 680 260" role="img" aria-label="Biểu đồ dòng tiền tích lũy 5 năm">
          ${yTicks.map((v) => `
            <line x1="${L}" y1="${py(v)}" x2="${L + W}" y2="${py(v)}" stroke="${v === 0 ? 'var(--ink-muted)' : 'var(--border)'}" stroke-width="${v === 0 ? 1.5 : 1}" ${v === 0 ? 'stroke-dasharray="5 4"' : ''}/>
            <text x="${L - 8}" y="${py(v) + 4}" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="var(--ink-muted)">${(v / 1000).toFixed(0)}k</text>
          `).join("")}
          ${[0, 1, 2, 3, 4, 5].map((y) => `
            <text x="${px(y)}" y="${T + H + 20}" text-anchor="middle" font-size="10.5" fill="var(--ink-muted)">Năm ${y}</text>
          `).join("")}
          <path d="${toPath(basePts)}" fill="none" stroke="var(--tv2)" stroke-width="2" stroke-dasharray="6 4"/>
          <path d="${toPath(userPts)}" fill="none" stroke="var(--tv3)" stroke-width="3"/>
          ${userPts.map((v, i) => `<circle cx="${px(i)}" cy="${py(v)}" r="4.5" fill="var(--surface)" stroke="var(--tv3)" stroke-width="2.5"/>`).join("")}
          <text x="${px(5) - 6}" y="${py(userPts[5]) - 10}" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" font-weight="800" fill="var(--tv3-strong)">${(userPts[5] >= 0 ? '+' : '') + Math.round(userPts[5] / 1000)}k đ</text>
          <text x="${L + 4}" y="${zeroY - 6}" font-size="9.5" font-weight="700" fill="var(--ink-muted)">Hòa vốn (0 đ)</text>

          <!-- Legend -->
          <line x1="${L}" y1="14" x2="${L + 22}" y2="14" stroke="var(--tv3)" stroke-width="3"/>
          <text x="${L + 28}" y="18" font-size="10.8" font-weight="700" fill="var(--ink)">Kịch bản đang chọn</text>
          <line x1="${L + 178}" y1="14" x2="${L + 200}" y2="14" stroke="var(--tv2)" stroke-width="2" stroke-dasharray="6 4"/>
          <text x="${L + 206}" y="18" font-size="10.8" font-weight="600" fill="var(--ink-muted)">Base Case chuẩn (+268k/năm)</text>
        </svg>
      `
    };
  }

  // ------------------------------------------------------------------------
  // 8. Two-Way RPC Sequence Diagram SVG (Chapter 07 API Deep-Dive)
  // ------------------------------------------------------------------------
  function renderRpcSequenceSVG() {
    const actors = [
      { x: 75, name: "Web TV4", sub: "React / JWT", col: "var(--tv4)" },
      { x: 245, name: "ThingsBoard REST", sub: "HTTP 8080 • RBAC", col: "var(--tv3)" },
      { x: 420, name: "MQTTS Broker", sub: "TLSv1.3 • 8883", col: "var(--tv3)" },
      { x: 590, name: "ESP32 Core 0", sub: "TV2 • net_task", col: "var(--tv2)" },
      { x: 755, name: "ESP32 Core 1", sub: "TV1 • GPIO 26", col: "var(--tv1)" }
    ];
    const msgs = [
      { y: 102, f: 0, t: 1, label: "1. POST /api/rpc/twoway/{id} (Bearer JWT)", col: "var(--tv4)" },
      { y: 142, f: 1, t: 2, label: "2. Kiểm RBAC Room1=OK → RPC Request", col: "var(--tv3)" },
      { y: 182, f: 2, t: 3, label: "3. PUBLISH rpc/request/$id (QoS 1)", col: "var(--tv2)" },
      { y: 222, f: 3, t: 4, label: "4. xQueueSend(g_in_q) → hw_set_light(true)", col: "var(--tv1)" },
      { y: 262, f: 4, t: 3, label: "5. GPIO 26=HIGH • override 120s • state_dirty=true", col: "var(--tv1)", dash: true },
      { y: 302, f: 3, t: 2, label: "6. PUBLISH rpc/response/$id {\"ok\":true}", col: "var(--ok)", dash: true },
      { y: 342, f: 2, t: 1, label: "7. HTTP 200 OK → tổng thực đo: 106,8 ms!", col: "var(--ok)", dash: true },
      { y: 382, f: 3, t: 0, label: "8. PUBLISH attributes → WS /api/ws → Web đổi màu nút", col: "var(--ok)", dash: true }
    ];

    return `
      <svg viewBox="0 0 840 422" role="img" aria-label="Biểu đồ tuần tự Two-Way RPC">
        <defs>
          <marker id="seq-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--ink-secondary)"/>
          </marker>
        </defs>
        ${actors.map((a) => `
          <rect x="${a.x - 62}" y="14" width="124" height="46" rx="9" fill="var(--surface-alt)" stroke="${a.col}" stroke-width="2"/>
          <text x="${a.x}" y="34" text-anchor="middle" font-size="11.2" font-weight="800" fill="var(--ink)">${esc(a.name)}</text>
          <text x="${a.x}" y="50" text-anchor="middle" font-size="9.5" fill="var(--ink-muted)">${esc(a.sub)}</text>
          <line x1="${a.x}" y1="60" x2="${a.x}" y2="404" stroke="var(--border-strong)" stroke-width="1.3" stroke-dasharray="4 4"/>
        `).join("")}
        ${msgs.map((m) => {
          const x1 = actors[m.f].x;
          const x2 = actors[m.t].x;
          const dir = x2 > x1 ? 1 : -1;
          const tx = x2 - dir * 5;
          const mx = (x1 + x2) / 2;
          return `
            <line x1="${x1}" y1="${m.y}" x2="${tx}" y2="${m.y}" stroke="${m.col}" stroke-width="2.1" ${m.dash ? 'stroke-dasharray="6 3"' : ''} marker-end="url(#seq-arr)"/>
            <rect x="${mx - Math.min(185, m.label.length * 3.1)}" y="${m.y - 19}" width="${Math.min(370, m.label.length * 6.2)}" height="15" rx="4" fill="var(--surface)"/>
            <text x="${mx}" y="${m.y - 8}" text-anchor="middle" font-size="9.8" font-weight="700" fill="${m.col}">${esc(m.label)}</text>
          `;
        }).join("")}
        <text x="420" y="416" text-anchor="middle" font-size="10" fill="var(--ink-muted)">Command → Execute → Report State: Web CHỈ đổi màu công tắc sau bước 8 (xác nhận trạng thái thật ≤ 2s, NFR-01)</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 9. Interactive TV3 Source Dependency Graph SVG (Chapter 05)
  // ------------------------------------------------------------------------
  function renderCodeGraphSVG(selectedPath) {
    const cg = window.DEEP_DIVE.codeGraph;
    const map = Object.fromEntries(cg.nodes.map((n) => [n.id, n]));
    const pal = {
      infra: { fill: "var(--tv3-bg)", stroke: "var(--tv3)" },
      certs: { fill: "var(--tv2-bg)", stroke: "var(--tv2)" },
      tb: { fill: "var(--tv3-bg)", stroke: "var(--tv3-strong)" },
      qa: { fill: "var(--ok-bg)", stroke: "var(--ok)" },
      docs: { fill: "var(--warn-bg)", stroke: "var(--warn)" }
    };
    const edges = cg.edges.map(([f, t]) => {
      const a = map[f], b = map[t];
      const x1 = a.x + a.w, y1 = a.y + a.h / 2;
      const x2 = b.x, y2 = b.y + b.h / 2;
      if (Math.abs(a.x - b.x) < 10) {
        return `<line x1="${a.x + a.w / 2}" y1="${a.y + a.h}" x2="${b.x + b.w / 2}" y2="${b.y}" stroke="var(--border-strong)" stroke-width="1.4" marker-end="url(#cg-arr)"/>`;
      }
      if (b.x < a.x) {
        return `<path d="M ${a.x + a.w / 2} ${a.y + a.h} L ${a.x + a.w / 2} 170 L ${b.x + b.w / 2} 170 L ${b.x + b.w / 2} ${b.y}" fill="none" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="4 3" opacity="0.7" marker-end="url(#cg-arr)"/>`;
      }
      const mx = (x1 + x2) / 2;
      return `<path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="var(--border-strong)" stroke-width="1.4" opacity="0.82" marker-end="url(#cg-arr)"/>`;
    }).join("");

    const nodes = cg.nodes.map((n) => {
      const p = pal[n.grp];
      const sel = n.path === selectedPath;
      return `
        <g class="arch-node${sel ? " selected" : ""}" data-cg-path="${esc(n.path)}" style="cursor:pointer">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${sel ? 3 : 1.5}"/>
          <text x="${n.x + 8}" y="${n.y + 19}" font-size="9.8" font-weight="700" font-family="var(--font-mono)" fill="var(--ink)">${esc(n.label)}</text>
          <text x="${n.x + 8}" y="${n.y + 35}" font-size="9.2" fill="var(--ink-secondary)">${esc(n.sub)}</text>
        </g>
      `;
    }).join("");

    return `
      <svg viewBox="0 0 930 352" role="img" aria-label="Bản đồ phụ thuộc mã nguồn TV3">
        <defs>
          <marker id="cg-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)"/>
          </marker>
        </defs>
        <text x="16" y="14" font-size="9.4" font-weight="700" fill="var(--ink-muted)">HẠ TẦNG &amp; CHỨNG CHỈ (M1–M2) → RULE CHAIN (M2 + ebf0a59)</text>
        <text x="16" y="186" font-size="9.4" font-weight="700" fill="var(--ink-muted)">KIỂM THỬ E2E, BẢO MẬT API &amp; 4 KỊCH BẢN BẤT LỢI (M2–M3)</text>
        <text x="766" y="46" font-size="9.4" font-weight="700" fill="var(--ink-muted)">ĐỘ TIN CẬY &amp; XUẤT ẢNH (M4)</text>
        ${edges}
        ${nodes}
        <text x="465" y="340" text-anchor="middle" font-size="9.8" fill="var(--ink-muted)">Nhấp vào bất kỳ hộp file nào để mở giải phẫu hàm, mã nguồn chú thích và 3 câu hỏi xoáy phía dưới</text>
      </svg>
    `;
  }

  // ------------------------------------------------------------------------
  // 10. TV3 Runtime Data Flow Flowchart SVG (Quick Summary Sheet)
  // ------------------------------------------------------------------------
  function renderTV3PipelineSVG() {
    const boxes = [
      { x: 14, y: 54, w: 112, h: 78, fill: "var(--tv2-bg)", stroke: "var(--tv2)", tag: "ĐẦU VÀO", title: "TV2 • ESP32", l1: "MQTTS TLS 8883", l2: "JSON v1 + ts UTC" },
      { x: 150, y: 54, w: 144, h: 78, fill: "var(--tv3-bg)", stroke: "var(--tv3)", tag: "CHẶNG 3.1", title: "Broker Netty", l1: "server.crt + PKCS#8", l2: "Token • Inactivity 20s" },
      { x: 318, y: 54, w: 148, h: 78, fill: "var(--tv3-bg)", stroke: "var(--tv3-strong)", tag: "CHẶNG 3.2", title: "Rule #6 → #2 → #7", l1: "Switch • Validate JS", l2: "Chặn rác → #8 tb-logs" },
      { x: 490, y: 54, w: 154, h: 78, fill: "var(--ok-bg)", stroke: "var(--ok)", tag: "CHẶNG 3.3", title: "#0 → #13 → Alarm", l1: "PostgreSQL tb-data", l2: "TTL 30d • MAJOR/CRIT" },
      { x: 668, y: 54, w: 138, h: 78, fill: "var(--tv2-bg)", stroke: "var(--tv2)", tag: "CHẶNG 3.4", title: "Cổng 8080 JWT", l1: "401 / 403 / 200", l2: "WS /api/ws + REST" },
      { x: 830, y: 54, w: 106, h: 78, fill: "var(--tv4-bg)", stroke: "var(--tv4)", tag: "ĐẦU RA", title: "TV4 • Web", l1: "UTC+7 • 100 pts", l2: "Alarm 5s • Ng.15s" }
    ];
    return `
      <svg viewBox="0 0 950 226" role="img" aria-label="Sơ đồ tóm tắt luồng dữ liệu TV3 (3.1 đến 3.4)">
        <defs>
          <marker id="tv3f-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--tv3)"/>
          </marker>
          <marker id="tv3f-rev" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--tv4)"/>
          </marker>
          <marker id="tv3f-err" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--err)"/>
          </marker>
        </defs>
        <text x="14" y="22" font-size="10.4" font-weight="800" letter-spacing="0.05em" fill="var(--tv3-strong)">LUỒNG UPLINK CHÍNH (RUNTIME — MỖI 5 GIÂY &amp; KHI TRẠNG THÁI ĐỔI)</text>
        <rect x="142" y="34" width="672" height="114" rx="12" fill="none" stroke="var(--tv3)" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.65"/>
        <text x="478" y="47" text-anchor="middle" font-size="9" font-weight="700" fill="var(--tv3-strong)">PHẠM VI TV3 — Container smartroom_thingsboard (Docker Compose)</text>
        ${boxes.map((b, i) => `
          <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${b.fill}" stroke="${b.stroke}" stroke-width="1.8"/>
          <text x="${b.x + 10}" y="${b.y + 18}" font-size="8.7" font-weight="800" fill="${b.stroke}">${esc(b.tag)}</text>
          <text x="${b.x + 10}" y="${b.y + 37}" font-size="11.4" font-weight="800" fill="var(--ink)">${esc(b.title)}</text>
          <text x="${b.x + 10}" y="${b.y + 54}" font-size="9.5" fill="var(--ink-secondary)">${esc(b.l1)}</text>
          <text x="${b.x + 10}" y="${b.y + 68}" font-size="9.2" font-family="var(--font-mono)" fill="var(--ink-muted)">${esc(b.l2)}</text>
          ${i < boxes.length - 1 ? `<line x1="${b.x + b.w}" y1="93" x2="${boxes[i + 1].x - 2}" y2="93" stroke="var(--tv3)" stroke-width="2.2" marker-end="url(#tv3f-arr)"/>` : ""}
        `).join("")}

        <!-- Reject branch -->
        <path d="M 392 132 L 392 158" fill="none" stroke="var(--err)" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#tv3f-err)"/>
        <rect x="274" y="160" width="236" height="24" rx="6" fill="var(--err-bg)" stroke="var(--err)" stroke-width="1"/>
        <text x="392" y="176" text-anchor="middle" font-size="9.1" font-weight="700" fill="var(--err)">Sai miền/NaN → #8 tb-logs (bỏ qua DB)</text>

        <!-- Reverse Downlink strip -->
        <path d="M 883 132 L 883 200 L 70 200 L 70 134" fill="none" stroke="var(--tv4)" stroke-width="1.9" stroke-dasharray="6 3" marker-end="url(#tv3f-rev)"/>
        <rect x="257" y="190" width="476" height="22" rx="6" fill="var(--surface)" stroke="var(--tv4-border)" stroke-width="1"/>
        <text x="495" y="205" text-anchor="middle" font-size="9.6" font-weight="700" fill="var(--tv4-strong)">CHIỀU NGƯỢC: RPC → #5 (rpc/request/$id)  •  Ngưỡng SHARED_SCOPE → #13 + TV2 NVS</text>
      </svg>
    `;
  }

  return {
    renderArchSVG,
    renderTlsHandshakeSVG,
    evaluateRuleChain,
    renderRuleChainSVG,
    renderApiChartSVG,
    renderBackoffSVG,
    renderBurstChartSVG,
    renderEconChartSVG,
    renderRpcSequenceSVG,
    renderCodeGraphSVG,
    renderTV3PipelineSVG
  };
})();
