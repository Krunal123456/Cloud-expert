import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function loadWindowScript(relPath) {
  const code = fs.readFileSync(path.join(rootDir, relPath), "utf8");
  const win = {};
  new Function("window", code)(win);
  return win;
}

function extractAppParser(curriculum) {
  const appCode = fs.readFileSync(path.join(rootDir, "app/app.js"), "utf8");
  const startEscape = appCode.indexOf("function escapeHtml(");
  const endSlug = appCode.indexOf("async function copyToClipboard(");
  const startFmt = appCode.indexOf("// Lightweight GFM Markdown Renderer");
  const endMd = appCode.indexOf("function scrollToAnchor(");
  assert.ok(startEscape !== -1 && endSlug !== -1 && startFmt !== -1 && endMd !== -1, "Parser boundaries found");
  const src =
    appCode.slice(startEscape, endSlug) +
    "\n" +
    appCode.slice(startFmt, endMd) +
    "\nreturn { escapeHtml, slugifyHeading, formatInline, getAvailableLevels, filterMarkdownByLevel, renderMarkdown };";
  return new Function("curriculum", src)(curriculum);
}

test("curriculum builds 9 5-pillar modules with valid rendered HTML and zero broken anchors", () => {
  const { GCP_CURRICULUM: curriculum } = loadWindowScript("dist/data/curriculum.js");
  assert.equal(curriculum.length, 9);

  const parser = extractAppParser(curriculum);
  let totalSketchesEmbedded = 0;

  for (const mod of curriculum) {
    const html = parser.renderMarkdown(mod.markdown);
    assert.equal(html.match(/@@CODE_\d+@@/g), null, `${mod.id} has unreplaced code token`);
    assert.equal(html.match(/\\\$/g), null, `${mod.id} has stray escaped dollar`);
    assert.equal(html.match(/file:\/\/\//g), null, `${mod.id} has local file:// URL`);

    const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    const brokenAnchors = [...html.matchAll(/data-anchor="([^"]+)"/g)]
      .map((m) => m[1])
      .filter((a) => a && !ids.has(a));
    assert.deepEqual(brokenAnchors, [], `${mod.id} has broken anchors`);

    const sketchMatches = [...html.matchAll(/class="sketch-card"[^>]*data-sketch-file="([^"]+)"/g)];
    for (const m of sketchMatches) {
      totalSketchesEmbedded++;
      const sketchFile = path.join(rootDir, "dist/sketches", m[1]);
      assert.ok(fs.existsSync(sketchFile), `Missing built sketch ${m[1]}`);
    }
  }

  assert.ok(totalSketchesEmbedded >= 22, `Expected >=22 embedded sketches, got ${totalSketchesEmbedded}`);
});

test("interactive dataset includes 10 machines, 22 sketches, and 30 quiz questions across 5 pillars", () => {
  const { GCP_INTERACTIVE_DATA: data } = loadWindowScript("dist/data/interactive-data.js");
  assert.equal(data.machines.length, 10);
  assert.equal(data.sketches.length, 22);
  assert.equal(data.quiz.length, 30);

  for (const sk of data.sketches) {
    assert.ok(fs.existsSync(path.join(rootDir, "dist/sketches", sk.file)), `Sketch missing in dist: ${sk.file}`);
    assert.ok(fs.existsSync(path.join(rootDir, "app/sketches", sk.file)), `Sketch missing in app: ${sk.file}`);
  }

  const expectedPillars = new Set([
    "01 — Compute Engine",
    "02 — Kubernetes (GKE)",
    "03 — Cloud Storage",
    "04 — BigQuery",
    "05 — Vertex AI"
  ]);
  const counts = {};
  for (const q of data.quiz) {
    counts[q.module] = (counts[q.module] || 0) + 1;
    assert.ok(q.answer >= 0 && q.answer < q.options.length, `Invalid answer index on question: ${q.q}`);
  }
  for (const p of expectedPillars) {
    assert.equal(counts[p], 6, `Expected 6 questions for ${p}, got ${counts[p]}`);
  }
});

test("Module 08 interactive case studies render as collapsible <details> elements", () => {
  const { GCP_CURRICULUM: curriculum } = loadWindowScript("dist/data/curriculum.js");
  const parser = extractAppParser(curriculum);
  const labsMod = curriculum.find((m) => m.id === "08-labs");
  assert.ok(labsMod);
  const html = parser.renderMarkdown(labsMod.markdown);
  const detailsCount = (html.match(/<details class="case-reveal">/g) || []).length;
  assert.equal(detailsCount, 5);
});

test("dist/ contains clean static output and inline SVG bundle with no backend scripts exposed", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/index.html")));
  assert.ok(!fs.existsSync(path.join(rootDir, "dist/server.mjs")));
  assert.ok(!fs.existsSync(path.join(rootDir, "dist/build-data.mjs")));
  assert.ok(!fs.existsSync(path.join(rootDir, "dist/package.json")));

  const { GCP_SKETCH_SVGS: svgs } = loadWindowScript("dist/data/sketches.js");
  const { GCP_INTERACTIVE_DATA: data } = loadWindowScript("dist/data/interactive-data.js");
  assert.equal(Object.keys(svgs).length, 22);
  for (const sk of data.sketches) {
    assert.ok(svgs[sk.file] && svgs[sk.file].startsWith("<svg"), `Inline SVG bundle missing ${sk.file}`);
  }
});
