import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(__dirname, "data");
const sketchesSrcDir = path.join(__dirname, "sketches");
const distDir = path.join(rootDir, "dist");

const modulesMeta = [
  {
    id: "readme",
    file: "README.md",
    badge: "Roadmap",
    shortTitle: "5-Pillar Roadmap",
    icon: "map",
    level: "All Levels",
    summary: "Visual study roadmap across Compute Engine, Kubernetes (GKE), Cloud Storage, BigQuery & Vertex AI."
  },
  {
    id: "01-compute",
    file: "01-compute-engine.md",
    badge: "01",
    shortTitle: "Compute Engine & v4",
    icon: "cpu",
    level: "Noob → Expert",
    summary: "Titanium, Live Migration, N4/C4/C4A/C4D/M4/X4/H4D/A4, TPU v4, Hyperdisk, MIGs, IAP & CUDs."
  },
  {
    id: "02-kubernetes",
    file: "02-kubernetes-gke.md",
    badge: "02",
    shortTitle: "Kubernetes (GKE)",
    icon: "box",
    level: "Noob → Expert",
    summary: "Containers vs Pods, Control Plane vs Nodes, Services, Gateway/NEGs, HPA/VPA/NAP, Autopilot vs Standard."
  },
  {
    id: "03-storage",
    file: "03-cloud-storage.md",
    badge: "03",
    shortTitle: "Cloud Storage (GCS)",
    icon: "database",
    level: "Noob → Expert",
    summary: "Object vs File vs Block, Classes & Autoclass, HNS, Anywhere Cache, gcsfuse, UBLA & Signed URLs."
  },
  {
    id: "04-bigquery",
    file: "04-bigquery.md",
    badge: "04",
    shortTitle: "BigQuery",
    icon: "bar-chart",
    level: "Noob → Expert",
    summary: "Dremel/Colossus/Capacitor, Partitioning & Clustering, Editions vs On-Demand, Physical Storage & BigLake."
  },
  {
    id: "05-vertex",
    file: "05-vertex-ai.md",
    badge: "05",
    shortTitle: "Vertex AI",
    icon: "sparkles",
    level: "Noob → Expert",
    summary: "Gemini API, Context Caching, Batch, RAG & Vector Search, Agent Engine, Feature Store & Spot GPU/TPU."
  },
  {
    id: "06-compare",
    file: "06-architecture-and-cost-comparison.md",
    badge: "06",
    shortTitle: "5-Pillar Cost & Cloud",
    icon: "scale",
    level: "Architect",
    summary: "5-Pillar blueprint, GCP vs AWS vs Azure (incl. GKE vs EKS vs AKS), 5 TCO scenarios & hidden traps."
  },
  {
    id: "07-cheatsheet",
    file: "07-master-cheatsheet.md",
    badge: "07",
    shortTitle: "Master Cheatsheet",
    icon: "zap",
    level: "Quick Ref",
    summary: "Decision trees, v4 & GKE matrices, GCS/BigQuery/Vertex cards, CLI commands & Free Tier snapshot."
  },
  {
    id: "08-labs",
    file: "08-hands-on-labs-and-scenarios.md",
    badge: "08",
    shortTitle: "Labs & Case Studies",
    icon: "terminal",
    level: "Hands-On",
    summary: "5 safe low/zero-cost labs (1 per pillar) with cleanup scripts + 5 interactive Architect challenges."
  },
  {
    id: "09-ai-stack",
    file: "09-unified-ai-stack.md",
    badge: "09",
    shortTitle: "Unified AI Stack",
    icon: "layers",
    level: "Noob → Expert",
    summary: "AI Hypercomputer, Model Garden (Gemini, Claude, OpenAI, open weights) & AWS/Azure comparison."
  },
  {
    id: "10-agents",
    file: "10-gemini-enterprise-agents.md",
    badge: "10",
    shortTitle: "Gemini Enterprise & Agents",
    icon: "bot",
    level: "Noob → Expert",
    summary: "Gemini Enterprise, ADK, A2A, MCP, Agent Gateway, Workspace Studio & AWT use cases."
  },
  {
    id: "11-pricing",
    file: "11-pricing-capacity-commercials.md",
    badge: "11",
    shortTitle: "Pricing & Cost Estimation",
    icon: "calculator",
    level: "FinOps",
    summary: "Pricing Calculator, Cost Estimator Agent, CUDs vs Reservations, egress & FinOps checklist."
  }
];

fs.mkdirSync(outDir, { recursive: true });

const compiled = modulesMeta.map((m) => {
  const fullPath = path.join(rootDir, m.file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing curriculum file: ${fullPath}`);
  }
  const raw = fs.readFileSync(fullPath, "utf8");

  // Verify every embedded sketch path exists
  for (const match of raw.matchAll(/!\[[^\]]*\]\(\.\/app\/sketches\/([^)]+)\)/g)) {
    const sketchPath = path.join(sketchesSrcDir, match[1]);
    if (!fs.existsSync(sketchPath)) {
      throw new Error(`Missing sketch ${sketchPath} referenced in ${m.file}`);
    }
  }

  const titleMatch = raw.match(/^#\s+(.+)$/m);
  const headings = [...raw.matchAll(/^##\s+(.+)$/gm)].map((h) => h[1].trim());
  const words = raw.split(/\s+/).filter(Boolean).length;
  return {
    ...m,
    title: titleMatch ? titleMatch[1].trim() : m.shortTitle,
    headings,
    readMinutes: Math.max(1, Math.round(words / 220)),
    markdown: raw
  };
});

const jsOutput = `// Auto-generated from curriculum Markdown files by build-data.mjs
window.GCP_CURRICULUM = ${JSON.stringify(compiled, null, 2)};
`;

fs.writeFileSync(path.join(outDir, "curriculum.js"), jsOutput, "utf8");

// Assemble clean static deployment bundle in dist/
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, "data"), { recursive: true });
fs.mkdirSync(path.join(distDir, "sketches"), { recursive: true });

const publicAssets = [
  "index.html",
  "styles.css",
  "icons.js",
  "app.js",
  "playgrounds.js",
  path.join("data", "curriculum.js"),
  path.join("data", "interactive-data.js"),
  path.join("data", "sketches.js"),
  path.join("data", "product-encyclopedia.js"),
  path.join("data", "resources-data.js"),
  path.join("data", "simple-guide.js"),
  path.join("data", "cloud-compare.js"),
  path.join("data", "models-data.js"),
  path.join("data", "sketchnote-deck.js")
];

const sketchMap = {};
let sketchCount = 0;
if (fs.existsSync(sketchesSrcDir)) {
  for (const file of fs.readdirSync(sketchesSrcDir).sort()) {
    if (file.endsWith(".svg")) {
      const svgRaw = fs.readFileSync(path.join(sketchesSrcDir, file), "utf8");
      sketchMap[file] = svgRaw;
      fs.copyFileSync(path.join(sketchesSrcDir, file), path.join(distDir, "sketches", file));
      sketchCount++;
    }
  }
}

const sketchesJs = `// Auto-generated inline SVG bundle from app/sketches/*.svg by build-data.mjs
window.GCP_SKETCH_SVGS = ${JSON.stringify(sketchMap)};
`;
fs.writeFileSync(path.join(outDir, "sketches.js"), sketchesJs, "utf8");

for (const relAsset of publicAssets) {
  const src = path.join(__dirname, relAsset);
  const dest = path.join(distDir, relAsset);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing public asset: ${src}`);
  }
  if (relAsset.endsWith(".js")) {
    const code = fs.readFileSync(src, "utf8");
    new vm.Script(code, { filename: relAsset });
  }
  fs.copyFileSync(src, dest);
}

console.log(
  `Built curriculum.js with ${compiled.length} modules and assembled ${publicAssets.length} assets + ${sketchCount} SVG sketches into dist/.`
);
