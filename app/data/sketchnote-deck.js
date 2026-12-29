// 12 original bite-sized visual sketchnote episodes inspired by one-page cloud sketchnotes.
// Pure inline SVG artwork — zero external assets, offline file:// safe, crisp in Light & Dark themes.
(() => {
  const FONT = "'Trebuchet MS', 'Segoe UI', system-ui, -apple-system, sans-serif";
  const INK = "#1e293b";
  const INK_SOFT = "#475569";
  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const PAL = {
    blue: { fill: "#dbeafe", stroke: "#2563eb", dark: "#1e3a8a", band: "#bfdbfe", tape: "#93c5fd" },
    purple: { fill: "#ede9fe", stroke: "#7c3aed", dark: "#4c1d95", band: "#ddd6fe", tape: "#c4b5fd" },
    green: { fill: "#dcfce7", stroke: "#16a34a", dark: "#14532d", band: "#bbf7d0", tape: "#86efac" },
    amber: { fill: "#fef3c7", stroke: "#d97706", dark: "#78350f", band: "#fde68a", tape: "#fcd34d" },
    coral: { fill: "#ffe4e6", stroke: "#e11d48", dark: "#881337", band: "#fecdd3", tape: "#fda4af" },
    indigo: { fill: "#e0e7ff", stroke: "#4f46e5", dark: "#312e81", band: "#c7d2fe", tape: "#a5b4fc" },
    yellow: { fill: "#fef9c3", stroke: "#ca8a04", dark: "#713f12", band: "#fef08a", tape: "#fde047" },
    slate: { fill: "#f1f5f9", stroke: "#475569", dark: "#0f172a", band: "#e2e8f0", tape: "#cbd5e1" }
  };

  function paper(accent, title, subtitle, inner, epNum) {
    const p = PAL[accent] || PAL.blue;
    const pid = `sn-dot-${epNum}`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 460" width="100%" role="img" aria-label="${esc(title)}" style="display:block;font-family:${FONT};">
  <defs>
    <pattern id="${pid}" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#d6d0c4" />
    </pattern>
    <marker id="sn-arr-${epNum}-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${INK}" />
    </marker>
    <marker id="sn-arr-${epNum}-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#2563eb" />
    </marker>
    <marker id="sn-arr-${epNum}-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#16a34a" />
    </marker>
    <marker id="sn-arr-${epNum}-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#7c3aed" />
    </marker>
    <marker id="sn-arr-${epNum}-coral" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#e11d48" />
    </marker>
    <marker id="sn-arr-${epNum}-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#d97706" />
    </marker>
    <marker id="sn-arr-${epNum}-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#4f46e5" />
    </marker>
  </defs>
  <rect x="0" y="0" width="920" height="460" rx="18" fill="#fffdf7" />
  <rect x="0" y="0" width="920" height="460" rx="18" fill="url(#${pid})" opacity="0.65" />
  <rect x="6" y="6" width="908" height="448" rx="14" fill="none" stroke="${INK}" stroke-width="2.2" />
  <rect x="12" y="12" width="896" height="436" rx="11" fill="none" stroke="${p.stroke}" stroke-width="1" stroke-dasharray="6 5" opacity="0.45" />
  <!-- Washi tape corners -->
  <g opacity="0.72">
    <rect x="-12" y="20" width="86" height="18" rx="3" fill="${p.tape}" transform="rotate(-32 30 29)" />
    <rect x="846" y="20" width="86" height="18" rx="3" fill="${PAL.yellow.tape}" transform="rotate(32 889 29)" />
  </g>
  <!-- Title marker banner -->
  <rect x="42" y="28" width="60" height="28" rx="14" fill="${p.stroke}" />
  <text x="72" y="47" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle">EP ${String(epNum).padStart(2, "0")}</text>
  <rect x="114" y="44" width="${Math.min(720, Math.max(210, title.length * 14.5))}" height="15" rx="6" fill="${p.band}" opacity="0.88" />
  <text x="118" y="51" font-size="25" font-weight="900" fill="${INK}" letter-spacing="-0.4">${esc(title)}</text>
  <text x="118" y="75" font-size="14.5" font-weight="600" fill="${INK_SOFT}">${esc(subtitle)}</text>
  ${inner}
</svg>`;
  }

  function card(x, y, w, h, color, opts = {}) {
    const p = PAL[color] || PAL.slate;
    const rot = opts.rot ? ` transform="rotate(${opts.rot} ${x + w / 2} ${y + h / 2})"` : "";
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
    return `<g${rot}>
    <rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="${opts.rx || 16}" fill="${INK}" opacity="0.1" />
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${opts.rx || 16}" fill="${opts.fill || p.fill}" stroke="${opts.stroke || p.stroke}" stroke-width="${opts.sw || 2.4}"${dash} />
  </g>`;
  }

  function tape(x, y, w, color = "yellow", rot = -2) {
    const p = PAL[color] || PAL.yellow;
    return `<rect x="${x}" y="${y}" width="${w}" height="13" rx="2" fill="${p.tape}" opacity="0.78" transform="rotate(${rot} ${x + w / 2} ${y + 6})" />`;
  }

  function badge(cx, cy, label, color = "blue") {
    const p = PAL[color] || PAL.blue;
    return `<circle cx="${cx}" cy="${cy}" r="15" fill="${p.stroke}" stroke="#fffdf7" stroke-width="2.5" />
    <text x="${cx}" y="${cy + 5}" font-size="14" font-weight="900" fill="#ffffff" text-anchor="middle">${esc(label)}</text>`;
  }

  function txt(x, y, text, size = 14, weight = 700, fill = INK, anchor = "middle") {
    return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(text)}</text>`;
  }

  function cloud(cx, cy, s = 1, fill = "#ffffff", stroke = "#2563eb") {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M-54,18 C-72,18 -80,0 -66,-12 C-62,-36 -34,-44 -14,-30 C-2,-52 34,-48 42,-24 C66,-24 76,2 58,18 Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round" />
    </g>`;
  }

  function laptop(cx, cy, s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <rect x="-34" y="-26" width="68" height="44" rx="5" fill="#ffffff" stroke="${INK}" stroke-width="2.6" />
      <rect x="-28" y="-20" width="56" height="32" rx="2" fill="#dbeafe" />
      <path d="M-44,18 L44,18 L36,26 L-36,26 Z" fill="#cbd5e1" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" />
    </g>`;
  }

  function disk(cx, cy, color = "#2563eb", fill = "#bfdbfe", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <ellipse cx="0" cy="14" rx="28" ry="10" fill="${fill}" stroke="${color}" stroke-width="2.4" />
      <rect x="-28" y="-12" width="56" height="26" fill="${fill}" />
      <line x1="-28" y1="-12" x2="-28" y2="14" stroke="${color}" stroke-width="2.4" />
      <line x1="28" y1="-12" x2="28" y2="14" stroke="${color}" stroke-width="2.4" />
      <ellipse cx="0" cy="-12" rx="28" ry="10" fill="#ffffff" stroke="${color}" stroke-width="2.4" />
      <circle cx="15" cy="2" r="3" fill="${color}" />
    </g>`;
  }

  function box(cx, cy, color = "#7c3aed", fill = "#ede9fe", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <polygon points="0,-24 26,-11 0,2 -26,-11" fill="#ffffff" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="-26,-11 0,2 0,27 -26,14" fill="${fill}" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="26,-11 0,2 0,27 26,14" fill="${fill}" opacity="0.72" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />
    </g>`;
  }

  function brain(cx, cy, color = "#e11d48", fill = "#ffe4e6", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M-20,14 C-32,12 -34,-6 -22,-12 C-20,-26 -2,-28 2,-18 C12,-28 30,-20 26,-6 C36,2 30,18 16,18 C10,24 -4,24 -10,18 Z" fill="${fill}" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M0,-16 L0,18 M-14,-4 Q-6,-8 0,-2 M14,-6 Q6,-10 0,-2" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" />
    </g>`;
  }

  function folder(cx, cy, color = "#16a34a", fill = "#dcfce7", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M-28,-16 L-8,-16 L-2,-9 L28,-9 L28,20 L-28,20 Z" fill="${fill}" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />
      <line x1="-20" y1="0" x2="18" y2="0" stroke="${color}" stroke-width="2" stroke-linecap="round" opacity="0.55" />
      <line x1="-20" y1="8" x2="10" y2="8" stroke="${color}" stroke-width="2" stroke-linecap="round" opacity="0.55" />
    </g>`;
  }

  function shield(cx, cy, color = "#e11d48", fill = "#ffe4e6", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M0,-28 L24,-18 L20,6 C16,20 0,30 0,30 C0,30 -16,20 -20,6 L-24,-18 Z" fill="${fill}" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M-8,2 L-2,8 L10,-6" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </g>`;
  }

  function mail(cx, cy, color = "#4f46e5", fill = "#e0e7ff", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <rect x="-26" y="-17" width="52" height="34" rx="5" fill="${fill}" stroke="${color}" stroke-width="2.5" />
      <path d="M-24,-14 L0,4 L24,-14" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" />
    </g>`;
  }

  function keyIcon(cx, cy, color = "#7c3aed", fill = "#ede9fe", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <circle cx="-13" cy="0" r="12" fill="${fill}" stroke="${color}" stroke-width="2.6" />
      <circle cx="-13" cy="0" r="4" fill="#fffdf7" stroke="${color}" stroke-width="2" />
      <path d="M-1,0 L28,0 M18,0 L18,9 M25,0 L25,7" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" />
    </g>`;
  }

  function gauge(cx, cy, color = "#16a34a", fill = "#dcfce7", s = 1) {
    return `<g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M-28,16 A28,28 0 0 1 28,16" fill="${fill}" stroke="${color}" stroke-width="2.6" stroke-linecap="round" />
      <line x1="0" y1="16" x2="14" y2="-4" stroke="${INK}" stroke-width="3" stroke-linecap="round" />
      <circle cx="0" cy="16" r="4" fill="${color}" />
    </g>`;
  }

  const ARR_KEY = {
    [INK]: "ink",
    "#2563eb": "blue",
    "#16a34a": "green",
    "#7c3aed": "purple",
    "#e11d48": "coral",
    "#d97706": "amber",
    "#4f46e5": "indigo"
  };

  function arrow(ep, d, color = INK, dash = "") {
    const k = ARR_KEY[color] || "ink";
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ""} marker-end="url(#sn-arr-${ep}-${k})" />`;
  }

  const EPISODES = [
    {
      ep: 1,
      id: "what-is-cloud",
      shortTitle: "What is Cloud?",
      question: "What is Google Cloud?",
      time: "30 sec",
      tag: "Basics",
      accent: "blue",
      oneLiner: "Instead of buying big computers, you rent Google's computers over the internet.",
      analogy: "Like plugging into the city power grid instead of building your own power plant at home.",
      useWhen: [
        { ok: true, text: "Apps & websites" },
        { ok: true, text: "Store huge files" },
        { ok: true, text: "Pay as you go" }
      ],
      checkQ: "Do you need to buy a physical server box to start using Google Cloud?",
      checkA: "Nope! You click a button and rent a slice of Google's data centers by the second.",
      deepLink: { view: "module", moduleId: "00-roadmap", label: "Open Roadmap" },
      svg: paper(
        "blue",
        "What is Google Cloud?",
        "Stop buying boxes. Rent brains, disks & computers over the internet.",
        `
        ${card(44, 128, 190, 210, "slate", { fill: "#ffffff", stroke: INK })}
        ${badge(70, 140, "1", "slate")}
        ${laptop(139, 216, 1.35)}
        ${txt(139, 278, "Your Idea / App", 16, 800)}
        ${txt(139, 300, "No server room needed!", 12.5, 600, INK_SOFT)}

        ${arrow(1, "M 240 232 Q 305 182 365 224", "#2563eb", "7 5")}
        ${txt(302, 186, "Internet", 13.5, 800, "#1e3a8a")}
        ${txt(302, 204, "(instant access)", 11.5, 600, INK_SOFT)}

        ${card(372, 102, 504, 260, "blue", { fill: "#eff6ff", sw: 2.8 })}
        ${badge(400, 114, "2", "blue")}
        ${cloud(624, 152, 0.9, "#ffffff", "#2563eb")}
        ${txt(624, 154, "Google's Giant Data Centers", 14.5, 800, "#1e3a8a")}

        ${card(398, 200, 140, 134, "blue", { fill: "#ffffff" })}
        ${laptop(468, 245, 0.72)}
        ${txt(468, 286, "Run Apps", 15, 800, "#1e3a8a")}
        ${txt(468, 307, "Compute & GKE", 12, 600, INK_SOFT)}

        ${card(554, 200, 140, 134, "green", { fill: "#ffffff" })}
        ${folder(624, 244, "#16a34a", "#dcfce7", 0.92)}
        ${txt(624, 286, "Save Data", 15, 800, "#14532d")}
        ${txt(624, 307, "Storage & BigQuery", 12, 600, INK_SOFT)}

        ${card(710, 200, 140, 134, "coral", { fill: "#ffffff" })}
        ${brain(780, 244, "#e11d48", "#ffe4e6", 0.92)}
        ${txt(780, 286, "Use AI", 15, 800, "#881337")}
        ${txt(780, 307, "Vertex AI & Gemini", 12, 600, INK_SOFT)}

        ${card(82, 384, 756, 48, "yellow", { rot: -0.6 })}
        ${tape(96, 376, 52, "yellow", -4)}
        ${txt(460, 413, "Golden Rule:  Only pay for what you turn ON  ·  Scale up when busy  ·  Turn off when done!", 14.5, 800, "#713f12")}
        `,
        1
      )
    },
    {
      ep: 2,
      id: "compute-engine",
      shortTitle: "Compute Engine",
      question: "What is Compute Engine?",
      time: "45 sec",
      tag: "Compute",
      accent: "blue",
      oneLiner: "Rent your own virtual computer inside Google's building and control everything on it.",
      analogy: "Like renting a furnished apartment: pick the size, plug in a closet, and pay while you stay.",
      useWhen: [
        { ok: true, text: "Custom software" },
        { ok: true, text: "Lift old servers" },
        { ok: false, text: "Tiny 1-page sites" }
      ],
      checkQ: "If you hit STOP on a VM overnight, does your monthly bill drop to $0?",
      checkA: "Almost! The CPU stops billing, but your attached hard drive (Hyperdisk) keeps charging until deleted.",
      deepLink: { view: "playground", playPillar: "compute", label: "Try Compute Lab" },
      svg: paper(
        "blue",
        "What is Compute Engine?",
        "Your own rented computer (VM) in 3 simple steps.",
        `
        ${card(42, 118, 250, 232, "blue", { fill: "#eff6ff" })}
        ${badge(68, 132, "1", "blue")}
        ${txt(167, 152, "Pick Computer Size", 16.5, 800, "#1e3a8a")}
        ${card(64, 174, 58, 72, "blue", { fill: "#ffffff" })}
        ${txt(93, 210, "S", 22, 900, "#2563eb")}
        ${txt(93, 232, "blog", 11, 700, INK_SOFT)}
        ${card(138, 174, 58, 72, "blue", { fill: "#bfdbfe" })}
        ${txt(167, 210, "M", 22, 900, "#1e3a8a")}
        ${txt(167, 232, "app", 11, 700, INK_SOFT)}
        ${card(212, 174, 58, 72, "indigo", { fill: "#c7d2fe" })}
        ${txt(241, 210, "L", 22, 900, "#312e81")}
        ${txt(241, 232, "AI / DB", 11, 700, INK_SOFT)}
        ${txt(167, 290, "CPU + RAM inside", 13.5, 700)}
        ${txt(167, 312, "Full OS control (Linux / Win)", 12, 600, INK_SOFT)}

        ${arrow(2, "M 298 234 L 332 234", "#2563eb")}

        ${card(338, 118, 244, 232, "green", { fill: "#f0fdf4" })}
        ${badge(364, 132, "2", "green")}
        ${txt(460, 152, "Plug In a Hard Drive", 16.5, 800, "#14532d")}
        ${disk(460, 224, "#16a34a", "#bbf7d0", 1.35)}
        ${txt(460, 286, "Hyperdisk", 16, 800, "#14532d")}
        ${txt(460, 308, "Saves your files even", 12, 600, INK_SOFT)}
        ${txt(460, 326, "after you reboot or stop!", 12, 600, INK_SOFT)}

        ${arrow(2, "M 588 234 L 622 234", "#16a34a")}

        ${card(628, 118, 250, 232, "amber", { fill: "#fffbeb" })}
        ${badge(654, 132, "3", "amber")}
        ${txt(753, 152, "Shrink Your Bill!", 16.5, 800, "#78350f")}
        ${card(652, 174, 202, 46, "yellow", { fill: "#ffffff", rx: 10 })}
        ${txt(753, 202, "1–3 yr plan  →  up to 55% off", 13, 800, "#78350f")}
        ${card(652, 232, 202, 46, "yellow", { fill: "#ffffff", rx: 10 })}
        ${txt(753, 260, "Spot spare VMs → up to 91% off", 13, 800, "#78350f")}
        ${card(652, 290, 202, 42, "yellow", { fill: "#ffffff", rx: 10 })}
        ${txt(753, 316, "Turn off at night → save ~60%", 13, 800, "#78350f")}

        ${card(64, 378, 792, 54, "coral", { rot: 0.5 })}
        ${tape(780, 369, 54, "coral", 5)}
        ${txt(460, 403, "Classic Trap:  Stopping a VM pauses CPU charges...", 14.5, 800, "#881337")}
        ${txt(460, 422, "...but its attached hard drive keeps billing every month until you delete it!", 13, 600, "#881337")}
        `,
        2
      )
    },
    {
      ep: 3,
      id: "where-to-run",
      shortTitle: "Where to Run App?",
      question: "Where should I run my app?",
      time: "1 min",
      tag: "Decision Tree",
      accent: "indigo",
      oneLiner: "Answer 2 yes/no questions to pick Cloud Run, GKE, or Compute Engine.",
      analogy: "Like picking transit: bicycle (Cloud Run), bus fleet (GKE), or owning a truck (Compute Engine).",
      useWhen: [
        { ok: true, text: "Start simple first" },
        { ok: true, text: "Upgrade only if needed" },
        { ok: false, text: "Over-engineering day 1" }
      ],
      checkQ: "You built a small web API that sleeps overnight with zero users. Best pick?",
      checkA: "Cloud Run! It scales right down to zero instances, so you pay nothing while idle.",
      deepLink: { view: "compare", label: "Compare Across Clouds" },
      decision: {
        title: "Interactive Picker: Click your answer",
        steps: [
          {
            q: "Just a simple app, API, or website in a container?",
            yes: { result: "Cloud Run", why: "Easiest option! Zero servers to manage, auto-scales, and sleeps at $0 when idle." },
            noLabel: "No — I need more control or many services",
            next: 1
          },
          {
            q: "Lots of microservices that must scale & self-heal together?",
            yes: { result: "Kubernetes (GKE)", why: "Pick Autopilot mode so Google manages the servers while GKE orchestrates every app box." },
            noLabel: "No — I need full OS access or legacy VMs",
            result: "Compute Engine",
            why: "Rent a full VM (Linux/Windows) with total control over OS, drivers, and attached disks."
          }
        ]
      },
      svg: paper(
        "indigo",
        "Where should I run my app?",
        "Follow the arrows — pick the right compute home in 10 seconds.",
        `
        ${card(322, 98, 276, 56, "yellow", { rx: 28, sw: 2.6 })}
        ${txt(460, 132, "START: I have code to run!", 16.5, 900, "#713f12")}

        ${arrow(3, "M 460 156 L 460 184", INK)}

        ${card(270, 188, 380, 62, "indigo", { fill: "#ffffff" })}
        ${txt(460, 216, "Simple app / API & want zero ops?", 15.5, 800, "#312e81")}
        ${txt(460, 236, "(scales to 0 when nobody visits)", 12.5, 600, INK_SOFT)}

        ${arrow(3, "M 270 220 L 160 220 L 160 296", "#16a34a")}
        ${txt(198, 211, "YES", 13.5, 900, "#15803d")}

        ${arrow(3, "M 650 220 L 700 220 L 700 264", "#e11d48")}
        ${txt(676, 211, "NO", 13.5, 900, "#be123c")}

        ${card(44, 302, 232, 126, "green", { rot: -1 })}
        ${tape(124, 294, 72, "green", -3)}
        ${txt(160, 340, "Cloud Run", 20, 900, "#14532d")}
        ${txt(160, 366, "Serverless containers", 13, 700, "#166534")}
        ${txt(160, 390, "★ Easiest start · $0 idle", 12.5, 800, "#15803d")}

        ${card(536, 268, 336, 52, "indigo", { fill: "#ffffff" })}
        ${txt(704, 299, "Many services & traffic spikes?", 15, 800, "#312e81")}

        ${arrow(3, "M 594 320 L 456 346", "#7c3aed")}
        ${txt(508, 326, "YES", 13, 900, "#6d28d9")}

        ${arrow(3, "M 776 320 L 776 346", "#2563eb")}
        ${txt(802, 338, "NO", 13, 900, "#1d4ed8")}

        ${card(322, 348, 250, 86, "purple", { rot: 0.6 })}
        ${txt(447, 382, "Kubernetes (GKE)", 18, 900, "#4c1d95")}
        ${txt(447, 408, "Auto-heal · Auto-grow · Fleet", 12.5, 700, "#5b21b6")}

        ${card(612, 348, 264, 86, "blue", { rot: -0.6 })}
        ${txt(744, 382, "Compute Engine", 18, 900, "#1e3a8a")}
        ${txt(744, 408, "Full VM · Custom OS · Legacy", 12.5, 700, "#1d4ed8")}
        `,
        3
      )
    },
    {
      ep: 4,
      id: "kubernetes",
      shortTitle: "Kubernetes (GKE)",
      question: "What is Kubernetes (GKE)?",
      time: "1 min",
      tag: "Compute",
      accent: "purple",
      oneLiner: "Pack your app in boxes and let Google automatically restart crashes and add copies.",
      analogy: "A smart restaurant manager: drops a plate? Replace instantly. Dinner rush? Call in extra staff!",
      useWhen: [
        { ok: true, text: "Big traffic spikes" },
        { ok: true, text: "Many microservices" },
        { ok: false, text: "Single hobby blog" }
      ],
      checkQ: "In GKE, what is the easiest mode where Google handles the servers underneath?",
      checkA: "Autopilot! You only pay for your app boxes (Pods), and Google manages the nodes.",
      deepLink: { view: "playground", playPillar: "kubernetes", label: "Try GKE Lab" },
      svg: paper(
        "purple",
        "What is Kubernetes (GKE)?",
        "Think of a smart restaurant manager keeping every app box healthy.",
        `
        ${card(44, 128, 206, 224, "purple", { fill: "#ffffff" })}
        ${badge(70, 140, "1", "purple")}
        ${box(147, 212, "#7c3aed", "#ede9fe", 1.35)}
        ${txt(147, 274, "Your App in a Box", 15.5, 800, "#4c1d95")}
        ${txt(147, 297, "Container / Pod", 13, 700, "#6d28d9")}
        ${txt(147, 320, "Runs the same everywhere", 12, 600, INK_SOFT)}

        ${arrow(4, "M 256 236 L 304 236", "#7c3aed")}

        ${card(312, 108, 272, 260, "purple", { fill: "#f5f3ff", sw: 2.8 })}
        ${badge(338, 122, "2", "purple")}
        ${txt(448, 150, "GKE Autopilot Manager", 17, 900, "#4c1d95")}
        ${box(386, 212, "#7c3aed", "#ddd6fe", 0.9)}
        ${box(448, 212, "#7c3aed", "#ddd6fe", 0.9)}
        ${box(510, 212, "#7c3aed", "#ddd6fe", 0.9)}
        ${box(417, 274, "#7c3aed", "#ede9fe", 0.9)}
        ${box(479, 274, "#7c3aed", "#ede9fe", 0.9)}
        ${txt(448, 336, "Google manages the servers!", 13.5, 800, "#5b21b6")}

        ${arrow(4, "M 590 190 L 636 168", "#16a34a")}
        ${arrow(4, "M 590 282 L 636 304", "#2563eb")}

        ${card(642, 114, 234, 108, "green", { rot: 0.8 })}
        ${badge(666, 126, "3", "green")}
        ${txt(759, 158, "Crash? Auto-Restart!", 15.5, 900, "#14532d")}
        ${txt(759, 182, "Health check spots broken", 12.5, 600, "#166534")}
        ${txt(759, 200, "copy → replaces in seconds", 12.5, 600, "#166534")}

        ${card(642, 248, 234, 108, "blue", { rot: -0.8 })}
        ${badge(666, 260, "4", "blue")}
        ${txt(759, 292, "Busy? Auto-Grow!", 15.5, 900, "#1e3a8a")}
        ${txt(759, 316, "Rush hour hits → adds copies", 12.5, 600, "#1d4ed8")}
        ${txt(759, 334, "Quiet night → shrinks to save", 12.5, 600, "#1d4ed8")}

        ${card(106, 384, 708, 48, "yellow", { rot: -0.4 })}
        ${txt(460, 413, "Remember:  Set memory limits carefully so an app doesn't restart in a loop (OOMKilled)!", 14, 800, "#713f12")}
        `,
        4
      )
    },
    {
      ep: 5,
      id: "cloud-storage",
      shortTitle: "Cloud Storage",
      question: "What is Cloud Storage?",
      time: "45 sec",
      tag: "Storage",
      accent: "green",
      oneLiner: "A bottomless closet for photos, videos, logs & backups — with 4 price shelves.",
      analogy: "Like a self-storage unit: front desk (daily), hallway (monthly), garage (yearly), attic (rarely).",
      useWhen: [
        { ok: true, text: "Photos & videos" },
        { ok: true, text: "Backups & logs" },
        { ok: false, text: "Fast app databases" }
      ],
      checkQ: "Too lazy to sort old files onto cheaper shelves manually? What toggle does it for you?",
      checkA: "Autoclass! Google watches which files sit untouched and slides them to cheaper shelves automatically.",
      deepLink: { view: "playground", playPillar: "storage", label: "Try Storage Lab" },
      svg: paper(
        "green",
        "What is Cloud Storage?",
        "Drop any file into a Bucket — pick the shelf that matches how often you open it.",
        `
        ${card(42, 114, 198, 250, "green", { fill: "#ffffff" })}
        ${folder(141, 186, "#16a34a", "#dcfce7", 1.5)}
        ${txt(141, 244, "Your Bucket", 17.5, 900, "#14532d")}
        ${txt(141, 268, "(a cloud folder)", 13, 600, INK_SOFT)}
        ${txt(141, 304, "Any file size · Safe", 13, 700, "#166534")}
        ${txt(141, 326, "11 nines durability", 12.5, 600, INK_SOFT)}

        ${arrow(5, "M 248 238 L 288 238", "#16a34a")}

        ${card(294, 108, 424, 262, "slate", { fill: "#ffffff", stroke: INK })}
        ${txt(486, 134, "Pick 1 of 4 Shelves  (cheaper as you go down ↓)", 13.5, 800, INK)}

        ${card(312, 148, 344, 46, "blue", { rx: 10 })}
        ${txt(332, 176, "Standard", 15, 900, "#1e3a8a", "start")}
        ${txt(638, 176, "Open EVERY DAY  ·  $$$", 13, 700, "#1e3a8a", "end")}

        ${card(312, 202, 344, 46, "green", { rx: 10 })}
        ${txt(332, 230, "Nearline", 15, 900, "#14532d", "start")}
        ${txt(638, 230, "Once a MONTH  ·  $$", 13, 700, "#14532d", "end")}

        ${card(312, 256, 344, 46, "amber", { rx: 10 })}
        ${txt(332, 284, "Coldline", 15, 900, "#78350f", "start")}
        ${txt(638, 284, "Once a YEAR  ·  $", 13, 700, "#78350f", "end")}

        ${card(312, 310, 344, 46, "purple", { rx: 10 })}
        ${txt(332, 338, "Archive", 15, 900, "#4c1d95", "start")}
        ${txt(638, 338, "Rare backups  ·  ¢", 13, 700, "#4c1d95", "end")}

        ${arrow(5, "M 678 164 L 678 340", "#16a34a")}
        ${card(734, 152, 148, 170, "yellow", { rot: 2 })}
        ${tape(780, 144, 56, "green", -3)}
        ${txt(808, 198, "Autoclass", 16.5, 900, "#713f12")}
        ${txt(808, 224, "Turns on", 13, 700, "#713f12")}
        ${txt(808, 244, "auto-moving", 13, 700, "#713f12")}
        ${txt(808, 264, "of old files", 13, 700, "#713f12")}
        ${txt(808, 290, "to cheaper", 13, 700, "#713f12")}
        ${txt(808, 308, "shelves!", 13, 900, "#15803d")}

        ${card(94, 384, 732, 48, "coral", { rot: -0.4 })}
        ${txt(460, 413, "Watch out:  Deleting an Archive file early? You still pay its 365-day minimum stay!", 14, 800, "#881337")}
        `,
        5
      )
    },
    {
      ep: 6,
      id: "block-file-object",
      shortTitle: "Block vs File vs Object",
      question: "Block vs File vs Object?",
      time: "1 min",
      tag: "Decision Tree",
      accent: "green",
      oneLiner: "Three ways to store data: a plugged-in drive, a shared folder, or a valet warehouse.",
      analogy: "USB drive (Block) vs Office shared drive (File) vs Photo warehouse with a link (Object).",
      useWhen: [
        { ok: true, text: "Web assets → Object" },
        { ok: true, text: "VM boot disk → Block" },
        { ok: true, text: "Shared NFS → File" }
      ],
      checkQ: "Where should 1 million user profile photos live?",
      checkA: "Object Storage (Cloud Storage)! Unlimited space, super cheap, and gives each photo its own link.",
      deepLink: { view: "sketchbook", sketchFilter: "Cloud Storage", label: "Open Storage Diagrams" },
      decision: {
        title: "Interactive Picker: What are you storing?",
        steps: [
          {
            q: "Media files, backups, logs, or AI datasets accessed by web link?",
            yes: { result: "Object (Cloud Storage)", why: "Cheapest & infinite scale. Every file gets a direct gs:// or HTTPS link." },
            noLabel: "No — apps need a mounted disk or shared folder",
            next: 1
          },
          {
            q: "A shared folder that MANY servers edit together at the same time?",
            yes: { result: "File (Filestore)", why: "Works just like a shared office network folder (NFS) mounted on many VMs or pods." },
            noLabel: "No — it's for ONE computer / database",
            result: "Block (Hyperdisk)",
            why: "Super-fast hard drive plugged directly into one VM for operating systems and databases."
          }
        ]
      },
      svg: paper(
        "green",
        "Block vs File vs Object?",
        "Same word ('storage'), 3 totally different tools — spot the difference fast!",
        `
        ${card(40, 114, 260, 264, "blue", { fill: "#eff6ff" })}
        ${tape(128, 106, 84, "blue", -2)}
        ${disk(170, 186, "#2563eb", "#bfdbfe", 1.25)}
        ${txt(170, 238, "BLOCK", 21, 900, "#1e3a8a")}
        ${txt(170, 262, "Hyperdisk / Local SSD", 13.5, 700, "#2563eb")}
        ${card(64, 282, 212, 74, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(170, 308, "Like: USB Hard Drive", 13.5, 800, INK)}
        ${txt(170, 330, "Plugged into 1 VM", 12.5, 600, INK_SOFT)}
        ${txt(170, 348, "Best for: OS & Databases", 12, 700, "#1d4ed8")}

        ${card(330, 114, 260, 264, "amber", { fill: "#fffbeb" })}
        ${tape(418, 106, 84, "amber", 1.5)}
        ${folder(460, 186, "#d97706", "#fde68a", 1.35)}
        ${txt(460, 238, "FILE", 21, 900, "#78350f")}
        ${txt(460, 262, "Filestore (NFS)", 13.5, 700, "#b45309")}
        ${card(354, 282, 212, 74, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 308, "Like: Shared Office Folder", 13.5, 800, INK)}
        ${txt(460, 330, "Many VMs read & write", 12.5, 600, INK_SOFT)}
        ${txt(460, 348, "Best for: Shared Apps / CMS", 12, 700, "#b45309")}

        ${card(620, 114, 260, 264, "green", { fill: "#f0fdf4", sw: 2.8 })}
        ${tape(708, 106, 84, "green", -1.5)}
        ${box(750, 184, "#16a34a", "#bbf7d0", 1.25)}
        ${txt(750, 238, "OBJECT", 21, 900, "#14532d")}
        ${txt(750, 262, "Cloud Storage  ★", 13.5, 800, "#15803d")}
        ${card(644, 282, 212, 74, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(750, 308, "Like: Valet Warehouse", 13.5, 800, INK)}
        ${txt(750, 330, "Fetch any file via web link", 12.5, 600, INK_SOFT)}
        ${txt(750, 348, "Best for: Photos, Video, AI", 12, 700, "#15803d")}

        ${card(130, 396, 660, 40, "yellow", { rot: -0.3 })}
        ${txt(460, 421, "Tip:  Not sure? Start with Cloud Storage (Object) — it's cheapest & scales forever!", 14, 800, "#713f12")}
        `,
        6
      )
    },
    {
      ep: 7,
      id: "bigquery",
      shortTitle: "BigQuery",
      question: "What is BigQuery?",
      time: "1 min",
      tag: "Data",
      accent: "amber",
      oneLiner: "Ask SQL questions on billions of rows in seconds — zero servers to manage.",
      analogy: "A librarian who ONLY reads the 1 column and 1 day you ask for, skipping the rest of the library.",
      useWhen: [
        { ok: true, text: "Huge reports & BI" },
        { ok: true, text: "Logs & analytics" },
        { ok: false, text: "Tiny live cart edits" }
      ],
      checkQ: "Does adding LIMIT 5 to SELECT * save money in BigQuery?",
      checkA: "NO! LIMIT only shrinks what shows on screen. You still pay to scan EVERY column and row!",
      deepLink: { view: "playground", playPillar: "bigquery", label: "Try BigQuery Lab" },
      svg: paper(
        "amber",
        "What is BigQuery?",
        "Why it's so fast & cheap: skip the rows and columns you don't need!",
        `
        ${card(42, 118, 390, 240, "coral", { fill: "#fff1f2" })}
        ${txt(237, 150, "✗  Normal Way (Reads EVERYTHING)", 16, 900, "#881337")}
        <g transform="translate(82,172)">
          <rect x="0" y="0" width="310" height="32" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.8" />
          <rect x="0" y="38" width="310" height="32" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.8" />
          <rect x="0" y="76" width="310" height="32" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.8" />
          <text x="155" y="21" font-size="12.5" font-weight="700" fill="#881337" text-anchor="middle">Day 1  ·  ALL 50 columns scanned</text>
          <text x="155" y="59" font-size="12.5" font-weight="700" fill="#881337" text-anchor="middle">Day 2  ·  ALL 50 columns scanned</text>
          <text x="155" y="97" font-size="12.5" font-weight="700" fill="#881337" text-anchor="middle">Day 3  ·  ALL 50 columns scanned</text>
        </g>
        ${txt(237, 314, "SELECT * ... LIMIT 5", 15, 900, "#be123c")}
        ${txt(237, 338, "Scans 10 TB  →  Huge bill! $$$", 13.5, 700, "#881337")}

        ${arrow(7, "M 438 238 L 482 238", "#16a34a")}

        ${card(488, 118, 390, 240, "green", { fill: "#f0fdf4", sw: 2.8 })}
        ${txt(683, 150, "✓  BigQuery Way (Reads 1 Slice!)", 16, 900, "#14532d")}
        <g transform="translate(528,172)">
          <rect x="0" y="0" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="104" y="0" width="96" height="32" rx="4" fill="#fef08a" stroke="#ca8a04" stroke-width="2.4" />
          <rect x="208" y="0" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="0" y="38" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="104" y="38" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="208" y="38" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="0" y="76" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="104" y="76" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <rect x="208" y="76" width="96" height="32" rx="4" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.4" />
          <text x="152" y="21" font-size="12" font-weight="900" fill="#713f12" text-anchor="middle">1 Col + Today</text>
          <text x="48" y="59" font-size="11.5" font-weight="600" fill="#94a3b8" text-anchor="middle">skipped</text>
          <text x="256" y="59" font-size="11.5" font-weight="600" fill="#94a3b8" text-anchor="middle">skipped</text>
        </g>
        ${txt(683, 314, "SELECT total WHERE date = today", 14, 900, "#15803d")}
        ${txt(683, 338, "Scans tiny slice → Pennies! ¢", 13.5, 700, "#14532d")}

        ${card(100, 382, 720, 48, "yellow", { rot: 0.4 })}
        ${txt(460, 411, "Bonus Tip:  Always peek at the free Dry Run meter ($0) before you hit Run!", 14.5, 800, "#713f12")}
        `,
        7
      )
    },
    {
      ep: 8,
      id: "choose-database",
      shortTitle: "Choose Database",
      question: "Choose Your Database",
      time: "1 min",
      tag: "Decision Tree",
      accent: "amber",
      oneLiner: "5 Google Cloud databases mapped to 1 question each — zero guessing.",
      analogy: "Pick the right notebook: ledger (SQL), global binder (Spanner), cards (Firestore), counter (Bigtable), library (BigQuery).",
      useWhen: [
        { ok: true, text: "Reports → BigQuery" },
        { ok: true, text: "Web app → Cloud SQL" },
        { ok: true, text: "Mobile/docs → Firestore" }
      ],
      checkQ: "Building a worldwide banking app that must stay accurate across continents?",
      checkA: "Cloud Spanner! It gives you SQL tables with global scale and 99.999% uptime.",
      deepLink: { view: "compare", label: "See AWS & Azure Names" },
      decision: {
        title: "Interactive Picker: What's your data job?",
        steps: [
          {
            q: "Dashboards, charts & searching billions of old rows (analytics)?",
            yes: { result: "BigQuery", why: "Serverless data warehouse built to scan massive history in seconds." },
            noLabel: "No — my live app reads & writes single records",
            next: 1
          },
          {
            q: "Standard SQL tables for a regular web or business app?",
            yes: { result: "Cloud SQL", why: "Managed Postgres, MySQL, or SQL Server — easy and familiar!" },
            noLabel: "No — I need global scale, JSON docs, or huge IoT writes",
            result: "Spanner / Firestore / Bigtable",
            why: "Spanner = global SQL · Firestore = mobile/JSON docs · Bigtable = ultra-fast IoT & time-series."
          }
        ]
      },
      svg: paper(
        "amber",
        "Choose Your Database",
        "Match your app's exact job to one friendly Google Cloud database.",
        `
        ${card(320, 96, 280, 48, "yellow", { rx: 24 })}
        ${txt(460, 126, "What are you storing?", 16.5, 900, "#713f12")}

        ${arrow(8, "M 350 144 L 122 184", "#d97706")}
        ${arrow(8, "M 405 144 L 290 184", "#2563eb")}
        ${arrow(8, "M 460 144 L 460 184", "#7c3aed")}
        ${arrow(8, "M 515 144 L 630 184", "#16a34a")}
        ${arrow(8, "M 570 144 L 798 184", "#e11d48")}

        ${card(42, 190, 158, 178, "amber", { fill: "#fffbeb" })}
        ${txt(121, 224, "BigQuery", 18, 900, "#78350f")}
        ${txt(121, 250, "Analytics", 13.5, 800, "#b45309")}
        ${txt(121, 282, "Charts, BI,", 12.5, 600, INK_SOFT)}
        ${txt(121, 300, "billions of rows,", 12.5, 600, INK_SOFT)}
        ${txt(121, 318, "SQL history", 12.5, 600, INK_SOFT)}
        ${txt(121, 350, "★ Warehouse", 11.5, 800, "#b45309")}

        ${card(212, 190, 158, 178, "blue", { fill: "#eff6ff" })}
        ${txt(291, 224, "Cloud SQL", 18, 900, "#1e3a8a")}
        ${txt(291, 250, "Classic App", 13.5, 800, "#1d4ed8")}
        ${txt(291, 282, "Users, orders,", 12.5, 600, INK_SOFT)}
        ${txt(291, 300, "Postgres /", 12.5, 600, INK_SOFT)}
        ${txt(291, 318, "MySQL tables", 12.5, 600, INK_SOFT)}
        ${txt(291, 350, "Regional SQL", 11.5, 800, "#1d4ed8")}

        ${card(382, 190, 158, 178, "purple", { fill: "#f5f3ff" })}
        ${txt(461, 224, "Spanner", 18, 900, "#4c1d95")}
        ${txt(461, 250, "Global SQL", 13.5, 800, "#6d28d9")}
        ${txt(461, 282, "Banking, global", 12.5, 600, INK_SOFT)}
        ${txt(461, 300, "inventory, zero", 12.5, 600, INK_SOFT)}
        ${txt(461, 318, "downtime", 12.5, 600, INK_SOFT)}
        ${txt(461, 350, "99.999% SLA", 11.5, 800, "#6d28d9")}

        ${card(552, 190, 158, 178, "green", { fill: "#f0fdf4" })}
        ${txt(631, 224, "Firestore", 18, 900, "#14532d")}
        ${txt(631, 250, "JSON / Apps", 13.5, 800, "#15803d")}
        ${txt(631, 282, "Mobile chats,", 12.5, 600, INK_SOFT)}
        ${txt(631, 300, "profiles, live", 12.5, 600, INK_SOFT)}
        ${txt(631, 318, "offline sync", 12.5, 600, INK_SOFT)}
        ${txt(631, 350, "NoSQL Docs", 11.5, 800, "#15803d")}

        ${card(722, 190, 158, 178, "coral", { fill: "#fff1f2" })}
        ${txt(801, 224, "Bigtable", 18, 900, "#881337")}
        ${txt(801, 250, "Fast Streams", 13.5, 800, "#be123c")}
        ${txt(801, 282, "IoT sensors,", 12.5, 600, INK_SOFT)}
        ${txt(801, 300, "ad tech, huge", 12.5, 600, INK_SOFT)}
        ${txt(801, 318, "time-series", 12.5, 600, INK_SOFT)}
        ${txt(801, 350, "Key-Value", 11.5, 800, "#be123c")}

        ${card(126, 388, 668, 44, "yellow", { rot: -0.3 })}
        ${txt(460, 415, "Cheat Code:  Live app = Cloud SQL / Firestore   ·   Reports & BI = BigQuery!", 14.5, 800, "#713f12")}
        `,
        8
      )
    },
    {
      ep: 9,
      id: "vertex-ai",
      shortTitle: "Vertex AI",
      question: "What is Vertex AI?",
      time: "1 min",
      tag: "AI",
      accent: "coral",
      oneLiner: "Google's private AI workshop where you pick a model, attach your docs, and ship safely.",
      analogy: "Hiring a super-smart assistant who locks your office files inside and checks your manual before answering.",
      useWhen: [
        { ok: true, text: "Private company AI" },
        { ok: true, text: "Gemini + Claude + Open" },
        { ok: false, text: "Public free chatbot" }
      ],
      checkQ: "Does Google train public Gemini models on your private Vertex AI prompts?",
      checkA: "No! Your data stays inside your private Google Cloud project and is never used to train public models.",
      deepLink: { view: "playground", playPillar: "vertex", label: "Try Vertex AI Lab" },
      svg: paper(
        "coral",
        "What is Vertex AI?",
        "Build smart AI apps in 3 steps — while keeping your company data private.",
        `
        ${card(42, 122, 246, 232, "coral", { fill: "#fff1f2" })}
        ${badge(68, 136, "1", "coral")}
        ${brain(165, 206, "#e11d48", "#fecdd3", 1.35)}
        ${txt(165, 266, "Pick a Brain", 17.5, 900, "#881337")}
        ${txt(165, 290, "Gemini 4 · Helium · Claude", 12.5, 700, "#be123c")}
        ${txt(165, 312, "Open models (Llama, DeepSeek)", 12, 600, INK_SOFT)}

        ${arrow(9, "M 294 236 L 330 236", "#e11d48")}

        ${card(336, 122, 246, 232, "indigo", { fill: "#eef2ff" })}
        ${badge(362, 136, "2", "indigo")}
        ${folder(459, 204, "#4f46e5", "#c7d2fe", 1.3)}
        ${txt(459, 266, "Hand It Your Docs", 17.5, 900, "#312e81")}
        ${txt(459, 290, "(That's called RAG!)", 13, 700, "#4338ca")}
        ${txt(459, 312, "PDFs, tickets, databases", 12, 600, INK_SOFT)}

        ${arrow(9, "M 588 236 L 624 236", "#4f46e5")}

        ${card(630, 122, 246, 232, "green", { fill: "#f0fdf4" })}
        ${badge(656, 136, "3", "green")}
        ${box(753, 204, "#16a34a", "#bbf7d0", 1.25)}
        ${txt(753, 266, "Get Cited Answers", 17.5, 900, "#14532d")}
        ${txt(753, 290, "Grounded in real facts", 13, 700, "#15803d")}
        ${txt(753, 312, "Private · Zero ad training", 12, 600, INK_SOFT)}

        ${card(92, 380, 736, 52, "yellow", { rot: -0.4 })}
        ${tape(740, 372, 58, "coral", 4)}
        ${txt(460, 405, "Money Saver:  Use Cache for long PDFs  +  Batch overnight jobs (50% off)!", 14.5, 800, "#713f12")}
        ${txt(460, 424, "Skip 24/7 idle search servers for small doc sets — pay per query instead.", 12.5, 600, "#713f12")}
        `,
        9
      )
    },
    {
      ep: 10,
      id: "pick-ai-model",
      shortTitle: "Pick AI Model",
      question: "Which AI Model Should I Pick?",
      time: "45 sec",
      tag: "Decision Tree",
      accent: "coral",
      oneLiner: "3 lanes cover 99% of jobs: Fast & Cheap, Deep Thinking, or Create Media.",
      analogy: "Like picking tools: pocket knife (fast), power drill (deep brain), or camera (images & video).",
      useWhen: [
        { ok: true, text: "Start with Helium / Flash" },
        { ok: true, text: "Upgrade for hard code" },
        { ok: false, text: "Using giant model for 'hi'" }
      ],
      checkQ: "Should you use the most expensive flagship model to sort 100,000 customer tags?",
      checkA: "No! Start cheap & fast (like Gemini Helium or Claude Haiku) — save big brains for hard reasoning.",
      deepLink: { view: "models", label: "Open 48-Model Calculator" },
      decision: {
        title: "Interactive Picker: What are you building?",
        steps: [
          {
            q: "Generating images, video, or music?",
            yes: { result: "Nano Banana 3 · Veo 3.1 · Lyria 4", why: "Google's creative studio models made for images, video clips, and music!" },
            noLabel: "No — text, chat, code, or analysis",
            next: 1
          },
          {
            q: "Super tricky coding, math, or multi-step research?",
            yes: { result: "Gemini 4 Carbon / Claude Opus 5.6", why: "Heavyweight reasoning models when accuracy matters more than pennies." },
            noLabel: "No — fast everyday chat, tags, or summaries",
            result: "Gemini Helium / 3.8 Flash",
            why: "Fast, smart, and much cheaper for daily apps and high-volume jobs."
          }
        ]
      },
      svg: paper(
        "coral",
        "Which AI Model Should I Pick?",
        "Stop guessing across 48 models — just pick 1 of these 3 lanes!",
        `
        ${card(42, 122, 260, 250, "green", { fill: "#f0fdf4" })}
        ${tape(126, 114, 92, "green", -2)}
        ${txt(172, 162, "FAST & EVERYDAY", 14.5, 900, "#15803d")}
        ${txt(172, 198, "Gemini Helium", 19, 900, "#14532d")}
        ${txt(172, 222, "3.8 Flash · Haiku 5.5", 13.5, 700, "#166534")}
        ${card(68, 246, 208, 72, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(172, 274, "Chatbots, summaries,", 13, 600, INK)}
        ${txt(172, 296, "sorting tags, quick Q&A", 13, 600, INK)}
        ${txt(172, 348, "$  ·  Start here 90% of time", 13, 800, "#15803d")}

        ${card(330, 122, 260, 250, "blue", { fill: "#eff6ff" })}
        ${tape(414, 114, 92, "blue", 1.5)}
        ${txt(460, 162, "HARDEST THINKING", 14.5, 900, "#1d4ed8")}
        ${txt(460, 198, "Gemini 4 Carbon", 19, 900, "#1e3a8a")}
        ${txt(460, 222, "Titanium · Claude Opus", 13.5, 700, "#1d4ed8")}
        ${card(356, 246, 208, 72, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 274, "Tough coding, deep math,", 13, 600, INK)}
        ${txt(460, 296, "complex architecture", 13, 600, INK)}
        ${txt(460, 348, "$$$  ·  Maximum smarts", 13, 800, "#1d4ed8")}

        ${card(618, 122, 260, 250, "purple", { fill: "#f5f3ff" })}
        ${tape(702, 114, 92, "purple", -1.5)}
        ${txt(748, 162, "MEDIA & CREATIVE", 14.5, 900, "#6d28d9")}
        ${txt(748, 198, "Nano Banana 3", 19, 900, "#4c1d95")}
        ${txt(748, 222, "Veo 3.1  ·  Lyria 4", 13.5, 700, "#6d28d9")}
        ${card(644, 246, 208, 72, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(748, 274, "Images (Nano Banana),", 13, 600, INK)}
        ${txt(748, 296, "video (Veo), music (Lyria)", 13, 600, INK)}
        ${txt(748, 348, "Per image / sec / track", 13, 800, "#6d28d9")}

        ${card(130, 392, 660, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Tip:  Want live prices & monthly cost math? Tap Open 48-Model Calculator below!", 13.5, 800, "#713f12")}
        `,
        10
      )
    },
    {
      ep: 11,
      id: "ai-agents",
      shortTitle: "AI Agents",
      question: "What are AI Agents?",
      time: "45 sec",
      tag: "AI",
      accent: "indigo",
      oneLiner: "A chatbot just talks. An AI agent safely uses tools and finishes real tasks for you.",
      analogy: "A new teammate with their own ID badge — they can only open folders you are allowed to see.",
      useWhen: [
        { ok: true, text: "Search internal docs" },
        { ok: true, text: "Draft emails & tickets" },
        { ok: false, text: "Simple 1-shot rewrite" }
      ],
      checkQ: "Can a company AI agent read private HR files if the user isn't allowed to see them?",
      checkA: "No! Enterprise agents check real user permissions (ACLs) before pulling any document.",
      deepLink: { view: "module", moduleId: "10-agents", label: "Read Agent Guide" },
      svg: paper(
        "indigo",
        "Chatbot vs AI Agent",
        "Same smart brain — one just chats, the other gets real work done safely.",
        `
        ${card(44, 128, 326, 232, "slate", { fill: "#f8fafc", dash: "8 6" })}
        ${txt(207, 166, "REGULAR CHATBOT", 15.5, 900, INK_SOFT)}
        ${card(96, 192, 222, 62, "slate", { fill: "#ffffff", rx: 24 })}
        ${txt(207, 229, "“Here is a draft reply...”", 14.5, 700, INK_SOFT)}
        ${txt(207, 294, "Only writes text back.", 14, 700, INK)}
        ${txt(207, 318, "You still do all the clicking.", 12.5, 600, INK_SOFT)}

        ${arrow(11, "M 378 242 L 434 242", "#4f46e5")}
        ${txt(406, 228, "+ tools", 12, 800, "#4338ca")}

        ${card(442, 114, 434, 258, "indigo", { fill: "#eef2ff", sw: 2.8 })}
        ${tape(600, 106, 110, "indigo", -1.5)}
        ${txt(659, 152, "AI AGENT  (Gemini Enterprise)", 16.5, 900, "#312e81")}

        ${card(470, 174, 378, 48, "green", { fill: "#ffffff", rx: 10 })}
        ${txt(494, 204, "1.  ID Badge Check  →  Respects your access", 14, 800, "#14532d", "start")}

        ${card(470, 234, 378, 48, "blue", { fill: "#ffffff", rx: 10 })}
        ${txt(494, 264, "2.  Uses Live Tools  →  Docs, CRM, SQL, Email", 14, 800, "#1e3a8a", "start")}

        ${card(470, 294, 378, 48, "purple", { fill: "#ffffff", rx: 10 })}
        ${txt(494, 324, "3.  Takes Action  →  Pulls data & finishes task", 14, 800, "#4c1d95", "start")}

        ${card(126, 392, 668, 42, "yellow", { rot: -0.4 })}
        ${txt(460, 418, "Think:  Chatbot = Dictionary   ·   AI Agent = Teammate with a keycard!", 14.5, 800, "#713f12")}
        `,
        11
      )
    },
    {
      ep: 12,
      id: "pricing-basics",
      shortTitle: "Cloud Pricing",
      question: "How Does Cloud Pricing Work?",
      time: "45 sec",
      tag: "Costs",
      accent: "amber",
      oneLiner: "4 simple habits keep your Google Cloud bill tiny and predictable.",
      analogy: "Just like a home utility plan: check rates first, turn off lights, buy a yearly bundle.",
      useWhen: [
        { ok: true, text: "Estimate before building" },
        { ok: true, text: "Set budget alerts" },
        { ok: false, text: "Leaving test VMs on" }
      ],
      checkQ: "Which is usually surprisingly expensive when apps grow globally?",
      checkA: "Egress — data leaving Google Cloud out to the public internet or another cloud!",
      deepLink: { view: "calculator", label: "Open Cost Calculator" },
      svg: paper(
        "amber",
        "4 Rules to Keep Bills Tiny",
        "No finance degree needed — just follow these 4 habits from Day 1.",
        `
        ${card(48, 122, 344, 114, "blue", { fill: "#eff6ff" })}
        ${badge(76, 134, "1", "blue")}
        ${txt(224, 168, "Estimate First (Free!)", 16.5, 900, "#1e3a8a")}
        ${txt(224, 194, "Use Pricing Calculator & BigQuery Dry Run", 12.5, 600, INK_SOFT)}
        ${txt(224, 214, "before launching anything big.", 12.5, 600, INK_SOFT)}

        ${card(528, 122, 344, 114, "green", { fill: "#f0fdf4" })}
        ${badge(556, 134, "2", "green")}
        ${txt(704, 168, "Turn Off Idle Stuff", 16.5, 900, "#14532d")}
        ${txt(704, 194, "Stop night-time VMs & AI notebooks.", 12.5, 600, INK_SOFT)}
        ${txt(704, 214, "Delete orphan disks you forgot!", 12.5, 600, INK_SOFT)}

        ${card(48, 266, 344, 114, "purple", { fill: "#f5f3ff" })}
        ${badge(76, 278, "3", "purple")}
        ${txt(224, 312, "Commit or Batch (~50% off)", 16.5, 900, "#4c1d95")}
        ${txt(224, 338, "1–3 yr plan for steady VMs · Batch API", 12.5, 600, INK_SOFT)}
        ${txt(224, 358, "for overnight AI jobs.", 12.5, 600, INK_SOFT)}

        ${card(528, 266, 344, 114, "coral", { fill: "#fff1f2" })}
        ${badge(556, 278, "4", "coral")}
        ${txt(704, 312, "Watch Data Leaving (Egress)", 16.5, 900, "#881337")}
        ${txt(704, 338, "Uploading IN is free. Sending OUT to", 12.5, 600, INK_SOFT)}
        ${txt(704, 358, "the internet or other clouds costs $!", 12.5, 600, INK_SOFT)}

        <circle cx="460" cy="251" r="56" fill="#fef08a" stroke="#ca8a04" stroke-width="3" />
        ${txt(460, 246, "SAVE", 18, 900, "#713f12")}
        ${txt(460, 270, "SMART", 14, 900, "#a16207")}

        ${card(156, 396, 608, 40, "yellow", { rot: -0.3 })}
        ${txt(460, 421, "Golden Habit:  Always set a Budget Alert on Day 1 so bills never surprise you!", 14, 800, "#713f12")}
        `,
        12
      )
    },
    {
      ep: 13,
      id: "cloud-pubsub",
      shortTitle: "Cloud Pub/Sub",
      question: "What is Cloud Pub/Sub?",
      time: "45 sec",
      tag: "Data",
      accent: "indigo",
      oneLiner: "A global post office that delivers app messages reliably to many listeners at once.",
      analogy: "Like a newspaper route: one writer drops off copies and every subscriber reads at their own pace.",
      useWhen: [
        { ok: true, text: "Async app events" },
        { ok: true, text: "Handle traffic bursts" },
        { ok: false, text: "Instant yes/no replies" }
      ],
      checkQ: "If a worker service crashes while reading messages, are those messages lost?",
      checkA: "No! Pub/Sub safely holds messages until the worker recovers and says 'got it!' (ack).",
      deepLink: { view: "compare", label: "Compare vs SQS / Service Bus" },
      svg: paper(
        "indigo",
        "What is Cloud Pub/Sub?",
        "Connect apps loosely so one slow service never crashes the rest.",
        `
        ${card(42, 168, 184, 152, "blue", { fill: "#eff6ff" })}
        ${badge(68, 182, "1", "blue")}
        ${mail(134, 232, "#2563eb", "#dbeafe", 1.15)}
        ${txt(134, 282, "Publisher", 16.5, 900, "#1e3a8a")}
        ${txt(134, 304, "Orders, clicks, IoT", 12.5, 600, INK_SOFT)}

        ${arrow(13, "M 232 244 L 296 244", "#4f46e5")}

        ${card(304, 148, 224, 192, "indigo", { fill: "#eef2ff", sw: 2.8 })}
        ${tape(374, 140, 84, "indigo", -2)}
        ${badge(332, 162, "2", "indigo")}
        ${box(416, 226, "#4f46e5", "#c7d2fe", 1.15)}
        ${txt(416, 282, "Pub/Sub Topic", 17.5, 900, "#312e81")}
        ${txt(416, 304, "Global mailbox queue", 12.5, 600, "#4338ca")}
        ${txt(416, 324, "(buffers traffic spikes!)", 12, 700, INK_SOFT)}

        ${arrow(13, "M 534 196 L 614 156", "#16a34a")}
        ${arrow(13, "M 534 244 L 614 244", "#d97706")}
        ${arrow(13, "M 534 292 L 614 332", "#7c3aed")}

        ${card(622, 118, 254, 72, "green", { fill: "#f0fdf4" })}
        ${badge(646, 130, "3", "green")}
        ${txt(754, 152, "Email Service", 15.5, 900, "#14532d")}
        ${txt(754, 174, "Sends receipt copy", 12.5, 600, INK_SOFT)}

        ${card(622, 208, 254, 72, "amber", { fill: "#fffbeb" })}
        ${txt(749, 242, "BigQuery Analytics", 15.5, 900, "#78350f")}
        ${txt(749, 264, "Logs every sale", 12.5, 600, INK_SOFT)}

        ${card(622, 298, 254, 72, "purple", { fill: "#f5f3ff" })}
        ${txt(749, 332, "Inventory Updater", 15.5, 900, "#4c1d95")}
        ${txt(749, 354, "Reads at its own pace", 12.5, 600, INK_SOFT)}

        ${card(110, 392, 700, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Superpower:  Each subscriber gets its own copy — slow apps never block fast ones!", 14, 800, "#713f12")}
        `,
        13
      )
    },
    {
      ep: 14,
      id: "load-balancing",
      shortTitle: "Load Balancing",
      question: "What is Cloud Load Balancing?",
      time: "45 sec",
      tag: "Network",
      accent: "blue",
      oneLiner: "One global front door that spreads visitors evenly across healthy servers worldwide.",
      analogy: "Like a friendly restaurant host seating guests at open tables — and skipping the broken chair!",
      useWhen: [
        { ok: true, text: "High-traffic apps" },
        { ok: true, text: "Multi-region speed" },
        { ok: true, text: "Hide backend IPs" }
      ],
      checkQ: "How many IP addresses do you need to serve users in both India and the US?",
      checkA: "Just ONE global Anycast IP! Google routes every visitor to the nearest healthy region automatically.",
      deepLink: { view: "compare", label: "Compare vs ALB / Front Door" },
      svg: paper(
        "blue",
        "What is Cloud Load Balancing?",
        "One front door routes users to the fastest, healthiest server nearby.",
        `
        ${card(42, 162, 168, 164, "slate", { fill: "#ffffff", stroke: INK })}
        ${txt(126, 200, "Users Everywhere", 15.5, 900, INK)}
        ${txt(126, 232, "India  ·  EU  ·  US", 13.5, 700, "#2563eb")}
        ${txt(126, 268, "All visit 1 URL:", 12.5, 600, INK_SOFT)}
        ${txt(126, 290, "myapp.com", 14.5, 900, INK)}

        ${arrow(14, "M 216 244 L 280 244", "#2563eb")}

        ${card(288, 146, 240, 196, "blue", { fill: "#eff6ff", sw: 2.8 })}
        ${tape(360, 138, 96, "blue", -1.5)}
        ${badge(316, 160, "★", "blue")}
        ${cloud(408, 224, 0.85, "#ffffff", "#2563eb")}
        ${txt(408, 228, "1 Global IP", 14.5, 900, "#1e3a8a")}
        ${txt(408, 286, "Load Balancer", 17.5, 900, "#1e3a8a")}
        ${txt(408, 308, "Health checks + HTTPS", 12.5, 600, INK_SOFT)}
        ${txt(408, 326, "(zero warm-up needed!)", 12, 700, "#1d4ed8")}

        ${arrow(14, "M 534 196 L 616 154", "#16a34a")}
        ${arrow(14, "M 534 244 L 616 244", "#16a34a")}
        ${arrow(14, "M 534 292 L 616 334", "#e11d48", "6 5")}

        ${card(624, 118, 252, 72, "green", { fill: "#f0fdf4" })}
        ${txt(750, 152, "✓  Server A (Mumbai)", 15, 900, "#14532d")}
        ${txt(750, 174, "Healthy · Gets traffic", 12.5, 600, "#166534")}

        ${card(624, 208, 252, 72, "green", { fill: "#f0fdf4" })}
        ${txt(750, 242, "✓  Server B (Frankfurt)", 15, 900, "#14532d")}
        ${txt(750, 264, "Healthy · Gets traffic", 12.5, 600, "#166534")}

        ${card(624, 298, 252, 72, "coral", { fill: "#fff1f2", dash: "7 5" })}
        ${txt(750, 332, "✗  Server C (Down!)", 15, 900, "#881337")}
        ${txt(750, 354, "Skipped automatically", 12.5, 700, "#be123c")}

        ${card(126, 392, 668, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Pair It:  Add Cloud Armor (shield) + Cloud CDN (cache) right on the front door!", 14, 800, "#713f12")}
        `,
        14
      )
    },
    {
      ep: 15,
      id: "cloud-armor",
      shortTitle: "Cloud Armor",
      question: "What is Cloud Armor?",
      time: "45 sec",
      tag: "Security",
      accent: "coral",
      oneLiner: "A smart security bouncer at Google's edge that blocks bots, attacks, and DDoS floods.",
      analogy: "Like a nightclub bouncer checking IDs outside so troublemakers never even reach the door.",
      useWhen: [
        { ok: true, text: "Public web apps" },
        { ok: true, text: "Block DDoS & bots" },
        { ok: true, text: "Rate-limit abusive IPs" }
      ],
      checkQ: "Where does Cloud Armor stop bad traffic — inside your app or before it arrives?",
      checkA: "Way BEFORE it arrives, right at Google's global network edge so your servers stay calm and cheap.",
      deepLink: { view: "compare", label: "Compare vs AWS WAF" },
      svg: paper(
        "coral",
        "What is Cloud Armor?",
        "Stop DDoS floods & hackers at the edge — before they ever touch your app.",
        `
        ${card(42, 126, 224, 102, "green", { fill: "#f0fdf4" })}
        ${txt(154, 164, "✓  Real Customers", 16, 900, "#14532d")}
        ${txt(154, 188, "Normal browsers & apps", 12.5, 600, INK_SOFT)}
        ${txt(154, 210, "Allowed right through!", 12.5, 700, "#15803d")}

        ${card(42, 256, 224, 102, "coral", { fill: "#fff1f2" })}
        ${txt(154, 294, "✗  Bad Traffic", 16, 900, "#881337")}
        ${txt(154, 318, "DDoS floods, bots,", 12.5, 600, INK_SOFT)}
        ${txt(154, 340, "SQL / XSS attacks", 12.5, 700, "#be123c")}

        ${arrow(15, "M 272 178 L 352 214", "#16a34a")}
        ${arrow(15, "M 272 308 L 352 272", "#e11d48")}

        ${card(360, 128, 220, 234, "coral", { fill: "#ffe4e6", sw: 2.8 })}
        ${tape(424, 120, 92, "coral", -2)}
        ${shield(470, 208, "#e11d48", "#ffffff", 1.35)}
        ${txt(470, 272, "Cloud Armor", 19, 900, "#881337")}
        ${txt(470, 296, "WAF + DDoS Shield", 13.5, 800, "#be123c")}
        ${txt(470, 322, "Rate limits · Geo rules", 12, 600, INK_SOFT)}
        ${txt(470, 340, "Blocks bad IPs at edge", 12, 700, "#881337")}

        ${arrow(15, "M 588 210 L 656 210", "#16a34a")}
        ${txt(622, 198, "clean", 12.5, 800, "#15803d")}

        ${card(662, 150, 214, 124, "blue", { fill: "#eff6ff" })}
        ${laptop(769, 202, 0.85)}
        ${txt(769, 250, "Your App (Safe!)", 15.5, 900, "#1e3a8a")}

        ${card(662, 296, 214, 62, "slate", { fill: "#f1f5f9", dash: "6 5" })}
        ${txt(769, 324, "Attacks Dropped", 14.5, 900, "#be123c")}
        ${txt(769, 344, "Never hit your bill!", 12, 700, INK_SOFT)}

        ${card(126, 392, 668, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Bonus:  Basic DDoS protection is ON by default behind External Load Balancers!", 14, 800, "#713f12")}
        `,
        15
      )
    },
    {
      ep: 16,
      id: "cloud-build",
      shortTitle: "Cloud Build",
      question: "What is Cloud Build?",
      time: "45 sec",
      tag: "DevOps",
      accent: "green",
      oneLiner: "An automated assembly line that tests, packs, and ships your code whenever you push.",
      analogy: "Like a car factory belt: raw parts go in, safety checks run, and a finished car rolls out.",
      useWhen: [
        { ok: true, text: "Auto-deploy on git push" },
        { ok: true, text: "Build Docker images" },
        { ok: false, text: "Running 24/7 web apps" }
      ],
      checkQ: "Where does Cloud Build store your finished container images safely?",
      checkA: "Artifact Registry! It acts like a private warehouse for Docker images and code packages.",
      deepLink: { view: "compare", label: "Compare vs CodeBuild / Actions" },
      svg: paper(
        "green",
        "What is Cloud Build?",
        "Turn every git push into a tested, live app — automatically (CI/CD).",
        `
        ${card(38, 152, 184, 178, "slate", { fill: "#ffffff", stroke: INK })}
        ${badge(64, 166, "1", "slate")}
        ${txt(130, 222, "Push Code", 17, 900, INK)}
        ${txt(130, 248, "GitHub / GitLab", 13, 700, INK_SOFT)}
        ${txt(130, 278, "Developer saves", 12, 600, INK_SOFT)}
        ${txt(130, 296, "new feature", 12, 600, INK_SOFT)}

        ${arrow(16, "M 228 240 L 256 240", "#16a34a")}

        ${card(262, 138, 198, 206, "green", { fill: "#f0fdf4", sw: 2.8 })}
        ${tape(318, 130, 86, "green", -1.5)}
        ${badge(288, 152, "2", "green")}
        ${txt(361, 204, "Cloud Build", 18, 900, "#14532d")}
        ${txt(361, 232, "✓ Run unit tests", 13, 700, "#15803d")}
        ${txt(361, 256, "✓ Build container", 13, 700, "#15803d")}
        ${txt(361, 280, "✓ Security scan", 13, 700, "#15803d")}
        ${txt(361, 316, "Serverless (pay/min)", 11.5, 700, INK_SOFT)}

        ${arrow(16, "M 466 240 L 494 240", "#4f46e5")}

        ${card(500, 152, 184, 178, "indigo", { fill: "#eef2ff" })}
        ${badge(526, 166, "3", "indigo")}
        ${box(592, 214, "#4f46e5", "#c7d2fe", 0.95)}
        ${txt(592, 266, "Artifact Registry", 15, 900, "#312e81")}
        ${txt(592, 288, "Private shelf for", 12, 600, INK_SOFT)}
        ${txt(592, 306, "ready app boxes", 12, 600, INK_SOFT)}

        ${arrow(16, "M 690 240 L 718 240", "#2563eb")}

        ${card(724, 152, 158, 178, "blue", { fill: "#eff6ff" })}
        ${badge(750, 166, "4", "blue")}
        ${cloud(803, 212, 0.58, "#ffffff", "#2563eb")}
        ${txt(803, 258, "Go Live!", 17, 900, "#1e3a8a")}
        ${txt(803, 284, "Cloud Run / GKE", 12.5, 700, "#1d4ed8")}
        ${txt(803, 304, "Users see update", 12, 600, INK_SOFT)}

        ${card(126, 384, 668, 44, "yellow", { rot: -0.3 })}
        ${txt(460, 411, "Habit:  Never deploy from your laptop — let Cloud Build test & ship every time!", 14, 800, "#713f12")}
        `,
        16
      )
    },
    {
      ep: 17,
      id: "cloud-iam",
      shortTitle: "Cloud IAM",
      question: "What is Cloud IAM?",
      time: "1 min",
      tag: "Security",
      accent: "purple",
      oneLiner: "The ID card system that decides WHO can do WHAT on WHICH Google Cloud resource.",
      analogy: "Like hotel keycards: guests unlock only their room, while cleaners open floors — never the vault.",
      useWhen: [
        { ok: true, text: "Team permissions" },
        { ok: true, text: "App service accounts" },
        { ok: false, text: "Sharing 1 Owner key" }
      ],
      checkQ: "Should you give a new intern the 'Owner' role just to view BigQuery charts?",
      checkA: "Never! Follow Least Privilege — give them only 'BigQuery Data Viewer' + 'Job User'.",
      deepLink: { view: "compare", label: "Compare vs AWS IAM / Entra ID" },
      svg: paper(
        "purple",
        "What is Cloud IAM?",
        "Every permission rule on Google Cloud is just 3 simple puzzle pieces.",
        `
        ${card(42, 134, 246, 200, "blue", { fill: "#eff6ff" })}
        ${tape(118, 126, 94, "blue", -2)}
        ${txt(165, 174, "WHO?", 21, 900, "#1e3a8a")}
        ${txt(165, 202, "Principal (Identity)", 13.5, 800, "#2563eb")}
        ${card(64, 222, 202, 88, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(165, 250, "• A person (email)", 13, 700, INK)}
        ${txt(165, 272, "• A team group", 13, 700, INK)}
        ${txt(165, 294, "• An app (Service Acct)", 13, 700, INK)}

        ${txt(312, 244, "+", 32, 900, INK)}

        ${card(337, 134, 246, 200, "purple", { fill: "#f5f3ff", sw: 2.8 })}
        ${tape(413, 126, 94, "purple", 1.5)}
        ${keyIcon(460, 176, "#7c3aed", "#ddd6fe", 0.72)}
        ${txt(460, 212, "CAN DO WHAT?", 18, 900, "#4c1d95")}
        ${card(359, 228, 202, 82, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 255, "Viewer  (read only)", 13, 700, "#15803d")}
        ${txt(460, 276, "Editor  (change)", 13, 700, "#b45309")}
        ${txt(460, 297, "Admin  (full control)", 13, 700, "#be123c")}

        ${txt(607, 244, "+", 32, 900, INK)}

        ${card(632, 134, 246, 200, "green", { fill: "#f0fdf4" })}
        ${tape(708, 126, 94, "green", -1.5)}
        ${txt(755, 174, "ON WHICH?", 20, 900, "#14532d")}
        ${txt(755, 202, "Resource Scope", 13.5, 800, "#16a34a")}
        ${card(654, 222, 202, 88, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(755, 250, "• Entire Folder / Project", 13, 700, INK)}
        ${txt(755, 272, "• 1 Storage Bucket", 13, 700, INK)}
        ${txt(755, 294, "• 1 BigQuery Table", 13, 700, INK)}

        ${card(84, 368, 752, 60, "yellow", { rot: -0.4 })}
        ${txt(460, 394, "Golden Rule:  Least Privilege!", 15.5, 900, "#713f12")}
        ${txt(460, 415, "Give the smallest keycard needed — never share permanent Owner keys or JSON files.", 13, 600, "#713f12")}
        `,
        17
      )
    },
    {
      ep: 18,
      id: "vpc-networking",
      shortTitle: "VPC Networking",
      question: "How Does a VPC Network Work?",
      time: "1 min",
      tag: "Network",
      accent: "indigo",
      oneLiner: "Your own private gated neighborhood inside Google Cloud connecting all your servers.",
      analogy: "A gated community: roads connect your houses privately, a guard gate checks visitors, and NAT is a one-way exit.",
      useWhen: [
        { ok: true, text: "Private server talk" },
        { ok: true, text: "Strict firewall rules" },
        { ok: true, text: "Connect to office VPN" }
      ],
      checkQ: "How can a private VM with NO public IP still download security updates?",
      checkA: "Cloud NAT! It opens a one-way outbound door so VMs can grab updates while staying hidden from outsiders.",
      deepLink: { view: "compare", label: "Compare vs AWS VPC / Azure VNet" },
      svg: paper(
        "indigo",
        "How Does a VPC Network Work?",
        "Google Cloud VPCs are GLOBAL — one private fence across all regions!",
        `
        ${card(44, 114, 626, 256, "indigo", { fill: "#eef2ff", sw: 2.8, dash: "9 5" })}
        ${tape(296, 106, 120, "indigo", -1)}
        ${txt(357, 146, "YOUR PRIVATE GLOBAL VPC  (invisible to public internet)", 15, 900, "#312e81")}

        ${card(72, 168, 256, 144, "blue", { fill: "#ffffff" })}
        ${txt(200, 198, "Subnet A  (us-central1)", 14.5, 900, "#1e3a8a")}
        ${laptop(148, 250, 0.72)}
        ${laptop(252, 250, 0.72)}
        ${txt(200, 294, "Private IPs only", 12, 700, INK_SOFT)}

        ${arrow(18, "M 332 240 L 380 240", "#4f46e5")}
        ${txt(356, 226, "fiber", 11.5, 800, "#4338ca")}

        ${card(386, 168, 256, 144, "purple", { fill: "#ffffff" })}
        ${txt(514, 198, "Subnet B  (asia-south1)", 14.5, 900, "#4c1d95")}
        ${box(462, 248, "#7c3aed", "#ede9fe", 0.78)}
        ${disk(566, 248, "#2563eb", "#bfdbfe", 0.78)}
        ${txt(514, 294, "Private GKE & DBs", 12, 700, INK_SOFT)}

        ${card(72, 326, 570, 32, "green", { fill: "#dcfce7", rx: 8 })}
        ${txt(357, 347, "Firewall Rules  =  Exact list of allowed ports & neighbors (default: DENY incoming)", 12.5, 800, "#14532d")}

        ${arrow(18, "M 672 200 L 716 200", "#16a34a")}
        ${arrow(18, "M 672 296 L 716 296", "#d97706")}

        ${card(722, 134, 154, 108, "green", { fill: "#f0fdf4" })}
        ${txt(799, 174, "Cloud NAT", 16, 900, "#14532d")}
        ${txt(799, 198, "One-way exit for", 12, 600, INK_SOFT)}
        ${txt(799, 216, "updates & APIs", 12, 700, "#15803d")}

        ${card(722, 260, 154, 108, "amber", { fill: "#fffbeb" })}
        ${txt(799, 300, "Cloud CDN", 16, 900, "#78350f")}
        ${txt(799, 324, "Caches images", 12, 600, INK_SOFT)}
        ${txt(799, 342, "close to users", 12, 700, "#b45309")}

        ${card(130, 392, 660, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Tip:  Keep VMs off the public internet — connect via Cloud VPN or IAP tunnel!", 14, 800, "#713f12")}
        `,
        18
      )
    },
    {
      ep: 19,
      id: "dataflow-vs-dataproc",
      shortTitle: "Dataflow vs Dataproc",
      question: "Dataflow vs Dataproc vs Composer?",
      time: "1 min",
      tag: "Decision Tree",
      accent: "amber",
      oneLiner: "3 data pipeline tools made easy: move fresh data, lift Spark jobs, or schedule the whole show.",
      analogy: "Factory conveyor (Dataflow) vs rented Spark kitchen (Dataproc) vs orchestra conductor (Composer).",
      useWhen: [
        { ok: true, text: "New streaming → Dataflow" },
        { ok: true, text: "Old Spark → Dataproc" },
        { ok: true, text: "Schedule jobs → Composer" }
      ],
      checkQ: "Which tool schedules step 1 → step 2 → step 3 pipelines on a daily timer?",
      checkA: "Cloud Composer (managed Apache Airflow)! It conducts the workflow — it doesn't crunch data itself.",
      deepLink: { view: "compare", label: "Compare Data Tools Across Clouds" },
      decision: {
        title: "Interactive Picker: What's your data pipeline job?",
        steps: [
          {
            q: "Just scheduling & coordinating when other jobs run (workflows)?",
            yes: { result: "Cloud Composer", why: "Managed Apache Airflow — acts like the conductor running each step in order." },
            noLabel: "No — I need to transform / crunch the actual data",
            next: 1
          },
          {
            q: "Moving existing Apache Spark or Hadoop scripts to Google Cloud?",
            yes: { result: "Dataproc", why: "Runs your existing Spark/Hadoop jobs fast — spin clusters up, finish, shut down!" },
            noLabel: "No — building a brand-new streaming or batch pipeline",
            result: "Dataflow",
            why: "Serverless Apache Beam conveyor belt that auto-scales for both live streams and big batches."
          }
        ]
      },
      svg: paper(
        "amber",
        "Dataflow vs Dataproc vs Composer?",
        "Stop mixing up Google Cloud's 3 'data moving' services — 1 glance tells all!",
        `
        ${card(42, 120, 260, 252, "blue", { fill: "#eff6ff", sw: 2.8 })}
        ${tape(126, 112, 92, "blue", -2)}
        ${txt(172, 162, "DATAFLOW", 20, 900, "#1e3a8a")}
        ${txt(172, 188, "Serverless Processing", 13, 800, "#2563eb")}
        ${card(68, 212, 208, 102, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(172, 244, "Like: Conveyor Belt", 13.5, 800, INK)}
        ${txt(172, 268, "Live streaming & batch", 12.5, 600, INK_SOFT)}
        ${txt(172, 290, "No servers to tune", 12.5, 700, "#1d4ed8")}
        ${txt(172, 346, "★ Best for NEW pipelines", 12.5, 800, "#1d4ed8")}

        ${card(330, 120, 260, 252, "amber", { fill: "#fffbeb" })}
        ${tape(414, 112, 92, "amber", 1.5)}
        ${txt(460, 162, "DATAPROC", 20, 900, "#78350f")}
        ${txt(460, 188, "Managed Spark / Hadoop", 13, 800, "#b45309")}
        ${card(356, 212, 208, 102, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 244, "Like: Rented Kitchen", 13.5, 800, INK)}
        ${txt(460, 268, "Run existing Spark code", 12.5, 600, INK_SOFT)}
        ${txt(460, 290, "Turn off when job ends", 12.5, 700, "#b45309")}
        ${txt(460, 346, "Best for lift-and-shift", 12.5, 800, "#b45309")}

        ${card(618, 120, 260, 252, "purple", { fill: "#f5f3ff" })}
        ${tape(702, 112, 92, "purple", -1.5)}
        ${txt(748, 162, "COMPOSER", 20, 900, "#4c1d95")}
        ${txt(748, 188, "Managed Airflow", 13, 800, "#6d28d9")}
        ${card(644, 212, 208, 102, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(748, 244, "Like: Conductor", 13.5, 800, INK)}
        ${txt(748, 268, "Runs Step 1 → 2 → 3", 12.5, 600, INK_SOFT)}
        ${txt(748, 290, "On a daily / hourly timer", 12.5, 700, "#6d28d9")}
        ${txt(748, 346, "Schedules the others!", 12.5, 800, "#6d28d9")}

        ${card(116, 392, 688, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Combo:  Composer kicks off Dataflow every night → loads clean rows into BigQuery!", 13.5, 800, "#713f12")}
        `,
        19
      )
    },
    {
      ep: 20,
      id: "monitoring-security",
      shortTitle: "Monitoring & Security",
      question: "Monitoring & Security Basics",
      time: "45 sec",
      tag: "Security",
      accent: "green",
      oneLiner: "3 tools keep watch 24/7: app health dials, misconfig smoke alarms, and secret-data redactors.",
      analogy: "Just like a smart house: dashboard thermometer (Monitoring), smoke alarm (SCC), and shredder (DLP).",
      useWhen: [
        { ok: true, text: "Catch crashes early" },
        { ok: true, text: "Spot public buckets" },
        { ok: true, text: "Hide card numbers" }
      ],
      checkQ: "Which tool automatically scans for credit card numbers or emails inside text and hides them?",
      checkA: "Sensitive Data Protection (Cloud DLP)! It masks private fields before analytics or AI ever sees them.",
      deepLink: { view: "challenges", label: "Try Break & Fix Lab" },
      svg: paper(
        "green",
        "Monitoring & Security Basics",
        "Sleep peacefully — let these 3 built-in watchdogs guard your cloud 24/7.",
        `
        ${card(42, 128, 260, 240, "green", { fill: "#f0fdf4" })}
        ${tape(126, 120, 92, "green", -2)}
        ${gauge(172, 198, "#16a34a", "#bbf7d0", 1.15)}
        ${txt(172, 248, "Logging & Monitoring", 16.5, 900, "#14532d")}
        ${txt(172, 274, "Car Dashboard", 13.5, 800, "#15803d")}
        ${txt(172, 304, "CPU, errors, latency", 12.5, 600, INK_SOFT)}
        ${txt(172, 324, "Sends Slack / email alerts", 12.5, 600, INK_SOFT)}
        ${txt(172, 348, "Keeps apps healthy", 12, 700, "#15803d")}

        ${card(330, 128, 260, 240, "coral", { fill: "#fff1f2", sw: 2.8 })}
        ${tape(414, 120, 92, "coral", 1.5)}
        ${shield(460, 192, "#e11d48", "#fecdd3", 1.1)}
        ${txt(460, 248, "Security Command Ctr", 16, 900, "#881337")}
        ${txt(460, 274, "Home Smoke Alarm", 13.5, 800, "#be123c")}
        ${txt(460, 304, "Finds public buckets,", 12.5, 600, INK_SOFT)}
        ${txt(460, 324, "open ports & leaked keys", 12.5, 600, INK_SOFT)}
        ${txt(460, 348, "Fix risks before hackers", 12, 700, "#be123c")}

        ${card(618, 128, 260, 240, "purple", { fill: "#f5f3ff" })}
        ${tape(702, 120, 92, "purple", -1.5)}
        ${keyIcon(748, 194, "#7c3aed", "#ddd6fe", 1.15)}
        ${txt(748, 248, "Cloud DLP (SDP)", 16.5, 900, "#4c1d95")}
        ${txt(748, 274, "Black Marker Redactor", 13.5, 800, "#6d28d9")}
        ${txt(748, 304, "Masks SSNs, emails,", 12.5, 600, INK_SOFT)}
        ${txt(748, 324, "credit cards automatically", 12.5, 600, INK_SOFT)}
        ${txt(748, 348, "Safe data for AI & BI", 12, 700, "#6d28d9")}

        ${card(126, 392, 668, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Keep going!  8 more visual sketches cover Cloud Run, Databases, DNS & Secrets →", 13.5, 800, "#713f12")}
        `,
        20
      )
    },
    {
      ep: 21,
      id: "cloud-run",
      shortTitle: "Cloud Run",
      question: "What is Cloud Run?",
      time: "45 sec",
      tag: "Compute",
      accent: "green",
      oneLiner: "Run any web app or API in a container — auto-scales fast and sleeps at $0 when idle.",
      analogy: "Like a pop-up food truck: only pays for gas when hungry customers line up outside.",
      useWhen: [
        { ok: true, text: "Websites & REST APIs" },
        { ok: true, text: "Unpredictable traffic" },
        { ok: false, text: "Full custom Linux OS" }
      ],
      checkQ: "Nobody visits your Cloud Run API between 2 AM and 6 AM. What do you pay?",
      checkA: "Basically $0! Cloud Run scales all the way down to zero running instances while nobody is visiting.",
      deepLink: { view: "compare", label: "Compare vs App Runner / Container Apps" },
      svg: paper(
        "green",
        "What is Cloud Run?",
        "The easiest way to run containerized code on Google Cloud — zero servers to manage.",
        `
        ${card(42, 148, 224, 196, "slate", { fill: "#ffffff", stroke: INK })}
        ${badge(68, 162, "1", "slate")}
        ${box(154, 218, "#4f46e5", "#e0e7ff", 1.15)}
        ${txt(154, 272, "Your Container", 16.5, 900, INK)}
        ${txt(154, 296, "Node · Python · Go · Java", 12.5, 700, INK_SOFT)}
        ${txt(154, 318, "(any language works!)", 12, 600, INK_SOFT)}

        ${arrow(21, "M 272 246 L 314 246", "#16a34a")}

        ${card(320, 126, 260, 240, "green", { fill: "#f0fdf4", sw: 2.8 })}
        ${tape(404, 118, 92, "green", -1.5)}
        ${badge(346, 140, "2", "green")}
        ${txt(450, 178, "Cloud Run Auto-Scaler", 17, 900, "#14532d")}
        ${card(348, 200, 204, 42, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(450, 226, "0 users  →  0 boxes  ($0)", 13.5, 800, "#15803d")}
        ${card(348, 252, 204, 42, "amber", { fill: "#fef3c7", rx: 10 })}
        ${txt(450, 278, "100 users → 10 boxes", 13.5, 800, "#78350f")}
        ${card(348, 304, 204, 42, "blue", { fill: "#dbeafe", rx: 10 })}
        ${txt(450, 330, "10K users → 100s fast!", 13.5, 800, "#1e3a8a")}

        ${arrow(21, "M 586 246 L 628 246", "#2563eb")}

        ${card(634, 148, 244, 196, "blue", { fill: "#eff6ff" })}
        ${badge(660, 162, "3", "blue")}
        ${cloud(756, 214, 0.72, "#ffffff", "#2563eb")}
        ${txt(756, 268, "Instant HTTPS URL", 16.5, 900, "#1e3a8a")}
        ${txt(756, 294, "✓ Free TLS certificate", 12.5, 700, "#1d4ed8")}
        ${txt(756, 316, "✓ Built-in revisions", 12.5, 700, "#1d4ed8")}

        ${card(126, 392, 668, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Best Habit:  Start new web apps on Cloud Run — move to GKE only when you outgrow it!", 13.5, 800, "#713f12")}
        `,
        21
      )
    },
    {
      ep: 22,
      id: "cloud-sql",
      shortTitle: "Cloud SQL",
      question: "What is Cloud SQL?",
      time: "45 sec",
      tag: "Data",
      accent: "blue",
      oneLiner: "Classic Postgres, MySQL, or SQL Server tables — without patching or backup chores.",
      analogy: "Like renting a self-driving car: same steering wheel you already know, zero oil changes.",
      useWhen: [
        { ok: true, text: "Standard web apps" },
        { ok: true, text: "Users, orders, billing" },
        { ok: false, text: "Global multi-region writes" }
      ],
      checkQ: "Should you run Postgres yourself on a raw VM or use Cloud SQL?",
      checkA: "Usually Cloud SQL! Google handles automatic backups, OS patches, encryption, and quick failover.",
      deepLink: { view: "compare", label: "Compare vs Amazon RDS / Azure SQL" },
      svg: paper(
        "blue",
        "What is Cloud SQL?",
        "Your favorite relational database — fully managed by Google Cloud.",
        `
        ${card(42, 134, 240, 224, "slate", { fill: "#ffffff", stroke: INK })}
        ${badge(68, 148, "1", "slate")}
        ${txt(162, 182, "Pick Your Engine", 16.5, 900, INK)}
        ${card(68, 202, 188, 40, "blue", { fill: "#dbeafe", rx: 10 })}
        ${txt(162, 227, "PostgreSQL", 14.5, 800, "#1e3a8a")}
        ${card(68, 250, 188, 40, "amber", { fill: "#fef3c7", rx: 10 })}
        ${txt(162, 275, "MySQL", 14.5, 800, "#78350f")}
        ${card(68, 298, 188, 40, "purple", { fill: "#ede9fe", rx: 10 })}
        ${txt(162, 323, "SQL Server", 14.5, 800, "#4c1d95")}

        ${arrow(22, "M 288 246 L 332 246", "#2563eb")}

        ${card(338, 122, 260, 248, "blue", { fill: "#eff6ff", sw: 2.8 })}
        ${tape(422, 114, 92, "blue", -1.5)}
        ${badge(364, 136, "2", "blue")}
        ${disk(468, 188, "#2563eb", "#bfdbfe", 1.15)}
        ${txt(468, 242, "Google Manages:", 15.5, 900, "#1e3a8a")}
        ${txt(468, 270, "✓ Automatic daily backups", 13, 700, "#1d4ed8")}
        ${txt(468, 294, "✓ Security patches", 13, 700, "#1d4ed8")}
        ${txt(468, 318, "✓ High-availability standby", 13, 700, "#1d4ed8")}
        ${txt(468, 342, "✓ Encryption at rest", 13, 700, "#1d4ed8")}

        ${arrow(22, "M 604 246 L 648 246", "#16a34a")}

        ${card(654, 134, 224, 224, "green", { fill: "#f0fdf4" })}
        ${badge(680, 148, "3", "green")}
        ${txt(766, 198, "YOU Focus On:", 16.5, 900, "#14532d")}
        ${txt(766, 238, "• Table design", 14, 700, INK)}
        ${txt(766, 268, "• Fast SQL queries", 14, 700, INK)}
        ${txt(766, 298, "• Building features!", 14, 800, "#15803d")}

        ${card(116, 392, 688, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Need way more Postgres speed? Upgrade to AlloyDB  ·  Need global? Pick Spanner!", 13.5, 800, "#713f12")}
        `,
        22
      )
    },
    {
      ep: 23,
      id: "cloud-spanner",
      shortTitle: "Cloud Spanner",
      question: "What is Cloud Spanner?",
      time: "1 min",
      tag: "Data",
      accent: "purple",
      oneLiner: "A worldwide SQL database that grows endlessly and stays 99.999% online across continents.",
      analogy: "One magic ledger copied in Tokyo, London & New York — every edit shows up everywhere in sync.",
      useWhen: [
        { ok: true, text: "Global banking / orders" },
        { ok: true, text: "Zero-downtime scale" },
        { ok: false, text: "Tiny local hobby app" }
      ],
      checkQ: "How does Spanner keep databases across continents in exact order without lag confusion?",
      checkA: "TrueTime! Google uses atomic clocks + GPS in its data centers to timestamp every write precisely.",
      deepLink: { view: "compare", label: "Compare vs Aurora / Cosmos DB" },
      svg: paper(
        "purple",
        "What is Cloud Spanner?",
        "Classic SQL tables + Unlimited global scale + 99.999% uptime SLA.",
        `
        ${card(42, 128, 224, 152, "blue", { fill: "#eff6ff" })}
        ${txt(154, 172, "🇺🇸  US Region", 17, 900, "#1e3a8a")}
        ${disk(154, 218, "#2563eb", "#bfdbfe", 0.9)}
        ${txt(154, 264, "Reads & Writes", 12.5, 700, "#1d4ed8")}

        ${card(348, 128, 224, 152, "purple", { fill: "#f5f3ff", sw: 2.8 })}
        ${tape(414, 120, 92, "purple", -1.5)}
        ${txt(460, 172, "🇬🇧  EU Region", 17, 900, "#4c1d95")}
        ${disk(460, 218, "#7c3aed", "#ddd6fe", 0.9)}
        ${txt(460, 264, "Reads & Writes", 12.5, 700, "#6d28d9")}

        ${card(654, 128, 224, 152, "green", { fill: "#f0fdf4" })}
        ${txt(766, 172, "🇮🇳  Asia Region", 17, 900, "#14532d")}
        ${disk(766, 218, "#16a34a", "#bbf7d0", 0.9)}
        ${txt(766, 264, "Reads & Writes", 12.5, 700, "#15803d")}

        ${arrow(23, "M 270 204 L 344 204", "#7c3aed")}
        ${arrow(23, "M 576 204 L 650 204", "#7c3aed")}

        ${card(130, 304, 660, 68, "indigo", { fill: "#eef2ff", sw: 2.6 })}
        ${txt(460, 333, "TrueTime  (Atomic Clocks + GPS)  keeps EVERY copy strictly accurate!", 15.5, 900, "#312e81")}
        ${txt(460, 355, "Only ~5 minutes max downtime per YEAR (99.999% SLA)  ·  Zero manual sharding", 13, 700, "#4338ca")}

        ${card(126, 392, 668, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Rule:  Start with Cloud SQL for simple apps — pick Spanner when going global!", 14, 800, "#713f12")}
        `,
        23
      )
    },
    {
      ep: 24,
      id: "cloud-bigtable",
      shortTitle: "Cloud Bigtable",
      question: "What is Cloud Bigtable?",
      time: "45 sec",
      tag: "Data",
      accent: "coral",
      oneLiner: "A rocket-fast NoSQL database built for petabytes of sensor, ad, or financial stream data.",
      analogy: "Like a giant tally board that handles millions of markers writing at once in under 10 milliseconds.",
      useWhen: [
        { ok: true, text: "IoT & sensor streams" },
        { ok: true, text: "Stock / click feeds" },
        { ok: false, text: "Complex SQL JOINs" }
      ],
      checkQ: "Why does Bigtable NOT suit a typical accounting app with lots of SQL JOINs?",
      checkA: "Bigtable is a wide-column key-value store built for blazing single-row lookups, not multi-table JOINs.",
      deepLink: { view: "compare", label: "Compare vs DynamoDB / Cassandra" },
      svg: paper(
        "coral",
        "What is Cloud Bigtable?",
        "Ultra-fast NoSQL speed when data pours in at millions of writes per second.",
        `
        ${card(42, 134, 212, 224, "amber", { fill: "#fffbeb" })}
        ${txt(148, 174, "Firehose Inputs", 16.5, 900, "#78350f")}
        ${card(64, 198, 168, 40, "slate", { fill: "#ffffff", rx: 8 })}
        ${txt(148, 223, "IoT Sensors", 13.5, 700, INK)}
        ${card(64, 246, 168, 40, "slate", { fill: "#ffffff", rx: 8 })}
        ${txt(148, 271, "Ad Tech / Clicks", 13.5, 700, INK)}
        ${card(64, 294, 168, 40, "slate", { fill: "#ffffff", rx: 8 })}
        ${txt(148, 319, "Market Tickers", 13.5, 700, INK)}

        ${arrow(24, "M 260 246 L 310 246", "#e11d48")}

        ${card(316, 122, 296, 248, "coral", { fill: "#fff1f2", sw: 2.8 })}
        ${tape(418, 114, 92, "coral", -1.5)}
        ${txt(464, 160, "Cloud Bigtable", 19, 900, "#881337")}
        ${txt(464, 186, "1 Giant Key → Value Table", 13.5, 800, "#be123c")}
        <g transform="translate(342,202)">
          <rect x="0" y="0" width="90" height="30" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.6" />
          <rect x="96" y="0" width="148" height="30" rx="4" fill="#ffffff" stroke="#e11d48" stroke-width="1.6" />
          <rect x="0" y="38" width="90" height="30" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.6" />
          <rect x="96" y="38" width="148" height="30" rx="4" fill="#ffffff" stroke="#e11d48" stroke-width="1.6" />
          <rect x="0" y="76" width="90" height="30" rx="4" fill="#fecdd3" stroke="#e11d48" stroke-width="1.6" />
          <rect x="96" y="76" width="148" height="30" rx="4" fill="#ffffff" stroke="#e11d48" stroke-width="1.6" />
          <text x="45" y="20" font-size="11.5" font-weight="800" fill="#881337" text-anchor="middle">Row Key</text>
          <text x="170" y="20" font-size="11.5" font-weight="700" fill="#475569" text-anchor="middle">Timestamped Values</text>
          <text x="45" y="58" font-size="11" font-weight="700" fill="#881337" text-anchor="middle">sensor#01</text>
          <text x="170" y="58" font-size="11" font-weight="600" fill="#475569" text-anchor="middle">72° · 73° · 71°</text>
          <text x="45" y="96" font-size="11" font-weight="700" fill="#881337" text-anchor="middle">sensor#02</text>
          <text x="170" y="96" font-size="11" font-weight="600" fill="#475569" text-anchor="middle">68° · 69° · 68°</text>
        </g>
        ${txt(464, 344, "Petabyte scale  ·  <10 ms latency!", 13.5, 900, "#be123c")}

        ${arrow(24, "M 618 246 L 668 246", "#16a34a")}

        ${card(674, 146, 204, 200, "green", { fill: "#f0fdf4" })}
        ${gauge(776, 206, "#16a34a", "#bbf7d0", 0.95)}
        ${txt(776, 256, "Real-Time Apps", 16, 900, "#14532d")}
        ${txt(776, 282, "Dashboards, fraud", 12.5, 600, INK_SOFT)}
        ${txt(776, 302, "checks, ML features", 12.5, 600, INK_SOFT)}
        ${txt(776, 324, "(HBase compatible)", 11.5, 700, "#15803d")}

        ${card(126, 392, 668, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Pro Tip:  Design smart Row Keys so reads stay spread evenly (no hot spotting)!", 14, 800, "#713f12")}
        `,
        24
      )
    },
    {
      ep: 25,
      id: "firestore",
      shortTitle: "Firestore",
      question: "What is Firestore?",
      time: "45 sec",
      tag: "Data",
      accent: "amber",
      oneLiner: "A serverless document database that syncs live updates straight to mobile and web apps.",
      analogy: "Like shared sticky notes on a board: everyone sees edits instantly, even if offline for a bit.",
      useWhen: [
        { ok: true, text: "Mobile & web apps" },
        { ok: true, text: "Live chat / profiles" },
        { ok: false, text: "Huge BI aggregations" }
      ],
      checkQ: "What happens when a phone loses Wi-Fi while editing a Firestore document?",
      checkA: "It keeps working locally! Firestore saves changes offline and syncs automatically once back online.",
      deepLink: { view: "compare", label: "Compare vs DynamoDB / Cosmos DB" },
      svg: paper(
        "amber",
        "What is Firestore?",
        "Store JSON-like documents in folders — with instant live sync & offline mode!",
        `
        ${card(42, 134, 272, 226, "amber", { fill: "#fffbeb", sw: 2.6 })}
        ${tape(132, 126, 92, "amber", -2)}
        ${folder(178, 178, "#d97706", "#fde68a", 0.9)}
        ${txt(178, 222, "Collection: users", 15, 900, "#78350f")}
        ${card(70, 240, 216, 98, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(178, 268, "Document: alice", 13.5, 900, "#b45309")}
        ${txt(178, 292, "{ name: 'Alice',", 12.5, 600, INK_SOFT)}
        ${txt(178, 312, "  role: 'builder', ok: true }", 12.5, 600, INK_SOFT)}

        ${arrow(25, "M 320 246 L 382 246", "#d97706")}

        ${card(388, 134, 212, 226, "yellow", { fill: "#fef9c3", sw: 2.8 })}
        ${txt(494, 180, "Firestore", 19.5, 900, "#713f12")}
        ${txt(494, 206, "NoSQL · Serverless", 13, 800, "#a16207")}
        ${txt(494, 242, "✓ Scales to zero", 13, 700, "#713f12")}
        ${txt(494, 268, "✓ Real-time listeners", 13, 700, "#713f12")}
        ${txt(494, 294, "✓ Offline caching", 13, 700, "#713f12")}
        ${txt(494, 326, "Zero schema hassle!", 12.5, 800, "#15803d")}

        ${arrow(25, "M 606 196 L 664 166", "#2563eb")}
        ${arrow(25, "M 606 246 L 664 246", "#16a34a")}
        ${arrow(25, "M 606 296 L 664 326", "#7c3aed")}

        ${card(670, 128, 206, 66, "blue", { fill: "#eff6ff" })}
        ${txt(773, 158, "📱  iOS App", 15, 900, "#1e3a8a")}
        ${txt(773, 179, "Live updates", 12, 600, INK_SOFT)}

        ${card(670, 212, 206, 66, "green", { fill: "#f0fdf4" })}
        ${txt(773, 242, "🤖  Android App", 15, 900, "#14532d")}
        ${txt(773, 263, "Works offline!", 12, 600, INK_SOFT)}

        ${card(670, 296, 206, 66, "purple", { fill: "#f5f3ff" })}
        ${txt(773, 326, "💻  Web App", 15, 900, "#4c1d95")}
        ${txt(773, 347, "Instant sync", 12, 600, INK_SOFT)}

        ${card(130, 392, 660, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Pair It:  Use Firebase Auth + Security Rules to lock who reads each document!", 14, 800, "#713f12")}
        `,
        25
      )
    },
    {
      ep: 26,
      id: "cloud-dns",
      shortTitle: "Cloud DNS",
      question: "What is Cloud DNS?",
      time: "45 sec",
      tag: "Network",
      accent: "blue",
      oneLiner: "Google's lightning-fast global phonebook turning domain names into server IP addresses.",
      analogy: "Just like typing 'Mom' in your contacts instead of memorizing a 10-digit phone number.",
      useWhen: [
        { ok: true, text: "Custom web domains" },
        { ok: true, text: "Private VPC names" },
        { ok: true, text: "100% uptime SLA" }
      ],
      checkQ: "Can Cloud DNS keep secret internal names (like db.internal) invisible to outsiders?",
      checkA: "Yes! Private DNS Zones resolve internal names strictly inside your own VPC network.",
      deepLink: { view: "compare", label: "Compare vs Route 53 / Azure DNS" },
      svg: paper(
        "blue",
        "What is Cloud DNS?",
        "Turns friendly names (myapp.com) into computer numbers (34.120.5.9) in ms.",
        `
        ${card(42, 152, 224, 188, "slate", { fill: "#ffffff", stroke: INK })}
        ${laptop(154, 218, 0.95)}
        ${txt(154, 272, "Browser asks:", 14, 700, INK_SOFT)}
        ${txt(154, 298, "“Where is myapp.com?”", 14.5, 900, "#1e3a8a")}

        ${arrow(26, "M 272 246 L 328 246", "#2563eb")}

        ${card(334, 122, 252, 248, "blue", { fill: "#eff6ff", sw: 2.8 })}
        ${tape(414, 114, 92, "blue", -1.5)}
        ${cloud(460, 178, 0.72, "#ffffff", "#2563eb")}
        ${txt(460, 182, "Cloud DNS", 15, 900, "#1e3a8a")}
        ${card(360, 216, 200, 96, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 244, "Global Phonebook", 13.5, 900, INK)}
        ${txt(460, 270, "myapp.com → 34.120.5.9", 12, 700, "#1d4ed8")}
        ${txt(460, 292, "db.internal → 10.0.1.5", 12, 700, "#15803d")}
        ${txt(460, 344, "100% Uptime SLA  ·  DNSSEC", 13, 800, "#1e3a8a")}

        ${arrow(26, "M 592 246 L 648 246", "#16a34a")}

        ${card(654, 152, 224, 188, "green", { fill: "#f0fdf4" })}
        ${txt(766, 206, "Connected!", 18, 900, "#14532d")}
        ${txt(766, 240, "Public Zone: internet", 13, 700, "#15803d")}
        ${txt(766, 266, "Private Zone: VPC only", 13, 700, "#15803d")}
        ${txt(766, 298, "Zero servers to run", 12.5, 600, INK_SOFT)}

        ${card(130, 392, 660, 42, "yellow", { rot: 0.3 })}
        ${txt(460, 418, "Nice Detail:  Cloud DNS serves from Google's edge worldwide with 100% SLA!", 14, 800, "#713f12")}
        `,
        26
      )
    },
    {
      ep: 27,
      id: "data-transfer",
      shortTitle: "Move Data to GCP",
      question: "How to Move Data to Google Cloud?",
      time: "1 min",
      tag: "Decision Tree",
      accent: "green",
      oneLiner: "3 simple ways to upload files depending on where they live and how big they are.",
      analogy: "Like moving house: backpack (CLI), moving van (Transfer Service), or shipping a locked truck (Appliance).",
      useWhen: [
        { ok: true, text: "Small files → gcloud CLI" },
        { ok: true, text: "AWS/Azure → Transfer Svc" },
        { ok: true, text: "100+ TB slow net → Box" }
      ],
      checkQ: "You have 400 TB on slow office Wi-Fi that would take 6 months to upload. What do you use?",
      checkA: "Transfer Appliance! Google ships you a secure rugged hardware box — load it and mail it back!",
      deepLink: { view: "playground", playPillar: "storage", label: "Try Storage Lab" },
      decision: {
        title: "Interactive Picker: How should I move my files?",
        steps: [
          {
            q: "Is your data already sitting in AWS S3, Azure Blob, or public URLs?",
            yes: { result: "Storage Transfer Service", why: "Cloud-to-cloud copy at high speed with schedules and zero manual downloading!" },
            noLabel: "No — it's sitting on my laptop or office servers",
            next: 1
          },
          {
            q: "Would uploading over your internet take WEEKS/MONTHS (100s of TB)?",
            yes: { result: "Transfer Appliance", why: "Order a physical secure rack box, fill it locally, and ship it straight to Google!" },
            noLabel: "No — it's small/medium or I have fast internet",
            result: "gcloud storage cp (or Online STS)",
            why: "Fast, free CLI tool for gigabytes up to a few terabytes right from your terminal."
          }
        ]
      },
      svg: paper(
        "green",
        "How to Move Data to GCP?",
        "Pick the right moving truck based on data size & internet speed.",
        `
        ${card(42, 124, 260, 248, "blue", { fill: "#eff6ff" })}
        ${tape(126, 116, 92, "blue", -2)}
        ${txt(172, 166, "SMALL (< 10 TB)", 14.5, 900, "#1d4ed8")}
        ${txt(172, 200, "gcloud storage cp", 17.5, 900, "#1e3a8a")}
        ${card(68, 224, 208, 92, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(172, 254, "Like: Backpack", 13.5, 800, INK)}
        ${txt(172, 278, "Fast laptop / server upload", 12.5, 600, INK_SOFT)}
        ${txt(172, 300, "Great for scripts & backups", 12, 600, INK_SOFT)}
        ${txt(172, 348, "Online · Quickest start", 12.5, 800, "#1d4ed8")}

        ${card(330, 124, 260, 248, "green", { fill: "#f0fdf4", sw: 2.8 })}
        ${tape(414, 116, 92, "green", 1.5)}
        ${txt(460, 166, "CLOUD / LARGE", 14.5, 900, "#15803d")}
        ${txt(460, 200, "Transfer Service", 17.5, 900, "#14532d")}
        ${card(356, 224, 208, 92, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(460, 254, "Like: Moving Van", 13.5, 800, INK)}
        ${txt(460, 278, "AWS S3, Azure, or on-prem", 12.5, 600, INK_SOFT)}
        ${txt(460, 300, "Scheduled & auto-retried", 12, 600, INK_SOFT)}
        ${txt(460, 348, "★ Best cloud-to-cloud", 12.5, 800, "#15803d")}

        ${card(618, 124, 260, 248, "amber", { fill: "#fffbeb" })}
        ${tape(702, 116, 92, "amber", -1.5)}
        ${txt(748, 166, "HUGE / SLOW NET", 14.5, 900, "#b45309")}
        ${txt(748, 200, "Transfer Appliance", 17.5, 900, "#78350f")}
        ${card(644, 224, 208, 92, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(748, 254, "Like: Armored Truck", 13.5, 800, INK)}
        ${txt(748, 278, "Google ships physical box", 12.5, 600, INK_SOFT)}
        ${txt(748, 300, "Load locally · Mail it back", 12, 600, INK_SOFT)}
        ${txt(748, 348, "100s TB – PB offline", 12.5, 800, "#b45309")}

        ${card(130, 392, 660, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "Bonus:  Uploading data INTO Google Cloud is free — pay only for storage & tools!", 14, 800, "#713f12")}
        `,
        27
      )
    },
    {
      ep: 28,
      id: "secret-manager",
      shortTitle: "Secret Manager",
      question: "What is Secret Manager?",
      time: "45 sec",
      tag: "Security",
      accent: "purple",
      oneLiner: "A locked bank vault for API keys, passwords & certs — never paste them inside your code.",
      analogy: "Instead of taping your house key to the front door, keep it in a safe with a guest log.",
      useWhen: [
        { ok: true, text: "API keys & tokens" },
        { ok: true, text: "DB passwords & certs" },
        { ok: false, text: "Public app settings" }
      ],
      checkQ: "Where should your Cloud Run app grab its Stripe or database password at runtime?",
      checkA: "Secret Manager! Mount it safely as an env variable or file with IAM control + version history.",
      deepLink: { view: "quiz", label: "Take 30-Question Quiz" },
      svg: paper(
        "purple",
        "What is Secret Manager?",
        "Stop pasting passwords in GitHub — lock every key inside a smart vault.",
        `
        ${card(42, 134, 342, 224, "coral", { fill: "#fff1f2", dash: "8 6" })}
        ${txt(213, 174, "✗  BAD  (Sticky Note on Door)", 16, 900, "#881337")}
        ${card(78, 200, 270, 88, "slate", { fill: "#ffffff", rx: 10 })}
        ${txt(213, 232, "API_KEY = \"sk_live_999...\"", 13.5, 800, "#be123c")}
        ${txt(213, 260, "Committed to Git / code!", 12.5, 700, INK_SOFT)}
        ${txt(213, 326, "Bots steal leaked keys in seconds", 13, 800, "#be123c")}

        ${arrow(28, "M 392 246 L 448 246", "#7c3aed")}

        ${card(456, 122, 422, 248, "purple", { fill: "#f5f3ff", sw: 2.8 })}
        ${tape(616, 114, 102, "purple", -1.5)}
        ${keyIcon(516, 174, "#7c3aed", "#ddd6fe", 0.85)}
        ${txt(688, 178, "Secret Manager Vault", 18.5, 900, "#4c1d95")}

        ${card(482, 204, 370, 44, "green", { fill: "#ffffff", rx: 10 })}
        ${txt(506, 232, "1.  Encrypted & IAM-locked (who read it?)", 13.5, 800, "#14532d", "start")}

        ${card(482, 258, 370, 44, "blue", { fill: "#ffffff", rx: 10 })}
        ${txt(506, 286, "2.  Version history + easy key rotation", 13.5, 800, "#1e3a8a", "start")}

        ${card(482, 312, 370, 44, "indigo", { fill: "#ffffff", rx: 10 })}
        ${txt(506, 340, "3.  Cloud Run & GKE fetch automatically", 13.5, 800, "#312e81", "start")}

        ${card(106, 392, 708, 42, "yellow", { rot: -0.3 })}
        ${txt(460, 418, "🎉  You finished all 28 visual sketches! Try Play Labs or the 30-question Quiz next.", 13.5, 800, "#713f12")}
        `,
        28
      )
    }
  ];

  window.GCP_SKETCHNOTE_DECK = {
    title: "GCP Sketchnote Playlist",
    subtitle: "28 visual one-page notes — flip through in 60 seconds each.",
    episodes: EPISODES
  };
})();
