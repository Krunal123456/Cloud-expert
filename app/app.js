(() => {
  const curriculum = window.GCP_CURRICULUM || [];
  const data = window.GCP_INTERACTIVE_DATA || { machines: [], sketches: [], quiz: [] };
  const sketchSvgs = window.GCP_SKETCH_SVGS || {};
  const encyclopedia = window.GCP_PRODUCT_ENCYCLOPEDIA || { products: [], challenges: [] };
  const resourcesData = window.GCP_RESOURCES || { tracks: [], items: [] };
  const simpleGuide = window.GCP_SIMPLE_GUIDE || { pillars: [], extras: [], picker: [], labIntros: {} };
  const cloudCompare = window.GCP_CLOUD_COMPARE || { updatedLabel: "", categories: [], rows: [], whenToPick: [] };
  const modelsData = window.GCP_MODELS_DATA || { updatedLabel: "", categories: [], quickPicks: [], addons: [], models: [] };
  const sketchnoteDeck = window.GCP_SKETCHNOTE_DECK || { title: "GCP Sketchnote Playlist", subtitle: "", episodes: [] };
  const playgroundsApi = window.GCP_PLAYGROUNDS || null;

  const iconsApi = window.GCP_ICONS || null;
  const icon = (name, size = 16, cls = "") =>
    iconsApi && typeof iconsApi.svg === "function" ? iconsApi.svg(name, size, cls) : "";

  const STORAGE_KEY_DONE = "gcp_mastery_done_v1";
  const STORAGE_KEY_THEME = "gcp_mastery_theme_v1";
  const STORAGE_KEY_QUIZ = "gcp_mastery_quiz_v1";
  const STORAGE_KEY_EXPLORER = "gcp_mastery_details_v1";
  const STORAGE_KEY_CHALLENGES = "gcp_mastery_challenges_v1";
  const STORAGE_KEY_NAV = "gcp_mastery_nav_v1";
  const STORAGE_KEY_MODE = "gcp_mastery_mode_v1";
  const STORAGE_KEY_SN_DONE = "gcp_mastery_sketchnotes_v1";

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
  const savedSnDone = safeJsonParse(safeStorageGet(STORAGE_KEY_SN_DONE, "[]"), []);
  const savedQuiz = safeJsonParse(safeStorageGet(STORAGE_KEY_QUIZ, "{}"), {});
  const savedNav = safeJsonParse(safeStorageGet(STORAGE_KEY_NAV, "{}"), {});
  const savedTheme = safeStorageGet(STORAGE_KEY_THEME, "light") === "dark" ? "dark" : "light";
  const savedMode = safeStorageGet(STORAGE_KEY_MODE, "simple") !== "full";

  let state = {
    view: "dashboard", // dashboard | simple | playground | explorer | challenges | resources | sketchbook | module | v4-finder | calculator | cli-builder | quiz
    simpleMode: savedMode,
    snIdx: 0,
    snView: "player", // player | grid
    snTag: "all",
    snCheckOpen: false,
    snDecStep: 0,
    snDecResult: null,
    snDone: new Set(Array.isArray(savedSnDone) ? savedSnDone : []),
    compareCat: "all",
    compareQuery: "",
    modelsCat: "all",
    modelsQuery: "",
    modelEstId: "gemini-helium",
    modelEstIn: 20,
    modelEstOut: 5,
    modelEstCache: false,
    modelEstBatch: false,
    modelEstRegional: false,
    modelEstJan2027: false,
    moduleId: curriculum[0]?.id || "01-compute",
    levelFilter: "all",
    pendingAnchor: "",
    sketchFilter: "All",
    machineQuery: "",
    calcTab: "compute",
    cliTab: "compute",
    playPillar: "compute",
    resourceTrack: "all",
    resourceType: "All",
    resourceQuery: "",
    explorerPillar: "compute",
    explorerLevel: "All",
    explorerQuery: "",
    explorerOnlyUnmastered: false,
    masteredDetails: new Set(
      (() => {
        try {
          const parsed = JSON.parse(safeStorageGet(STORAGE_KEY_EXPLORER, "[]"));
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })()
    ),
    challengePillar: "all",
    challengeAnswers: (() => {
      try {
        const parsed = JSON.parse(safeStorageGet(STORAGE_KEY_CHALLENGES, "{}"));
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      } catch {
        return {};
      }
    })(),
    navCollapsed: Array.isArray(savedNav) ? {} : savedNav,
    quizPillar: "All",
    quizLevel: "All",
    quizIndex: 0,
    quizMode: "quiz", // quiz | flashcards
    flippedCard: false,
    quizAnswers: Array.isArray(savedQuiz) ? {} : savedQuiz,
    doneModules: new Set(Array.isArray(savedDone) ? savedDone : []),
    theme: savedTheme,
    lightboxIdx: -1
  };

  const el = {
    moduleNavPillars: document.getElementById("moduleNavPillars"),
    moduleNavTracks: document.getElementById("moduleNavTracks"),
    main: document.getElementById("mainContent"),
    searchInput: document.getElementById("globalSearch"),
    searchResults: document.getElementById("searchResults"),
    cmdOpenBtn: document.getElementById("cmdOpenBtn"),
    cmdPalette: document.getElementById("cmdPalette"),
    cmdBackdrop: document.getElementById("cmdBackdrop"),
    cmdInput: document.getElementById("cmdInput"),
    cmdResults: document.getElementById("cmdResults"),
    cmdCloseBtn: document.getElementById("cmdCloseBtn"),
    modeSimpleBtn: document.getElementById("modeSimpleBtn"),
    modeFullBtn: document.getElementById("modeFullBtn"),
    progressText: document.getElementById("progressText"),
    progressFill: document.getElementById("progressFill"),
    themeToggle: document.getElementById("themeToggle"),
    brandHome: document.getElementById("brandHome"),
    menuToggle: document.getElementById("menuToggle"),
    sidebar: document.getElementById("sidebar"),
    sidebarClose: document.getElementById("sidebarClose"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    lightbox: document.getElementById("sketchLightbox"),
    lbBackdrop: document.getElementById("lbBackdrop"),
    lbClose: document.getElementById("lbClose"),
    lbPillar: document.getElementById("lbPillar"),
    lbTitle: document.getElementById("lbTitle"),
    lbStage: document.getElementById("lbStage"),
    lbTakeaway: document.getElementById("lbTakeaway"),
    lbPrev: document.getElementById("lbPrev"),
    lbNext: document.getElementById("lbNext"),
    lbOpenMod: document.getElementById("lbOpenMod")
  };

  function applyTheme(theme) {
    state.theme = theme === "dark" ? "dark" : "light";
    document.body.setAttribute("data-theme", state.theme);
    el.themeToggle.innerHTML = state.theme === "light" ? icon("moon", 16) : icon("sun", 16);
    el.themeToggle.setAttribute("aria-label", state.theme === "light" ? "Switch to Dark Blueprint" : "Switch to Warm Paper");
    el.themeToggle.setAttribute("title", state.theme === "light" ? "Switch to Dark Blueprint" : "Switch to Warm Paper");
    el.themeToggle.setAttribute("aria-pressed", String(state.theme === "dark"));
  }

  applyTheme(state.theme);

  function applyMode(isSimple) {
    state.simpleMode = Boolean(isSimple);
    document.body.setAttribute("data-mode", state.simpleMode ? "simple" : "full");
    if (el.modeSimpleBtn) {
      el.modeSimpleBtn.classList.toggle("active", state.simpleMode);
      el.modeSimpleBtn.setAttribute("aria-pressed", String(state.simpleMode));
    }
    if (el.modeFullBtn) {
      el.modeFullBtn.classList.toggle("active", !state.simpleMode);
      el.modeFullBtn.setAttribute("aria-pressed", String(!state.simpleMode));
    }
  }

  applyMode(state.simpleMode);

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
  const PILLAR_IDS = ["compute", "kubernetes", "storage", "bigquery", "vertex"];
  const RESOURCE_TRACK_IDS = ["ai-stack", "agents-awt", "pricing-finops"];
  const MODULE_TO_PILLAR = {
    "01-compute": "compute",
    "02-kubernetes": "kubernetes",
    "03-storage": "storage",
    "04-bigquery": "bigquery",
    "05-vertex": "vertex"
  };
  const VALID_VIEWS = new Set([
    "dashboard",
    "simple",
    "compare",
    "models",
    "playground",
    "explorer",
    "challenges",
    "resources",
    "sketchbook",
    "v4-finder",
    "calculator",
    "cli-builder",
    "quiz"
  ]);

  function buildHash() {
    if (state.view === "dashboard") return "#/";
    if (state.view === "module") {
      return state.pendingAnchor
        ? `#/module/${encodeURIComponent(state.moduleId)}/${encodeURIComponent(state.pendingAnchor)}`
        : `#/module/${encodeURIComponent(state.moduleId)}`;
    }
    if (state.view === "playground") {
      return `#/playground/${encodeURIComponent(state.playPillar || "compute")}`;
    }
    if (state.view === "explorer") {
      return `#/explorer/${encodeURIComponent(state.explorerPillar || "compute")}`;
    }
    if (state.view === "challenges") {
      return state.challengePillar && state.challengePillar !== "all"
        ? `#/challenges/${encodeURIComponent(state.challengePillar)}`
        : "#/challenges";
    }
    if (state.view === "resources") {
      return state.resourceTrack && state.resourceTrack !== "all"
        ? `#/resources/${encodeURIComponent(state.resourceTrack)}`
        : "#/resources";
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
    if (parts[0] === "playground") {
      state.view = "playground";
      state.playPillar = PILLAR_IDS.includes(parts[1]) ? parts[1] : "compute";
      state.pendingAnchor = "";
      return;
    }
    if (parts[0] === "explorer") {
      state.view = "explorer";
      state.explorerPillar = parts[1] === "all" || PILLAR_IDS.includes(parts[1]) ? parts[1] : "compute";
      state.pendingAnchor = "";
      return;
    }
    if (parts[0] === "challenges") {
      state.view = "challenges";
      state.challengePillar = PILLAR_IDS.includes(parts[1]) ? parts[1] : "all";
      state.pendingAnchor = "";
      return;
    }
    if (parts[0] === "resources") {
      state.view = "resources";
      state.resourceTrack = RESOURCE_TRACK_IDS.includes(parts[1]) ? parts[1] : "all";
      state.pendingAnchor = "";
      return;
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
    if (opts.sketchFilter !== undefined) state.sketchFilter = opts.sketchFilter;
    if (opts.playPillar !== undefined) {
      state.playPillar = PILLAR_IDS.includes(opts.playPillar) ? opts.playPillar : "compute";
    }
    if (opts.explorerPillar !== undefined) {
      state.explorerPillar =
        opts.explorerPillar === "all" || PILLAR_IDS.includes(opts.explorerPillar)
          ? opts.explorerPillar
          : "compute";
    }
    if (opts.explorerLevel !== undefined) state.explorerLevel = opts.explorerLevel;
    if (opts.explorerQuery !== undefined) state.explorerQuery = opts.explorerQuery;
    if (opts.challengePillar !== undefined) {
      state.challengePillar =
        opts.challengePillar === "all" || PILLAR_IDS.includes(opts.challengePillar)
          ? opts.challengePillar
          : "all";
    }
    if (opts.resourceTrack !== undefined) {
      state.resourceTrack =
        opts.resourceTrack === "all" || RESOURCE_TRACK_IDS.includes(opts.resourceTrack)
          ? opts.resourceTrack
          : "all";
    }
    if (opts.resourceType !== undefined) state.resourceType = opts.resourceType;
    if (opts.resourceQuery !== undefined) state.resourceQuery = opts.resourceQuery;
    if (opts.calcTab !== undefined) state.calcTab = opts.calcTab;
    if (opts.cliTab !== undefined) state.cliTab = opts.cliTab;
    if (opts.quizPillar !== undefined) {
      state.quizPillar = opts.quizPillar;
      state.quizIndex = 0;
    }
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

  function getModDotClass(modId) {
    if (modId === "01-compute") return "compute";
    if (modId === "02-kubernetes") return "kubernetes";
    if (modId === "03-storage") return "storage";
    if (modId === "04-bigquery") return "bigquery";
    if (modId === "05-vertex") return "vertex";
    if (modId === "09-ai-stack" || modId === "10-agents" || modId === "11-pricing") return "track";
    return "neutral";
  }

  function hydrateSidebarIconsAndGroups() {
    document.querySelectorAll(".sidebar .nav-item[data-icon]").forEach((btn) => {
      if (btn.dataset.iconHydrated === "1") return;
      const icName = btn.dataset.icon;
      const badge = btn.querySelector(".nav-badge");
      const labelHtml = badge ? btn.innerHTML.replace(badge.outerHTML, "").trim() : btn.innerHTML.trim();
      btn.innerHTML = `<span class="nav-item-main">${icon(icName, 15)}<span>${labelHtml}</span></span>${badge ? badge.outerHTML : ""}`;
      btn.dataset.iconHydrated = "1";
    });

    document.querySelectorAll(".sidebar-section[data-nav-group]").forEach((sec) => {
      const gid = sec.dataset.navGroup;
      const collapsed = Boolean(state.navCollapsed && state.navCollapsed[gid]);
      sec.classList.toggle("collapsed", collapsed);
      const toggle = sec.querySelector("[data-toggle-group]");
      if (toggle) toggle.setAttribute("aria-expanded", String(!collapsed));
    });
  }

  function renderModList(container, mods) {
    if (!container) return;
    const SHORT_MOD_LABELS = {
      readme: "Roadmap",
      "01-compute": "Compute",
      "02-kubernetes": "GKE",
      "03-storage": "Storage",
      "04-bigquery": "BigQuery",
      "05-vertex": "Vertex AI",
      "06-compare": "Cost & Cloud",
      "07-cheatsheet": "Cheatsheet",
      "08-labs": "Case Labs",
      "09-ai-stack": "AI Stack",
      "10-agents": "Agents",
      "11-pricing": "Pricing"
    };
    container.innerHTML = mods
      .map((m) => {
        const active = state.view === "module" && state.moduleId === m.id;
        const done = state.doneModules.has(m.id);
        const dotCls = getModDotClass(m.id);
        const shortName = SHORT_MOD_LABELS[m.id] || m.shortTitle;
        const label = m.badge === "Roadmap" ? shortName : `${m.badge}. ${shortName}`;
        return `
          <button class="nav-item ${active ? "active" : ""} ${done ? "done" : ""}" type="button" data-module="${escapeHtml(m.id)}">
            <span class="nav-item-main"><span class="p-dot ${dotCls}"></span><span>${escapeHtml(label)}</span></span>
            <span class="nav-badge">${done ? icon("check", 11) : `${m.readMinutes}m`}</span>
          </button>
        `;
      })
      .join("");

    container.querySelectorAll("button[data-module]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate("module", { moduleId: btn.dataset.module, levelFilter: state.simpleMode ? "noob" : "all" });
      });
    });
  }

  function renderSidebar() {
    hydrateSidebarIconsAndGroups();
    document.querySelectorAll(".sidebar .nav-item[data-view]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === state.view);
    });

    const coreIds = new Set(["readme", "01-compute", "02-kubernetes", "03-storage", "04-bigquery", "05-vertex"]);
    const coreMods = curriculum.filter((m) => coreIds.has(m.id));
    const trackMods = curriculum.filter((m) => !coreIds.has(m.id));
    renderModList(el.moduleNavPillars, coreMods);
    renderModList(el.moduleNavTracks, trackMods);
  }

  // Lightweight GFM Markdown Renderer
  function formatInline(text) {
    let s = escapeHtml(text);
    const codeTokens = [];
    s = s.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${code}</code>`);
      return `@@CODE_${idx}@@`;
    });
    // Links (non-image)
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
    s = s.replace(/@@CODE_(\d+)@@/g, (_, idx) => codeTokens[Number(idx)] ?? "");
    return s;
  }

  const LEVEL_MATCHERS = {
    noob: /level 0|noob|layman|prerequisite|vocabulary/i,
    arch: /level 1|under the hood|inside |two sides|reference architecture|rosetta/i,
    features: /level 2|feature|classes|locations|pricing|ecosystem|security|storage|tpu|v4|object|networking|autoscaling|autopilot|rag|mlops/i,
    expert: /level 3|expert|cost|cli|python|sdk|trap|scenario|case study|troubleshooting/i,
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
    return `${intro.slice(0, 10).join("\n")}\n\n${matched.map((s) => s.lines.join("\n")).join("\n\n")}`;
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

  function resolveSketchSrc(rawHref) {
    const clean = rawHref.trim();
    if (clean.startsWith("./app/sketches/")) return `./sketches/${clean.slice("./app/sketches/".length)}`;
    if (clean.startsWith("app/sketches/")) return `./sketches/${clean.slice("app/sketches/".length)}`;
    return clean;
  }

  let svgUid = 0;
  function renderSketchMedia(fileName, src, alt) {
    const rawSvg = typeof sketchSvgs !== "undefined" ? sketchSvgs[fileName] : "";
    if (rawSvg) {
      const uid = `sk_${++svgUid}_`;
      return rawSvg
        .replace(/\bid="([^"]+)"/g, `id="${uid}$1"`)
        .replace(/\burl\(#([^)]+)\)/g, `url(#${uid}$1)`);
    }
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" />`;
  }

  function renderMarkdown(md) {
    const lines = md.split("\n");
    let html = "";
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Fenced code blocks
      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim();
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

      // Interactive <details> blocks (e.g. Case Study reveals)
      if (/^<details>$/i.test(trimmed)) {
        i++;
        let summaryText = "Reveal Solution";
        const bodyLines = [];
        while (i < lines.length && !/^<\/details>$/i.test(lines[i].trim())) {
          const sumMatch = lines[i].trim().match(/^<summary>(.+?)<\/summary>$/i);
          if (sumMatch) {
            summaryText = sumMatch[1];
          } else {
            bodyLines.push(lines[i]);
          }
          i++;
        }
        i++;
        html += `<details class="case-reveal"><summary>${formatInline(summaryText)}</summary><div class="case-reveal-body">${renderMarkdown(bodyLines.join("\n"))}</div></details>`;
        continue;
      }

      // Standalone Image / Sketch block: ![alt](src)
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const alt = imgMatch[1].trim();
        const src = resolveSketchSrc(imgMatch[2]);
        const fileName = src.split("/").pop();
        html += `<figure class="sketch-card" role="button" tabindex="0" data-sketch-file="${escapeHtml(fileName)}" data-sketch-src="${escapeHtml(src)}" data-sketch-alt="${escapeHtml(alt)}">
          <div class="sketch-card-head">
            <span class="pill">✏️ Visual Sketch</span>
            <span class="sketch-zoom-hint">Click to zoom</span>
          </div>
          ${renderSketchMedia(fileName, src, alt)}
          ${alt ? `<figcaption>${escapeHtml(alt.replace(/^Sketch:\s*/i, ""))}</figcaption>` : ""}
        </figure>`;
        i++;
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
      if (/^---+$/.test(trimmed)) {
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

      if (trimmed === "") {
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
        !/^<details>$/i.test(lines[i].trim()) &&
        !/^!\[[^\]]*\]\([^)]+\)$/.test(lines[i].trim()) &&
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

  // Sketch Lightbox Controls
  function openLightboxByIndex(idx, fallbackMeta = null) {
    const sketches = data.sketches || [];
    if (idx >= 0 && idx < sketches.length) {
      state.lightboxIdx = idx;
      const sk = sketches[idx];
      el.lbPillar.textContent = sk.pillar;
      el.lbTitle.textContent = sk.title;
      el.lbStage.innerHTML = renderSketchMedia(sk.file, `./sketches/${sk.file}`, sk.title);
      el.lbTakeaway.textContent = sk.takeaway;
      el.lbPrev.disabled = idx === 0;
      el.lbNext.disabled = idx === sketches.length - 1;
      el.lbOpenMod.classList.remove("hidden");
      el.lbOpenMod.onclick = () => {
        closeLightbox();
        navigate("module", { moduleId: sk.moduleId, levelFilter: "all" });
      };
    } else if (fallbackMeta) {
      state.lightboxIdx = -1;
      el.lbPillar.textContent = "Visual Sketch";
      el.lbTitle.textContent = fallbackMeta.alt || "Architecture Sketch";
      const fileName = (fallbackMeta.src || "").split("/").pop();
      el.lbStage.innerHTML = renderSketchMedia(fileName, fallbackMeta.src, fallbackMeta.alt || "");
      el.lbTakeaway.textContent = "";
      el.lbPrev.disabled = true;
      el.lbNext.disabled = true;
      el.lbOpenMod.classList.add("hidden");
    } else {
      return;
    }
    el.lightbox.classList.remove("hidden");
  }

  function openLightboxByFile(fileName, src, alt) {
    const idx = (data.sketches || []).findIndex((s) => s.file === fileName);
    openLightboxByIndex(idx, { src, alt });
  }

  function closeLightbox() {
    el.lightbox.classList.add("hidden");
    state.lightboxIdx = -1;
  }

  el.lbClose?.addEventListener("click", closeLightbox);
  el.lbBackdrop?.addEventListener("click", closeLightbox);
  el.lbPrev?.addEventListener("click", () => {
    if (state.lightboxIdx > 0) openLightboxByIndex(state.lightboxIdx - 1);
  });
  el.lbNext?.addEventListener("click", () => {
    if (state.lightboxIdx >= 0 && state.lightboxIdx < (data.sketches || []).length - 1) {
      openLightboxByIndex(state.lightboxIdx + 1);
    }
  });

  function bindSketchCards(container) {
    container.querySelectorAll(".sketch-card").forEach((card) => {
      const open = () => openLightboxByFile(card.dataset.sketchFile, card.dataset.sketchSrc, card.dataset.sketchAlt);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  // Views
  function renderDashboard() {
    const products = getPillarProducts();
    const totalCards = products.reduce((acc, p) => acc + (p.cards || []).length, 0);
    const totalChallenges = (encyclopedia.challenges || []).length;
    const totalResources = (resourcesData.items || []).length;
    const totalSketches = (data.sketches || []).length;

    const isSimple = state.simpleMode;
    const pillarMeta = {
      compute: {
        title: "Compute Engine",
        tag: isSimple ? "Rent computers in the cloud" : "VMs · v4 · Hyperdisk · CUDs",
        icon: "cpu",
        sketch: "Compute Engine"
      },
      kubernetes: {
        title: "Kubernetes (GKE)",
        tag: isSimple ? "Run & auto-grow your app" : "Pods · Autopilot · HPA",
        icon: "box",
        sketch: "Kubernetes (GKE)"
      },
      storage: {
        title: "Cloud Storage",
        tag: isSimple ? "Save any file, cheap & safe" : "Classes · Autoclass · HNS",
        icon: "database",
        sketch: "Cloud Storage"
      },
      bigquery: {
        title: "BigQuery",
        tag: isSimple ? "Ask questions on huge data" : "Capacitor · Slots · Pruning",
        icon: "bar-chart",
        sketch: "BigQuery"
      },
      vertex: {
        title: "Vertex AI",
        tag: isSimple ? "Add AI & smart search" : "Gemini · RAG · Agents",
        icon: "sparkles",
        sketch: "Vertex AI"
      }
    };

    const pillarOrder = ["compute", "kubernetes", "storage", "bigquery", "vertex"];
    const snEpisodes = sketchnoteDeck.episodes || [];
    const snFirst = snEpisodes[0];

    el.main.innerHTML = `
      <section class="home-hero-open">
        <span class="pill yellow">${isSimple ? "Sketchnote Mode" : "Full Technical Mode"}</span>
        <h1>${isSimple ? "Learn Google Cloud in 60-second sketches." : "Learn Google Cloud by playing with sketches."}</h1>
        <p>${isSimple ? `One friendly picture per concept — zero jargon walls. Flip through ${snEpisodes.length} bite-sized sketchnotes like a playlist.` : "Pick a pillar. Tweak real knobs. Spot traps before production."}</p>
        <div class="hero-actions">
          <button class="btn-primary" type="button" data-jump="${isSimple ? "simple" : "playground"}">
            <span>${isSimple ? `Open Sketchnotes (${snEpisodes.length})` : "Play First Lab"}</span>${icon("arrow-right", 15)}
          </button>
          <button class="btn-ghost" type="button" data-jump="${isSimple ? "playground" : "sketchbook"}">
            <span>${isSimple ? "Try Live Labs" : `Pro Diagrams (${totalSketches})`}</span>
          </button>
        </div>
      </section>

      ${
        isSimple && snFirst
          ? `
      <section class="sn-home-strip">
        <div class="sn-home-preview" role="button" tabindex="0" data-open-sn="0" aria-label="Open Episode 1 visual sketchnote">
          ${snFirst.svg}
        </div>
        <div>
          <span class="pill green" style="margin-bottom:8px;">${icon("compass", 13)}<span>Visual Playlist · ${state.snDone.size} / ${snEpisodes.length} got it</span></span>
          <h2 style="margin:0 0 6px;font-size:1.22rem;">Start with 1-page visual notes</h2>
          <p style="margin:0;color:var(--text-2);font-size:0.9rem;">Just like flipping through a sketchnote playlist — simple drawings, everyday analogies, and clickable Yes/No pickers.</p>
          <div class="sn-home-chips">
            <button class="btn-ghost btn-sm" type="button" data-open-sn="0">01 · What is Cloud?</button>
            <button class="btn-ghost btn-sm" type="button" data-open-sn="2">03 · Where to run?</button>
            <button class="btn-ghost btn-sm" type="button" data-open-sn="7">08 · Pick a DB</button>
            <button class="btn-ghost btn-sm" type="button" data-open-sn="9">10 · Pick AI Model</button>
            <button class="btn-ghost btn-sm" type="button" data-open-sn="12">13 · Pub/Sub</button>
            <button class="btn-ghost btn-sm" type="button" data-open-sn="16">17 · Cloud IAM</button>
          </div>
        </div>
      </section>`
          : ""
      }

      <div class="section-head">
        <h2>Pick a Pillar</h2>
        <span>${pillarOrder.length} Core Services</span>
      </div>

      <div class="pillar-cards-grid">
        ${pillarOrder
          .map((pid) => {
            const p = products.find((item) => item.id === pid) || { id: pid, cards: [] };
            const meta = pillarMeta[pid];
            const cardCount = (p.cards || []).length;
            const masteredCount = (p.cards || []).filter((c) => state.masteredDetails.has(c.id)).length;
            const pct = cardCount ? Math.round((masteredCount / cardCount) * 100) : 0;
            return `
              <article class="pillar-card pillar-${pid}">
                <div class="pillar-card-top">
                  <span class="pillar-icon-box ${pid}" aria-hidden="true">${icon(meta.icon, 23)}</span>
                  <span class="pill tabular">${masteredCount > 0 ? `${masteredCount}/${cardCount} done` : `${cardCount} cards`}</span>
                </div>
                <div>
                  <h3>${escapeHtml(meta.title)}</h3>
                  <div class="pillar-tag">${escapeHtml(meta.tag)}</div>
                </div>
                <div class="pillar-meter" title="${masteredCount} of ${cardCount} Explorer cards mastered">
                  <div class="pillar-meter-fill ${pid}" style="width:${pct}%;"></div>
                </div>
                <div class="pillar-card-actions">
                  <button class="btn-primary btn-pillar-${pid}" type="button" data-open-pg="${pid}">Play Lab</button>
                  <button class="btn-ghost" type="button" data-open-sk="${escapeHtml(meta.sketch)}">Sketches</button>
                </div>
              </article>
            `;
          })
          .join("")}

        <article class="pillar-card pillar-dashed">
          <div>
            <span class="pill indigo" style="margin-bottom:10px;">Extra Guides</span>
            <h3>${isSimple ? "AI, Helpers &amp; Costs" : "AI Stack, Agents &amp; FinOps"}</h3>
            <div class="pillar-tag">${isSimple ? "3 short plain-English guides" : "3 public-safe deep dives"}</div>
          </div>
          <div class="track-chip-list">
            <button class="track-chip-btn" type="button" data-open-mod="09-ai-stack">${isSimple ? "09 · AI Basics" : "09 · AI Stack"}</button>
            <button class="track-chip-btn" type="button" data-open-mod="10-agents">${isSimple ? "10 · AI Helpers" : "10 · Agents"}</button>
            <button class="track-chip-btn" type="button" data-open-mod="11-pricing">${isSimple ? "11 · Costs" : "11 · Pricing"}</button>
          </div>
        </article>
      </div>

      <div class="quick-tools-strip">
        <span class="quick-tools-label">Tools:</span>
        <button class="btn-ghost btn-sm" type="button" data-jump="compare">GCP vs AWS vs Azure (${(cloudCompare.rows || []).length})</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="models">AI Models (${(modelsData.models || []).length})</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="explorer">Explorer (${totalCards})</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="challenges">Break &amp; Fix (${totalChallenges})</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="calculator">Cost Calculator</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="cli-builder">CLI Builder</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="quiz">Quiz (${data.quiz.length})</button>
        <button class="btn-ghost btn-sm" type="button" data-jump="resources">Public Docs (${totalResources})</button>
      </div>
    `;

    el.main.querySelectorAll("[data-open-pg]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        navigate("playground", { playPillar: btn.dataset.openPg });
      });
    });

    el.main.querySelectorAll("[data-open-sk]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        navigate("sketchbook", { sketchFilter: btn.dataset.openSk });
      });
    });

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

    el.main.querySelectorAll("[data-open-sn]").forEach((node) => {
      const go = () => {
        state.snIdx = Math.max(0, Math.min((sketchnoteDeck.episodes || []).length - 1, Number(node.dataset.openSn) || 0));
        state.snView = "player";
        state.snCheckOpen = false;
        state.snDecStep = 0;
        state.snDecResult = null;
        navigate("simple");
      };
      node.addEventListener("click", go);
      node.addEventListener("keydown", (e) => {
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

  function persistSnDone() {
    safeStorageSet(STORAGE_KEY_SN_DONE, JSON.stringify([...state.snDone]));
  }

  function renderSimpleGuide() {
    const episodes = sketchnoteDeck.episodes || [];
    if (!episodes.length) {
      el.main.innerHTML = `<div class="card"><p>No sketchnotes loaded.</p></div>`;
      return;
    }
    if (state.snIdx < 0 || state.snIdx >= episodes.length) state.snIdx = 0;
    const ep = episodes[state.snIdx];
    const doneCount = episodes.filter((e) => state.snDone.has(e.id)).length;
    const pct = Math.round((doneCount / episodes.length) * 100);
    const isDone = state.snDone.has(ep.id);
    const pillars = simpleGuide.pillars || [];

    const openEpisode = (idx) => {
      state.snIdx = Math.max(0, Math.min(episodes.length - 1, idx));
      state.snView = "player";
      state.snCheckOpen = false;
      state.snDecStep = 0;
      state.snDecResult = null;
      renderSimpleGuide();
    };

    const renderDecisionBox = () => {
      if (!ep.decision) return "";
      if (state.snDecResult) {
        return `
          <div class="sn-decision">
            <div class="sn-decision-head">
              <span class="sn-decision-title">${icon("compass", 14)} ${escapeHtml(ep.decision.title)}</span>
              <button class="btn-ghost btn-sm" type="button" data-sn-dec-reset="1">Start Over</button>
            </div>
            <div class="sn-decision-result">
              <span class="pill green" style="align-self:flex-start;">Best Pick</span>
              <strong style="font-size:1.05rem;color:var(--text);">${escapeHtml(state.snDecResult.result)}</strong>
              <span style="font-size:0.86rem;color:var(--text-2);">${escapeHtml(state.snDecResult.why)}</span>
            </div>
          </div>
        `;
      }
      const step = ep.decision.steps[state.snDecStep] || ep.decision.steps[0];
      return `
        <div class="sn-decision">
          <div class="sn-decision-head">
            <span class="sn-decision-title">${icon("compass", 14)} ${escapeHtml(ep.decision.title)}</span>
            <span class="pill">Question ${state.snDecStep + 1} of ${ep.decision.steps.length}</span>
          </div>
          <p class="sn-decision-q">${escapeHtml(step.q)}</p>
          <div class="sn-decision-btns">
            <button class="btn-primary btn-sm" type="button" data-sn-dec-yes="1">Yes — use ${escapeHtml(step.yes.result)}</button>
            <button class="btn-ghost btn-sm" type="button" data-sn-dec-no="1">${escapeHtml(step.noLabel)}</button>
          </div>
        </div>
      `;
    };

    const deepLinkLabel = ep.deepLink?.label || "Explore deeper";
    const stageHtml = `
      <div class="sn-player">
        <article class="sn-stage">
          <div class="sn-stage-head">
            <div class="sn-ep-meta">
              <span class="pill ${escapeHtml(ep.accent === "coral" ? "rose" : ep.accent)}">EP ${String(ep.ep).padStart(2, "0")} / ${episodes.length}</span>
              <span class="pill">${escapeHtml(ep.tag)}</span>
              <span class="pill yellow">${escapeHtml(ep.time)}</span>
            </div>
            <button class="${isDone ? "btn-primary btn-sm" : "btn-ghost btn-sm"}" type="button" data-sn-toggle-done="${escapeHtml(ep.id)}">
              ${isDone ? `${icon("check", 14)} Got it!` : "Mark Got It"}
            </button>
          </div>

          <h2 class="sn-ep-title">${escapeHtml(ep.question)}</h2>

          <div class="sn-canvas">${ep.svg}</div>

          <div class="sn-notes-row">
            <div class="sn-sticky yellow">
              <span class="sn-sticky-label">In 1 sentence</span>
              <strong>${escapeHtml(ep.oneLiner)}</strong>
            </div>
            <div class="sn-sticky blue">
              <span class="sn-sticky-label">Think of it like...</span>
              <span>${escapeHtml(ep.analogy)}</span>
            </div>
            <div class="sn-sticky green">
              <span class="sn-sticky-label">When to use</span>
              <div class="sn-use-pills">
                ${(ep.useWhen || [])
                  .map(
                    (item) =>
                      `<span class="sn-use-pill ${item.ok ? "" : "skip"}">${item.ok ? "✓" : "✗"} ${escapeHtml(item.text)}</span>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          ${renderDecisionBox()}

          <button class="sn-check" type="button" data-sn-check="1" aria-expanded="${state.snCheckOpen}">
            <div class="sn-check-q">
              <span>${icon("lightbulb", 14)} Quick 5-sec check: ${escapeHtml(ep.checkQ)}</span>
              <span class="pill">${state.snCheckOpen ? "Hide answer" : "Tap for answer"}</span>
            </div>
            ${state.snCheckOpen ? `<div class="sn-check-a">${escapeHtml(ep.checkA)}</div>` : ""}
          </button>

          <div class="sn-controls">
            <div class="sn-controls-left">
              <button class="btn-ghost btn-sm" type="button" data-sn-prev="1" ${state.snIdx === 0 ? "disabled" : ""}>← Prev</button>
              <button class="btn-primary btn-sm" type="button" data-sn-next="1" ${state.snIdx >= episodes.length - 1 ? "disabled" : ""}>Next Sketch →</button>
            </div>
            <div class="sn-controls-right">
              <button class="btn-ghost btn-sm" type="button" data-sn-deep="1">${escapeHtml(deepLinkLabel)} ${icon("arrow-right", 13)}</button>
            </div>
          </div>
        </article>

        <aside class="sn-rail" aria-label="Sketchnote playlist">
          <div class="sn-rail-head">
            <span>Up Next · ${episodes.length} Notes</span>
            <span>${doneCount} done</span>
          </div>
          ${episodes
            .map((item, idx) => {
              const active = idx === state.snIdx;
              const done = state.snDone.has(item.id);
              return `
                <button class="sn-rail-item ${active ? "active" : ""} ${done ? "done" : ""}" type="button" data-sn-idx="${idx}">
                  <span class="sn-rail-num">${done ? "✓" : String(item.ep).padStart(2, "0")}</span>
                  <span style="min-width:0;">
                    <span class="sn-rail-title">${escapeHtml(item.shortTitle)}</span>
                    <span class="sn-rail-tag">${escapeHtml(item.tag)}</span>
                  </span>
                  <span class="sn-rail-time">${escapeHtml(item.time.replace(" sec", "s").replace(" min", "m"))}</span>
                </button>
              `;
            })
            .join("")}
        </aside>
      </div>
    `;

    const tagCounts = new Map();
    episodes.forEach((item) => tagCounts.set(item.tag, (tagCounts.get(item.tag) || 0) + 1));
    const filteredEps = episodes
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => state.snTag === "all" || item.tag === state.snTag);

    const gridHtml = `
      <div class="sn-tag-bar" role="group" aria-label="Filter sketchnotes by topic">
        <button class="${state.snTag === "all" ? "btn-primary" : "btn-ghost"} btn-sm" type="button" data-sn-tag="all">All (${episodes.length})</button>
        ${[...tagCounts.entries()]
          .map(
            ([tag, count]) =>
              `<button class="${state.snTag === tag ? "btn-primary" : "btn-ghost"} btn-sm" type="button" data-sn-tag="${escapeHtml(tag)}">${escapeHtml(tag)} (${count})</button>`
          )
          .join("")}
      </div>
      <div class="sn-grid">
        ${filteredEps
          .map(({ item, idx }) => {
            const done = state.snDone.has(item.id);
            return `
              <button class="sn-thumb-card ${done ? "done" : ""}" type="button" data-sn-idx="${idx}">
                <div class="sn-thumb-svg">${item.svg}</div>
                <div class="sn-thumb-foot">
                  <span class="sn-thumb-title">${String(item.ep).padStart(2, "0")} · ${escapeHtml(item.shortTitle)}</span>
                  <span class="sn-thumb-sub">${done ? "✓ Got it" : escapeHtml(item.time)}</span>
                </div>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    el.main.innerHTML = `
      <section class="home-hero-open" style="padding-bottom:14px;">
        <span class="pill yellow">${icon("compass", 13)}<span>Sketchnote Playlist · ${episodes.length} One-Page Drawings</span></span>
        <h1>Google Cloud, one picture at a time.</h1>
        <p>Short visual notes you can grasp in 60 seconds — zero jargon walls. Use <strong>← / →</strong> keys to flip episodes.</p>
      </section>

      <div class="sn-topbar-row">
        <div class="sn-view-toggle" role="tablist" aria-label="Sketchnote layout">
          <button class="sn-toggle-btn ${state.snView === "player" ? "active" : ""}" type="button" data-sn-view="player">Playlist Player</button>
          <button class="sn-toggle-btn ${state.snView === "grid" ? "active" : ""}" type="button" data-sn-view="grid">All ${episodes.length} Grid</button>
        </div>
        <div class="sn-progress-chip">
          <span>${doneCount} / ${episodes.length} got it</span>
          <div class="sn-progress-bar"><div class="sn-progress-fill" style="width:${pct}%"></div></div>
        </div>
      </div>

      ${state.snView === "grid" ? gridHtml : stageHtml}

      <details class="simple-words" style="margin-top:26px;">
        <summary>Need fancy words translated into plain English? (Quick Glossary)</summary>
        <div class="grid-3" style="margin-top:12px;">
          ${pillars
            .map(
              (p) => `
            <div class="card" style="padding:14px;">
              <strong style="display:block;margin-bottom:6px;color:var(--text);">${escapeHtml(p.title)}</strong>
              <ul class="simple-word-list" style="margin:0;">
                ${(p.words || []).map(([w, d]) => `<li><strong>${escapeHtml(w)}:</strong> ${escapeHtml(d)}</li>`).join("")}
              </ul>
            </div>
          `
            )
            .join("")}
        </div>
      </details>
    `;

    el.main.querySelectorAll("[data-sn-view]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.snView = btn.dataset.snView === "grid" ? "grid" : "player";
        renderSimpleGuide();
      });
    });

    el.main.querySelectorAll("[data-sn-tag]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.snTag = btn.dataset.snTag || "all";
        renderSimpleGuide();
      });
    });

    el.main.querySelectorAll("[data-sn-idx]").forEach((btn) => {
      btn.addEventListener("click", () => openEpisode(Number(btn.dataset.snIdx)));
    });

    el.main.querySelector("[data-sn-prev]")?.addEventListener("click", () => openEpisode(state.snIdx - 1));
    el.main.querySelector("[data-sn-next]")?.addEventListener("click", () => openEpisode(state.snIdx + 1));

    el.main.querySelector("[data-sn-toggle-done]")?.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.snToggleDone;
      if (state.snDone.has(id)) state.snDone.delete(id);
      else state.snDone.add(id);
      persistSnDone();
      renderSimpleGuide();
    });

    el.main.querySelector("[data-sn-check]")?.addEventListener("click", () => {
      state.snCheckOpen = !state.snCheckOpen;
      renderSimpleGuide();
    });

    el.main.querySelector("[data-sn-dec-yes]")?.addEventListener("click", () => {
      const step = ep.decision?.steps[state.snDecStep];
      if (!step) return;
      state.snDecResult = step.yes;
      renderSimpleGuide();
    });

    el.main.querySelector("[data-sn-dec-no]")?.addEventListener("click", () => {
      const step = ep.decision?.steps[state.snDecStep];
      if (!step) return;
      if (typeof step.next === "number") {
        state.snDecStep = step.next;
      } else {
        state.snDecResult = { result: step.result, why: step.why };
      }
      renderSimpleGuide();
    });

    el.main.querySelector("[data-sn-dec-reset]")?.addEventListener("click", () => {
      state.snDecStep = 0;
      state.snDecResult = null;
      renderSimpleGuide();
    });

    el.main.querySelector("[data-sn-deep]")?.addEventListener("click", () => {
      const dl = ep.deepLink;
      if (!dl) return;
      if (dl.view === "playground") navigate("playground", { playPillar: dl.playPillar || "compute" });
      else if (dl.view === "sketchbook") navigate("sketchbook", { sketchFilter: dl.sketchFilter || "All" });
      else if (dl.view === "module") navigate("module", { moduleId: dl.moduleId || "00-roadmap", levelFilter: "all" });
      else navigate(dl.view);
    });
  }

  function renderCompare() {
    const cats = cloudCompare.categories || [];
    const rows = cloudCompare.rows || [];
    const winners = cloudCompare.whenToPick || [];
    const catMap = new Map(cats.map((c) => [c.id, c.label]));
    const edgeText = (edge) =>
      edge === "gcp" ? "GCP edge" : edge === "aws" ? "AWS edge" : edge === "azure" ? "Azure edge" : "All strong";

    el.main.innerHTML = `
      <section class="home-hero-open">
        <span class="pill blue">${icon("bar-chart", 13)}<span>Apples-to-Apples · ${escapeHtml(cloudCompare.updatedLabel || "Updated 2026")}</span></span>
        <h1>GCP vs AWS vs Azure, side by side.</h1>
        <p>${state.simpleMode ? "Every cloud calls the same thing a different name. Match them up in plain English — flip to Full for deeper technical notes." : "Direct 1-to-1 product mapping across Compute, Kubernetes, Storage, Data, AI/Agents, and Security — updated with late-2026 naming."}</p>
      </section>

      <div class="cmp-toolbar">
        <input id="cmpSearchInput" class="exp-search-input" type="search" placeholder="Search any product (e.g. S3, Lambda, Foundry, Entra, BigQuery, EKS)..." value="${escapeHtml(state.compareQuery)}" aria-label="Filter cloud product comparison" />
        <div class="filter-pills" id="cmpCatPills">
          <button class="filter-pill ${state.compareCat === "all" ? "active" : ""}" type="button" data-cmp-cat="all">All (${rows.length})</button>
          ${cats
            .map((c) => {
              const cnt = rows.filter((r) => r.cat === c.id).length;
              return `<button class="filter-pill ${state.compareCat === c.id ? "active" : ""}" type="button" data-cmp-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)} (${cnt})</button>`;
            })
            .join("")}
        </div>
      </div>

      <div id="cmpCountBar" style="margin-bottom:10px;font-size:0.84rem;color:var(--muted);font-weight:700;"></div>

      <div class="cmp-table-wrap">
        <div class="cmp-head" aria-hidden="true">
          <span>What It Does</span>
          <span class="cmp-col-head"><span class="p-dot compute"></span>Google Cloud (GCP)</span>
          <span class="cmp-col-head"><span class="p-dot bigquery"></span>AWS</span>
          <span class="cmp-col-head"><span class="p-dot kubernetes"></span>Microsoft Azure</span>
        </div>
        <div id="cmpRowsMount"></div>
      </div>

      <div class="section-head" style="margin-top:28px;">
        <h2>Quick Summary: When to Pick Each Cloud</h2>
        <span>Honest tradeoffs</span>
      </div>
      <div class="cmp-winner-grid">
        ${winners
          .map(
            (w) => `
          <article class="card" style="display:flex;flex-direction:column;gap:8px;">
            <span class="pill ${escapeHtml(w.badge)}" style="align-self:flex-start;">${escapeHtml(w.cloud)}</span>
            <p style="margin:0;font-size:0.88rem;color:var(--text-2);line-height:1.5;">${escapeHtml(w.bestFor)}</p>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    function renderCompareRows() {
      const q = (state.compareQuery || "").trim().toLowerCase();
      const filtered = rows.filter((r) => {
        if (state.compareCat !== "all" && r.cat !== state.compareCat) return false;
        if (!q) return true;
        return [
          r.job,
          catMap.get(r.cat) || "",
          r.gcp?.name,
          r.gcp?.sub,
          r.aws?.name,
          r.aws?.sub,
          r.azure?.name,
          r.azure?.sub,
          r.simpleDiff,
          r.fullDiff
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      });

      const bar = document.getElementById("cmpCountBar");
      if (bar) bar.textContent = `Showing ${filtered.length} of ${rows.length} product comparisons`;

      const mount = document.getElementById("cmpRowsMount");
      if (!mount) return;
      if (!filtered.length) {
        mount.innerHTML = `<p class="empty-cell">No matching products. Try clearing your search (e.g. "S3", "AI", or "SQL").</p>`;
        return;
      }

      mount.innerHTML = filtered
        .map(
          (r) => `
        <div class="cmp-row">
          <div>
            <div class="cmp-job">${escapeHtml(r.job)}</div>
            <span class="cmp-cat-tag">${escapeHtml(catMap.get(r.cat) || r.cat)}</span>
          </div>
          <div class="cmp-cell gcp">
            <div class="cmp-cloud-label">Google Cloud (GCP)</div>
            <div class="cmp-prod-name">${escapeHtml(r.gcp.name)}</div>
            <div class="cmp-prod-sub">${escapeHtml(r.gcp.sub || "")}</div>
          </div>
          <div class="cmp-cell aws">
            <div class="cmp-cloud-label">AWS</div>
            <div class="cmp-prod-name">${escapeHtml(r.aws.name)}</div>
            <div class="cmp-prod-sub">${escapeHtml(r.aws.sub || "")}</div>
          </div>
          <div class="cmp-cell azure">
            <div class="cmp-cloud-label">Microsoft Azure</div>
            <div class="cmp-prod-name">${escapeHtml(r.azure.name)}</div>
            <div class="cmp-prod-sub">${escapeHtml(r.azure.sub || "")}</div>
          </div>
          <div class="cmp-diff">
            <strong>Takeaway:</strong> ${escapeHtml(state.simpleMode ? r.simpleDiff : r.fullDiff)}
            <span class="cmp-edge-badge ${escapeHtml(r.edge || "tie")}">${escapeHtml(edgeText(r.edge))}</span>
          </div>
        </div>
      `
        )
        .join("");
    }

    renderCompareRows();

    const input = document.getElementById("cmpSearchInput");
    input?.addEventListener("input", () => {
      state.compareQuery = input.value;
      renderCompareRows();
    });
    el.main.querySelectorAll("[data-cmp-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.compareCat = btn.dataset.cmpCat;
        el.main.querySelectorAll("[data-cmp-cat]").forEach((b) => b.classList.toggle("active", b.dataset.cmpCat === state.compareCat));
        renderCompareRows();
      });
    });
  }

  function renderModels() {
    const cats = modelsData.categories || [];
    const models = modelsData.models || [];
    const picks = modelsData.quickPicks || [];
    const addons = modelsData.addons || [];
    const catMap = new Map(cats.map((c) => [c.id, c.label]));
    const calcModels = models.filter((m) => typeof m.inputPerM === "number" && typeof m.outputPerM === "number");

    function computeCost(m) {
      if (!m || typeof m.inputPerM !== "number" || typeof m.outputPerM !== "number") return 0;
      const inRate = state.modelEstJan2027 && m.jan2027 ? m.jan2027.inputPerM : m.inputPerM;
      const outRate = state.modelEstJan2027 && m.jan2027 ? m.jan2027.outputPerM : m.outputPerM;
      const cacheRate =
        state.modelEstJan2027 && m.jan2027?.cacheReadPerM != null
          ? m.jan2027.cacheReadPerM
          : m.cacheReadPerM != null
          ? m.cacheReadPerM
          : inRate;
      const effIn = state.modelEstCache
        ? state.modelEstIn * 0.5 * inRate + state.modelEstIn * 0.5 * cacheRate
        : state.modelEstIn * inRate;
      const effOut = state.modelEstOut * outRate;
      let total = effIn + effOut;
      if (state.modelEstBatch && m.batchSupported) total *= 0.5;
      if (state.modelEstRegional && m.regionalPremium) total *= 1.1;
      return total;
    }

    function fmtUsd(val) {
      return val < 10 ? `$${val.toFixed(2)}` : `$${Math.round(val).toLocaleString()}`;
    }

    function fmtPriceCell(m) {
      if (m.unitPrice) return escapeHtml(m.unitPrice);
      const inR = m.inputPerM;
      const outR = m.outputPerM;
      return `$${inR.toFixed(inR < 0.1 ? 3 : 2)} / $${outR.toFixed(outR < 0.1 ? 3 : 2)}<div class="mdl-cache">per 1M in / out</div>`;
    }

    el.main.innerHTML = `
      <section class="home-hero-open">
        <span class="pill red">${icon("sparkles", 13)}<span>Model Garden · ${escapeHtml(modelsData.updatedLabel || "Updated 2026")}</span></span>
        <h1>All Google Cloud AI models &amp; pricing.</h1>
        <p>${state.simpleMode ? "Pick a model by what it is best at — and estimate your monthly bill in seconds." : "First-party Gemini, media, embeddings, partner APIs (Claude, GPT-6, Grok, Meta, Mistral), and open-weight MaaS rates (Global Standard USD)."}</p>
      </section>

      <div class="mdl-picks-grid">
        ${picks
          .map((pk) => {
            const m = models.find((x) => x.id === pk.modelId);
            return `
              <button class="mdl-pick-card" type="button" data-pick-model="${escapeHtml(pk.modelId)}">
                <span class="pill blue" style="align-self:flex-start;">${escapeHtml(pk.label)}</span>
                <strong>${escapeHtml(m ? m.name : pk.modelId)}</strong>
                <span class="sub">${escapeHtml(pk.why)}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <section class="mdl-est-card" aria-label="Monthly AI cost estimator">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <h2 style="margin:0;font-size:1.08rem;font-weight:800;">${icon("dollar", 16)} Simple Monthly Cost Estimator</h2>
          <span class="pill tabular">Global Standard USD</span>
        </div>
        <div class="mdl-est-grid">
          <div>
            <div class="control-grid" style="margin-bottom:10px;">
              <div class="field" style="grid-column:1 / -1;">
                <label for="mdlEstSelect">Model</label>
                <select id="mdlEstSelect">
                  ${calcModels
                    .map(
                      (m) =>
                        `<option value="${escapeHtml(m.id)}" ${state.modelEstId === m.id ? "selected" : ""}>${escapeHtml(m.name)} (${escapeHtml(m.provider)}) — $${m.inputPerM}/$${m.outputPerM} per 1M</option>`
                    )
                    .join("")}
                </select>
              </div>
              <div class="field">
                <label for="mdlEstIn">Input tokens / month: <strong id="mdlEstInVal">${state.modelEstIn}M</strong></label>
                <input id="mdlEstIn" type="range" min="1" max="500" step="1" value="${state.modelEstIn}" />
              </div>
              <div class="field">
                <label for="mdlEstOut">Output tokens / month: <strong id="mdlEstOutVal">${state.modelEstOut}M</strong></label>
                <input id="mdlEstOut" type="range" min="0.5" max="200" step="0.5" value="${state.modelEstOut}" />
              </div>
            </div>
            <div class="pg-toggles" style="margin-bottom:0;">
              <label><input type="checkbox" id="mdlEstCache" ${state.modelEstCache ? "checked" : ""} /> Cache 50% of input</label>
              <label><input type="checkbox" id="mdlEstBatch" ${state.modelEstBatch ? "checked" : ""} /> Batch / Deferred (50% off)</label>
              <label><input type="checkbox" id="mdlEstRegional" ${state.modelEstRegional ? "checked" : ""} /> Regional endpoint (+10%)</label>
              <label><input type="checkbox" id="mdlEstJan27" ${state.modelEstJan2027 ? "checked" : ""} /> Preview Jan 1, 2027 rates</label>
            </div>
          </div>
          <div class="mdl-est-total" id="mdlEstOutBox"></div>
        </div>
      </section>

      <div class="cmp-toolbar">
        <input id="mdlSearchInput" class="exp-search-input" type="search" placeholder="Search any model (e.g. Helium, Carbon, Claude, Veo, DeepSeek, Llama)..." value="${escapeHtml(state.modelsQuery)}" aria-label="Filter AI models" />
        <div class="filter-pills" id="mdlCatPills">
          <button class="filter-pill ${state.modelsCat === "all" ? "active" : ""}" type="button" data-mdl-cat="all">All (${models.length})</button>
          ${cats
            .map((c) => {
              const cnt = models.filter((m) => m.cat === c.id).length;
              return `<button class="filter-pill ${state.modelsCat === c.id ? "active" : ""}" type="button" data-mdl-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)} (${cnt})</button>`;
            })
            .join("")}
        </div>
      </div>

      <div id="mdlCountBar" style="margin-bottom:10px;font-size:0.84rem;color:var(--muted);font-weight:700;"></div>

      <div class="cmp-table-wrap">
        <div class="mdl-head" aria-hidden="true">
          <span>Model &amp; Provider</span>
          <span>What It Is Best At</span>
          <span>Standard Price (USD)</span>
          <span>Cache Read</span>
        </div>
        <div id="mdlRowsMount"></div>
      </div>

      <div class="section-head" style="margin-top:26px;">
        <h2>Add-Ons &amp; Billing Rules</h2>
        <span>Verify live rates before large launches</span>
      </div>
      <div class="mdl-addons-grid">
        ${addons
          .map(
            (a) => `
          <div class="card" style="padding:14px 16px;">
            <div style="font-size:0.86rem;font-weight:800;color:var(--text);">${escapeHtml(a.name)}</div>
            <div style="font-size:0.8rem;color:var(--muted);margin-top:3px;">${escapeHtml(a.price)}</div>
          </div>
        `
          )
          .join("")}
      </div>
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn-ghost btn-sm" href="${escapeHtml(modelsData.sourceUrl)}" target="_blank" rel="noopener noreferrer">Official Google Model Pricing ${icon("external-link", 12)}</a>
        <a class="btn-ghost btn-sm" href="${escapeHtml(modelsData.partnerSourceUrl)}" target="_blank" rel="noopener noreferrer">Official Partner Model Pricing ${icon("external-link", 12)}</a>
      </div>
    `;

    function renderEstimator() {
      const m = calcModels.find((x) => x.id === state.modelEstId) || calcModels[0];
      const cheap = models.find((x) => x.id === "muse-ember-1-1") || m;
      const flag = models.find((x) => x.id === "claude-fable-5-2") || m;
      const curCost = computeCost(m);
      const cheapCost = computeCost(cheap);
      const flagCost = computeCost(flag);
      const maxCost = Math.max(curCost, cheapCost, flagCost, 1);

      const notes = [];
      if (state.modelEstBatch && !m.batchSupported) notes.push("Batch 50% off is not listed for this model.");
      if (state.modelEstRegional && !m.regionalPremium) notes.push("This model uses Global pricing (no +10% regional tier).");
      if (m.jan2027) {
        notes.push(
          state.modelEstJan2027
            ? "Showing Jan 1, 2027 standard rate ($1.50 / $7.50)."
            : "Promo $0.75 / $3.75 ends Dec 31, 2026 — toggle Preview Jan 1, 2027 to plan ahead."
        );
      }

      const box = document.getElementById("mdlEstOutBox");
      if (!box) return;
      box.innerHTML = `
        <div class="mdl-est-price-row">
          <span style="font-size:0.78rem;font-weight:800;color:var(--muted);text-transform:uppercase;letter-spacing:0.06em;">Estimated / Month</span>
          <span class="pill blue">${escapeHtml(m.provider)}</span>
        </div>
        <div class="mdl-est-big">${fmtUsd(curCost)}<span style="font-size:0.86rem;font-weight:700;color:var(--muted);"> /mo</span></div>
        <div class="mdl-bar-pair">
          <div class="mdl-bar-item">
            <span>Selected</span>
            <div class="mdl-bar-track"><div class="mdl-bar-fill" style="width:${Math.max(4, Math.round((curCost / maxCost) * 100))}%;"></div></div>
            <span style="text-align:right;">${fmtUsd(curCost)}</span>
          </div>
          <div class="mdl-bar-item">
            <span>Muse Ember 1.1</span>
            <div class="mdl-bar-track"><div class="mdl-bar-fill cheap" style="width:${Math.max(4, Math.round((cheapCost / maxCost) * 100))}%;"></div></div>
            <span style="text-align:right;">${fmtUsd(cheapCost)}</span>
          </div>
          <div class="mdl-bar-item">
            <span>Claude Fable 5.2</span>
            <div class="mdl-bar-track"><div class="mdl-bar-fill flag" style="width:${Math.max(4, Math.round((flagCost / maxCost) * 100))}%;"></div></div>
            <span style="text-align:right;">${fmtUsd(flagCost)}</span>
          </div>
        </div>
        ${notes.length ? `<div style="font-size:0.76rem;font-weight:700;color:var(--yellow);">${notes.map(escapeHtml).join(" · ")}</div>` : ""}
      `;
    }

    function renderModelRows() {
      const q = (state.modelsQuery || "").trim().toLowerCase();
      const filtered = models.filter((m) => {
        if (state.modelsCat !== "all" && m.cat !== state.modelsCat) return false;
        if (!q) return true;
        return `${m.name} ${m.provider} ${catMap.get(m.cat) || ""} ${m.bestFor} ${m.note || ""} ${m.unitPrice || ""}`.toLowerCase().includes(q);
      });

      const bar = document.getElementById("mdlCountBar");
      if (bar) bar.textContent = `Showing ${filtered.length} of ${models.length} Google Cloud models`;

      const mount = document.getElementById("mdlRowsMount");
      if (!mount) return;
      if (!filtered.length) {
        mount.innerHTML = `<p class="empty-cell">No models match your search. Try "Helium", "Claude", "Veo", or "DeepSeek".</p>`;
        return;
      }

      mount.innerHTML = filtered
        .map(
          (m) => `
        <div class="mdl-row">
          <div>
            <div class="mdl-name">${escapeHtml(m.name)}</div>
            <div class="mdl-meta">
              <span class="pill">${escapeHtml(m.provider)}</span>
              <span class="pill ${m.cat === "gemini" ? "blue" : m.cat === "media" ? "yellow" : m.cat === "partner" ? "indigo" : "green"}">${escapeHtml(catMap.get(m.cat) || m.cat)}</span>
              ${m.jan2027 ? `<span class="pill red">Changes Jan 1</span>` : ""}
            </div>
          </div>
          <div>
            <div class="mdl-cell-label">Best For</div>
            <div class="mdl-best">${escapeHtml(m.bestFor)}</div>
            ${m.note ? `<div class="mdl-note">${escapeHtml(m.note)}</div>` : ""}
          </div>
          <div>
            <div class="mdl-cell-label">Standard Price (USD)</div>
            <div class="mdl-price">${fmtPriceCell(m)}</div>
          </div>
          <div>
            <div class="mdl-cell-label">Cache Read</div>
            <div class="mdl-cache">${m.cacheReadPerM != null ? `$${m.cacheReadPerM}/1M` : "—"}</div>
          </div>
        </div>
      `
        )
        .join("");
    }

    renderEstimator();
    renderModelRows();

    const sel = document.getElementById("mdlEstSelect");
    const inSlider = document.getElementById("mdlEstIn");
    const outSlider = document.getElementById("mdlEstOut");
    sel?.addEventListener("change", () => {
      state.modelEstId = sel.value;
      renderEstimator();
    });
    inSlider?.addEventListener("input", () => {
      state.modelEstIn = Number(inSlider.value);
      const lbl = document.getElementById("mdlEstInVal");
      if (lbl) lbl.textContent = `${state.modelEstIn}M`;
      renderEstimator();
    });
    outSlider?.addEventListener("input", () => {
      state.modelEstOut = Number(outSlider.value);
      const lbl = document.getElementById("mdlEstOutVal");
      if (lbl) lbl.textContent = `${state.modelEstOut}M`;
      renderEstimator();
    });
    document.getElementById("mdlEstCache")?.addEventListener("change", (e) => {
      state.modelEstCache = e.target.checked;
      renderEstimator();
    });
    document.getElementById("mdlEstBatch")?.addEventListener("change", (e) => {
      state.modelEstBatch = e.target.checked;
      renderEstimator();
    });
    document.getElementById("mdlEstRegional")?.addEventListener("change", (e) => {
      state.modelEstRegional = e.target.checked;
      renderEstimator();
    });
    document.getElementById("mdlEstJan27")?.addEventListener("change", (e) => {
      state.modelEstJan2027 = e.target.checked;
      renderEstimator();
    });

    el.main.querySelectorAll("[data-pick-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.pickModel;
        const target = models.find((x) => x.id === id);
        if (!target) return;
        if (typeof target.inputPerM === "number" && typeof target.outputPerM === "number") {
          state.modelEstId = id;
          if (sel) sel.value = id;
          renderEstimator();
          document.querySelector(".mdl-est-card")?.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          state.modelsCat = target.cat;
          state.modelsQuery = "";
          const sIn = document.getElementById("mdlSearchInput");
          if (sIn) sIn.value = "";
          el.main.querySelectorAll("[data-mdl-cat]").forEach((b) => b.classList.toggle("active", b.dataset.mdlCat === state.modelsCat));
          renderModelRows();
          document.getElementById("mdlCountBar")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    const mSearch = document.getElementById("mdlSearchInput");
    mSearch?.addEventListener("input", () => {
      state.modelsQuery = mSearch.value;
      renderModelRows();
    });
    el.main.querySelectorAll("[data-mdl-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modelsCat = btn.dataset.mdlCat;
        el.main.querySelectorAll("[data-mdl-cat]").forEach((b) => b.classList.toggle("active", b.dataset.mdlCat === state.modelsCat));
        renderModelRows();
      });
    });
  }

  function renderSketchbook() {
    const sketches = data.sketches || [];
    const pillars = ["All", "Compute Engine", "Kubernetes (GKE)", "Cloud Storage", "BigQuery", "Vertex AI", "Architecture"];
    const filtered = state.sketchFilter === "All" ? sketches : sketches.filter((s) => s.pillar === state.sketchFilter);

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill indigo">${icon("pen-tool", 13)}<span>${sketches.length} Visual Whiteboard Sketches</span></span>
        <h1>5-Pillar Visual Sketchbook</h1>
        <p>Learn every architecture, pricing lever, and gotcha visually — click any sketch to zoom in and read its 30-second takeaway.</p>
      </div>

      <div class="filter-pills" style="margin-bottom: 16px;">
        ${pillars
          .map((p) => {
            const count = p === "All" ? sketches.length : sketches.filter((s) => s.pillar === p).length;
            return `<button class="filter-pill ${state.sketchFilter === p ? "active" : ""}" type="button" data-sk-filter="${escapeHtml(p)}">${escapeHtml(p)} (${count})</button>`;
          })
          .join("")}
      </div>

      <div class="sketch-grid">
        ${filtered
          .map((s) => {
            const realIdx = sketches.indexOf(s);
            return `
              <div class="sketch-tile" role="button" tabindex="0" data-sk-idx="${realIdx}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <span class="pill">${escapeHtml(s.pillar)}</span>
                  <span class="sketch-zoom-hint">Click to zoom</span>
                </div>
                ${renderSketchMedia(s.file, `./sketches/${s.file}`, s.title)}
                <h3>${escapeHtml(s.title)}</h3>
                <p>${escapeHtml(s.takeaway)}</p>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    el.main.querySelectorAll("[data-sk-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sketchFilter = btn.dataset.skFilter;
        renderSketchbook();
      });
    });

    el.main.querySelectorAll("[data-sk-idx]").forEach((tile) => {
      const open = () => openLightboxByIndex(Number(tile.dataset.skIdx));
      tile.addEventListener("click", open);
      tile.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  let activeTocObserver = null;

  function renderModule() {
    if (activeTocObserver) {
      activeTocObserver.disconnect();
      activeTocObserver = null;
    }

    const modIndex = curriculum.findIndex((m) => m.id === state.moduleId);
    const mod = modIndex >= 0 ? curriculum[modIndex] : curriculum[0];
    if (!mod) return;
    const prevMod = modIndex > 0 ? curriculum[modIndex - 1] : null;
    const nextMod = modIndex >= 0 && modIndex < curriculum.length - 1 ? curriculum[modIndex + 1] : null;

    const done = state.doneModules.has(mod.id);
    const available = new Set(getAvailableLevels(mod.markdown));
    if (state.levelFilter !== "all" && !available.has(state.levelFilter)) {
      state.levelFilter = "all";
    }
    const filteredMd = filterMarkdownByLevel(mod.markdown, state.levelFilter);

    const allFilters = [
      ["all", state.simpleMode ? "Full Guide" : "All Levels"],
      ["noob", state.simpleMode ? "Start Simple" : "Level 0: Noob"],
      ["arch", state.simpleMode ? "How It Works" : "Level 1: Under the Hood"],
      ["features", state.simpleMode ? "Key Features" : "Level 2: Features"],
      ["expert", state.simpleMode ? "Pro Tips" : "Level 3: Expert"],
      ["check", state.simpleMode ? "Quick Check" : "Level 4: Decision/Quiz"]
    ];
    const visibleFilters = allFilters.filter(([k]) => k === "all" || available.has(k));
    const tocHeadings = (mod.headings || []).filter((h) => !/^table of contents$/i.test(h));
    const modPillar = MODULE_TO_PILLAR[mod.id] || "";
    const shortHeading = (h) => h.replace(/^Level \d+(?:\s*\([^)]+\))?:\s*/i, "").replace(/`/g, "");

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
        <div style="display:flex;gap:7px;align-items:center;flex-wrap:wrap;">
          ${
            modPillar
              ? `
            <button id="modPlayBtn" type="button" class="btn-primary">${icon("play", 13)}<span>Play Interactive Lab</span></button>
            <button id="modExploreBtn" type="button" class="btn-ghost">${icon("layers", 13)}<span>Every Detail</span></button>
            <button id="modChallengeBtn" type="button" class="btn-ghost">${icon("shield-alert", 13)}<span>Challenges</span></button>
          `
              : ""
          }
          <button id="toggleDoneBtn" type="button" class="${done ? "btn-primary" : "btn-ghost"}">
            ${done ? `${icon("check", 13)}<span>Completed</span>` : "Mark Complete"}
          </button>
        </div>
      </div>

      ${
        tocHeadings.length > 1
          ? `<div class="module-toc-bar" aria-label="Quick section jump">
              <span class="module-toc-label">Sections:</span>
              ${tocHeadings
                .map(
                  (h) =>
                    `<button class="toc-jump-btn" type="button" data-toc-slug="${escapeHtml(slugifyHeading(h))}">${escapeHtml(shortHeading(h))}</button>`
                )
                .join("")}
            </div>`
          : ""
      }

      <div class="reader-layout">
        <div>
          <article class="md-body">${renderMarkdown(filteredMd)}</article>

          <div class="module-footer-nav">
            <div>${prevMod ? `<button class="btn-ghost" type="button" id="prevModBtn">${icon("arrow-left", 14)}<span>${escapeHtml(prevMod.shortTitle)}</span></button>` : ""}</div>
            <div>${nextMod ? `<button class="btn-primary" type="button" id="nextModBtn"><span>Next: ${escapeHtml(nextMod.shortTitle)}</span>${icon("arrow-right", 14)}</button>` : ""}</div>
          </div>
        </div>

        ${
          tocHeadings.length > 1
            ? `<aside class="toc-rail" aria-label="On this page">
                <div class="toc-rail-title">On this page</div>
                ${tocHeadings
                  .map(
                    (h, idx) =>
                      `<button class="toc-rail-btn ${idx === 0 ? "active" : ""}" type="button" data-toc-slug="${escapeHtml(slugifyHeading(h))}">${escapeHtml(shortHeading(h))}</button>`
                  )
                  .join("")}
              </aside>`
            : ""
        }
      </div>
    `;

    // Wire IntersectionObserver for desktop sticky outline rail
    if (typeof IntersectionObserver !== "undefined" && tocHeadings.length > 1) {
      const headingEls = tocHeadings
        .map((h) => document.getElementById(slugifyHeading(h)))
        .filter(Boolean);
      const railBtns = [...el.main.querySelectorAll(".toc-rail-btn")];
      if (headingEls.length && railBtns.length) {
        activeTocObserver = new IntersectionObserver(
          (entries) => {
            const visible = entries.filter((e) => e.isIntersecting);
            if (!visible.length) return;
            const topId = visible[0].target.id;
            railBtns.forEach((b) => b.classList.toggle("active", b.dataset.tocSlug === topId));
          },
          { rootMargin: "-76px 0px -65% 0px", threshold: 0.01 }
        );
        headingEls.forEach((node) => activeTocObserver.observe(node));
      }
    }

    document.getElementById("modPlayBtn")?.addEventListener("click", () => {
      navigate("playground", { playPillar: modPillar });
    });
    document.getElementById("modExploreBtn")?.addEventListener("click", () => {
      navigate("explorer", { explorerPillar: modPillar });
    });
    document.getElementById("modChallengeBtn")?.addEventListener("click", () => {
      navigate("challenges", { challengePillar: modPillar });
    });

    el.main.querySelectorAll(".filter-pill").forEach((b) => {
      b.addEventListener("click", () => {
        state.levelFilter = b.dataset.lvl;
        state.pendingAnchor = "";
        renderModule();
      });
    });

    el.main.querySelectorAll("[data-toc-slug]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const anchor = btn.dataset.tocSlug;
        if (!scrollToAnchor(anchor) && state.levelFilter !== "all") {
          state.levelFilter = "all";
          state.pendingAnchor = anchor;
          renderModule();
        }
      });
    });

    document.getElementById("toggleDoneBtn").addEventListener("click", () => {
      if (state.doneModules.has(mod.id)) state.doneModules.delete(mod.id);
      else state.doneModules.add(mod.id);
      saveDone();
      renderModule();
    });

    document.getElementById("prevModBtn")?.addEventListener("click", () => {
      if (prevMod) navigate("module", { moduleId: prevMod.id, levelFilter: "all" });
    });
    document.getElementById("nextModBtn")?.addEventListener("click", () => {
      if (nextMod) navigate("module", { moduleId: nextMod.id, levelFilter: "all" });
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

    bindSketchCards(el.main);

    if (state.pendingAnchor) {
      const targetAnchor = state.pendingAnchor;
      state.pendingAnchor = "";
      requestAnimationFrame(() => scrollToAnchor(targetAnchor));
    }
  }

  function renderV4Finder() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">Compute Engine v4 &amp; Kubernetes (GKE) Advisor</span>
        <h1>Compute Engine &amp; GKE Advisor</h1>
        <p>Pick the optimal Compute Engine family (<code>N4</code>, <code>C4</code>, <code>C4A</code>, <code>C4D</code>, <code>M4</code>, <code>X4</code>, <code>H4D</code>, <code>A4</code>, <code>TPU</code>) or <strong>GKE Autopilot vs Standard</strong> mode, matching Hyperdisk/GCS storage, and discount lever.</p>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <div class="control-grid">
          <div class="field">
            <label for="wfType">1. Workload Type</label>
            <select id="wfType">
              <option value="microservices">Containerized Microservices / APIs / Workers</option>
              <option value="general">General Backend / Full OS VM App</option>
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
            <label for="wfHost">2. Platform Preference</label>
            <select id="wfHost">
              <option value="auto">Auto-Recommend (GCE vs GKE)</option>
              <option value="gke">Kubernetes (GKE)</option>
              <option value="gce">Compute Engine (VMs)</option>
            </select>
          </div>
          <div class="field">
            <label for="wfPattern">3. Uptime / Traffic Pattern</label>
            <select id="wfPattern">
              <option value="steady">Steady 24/7 Production</option>
              <option value="spiky">Spiky / Bursty / Idle Overnight</option>
              <option value="batch">Fault-Tolerant Batch / AI Training</option>
            </select>
          </div>
          <div class="field">
            <label for="machineSearch">4. Filter v4 Matrix Below</label>
            <input id="machineSearch" type="search" value="${escapeHtml(state.machineQuery)}" placeholder="Filter by N4, C4A, ARM, RAM, TPU, Hyperdisk..." />
          </div>
        </div>
        <div id="finderResult" class="alert tip"></div>
      </div>

      <div class="card" style="margin-bottom:20px;">
        <h3 style="margin-top:0;">Complete Compute Engine 4-Series &amp; AI Silicon Matrix</h3>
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

      <div class="grid-2">
        <div class="card">
          <span class="pill indigo">Zero Node Ops</span>
          <h3 style="margin-top:8px;">GKE Autopilot</h3>
          <p style="font-size:0.88rem;color:var(--muted);">Bills strictly per Pod CPU/RAM requests (zero idle node waste), 1st cluster free of $0.10/hr fee, enforces Workload Identity + CIS node hardening automatically.</p>
        </div>
        <div class="card">
          <span class="pill">Full Node Control</span>
          <h3 style="margin-top:8px;">GKE Standard</h3>
          <p style="font-size:0.88rem;color:var(--muted);">Pick exact <code>N4</code>, <code>C4A</code> (Axion ARM), <code>A4</code> B200 GPU, or Cloud TPU node pools with custom DaemonSets, Spot node pools, and <code>gcsfuse</code> CSI + Anywhere Cache.</p>
        </div>
      </div>
    `;

    const recs = {
      microservices: {
        gke: "GKE Autopilot (or GKE Standard w/ C4A ARM node pool + HPA)",
        gce: "Compute Engine Regional MIG on N4 / C4A + Cloud Load Balancer",
        gkeDisk: "Ephemeral Pod storage or Hyperdisk Balanced PVC (for stateful pods)",
        gceDisk: "Hyperdisk Balanced (auto-delete=yes boot disks per MIG VM)",
        gkeWhy: "GKE handles rolling updates, Gateway/NEG routing, HPA/NAP autoscaling, and Workload Identity cleanly.",
        gceWhy: "Regional MIG balances N4/C4A VMs across 3 zones with auto-healing, rolling updates, Cloud NAT, and IAP."
      },
      general: {
        gke: "GKE Autopilot with Workload Identity + Private Cluster",
        gce: "Compute Engine N4 (n4-standard / custom shape) + IAP",
        disk: "Hyperdisk Balanced",
        why: "N4 delivers 5th-Gen Intel Xeon + Titanium offload + custom RAM shapes; GKE Autopilot removes OS management for containers."
      },
      arm: {
        gke: "GKE Standard (C4A Axion ARM64 Node Pool) or Autopilot ARM Pods",
        gce: "Compute Engine C4A (Google Axion ARM64, debian-12-arm64)",
        disk: "Hyperdisk Balanced",
        why: "Google Axion C4A provides top price-performance per dollar for Go/Python/Node/Java/Rust linux/arm64 workloads."
      },
      db: {
        gke: "GKE StatefulSet + Hyperdisk Extreme PVC (or dedicated GCE VM)",
        gce: "Compute Engine C4 or C4D (Intel Emerald Rapids / AMD Turin)",
        disk: "Hyperdisk Extreme / Hyperdisk Balanced",
        why: "High single-core frequency, up to 192 vCPUs, and independently tuned IOPS without overbuying GB."
      },
      inmem: {
        gke: "Use Compute Engine M4 directly for multi-TB single-node DBs",
        gce: "Compute Engine M4 (248 GB – 6 TB RAM)",
        disk: "Hyperdisk Extreme",
        why: "Single-node vertical memory scale built specifically for SAP HANA & huge Redis clusters."
      },
      sap: {
        gke: "SAP HANA ERP runs on Compute Engine X4, not Kubernetes Pods",
        gce: "Compute Engine X4 (6 TB – 32 TB RAM)",
        disk: "Hyperdisk Extreme",
        why: "Scale-up enterprise architecture up to 1,920 vCPUs and 32 TB RAM."
      },
      hpc: {
        gke: "GKE Standard HPC / JobSet or Compute Engine H4D",
        gce: "Compute Engine H4D (AMD Turin + Cloud RDMA)",
        disk: "Hyperdisk Throughput / Parallel FS",
        why: "Cloud RDMA ~200G low-latency interconnect accelerates tightly coupled MPI/CFD/genomics jobs."
      },
      gpu: {
        gke: "GKE Standard (A4 B200 / L4 GPU Node Pool + gcsfuse CSI)",
        gce: "Compute Engine A4 / A4X (B200) or Vertex AI Custom Training",
        disk: "Hyperdisk ML + GCS HNS + Anywhere Cache",
        why: "Full CUDA stack + NVLink 5 + Anywhere Cache SSD caching eliminates GPU data-starvation bottlenecks."
      },
      tpu: {
        gke: "GKE Standard TPU Slices (v5e / v6e Trillium) + Ray/XPK",
        gce: "Vertex AI Custom Training on Cloud TPU v5e / Trillium / Ironwood",
        disk: "GCS HNS + Anywhere Cache",
        why: "Systolic-array MXUs connected via optical switches scale JAX/PyTorch-XLA Transformers to 256–9,216 chips."
      }
    };

    function updateFinder() {
      const t = document.getElementById("wfType").value;
      const h = document.getElementById("wfHost").value;
      const p = document.getElementById("wfPattern").value;
      const r = recs[t];
      const useGke = h === "gke" || (h === "auto" && (t === "microservices" || t === "arm"));
      const pick = useGke ? r.gke : r.gce;
      const disk = (useGke ? r.gkeDisk : r.gceDisk) || r.disk;
      const why = (useGke ? r.gkeWhy : r.gceWhy) || r.why;
      const discount =
        p === "steady"
          ? "1-Yr or 3-Yr Compute Flexible CUD (~28–46% off — covers BOTH GCE 4-series VMs AND GKE Autopilot/Standard!) or Resource CUD (~37–55%+ off; remember 4-series gets NO automatic SUD)."
          : p === "batch"
          ? "Spot VMs / GKE Spot Pods (60–91% off!) with shutdown hooks & GCS checkpointing."
          : useGke
          ? "GKE Autopilot per-Pod billing + HPA scale-down (zero idle node waste; Spot Pods for burst workers)."
          : "MIG Autoscaling + Instance Schedules to stop dev VMs overnight ($0 CPU/RAM when TERMINATED).";

      document.getElementById("finderResult").innerHTML = `
        <strong>Recommended Compute / GKE:</strong> ${escapeHtml(pick)}<br/>
        <strong>Storage Layer:</strong> ${escapeHtml(disk)}<br/>
        <strong>Cost Strategy:</strong> ${escapeHtml(discount)}<br/>
        <strong>Why:</strong> ${escapeHtml(why)}
      `;
    }

    function renderTable() {
      const q = document.getElementById("machineSearch").value.trim().toLowerCase();
      state.machineQuery = q;
      const rows = data.machines.filter((m) => Object.values(m).join(" ").toLowerCase().includes(q));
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
    document.getElementById("wfHost").addEventListener("change", updateFinder);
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
        <span class="pill green">5-Pillar Interactive TCO Estimator (US Benchmark Rates)</span>
        <h1>5-Pillar Multi-Cloud Cost Calculator</h1>
        <p>Compare monthly costs across <strong>Compute Engine, Kubernetes (GKE), Cloud Storage, BigQuery, and Vertex AI</strong> vs AWS, Azure, Snowflake &amp; Cloudflare R2.</p>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.calcTab === "compute" ? "active" : ""}" type="button" data-tab="compute">1. Compute VMs</button>
        <button class="tab-btn ${state.calcTab === "k8s" ? "active" : ""}" type="button" data-tab="k8s">2. Kubernetes (GKE vs EKS/AKS)</button>
        <button class="tab-btn ${state.calcTab === "storage" ? "active" : ""}" type="button" data-tab="storage">3. Cloud Storage + Egress</button>
        <button class="tab-btn ${state.calcTab === "dw" ? "active" : ""}" type="button" data-tab="dw">4. BigQuery DW</button>
        <button class="tab-btn ${state.calcTab === "ai" ? "active" : ""}" type="button" data-tab="ai">5. Vertex AI GenAI</button>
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
          <div class="field"><label for="cVms">Number of VMs</label><input id="cVms" type="number" min="0" max="10000" value="10" /></div>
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
        const gcpArm = n * hrs * 0.31 * mult;
        const aws = n * hrs * 0.403 * (mult === 0.72 ? 0.63 : mult === 0.54 ? 0.42 : mult);
        const az = n * hrs * 0.384 * (mult === 0.72 ? 0.62 : mult === 0.54 ? 0.40 : mult);
        document.getElementById("cChart").innerHTML =
          renderBars([
            { label: "GCP C4A Axion ARM (8 vCPU)", cost: gcpArm, color: "#0d9488" },
            { label: "GCP N4 x86 (n4-standard-8)", cost: gcp, color: "#4285f4" },
            { label: "AWS (m7i.2xlarge)", cost: aws, color: "#ff9900" },
            { label: "Azure (D8s v5)", cost: az, color: "#0078d4" }
          ]) +
          `<div class="alert" style="margin-top:14px;"><strong>Expert Tip:</strong> Stopping dev VMs overnight (10 hrs/day instead of 24) cuts On-Demand CPU/RAM by <strong>58%</strong>. Containerized Linux apps on <strong>C4A (Google Axion ARM64)</strong> deliver extra price-performance savings!</div>`;
      };
      bindInputs(["cVms", "cHrs", "cDisc"], calc);
      calc();
    } else if (state.calcTab === "k8s") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Kubernetes Cluster Estimator (GKE Autopilot vs Standard vs AWS EKS vs Azure AKS)</h3>
        <div class="control-grid">
          <div class="field"><label for="kCpu">Total Requested Pod vCPUs</label><input id="kCpu" type="number" min="0" max="5000" value="32" /></div>
          <div class="field"><label for="kRam">Total Requested Pod RAM (GiB)</label><input id="kRam" type="number" min="0" max="20000" value="128" /></div>
          <div class="field"><label for="kSlack">Node Headroom Slack on Standard/EKS (%)</label><input id="kSlack" type="number" min="0" max="75" value="25" /></div>
          <div class="field"><label for="kDisc">Pricing / Commitment</label>
            <select id="kDisc">
              <option value="1">On-Demand (Standard Pricing)</option>
              <option value="0.72">1-Year Flexible CUD / Savings Plan (~28-35% off)</option>
              <option value="0.54">3-Year Commitment (~46-55% off)</option>
              <option value="0.32">Spot Pods / Spot Node Pools (~68% off)</option>
            </select>
          </div>
        </div>
        <div id="kChart"></div>
      `;
      const calc = () => {
        const cpu = clampNumber(document.getElementById("kCpu").value, 0, 5000, 32);
        const ram = clampNumber(document.getElementById("kRam").value, 0, 20000, 128);
        const slack = clampNumber(document.getElementById("kSlack").value, 0, 75, 25) / 100;
        const mult = Number(document.getElementById("kDisc").value) || 1;
        const hrs = 730;
        const nodeFactor = 1 / Math.max(0.25, 1 - slack);

        const gkeAuto = (cpu * 0.0445 + ram * 0.0049) * hrs * mult; // 1st cluster mgmt = $0
        const gkeStd = 73 + (cpu * 0.036 + ram * 0.0045) * hrs * nodeFactor * mult; // incl. regional mgmt
        const eks = 73 + (cpu * 0.038 + ram * 0.005) * hrs * nodeFactor * mult;
        const aks = 73 + (cpu * 0.036 + ram * 0.0048) * hrs * nodeFactor * mult;

        document.getElementById("kChart").innerHTML =
          renderBars([
            { label: "GKE Autopilot ($0 slack, 1st free)", cost: gkeAuto, color: "#6d28d9" },
            { label: "GKE Standard (w/ node slack)", cost: gkeStd, color: "#4285f4" },
            { label: "Azure AKS (Uptime SLA)", cost: aks, color: "#0078d4" },
            { label: "AWS EKS ($73 ctrl + slack)", cost: eks, color: "#ff9900" }
          ]) +
          `<div class="alert tip" style="margin-top:14px;"><strong>Why Autopilot Often Wins:</strong> Traditional clusters carry ~${Math.round(slack * 100)}% unallocated VM headroom (plus $73/mo control plane fee). GKE Autopilot waives the 1st cluster fee and bills <strong>strictly for requested Pod CPU/RAM</strong> — plus <strong>Compute Flexible CUDs</strong> discount Autopilot automatically!</div>`;
      };
      bindInputs(["kCpu", "kRam", "kSlack", "kDisc"], calc);
      calc();
    } else if (state.calcTab === "storage") {
      body.innerHTML = `
        <h3 style="margin-top:0;">Cloud Storage + Internet Egress (+ Cloud CDN Offload)</h3>
        <div class="control-grid">
          <div class="field"><label for="sHot">Hot Storage (TB)</label><input id="sHot" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="sCold">Cold Storage (TB)</label><input id="sCold" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="sEg">Internet Egress (TB/mo)</label><input id="sEg" type="number" min="0" max="100000" value="10" /></div>
          <div class="field"><label for="sCdn">Cloud CDN Cache Hit Offload (%)</label><input id="sCdn" type="number" min="0" max="95" value="0" /></div>
        </div>
        <div id="sChart"></div>
      `;
      const calc = () => {
        const hot = clampNumber(document.getElementById("sHot").value, 0, 100000, 0);
        const cold = clampNumber(document.getElementById("sCold").value, 0, 100000, 0);
        const eg = clampNumber(document.getElementById("sEg").value, 0, 100000, 0);
        const cdnPct = clampNumber(document.getElementById("sCdn").value, 0, 95, 0) / 100;
        const gcpEffRate = 0.12 * (1 - cdnPct) + 0.045 * cdnPct;
        const gcpEg = eg * 1000 * gcpEffRate;
        const gcp = hot * 1000 * 0.02 + cold * 1000 * 0.004 + gcpEg;
        const aws = hot * 1000 * 0.023 + cold * 1000 * 0.004 + Math.max(0, eg * 1000 - 100) * 0.09;
        const az = hot * 1000 * 0.018 + cold * 1000 * 0.0036 + Math.max(0, eg * 1000 - 100) * 0.087;
        const r2 = (hot + cold) * 1000 * 0.015;
        const egressNote =
          eg > 0
            ? `<div class="alert warning" style="margin-top:14px;"><strong>Egress Insight:</strong> At ${eg.toLocaleString()} TB/mo egress (${Math.round(cdnPct * 100)}% CDN offload), GCP egress costs <strong>~$${Math.round(gcpEg).toLocaleString()}/mo</strong>. Fronting public assets with <strong>Cloud CDN</strong> or keeping analytics/AI reads inside the <strong>same region</strong> eliminates egress surprises!</div>`
            : `<div class="alert tip" style="margin-top:14px;"><strong>Zero Public Egress:</strong> For internal same-region analytics &amp; AI (GCS → BigQuery / Vertex AI / GKE), internal transfer is $0!</div>`;
        document.getElementById("sChart").innerHTML =
          renderBars([
            { label: "GCP Cloud Storage", cost: gcp, color: "#4285f4" },
            { label: "AWS S3", cost: aws, color: "#ff9900" },
            { label: "Azure Blob", cost: az, color: "#0078d4" },
            { label: "Cloudflare R2 ($0 egress)", cost: r2, color: "#f38020" }
          ]) + egressNote;
      };
      bindInputs(["sHot", "sCold", "sEg", "sCdn"], calc);
      calc();
    } else if (state.calcTab === "dw") {
      body.innerHTML = `
        <h3 style="margin-top:0;">BigQuery Data Warehouse Estimator (On-Demand vs Editions vs Redshift vs Snowflake)</h3>
        <div class="control-grid">
          <div class="field"><label for="dStor">Stored Data (TB Logical)</label><input id="dStor" type="number" min="0" max="100000" value="50" /></div>
          <div class="field"><label for="dScan">Monthly Data Scanned (TiB)</label><input id="dScan" type="number" min="0" max="100000" value="100" /></div>
          <div class="field"><label for="dHrs">BI Active Hours / Day</label><input id="dHrs" type="number" min="0" max="24" value="6" /></div>
          <div class="field"><label for="dSlots">BigQuery Enterprise Slots</label><input id="dSlots" type="number" min="50" max="2000" step="50" value="100" /></div>
          <div class="field"><label for="dComp">BigQuery Storage Mode</label>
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
        const slots = clampNumber(document.getElementById("dSlots").value, 50, 2000, 100);
        const comp = Number(document.getElementById("dComp").value) || 1;

        const bqStor = comp > 1 ? ((stor * 1000) / comp) * 0.03 : stor * 1000 * 0.015;
        const bqOnDemand = bqStor + Math.max(0, scan - 1) * 6.25;
        const bqEditions = bqStor + slots * hrsDay * 30 * 0.06;
        const redshift = stor * 1000 * 0.024 + 32 * hrsDay * 30 * 0.375;
        const snowflake = stor * 1000 * 0.023 + 4 * hrsDay * 30 * 3.0;

        document.getElementById("dChart").innerHTML =
          renderBars([
            { label: "BigQuery On-Demand", cost: bqOnDemand, color: "#4285f4" },
            { label: `BigQuery Enterprise (${slots} slots)`, cost: bqEditions, color: "#34a853" },
            { label: "AWS Redshift Serverless (32 RPU)", cost: redshift, color: "#ff9900" },
            { label: "Snowflake Medium (4 cr/hr)", cost: snowflake, color: "#29b5e8" }
          ]) +
          `<div class="alert tip" style="margin-top:14px;"><strong>Crossover Rule:</strong> Under ~200 TiB/mo scanned, <strong>BigQuery On-Demand</strong> stays super cheap ($0 idle!). Above ~250–300 TiB/mo, switching to <strong>BigQuery Enterprise Editions + Physical Storage</strong> cuts costs dramatically.</div>`;
      };
      bindInputs(["dStor", "dScan", "dHrs", "dSlots", "dComp"], calc);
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
        const selfHostedGpu = 730 * 3.2;

        document.getElementById("aChart").innerHTML =
          renderBars([
            { label: "Vertex AI Gemini Flash (Online)", cost: flashOnline, color: "#4285f4" },
            { label: "Vertex AI Optimized (Batch/Cache)", cost: optimized, color: "#34a853" },
            { label: "Self-Hosted 70B GPU Node (24/7)", cost: selfHostedGpu, color: "#ea4335" }
          ]) +
          `<div class="alert" style="margin-top:14px;"><strong>Golden Rule:</strong> Start with Serverless Gemini Flash + Context Caching / Batch API before renting 24/7 GPUs — self-hosted nodes bill even at 0 users!</div>`;
      };
      bindInputs(["aIn", "aOut", "aOpt"], calc);
      calc();
    }
  }

  function renderCliBuilder() {
    el.main.innerHTML = `
      <div class="hero">
        <span class="pill">5-Pillar Production Snippets</span>
        <h1>⌨️ CLI, YAML &amp; SDK Builder</h1>
        <p>Customize your Project, Region/Zone, Machine Type, GKE Cluster, GCS Bucket, and BigQuery Dataset once — generate safe commands across all <strong>5 Pillars</strong>.</p>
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
          <div class="field"><label for="cliCluster">GKE Cluster Name</label><input id="cliCluster" value="prod-autopilot" /></div>
          <div class="field"><label for="cliBucket">GCS Bucket Name</label><input id="cliBucket" value="acme-datalake-us" /></div>
          <div class="field"><label for="cliDs">BigQuery Dataset</label><input id="cliDs" value="analytics_prod" /></div>
        </div>
      </div>

      <div class="tabs">
        <button class="tab-btn ${state.cliTab === "compute" ? "active" : ""}" type="button" data-cli-tab="compute">1. Compute Engine</button>
        <button class="tab-btn ${state.cliTab === "k8s" ? "active" : ""}" type="button" data-cli-tab="k8s">2. Kubernetes (GKE)</button>
        <button class="tab-btn ${state.cliTab === "storage" ? "active" : ""}" type="button" data-cli-tab="storage">3. Cloud Storage</button>
        <button class="tab-btn ${state.cliTab === "bq" ? "active" : ""}" type="button" data-cli-tab="bq">4. BigQuery</button>
        <button class="tab-btn ${state.cliTab === "vertex" ? "active" : ""}" type="button" data-cli-tab="vertex">5. Vertex AI</button>
      </div>

      <div id="cliOut" class="card"></div>
    `;

    el.main.querySelectorAll("[data-cli-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        state.cliTab = b.dataset.cliTab;
        el.main.querySelectorAll("[data-cli-tab]").forEach((x) => x.classList.toggle("active", x.dataset.cliTab === state.cliTab));
        build();
      });
    });

    function build() {
      const p = document.getElementById("cliProj").value.trim() || "my-gcp-project";
      const z = document.getElementById("cliZone").value.trim() || "us-central1-a";
      const reg = z.replace(/-[a-z]$/, "");
      const m = document.getElementById("cliMach").value;
      const imageFamily = m.startsWith("c4a-") ? "debian-12-arm64" : "debian-12";
      const vm = document.getElementById("cliVm").value.trim() || "app-node-1";
      const cl = document.getElementById("cliCluster").value.trim() || "prod-autopilot";
      const b = document.getElementById("cliBucket").value.trim() || "acme-datalake-us";
      const ds = document.getElementById("cliDs").value.trim() || "analytics_prod";

      const byTab = {
        compute: [
          {
            title: "Private v4 VM + Hyperdisk Balanced + Zero Public IP + IAP SSH",
            cmd: `gcloud config set project ${p}\ngcloud compute instances create ${vm} \\\n  --zone=${z} \\\n  --machine-type=${m} \\\n  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30,image-family=${imageFamily},image-project=debian-cloud \\\n  --no-address \\\n  --shielded-secure-boot\n\n# Allow IAP SSH & connect without external IP:\ngcloud compute firewall-rules create allow-ssh-from-iap \\\n  --network=default --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20\ngcloud compute ssh ${vm} --zone=${z} --tunnel-through-iap`
          },
          {
            title: "Fault-Tolerant Spot Worker VM (60–91% Discount)",
            cmd: `gcloud compute instances create ${vm}-spot \\\n  --zone=${z} \\\n  --machine-type=${m} \\\n  --create-disk=auto-delete=yes,boot=yes,type=hyperdisk-balanced,size=30,image-family=${imageFamily},image-project=debian-cloud \\\n  --provisioning-model=SPOT \\\n  --instance-termination-action=DELETE \\\n  --no-address`
          }
        ],
        k8s: [
          {
            title: "Create Private GKE Autopilot Cluster & Connect kubectl",
            cmd: `gcloud services enable container.googleapis.com --project=${p}\ngcloud container clusters create-auto ${cl} \\\n  --project=${p} \\\n  --region=${reg} \\\n  --release-channel=regular \\\n  --enable-private-nodes\n\ngcloud container clusters get-credentials ${cl} --region=${reg} --project=${p}\nkubectl get nodes -o wide`
          },
          {
            title: "Production Deployment + ClusterIP Service + HPA YAML (Workload Identity Ready)",
            cmd: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api-service\nspec:\n  replicas: 2\n  selector:\n    matchLabels: { app: api-service }\n  template:\n    metadata:\n      labels: { app: api-service }\n    spec:\n      serviceAccountName: api-ksa # Bound to IAM via Workload Identity\n      containers:\n        - name: app\n          image: ${reg}-docker.pkg.dev/${p}/apps/api:v1\n          ports: [{ containerPort: 8080 }]\n          resources:\n            requests: { cpu: "250m", memory: "512Mi" }\n            limits: { cpu: "1000m", memory: "1Gi" }\n          readinessProbe:\n            httpGet: { path: /healthz, port: 8080 }\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: api-svc\nspec:\n  type: ClusterIP\n  selector: { app: api-service }\n  ports: [{ port: 80, targetPort: 8080 }]`
          }
        ],
        storage: [
          {
            title: "Create Regional HNS + UBLA Bucket + Parallel Sync",
            cmd: `gcloud storage buckets create gs://${b} \\\n  --project=${p} \\\n  --location=${reg} \\\n  --uniform-bucket-level-access \\\n  --enable-hierarchical-namespace \\\n  --soft-delete-duration=7d\n\ngcloud storage cp -r ./data gs://${b}/raw/\ngcloud storage du -s --readable-sizes gs://${b}/`
          },
          {
            title: "15-Minute Direct Upload/Download Signed URL",
            cmd: `gcloud storage sign-url gs://${b}/report.pdf \\\n  --duration=15m \\\n  --impersonate-service-account=signer@${p}.iam.gserviceaccount.com`
          }
        ],
        bq: [
          {
            title: "Partitioned + Clustered Table DDL & Time Travel Recovery",
            cmd: `bq mk --dataset --location=US ${p}:${ds}\nbq query --use_legacy_sql=false '\nCREATE TABLE \`${p}.${ds}.events\` (\n  event_id STRING, event_date DATE, country STRING, revenue NUMERIC\n)\nPARTITION BY event_date\nCLUSTER BY country\nOPTIONS (require_partition_filter = TRUE);'`
          },
          {
            title: "Dry-Run Cost Check, Max Bytes Cap & Physical Storage Billing",
            cmd: `bq query --use_legacy_sql=false --dry_run \\\n  'SELECT country, SUM(revenue) FROM \`${p}.${ds}.events\` WHERE event_date = "2026-12-01" GROUP BY 1'\n\nbq query --use_legacy_sql=false --maximum_bytes_billed=10737418240 \\\n  'SELECT country, SUM(revenue) FROM \`${p}.${ds}.events\` WHERE event_date = "2026-12-01" GROUP BY 1'\n\nbq update --storage_billing_model=PHYSICAL ${p}:${ds}`
          }
        ],
        vertex: [
          {
            title: "Vertex AI Python SDK (google-genai) With ADC & Structured Output",
            cmd: `import os\nfrom google import genai\nfrom google.genai import types\nfrom pydantic import BaseModel\n\nclient = genai.Client(vertexai=True, project="${p}", location="${reg}")\n\nclass Summary(BaseModel):\n    pillar: str\n    recommendation: str\n\nres = client.models.generate_content(\n    model="gemini-2.5-flash",\n    contents="Summarize optimal storage for 50 TB parquet lake in ${reg}.",\n    config=types.GenerateContentConfig(\n        response_mime_type="application/json",\n        response_schema=Summary,\n        temperature=0.1,\n    ),\n)\nprint(res.text)`
          }
        ]
      };

      const snippets = byTab[state.cliTab] || byTab.compute;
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

    ["cliProj", "cliZone", "cliMach", "cliVm", "cliCluster", "cliBucket", "cliDs"].forEach((id) => {
      const node = document.getElementById(id);
      node.addEventListener("input", build);
      node.addEventListener("change", build);
    });
    build();
  }

  function renderQuiz() {
    const allQuestions = data.quiz || [];
    if (!allQuestions.length) {
      el.main.innerHTML = `<div class="card"><p>No quiz questions available.</p></div>`;
      return;
    }

    const pillars = ["All", "01 — Compute Engine", "02 — Kubernetes (GKE)", "03 — Cloud Storage", "04 — BigQuery", "05 — Vertex AI"];
    const levels = ["All", "Noob", "Intermediate", "Expert"];

    const filteredEntries = allQuestions
      .map((q, origIdx) => ({ q, origIdx }))
      .filter(({ q }) => {
        const pOk = state.quizPillar === "All" || q.module === state.quizPillar;
        const lOk = state.quizLevel === "All" || q.level === state.quizLevel;
        return pOk && lOk;
      });

    const totalAll = allQuestions.length;
    const answeredAll = Object.keys(state.quizAnswers).length;
    const correctAll = allQuestions.filter((q, idx) => state.quizAnswers[idx] === q.answer).length;

    const total = filteredEntries.length;
    if (state.quizIndex >= total) state.quizIndex = 0;

    const current = total ? filteredEntries[state.quizIndex] : null;
    const picked = current ? state.quizAnswers[current.origIdx] : undefined;

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill yellow">Total Score: ${correctAll} / ${answeredAll} answered (${totalAll} total)</span>
        <h1>5-Pillar Mastery Quiz &amp; Flashcards</h1>
        <p>Filter by GCP Pillar and Difficulty across Compute Engine, Kubernetes (GKE), Cloud Storage, BigQuery, and Vertex AI.</p>
      </div>

      <div class="card" style="margin-bottom:16px;">
        <div class="control-grid" style="margin-bottom:10px;">
          <div class="field">
            <label for="qPillar">Filter by Pillar</label>
            <select id="qPillar">
              ${pillars.map((p) => `<option value="${escapeHtml(p)}" ${state.quizPillar === p ? "selected" : ""}>${escapeHtml(p === "All" ? "All 5 Pillars (30 Questions)" : p)}</option>`).join("")}
            </select>
          </div>
          <div class="field">
            <label for="qLevel">Filter by Difficulty</label>
            <select id="qLevel">
              ${levels.map((l) => `<option value="${escapeHtml(l)}" ${state.quizLevel === l ? "selected" : ""}>${escapeHtml(l === "All" ? "All Difficulties" : l)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn ${state.quizMode === "quiz" ? "active" : ""}" type="button" id="modeQuiz">Multiple-Choice Quiz</button>
          <button class="tab-btn ${state.quizMode === "flashcards" ? "active" : ""}" type="button" id="modeCards">Flashcard Mode</button>
          <button class="btn-ghost" type="button" id="resetQuizBtn">Reset Score</button>
        </div>
      </div>

      <div class="card">
        ${
          !current
            ? `<p class="empty-cell">No questions match this pillar &amp; difficulty combination. Choose "All" to see more.</p>`
            : `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <span class="pill">${escapeHtml(current.q.module)} · ${escapeHtml(current.q.level)}</span>
            <span style="font-size:0.85rem;color:var(--muted);">Question ${state.quizIndex + 1} of ${total}</span>
          </div>

          ${
            state.quizMode === "quiz"
              ? `
            <h3 style="margin-top:6px;">${formatInline(current.q.q)}</h3>
            <div>
              ${current.q.options
                .map((opt, idx) => {
                  let cls = "quiz-opt";
                  if (picked !== undefined) {
                    if (idx === current.q.answer) cls += " correct";
                    else if (idx === picked) cls += " wrong";
                  }
                  return `<button class="${cls}" type="button" data-opt="${idx}">${formatInline(opt)}</button>`;
                })
                .join("")}
            </div>
            ${
              picked !== undefined
                ? `<div class="alert ${picked === current.q.answer ? "tip" : "warning"}" style="margin-top:14px;">
                    <strong>${picked === current.q.answer ? "Correct!" : "Not quite."}</strong> ${formatInline(current.q.explain)}
                  </div>`
                : ""
            }
          `
              : `
            <div class="flashcard-box" id="flashCard" role="button" tabindex="0">
              <div style="font-size:0.78rem;color:var(--muted);margin-bottom:6px;">${state.flippedCard ? "ANSWER" : "QUESTION (Click to flip)"}</div>
              <h3 style="margin:0;">${formatInline(state.flippedCard ? current.q.options[current.q.answer] : current.q.q)}</h3>
              ${state.flippedCard ? `<p style="margin-top:10px;color:var(--muted);">${formatInline(current.q.explain)}</p>` : ""}
            </div>
          `
          }

          <div style="display:flex;justify-content:space-between;margin-top:18px;">
            <button class="btn-ghost" type="button" id="prevQ" ${state.quizIndex === 0 ? "disabled" : ""}>← Previous</button>
            <button class="btn-primary" type="button" id="nextQ">${state.quizIndex === total - 1 ? "Finish / Back to 1" : "Next →"}</button>
          </div>
        `
        }
      </div>
    `;

    document.getElementById("qPillar").addEventListener("change", (e) => {
      state.quizPillar = e.target.value;
      state.quizIndex = 0;
      state.flippedCard = false;
      renderQuiz();
    });
    document.getElementById("qLevel").addEventListener("change", (e) => {
      state.quizLevel = e.target.value;
      state.quizIndex = 0;
      state.flippedCard = false;
      renderQuiz();
    });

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

    if (current) {
      if (state.quizMode === "quiz") {
        el.main.querySelectorAll("[data-opt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.quizAnswers[current.origIdx] = Number(btn.dataset.opt);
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
  }

  function getPillarProducts() {
    if (Array.isArray(encyclopedia.products) && encyclopedia.products.length) {
      return encyclopedia.products;
    }
    return [
      { id: "compute", name: "Compute Engine", badge: "Pillar 1", moduleId: "01-compute", tagline: "GCE v4 Silicon, Titanium, Hyperdisk & Pricing", cards: [] },
      { id: "kubernetes", name: "Kubernetes (GKE)", badge: "Pillar 2", moduleId: "02-kubernetes", tagline: "Autopilot vs Standard, HPA/VPA/NAP & Networking", cards: [] },
      { id: "storage", name: "Cloud Storage", badge: "Pillar 3", moduleId: "03-storage", tagline: "Storage Classes, Autoclass, HNS & Anywhere Cache", cards: [] },
      { id: "bigquery", name: "BigQuery", badge: "Pillar 4", moduleId: "04-bigquery", tagline: "Capacitor, Dremel, Partitioning & Physical Storage", cards: [] },
      { id: "vertex", name: "Vertex AI", badge: "Pillar 5", moduleId: "05-vertex", tagline: "Gemini, RAG Vector Search, Model Garden & Spot Training", cards: [] }
    ];
  }

  function renderPlayground() {
    const products = getPillarProducts();
    const activePillar = PILLAR_IDS.includes(state.playPillar) ? state.playPillar : "compute";
    const activeProd = products.find((p) => p.id === activePillar) || products[0];

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill blue">${icon("play", 13)}<span>Interactive Live Simulators · Zero Cloud Cost</span></span>
        <h1>Play &amp; Learn Labs</h1>
        <p>${escapeHtml(state.simpleMode ? ((simpleGuide.pillars || []).find((p) => p.id === activePillar)?.oneLiner || activeProd.tagline) : (activeProd.tagline || "Toggle real production knobs, trigger live failure scenarios, spot billing traps before prod, and copy exact gcloud/YAML/SQL/Python code."))}</p>
      </div>

      <div class="pg-toolbar">
        <div class="tabs" style="margin-bottom:0;">
          ${products
            .map(
              (p) =>
                `<button class="tab-btn ${p.id === activePillar ? "active" : ""}" type="button" data-pg-pillar="${escapeHtml(p.id)}"><span class="p-dot ${escapeHtml(p.id)}"></span> ${escapeHtml(p.name)}</button>`
            )
            .join("")}
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;">
          <button type="button" class="btn-ghost" id="pgToExplorerBtn">${icon("layers", 13)}<span>Every Detail (${(activeProd.cards || []).length})</span></button>
          <button type="button" class="btn-ghost" id="pgToChallengeBtn">${icon("shield-alert", 13)}<span>Challenges</span></button>
          <button type="button" class="btn-primary" id="pgToModuleBtn">${icon("book-open", 13)}<span>Open Module</span>${icon("arrow-right", 13)}</button>
        </div>
      </div>

      ${(() => {
        const intro = (simpleGuide.labIntros || {})[activePillar];
        if (!intro || !state.simpleMode) return "";
        return `
          <div class="pg-intro-box">
            <p>${icon("lightbulb", 14)} <strong>In plain English:</strong> ${escapeHtml(intro.summary)}</p>
            <details class="simple-words" style="background:var(--surface);">
              <summary>Fancy words in this lab (${(intro.terms || []).length})</summary>
              <div class="pg-terms-grid">
                ${(intro.terms || []).map(([t, d]) => `<div class="pg-term-chip"><strong>${escapeHtml(t)}</strong>${escapeHtml(d)}</div>`).join("")}
              </div>
            </details>
          </div>
        `;
      })()}

      <div id="playgroundMount"></div>
    `;

    el.main.querySelectorAll("[data-pg-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.playPillar = btn.dataset.pgPillar;
        syncHash();
        renderPlayground();
      });
    });

    document.getElementById("pgToExplorerBtn")?.addEventListener("click", () => {
      navigate("explorer", { explorerPillar: activePillar });
    });
    document.getElementById("pgToChallengeBtn")?.addEventListener("click", () => {
      navigate("challenges", { challengePillar: activePillar });
    });
    document.getElementById("pgToModuleBtn")?.addEventListener("click", () => {
      navigate("module", { moduleId: activeProd.moduleId || "01-compute", levelFilter: "all" });
    });

    const mount = document.getElementById("playgroundMount");
    if (playgroundsApi && typeof playgroundsApi.render === "function") {
      playgroundsApi.render(mount, activePillar, { escapeHtml, copyToClipboard });
    } else {
      mount.innerHTML = `<div class="card"><p class="empty-cell">Playground engine failed to load.</p></div>`;
    }
  }

  function saveMasteredDetails() {
    safeStorageSet(STORAGE_KEY_EXPLORER, JSON.stringify([...state.masteredDetails]));
  }

  function renderExplorer() {
    const products = getPillarProducts();
    const allCardsCount = products.reduce((sum, p) => sum + (p.cards || []).length, 0);
    const activePillar =
      state.explorerPillar === "all" || PILLAR_IDS.includes(state.explorerPillar)
        ? state.explorerPillar
        : "compute";
    const levels = ["All", "Noob", "Intermediate", "Expert"];

    const countMasteredAll = () =>
      products.reduce(
        (sum, p) => sum + (p.cards || []).filter((c) => state.masteredDetails.has(c.id)).length,
        0
      );

    el.main.innerHTML = `
      <div class="hero">
        <div class="exp-header-card" style="margin-bottom:0;">
          <div>
            <span class="pill green" id="expTotalBadge">${countMasteredAll()} / ${allCardsCount} Details Mastered</span>
            <h1>Every Detail Explorer</h1>
            <p>Zero-omission deep dive across every SKU, Kubernetes object, GCS rule, BigQuery storage engine detail, and Vertex AI knob — complete with syntax, billing impact, and traps.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-primary" id="expToPgBtn">${icon("play", 13)}<span>Open Live Playground</span></button>
          </div>
        </div>
      </div>

      <div class="tabs" id="expPillarTabs">
        <button class="tab-btn ${activePillar === "all" ? "active" : ""}" type="button" data-exp-pillar="all">All 5 Pillars (${allCardsCount})</button>
        ${products
          .map(
            (p) =>
              `<button class="tab-btn ${activePillar === p.id ? "active" : ""}" type="button" data-exp-pillar="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${(p.cards || []).length})</button>`
          )
          .join("")}
      </div>

      <div class="exp-filter-bar">
        <input id="expSearchInput" class="exp-search-input" type="search" placeholder="Filter every flag, SKU, pricing rule, or trap..." value="${escapeHtml(state.explorerQuery)}" aria-label="Filter product details" />
        <div class="filter-pills" id="expLevelPills">
          ${levels
            .map((lvl) => {
              const display = state.simpleMode
                ? lvl === "Noob"
                  ? "Easy"
                  : lvl === "Intermediate"
                  ? "Medium"
                  : lvl === "Expert"
                  ? "Deep Dive"
                  : lvl
                : lvl;
              return `<button class="filter-pill ${state.explorerLevel === lvl ? "active" : ""}" type="button" data-exp-lvl="${escapeHtml(lvl)}">${escapeHtml(display)}</button>`;
            })
            .join("")}
        </div>
        <label class="exp-master-label ${state.explorerOnlyUnmastered ? "done" : ""}" id="expUnmasteredWrap">
          <input type="checkbox" id="expUnmasteredChk" ${state.explorerOnlyUnmastered ? "checked" : ""} />
          Unmastered only
        </label>
        <button type="button" class="btn-ghost" id="expClearFiltersBtn">Reset Filters</button>
      </div>

      <div id="expSummaryBar" style="margin-bottom:12px;font-size:0.86rem;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"></div>
      <div class="exp-grid" id="expGridMount"></div>
    `;

    function renderExplorerCards() {
      const targetProducts =
        activePillar === "all" ? products : products.filter((p) => p.id === activePillar);
      const q = (state.explorerQuery || "").trim().toLowerCase();
      const allInScope = [];
      for (const prod of targetProducts) {
        for (const card of prod.cards || []) {
          allInScope.push({ prod, card });
        }
      }

      const filtered = allInScope.filter(({ prod, card }) => {
        if (state.explorerLevel !== "All" && card.level !== state.explorerLevel) return false;
        if (state.explorerOnlyUnmastered && state.masteredDetails.has(card.id)) return false;
        if (q) {
          const blob = [
            prod.name,
            card.category,
            card.level,
            card.title,
            card.analogy,
            ...(card.details || []),
            card.flagsOrSyntax,
            card.pricingImpact,
            card.trap
          ]
            .join(" ")
            .toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      });

      const masteredInScope = allInScope.filter(({ card }) => state.masteredDetails.has(card.id)).length;
      const totalBadge = document.getElementById("expTotalBadge");
      if (totalBadge) {
        totalBadge.textContent = `${countMasteredAll()} / ${allCardsCount} Details Mastered`;
      }

      const summaryBar = document.getElementById("expSummaryBar");
      if (summaryBar) {
        summaryBar.innerHTML = `
          <span>Showing <strong>${filtered.length}</strong> of ${allInScope.length} details</span>
          <span>Scope mastery: <strong>${masteredInScope} / ${allInScope.length}</strong></span>
        `;
      }

      const grid = document.getElementById("expGridMount");
      if (!filtered.length) {
        grid.innerHTML = `<div class="card"><p class="empty-cell">No product details match the current filters. Try clearing your filter query.</p></div>`;
        return;
      }

      grid.innerHTML = filtered
        .map(({ prod, card }, idx) => {
          const done = state.masteredDetails.has(card.id);
          const lvlCls = card.level === "Noob" ? "green" : card.level === "Intermediate" ? "yellow" : "red";
          const lvlLabel = state.simpleMode
            ? card.level === "Noob"
              ? "Easy"
              : card.level === "Intermediate"
              ? "Medium"
              : "Deep Dive"
            : card.level;
          const techBlock = `
              <ul class="exp-details-list">
                ${(card.details || []).map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
              </ul>
              <div class="exp-meta-grid">
                <div class="exp-meta-box">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
                    <strong>${icon("terminal", 12)} Flags / Syntax</strong>
                    <button type="button" class="btn-ghost btn-sm" data-exp-copy="${idx}">Copy</button>
                  </div>
                  <code style="word-break:break-word;display:block;">${escapeHtml(card.flagsOrSyntax || "")}</code>
                </div>
                <div class="exp-meta-box">
                  <strong>${icon("dollar", 12)} Pricing Impact</strong>
                  <div style="margin-top:4px;">${escapeHtml(card.pricingImpact || "")}</div>
                </div>
              </div>`;
          return `
            <article class="card exp-card ${done ? "mastered" : ""}">
              <div class="exp-card-head">
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <span class="pill ${lvlCls}">${escapeHtml(lvlLabel)}</span>
                  <span class="pill">${escapeHtml(prod.name)} · ${escapeHtml(card.category)}</span>
                </div>
                <label class="exp-master-label ${done ? "done" : ""}">
                  <input type="checkbox" data-master-id="${escapeHtml(card.id)}" ${done ? "checked" : ""} />
                  <span>${done ? `${icon("check", 12)} Mastered` : "Mark Mastered"}</span>
                </label>
              </div>
              <h3 style="margin:2px 0;">${escapeHtml(card.title)}</h3>
              <div class="exp-analogy"><strong>${icon("lightbulb", 13)} ${state.simpleMode ? "Simple picture:" : "Whiteboard Analogy:"}</strong> ${escapeHtml(card.analogy)}</div>
              <div class="exp-trap"><strong>${icon("alert-triangle", 13)} ${state.simpleMode ? "Watch out:" : "Production Trap:"}</strong> ${escapeHtml(card.trap || "")}</div>
              ${
                state.simpleMode
                  ? `<details class="simple-more"><summary>Show tech details &amp; commands</summary><div class="simple-more-body">${techBlock}</div></details>`
                  : techBlock
              }
              <div class="exp-card-foot">
                <button type="button" class="btn-primary" data-exp-play="${escapeHtml(prod.id)}">${icon("play", 13)}<span>Test in Playground</span></button>
                <button type="button" class="btn-ghost" data-exp-mod="${escapeHtml(prod.moduleId)}">${icon("book-open", 13)}<span>Open Module</span></button>
              </div>
            </article>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-master-id]").forEach((chk) => {
        chk.addEventListener("change", () => {
          const id = chk.dataset.masterId;
          if (chk.checked) state.masteredDetails.add(id);
          else state.masteredDetails.delete(id);
          saveMasteredDetails();
          renderExplorerCards();
        });
      });

      grid.querySelectorAll("[data-exp-copy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = filtered[Number(btn.dataset.expCopy)];
          if (item) copyToClipboard(item.card.flagsOrSyntax || "", btn);
        });
      });

      grid.querySelectorAll("[data-exp-play]").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigate("playground", { playPillar: btn.dataset.expPlay });
        });
      });

      grid.querySelectorAll("[data-exp-mod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigate("module", { moduleId: btn.dataset.expMod, levelFilter: "all" });
        });
      });
    }

    el.main.querySelectorAll("[data-exp-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.explorerPillar = btn.dataset.expPillar;
        syncHash();
        renderExplorer();
      });
    });

    document.getElementById("expToPgBtn")?.addEventListener("click", () => {
      navigate("playground", { playPillar: activePillar === "all" ? "compute" : activePillar });
    });

    const expSearchInput = document.getElementById("expSearchInput");
    expSearchInput?.addEventListener("input", () => {
      state.explorerQuery = expSearchInput.value;
      renderExplorerCards();
    });

    el.main.querySelectorAll("[data-exp-lvl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.explorerLevel = btn.dataset.expLvl;
        el.main.querySelectorAll("[data-exp-lvl]").forEach((b) => {
          b.classList.toggle("active", b.dataset.expLvl === state.explorerLevel);
        });
        renderExplorerCards();
      });
    });

    const unmasteredChk = document.getElementById("expUnmasteredChk");
    unmasteredChk?.addEventListener("change", () => {
      state.explorerOnlyUnmastered = unmasteredChk.checked;
      document.getElementById("expUnmasteredWrap")?.classList.toggle("done", state.explorerOnlyUnmastered);
      renderExplorerCards();
    });

    document.getElementById("expClearFiltersBtn")?.addEventListener("click", () => {
      state.explorerLevel = "All";
      state.explorerQuery = "";
      state.explorerOnlyUnmastered = false;
      renderExplorer();
    });

    renderExplorerCards();
  }

  function saveChallengeAnswers() {
    safeStorageSet(STORAGE_KEY_CHALLENGES, JSON.stringify(state.challengeAnswers));
  }

  function renderChallenges() {
    const products = getPillarProducts();
    const challenges = encyclopedia.challenges || [];
    const activePillar = PILLAR_IDS.includes(state.challengePillar) ? state.challengePillar : "all";

    const pillarStats = products.map((p) => {
      const items = challenges.filter((c) => c.playgroundId === p.id);
      const solved = items.filter((c) => state.challengeAnswers[c.id] === c.answer).length;
      const mastered = items.length > 0 && solved === items.length;
      return { prod: p, items, solved, total: items.length, mastered };
    });

    const masteredPillars = pillarStats.filter((s) => s.mastered).length;
    const totalSolved = challenges.filter((c) => state.challengeAnswers[c.id] === c.answer).length;
    const filtered =
      activePillar === "all" ? challenges : challenges.filter((c) => c.playgroundId === activePillar);

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill ${masteredPillars === products.length && products.length ? "green" : "yellow"}">
          ${icon("trophy", 13)}<span>${masteredPillars} / ${products.length} Pillars Mastered · ${totalSolved} / ${challenges.length} Solved</span>
        </span>
        <h1>Break &amp; Fix Production Challenges</h1>
        <p>Diagnose real billing shocks, GKE pod stalls, GCS Archive early-deletion traps, BigQuery full-table scans, and Vertex AI RAG failures — then reproduce any scenario live in the Playgrounds.</p>
      </div>

      <div class="ch-badges-grid">
        ${pillarStats
          .map(
            (s) => `
          <button class="ch-badge-card ${s.mastered ? "mastered" : ""}" type="button" data-ch-pillar="${escapeHtml(s.prod.id)}">
            <span class="pill ${s.mastered ? "green" : ""}"><span class="p-dot ${escapeHtml(s.prod.id)}"></span>${s.mastered ? "Mastered" : `${s.solved} / ${s.total} Solved`}</span>
            <strong>${escapeHtml(s.prod.name)}</strong>
            <span class="sub">${s.prod.badge || "Pillar"} Badge</span>
          </button>
        `
          )
          .join("")}
      </div>

      <div class="pg-toolbar">
        <div class="tabs" style="margin-bottom:0;">
          <button class="tab-btn ${activePillar === "all" ? "active" : ""}" type="button" data-ch-pillar="all">All 5 Pillars (${challenges.length})</button>
          ${pillarStats
            .map(
              (s) =>
                `<button class="tab-btn ${activePillar === s.prod.id ? "active" : ""}" type="button" data-ch-pillar="${escapeHtml(s.prod.id)}">${escapeHtml(s.prod.name)} (${s.total})</button>`
            )
            .join("")}
        </div>
        <button type="button" class="btn-ghost" id="resetChallengesBtn">Reset Challenges</button>
      </div>

      <div style="display:flex;flex-direction:column;gap:14px;">
        ${
          !filtered.length
            ? `<div class="card"><p class="empty-cell">No challenges available for this pillar yet.</p></div>`
            : filtered
                .map((c, idx) => {
                  const picked = state.challengeAnswers[c.id];
                  const isSolved = picked === c.answer;
                  const diffCls = c.difficulty === "Noob" ? "green" : c.difficulty === "Intermediate" ? "yellow" : "red";
                  return `
                    <article class="card">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          <span class="pill"><span class="p-dot ${escapeHtml(c.playgroundId)}"></span>${escapeHtml(c.pillar)}</span>
                          <span class="pill ${diffCls}">${escapeHtml(c.difficulty)}</span>
                        </div>
                        <span class="pill ${isSolved ? "green" : picked !== undefined ? "red" : ""}">
                          ${isSolved ? `${icon("check", 12)} Fixed &amp; Verified` : picked !== undefined ? "Retry Fix" : `Challenge #${idx + 1}`}
                        </span>
                      </div>
                      <h3 style="margin:4px 0 6px;">${escapeHtml(c.title)}</h3>
                      <div class="ch-symptom"><strong>${icon("alert-triangle", 13)} Symptom:</strong> ${escapeHtml(c.symptom)}</div>
                      <p style="font-weight:600;margin:8px 0 10px;">${escapeHtml(c.question)}</p>
                      <div>
                        ${(c.options || [])
                          .map((opt, optIdx) => {
                            let cls = "quiz-opt";
                            if (picked !== undefined) {
                              if (optIdx === c.answer) cls += " correct";
                              else if (optIdx === picked) cls += " wrong";
                            }
                            return `<button class="${cls}" type="button" data-ch-id="${escapeHtml(c.id)}" data-ch-opt="${optIdx}">${escapeHtml(opt)}</button>`;
                          })
                          .join("")}
                      </div>
                      ${
                        picked !== undefined
                          ? `<div class="alert ${isSolved ? "tip" : "warning"}" style="margin-top:12px;">
                              <strong>${isSolved ? "Fixed!" : "Not quite."}</strong> ${escapeHtml(c.explain)}
                            </div>`
                          : ""
                      }
                      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
                        <button type="button" class="btn-primary" data-ch-play="${escapeHtml(c.playgroundId)}">${icon("play", 13)}<span>Reproduce in Live Playground</span></button>
                      </div>
                    </article>
                  `;
                })
                .join("")
        }
      </div>
    `;

    el.main.querySelectorAll("[data-ch-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.challengePillar = btn.dataset.chPillar;
        syncHash();
        renderChallenges();
      });
    });

    el.main.querySelectorAll("[data-ch-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.chId;
        state.challengeAnswers[id] = Number(btn.dataset.chOpt);
        saveChallengeAnswers();
        renderChallenges();
      });
    });

    el.main.querySelectorAll("[data-ch-play]").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigate("playground", { playPillar: btn.dataset.chPlay });
      });
    });

    document.getElementById("resetChallengesBtn")?.addEventListener("click", () => {
      state.challengeAnswers = {};
      safeStorageRemove(STORAGE_KEY_CHALLENGES);
      renderChallenges();
    });
  }

  function renderResources() {
    const tracks = resourcesData.tracks || [];
    const items = resourcesData.items || [];
    const activeTrack =
      state.resourceTrack === "all" || RESOURCE_TRACK_IDS.includes(state.resourceTrack)
        ? state.resourceTrack
        : "all";
    const types = ["All", ...new Set(items.map((it) => it.type))];
    const activeType = types.includes(state.resourceType) ? state.resourceType : "All";
    const trackMeta = new Map(tracks.map((t) => [t.id, t]));
    const activeTrackObj = activeTrack === "all" ? null : trackMeta.get(activeTrack);

    const toolLabelMap = {
      playground: `${icon("play", 13)}<span>Open Lab</span>`,
      explorer: `${icon("layers", 13)}<span>Explorer</span>`,
      challenges: `${icon("shield-alert", 13)}<span>Challenges</span>`,
      calculator: `${icon("dollar", 13)}<span>Cost Calc</span>`,
      "cli-builder": `${icon("terminal", 13)}<span>CLI Builder</span>`
    };

    el.main.innerHTML = `
      <div class="hero">
        <span class="pill indigo">${icon("link", 13)}<span>Public-Safe Curated Library · ${items.length} Official Guides &amp; Tools</span></span>
        <h1>Resource Hub</h1>
        <p>${escapeHtml(activeTrackObj ? activeTrackObj.tagline : "Curated public Google Cloud & Workspace documentation across Unified AI Stack, Gemini Enterprise & Agents, and Pricing, Capacity & Commercials.")}</p>
      </div>

      <div class="res-note">
        ${icon("shield", 16)}
        <div><strong>Public Repository Notice:</strong> This hub links strictly to <strong>official public Google Cloud &amp; Workspace documentation</strong> and built-in modules (<code>09</code>–<code>11</code>). Internal sales decks, battlecards, corporate portals, and <code>go/</code> links are intentionally excluded from this public repo.</div>
      </div>

      <div class="tabs" id="resTrackTabs">
        <button class="tab-btn ${activeTrack === "all" ? "active" : ""}" type="button" data-res-track="all">All 3 Tracks (${items.length})</button>
        ${tracks
          .map((t) => {
            const count = items.filter((it) => it.track === t.id).length;
            return `<button class="tab-btn ${activeTrack === t.id ? "active" : ""}" type="button" data-res-track="${escapeHtml(t.id)}">${escapeHtml(t.name)} (${count})</button>`;
          })
          .join("")}
      </div>

      <div class="exp-filter-bar">
        <input id="resSearchInput" class="exp-search-input" type="search" placeholder="Filter by topic, model, protocol, or pricing concept..." value="${escapeHtml(state.resourceQuery)}" aria-label="Filter resource hub" />
        <div class="filter-pills" id="resTypePills">
          ${types
            .map(
              (tp) =>
                `<button class="filter-pill ${activeType === tp ? "active" : ""}" type="button" data-res-type="${escapeHtml(tp)}">${escapeHtml(tp)}</button>`
            )
            .join("")}
        </div>
        <button type="button" class="btn-ghost" id="resResetBtn">Reset Filters</button>
      </div>

      <div id="resSummaryBar" style="margin-bottom:12px;font-size:0.84rem;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"></div>
      <div class="res-grid" id="resGridMount"></div>
    `;

    function renderResourceCards() {
      const q = (state.resourceQuery || "").trim().toLowerCase();
      const filtered = items.filter((it) => {
        if (activeTrack !== "all" && it.track !== activeTrack) return false;
        if (state.resourceType !== "All" && it.type !== state.resourceType) return false;
        if (q) {
          const tName = trackMeta.get(it.track)?.name || "";
          const blob = [it.title, it.summary, it.type, it.docLabel, tName, ...(it.tags || [])]
            .join(" ")
            .toLowerCase();
          if (!blob.includes(q)) return false;
        }
        return true;
      });

      const summary = document.getElementById("resSummaryBar");
      if (summary) {
        summary.innerHTML = `<span>Showing <strong>${filtered.length}</strong> of ${items.length} public resources</span>`;
      }

      const grid = document.getElementById("resGridMount");
      if (!filtered.length) {
        grid.innerHTML = `<div class="card"><p class="empty-cell">No resources match your current filters. Click "Reset Filters" to view all ${items.length} entries.</p></div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((it) => {
          const track = trackMeta.get(it.track);
          const pillCls = it.track === "agents-awt" ? "indigo" : it.track === "pricing-finops" ? "green" : "blue";
          const safeUrl = /^https:\/\//.test(it.docUrl || "") ? it.docUrl : "#";
          const toolHtml = toolLabelMap[it.toolView] || "Open Tool";
          return `
            <article class="card res-card track-${escapeHtml(it.track)}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="pill ${pillCls}">${escapeHtml(track ? track.badge : it.track)} · ${escapeHtml(it.type)}</span>
                <span style="font-size:0.74rem;color:var(--muted);font-weight:600;">Public Docs</span>
              </div>
              <h3 style="margin:2px 0;">${escapeHtml(it.title)}</h3>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">${escapeHtml(it.summary)}</p>
              <div class="res-tags">
                ${(it.tags || []).map((tg) => `<span class="res-tag">${escapeHtml(tg)}</span>`).join("")}
              </div>
              <div class="res-actions">
                <a class="btn-primary" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(it.docLabel || "Official Docs")}</span>${icon("external-link", 12)}</a>
                <button type="button" class="btn-ghost" data-res-mod="${escapeHtml(it.moduleId)}" data-res-anchor="${escapeHtml(it.moduleAnchor || "")}">${icon("book-open", 13)}<span>Read Module</span></button>
                ${
                  it.toolView
                    ? `<button type="button" class="btn-ghost" data-res-tool="${escapeHtml(it.toolView)}" data-res-arg="${escapeHtml(it.toolArg || "")}">${toolHtml}</button>`
                    : ""
                }
              </div>
            </article>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-res-mod]").forEach((btn) => {
        btn.addEventListener("click", () => {
          navigate("module", {
            moduleId: btn.dataset.resMod,
            levelFilter: "all",
            anchor: btn.dataset.resAnchor || ""
          });
        });
      });

      grid.querySelectorAll("[data-res-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const view = btn.dataset.resTool;
          const arg = btn.dataset.resArg;
          if (view === "playground") navigate("playground", { playPillar: arg || "vertex" });
          else if (view === "explorer") navigate("explorer", { explorerPillar: arg || "vertex" });
          else if (view === "challenges") navigate("challenges", { challengePillar: arg || "compute" });
          else if (view === "calculator") navigate("calculator", { calcTab: arg || "compute" });
          else if (view === "cli-builder") navigate("cli-builder", { cliTab: arg || "vertex" });
          else navigate(view);
        });
      });
    }

    el.main.querySelectorAll("[data-res-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.resourceTrack = btn.dataset.resTrack;
        syncHash();
        renderResources();
      });
    });

    const resSearchInput = document.getElementById("resSearchInput");
    resSearchInput?.addEventListener("input", () => {
      state.resourceQuery = resSearchInput.value;
      renderResourceCards();
    });

    el.main.querySelectorAll("[data-res-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.resourceType = btn.dataset.resType;
        el.main.querySelectorAll("[data-res-type]").forEach((b) => {
          b.classList.toggle("active", b.dataset.resType === state.resourceType);
        });
        renderResourceCards();
      });
    });

    document.getElementById("resResetBtn")?.addEventListener("click", () => {
      state.resourceTrack = "all";
      state.resourceType = "All";
      state.resourceQuery = "";
      syncHash();
      renderResources();
    });

    renderResourceCards();
  }

  function findClosestHeadingSlug(markdown, matchIndex) {
    const before = markdown.slice(0, matchIndex);
    const headings = [...before.matchAll(/^#{1,4}\s+(.+)$/gm)];
    if (!headings.length) return "";
    return slugifyHeading(headings[headings.length - 1][1].trim());
  }

  function cleanSnippet(raw) {
    return raw
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\\(\$)/g, "$1")
      .replace(/[*`#>|]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function highlightQuery(escapedText, rawQuery) {
    const q = rawQuery.trim();
    if (!q) return escapedText;
    const escRx = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return escapedText.replace(new RegExp(`(${escRx})`, "gi"), "<mark>$1</mark>");
  }

  // Global Search across Sketches, v4 Machines, Modules, and Quiz
  let currentSearchHits = [];

  function openSearchHit(hit) {
    el.searchResults.classList.add("hidden");
    closeCmdPalette();
    if (hit.kind === "view") {
      navigate(hit.view, hit.opts || {});
    } else if (hit.kind === "sketch") {
      openLightboxByIndex(hit.sketchIdx);
    } else if (hit.kind === "resource") {
      navigate("resources", {
        resourceTrack: hit.track,
        resourceType: "All",
        resourceQuery: hit.query || ""
      });
    } else if (hit.kind === "explorer") {
      navigate("explorer", {
        explorerPillar: hit.pillar,
        explorerLevel: "All",
        explorerQuery: hit.query || ""
      });
    } else if (hit.kind === "challenge") {
      navigate("challenges", { challengePillar: hit.pillar });
    } else if (hit.kind === "machine") {
      navigate("v4-finder", { machineQuery: hit.series });
    } else if (hit.kind === "quiz") {
      navigate("quiz", { quizPillar: hit.pillar });
    } else {
      navigate("module", { moduleId: hit.id, levelFilter: "all", anchor: hit.anchor });
    }
  }

  function getSearchHits(rawQ) {
    const q = rawQ.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits = [];

    // 1. Sketches
    (data.sketches || []).forEach((s, idx) => {
      if (`${s.pillar} ${s.title} ${s.takeaway}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "sketch",
          iconName: "pen-tool",
          sketchIdx: idx,
          title: s.title,
          tag: `Sketch · ${s.pillar}`,
          snippet: s.takeaway
        });
      }
    });

    // 2. Public-Safe Resource Hub (up to 3 matches)
    let resCount = 0;
    for (const r of resourcesData.items || []) {
      if (resCount >= 3) break;
      const blob = [r.title, r.summary, r.type, ...(r.tags || [])].join(" ").toLowerCase();
      if (blob.includes(q)) {
        hits.push({
          kind: "resource",
          iconName: "link",
          track: r.track,
          query: r.title,
          title: r.title,
          tag: `Resource Hub · ${r.type}`,
          snippet: r.summary
        });
        resCount++;
      }
    }

    // 3. Every-Detail Explorer Cards (up to 4 direct feature/flag matches)
    let expCount = 0;
    for (const prod of encyclopedia.products || []) {
      for (const card of prod.cards || []) {
        if (expCount >= 4) break;
        const blob = [
          prod.name,
          card.category,
          card.title,
          card.analogy,
          ...(card.details || []),
          card.flagsOrSyntax,
          card.pricingImpact,
          card.trap
        ]
          .join(" ")
          .toLowerCase();
        if (blob.includes(q)) {
          hits.push({
            kind: "explorer",
            iconName: "layers",
            pillar: prod.id,
            query: card.title,
            title: card.title,
            tag: `Explorer · ${prod.name}`,
            snippet: `${card.analogy} — ${card.trap}`
          });
          expCount++;
        }
      }
    }

    // 4. Break & Fix Challenges (up to 2 matches)
    let chCount = 0;
    for (const ch of encyclopedia.challenges || []) {
      if (chCount >= 2) break;
      if (`${ch.pillar} ${ch.title} ${ch.symptom} ${ch.question} ${ch.explain}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "challenge",
          iconName: "shield-alert",
          pillar: ch.playgroundId,
          title: ch.title,
          tag: `Challenge · ${ch.pillar}`,
          snippet: ch.symptom
        });
        chCount++;
      }
    }

    // 5. v4 Machines
    for (const m of data.machines) {
      const blob = Object.values(m).join(" ").toLowerCase();
      if (blob.includes(q)) {
        hits.push({
          kind: "machine",
          iconName: "cpu",
          series: m.series,
          title: `${m.series} — ${m.category}`,
          tag: "Compute Advisor",
          snippet: `${m.arch} · ${m.maxScale} · ${m.bestFor}`
        });
      }
    }

    // 6. Curriculum modules (first 2 distinct-section matches per module)
    for (const m of curriculum) {
      const lower = m.markdown.toLowerCase();
      let from = 0;
      let perMod = 0;
      const seenAnchors = new Set();
      while (perMod < 2) {
        const idx = lower.indexOf(q, from);
        if (idx === -1) break;
        const anchor = findClosestHeadingSlug(m.markdown, idx);
        from = idx + Math.max(q.length, 60);
        if (seenAnchors.has(anchor)) continue;
        seenAnchors.add(anchor);
        const start = Math.max(0, idx - 45);
        hits.push({
          kind: "module",
          iconName: "book-open",
          id: m.id,
          anchor,
          title: m.title,
          tag: m.badge === "Roadmap" ? "Roadmap" : `Module ${m.badge}`,
          snippet: cleanSnippet(m.markdown.slice(start, start + 150))
        });
        perMod++;
      }
    }

    // 7. Cloud Compare rows (GCP vs AWS vs Azure)
    let cmpCount = 0;
    for (const r of cloudCompare.rows || []) {
      if (cmpCount >= 3) break;
      const blob = `${r.job} ${r.gcp?.name} ${r.aws?.name} ${r.azure?.name} ${r.simpleDiff} ${r.fullDiff}`.toLowerCase();
      if (blob.includes(q)) {
        hits.push({
          kind: "view",
          iconName: "bar-chart",
          view: "compare",
          title: `${r.gcp.name} vs ${r.aws.name} vs ${r.azure.name}`,
          tag: "Compare",
          snippet: r.simpleDiff
        });
        cmpCount++;
      }
    }

    // 8. AI Models & Pricing
    let mdlCount = 0;
    for (const m of modelsData.models || []) {
      if (mdlCount >= 3) break;
      if (`${m.name} ${m.provider} ${m.bestFor} ${m.note || ""}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "view",
          iconName: "sparkles",
          view: "models",
          title: `${m.name} (${m.provider})`,
          tag: "AI Model",
          snippet: m.unitPrice ? `${m.unitPrice} — ${m.bestFor}` : `$${m.inputPerM}/$${m.outputPerM} per 1M — ${m.bestFor}`
        });
        mdlCount++;
      }
    }

    // 9. Quiz questions
    for (const qItem of data.quiz || []) {
      if (`${qItem.q} ${qItem.explain}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "quiz",
          iconName: "brain",
          pillar: qItem.module,
          title: cleanSnippet(qItem.q).slice(0, 82),
          tag: `Quiz · ${qItem.level}`,
          snippet: cleanSnippet(qItem.explain).slice(0, 130)
        });
        break;
      }
    }

    // 10. Visual Sketchnotes
    let snCount = 0;
    for (const ep of sketchnoteDeck.episodes || []) {
      if (snCount >= 3) break;
      if (`${ep.question} ${ep.shortTitle} ${ep.tag} ${ep.oneLiner} ${ep.analogy}`.toLowerCase().includes(q)) {
        hits.push({
          kind: "view",
          iconName: "compass",
          view: "simple",
          title: `EP ${String(ep.ep).padStart(2, "0")} · ${ep.question}`,
          tag: "Sketchnote",
          snippet: ep.oneLiner
        });
        snCount++;
      }
    }

    return hits.slice(0, 16);
  }

  function getDefaultCmdHits() {
    return [
      { kind: "view", iconName: "compass", view: "simple", title: "Sketchnote Playlist (28 One-Page Notes)", tag: "Beginner", snippet: "Hand-drawn style visual notes, decision trees & 5-sec checks" },
      { kind: "view", iconName: "bar-chart", view: "compare", title: "GCP vs AWS vs Azure (30 Products)", tag: "Compare", snippet: "Apples-to-apples names & plain-English differences" },
      { kind: "view", iconName: "sparkles", view: "models", title: "AI Models & Pricing (48 Models)", tag: "Pricing", snippet: "Gemini 4, Helium, Claude, GPT-6, Veo, DeepSeek & estimator" },
      { kind: "view", iconName: "play", view: "playground", opts: { playPillar: "compute" }, title: "Play & Learn Labs — Compute Engine", tag: "Simulator", snippet: "Test N4/C4/Hyperdisk traps & live migration" },
      { kind: "view", iconName: "play", view: "playground", opts: { playPillar: "kubernetes" }, title: "Play & Learn Labs — Kubernetes (GKE)", tag: "Simulator", snippet: "Spike HPA replicas, fail readiness & OOM pods" },
      { kind: "view", iconName: "layers", view: "explorer", opts: { explorerPillar: "all" }, title: "Every Detail Explorer (43 Cards)", tag: "Reference", snippet: "Zero-omission SKU, flag, pricing & trap library" },
      { kind: "view", iconName: "shield-alert", view: "challenges", opts: { challengePillar: "all" }, title: "Break & Fix Challenges (15 Scenarios)", tag: "Practice", snippet: "Diagnose real incidents & earn 5 pillar badges" },
      { kind: "view", iconName: "link", view: "resources", opts: { resourceTrack: "all" }, title: "Resource Hub (17 Public Docs)", tag: "Docs", snippet: "Unified AI Stack, Agents & FinOps guides" },
      { kind: "view", iconName: "dollar", view: "calculator", title: "5-Pillar Multi-Cloud Cost Calculator", tag: "Tool", snippet: "Compare GCP vs AWS vs Azure monthly TCO" },
      { kind: "module", iconName: "book-open", id: "09-ai-stack", anchor: "", title: "09. Unified AI Stack & Multi-Model", tag: "Module 09", snippet: "AI Hypercomputer, Model Garden & cloud compare" },
      { kind: "module", iconName: "book-open", id: "10-agents", anchor: "", title: "10. Gemini Enterprise & Agents", tag: "Module 10", snippet: "ADK, A2A, MCP, Agent Gateway & Workspace Studio" },
      { kind: "module", iconName: "book-open", id: "11-pricing", anchor: "", title: "11. Pricing & Cost Estimation", tag: "Module 11", snippet: "Pricing Calculator, CUDs, Reservations & egress" }
    ];
  }

  let cmdHits = [];
  let cmdActiveIdx = 0;

  function renderCmdResults(rawQ) {
    if (!el.cmdResults) return;
    const isDefault = rawQ.trim().length < 2;
    cmdHits = isDefault ? getDefaultCmdHits() : getSearchHits(rawQ);
    if (cmdActiveIdx >= cmdHits.length) cmdActiveIdx = 0;

    if (!cmdHits.length) {
      el.cmdResults.innerHTML = `<div class="empty-cell">No matches for "${escapeHtml(rawQ.trim())}"</div>`;
      return;
    }

    const headerLabel = isDefault ? "Quick Jump" : `Results (${cmdHits.length})`;
    el.cmdResults.innerHTML = `
      <div class="cmd-group-label">${escapeHtml(headerLabel)}</div>
      ${cmdHits
        .map(
          (h, idx) => `
          <div class="cmd-row ${idx === cmdActiveIdx ? "active" : ""}" role="option" aria-selected="${idx === cmdActiveIdx}" data-cmd-idx="${idx}">
            <div class="cmd-row-left">
              ${icon(h.iconName || "compass", 15)}
              <div style="min-width:0;">
                <div class="cmd-row-title">${isDefault ? escapeHtml(h.title) : highlightQuery(escapeHtml(h.title), rawQ)}</div>
                <div class="cmd-row-sub">${escapeHtml(h.snippet || "")}</div>
              </div>
            </div>
            <span class="search-item-tag">${escapeHtml(h.tag)}</span>
          </div>`
        )
        .join("")}
    `;

    el.cmdResults.querySelectorAll("[data-cmd-idx]").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        cmdActiveIdx = Number(row.dataset.cmdIdx);
        el.cmdResults.querySelectorAll(".cmd-row").forEach((r, i) => {
          r.classList.toggle("active", i === cmdActiveIdx);
          r.setAttribute("aria-selected", String(i === cmdActiveIdx));
        });
      });
      row.addEventListener("click", () => {
        const hit = cmdHits[Number(row.dataset.cmdIdx)];
        if (hit) openSearchHit(hit);
      });
    });
  }

  function openCmdPalette(seedQuery = "") {
    if (!el.cmdPalette || !el.cmdInput) return;
    el.searchResults?.classList.add("hidden");
    el.cmdPalette.classList.remove("hidden");
    cmdActiveIdx = 0;
    el.cmdInput.value = seedQuery;
    renderCmdResults(seedQuery);
    setTimeout(() => el.cmdInput.focus(), 10);
  }

  function closeCmdPalette() {
    el.cmdPalette?.classList.add("hidden");
  }

  el.cmdOpenBtn?.addEventListener("click", () => openCmdPalette(el.searchInput?.value || ""));
  el.cmdBackdrop?.addEventListener("click", closeCmdPalette);
  el.cmdCloseBtn?.addEventListener("click", closeCmdPalette);
  el.cmdInput?.addEventListener("input", () => {
    cmdActiveIdx = 0;
    renderCmdResults(el.cmdInput.value);
  });
  el.cmdInput?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      closeCmdPalette();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdHits.length) {
        cmdActiveIdx = (cmdActiveIdx + 1) % cmdHits.length;
        renderCmdResults(el.cmdInput.value);
        el.cmdResults.querySelector(".cmd-row.active")?.scrollIntoView({ block: "nearest" });
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHits.length) {
        cmdActiveIdx = (cmdActiveIdx - 1 + cmdHits.length) % cmdHits.length;
        renderCmdResults(el.cmdInput.value);
        el.cmdResults.querySelector(".cmd-row.active")?.scrollIntoView({ block: "nearest" });
      }
    } else if (e.key === "Enter" && cmdHits[cmdActiveIdx]) {
      e.preventDefault();
      openSearchHit(cmdHits[cmdActiveIdx]);
    }
  });

  el.searchInput.addEventListener("input", () => {
    const rawQ = el.searchInput.value.trim();
    if (rawQ.length < 2) {
      currentSearchHits = [];
      el.searchResults.classList.add("hidden");
      return;
    }
    currentSearchHits = getSearchHits(rawQ);

    if (!currentSearchHits.length) {
      el.searchResults.innerHTML = `<div class="search-item"><div class="search-item-snippet">No matches found for "${escapeHtml(rawQ)}"</div></div>`;
    } else {
      el.searchResults.innerHTML = currentSearchHits
        .map(
          (h, idx) => `
          <div class="search-item" role="option" data-hit-idx="${idx}">
            <div class="search-item-head">
              <span class="search-item-title">${icon(h.iconName || "compass", 14)}<span>${highlightQuery(escapeHtml(h.title), rawQ)}</span></span>
              <span class="search-item-tag">${escapeHtml(h.tag)}</span>
            </div>
            <div class="search-item-snippet">${highlightQuery(escapeHtml(h.snippet), rawQ)}</div>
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

  // Brand, Mobile drawer, Collapsible sidebar groups & Keyboard shortcuts
  el.brandHome?.addEventListener("click", () => navigate("dashboard"));
  el.menuToggle?.addEventListener("click", () => {
    setMobileMenu(!el.sidebar.classList.contains("open"));
  });
  el.sidebarClose?.addEventListener("click", () => setMobileMenu(false));
  el.sidebarBackdrop?.addEventListener("click", () => setMobileMenu(false));

  document.querySelectorAll("[data-toggle-group]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const gid = btn.dataset.toggleGroup;
      const nextCollapsed = !(state.navCollapsed && state.navCollapsed[gid]);
      state.navCollapsed = { ...(state.navCollapsed || {}), [gid]: nextCollapsed };
      safeStorageSet(STORAGE_KEY_NAV, JSON.stringify(state.navCollapsed));
      hydrateSidebarIconsAndGroups();
    });
  });

  document.addEventListener("keydown", (e) => {
    const tag = (e.target?.tagName || "").toLowerCase();
    const isEditable = tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (el.cmdPalette && !el.cmdPalette.classList.contains("hidden")) closeCmdPalette();
      else openCmdPalette();
      return;
    }
    if (e.key === "/" && !isEditable && el.cmdPalette?.classList.contains("hidden") && el.lightbox?.classList.contains("hidden")) {
      e.preventDefault();
      openCmdPalette();
      return;
    }
    if (el.cmdPalette && !el.cmdPalette.classList.contains("hidden")) {
      if (e.key === "Escape") closeCmdPalette();
      return;
    }
    if (!el.lightbox.classList.contains("hidden")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft" && state.lightboxIdx > 0) openLightboxByIndex(state.lightboxIdx - 1);
      else if (e.key === "ArrowRight" && state.lightboxIdx >= 0 && state.lightboxIdx < (data.sketches || []).length - 1) {
        openLightboxByIndex(state.lightboxIdx + 1);
      }
      return;
    }
    if (state.view === "simple" && state.snView === "player" && !isEditable) {
      const eps = sketchnoteDeck.episodes || [];
      if (e.key === "ArrowLeft" && state.snIdx > 0) {
        state.snIdx--;
        state.snCheckOpen = false;
        state.snDecStep = 0;
        state.snDecResult = null;
        renderSimpleGuide();
        return;
      }
      if (e.key === "ArrowRight" && state.snIdx < eps.length - 1) {
        state.snIdx++;
        state.snCheckOpen = false;
        state.snDecStep = 0;
        state.snDecResult = null;
        renderSimpleGuide();
        return;
      }
    }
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

  // Simple / Full complexity mode toggle
  el.modeSimpleBtn?.addEventListener("click", () => {
    if (!state.simpleMode) {
      applyMode(true);
      safeStorageSet(STORAGE_KEY_MODE, "simple");
      render();
    }
  });
  el.modeFullBtn?.addEventListener("click", () => {
    if (state.simpleMode) {
      applyMode(false);
      safeStorageSet(STORAGE_KEY_MODE, "full");
      if (state.view === "module" && state.levelFilter === "noob") state.levelFilter = "all";
      render();
    }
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
    else if (state.view === "simple") renderSimpleGuide();
    else if (state.view === "compare") renderCompare();
    else if (state.view === "models") renderModels();
    else if (state.view === "playground") renderPlayground();
    else if (state.view === "explorer") renderExplorer();
    else if (state.view === "challenges") renderChallenges();
    else if (state.view === "resources") renderResources();
    else if (state.view === "sketchbook") renderSketchbook();
    else if (state.view === "module") renderModule();
    else if (state.view === "v4-finder") renderV4Finder();
    else if (state.view === "calculator") renderCalculator();
    else if (state.view === "cli-builder") renderCliBuilder();
    else if (state.view === "quiz") renderQuiz();
  }

  applyRouteFromHash();
  render();
})();
