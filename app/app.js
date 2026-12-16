(() => {
  const curriculum = window.GCP_CURRICULUM || [];
  const data = window.GCP_INTERACTIVE_DATA || { machines: [], quiz: [] };

  const STORAGE_KEY_DONE = "gcp_mastery_done_v1";
  const STORAGE_KEY_THEME = "gcp_mastery_theme_v1";
  const STORAGE_KEY_QUIZ = "gcp_mastery_quiz_v1";

  function safeStorageGet(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }

  function safeStorageRemove(key) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }

  function safeJsonParse(raw, fallback) {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  const savedDone = safeJsonParse(safeStorageGet(STORAGE_KEY_DONE, "[]"), []);
  const savedQuiz = safeJsonParse(safeStorageGet(STORAGE_KEY_QUIZ, "{}"), {});
  const savedTheme = safeStorageGet(STORAGE_KEY_THEME, "light") === "dark" ? "dark" : "light";

  let state = {
    view: "dashboard", // dashboard | module | v4-finder | calculator | cli-builder | quiz
    moduleId: curriculum[0]?.id || "01-foundations",
    levelFilter: "all",
    pendingAnchor: "",
    machineQuery: "",
    calcTab: "compute",
    quizIndex: 0,
    quizMode: "quiz", // quiz | flashcards
    flippedCard: false,
    quizAnswers: Array.isArray(savedQuiz) ? {} : savedQuiz,
    doneModules: new Set(Array.isArray(savedDone) ? savedDone : []),
    theme: savedTheme
  };

  const el = {
    moduleNav: document.getElementById("moduleNav"),
    main: document.getElementById("mainContent"),
    searchInput: document.getElementById("globalSearch"),
    searchResults: document.getElementById("searchResults"),
    progressText: document.getElementById("progressText"),
    progressFill: document.getElementById("progressFill"),
    themeToggle: document.getElementById("themeToggle"),
    brandHome: document.getElementById("brandHome"),
    menuToggle: document.getElementById("menuToggle"),
    sidebar: document.getElementById("sidebar"),
    sidebarClose: document.getElementById("sidebarClose"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop")
  };

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.body.setAttribute("data-theme", state.theme);
    el.themeToggle.textContent = state.theme === "light" ? "🌙 Theme" : "☀️ Theme";
    el.themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
  }

  applyTheme(state.theme);

  function setMobileMenu(open) {
    if (!el.sidebar || !el.sidebarBackdrop || !el.menuToggle) return;
    el.sidebar.classList.toggle("open", open);
    el.sidebarBackdrop.classList.toggle("hidden", !open);
    el.menuToggle.setAttribute("aria-expanded", String(open));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugifyHeading(text) {
    return String(text)
      .replace(/`([^`]*)`/g, "$1")
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/ /g, "-");
  }

  async function copyToClipboard(text, btn) {
    let ok = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }

    const orig = btn.dataset.origLabel || btn.textContent;
    btn.dataset.origLabel = orig;
    btn.textContent = ok ? "Copied!" : "Copy failed";
    setTimeout(() => {
      btn.textContent = orig;
    }, 1400);
  }

  // URL hash state routing
  const VALID_VIEWS = new Set(["dashboard", "v4-finder", "calculator", "cli-builder", "quiz"]);

  function buildHash() {
    if (state.view === "dashboard") return "#/";
    if (state.view === "module") {
      return state.pendingAnchor
        ? `#/module/${encodeURIComponent(state.moduleId)}/${encodeURIComponent(state.pendingAnchor)}`
        : `#/module/${encodeURIComponent(state.moduleId)}`;
    }
    return `#/${state.view}`;
  }

  function syncHash() {
    const next = buildHash();
    if (window.location.hash !== next) {
      try {
        history.replaceState(null, "", next);
      } catch {
        window.location.hash = next;
      }
    }
  }

  function applyRouteFromHash() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "");
    if (!raw) {
      state.view = "dashboard";
      return;
    }
    const parts = raw.split("/").map((p) => {
      try {
        return decodeURIComponent(p);
      } catch {
        return p;
      }
    });
    if (parts[0] === "module" && parts[1]) {
      const mod = curriculum.find((m) => m.id === parts[1]);
      if (mod) {
        state.view = "module";
        state.moduleId = mod.id;
        state.levelFilter = "all";
        state.pendingAnchor = parts[2] || "";
        return;
      }
    }
    if (VALID_VIEWS.has(parts[0])) {
      state.view = parts[0];
      state.pendingAnchor = "";
      return;
    }
    state.view = "dashboard";
  }

  function navigate(view, opts = {}) {
    state.view = view;
    if (opts.moduleId) state.moduleId = opts.moduleId;
    if (opts.levelFilter !== undefined) state.levelFilter = opts.levelFilter;
    state.pendingAnchor = opts.anchor || "";
    if (opts.machineQuery !== undefined) state.machineQuery = opts.machineQuery;
    setMobileMenu(false);
    syncHash();
    render();
    if (!state.pendingAnchor) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  function saveDone() {
    safeStorageSet(STORAGE_KEY_DONE, JSON.stringify([...state.doneModules]));
    renderProgress();
    renderSidebar();
  }

  function renderProgress() {
    const total = curriculum.length;
    const count = [...state.doneModules].filter((id) => curriculum.some((m) => m.id === id)).length;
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
          <button class="nav-item ${active ? "active" : ""} ${done ? "done" : ""}" type="button" data-module="${escapeHtml(m.id)}">
            <span>${escapeHtml(m.badge === "Roadmap" ? "🗺️ Roadmap" : `${m.badge}. ${m.shortTitle}`)}</span>
            <span class="nav-badge">${done ? "✓" : `${m.readMinutes}m`}</span>
          </button>
        `;
      })
      .join("");

    el.moduleNav.querySelectorAll("button[data-module]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate("module", { moduleId: btn.dataset.module, levelFilter: "all" });
      });
    });
  }

  // Lightweight GFM Markdown Renderer
  function formatInline(text) {
    let s = escapeHtml(text);
    // Code spans first (protects contents from markdown and $ replacement)
    const codeTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${code}</code>`);
      return `@@CODE_${idx}@@`;
    });
    // Links
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      const cleanHref = href.trim();
      const mdMatch = cleanHref.match(/^(?:\.\/)?([^#]+\.md)(?:#(.+))?$/);
      if (mdMatch) {
        const fileName = mdMatch[1];
        const anchor = mdMatch[2] || "";
        const mod = curriculum.find((m) => m.file === fileName);
        if (mod) {
          return `<a href="#/module/${encodeURIComponent(mod.id)}${anchor ? `/${encodeURIComponent(anchor)}` : ""}" class="internal-mod-link" data-mod="${escapeHtml(mod.id)}" data-anchor="${escapeHtml(anchor)}">${label}</a>`;
        }
      }
      if (cleanHref === "./app/index.html" || cleanHref === "app/index.html") {
        return `<a href="#/" class="internal-home-link">${label}</a>`;
      }
      if (cleanHref.startsWith("#")) {
        const anchor = cleanHref.slice(1);
        return `<a href="${cleanHref}" class="internal-anchor-link" data-anchor="${escapeHtml(anchor)}">${label}</a>`;
      }
      if (/^https?:\/\//i.test(cleanHref)) {
        return `<a href="${cleanHref}" target="_blank" rel="noopener noreferrer">${label}</a>`;
      }
      return `<a href="${cleanHref}">${label}</a>`;
    });
    // Bold + Italic
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/\\(\$)/g, "$1");
    // Restore code tokens safely via function callback (avoids $& / $$ expansion)
    s = s.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeTokens[Number(idx)] ?? "");
    return s;
  }

  const LEVEL_MATCHERS = {
    noob: /level 0|noob|layman|prerequisite|vocabulary/i,
    arch: /level 1|under the hood|architecture|rosetta/i,
    features: /level 2|feature|classes|locations|pricing|ecosystem|security|storage|tpu|v4/i,
    expert: /level 3|expert|cost|cli|python|sdk|trap|scenario|case study/i,
    check: /level 4|matrix|self-check|quiz|decision/i
  };

  function getAvailableLevels(md) {
    const headings = [...md.matchAll(/^##\s+(.+)$/gm)].map((h) => h[1]);
    return Object.entries(LEVEL_MATCHERS)
      .filter(([, rx]) => headings.some((h) => rx.test(h)))
      .map(([k]) => k);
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

    const rx = LEVEL_MATCHERS[level];
    const matched = rx ? sections.filter((s) => rx.test(s.heading)) : [];
    if (!matched.length) {
      return `${intro.join("\n")}\n\n> [!NOTE]\n> No sections matched this exact filter in this module. Switch back to **All Levels** to read everything.`;
    }
    return `${intro.slice(0, 12).join("\n")}\n\n${matched.map((s) => s.lines.join("\n")).join("\n\n")}`;
  }

  function splitTableRow(row) {
    const trimmed = row.trim().replace(/^\|/, "").replace(/\|$/, "");
    const cells = [];
    let current = "";
    let inCode = false;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (ch === "\\" && i + 1 < trimmed.length && trimmed[i + 1] === "|") {
        current += "|";
        i++;
      } else if (ch === "`") {
        inCode = !inCode;
        current += ch;
      } else if (ch === "|" && !inCode) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  }

  function isTableStart(lines, idx) {
    return (
      idx + 1 < lines.length &&
      lines[idx].includes("|") &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[idx + 1])
    );
  }

  function isListLine(line) {
    return /^(\s*)(?:([-*])|(\d+)\.)\s+(.*)$/.exec(line);
  }

  function renderListBlock(lines, startIdx) {
    const firstMatch = isListLine(lines[startIdx]);
    const baseIndent = firstMatch[1].length;
    const isOrdered = Boolean(firstMatch[3]);
    const tag = isOrdered ? "ol" : "ul";
    let html = `<${tag}>`;
    let i = startIdx;

    while (i < lines.length) {
      const line = lines[i];
      if (line.trim() === "") break;

      const match = isListLine(line);
      if (!match) break;

      const indent = match[1].length;
      const itemOrdered = Boolean(match[3]);
      if (indent < baseIndent) break;
      if (indent === baseIndent && itemOrdered !== isOrdered) break;
      if (indent > baseIndent) break;

      let content = match[4];
      i++;

      const nestedChunks = [];
      while (i < lines.length) {
        const next = lines[i];
        if (next.trim() === "") break;
        const nextMatch = isListLine(next);
        if (nextMatch) {
          const nextIndent = nextMatch[1].length;
          if (nextIndent > baseIndent) {
            const sub = renderListBlock(lines, i);
            nestedChunks.push(sub.html);
            i = sub.nextIdx;
            continue;
          }
          break;
        }
        const nextLead = (next.match(/^(\s*)/) || ["", ""])[1].length;
        if (nextLead > baseIndent && !next.trim().startsWith("```")) {
          content += " " + next.trim();
          i++;
          continue;
        }
        break;
      }

      html += `<li>${formatInline(content)}${nestedChunks.join("")}</li>`;
    }

    html += `</${tag}>`;
    return { html, nextIdx: i };
  }

  function renderDiagramNode(label, isSource) {
    const parts = String(label).split("\\n").map((p) => p.trim()).filter(Boolean);
    const title = parts[0] || label;
    const subs = parts.slice(1);
    return `<span class="diagram-node${isSource ? " source" : ""}"><span class="diagram-node-title">${escapeHtml(title)}</span>${
      subs.length ? `<span class="diagram-node-sub">${subs.map(escapeHtml).join(" · ")}</span>` : ""
    }</span>`;
  }

  function renderMermaidDiagram(codeText) {
    const nodes = {};
    const nodeRx = /([A-Za-z0-9_]+)\["([^"]+)"\]/g;
    let m;
    while ((m = nodeRx.exec(codeText)) !== null) {
      nodes[m[1]] = m[2];
    }

    const groups = [];
    const groupMap = new Map();
    for (const rawLine of codeText.split("\n")) {
      const eMatch = rawLine.match(
        /([A-Za-z0-9_]+)(?:\["[^"]+"\])?\s*-->(?:\|([^|]+)\|)?\s*([A-Za-z0-9_]+)(?:\["[^"]+"\])?/
      );
      if (!eMatch) continue;
      const fromId = eMatch[1];
      const edgeLabel = eMatch[2] ? eMatch[2].trim() : "";
      const toId = eMatch[3];
      if (!groupMap.has(fromId)) {
        const g = { fromId, fromLabel: nodes[fromId] || fromId, targets: [] };
        groupMap.set(fromId, g);
        groups.push(g);
      }
      groupMap.get(fromId).targets.push({
        label: edgeLabel,
        toLabel: nodes[toId] || toId
      });
    }

    if (!groups.length) {
      return `<div class="diagram-box"><div class="diagram-title">Architecture Flow</div><pre style="margin:0;">${escapeHtml(codeText)}</pre></div>`;
    }

    return `<div class="diagram-box"><div class="diagram-title">Architecture Flow</div><div class="diagram-groups">${groups
      .map(
        (g) => `
        <div class="diagram-group">
          <div>${renderDiagramNode(g.fromLabel, true)}</div>
          <div class="diagram-targets">
            ${g.targets
              .map(
                (t) => `
              <div class="diagram-target-row">
                <span class="diagram-arrow" aria-hidden="true">→</span>
                ${t.label ? `<span class="diagram-edge-label">${escapeHtml(t.label)}</span><span class="diagram-arrow" aria-hidden="true">→</span>` : ""}
                ${renderDiagramNode(t.toLabel, false)}
              </div>`
              )
              .join("")}
          </div>
        </div>`
      )
      .join("")}</div></div>`;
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
          html += renderMermaidDiagram(codeText);
        } else {
          const id = `code_${Math.random().toString(36).slice(2, 9)}`;
          html += `<div class="code-wrap"><button class="copy-btn" type="button" data-copy="${id}">Copy</button><pre><code id="${id}">${escapeHtml(codeText)}</code></pre></div>`;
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
      if (isTableStart(lines, i)) {
        const headers = splitTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
          rows.push(splitTableRow(lines[i]));
          i++;
        }
        html += `<div class="table-wrap"><table><thead><tr>${headers
          .map((h) => `<th>${formatInline(h)}</th>`)
          .join("")}</tr></thead><tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${formatInline(c)}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`;
        continue;
      }

      // Headings
      const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        const text = hMatch[2].trim();
        const slug = slugifyHeading(text);
        html += `<h${lvl} id="${escapeHtml(slug)}">${formatInline(text)}</h${lvl}>`;
        i++;
        continue;
      }

      // Horizontal Rule
      if (/^---+$/.test(line.trim())) {
        html += "<hr/>";
        i++;
        continue;
      }

      // Lists (nested ul / ol)
      if (isListLine(line)) {
        const listResult = renderListBlock(lines, i);
        html += listResult.html;
        i = listResult.nextIdx;
        continue;
      }

      if (line.trim() === "") {
        i++;
        continue;
      }

      // Paragraph
      const pLines = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !lines[i].startsWith("#") &&
        !lines[i].startsWith(">") &&
        !lines[i].trim().startsWith("```") &&
        !/^---+$/.test(lines[i].trim()) &&
        !isListLine(lines[i]) &&
        !isTableStart(lines, i)
      ) {
        pLines.push(lines[i]);
        i++;
      }
      html += `<p>${formatInline(pLines.join(" "))}</p>`;
    }
    return html;
  }

  function scrollToAnchor(anchorId) {
    if (!anchorId) return false;
    const target = document.getElementById(anchorId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    }
    return false;
  }

  // Views
  function renderDashboard() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Noob → Expert Interactive Learning Studio</span>
        <h1>Master Google Cloud Platform</h1>
        <p>Learn Compute Engine (including <strong>v4 / 4-series machines &amp; TPU v4</strong>), Cloud Storage, BigQuery, Vertex AI, and Serverless architectures from zero-jargon analogies to multi-cloud TCO math and hands-on CLI labs.</p>
      </div>

      <h2>Interactive Engineering Tools</h2>
      <div class="grid-2" style="margin-bottom: 26px;">
        <div class="card clickable" data-jump="v4-finder" role="button" tabindex="0">
          <span class="pill">Interactive Wizard</span>
          <h3>⚙️ v4 Machine &amp; Service Finder</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Pick the exact v4 CPU/Memory/GPU/TPU family (N4, C4, C4A, C4D, M4, X4, H4D, A4, TPU) + Hyperdisk + CUD strategy for any workload.</p>
        </div>
        <div class="card clickable" data-jump="calculator" role="button" tabindex="0">
          <span class="pill green">TCO Math</span>
          <h3>💰 Multi-Cloud Cost Calculator</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Compare GCP vs AWS vs Azure across Compute, Storage + Egress, BigQuery vs Redshift vs Snowflake, and Vertex AI GenAI.</p>
        </div>
        <div class="card clickable" data-jump="cli-builder" role="button" tabindex="0">
          <span class="pill">Productivity</span>
          <h3>⌨️ CLI Command Builder</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Generate copy-ready <code>gcloud compute</code>, <code>gcloud storage</code>, and <code>bq</code> commands customized to your Project &amp; names.</p>
        </div>
        <div class="card clickable" data-jump="quiz" role="button" tabindex="0">
          <span class="pill yellow">${data.quiz.length} Questions</span>
          <h3>🧠 Mastery Quiz &amp; Flashcards</h3>
          <p style="color:var(--muted);font-size:0.9rem;">Test your understanding from Noob to Staff Architect with instant explanations and score tracking.</p>
        </div>
      </div>

      <h2>Curriculum Modules</h2>
      <div class="grid-3">
        ${curriculum
          .map((m) => {
            const done = state.doneModules.has(m.id);
            return `
              <div class="card clickable" data-open-mod="${escapeHtml(m.id)}" role="button" tabindex="0">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span class="pill ${done ? "green" : ""}">${done ? "✓ Completed" : escapeHtml(m.level)}</span>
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
      const go = () => navigate(c.dataset.jump);
      c.addEventListener("click", go);
      c.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });

    el.main.querySelectorAll("[data-open-mod]").forEach((c) => {
      const go = () => navigate("module", { moduleId: c.dataset.openMod, levelFilter: "all" });
      c.addEventListener("click", go);
      c.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          go();
        }
      });
    });
  }

  function renderModule() {
    const mod = curriculum.find((m) => m.id === state.moduleId) || curriculum[0];
    if (!mod) return;
    const done = state.doneModules.has(mod.id);
    const available = new Set(getAvailableLevels(mod.markdown));
    if (state.levelFilter !== "all" && !available.has(state.levelFilter)) {
      state.levelFilter = "all";
    }
    const filteredMd = filterMarkdownByLevel(mod.markdown, state.levelFilter);

    const allFilters = [
      ["all", "All Levels"],
      ["noob", "Level 0: Noob"],
      ["arch", "Level 1: Architecture"],
      ["features", "Level 2: Features"],
      ["expert", "Level 3: Expert"],
      ["check", "Level 4: Decision/Quiz"]
    ];
    const visibleFilters = allFilters.filter(([k]) => k === "all" || available.has(k));

    el.main.innerHTML = `
      <div class="reader-toolbar">
        <div class="filter-pills">
          ${
            visibleFilters.length > 1
              ? visibleFilters
                  .map(
                    ([k, lbl]) =>
                      `<button class="filter-pill ${state.levelFilter === k ? "active" : ""}" type="button" data-lvl="${k}">${lbl}</button>`
                  )
                  .join("")
              : `<span class="pill">${escapeHtml(mod.level)} · ${mod.readMinutes} min read</span>`
          }
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button id="toggleDoneBtn" type="button" class="${done ? "btn-primary" : "btn-ghost"}">
            ${done ? "✓ Completed" : "Mark Module Complete"}
          </button>
        </div>
      </div>

      <article class="md-body">${renderMarkdown(filteredMd)}</article>
    `;

    el.main.querySelectorAll(".filter-pill").forEach((b) => {
      b.addEventListener("click", () => {
        state.levelFilter = b.dataset.lvl;
        state.pendingAnchor = "";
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
        navigate("module", {
          moduleId: a.dataset.mod,
          levelFilter: "all",
          anchor: a.dataset.anchor || ""
        });
      });
    });

    el.main.querySelectorAll(".internal-home-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        navigate("dashboard");
      });
    });

    el.main.querySelectorAll(".internal-anchor-link").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const anchor = a.dataset.anchor;
        if (!scrollToAnchor(anchor) && state.levelFilter !== "all") {
          state.levelFilter = "all";
          state.pendingAnchor = anchor;
          renderModule();
        }
      });
    });

    el.main.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const codeEl = document.getElementById(btn.dataset.copy);
        if (codeEl) copyToClipboard(codeEl.textContent, btn);
      });
    });

    if (state.pendingAnchor) {
      const targetAnchor = state.pendingAnchor;
      state.pendingAnchor = "";
      requestAnimationFrame(() => scrollToAnchor(targetAnchor));
    }
  }

  function renderV4Finder() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Compute Engine &amp; AI Silicon Advisor</span>
        <h1>⚙️ v4 Machine &amp; Service Finder</h1>
        <p>Answer 3 quick questions to pick the optimal GCP compute family (Cloud Run, N4, C4, C4A, C4D, M4, X4, H4D, A4, or Cloud TPU), matching Hyperdisk tier, and discount lever.</p>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="control-grid">
          <div class="field">
            <label for="wfType">1. Workload Type</label>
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
            <label for="wfPattern">2. Traffic / Uptime Pattern</label>
            <select id="wfPattern">
              <option value="steady">Steady 24/7 Production</option>
              <option value="spiky">Spiky / Unpredictable / Idle Overnight</option>
              <option value="batch">Fault-Tolerant Batch / Training</option>
            </select>
          </div>
          <div class="field">
            <label for="machineSearch">3. Filter Matrix Below</label>
            <input id="machineSearch" type="search" value="${escapeHtml(state.machineQuery)}" placeholder="Filter by N4, ARM, RAM, TPU, Hyperdisk..." />
          </div>
        </div>
        <div id="finderResult" class="alert tip"></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0;">Complete 4-Series &amp; AI Silicon Matrix</h3>
        <div class="table-wrap">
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
      const discount =
        p === "steady"
          ? "1-Yr or 3-Yr Compute Flexible / Resource CUD (up to ~37–55%+ off; remember 4-series gets NO automatic SUD!)"
          : p === "batch"
          ? "Spot VMs (60–91% off!) with GCS checkpointing / shutdown scripts"
          : t === "stateless"
          ? "Scale-to-zero pay-per-request (or Instance Schedules to stop dev VMs overnight)"
          : "Consider Cloud Run if containerizable, or Instance Schedules to stop VMs off-hours";

      document.getElementById("finderResult").innerHTML = `
        <strong>Recommended Compute:</strong> ${escapeHtml(r.pick)}<br/>
        <strong>Storage:</strong> ${escapeHtml(r.disk)}<br/>
        <strong>Cost Strategy:</strong> ${escapeHtml(discount)}<br/>
        <strong>Why:</strong> ${escapeHtml(r.why)}
      `;
    }

    function renderTable() {
      const q = document.getElementById("machineSearch").value.trim().toLowerCase();
      state.machineQuery = q;
      const rows = data.machines.filter((m) =>
        Object.values(m).join(" ").toLowerCase().includes(q)
      );
      const tbody = document.querySelector("#machineTable tbody");
      if (!rows.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No machine families match "${escapeHtml(q)}". Try N4, C4A, Hyperdisk, ARM, or TPU.</td></tr>`;
        return;
      }
      tbody.innerHTML = rows
        .map(
          (m) => `
          <tr>
            <td style="border:1px solid var(--border);padding:8px;"><strong>${escapeHtml(m.series)}</strong></td>
            <td style="border:1px solid var(--border);padding:8px;">${escapeHtml(m.category)}</td>
            <td style="border:1px solid var(--border);padding:8px;">${escapeHtml(m.arch)}</td>
            <td style="border:1px solid var(--border);padding:8px;">${escapeHtml(m.maxScale)}</td>
            <td style="border:1px solid var(--border);padding:8px;">${escapeHtml(m.disk)}</td>
            <td style="border:1px solid var(--border);padding:8px;">SUD: ${escapeHtml(m.sud)}<br/>CUD: ${escapeHtml(m.cud)}</td>
            <td style="border:1px solid var(--border);padding:8px;">${escapeHtml(m.bestFor)}<br/><em style="color:var(--muted);">${escapeHtml(m.layman)}</em></td>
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

  function clampNumber(raw, min, max, fallback) {
    const num = Number(raw);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function renderCalculator() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill green">Interactive TCO Estimator (US Benchmark Rates)</span>
        <h1>💰 Multi-Cloud Cost Calculator</h1>
        <p>Adjust sliders and inputs to compare monthly costs across <strong>Google Cloud, AWS, Azure</strong> (plus Snowflake &amp; Cloudflare R2).</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.calcTab === "compute" ? "active" : ""}" type="button" data-tab="compute">1. Compute VMs</button>
        <button class="tab-btn ${state.calcTab === "storage" ? "active" : ""}" type="button" data-tab="storage">2. Object Storage + Egress</button>
        <button class="tab-btn ${state.calcTab === "dw" ? "active" : ""}" type="button" data-tab="dw">3. Data Warehouse</button>
        <button class="tab-btn ${state.calcTab === "ai" ? "active" : ""}" type="button" data-tab="ai">4. Vertex AI GenAI</button>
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
            <strong>${escapeHtml(it.label)}</strong>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(3, (it.cost / max) * 100)}%;background:${it.color};"></div></div>
            <strong style="text-align:right;">$${it.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</strong>
          </div>`
        )
        .join("");
    };

    const bindInputs = (ids, fn) => {
      ids.forEach((id) => {
        const node = document.getElementById(id);
        node.addEventListener("input", fn);
        node.addEventListener("change", fn);
      });
    };

    if (state.calcTab === "compute") {
      body.innerHTML = `
        <h3 style="margin-top:0;">8-vCPU / 32GB VM Fleet Monthly Estimate</h3>
        <div class="control-grid">
          <div class="field"><label for="cVms">Number of VMs</label><input id="cVms" type="number" min="1" max="10000" value="10" /></div>
          <div class="field"><label for="cHrs">Hours / Day</label><input id="cHrs" type="number" min="0" max="24" value="24" /></div>
          <div class="field"><label for="cDisc">Commitment Tier</label>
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
        const n = clampNumber(document.getElementById("cVms").value, 0, 10000, 10);
        const hrs = clampNumber(document.getElementById("cHrs").value, 0, 24, 24) * 30.4167;
        const mult = Number(document.getElementById("cDisc").value) || 1;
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
      bindInputs(["cVms", "cHrs", "cDisc"], calc);
      calc();
    } else if (state.calcTab === "storage") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Object Storage + Internet Egress Estimator</h3>
        <div class="control-grid">
          <div class="field"><label for="sHot">Hot Storage (TB)</label><input id="sHot" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="sCold">Cold Storage (TB)</label><input id="sCold" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="sEg">Internet Egress (TB/mo)</label><input id="sEg" type="number" min="0" max="100000" value="10" /></div>
        </div>
        <div id="sChart"></div>
      `;
      const calc = () => {
        const hot = clampNumber(document.getElementById("sHot").value, 0, 100000, 0);
        const cold = clampNumber(document.getElementById("sCold").value, 0, 100000, 0);
        const eg = clampNumber(document.getElementById("sEg").value, 0, 100000, 0);
        const gcpEg = eg * 1000 * 0.12;
        const gcp = hot * 1000 * 0.02 + cold * 1000 * 0.004 + gcpEg;
        const aws = hot * 1000 * 0.023 + cold * 1000 * 0.004 + Math.max(0, eg * 1000 - 100) * 0.09;
        const az = hot * 1000 * 0.018 + cold * 1000 * 0.0036 + Math.max(0, eg * 1000 - 100) * 0.087;
        const r2 = (hot + cold) * 1000 * 0.015;
        const egressNote =
          eg > 0
            ? `<div class="alert warning" style="margin-top:14px;"><strong>Egress Trap Alert:</strong> At ${eg.toLocaleString()} TB/mo internet download, GCP Premium Tier egress alone adds <strong>~$${gcpEg.toLocaleString()}/mo</strong>! Front public assets with <strong>Cloud CDN</strong> or use R2 for heavy public media downloads.</div>`
            : `<div class="alert tip" style="margin-top:14px;"><strong>Zero Public Egress:</strong> For internal same-region analytics (e.g., GCS → BigQuery / Vertex AI), data transfer is $0 and cold storage tiers make hyperscalers cheaper than R2!</div>`;
        document.getElementById("sChart").innerHTML =
          renderBars([
            { label: "GCP Cloud Storage", cost: gcp, color: "#4285f4" },
            { label: "AWS S3", cost: aws, color: "#ff9900" },
            { label: "Azure Blob", cost: az, color: "#0078d4" },
            { label: "Cloudflare R2 ($0 egress)", cost: r2, color: "#f38020" }
          ]) + egressNote;
      };
      bindInputs(["sHot", "sCold", "sEg"], calc);
      calc();
    } else if (state.calcTab === "dw") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Data Warehouse Estimator (BigQuery On-Demand vs Editions vs Redshift vs Snowflake)</h3>
        <div class="control-grid">
          <div class="field"><label for="dStor">Stored Data (TB Logical)</label><input id="dStor" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="dScan">Monthly Data Scanned (TiB)</label><input id="dScan" type="number" min="0" max="100000" value="100" /></div>
          <div class="field"><label for="dHrs">BI Active Hours / Day</label><input id="dHrs" type="number" min="0" max="24" value="6" /></div>
          <div class="field"><label for="dComp">BigQuery Compression Ratio</label>
            <select id="dComp">
              <option value="1">Logical Billing (1x baseline)</option>
              <option value="4">Physical Billing (4x JSON/log compression)</option>
            </select>
          </div>
        </div>
        <div id="dChart"></div>
      `;
      const calc = () => {
        const stor = clampNumber(document.getElementById("dStor").value, 0, 100000, 0);
        const scan = clampNumber(document.getElementById("dScan").value, 0, 100000, 0);
        const hrsDay = clampNumber(document.getElementById("dHrs").value, 0, 24, 6);
        const comp = Number(document.getElementById("dComp").value) || 1;

        const bqStor = comp > 1 ? ((stor * 1000) / comp) * 0.03 : stor * 1000 * 0.015; // 50/50 active/long-term blend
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
      bindInputs(["dStor", "dScan", "dHrs", "dComp"], calc);
      calc();
    } else {
      body.innerHTML = `
        <h3 style="margin-top:0;">Vertex AI GenAI Token Estimator vs Self-Hosted GPUs</h3>
        <div class="control-grid">
          <div class="field"><label for="aIn">Input Tokens / Month (Millions)</label><input id="aIn" type="number" min="0" max="1000000" value="100" /></div>
          <div class="field"><label for="aOut">Output Tokens / Month (Millions)</label><input id="aOut" type="number" min="0" max="1000000" value="20" /></div>
          <div class="field"><label for="aOpt">Optimization Mode</label>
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
        const inp = clampNumber(document.getElementById("aIn").value, 0, 1000000, 0);
        const out = clampNumber(document.getElementById("aOut").value, 0, 1000000, 0);
        const opt = Number(document.getElementById("aOpt").value) || 1;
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
      bindInputs(["aIn", "aOut", "aOpt"], calc);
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
          <div class="field"><label for="cliProj">Project ID</label><input id="cliProj" value="my-gcp-project" /></div>
          <div class="field"><label for="cliZone">Zone</label><input id="cliZone" value="us-central1-a" /></div>
          <div class="field"><label for="cliMach">v4 Machine Type</label>
            <select id="cliMach">
              <option value="n4-standard-4">n4-standard-4 (General Purpose v4)</option>
              <option value="c4-standard-8">c4-standard-8 (Intel Compute v4)</option>
              <option value="c4a-standard-4">c4a-standard-4 (Axion ARM v4)</option>
              <option value="c4d-standard-8">c4d-standard-8 (AMD Turin v4)</option>
            </select>
          </div>
          <div class="field"><label for="cliVm">VM Name</label><input id="cliVm" value="app-node-1" /></div>
          <div class="field"><label for="cliBucket">GCS Bucket Name</label><input id="cliBucket" value="acme-datalake-us" /></div>
          <div class="field"><label for="cliDs">BigQuery Dataset</label><input id="cliDs" value="analytics_prod" /></div>
        </div>
      </div>

      <div id="cliOut" class="card"></div>
    `;

    function build() {
      const p = document.getElementById("cliProj").value.trim() || "my-gcp-project";
      const z = document.getElementById("cliZone").value.trim() || "us-central1-a";
      const reg = z.replace(/-[a-z]$/, "");
      const m = document.getElementById("cliMach").value;
      const imageFamily = m.startsWith("c4a-") ? "debian-12-arm64" : "debian-12";
      const vm = document.getElementById("cliVm").value.trim() || "app-node-1";
      const b = document.getElementById("cliBucket").value.trim() || "acme-datalake-us";
      const ds = document.getElementById("cliDs").value.trim() || "analytics_prod";

      const snippets = [
        {
          title: "1. Compute Engine: Private v4 VM + Hyperdisk Balanced + IAP SSH",
          cmd: `gcloud config set project ${p}\ngcloud compute instances create ${vm} \\\n  --zone=${z} \\\n  --machine-type=${m} \\\n  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30,image-family=${imageFamily},image-project=debian-cloud \\\n  --no-address \\\n  --shielded-secure-boot\n\n# SSH without a public IP:\ngcloud compute ssh ${vm} --zone=${z} --tunnel-through-iap`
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
          return `<h3 style="margin-top:${idx ? "20px" : "0"};">${escapeHtml(s.title)}</h3><div class="code-wrap"><button class="copy-btn" type="button" data-copy="${cid}">Copy</button><pre><code id="${cid}">${escapeHtml(s.cmd)}</code></pre></div>`;
        })
        .join("");

      document.querySelectorAll("#cliOut .copy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const codeEl = document.getElementById(btn.dataset.copy);
          if (codeEl) copyToClipboard(codeEl.textContent, btn);
        });
      });
    }

    ["cliProj", "cliZone", "cliMach", "cliVm", "cliBucket", "cliDs"].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener("input", build);
      node.addEventListener("change", build);
    });
    build();
  }

  function renderQuiz() {
    const questions = data.quiz;
    if (!questions.length) {
      el.main.innerHTML = `<div class="card"><p>No quiz questions available.</p></div>`;
      return;
    }
    const total = questions.length;
    if (state.quizIndex >= total) state.quizIndex = 0;
    const answeredCount = Object.keys(state.quizAnswers).length;
    const correctCount = questions.filter((q, idx) => state.quizAnswers[idx] === q.answer).length;
    const q = questions[state.quizIndex];
    const picked = state.quizAnswers[state.quizIndex];

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill yellow">Score: ${correctCount} / ${answeredCount} answered (${total} total)</span>
        <h1>🧠 GCP Mastery Quiz &amp; Flashcards</h1>
        <p>Test your knowledge across Serverless, Compute Engine v4, Cloud Storage, BigQuery, Vertex AI, and Multi-Cloud TCO.</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.quizMode === "quiz" ? "active" : ""}" type="button" id="modeQuiz">Multiple-Choice Quiz</button>
        <button class="tab-btn ${state.quizMode === "flashcards" ? "active" : ""}" type="button" id="modeCards">Flashcard Mode</button>
        <button class="btn-ghost" type="button" id="resetQuizBtn">Reset Score</button>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="pill">${escapeHtml(q.module)} · ${escapeHtml(q.level)}</span>
          <span style="font-size:0.85rem;color:var(--muted);">Question ${state.quizIndex + 1} of ${total}</span>
        </div>

        ${
          state.quizMode === "quiz"
            ? `
          <h3 style="margin-top:6px;">${formatInline(q.q)}</h3>
          <div>
            ${q.options
              .map((opt, idx) => {
                let cls = "quiz-opt";
                if (picked !== undefined) {
                  if (idx === q.answer) cls += " correct";
                  else if (idx === picked) cls += " wrong";
                }
                return `<button class="${cls}" type="button" data-opt="${idx}">${formatInline(opt)}</button>`;
              })
              .join("")}
          </div>
          ${
            picked !== undefined
              ? `<div class="alert ${picked === q.answer ? "tip" : "warning"}" style="margin-top:14px;">
                  <strong>${picked === q.answer ? "Correct!" : "Not quite."}</strong> ${formatInline(q.explain)}
                </div>`
              : ""
          }
        `
            : `
          <div class="flashcard-box" id="flashCard" role="button" tabindex="0">
            <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">${state.flippedCard ? "ANSWER" : "QUESTION (Click to flip)"}</div>
            <h3 style="margin:0;">${formatInline(state.flippedCard ? q.options[q.answer] : q.q)}</h3>
            ${state.flippedCard ? `<p style="margin-top:10px;color:var(--muted);">${formatInline(q.explain)}</p>` : ""}
          </div>
        `
        }

        <div style="display:flex;justify-content:space-between;margin-top:18px;">
          <button class="btn-ghost" type="button" id="prevQ" ${state.quizIndex === 0 ? "disabled" : ""}>← Previous</button>
          <button class="btn-primary" type="button" id="nextQ">${state.quizIndex === total - 1 ? "Finish / Back to 1" : "Next →"}</button>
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
      safeStorageRemove(STORAGE_KEY_QUIZ);
      state.quizIndex = 0;
      renderQuiz();
    });

    if (state.quizMode === "quiz") {
      el.main.querySelectorAll("[data-opt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.quizAnswers[state.quizIndex] = Number(btn.dataset.opt);
          safeStorageSet(STORAGE_KEY_QUIZ, JSON.stringify(state.quizAnswers));
          renderQuiz();
        });
      });
    } else {
      const card = document.getElementById("flashCard");
      const flip = () => {
        state.flippedCard = !state.flippedCard;
        renderQuiz();
      };
      card.addEventListener("click", flip);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip();
        }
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

  function findClosestHeadingSlug(markdown, matchIndex) {
    const before = markdown.slice(0, matchIndex);
    const headings = [...before.matchAll(/^#{1,4}\s+(.+)$/gm)];
    if (!headings.length) return "";
    return slugifyHeading(headings[headings.length - 1][1].trim());
  }

  // Global Search
  let currentSearchHits = [];

  function openSearchHit(hit) {
    el.searchResults.classList.add("hidden");
    if (hit.kind === "machine") {
      navigate("v4-finder", { machineQuery: hit.series });
    } else {
      navigate("module", { moduleId: hit.id, levelFilter: "all", anchor: hit.anchor });
    }
  }

  el.searchInput.addEventListener("input", () => {
    const q = el.searchInput.value.trim().toLowerCase();
    if (q.length < 2) {
      currentSearchHits = [];
      el.searchResults.classList.add("hidden");
      return;
    }
    const hits = [];
    for (const m of data.machines) {
      const blob = Object.values(m).join(" ").toLowerCase();
      if (blob.includes(q)) {
        hits.push({
          kind: "machine",
          series: m.series,
          title: `${m.series} — ${m.category}`,
          tag: "v4 Finder",
          snippet: `${m.arch} · ${m.maxScale} · ${m.bestFor}`
        });
      }
    }
    for (const m of curriculum) {
      const idx = m.markdown.toLowerCase().indexOf(q);
      if (idx !== -1) {
        const start = Math.max(0, idx - 45);
        const snippet = m.markdown
          .slice(start, start + 150)
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/\\(\$)/g, "$1")
          .replace(/[*`#>|]/g, "")
          .replace(/\s+/g, " ")
          .trim();
        hits.push({
          kind: "module",
          id: m.id,
          anchor: findClosestHeadingSlug(m.markdown, idx),
          title: m.title,
          tag: m.badge === "Roadmap" ? "Roadmap" : `Module ${m.badge}`,
          snippet
        });
      }
    }
    currentSearchHits = hits.slice(0, 12);

    if (!currentSearchHits.length) {
      el.searchResults.innerHTML = `<div class="search-item"><div class="search-item-snippet">No matches found for "${escapeHtml(q)}"</div></div>`;
    } else {
      el.searchResults.innerHTML = currentSearchHits
        .map(
          (h, idx) => `
          <div class="search-item" role="option" data-hit-idx="${idx}">
            <div class="search-item-head">
              <span class="search-item-title">${escapeHtml(h.title)}</span>
              <span class="search-item-tag">${escapeHtml(h.tag)}</span>
            </div>
            <div class="search-item-snippet">...${escapeHtml(h.snippet)}...</div>
          </div>`
        )
        .join("");
      el.searchResults.querySelectorAll("[data-hit-idx]").forEach((item) => {
        item.addEventListener("click", () => {
          const hit = currentSearchHits[Number(item.dataset.hitIdx)];
          if (hit) openSearchHit(hit);
        });
      });
    }
    el.searchResults.classList.remove("hidden");
  });

  el.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      el.searchResults.classList.add("hidden");
      el.searchInput.blur();
    } else if (e.key === "Enter" && currentSearchHits.length) {
      e.preventDefault();
      openSearchHit(currentSearchHits[0]);
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".topbar-search")) el.searchResults.classList.add("hidden");
  });

  // Brand & Mobile drawer controls
  el.brandHome?.addEventListener("click", () => navigate("dashboard"));
  el.menuToggle?.addEventListener("click", () => {
    setMobileMenu(!el.sidebar.classList.contains("open"));
  });
  el.sidebarClose?.addEventListener("click", () => setMobileMenu(false));
  el.sidebarBackdrop?.addEventListener("click", () => setMobileMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMobileMenu(false);
  });

  // Sidebar view switches
  document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigate(btn.dataset.view);
    });
  });

  // Theme toggle
  el.themeToggle.addEventListener("click", () => {
    applyTheme(state.theme === "light" ? "dark" : "light");
    safeStorageSet(STORAGE_KEY_THEME, state.theme);
  });

  // Hash navigation listener
  window.addEventListener("hashchange", () => {
    applyRouteFromHash();
    render();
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

  applyRouteFromHash();
  render();
})();
