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
    }
  ];

  window.GCP_SKETCHNOTE_DECK = {
    title: "GCP Sketchnote Playlist",
    subtitle: "12 visual one-page notes — flip through in 60 seconds each.",
    episodes: EPISODES
  };
})();
