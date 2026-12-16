import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(__dirname, "data");
const distDir = path.join(rootDir, "dist");

const modulesMeta = [
  {
    id: "readme",
    file: "README.md",
    badge: "Roadmap",
    shortTitle: "Curriculum Roadmap",
    icon: "map",
    level: "All Levels",
    summary: "Study tracks, structure, and quick-start navigation across all GCP mastery modules."
  },
  {
    id: "01-foundations",
    file: "01-foundations-and-serverless.md",
    badge: "01",
    shortTitle: "Foundations & Serverless",
    icon: "layers",
    level: "Noob → Architect",
    summary: "What the Cloud & Serverless really mean, IaaS/PaaS/SaaS, Regions/Zones, IAM, Global VPC, and Billing."
  },
  {
    id: "02-compute",
    file: "02-compute-engine-and-v4-machines.md",
    badge: "02",
    shortTitle: "Compute Engine & v4",
    icon: "cpu",
    level: "Noob → Expert",
    summary: "VMs, Titanium, Live Migration, N4/C4/C4A/C4D/M4/X4/H4D/A4, Hyperdisk, Spot, CUDs & TPU v4."
  },
  {
    id: "03-storage",
    file: "03-cloud-storage-deep-dive.md",
    badge: "03",
    shortTitle: "Cloud Storage (GCS)",
    icon: "database",
    level: "Noob → Expert",
    summary: "Object vs File vs Block, Standard/Nearline/Coldline/Archive/Autoclass, Anywhere Cache, UBLA & Soft Delete."
  },
  {
    id: "04-bigquery",
    file: "04-bigquery-deep-dive.md",
    badge: "04",
    shortTitle: "BigQuery",
    icon: "bar-chart",
    level: "Noob → Expert",
    summary: "Dremel/Colossus/Capacitor, Partitioning & Clustering, Editions vs On-Demand, BigLake, BI Engine & BQML."
  },
  {
    id: "05-vertex",
    file: "05-vertex-ai-deep-dive.md",
    badge: "05",
    shortTitle: "Vertex AI",
    icon: "sparkles",
    level: "Noob → Expert",
    summary: "Model Garden, Gemini, Context Caching, Grounding, Agent Engine, Vector Search, Custom Training & Endpoints."
  },
  {
    id: "06-compare",
    file: "06-cloud-and-cost-comparison.md",
    badge: "06",
    shortTitle: "Cloud & Cost Comparison",
    icon: "scale",
    level: "Architect",
    summary: "GCP vs AWS vs Azure Rosetta Stone, feature deep-dives, 4 worked TCO cost scenarios & hidden traps."
  },
  {
    id: "07-cheatsheet",
    file: "07-master-cheatsheet.md",
    badge: "07",
    shortTitle: "Master Cheatsheet",
    icon: "zap",
    level: "Quick Ref",
    summary: "Decision trees, v4 machine table, GCS/BigQuery/Vertex quick cards, CLI commands & Free Tier limits."
  },
  {
    id: "08-labs",
    file: "08-hands-on-labs-and-scenarios.md",
    badge: "08",
    shortTitle: "Labs & Case Studies",
    icon: "terminal",
    level: "Hands-On",
    summary: "4 low/zero-cost CLI & Python labs with cleanup scripts + 5 Staff Cloud Architect design scenarios."
  }
];

fs.mkdirSync(outDir, { recursive: true });

const compiled = modulesMeta.map((m) => {
  const fullPath = path.join(rootDir, m.file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing curriculum file: ${fullPath}`);
  }
  const raw = fs.readFileSync(fullPath, "utf8");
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

// Write into app/data for local offline/dev usage
fs.writeFileSync(path.join(outDir, "curriculum.js"), jsOutput, "utf8");

// Assemble clean static deployment bundle in dist/ (excludes server.mjs, build-data.mjs, package.json)
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, "data"), { recursive: true });

const publicAssets = [
  "index.html",
  "styles.css",
  "app.js",
  path.join("data", "curriculum.js"),
  path.join("data", "interactive-data.js")
];

for (const relAsset of publicAssets) {
  const src = path.join(__dirname, relAsset);
  const dest = path.join(distDir, relAsset);
  if (!fs.existsSync(src)) {
    throw new Error(`Missing public asset: ${src}`);
  }
  fs.copyFileSync(src, dest);
}

console.log(`Built curriculum.js with ${compiled.length} modules and assembled ${publicAssets.length} static assets into dist/.`);
