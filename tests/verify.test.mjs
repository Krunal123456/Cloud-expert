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

test("curriculum builds 12 modules with valid rendered HTML and zero broken anchors", () => {
  const { GCP_CURRICULUM: curriculum } = loadWindowScript("dist/data/curriculum.js");
  assert.equal(curriculum.length, 12);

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

test("dist/product-encyclopedia.js and dist/playgrounds.js cover all 5 GCP pillars and 15 Break & Fix challenges", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/product-encyclopedia.js")));
  assert.ok(fs.existsSync(path.join(rootDir, "dist/playgrounds.js")));

  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/product-encyclopedia.js"), "dist/index.html missing product-encyclopedia.js");
  assert.ok(indexHtml.includes("./playgrounds.js"), "dist/index.html missing playgrounds.js");

  const { GCP_PRODUCT_ENCYCLOPEDIA: enc } = loadWindowScript("dist/data/product-encyclopedia.js");
  assert.ok(enc && Array.isArray(enc.products) && Array.isArray(enc.challenges));

  const expectedPillars = ["compute", "kubernetes", "storage", "bigquery", "vertex"];
  assert.deepEqual(
    enc.products.map((p) => p.id),
    expectedPillars,
    "Products must cover all 5 pillars in order"
  );

  const seenCardIds = new Set();
  for (const prod of enc.products) {
    assert.ok(Array.isArray(prod.cards) && prod.cards.length >= 7, `${prod.id} must have >=7 cards, got ${prod.cards?.length}`);
    for (const card of prod.cards) {
      assert.ok(card.id && !seenCardIds.has(card.id), `Duplicate or missing card id: ${card.id}`);
      seenCardIds.add(card.id);
      assert.ok(["Noob", "Intermediate", "Expert"].includes(card.level), `Invalid card level on ${card.id}`);
      assert.ok(card.title && card.analogy && Array.isArray(card.details) && card.details.length > 0, `Incomplete card ${card.id}`);
      assert.ok(card.flagsOrSyntax && card.pricingImpact && card.trap, `Missing metadata/trap on ${card.id}`);
    }
  }

  assert.equal(enc.challenges.length, 15, "Expected 15 Break & Fix challenges");
  const challengeCounts = {};
  for (const ch of enc.challenges) {
    assert.ok(expectedPillars.includes(ch.playgroundId), `Unknown playgroundId on challenge ${ch.id}`);
    challengeCounts[ch.playgroundId] = (challengeCounts[ch.playgroundId] || 0) + 1;
    assert.ok(Array.isArray(ch.options) && ch.options.length >= 3, `Challenge ${ch.id} needs >=3 options`);
    assert.ok(ch.answer >= 0 && ch.answer < ch.options.length, `Invalid answer index on challenge ${ch.id}`);
    assert.ok(ch.symptom && ch.question && ch.explain, `Incomplete challenge ${ch.id}`);
  }
  for (const pid of expectedPillars) {
    assert.equal(challengeCounts[pid], 3, `Expected 3 challenges for ${pid}, got ${challengeCounts[pid]}`);
  }

  const { GCP_PLAYGROUNDS: pg } = loadWindowScript("dist/playgrounds.js");
  assert.ok(pg && typeof pg.render === "function", "GCP_PLAYGROUNDS.render must be a function");
});

test("dist/data/resources-data.js and Modules 09-11 contain 17 public-safe entries and zero internal/corp URLs", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/resources-data.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/resources-data.js"), "dist/index.html missing resources-data.js");

  const { GCP_RESOURCES: res } = loadWindowScript("dist/data/resources-data.js");
  const { GCP_CURRICULUM: curriculum } = loadWindowScript("dist/data/curriculum.js");
  const modIds = new Set(curriculum.map((m) => m.id));

  assert.deepEqual(
    res.tracks.map((t) => t.id),
    ["ai-stack", "agents-awt", "pricing-finops"]
  );
  assert.equal(res.items.length, 17, "Expected 17 public-safe resource cards");

  const allowedHosts = new Set(["cloud.google.com", "docs.cloud.google.com", "workspace.google.com"]);
  const seenIds = new Set();
  for (const item of res.items) {
    assert.ok(item.id && !seenIds.has(item.id), `Duplicate or missing resource id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(modIds.has(item.moduleId), `Resource ${item.id} points to unknown moduleId ${item.moduleId}`);
    const parsedUrl = new URL(item.docUrl);
    assert.equal(parsedUrl.protocol, "https:", `Non-HTTPS URL on ${item.id}`);
    assert.ok(allowedHosts.has(parsedUrl.hostname), `Unexpected host ${parsedUrl.hostname} on ${item.id}`);
  }

  // Guardrail: ensure zero internal/corp/Drive URLs leak into public files
  const forbidden = /goto\.google\.com|cloudhub\.app\.lumapps\.com|sites\.google\.com\/corp|docs\.google\.com\/(presentation|document)|drive\.google\.com/i;
  const filesToScan = [
    "dist/data/resources-data.js",
    "09-unified-ai-stack.md",
    "10-gemini-enterprise-agents.md",
    "11-pricing-capacity-commercials.md",
    "README.md"
  ];
  for (const rel of filesToScan) {
    const raw = fs.readFileSync(path.join(rootDir, rel), "utf8");
    assert.equal(forbidden.test(raw), false, `Forbidden internal/corp URL found in ${rel}`);
  }
});

test("dist/icons.js exports valid inline SVGs for every icon referenced in app.js and index.html", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/icons.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./icons.js"), "dist/index.html missing ./icons.js");

  const { GCP_ICONS: icons } = loadWindowScript("dist/icons.js");
  assert.ok(icons && typeof icons.svg === "function" && typeof icons.has === "function");
  assert.ok(icons.names.length >= 20, `Expected >=20 icons, got ${icons.names.length}`);

  for (const name of icons.names) {
    const rendered = icons.svg(name, 16);
    assert.ok(rendered.startsWith("<svg") && rendered.includes("</svg>"), `Invalid SVG output for icon ${name}`);
  }

  const appCode = fs.readFileSync(path.join(rootDir, "app/app.js"), "utf8");
  const usedIcons = new Set();
  for (const m of appCode.matchAll(/\bicon\(\s*"([^"]+)"/g)) {
    usedIcons.add(m[1]);
  }
  for (const m of appCode.matchAll(/iconName:\s*"([^"]+)"/g)) {
    usedIcons.add(m[1]);
  }
  for (const m of indexHtml.matchAll(/data-icon="([^"]+)"/g)) {
    usedIcons.add(m[1]);
  }
  const missing = [...usedIcons].filter((name) => !icons.has(name));
  assert.deepEqual(missing, [], `Missing icon definitions in app/icons.js: ${missing.join(", ")}`);
});

test("dist/data/simple-guide.js covers all 5 pillars, 3 extra topics, 5 picker goals, and 5 lab intros", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/simple-guide.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/simple-guide.js"), "dist/index.html missing ./data/simple-guide.js");

  const { GCP_SIMPLE_GUIDE: sg } = loadWindowScript("dist/data/simple-guide.js");
  assert.ok(sg && Array.isArray(sg.pillars) && Array.isArray(sg.extras) && Array.isArray(sg.picker));
  const expectedPillars = ["compute", "kubernetes", "storage", "bigquery", "vertex"];
  assert.deepEqual(
    sg.pillars.map((p) => p.id),
    expectedPillars
  );
  for (const p of sg.pillars) {
    assert.ok(p.oneLiner && p.analogy && p.watchOut && p.steps.length === 3 && p.words.length >= 3, `Incomplete simple pillar ${p.id}`);
    assert.ok(sg.labIntros[p.id]?.summary && sg.labIntros[p.id]?.terms?.length >= 3, `Incomplete lab intro ${p.id}`);
  }
  assert.deepEqual(
    sg.extras.map((e) => e.id),
    ["09-ai-stack", "10-agents", "11-pricing"]
  );
  assert.equal(sg.picker.length, 5);
});

test("dist/data/cloud-compare.js covers 6 categories and 30 apples-to-apples GCP vs AWS vs Azure rows", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/cloud-compare.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/cloud-compare.js"), "dist/index.html missing ./data/cloud-compare.js");

  const { GCP_CLOUD_COMPARE: cmp } = loadWindowScript("dist/data/cloud-compare.js");
  assert.ok(cmp && Array.isArray(cmp.categories) && Array.isArray(cmp.rows) && Array.isArray(cmp.whenToPick));
  assert.equal(cmp.categories.length, 6);
  assert.equal(cmp.rows.length, 30);
  const catIds = new Set(cmp.categories.map((c) => c.id));
  for (const r of cmp.rows) {
    assert.ok(catIds.has(r.cat), `Unknown category ${r.cat}`);
    assert.ok(r.job && r.gcp?.name && r.aws?.name && r.azure?.name && r.simpleDiff && r.fullDiff, `Incomplete compare row: ${r.job}`);
  }
  assert.equal(cmp.whenToPick.length, 3);
});

test("dist/data/models-data.js covers 4 categories and 48 Google Cloud models with valid pricing", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/models-data.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/models-data.js"), "dist/index.html missing ./data/models-data.js");

  const { GCP_MODELS_DATA: md } = loadWindowScript("dist/data/models-data.js");
  assert.ok(md && Array.isArray(md.categories) && Array.isArray(md.models) && Array.isArray(md.quickPicks));
  assert.equal(md.categories.length, 4);
  assert.equal(md.models.length, 48);
  assert.equal(new URL(md.sourceUrl).hostname, "cloud.google.com");
  assert.equal(new URL(md.partnerSourceUrl).hostname, "cloud.google.com");

  const catIds = new Set(md.categories.map((c) => c.id));
  const seen = new Set();
  for (const m of md.models) {
    assert.ok(m.id && !seen.has(m.id), `Duplicate or missing model id: ${m.id}`);
    seen.add(m.id);
    assert.ok(catIds.has(m.cat), `Unknown model category ${m.cat}`);
    assert.ok(m.name && m.provider && m.bestFor, `Incomplete model ${m.id}`);
    const hasTokenRates = typeof m.inputPerM === "number" && typeof m.outputPerM === "number";
    assert.ok(hasTokenRates || Boolean(m.unitPrice), `Model ${m.id} missing pricing`);
  }
});

test("dist/data/sketchnote-deck.js covers 20 unique visual SVG sketchnotes with decision trees", () => {
  assert.ok(fs.existsSync(path.join(rootDir, "dist/data/sketchnote-deck.js")));
  const indexHtml = fs.readFileSync(path.join(rootDir, "dist/index.html"), "utf8");
  assert.ok(indexHtml.includes("./data/sketchnote-deck.js"), "dist/index.html missing ./data/sketchnote-deck.js");

  const { GCP_SKETCHNOTE_DECK: deck } = loadWindowScript("dist/data/sketchnote-deck.js");
  assert.ok(deck && Array.isArray(deck.episodes));
  assert.equal(deck.episodes.length, 20);

  const seen = new Set();
  let decisionCount = 0;
  for (const ep of deck.episodes) {
    assert.ok(ep.id && !seen.has(ep.id), `Duplicate or missing episode id: ${ep.id}`);
    seen.add(ep.id);
    assert.ok(ep.question && ep.shortTitle && ep.oneLiner && ep.analogy && ep.checkQ && ep.checkA, `Incomplete episode ${ep.id}`);
    assert.ok(ep.svg && ep.svg.startsWith("<svg") && ep.svg.endsWith("</svg>"), `Invalid SVG in ${ep.id}`);
    const svgNoXmlns = ep.svg.replaceAll('xmlns="http://www.w3.org/2000/svg"', "");
    assert.ok(!svgNoXmlns.includes("http://") && !svgNoXmlns.includes("https://"), `Unexpected external URL in SVG ${ep.id}`);
    assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;|#)/.test(ep.svg), `Unescaped ampersand in SVG ${ep.id}`);
    if (ep.decision) {
      assert.ok(Array.isArray(ep.decision.steps) && ep.decision.steps.length >= 2, `Incomplete decision tree in ${ep.id}`);
      decisionCount++;
    }
  }
  assert.ok(decisionCount >= 5, `Expected >= 5 interactive decision trees, got ${decisionCount}`);
});
