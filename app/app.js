(() => {
  const curriculum = window.GCP_CURRICULUM || [];
  const data = window.GCP_INTERACTIVE_DATA || { machines: [], quiz: [] };

  const STORAGE_KEY_DONE = "gcp_mastery_done_v1";
  const STORAGE_KEY_THEME = "gcp_mastery_theme_v1";
  const STORAGE_KEY_QUIZ = "gcp_mastery_quiz_v1";

  let state = {
    view: "dashboard", // dashboard | module | v4-finder | calculator | cli-builder | quiz
    moduleId: "01-foundations",
    levelFilter: "all",
    calcTab: "compute",
    quizIndex: 0,
    quizMode: "quiz", // quiz | flashcards
    flippedCard: false,
    quizAnswers: JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ) || "{}"),
    doneModules: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_DONE) || "[]")),
    theme: localStorage.getItem(STORAGE_KEY_THEME) || "light"
  };

  document.body.setAttribute("data-theme", state.theme);

  const el = {
    moduleNav: document.getElementById("moduleNav"),
    main: document.getElementById("mainContent"),
    searchInput: document.getElementById("globalSearch"),
    searchResults: document.getElementById("searchResults"),
    progressText: document.getElementById("progressText"),
    progressFill: document.getElementById("progressFill"),
    themeToggle: document.getElementById("themeToggle")
  };

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveDone() {
    localStorage.setItem(STORAGE_KEY_DONE, JSON.stringify([...state.doneModules]));
    renderProgress();
    renderSidebar();
  }

  function renderProgress() {
    const total = curriculum.length;
    const count = state.doneModules.size;
    el.progressText.textContent = `${count} / ${total} completed`;
    el.progressFill.style.width = total ? `${Math.round((count / total) * 100)}%` : "0%";
  }

  function renderSidebar() {
    document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === state.view);
    });

    el.moduleNav.innerHTML = curriculum
      .map((m) => {
        const active = state.view === "module" && state.moduleId === m.id;
        const done = state.doneModules.has(m.id);
        return `
          <button class="nav-item ${active ? "active" : ""} ${done ? "done" : ""}" data-module="${m.id}">
            <span>${escapeHtml(m.badge === "Roadmap" ? "🗺️ Roadmap" : `${m.badge}. ${m.shortTitle}`)}</span>
            <span class="nav-badge">${done ? "✓" : `${m.readMinutes}m`}</span>
          </button>
        `;
      })
      .join("");

    el.moduleNav.querySelectorAll("button[data-module]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.view = "module";
        state.moduleId = btn.dataset.module;
        state.levelFilter = "all";
        render();
      });
    });
  }

  // Lightweight GFM Markdown Renderer
  function formatInline(text) {
    let s = escapeHtml(text);
    // Code spans first
    const codeTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${code}</code>`);
      return `@@CODE_${idx}@@`;
    });
    // Links
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      if (href.startsWith("./") && href.endsWith(".md")) {
        const fileName = href.slice(2);
        const mod = curriculum.find((m) => m.file === fileName);
        if (mod) {
          return `<a href="#module-${mod.id}" class="internal-mod-link" data-mod="${mod.id}">${label}</a>`;
        }
      }
      if (href.startsWith("#")) {
        return `<a href="${href}">${label}</a>`;
      }
      return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    });
    // Bold + Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/\\(\$)/g, "$1");
    codeTokens.forEach((tok, i) => {
      s = s.replace(`@@CODE_${i}@@`, tok);
    });
    return s;
  }

  function filterMarkdownByLevel(md, level) {
    if (level === "all") return md;
    const lines = md.split("\n");
    const intro = [];
    const sections = [];
    let current = null;
    for (const line of lines) {
      if (line.startsWith("## ")) {
        if (current) sections.push(current);
        current = { heading: line, lines: [line] };
      } else if (current) {
        current.lines.push(line);
      } else {
        intro.push(line);
      }
    }
    if (current) sections.push(current);

    const matchers = {
      noob: /level 0|noob|layman|prerequisite|vocabulary/i,
      arch: /level 1|under the hood|architecture|rosetta/i,
      features: /level 2|feature|classes|locations|pricing|ecosystem|security|storage|tpu|v4/i,
      expert: /level 3|expert|cost|cli|python|sdk|trap|scenario|case study/i,
      check: /level 4|matrix|self-check|quiz|decision/i
    };
    const rx = matchers[level];
    const matched = sections.filter((s) => rx.test(s.heading));
    if (!matched.length) {
      return `${intro.join("\n")}\n\n> [!NOTE]\n> No sections matched this exact filter in this module. Switch back to **All Levels** to read everything.`;
    }
    return `${intro.slice(0, 12).join("\n")}\n\n${matched.map((s) => s.lines.join("\n")).join("\n\n")}`;
  }

  function renderMarkdown(md) {
    const lines = md.split("\n");
    let html = "";
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code blocks
      if (line.trim().startsWith("```")) {
        const lang = line.trim().slice(3).trim();
        const buf = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          buf.push(lines[i]);
          i++;
        }
        i++;
        const codeText = buf.join("\n");
        if (lang === "mermaid") {
          const nodes = {};
          const edges = [];
          const nodeRx = /([A-Za-z0-9_]+)\["([^"]+)"\]/g;
          let m;
          while ((m = nodeRx.exec(codeText)) !== null) {
            nodes[m[1]] = m[2].replace(/\\n/g, " · ");
          }
          for (const rawLine of codeText.split("\n")) {
            const eMatch = rawLine.match(/([A-Za-z0-9_]+)(?:\["[^"]+"\])?\s*-->(?:\|([^|]+)\|)?\s*([A-Za-z0-9_]+)(?:\["[^"]+"\])?/);
            if (eMatch) {
              edges.push({
                from: nodes[eMatch[1]] || eMatch[1],
                label: eMatch[2] ? eMatch[2].trim() : "",
                to: nodes[eMatch[3]] || eMatch[3]
              });
            }
          }
          if (edges.length) {
            html += `<div class="diagram-box"><div class="diagram-title">Architecture Flow</div><div class="diagram-flow">${edges
              .map(
                (e) => `<div class="diagram-edge"><span class="diagram-node">${escapeHtml(e.from)}</span><span class="diagram-arrow">→</span>${
                  e.label ? `<span class="diagram-edge-label">${escapeHtml(e.label)}</span><span class="diagram-arrow">→</span>` : ""
                }<span class="diagram-node">${escapeHtml(e.to)}</span></div>`
              )
              .join("")}</div></div>`;
          } else {
            html += `<div class="diagram-box"><div class="diagram-title">Architecture Flow</div><pre style="margin:0;">${escapeHtml(codeText)}</pre></div>`;
          }
        } else {
          const id = `code_${Math.random().toString(36).slice(2, 9)}`;
          html += `<div class="code-wrap"><button class="copy-btn" data-copy="${id}">Copy</button><pre><code id="${id}">${escapeHtml(codeText)}</code></pre></div>`;
        }
        continue;
      }

      // GFM Alert / Blockquote
      if (line.startsWith(">")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].startsWith(">")) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i++;
        }
        const first = quoteLines[0] || "";
        const alertMatch = first.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i);
        if (alertMatch) {
          const kind = alertMatch[1].toLowerCase();
          const cls = kind === "tip" ? "tip" : kind === "warning" ? "warning" : kind === "caution" ? "caution" : "";
          const body = quoteLines.slice(1).map(formatInline).join("<br/>");
          html += `<div class="alert ${cls}"><strong>${alertMatch[1].toUpperCase()}:</strong> ${body}</div>`;
        } else {
          html += `<div class="alert">${quoteLines.map(formatInline).join("<br/>")}</div>`;
        }
        continue;
      }

      // Tables
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?[\s:-]+\|/.test(lines[i + 1])) {
        const parseRow = (r) =>
          r
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
          rows.push(parseRow(lines[i]));
          i++;
        }
        html += `<table><thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table>`;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        const text = hMatch[2].trim();
        const slug = text.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
        html += `<h${lvl} id="${slug}">${formatInline(text)}</h${lvl}>`;
        i++;
        continue;
      }

      // Horizontal Rule
      if (/^---+$/.test(line.trim())) {
        html += "<hr/>";
        i++;
        continue;
      }

      // Lists (ul / ol)
      if (/^\s*[-*]\s+/.test(line) || /^\s*\d+\.\s+/.test(line)) {
        const isOrdered = /^\s*\d+\.\s+/.test(line);
        const tag = isOrdered ? "ol" : "ul";
        const items = [];
        while (i < lines.length && (/^\s*[-*]\s+/.test(lines[i]) || /^\s*\d+\.\s+/.test(lines[i]) || /^\s{2,}/.test(lines[i]))) {
          if (/^\s{2,}/.test(lines[i]) && items.length) {
            items[items.length - 1] += " " + lines[i].trim();
          } else {
            items.push(lines[i].replace(/^\s*(?:[-*]|\d+\.)\s+/, ""));
          }
          i++;
        }
        html += `<${tag}>${items.map((it) => `<li>${formatInline(it)}</li>`).join("")}</${tag}>`;
        continue;
      }

      if (line.trim() === "") {
        i++;
        continue;
      }

      // Paragraph
      const pLines = [];
      while (i < lines.length && lines[i].trim() !== "" && !lines[i].startsWith("#") && !lines[i].startsWith(">") && !lines[i].trim().startsWith("```") && !/^---+$/.test(lines[i].trim()) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
        pLines.push(lines[i]);
        i++;
      }
      html += `<p>${formatInline(pLines.join(" "))}</p>`;
    }
    return html;
  }

  // Views
  function renderDashboard() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Noob → Expert Interactive Learning Studio</span>
        <h1>Master Google Cloud Platform</h1>
        <p>Learn Compute Engine (including <strong>v4 / 4-series machines & TPU v4</strong>), Cloud Storage, BigQuery, Vertex AI, and Serverless architectures from zero-jargon analogies to multi-cloud TCO math and hands-on CLI labs.</p>
      </div>

      <h2>Interactive Engineering Tools</h2>
      <div class="grid-2" style="margin-bottom: 26px;">
        <div class="card clickable" data-jump="v4-finder">
          <span class="pill">Interactive Wizard</span>
          <h3>⚙️ v4 Machine & Service Finder</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Pick the exact v4 CPU/Memory/GPU/TPU family (N4, C4, C4A, C4D, M4, X4, H4D, A4, TPU) + Hyperdisk + CUD strategy for any workload.</p>
        </div>
        <div class="card clickable" data-jump="calculator">
          <span class="pill green">TCO Math</span>
          <h3>💰 Multi-Cloud Cost Calculator</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Compare GCP vs AWS vs Azure across Compute, Storage + Egress, BigQuery vs Redshift vs Snowflake, and Vertex AI GenAI.</p>
        </div>
        <div class="card clickable" data-jump="cli-builder">
          <span class="pill">Productivity</span>
          <h3>⌨️ CLI Command Builder</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Generate copy-ready <code>gcloud compute</code>, <code>gcloud storage</code>, and <code>bq</code> commands customized to your Project & names.</p>
        </div>
        <div class="card clickable" data-jump="quiz">
          <span class="pill yellow">12 Questions</span>
          <h3>🧠 Mastery Quiz & Flashcards</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Test your understanding from Noob to Staff Architect with instant explanations and score tracking.</p>
        </div>
      </div>

      <h2>Curriculum Modules</h2>
      <div class="grid-3">
        ${curriculum
          .map((m) => {
            const done = state.doneModules.has(m.id);
            return `
              <div class="card clickable" data-open-mod="${m.id}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span class="pill ${done ? "green" : ""}">${done ? "✓ Completed" : m.level}</span>
                  <span style="font-size:0.78rem;color:var(--muted);">${m.readMinutes} min read</span>
                </div>
                <h3 style="margin:4px 0 6px;">${escapeHtml(m.badge === "Roadmap" ? m.shortTitle : `${m.badge}. ${m.shortTitle}`)}</h3>
                <p style="margin:0;font-size:0.86rem;color:var(--muted);">${escapeHtml(m.summary)}</p>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    el.main.querySelectorAll("[data-jump]").forEach((c) => {
      c.addEventListener("click", () => {
        state.view = c.dataset.jump;
        render();
      });
    });
    el.main.querySelectorAll("[data-open-mod]").forEach((c) => {
      c.addEventListener("click", () => {
        state.view = "module";
        state.moduleId = c.dataset.openMod;
        state.levelFilter = "all";
        render();
      });
    });
  }

  function renderModule() {
    const mod = curriculum.find((m) => m.id === state.moduleId) || curriculum[0];
    const done = state.doneModules.has(mod.id);
    const filteredMd = filterMarkdownByLevel(mod.markdown, state.levelFilter);

    const filters = [
      ["all", "All Levels"],
      ["noob", "Level 0: Noob"],
      ["arch", "Level 1: Architecture"],
      ["features", "Level 2: Features"],
      ["expert", "Level 3: Expert"],
      ["check", "Level 4: Decision/Quiz"]
    ];

    el.main.innerHTML = `
      <div class="reader-toolbar">
        <div class="filter-pills">
          ${filters
            .map(([k, lbl]) => `<button class="filter-pill ${state.levelFilter === k ? "active" : ""}" data-lvl="${k}">${lbl}</button>`)
            .join("")}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button id="toggleDoneBtn" class="${done ? "btn-primary" : "btn-ghost"}">
            ${done ? "✓ Completed" : "Mark Module Complete"}
          </button>
        </div>
      </div>

      <article class="md-body">${renderMarkdown(filteredMd)}</article>
    `;

    el.main.querySelectorAll(".filter-pill").forEach((b) => {
      b.addEventListener("click", () => {
        state.levelFilter = b.dataset.lvl;
        renderModule();
      });
    });

    document.getElementById("toggleDoneBtn").addEventListener("click", () => {
      if (state.doneModules.has(mod.id)) state.doneModules.delete(mod.id);
      else state.doneModules.add(mod.id);
      saveDone();
      renderModule();
    });

    el.main.querySelectorAll(".internal-mod-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        state.moduleId = a.dataset.mod;
        state.levelFilter = "all";
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    el.main.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codeEl = document.getElementById(btn.dataset.copy);
        navigator.clipboard?.writeText(codeEl.textContent);
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = "Copy"), 1300);
      });
    });
  }

  function renderV4Finder() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Compute Engine & AI Silicon Advisor</span>
        <h1>⚙️ v4 Machine & Service Finder</h1>
        <p>Answer 3 quick questions to pick the optimal GCP compute family (Cloud Run, N4, C4, C4A, C4D, M4, X4, H4D, A4, or Cloud TPU), matching Hyperdisk tier, and discount lever.</p>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="control-grid">
          <div class="field">
            <label>1. Workload Type</label>
            <select id="wfType">
              <option value="stateless">Stateless Web API / Webhook / Spiky Microservice</option>
              <option value="general">Always-on Backend / General Enterprise App</option>
              <option value="arm">Cloud-Native Linux/Docker (ARM64 compatible)</option>
              <option value="db">Latency-Sensitive RDBMS / Redis / Gaming</option>
              <option value="inmem">Large In-Memory DB (250 GB – 6 TB RAM)</option>
              <option value="sap">Giant SAP HANA (6 TB – 32 TB RAM)</option>
              <option value="hpc">MPI / Weather / CFD Scientific HPC</option>
              <option value="gpu">Custom PyTorch / CUDA LLM Training or Serving</option>
              <option value="tpu">JAX / PyTorch-XLA Transformer Pod Training</option>
            </select>
          </div>
          <div class="field">
            <label>2. Traffic / Uptime Pattern</label>
            <select id="wfPattern">
              <option value="steady">Steady 24/7 Production</option>
              <option value="spiky">Spiky / Unpredictable / Idle Overnight</option>
              <option value="batch">Fault-Tolerant Batch / Training</option>
            </select>
          </div>
          <div class="field">
            <label>3. Filter Matrix Below</label>
            <input id="machineSearch" type="search" placeholder="Filter by N4, ARM, RAM, TPU, Hyperdisk..." />
          </div>
        </div>
        <div id="finderResult" class="alert tip"></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Complete 4-Series & AI Silicon Matrix</h3>
        <div style="overflow-x:auto;">
          <table id="machineTable" style="width:100%;border-collapse:collapse;font-size:0.86rem;">
            <thead>
              <tr style="background:var(--surface-2);">
                <th style="border:1px solid var(--border);padding:8px;">Series</th>
                <th style="border:1px solid var(--border);padding:8px;">Category</th>
                <th style="border:1px solid var(--border);padding:8px;">Silicon</th>
                <th style="border:1px solid var(--border);padding:8px;">Scale / RAM</th>
                <th style="border:1px solid var(--border);padding:8px;">Required Disk</th>
                <th style="border:1px solid var(--border);padding:8px;">Discounts</th>
                <th style="border:1px solid var(--border);padding:8px;">Best For</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    `;

    const recs = {
      stateless: { pick: "Cloud Run (Serverless)", disk: "N/A (ephemeral / GCS)", why: "Scales to 0 when idle ($0 compute!), zero OS patching, handles containers natively." },
      general: { pick: "Compute Engine N4 (e.g. n4-standard-4 / custom)", disk: "Hyperdisk Balanced", why: "5th-Gen Intel Xeon + Titanium offload + custom CPU/RAM shapes." },
      arm: { pick: "Compute Engine C4A (Google Axion ARM64)", disk: "Hyperdisk Balanced", why: "Best price-performance for cloud-native Linux/Docker apps compiled for arm64." },
      db: { pick: "Compute Engine C4 or C4D", disk: "Hyperdisk Extreme / Balanced", why: "High per-core speed, up to 192 vCPUs, and decoupled extreme IOPS." },
      inmem: { pick: "Compute Engine M4", disk: "Hyperdisk Extreme", why: "248 GB – 6 TB RAM per node for SAP HANA & Redis Enterprise." },
      sap: { pick: "Compute Engine X4", disk: "Hyperdisk Extreme", why: "6 TB – 32 TB RAM scale-up enterprise architecture." },
      hpc: { pick: "Compute Engine H4D", disk: "Hyperdisk Throughput / Parallel FS", why: "AMD Turin + Cloud RDMA low-latency interconnect for MPI." },
      gpu: { pick: "Compute Engine A4 / A4X (B200) or Vertex AI Custom Training", disk: "Hyperdisk ML + GCS Anywhere Cache", why: "Full CUDA flexibility + NVLink 5 + Hyperdisk ML data feeding." },
      tpu: { pick: "Cloud TPU v5e / v6e (Trillium) / TPU7x (Ironwood)", disk: "GCS + Anywhere Cache", why: "Custom systolic-array MXUs scaling to 256–9,216 chips for Transformers." }
    };

    function updateFinder() {
      const t = document.getElementById("wfType").value;
      const p = document.getElementById("wfPattern").value;
      const r = recs[t];
      const discount = p === "steady"
        ? "1-Yr or 3-Yr Compute Flexible / Resource CUD (up to ~37–55%+ off; remember 4-series gets NO automatic SUD!)"
        : p === "batch"
        ? "Spot VMs (60–91% off!) with GCS checkpointing / shutdown scripts"
        : t === "stateless"
        ? "Scale-to-zero pay-per-request (or Instance Schedules to stop dev VMs overnight)"
        : "Consider Cloud Run if containerizable, or Instance Schedules to stop VMs off-hours";

      document.getElementById("finderResult").innerHTML = `
        <strong>Recommended Compute:</strong> ${r.pick}<br/>
        <strong>Storage:</strong> ${r.disk}<br/>
        <strong>Cost Strategy:</strong> ${discount}<br/>
        <strong>Why:</strong> ${r.why}
      `;
    }

    function renderTable() {
      const q = document.getElementById("machineSearch").value.toLowerCase();
      const rows = data.machines.filter((m) =>
        JSON.stringify(m).toLowerCase().includes(q)
      );
      document.querySelector("#machineTable tbody").innerHTML = rows
        .map(
          (m) => `
          <tr>
            <td style="border:1px solid var(--border);padding:8px;"><strong>${m.series}</strong></td>
            <td style="border:1px solid var(--border);padding:8px;">${m.category}</td>
            <td style="border:1px solid var(--border);padding:8px;">${m.arch}</td>
            <td style="border:1px solid var(--border);padding:8px;">${m.maxScale}</td>
            <td style="border:1px solid var(--border);padding:8px;">${m.disk}</td>
            <td style="border:1px solid var(--border);padding:8px;">SUD: ${m.sud}<br/>CUD: ${m.cud}</td>
            <td style="border:1px solid var(--border);padding:8px;">${m.bestFor}<br/><em style="color:var(--muted);">${m.layman}</em></td>
          </tr>`
        )
        .join("");
    }

    document.getElementById("wfType").addEventListener("change", updateFinder);
    document.getElementById("wfPattern").addEventListener("change", updateFinder);
    document.getElementById("machineSearch").addEventListener("input", renderTable);
    updateFinder();
    renderTable();
  }

  function renderCalculator() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill green">Interactive TCO Estimator (US Benchmark Rates)</span>
        <h1>💰 Multi-Cloud Cost Calculator</h1>
        <p>Adjust sliders and inputs to compare monthly costs across <strong>Google Cloud, AWS, Azure</strong> (plus Snowflake & Cloudflare R2).</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.calcTab === "compute" ? "active" : ""}" data-tab="compute">1. Compute VMs</button>
        <button class="tab-btn ${state.calcTab === "storage" ? "active" : ""}" data-tab="storage">2. Object Storage + Egress</button>
        <button class="tab-btn ${state.calcTab === "dw" ? "active" : ""}" data-tab="dw">3. Data Warehouse</button>
        <button class="tab-btn ${state.calcTab === "ai" ? "active" : ""}" data-tab="ai">4. Vertex AI GenAI</button>
      </div>

      <div id="calcBody" class="card"></div>
    `;

    el.main.querySelectorAll(".tab-btn").forEach((b) => {
      b.addEventListener("click", () => {
        state.calcTab = b.dataset.tab;
        renderCalculator();
      });
    });

    const body = document.getElementById("calcBody");
    const renderBars = (items) => {
      const max = Math.max(...items.map((x) => x.cost), 1);
      return items
        .map(
          (it) => `
          <div class="bar-row">
            <strong>${it.label}</strong>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, (it.cost / max) * 100)}%;background:${it.color};"></div></div>
            <strong style="text-align:right;">$${it.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</strong>
          </div>`
        )
        .join("");
    };

    if (state.calcTab === "compute") {
      body.innerHTML = `
        <h3 style="margin-top:0;">8-vCPU / 32GB VM Fleet Monthly Estimate</h3>
        <div class="control-grid">
          <div class="field"><label>Number of VMs</label><input id="cVms" type="number" min="1" max="500" value="10" /></div>
          <div class="field"><label>Hours / Day</label><input id="cHrs" type="number" min="1" max="24" value="24" /></div>
          <div class="field"><label>Commitment Tier</label>
            <select id="cDisc">
              <option value="1">On-Demand (No Commitment)</option>
              <option value="0.72">1-Year Flexible Commitment (~28-37% off)</option>
              <option value="0.54">3-Year Commitment (~46-60% off)</option>
              <option value="0.30">Spot VMs (~70% off, preemptible)</option>
            </select>
          </div>
        </div>
        <div id="cChart"></div>
      `;
      const calc = () => {
        const n = Number(document.getElementById("cVms").value) || 1;
        const hrs = Math.min(24, Number(document.getElementById("cHrs").value) || 24) * 30.4;
        const mult = Number(document.getElementById("cDisc").value);
        const gcp = n * hrs * 0.38 * mult;
        const aws = n * hrs * 0.403 * (mult === 0.72 ? 0.63 : mult === 0.54 ? 0.42 : mult);
        const az = n * hrs * 0.384 * (mult === 0.72 ? 0.62 : mult === 0.54 ? 0.40 : mult);
        document.getElementById("cChart").innerHTML =
          renderBars([
            { label: "GCP (n4-standard-8)", cost: gcp, color: "#4285f4" },
            { label: "AWS (m7i.2xlarge)", cost: aws, color: "#ff9900" },
            { label: "Azure (D8s v5)", cost: az, color: "#0078d4" }
          ]) +
          `<div class="alert" style="margin-top:14px;"><strong>Expert Tip:</strong> Stopping dev VMs at night (10 hrs/day instead of 24) cuts On-Demand CPU/RAM by <strong>58%</strong>. For containerized ARM apps, GCP <strong>C4A</strong> (Axion) improves price-performance even further.</div>`;
      };
      ["cVms", "cHrs", "cDisc"].forEach((id) => document.getElementById(id).addEventListener("input", calc));
      calc();
    } else if (state.calcTab === "storage") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Object Storage + Internet Egress Estimator</h3>
        <div class="control-grid">
          <div class="field"><label>Hot Storage (TB)</label><input id="sHot" type="number" min="0" value="50" /></div>
          <div class="field"><label>Cold Storage (TB)</label><input id="sCold" type="number" min="0" value="50" /></div>
          <div class="field"><label>Internet Egress (TB/mo)</label><input id="sEg" type="number" min="0" value="10" /></div>
        </div>
        <div id="sChart"></div>
      `;
      const calc = () => {
        const hot = Number(document.getElementById("sHot").value) || 0;
        const cold = Number(document.getElementById("sCold").value) || 0;
        const eg = Number(document.getElementById("sEg").value) || 0;
        const gcp = hot * 1000 * 0.02 + cold * 1000 * 0.004 + eg * 1000 * 0.12;
        const aws = hot * 1000 * 0.023 + cold * 1000 * 0.004 + Math.max(0, eg * 1000 - 100) * 0.09;
        const az = hot * 1000 * 0.018 + cold * 1000 * 0.0036 + Math.max(0, eg * 1000 - 100) * 0.087;
        const r2 = (hot + cold) * 1000 * 0.015;
        document.getElementById("sChart").innerHTML =
          renderBars([
            { label: "GCP Cloud Storage", cost: gcp, color: "#4285f4" },
            { label: "AWS S3", cost: aws, color: "#ff9900" },
            { label: "Azure Blob", cost: az, color: "#0078d4" },
            { label: "Cloudflare R2 ($0 egress)", cost: r2, color: "#f38020" }
          ]) +
          `<div class="alert warning" style="margin-top:14px;"><strong>Egress Trap Alert:</strong> At ${eg} TB/mo internet download, GCP/AWS/Azure bandwidth costs ~$${(eg * 100).toLocaleString()}/mo! Front public assets with <strong>Cloud CDN</strong> or use R2 for heavy public media downloads.</div>`;
      };
      ["sHot", "sCold", "sEg"].forEach((id) => document.getElementById(id).addEventListener("input", calc));
      calc();
    } else if (state.calcTab === "dw") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Data Warehouse Estimator (BigQuery On-Demand vs Editions vs Redshift vs Snowflake)</h3>
        <div class="control-grid">
          <div class="field"><label>Stored Data (TB Logical)</label><input id="dStor" type="number" min="1" value="50" /></div>
          <div class="field"><label>Monthly Data Scanned (TiB)</label><input id="dScan" type="number" min="0" value="100" /></div>
          <div class="field"><label>BI Active Hours / Day</label><input id="dHrs" type="number" min="1" max="24" value="6" /></div>
          <div class="field"><label>BigQuery Compression Ratio</label>
            <select id="dComp">
              <option value="1">Logical Billing (1x baseline)</option>
              <option value="4">Physical Billing (4x JSON/log compression)</option>
            </select>
          </div>
        </div>
        <div id="dChart"></div>
      `;
      const calc = () => {
        const stor = Number(document.getElementById("dStor").value) || 0;
        const scan = Number(document.getElementById("dScan").value) || 0;
        const hrsDay = Math.min(24, Number(document.getElementById("dHrs").value) || 6);
        const comp = Number(document.getElementById("dComp").value);

        const bqStor = comp > 1 ? (stor * 1000 / comp) * 0.03 : stor * 1000 * 0.015; // 50/50 active/long-term blend
        const bqOnDemand = bqStor + Math.max(0, scan - 1) * 6.25;
        const bqEditions = bqStor + 100 * hrsDay * 30 * 0.06; // 100 Enterprise slots
        const redshift = stor * 1000 * 0.024 + 32 * hrsDay * 30 * 0.375;
        const snowflake = stor * 1000 * 0.023 + 4 * hrsDay * 30 * 3.0;

        document.getElementById("dChart").innerHTML =
          renderBars([
            { label: "BigQuery On-Demand", cost: bqOnDemand, color: "#4285f4" },
            { label: "BigQuery Enterprise (100 slots)", cost: bqEditions, color: "#34a853" },
            { label: "AWS Redshift Serverless (32 RPU)", cost: redshift, color: "#ff9900" },
            { label: "Snowflake Medium (4 cr/hr)", cost: snowflake, color: "#29b5e8" }
          ]) +
          `<div class="alert tip" style="margin-top:14px;"><strong>Notice the Crossover:</strong> Under ~200 TiB/mo scanned, <strong>BigQuery On-Demand</strong> is super cheap. Above ~300 TiB/mo, switching to <strong>BigQuery Enterprise Editions + Physical Storage</strong> slashes bills dramatically!</div>`;
      };
      ["dStor", "dScan", "dHrs", "dComp"].forEach((id) => document.getElementById(id).addEventListener("input", calc));
      calc();
    } else {
      body.innerHTML = `
        <h3 style="margin-top:0;">Vertex AI GenAI Token Estimator vs Self-Hosted GPUs</h3>
        <div class="control-grid">
          <div class="field"><label>Input Tokens / Month (Millions)</label><input id="aIn" type="number" min="1" value="100" /></div>
          <div class="field"><label>Output Tokens / Month (Millions)</label><input id="aOut" type="number" min="1" value="20" /></div>
          <div class="field"><label>Optimization Mode</label>
            <select id="aOpt">
              <option value="1">Standard Online Gemini Flash ($0.75 / $3.75 per 1M)</option>
              <option value="0.5">Batch Prediction API (~50% off async)</option>
              <option value="0.4">Context Caching (75% cached input prefix)</option>
            </select>
          </div>
        </div>
        <div id="aChart"></div>
      `;
      const calc = () => {
        const inp = Number(document.getElementById("aIn").value) || 0;
        const out = Number(document.getElementById("aOut").value) || 0;
        const opt = Number(document.getElementById("aOpt").value);
        const flashOnline = inp * 0.75 + out * 3.75;
        const optimized = opt === 0.5 ? flashOnline * 0.5 : opt === 0.4 ? inp * 0.75 * 0.4 + out * 3.75 : flashOnline;
        const selfHostedGpu = 730 * 3.2; // 1x A100/2xL4 24/7 ballpark

        document.getElementById("aChart").innerHTML =
          renderBars([
            { label: "Vertex AI Gemini Flash (Online)", cost: flashOnline, color: "#4285f4" },
            { label: "Vertex AI Optimized (Batch/Cache)", cost: optimized, color: "#34a853" },
            { label: "Self-Hosted 70B GPU Node (24/7)", cost: selfHostedGpu, color: "#ea4335" }
          ]) +
          `<div class="alert" style="margin-top:14px;"><strong>Golden Rule:</strong> Never rent 24/7 GPUs for low/medium GenAI traffic! Serverless Gemini Flash + Context Caching / Batch Prediction stays dramatically cheaper until you saturate GPUs round-the-clock.</div>`;
      };
      ["aIn", "aOut", "aOpt"].forEach((id) => document.getElementById(id).addEventListener("input", calc));
      calc();
    }
  }

  function renderCliBuilder() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Copy-Ready Production Commands</span>
        <h1>⌨️ GCP CLI Command Builder</h1>
        <p>Customize your Project ID, Region/Zone, Machine Type, Bucket, and Dataset once — get safe, best-practice <code>gcloud</code> and <code>bq</code> commands immediately.</p>
      </div>

      <div class="card" style="margin-bottom:18px;">
        <div class="control-grid">
          <div class="field"><label>Project ID</label><input id="cliProj" value="my-gcp-project" /></div>
          <div class="field"><label>Zone</label><input id="cliZone" value="us-central1-a" /></div>
          <div class="field"><label>v4 Machine Type</label>
            <select id="cliMach">
              <option value="n4-standard-4">n4-standard-4 (General Purpose v4)</option>
              <option value="c4-standard-8">c4-standard-8 (Intel Compute v4)</option>
              <option value="c4a-standard-4">c4a-standard-4 (Axion ARM v4)</option>
              <option value="c4d-standard-8">c4d-standard-8 (AMD Turin v4)</option>
            </select>
          </div>
          <div class="field"><label>VM Name</label><input id="cliVm" value="app-node-1" /></div>
          <div class="field"><label>GCS Bucket Name</label><input id="cliBucket" value="acme-datalake-us" /></div>
          <div class="field"><label>BigQuery Dataset</label><input id="cliDs" value="analytics_prod" /></div>
        </div>
      </div>

      <div id="cliOut" class="card"></div>
    `;

    function build() {
      const p = document.getElementById("cliProj").value.trim() || "my-gcp-project";
      const z = document.getElementById("cliZone").value.trim() || "us-central1-a";
      const reg = z.replace(/-[a-z]$/, "");
      const m = document.getElementById("cliMach").value;
      const vm = document.getElementById("cliVm").value.trim() || "app-node-1";
      const b = document.getElementById("cliBucket").value.trim() || "acme-datalake-us";
      const ds = document.getElementById("cliDs").value.trim() || "analytics_prod";

      const snippets = [
        {
          title: "1. Compute Engine: Private v4 VM + Hyperdisk Balanced + IAP SSH",
          cmd: `gcloud config set project ${p}\ngcloud compute instances create ${vm} \\\n  --zone=${z} \\\n  --machine-type=${m} \\\n  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30 \\\n  --no-address \\\n  --shielded-secure-boot\n\n# SSH without a public IP:\ngcloud compute ssh ${vm} --zone=${z} --tunnel-through-iap`
        },
        {
          title: "2. Cloud Storage: Secure Bucket (UBLA + Hierarchical Namespace) + Sync",
          cmd: `gcloud storage buckets create gs://${b} \\\n  --project=${p} \\\n  --location=${reg} \\\n  --uniform-bucket-level-access \\\n  --enable-hierarchical-namespace\n\ngcloud storage cp -r ./data gs://${b}/raw/\ngcloud storage du -s --readable-sizes gs://${b}/`
        },
        {
          title: "3. BigQuery: Create Dataset, Dry-Run Cost Check & Switch to Physical Storage",
          cmd: `bq mk --dataset --location=US ${p}:${ds}\nbq query --use_legacy_sql=false --dry_run \\\n  'SELECT COUNT(*) FROM \`${p}.${ds}.events\` WHERE event_date = "2026-12-01"'\nbq update --storage_billing_model=PHYSICAL ${p}:${ds}`
        }
      ];

      document.getElementById("cliOut").innerHTML = snippets
        .map((s, idx) => {
          const cid = `cli_cmd_${idx}`;
          return `<h3 style="margin-top:${idx ? "20px" : "0"};">${s.title}</h3><div class="code-wrap"><button class="copy-btn" data-copy="${cid}">Copy</button><pre><code id="${cid}">${escapeHtml(s.cmd)}</code></pre></div>`;
        })
        .join("");

      document.querySelectorAll("#cliOut .copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const codeEl = document.getElementById(btn.dataset.copy);
          navigator.clipboard?.writeText(codeEl.textContent);
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = "Copy"), 1300);
        });
      });
    }

    ["cliProj", "cliZone", "cliMach", "cliVm", "cliBucket", "cliDs"].forEach((id) =>
      document.getElementById(id).addEventListener("input", build)
    );
    build();
  }

  function renderQuiz() {
    const questions = data.quiz;
    const total = questions.length;
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = questions.filter((q, idx) => state.quizAnswers[idx] === q.answer).length;
    const q = questions[state.quizIndex];
    const picked = state.quizAnswers[state.quizIndex];

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill yellow">Score: ${correctCount} / ${answeredCount} answered (${total} total)</span>
        <h1>🧠 GCP Mastery Quiz & Flashcards</h1>
        <p>Test your knowledge across Serverless, Compute Engine v4, Cloud Storage, BigQuery, Vertex AI, and Multi-Cloud TCO.</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.quizMode === "quiz" ? "active" : ""}" id="modeQuiz">Multiple-Choice Quiz</button>
        <button class="tab-btn ${state.quizMode === "flashcards" ? "active" : ""}" id="modeCards">Flashcard Mode</button>
        <button class="btn-ghost" id="resetQuizBtn">Reset Score</button>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill">${q.module} · ${q.level}</span>
          <span style="font-size:0.85rem;color:var(--muted);">Question ${state.quizIndex + 1} of ${total}</span>
        </div>

        ${
          state.quizMode === "quiz"
            ? `
          <h3 style="margin-top:6px;">${escapeHtml(q.q)}</h3>
          <div>
            ${q.options
              .map((opt, idx) => {
                let cls = "quiz-opt";
                if (picked !== undefined) {
                  if (idx === q.answer) cls += " correct";
                  else if (idx === picked) cls += " wrong";
                }
                return `<button class="${cls}" data-opt="${idx}">${escapeHtml(opt)}</button>`;
              })
              .join("")}
          </div>
          ${
            picked !== undefined
              ? `<div class="alert ${picked === q.answer ? "tip" : "warning"}" style="margin-top:14px;">
                  <strong>${picked === q.answer ? "Correct!" : "Not quite."}</strong> ${escapeHtml(q.explain)}
                </div>`
              : ""
          }
        `
            : `
          <div style="padding:20px;border:1px dashed var(--border);border-radius:12px;background:var(--surface-2);cursor:pointer;" id="flashCard">
            <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">${state.flippedCard ? "ANSWER" : "QUESTION (Click to flip)"}</div>
            <h3 style="margin:0;">${escapeHtml(state.flippedCard ? q.options[q.answer] : q.q)}</h3>
            ${state.flippedCard ? `<p style="margin-top:10px;color:var(--muted);">${escapeHtml(q.explain)}</p>` : ""}
          </div>
        `
        }

        <div style="display:flex;justify-content:space-between;margin-top:18px;">
          <button class="btn-ghost" id="prevQ" ${state.quizIndex === 0 ? "disabled" : ""}>← Previous</button>
          <button class="btn-primary" id="nextQ">${state.quizIndex === total - 1 ? "Finish / Back to 1" : "Next →"}</button>
        </div>
      </div>
    `;

    document.getElementById("modeQuiz").addEventListener("click", () => {
      state.quizMode = "quiz";
      renderQuiz();
    });
    document.getElementById("modeCards").addEventListener("click", () => {
      state.quizMode = "flashcards";
      state.flippedCard = false;
      renderQuiz();
    });
    document.getElementById("resetQuizBtn").addEventListener("click", () => {
      state.quizAnswers = {};
      localStorage.removeItem(STORAGE_KEY_QUIZ);
      state.quizIndex = 0;
      renderQuiz();
    });

    if (state.quizMode === "quiz") {
      el.main.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quizAnswers[state.quizIndex] = Number(btn.dataset.opt);
          localStorage.setItem(STORAGE_KEY_QUIZ, JSON.stringify(state.quizAnswers));
          renderQuiz();
        });
      });
    } else {
      document.getElementById("flashCard").addEventListener("click", () => {
        state.flippedCard = !state.flippedCard;
        renderQuiz();
      });
    }

    document.getElementById("prevQ").addEventListener("click", () => {
      if (state.quizIndex > 0) {
        state.quizIndex--;
        state.flippedCard = false;
        renderQuiz();
      }
    });
    document.getElementById("nextQ").addEventListener("click", () => {
      state.quizIndex = (state.quizIndex + 1) % total;
      state.flippedCard = false;
      renderQuiz();
    });
  }

  // Global Search
  el.searchInput.addEventListener("input", () => {
    const q = el.searchInput.value.trim().toLowerCase();
    if (q.length < 2) {
      el.searchResults.classList.add("hidden");
      return;
    }
    const hits = [];
    for (const m of curriculum) {
      const idx = m.markdown.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const start = Math.max(0, idx - 45);
        const snippet = m.markdown.slice(start, start + 140).replace(/\n/g, " ");
        hits.push({ id: m.id, title: m.title, snippet });
      }
    }
    if (!hits.length) {
      el.searchResults.innerHTML = `<div class="search-item"><div class="search-item-snippet">No matches found for "${escapeHtml(q)}"</div></div>`;
    } else {
      el.searchResults.innerHTML = hits
        .map(
          (h) => `
          <div class="search-item" data-hit="${h.id}">
            <div class="search-item-title">${escapeHtml(h.title)}</div>
            <div class="search-item-snippet">...${escapeHtml(h.snippet)}...</div>
          </div>`
        )
        .join("");
      el.searchResults.querySelectorAll("[data-hit]").forEach((item) => {
        item.addEventListener("click", () => {
          state.view = "module";
          state.moduleId = item.dataset.hit;
          state.levelFilter = "all";
          el.searchResults.classList.add("hidden");
          render();
        });
      });
    }
    el.searchResults.classList.remove("hidden");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".topbar-search")) el.searchResults.classList.add("hidden");
  });

  // Sidebar view switches
  document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.view = btn.dataset.view;
      render();
    });
  });

  // Theme toggle
  el.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    document.body.setAttribute("data-theme", state.theme);
    localStorage.setItem(STORAGE_KEY_THEME, state.theme);
    el.themeToggle.textContent = state.theme === "light" ? "🌙 Theme" : "☀️ Theme";
  });

  function render() {
    renderProgress();
    renderSidebar();
    if (state.view === "dashboard") renderDashboard();
    else if (state.view === "module") renderModule();
    else if (state.view === "v4-finder") renderV4Finder();
    else if (state.view === "calculator") renderCalculator();
    else if (state.view === "cli-builder") renderCliBuilder();
    else if (state.view === "quiz") renderQuiz();
  }

  render();
})();
