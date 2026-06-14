// Build the Work 2 assessment deck -> "Course Work Paper 2 - Presentation.pptx"
// Reproduce:  cd /tmp && mkdir -p klg_deck && cd klg_deck && npm i pptxgenjs
//             then run with Node 18+ :  node /path/to/paper-work/make_presentation.js
// Figures are read by absolute path from docs/ (regenerate charts via docs/work2-figures/make_figures.py).

const pptxgen = require("pptxgenjs");

const REPO = "/Users/navid-shad/Projects/Uni/linguistic-knowledge-tree";
const FIG = {
  journey:    REPO + "/docs/phase6/journey.png",
  roc:        REPO + "/docs/work2-figures/fig8_roc_rq1.png",
  kgt:        REPO + "/docs/work2-figures/fig9_kgt_cost_rq5.png",
  ielts:      REPO + "/docs/work2-figures/fig10_ielts_scatter.png",
  matrix:     REPO + "/docs/work2-figures/fig_viewer_matrix.png",
  concentric: REPO + "/docs/work2-figures/fig_viewer_concentric.png",
  force:      REPO + "/docs/work2-figures/fig_viewer_force.png",
  // node-only (canvas-clipped, auto-trimmed) variants — for the slides
  matrixNodes:     REPO + "/docs/work2-figures/fig_viewer_matrix_nodes.png",
  concentricNodes: REPO + "/docs/work2-figures/fig_viewer_concentric_nodes.png",
  forceNodes:      REPO + "/docs/work2-figures/fig_viewer_force_nodes.png",
};

// ---- Palette (knowledge-graph node colors) ----
const INK    = "0F1A2E";  // deep navy (dark slides + dark text)
const INK2   = "1B2742";  // card on dark
const PAPER  = "FFFFFF";
const SOFT   = "F4F6FA";  // light card bg
const HAIR   = "DDE3EC";  // hairline / border
const MUTED  = "5C6678";  // muted text
const ACCENT = "12A47A";  // brand teal-green (known / growth)
const BLUE   = "2D5BD0";  // graph / structure
const GREEN  = "1FA971";  // known
const RED    = "D24B4B";  // interior gap
const AMBER  = "E0922F";  // frontier
const GREY   = "9AA3B2";  // further

const HEAD = "Georgia";
const BODY = "Calibri";
const MONO = "Consolas";

const ML = 0.7;            // left margin
const W = 13.333, H = 7.5;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Navid Shad Gorabsari";
pres.title = "Modeling and Visualization of a Learner's Linguistic Knowledge Graph — Research Work 2";

const shadow = () => ({ type: "outer", color: "0F1A2E", blur: 7, offset: 3, angle: 90, opacity: 0.10 });

function kicker(s, label, dot, dark) {
  s.addShape(pres.shapes.OVAL, { x: ML, y: 0.66, w: 0.17, h: 0.17, fill: { color: dot }, line: { type: "none" } });
  s.addText(label.toUpperCase(), {
    x: ML + 0.3, y: 0.56, w: 11.5, h: 0.34, fontFace: BODY, fontSize: 12.5, bold: true,
    color: dark ? "9DB0CF" : MUTED, charSpacing: 2, margin: 0, valign: "middle",
  });
}
function title(s, t, opts = {}) {
  s.addText(t, {
    x: ML, y: 0.98, w: opts.w || 12, h: opts.h || 0.95, fontFace: HEAD, fontSize: opts.size || 31,
    bold: true, color: opts.color || INK, margin: 0, valign: "top", lineSpacingMultiple: 1.0,
  });
}
function card(s, x, y, w, h, fill, opts = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: fill },
    line: opts.line || { color: HAIR, width: 1 }, shadow: opts.shadow ? shadow() : undefined,
  });
}
function chip(s, x, y, color, label, sub, w) {
  s.addShape(pres.shapes.OVAL, { x, y: y + 0.045, w: 0.18, h: 0.18, fill: { color }, line: { type: "none" } });
  s.addText([
    { text: label, options: { bold: true, color: INK, fontSize: 12.5 } },
    sub ? { text: "  " + sub, options: { color: MUTED, fontSize: 11 } } : { text: "" },
  ], { x: x + 0.28, y: y - 0.07, w: (w || 3) - 0.28, h: 0.4, fontFace: BODY, margin: 0, valign: "middle" });
}

// ============================================================ SLIDE 1 — TITLE
(() => {
  const s = pres.addSlide();
  s.background = { color: INK };

  // decorative node-graph motif (top-right)
  const N = {
    a: [10.0, 1.6, GREEN], b: [11.5, 1.45, BLUE], c: [12.5, 2.5, AMBER],
    d: [10.6, 2.9, GREEN], e: [12.0, 3.35, RED], f: [10.1, 4.1, GREY], g: [12.6, 4.15, GREEN],
  };
  const edges = [["a","b"],["a","d"],["b","c"],["b","e"],["d","e"],["d","f"],["e","g"],["c","e"]];
  edges.forEach(([p, q]) => {
    const [x1, y1] = N[p], [x2, y2] = N[q];
    const x = Math.min(x1, x2), y = Math.min(y1, y2), wd = Math.abs(x2 - x1), ht = Math.abs(y2 - y1);
    s.addShape(pres.shapes.LINE, { x: x + 0.09, y: y + 0.09, w: wd, h: ht, line: { color: "2C3A5C", width: 1.25 }, flipV: ((x2 - x1) * (y2 - y1) < 0) });
  });
  Object.values(N).forEach(([x, y, c]) => s.addShape(pres.shapes.OVAL, { x, y, w: 0.2, h: 0.2, fill: { color: c }, line: { color: INK, width: 1.5 } }));

  s.addShape(pres.shapes.OVAL, { x: ML, y: 1.95, w: 0.17, h: 0.17, fill: { color: ACCENT }, line: { type: "none" } });
  s.addText("VILNIUS TECH  ·  MSc ARTIFICIAL INTELLIGENCE  ·  RESEARCH WORK 2", {
    x: ML + 0.3, y: 1.85, w: 11, h: 0.36, fontFace: BODY, fontSize: 13, bold: true, color: "9DB0CF", charSpacing: 2, margin: 0, valign: "middle",
  });
  s.addText("Modeling and Visualization of a\nLearner's Linguistic Knowledge Graph", {
    x: ML, y: 2.5, w: 11.6, h: 2.0, fontFace: HEAD, fontSize: 42, bold: true, color: PAPER, margin: 0, lineSpacingMultiple: 1.04,
  });
  s.addText("A static CEFR grammar map (A1–C2) that lights up, per learner — built, and tested on real data.", {
    x: ML, y: 4.55, w: 11.4, h: 0.5, fontFace: BODY, fontSize: 16, italic: true, color: "C8D4E8", margin: 0,
  });

  s.addShape(pres.shapes.LINE, { x: ML, y: 5.65, w: 7.5, h: 0, line: { color: "2C3A5C", width: 1 } });
  s.addText([
    { text: "Navid Shad Gorabsari", options: { bold: true, color: PAPER, fontSize: 15, breakLine: true } },
    { text: "Supervisor: Prof. Simona Ramanauskaitė", options: { color: "9DB0CF", fontSize: 13, breakLine: true } },
    { text: "Vilnius, June 2026", options: { color: "9DB0CF", fontSize: 13 } },
  ], { x: ML, y: 5.85, w: 9, h: 1.2, fontFace: BODY, margin: 0, lineSpacingMultiple: 1.25 });

  s.addNotes("[~15s] Good morning. I'm Navid. My Research Work 2 builds and tests a system that models a learner's English grammar as a knowledge graph — and makes it visible. Work 1 was the theory; Work 2 is the implementation, with measured results on real data.");
})();

// ============================================================ SLIDE 2 — PROBLEM / RELEVANCE
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "The problem · why it matters", RED);
  title(s, "A score tells you how much. Not how it connects.");

  s.addText([
    { text: "Most language-learning systems track a single score, or one mistake at a time.", options: { breakLine: true, color: INK, fontSize: 16 } },
    { text: "They can't show how a learner's grammar skills ", options: { color: INK, fontSize: 16 } },
    { text: "connect, build on each other, grow, and fade", options: { color: INK, fontSize: 16, bold: true } },
    { text: " over time.", options: { color: INK, fontSize: 16, breakLine: true } },
  ], { x: ML, y: 2.15, w: 6.2, h: 1.7, fontFace: BODY, margin: 0, lineSpacingMultiple: 1.25, valign: "top" });

  s.addText([
    { text: "This thesis models grammar as a graph — and makes it visible.", options: { color: ACCENT, fontSize: 17, bold: true } },
  ], { x: ML, y: 3.75, w: 6.2, h: 0.7, fontFace: BODY, margin: 0, valign: "top" });

  // relevance strip
  card(s, ML, 5.55, 6.1, 1.2, SOFT, { line: { color: HAIR, width: 1 } });
  s.addShape(pres.shapes.RECTANGLE, { x: ML, y: 5.55, w: 0.09, h: 1.2, fill: { color: ACCENT }, line: { type: "none" } });
  s.addText([
    { text: "RELEVANCE   ", options: { bold: true, color: ACCENT, fontSize: 11, charSpacing: 1.5 } },
    { text: "An interpretable, per-learner picture of grammar mastery — the missing layer for AI in language education.", options: { color: INK, fontSize: 13.5 } },
  ], { x: ML + 0.32, y: 5.55, w: 5.6, h: 1.2, fontFace: BODY, margin: 0, valign: "middle", lineSpacingMultiple: 1.15 });

  // contrast cards on the right
  const rx = 7.4, rw = 5.2;
  card(s, rx, 2.15, rw, 1.95, PAPER, { shadow: true });
  s.addShape(pres.shapes.RECTANGLE, { x: rx, y: 2.15, w: rw, h: 0.5, fill: { color: "F0F2F7" }, line: { type: "none" } });
  s.addText("A SCORE", { x: rx + 0.3, y: 2.15, w: rw - 0.6, h: 0.5, fontFace: BODY, fontSize: 12, bold: true, color: MUTED, charSpacing: 2, margin: 0, valign: "middle" });
  s.addText("73%", { x: rx + 0.3, y: 2.7, w: rw - 0.6, h: 0.85, fontFace: HEAD, fontSize: 44, bold: true, color: GREY, margin: 0, valign: "middle" });
  s.addText("One number. No structure, no gaps, no order.", { x: rx + 0.3, y: 3.55, w: rw - 0.6, h: 0.45, fontFace: BODY, fontSize: 12.5, color: MUTED, margin: 0, valign: "top" });

  card(s, rx, 4.35, rw, 2.4, PAPER, { shadow: true });
  s.addShape(pres.shapes.RECTANGLE, { x: rx, y: 4.35, w: rw, h: 0.5, fill: { color: "E7F4EE" }, line: { type: "none" } });
  s.addText("A KNOWLEDGE MAP", { x: rx + 0.3, y: 4.35, w: rw - 0.6, h: 0.5, fontFace: BODY, fontSize: 12, bold: true, color: ACCENT, charSpacing: 2, margin: 0, valign: "middle" });
  s.addText([
    { text: "113 nodes", options: { fontFace: HEAD, fontSize: 30, bold: true, color: INK } },
    { text: "   A1 → C2", options: { fontSize: 15, color: MUTED, bold: true } },
  ], { x: rx + 0.3, y: 4.92, w: rw - 0.6, h: 0.7, margin: 0, valign: "middle" });
  s.addText("See exactly what's known, what was skipped, and what's ready to learn next.", { x: rx + 0.3, y: 5.65, w: rw - 0.6, h: 0.9, fontFace: BODY, fontSize: 13.5, color: INK, margin: 0, valign: "top", lineSpacingMultiple: 1.15 });

  s.addNotes("[~35s] The problem: most language apps give you a score, or flag one mistake. A score is one number — it can't show structure. It won't tell you that you skipped the past simple but somehow have the present perfect, or which rule you're ready for next. Grammar is a web of prerequisites. So the thesis models that web as a graph and makes it visible. The relevance: this interpretable, per-learner view of mastery is exactly the layer AI tutors are missing today.");
})();

// ============================================================ SLIDE 3 — AIM & OBJECTIVES
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Aim & objectives", BLUE);
  title(s, "Build it, then prove it");

  // aim banner
  card(s, ML, 2.0, 11.9, 1.2, INK, { line: { type: "none" }, shadow: true });
  s.addText("AIM", { x: ML + 0.35, y: 2.0, w: 1.2, h: 1.2, fontFace: BODY, fontSize: 13, bold: true, color: ACCENT, charSpacing: 3, margin: 0, valign: "middle" });
  s.addText("Design, build, and evaluate a system that builds and updates a personal linguistic knowledge graph for English learners — to represent changing knowledge and detect learning gaps over time.", {
    x: ML + 1.6, y: 2.0, w: 10.0, h: 1.2, fontFace: BODY, fontSize: 15.5, color: PAPER, margin: 0, valign: "middle", lineSpacingMultiple: 1.15,
  });

  s.addText("SIX OBJECTIVES — one per conclusion", { x: ML, y: 3.45, w: 11, h: 0.35, fontFace: BODY, fontSize: 12, bold: true, color: MUTED, charSpacing: 2, margin: 0 });

  const objs = [
    ["1", "Build the map", "A CEFR syntax map (A1–C2) as a valid prerequisite DAG."],
    ["2", "Build the engine", "Turn learner evidence into per-node status + mastery."],
    ["3", "BERT vs K-BERT", "Map learner text to nodes — does graph injection help?  (RQ2)"],
    ["4", "Graph vs sequence", "Score the graph as a predictor against DKT.  (RQ1, RQ3, RQ4)"],
    ["5", "Cheap personalization", "Knowledge Graph Tuning vs full per-learner retrain.  (RQ5)"],
    ["6", "Validate vs humans", "Compare against real IELTS examiner band scores."],
  ];
  const cols = 2, cw = 5.85, chh = 1.0, gx = 0.2, gy = 0.2, x0 = ML, y0 = 3.9;
  objs.forEach((o, i) => {
    const cx = x0 + (i % cols) * (cw + gx), cy = y0 + Math.floor(i / cols) * (chh + gy);
    card(s, cx, cy, cw, chh, SOFT, { line: { color: HAIR, width: 1 } });
    s.addShape(pres.shapes.OVAL, { x: cx + 0.22, y: cy + (chh - 0.5) / 2, w: 0.5, h: 0.5, fill: { color: BLUE }, line: { type: "none" } });
    s.addText(o[0], { x: cx + 0.22, y: cy + (chh - 0.5) / 2, w: 0.5, h: 0.5, fontFace: HEAD, fontSize: 18, bold: true, color: PAPER, align: "center", valign: "middle", margin: 0 });
    s.addText([
      { text: o[1] + "\n", options: { bold: true, color: INK, fontSize: 14 } },
      { text: o[2], options: { color: MUTED, fontSize: 11.5 } },
    ], { x: cx + 0.92, y: cy, w: cw - 1.05, h: chh, fontFace: BODY, margin: 0, valign: "middle", lineSpacingMultiple: 1.05 });
  });

  s.addNotes("[~30s] The aim is one sentence: design, build, and evaluate a system that builds and updates a personal grammar knowledge graph, to represent changing knowledge and find gaps over time. It breaks into six objectives, each mapping to one conclusion: build the map, build the engine, then four evaluation questions — BERT versus K-BERT for mapping, the graph versus a sequence model, cheap versus full personalization, and finally a human check against IELTS examiners.");
})();

// ============================================================ SLIDE 4 — THE SYSTEM
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "The system", ACCENT);
  title(s, "Four layers: text in, a colored map out");

  const layers = [
    ["1", "The map", "113 grammar nodes, A1–C2, a prerequisite DAG. One shared map; learner data only activates nodes.", GREEN],
    ["2", "The engine", "Pure Python. A pure function of its inputs. Every node gets a mastery score in [0,1].", ACCENT],
    ["3", "The API", "FastAPI — map, learner status & mastery, timeline, validation metrics, live tutor chat.", BLUE],
    ["4", "The viewer", "Vue 3 + Cytoscape.js. Color = status, opacity = mastery, timeline scrubber, chat.", AMBER],
  ];
  let ly = 2.05;
  const lw = 7.0, lh = 0.97, lgap = 0.13;
  layers.forEach((L) => {
    card(s, ML, ly, lw, lh, SOFT, { line: { color: HAIR, width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x: ML, y: ly, w: 0.09, h: lh, fill: { color: L[3] }, line: { type: "none" } });
    s.addText(L[0], { x: ML + 0.22, y: ly, w: 0.6, h: lh, fontFace: HEAD, fontSize: 26, bold: true, color: L[3], align: "center", valign: "middle", margin: 0 });
    s.addText([
      { text: L[1] + "   ", options: { bold: true, color: INK, fontSize: 15 } },
      { text: L[2], options: { color: MUTED, fontSize: 12 } },
    ], { x: ML + 0.95, y: ly, w: lw - 1.15, h: lh, fontFace: BODY, margin: 0, valign: "middle", lineSpacingMultiple: 1.08 });
    ly += lh + lgap;
  });

  // pipeline line
  card(s, ML, ly + 0.05, lw, 0.78, INK, { line: { type: "none" } });
  s.addText([
    { text: "events ", options: { color: "9DB0CF", fontSize: 12.5, fontFace: MONO } },
    { text: "→ ", options: { color: ACCENT, fontSize: 12.5 } },
    { text: "evidence ", options: { color: PAPER, fontSize: 12.5, fontFace: MONO } },
    { text: "→ ", options: { color: ACCENT, fontSize: 12.5 } },
    { text: "propagation ", options: { color: PAPER, fontSize: 12.5, fontFace: MONO } },
    { text: "→ ", options: { color: ACCENT, fontSize: 12.5 } },
    { text: "forgetting ", options: { color: PAPER, fontSize: 12.5, fontFace: MONO } },
    { text: "→ ", options: { color: ACCENT, fontSize: 12.5 } },
    { text: "threshold ", options: { color: PAPER, fontSize: 12.5, fontFace: MONO } },
    { text: "→ ", options: { color: ACCENT, fontSize: 12.5 } },
    { text: "status", options: { color: ACCENT, fontSize: 12.5, fontFace: MONO, bold: true } },
  ], { x: ML + 0.2, y: ly + 0.05, w: lw - 0.4, h: 0.78, align: "center", valign: "middle", margin: 0 });

  // journey figure (right)
  const jx = 8.35, jh = 4.55, jw = jh * (1568 / 2472);
  s.addImage({ path: FIG.journey, x: jx + (4.3 - jw) / 2 + 0.4, y: 2.05, w: jw, h: jh });
  s.addText("The journey of one learner turn through the system.", {
    x: 8.3, y: 6.7, w: 4.6, h: 0.4, fontFace: BODY, fontSize: 11, italic: true, color: MUTED, align: "center", margin: 0,
  });

  s.addNotes("[~35s] The system is four layers. A shared static map of 113 grammar nodes — same map for everyone; a learner's data only activates nodes. A pure-Python engine that's a pure function of its inputs: events become source-weighted evidence, propagation spreads mastery along prerequisite edges, forgetting decays old evidence, and a threshold turns the continuous mastery score into a status. Then a FastAPI service, and a Cytoscape viewer where color is status and opacity is confidence. The figure on the right is the full per-turn trace, end to end.");
})();

// ============================================================ SLIDE 5 — VISUALIZATION
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Visualization", GREEN);
  title(s, "The same map, lit up per learner");

  // one-line status legend (the slide carries its own legend; figures are node-only)
  const leg = [[GREEN, "Known"], [RED, "Interior gap"], [AMBER, "Frontier"], [GREY, "Further"]];
  leg.forEach(([c, label], i) => {
    const x = 1.7 + i * 2.55;
    s.addShape(pres.shapes.OVAL, { x, y: 2.02, w: 0.17, h: 0.17, fill: { color: c }, line: { type: "none" } });
    s.addText(label, { x: x + 0.27, y: 1.92, w: 2.2, h: 0.34, fontFace: BODY, fontSize: 13, bold: true, color: INK, margin: 0, valign: "middle" });
  });

  // three node-only graphs in a row, equal height (no app chrome)
  const H = 3.95, y0 = 2.55, gap = 0.55;
  const imgs = [
    [FIG.matrixNodes, 1022 / 1952, "Matrix — CEFR × category"],
    [FIG.concentricNodes, 1908 / 1954, "Concentric — A1 → C2"],
    [FIG.forceNodes, 1470 / 1952, "Force-directed"],
  ];
  const ws = imgs.map(([, ar]) => H * ar);
  const total = ws.reduce((a, b) => a + b, 0) + gap * (imgs.length - 1);
  let ix = (W - total) / 2;
  imgs.forEach(([path, , label], k) => {
    const w = ws[k];
    s.addImage({ path, x: ix, y: y0, w, h: H });
    s.addText(label, { x: ix - 0.5, y: y0 + H + 0.1, w: w + 1.0, h: 0.3, fontFace: BODY, fontSize: 11, bold: true, color: MUTED, align: "center", margin: 0 });
    ix += w + gap;
  });

  s.addText([
    { text: "Color = status · opacity = mastery · ", options: { color: MUTED, fontSize: 12 } },
    { text: "same data, three layouts", options: { color: INK, fontSize: 12, bold: true } },
    { text: ".   Demo learner: 48 known / 3 interior gaps / 31 frontier / 31 further.", options: { color: MUTED, fontSize: 12 } },
  ], { x: ML, y: 7.0, w: 12, h: 0.36, fontFace: BODY, margin: 0, align: "center", valign: "middle" });

  s.addNotes("[~30s] This is the heart of it — the thesis is modeling AND visualization. These are the actual graph nodes, no app chrome. Each node is colored by status: green known, red interior gap (skipped, sitting between two known nodes), amber frontier (ready next), grey further. Opacity shows confidence, so inferred gaps glow below the known line. The same data, the same learner, renders three ways — matrix (CEFR left to right), concentric (A1 at the center), and force-directed — plus a timeline scrubber and a live chat tab where the map lights up as you talk.");
})();

// ============================================================ SLIDE 6 — DATA
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Data & method", BLUE);
  title(s, "Real data — one large, one human");

  // Left card: SLAM
  const lx = ML, lw = 6.6;
  card(s, lx, 2.0, lw, 4.7, PAPER, { line: { color: HAIR, width: 1 }, shadow: true });
  s.addShape(pres.shapes.RECTANGLE, { x: lx, y: 2.0, w: lw, h: 0.62, fill: { color: BLUE }, line: { type: "none" } });
  s.addText([
    { text: "PRIMARY   ", options: { color: "CFE0FF", fontSize: 10.5, bold: true, charSpacing: 1.5 } },
    { text: "Duolingo SLAM 2018  (en_es)", options: { color: PAPER, fontSize: 15, bold: true } },
  ], { x: lx + 0.3, y: 2.0, w: lw - 0.6, h: 0.62, fontFace: BODY, margin: 0, valign: "middle" });

  const slamRows = [
    [{ text: "split", options: { bold: true, color: PAPER, fill: { color: INK }, align: "left" } },
     { text: "learners", options: { bold: true, color: PAPER, fill: { color: INK }, align: "right" } },
     { text: "token instances", options: { bold: true, color: PAPER, fill: { color: INK }, align: "right" } },
     { text: "mistake rate", options: { bold: true, color: PAPER, fill: { color: INK }, align: "right" } }],
    ["en_es train", "2,593", "2,622,957", "—"].map((t, i) => ({ text: t, options: { color: INK, align: i ? "right" : "left", fill: { color: "FFFFFF" } } })),
    ["en_es dev", "—", "387,374", "0.143"].map((t, i) => ({ text: t, options: { color: INK, align: i ? "right" : "left", fill: { color: "F4F6FA" } } })),
  ];
  s.addTable(slamRows, { x: lx + 0.3, y: 2.85, w: lw - 0.6, colW: [1.9, 1.3, 1.9, 1.5], rowH: [0.34, 0.34, 0.34], fontFace: BODY, fontSize: 11.5, border: { type: "solid", color: HAIR, pt: 0.5 }, valign: "middle" });

  const notes = [
    ["English learners, L1 Spanish — tokens carry the grammar tags the mapper needs."],
    ["Label 1 = mistake  →  an event is correct when label = 0  (confirmed from the raw bytes)."],
    ["Sample: 500 seeded learners, 75,512 held-out tokens — stable AUROC, fast runs."],
    ["License-gated on Harvard Dataverse → not committed; data/ is git-ignored."],
  ];
  let ny = 4.05;
  notes.forEach((n) => {
    s.addShape(pres.shapes.OVAL, { x: lx + 0.35, y: ny + 0.06, w: 0.1, h: 0.1, fill: { color: BLUE }, line: { type: "none" } });
    s.addText(n[0], { x: lx + 0.58, y: ny - 0.05, w: lw - 0.9, h: 0.55, fontFace: BODY, fontSize: 11.5, color: INK, margin: 0, valign: "top", lineSpacingMultiple: 1.05 });
    ny += 0.63;
  });

  // Right card: IELTS
  const rx = lx + lw + 0.35, rw = W - rx - 0.6;
  card(s, rx, 2.0, rw, 4.7, PAPER, { line: { color: HAIR, width: 1 }, shadow: true });
  s.addShape(pres.shapes.RECTANGLE, { x: rx, y: 2.0, w: rw, h: 0.62, fill: { color: ACCENT }, line: { type: "none" } });
  s.addText([
    { text: "EXTERNAL CHECK   ", options: { color: "D9F2E8", fontSize: 10.5, bold: true, charSpacing: 1.5 } },
    { text: "IELTS speaking mock tests", options: { color: PAPER, fontSize: 15, bold: true } },
  ], { x: rx + 0.3, y: 2.0, w: rw - 0.6, h: 0.62, fontFace: BODY, margin: 0, valign: "middle" });

  s.addText([
    { text: "11", options: { fontFace: HEAD, fontSize: 40, bold: true, color: INK } },
    { text: "  real tests  ·  band 3.5 – 9.0", options: { fontSize: 14, color: MUTED, bold: true } },
  ], { x: rx + 0.3, y: 2.8, w: rw - 0.6, h: 0.7, margin: 0, valign: "middle" });

  const inotes = [
    "Public YouTube videos — full transcript + a human examiner's band.",
    "Real productive English, plus a human-scored level: an outside ground truth the system never saw.",
    "Transcripts are small + self-collected → committed (data/ielts/raw/).",
    "Treated as a case study showing a trend — never a statistical claim.",
  ];
  let iy = 3.65;
  inotes.forEach((t) => {
    s.addShape(pres.shapes.OVAL, { x: rx + 0.35, y: iy + 0.06, w: 0.1, h: 0.1, fill: { color: ACCENT }, line: { type: "none" } });
    s.addText(t, { x: rx + 0.58, y: iy - 0.05, w: rw - 0.9, h: 0.7, fontFace: BODY, fontSize: 11.5, color: INK, margin: 0, valign: "top", lineSpacingMultiple: 1.08 });
    iy += 0.72;
  });

  // method footer
  s.addText([
    { text: "Method:  ", options: { bold: true, color: INK, fontSize: 11.5 } },
    { text: "temporal per-learner split (fit early days, predict later) · seeded & reproducible · scorer pinned to the official SLAM eval.py. Map nodes from CEFR + the English Grammar Profile.", options: { color: MUTED, fontSize: 11.5 } },
  ], { x: ML, y: 6.85, w: 11.9, h: 0.5, fontFace: BODY, margin: 0, valign: "middle" });

  s.addNotes("[~35s] Two datasets. The primary one is Duolingo's SLAM 2018, English learners with Spanish as L1 — 2.6 million token instances, because its tokens carry the grammar tags the mapper needs. One detail we confirmed from the raw bytes: label 1 means a mistake. We use a seeded sample of 500 learners. The split is temporal per learner — fit on early days, predict later days, so we never see the future. The second dataset is an external human check: 11 real IELTS speaking tests with examiner band scores — a ground truth the system never saw. The scoring code is pinned to the official SLAM scorer, so our numbers mean the same thing as the leaderboard.");
})();

// ============================================================ SLIDE 7 — RESULTS I (RQ1)
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Results I · RQ1", GREEN);
  title(s, "A grammar graph rivals a sequence model");

  // headline stat
  s.addText([
    { text: "0.641", options: { fontFace: HEAD, fontSize: 50, bold: true, color: ACCENT } },
    { text: "  ≈  ", options: { fontSize: 30, color: MUTED } },
    { text: "0.656", options: { fontFace: HEAD, fontSize: 50, bold: true, color: INK } },
  ], { x: ML, y: 1.95, w: 7, h: 0.95, margin: 0, valign: "middle" });
  s.addText([
    { text: "Engine (graph)", options: { color: ACCENT, fontSize: 13, bold: true } },
    { text: "        vs        ", options: { color: MUTED, fontSize: 12 } },
    { text: "DKT (LSTM)", options: { color: INK, fontSize: 13, bold: true } },
    { text: "      — AUROC, next-step correctness", options: { color: MUTED, fontSize: 12 } },
  ], { x: ML, y: 2.85, w: 7, h: 0.35, margin: 0 });

  // table
  const rows = [
    [{ text: "Model", options: { bold: true, color: PAPER, fill: { color: INK } } }, { text: "AUROC", options: { bold: true, color: PAPER, fill: { color: INK }, align: "right" } }],
    [{ text: "DKT — neural sequence (LSTM)", options: { color: INK, fill: { color: "FFFFFF" } } }, { text: "0.656", options: { color: INK, align: "right", fill: { color: "FFFFFF" } } }],
    [{ text: "Engine — graph + forgetting", options: { color: ACCENT, bold: true, fill: { color: "E7F4EE" } } }, { text: "0.641", options: { color: ACCENT, bold: true, align: "right", fill: { color: "E7F4EE" } } }],
    [{ text: "Per-skill mean — item difficulty", options: { color: INK, fill: { color: "FFFFFF" } } }, { text: "0.605", options: { color: INK, align: "right", fill: { color: "FFFFFF" } } }],
    [{ text: "Global mean — chance", options: { color: MUTED, fill: { color: "F4F6FA" } } }, { text: "0.500", options: { color: MUTED, align: "right", fill: { color: "F4F6FA" } } }],
  ];
  s.addTable(rows, { x: ML, y: 3.4, w: 6.5, colW: [5.0, 1.5], rowH: [0.36, 0.36, 0.36, 0.36, 0.36], fontFace: BODY, fontSize: 12.5, border: { type: "solid", color: HAIR, pt: 0.5 }, valign: "middle" });

  s.addText("An untrained prerequisite graph, with no lexical features, captures almost as much signal as an LSTM. Its job is to show the knowledge, not to top a leaderboard.", {
    x: ML, y: 5.45, w: 6.5, h: 0.8, fontFace: BODY, fontSize: 12.5, color: INK, margin: 0, valign: "top", lineSpacingMultiple: 1.15,
  });

  // ROC figure (right)
  const fh = 3.55, fw = fh * (738 / 677);
  s.addImage({ path: FIG.roc, x: 7.6 + (5.1 - fw) / 2, y: 1.95, w: fw, h: fh });
  s.addText("ROC — engine tracks DKT, well above difficulty and chance.", { x: 7.5, y: 5.55, w: 5.3, h: 0.4, fontFace: BODY, fontSize: 11, italic: true, color: MUTED, align: "center", margin: 0 });

  // honest negatives strip
  card(s, ML, 6.35, 11.9, 0.85, "FBF4F2", { line: { color: "F0DAD4", width: 1 } });
  s.addText("HONEST NULLS", { x: ML + 0.25, y: 6.35, w: 1.5, h: 0.85, fontFace: BODY, fontSize: 10.5, bold: true, color: RED, charSpacing: 1.5, margin: 0, valign: "middle" });
  s.addText([
    { text: "RQ2 ", options: { bold: true, color: INK, fontSize: 11.5 } },
    { text: "K-BERT ≈ BERT, F1≈0.13     ", options: { color: MUTED, fontSize: 11.5 } },
    { text: "RQ3 ", options: { bold: true, color: INK, fontSize: 11.5 } },
    { text: "propagation null on AUROC — but fills 76% of cold nodes     ", options: { color: MUTED, fontSize: 11.5 } },
    { text: "RQ4 ", options: { bold: true, color: INK, fontSize: 11.5 } },
    { text: "forgetting null on a 30-day window", options: { color: MUTED, fontSize: 11.5 } },
  ], { x: ML + 1.8, y: 6.35, w: 10.0, h: 0.85, fontFace: BODY, margin: 0, valign: "middle", lineSpacingMultiple: 1.05 });

  s.addNotes("[~45s] The headline result, RQ1: as a predictor of next-step correctness, the engine scores AUROC 0.641. DKT, a neural sequence model on the same data, gets 0.656 — barely ahead. Item difficulty is 0.605, chance is 0.500. Think about what the engine had: a rough prerequisite graph, weights we never trained, and zero lexical features. From that alone it nearly matches an LSTM. And we're honest about the negatives: K-BERT didn't beat BERT, graph propagation doesn't lift prediction — though it fills in 76% of unseen nodes — and forgetting can't act in a 30-day window. Those nulls aren't failures; they tell us to keep the model simple and interpretable.");
})();

// ============================================================ SLIDE 8 — RESULTS II (RQ5 + IELTS)
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Results II · RQ5 + external validation", AMBER);
  title(s, "Personalization for free — and it tracks humans");

  // LEFT — KGT
  const lx = ML, lw = 6.0;
  s.addText([
    { text: "×90", options: { fontFace: HEAD, fontSize: 48, bold: true, color: ACCENT } },
    { text: "  cheaper", options: { fontSize: 18, bold: true, color: INK } },
  ], { x: lx, y: 1.95, w: lw, h: 0.9, margin: 0, valign: "middle" });
  s.addText([
    { text: "KGT vs full per-learner retrain — ", options: { color: MUTED, fontSize: 12.5 } },
    { text: "same AUROC 0.6406", options: { color: INK, fontSize: 12.5, bold: true } },
    { text: "  (4.0 vs 363.4 ms / learner). One closed-form pass, and every edge change has a reason.", options: { color: MUTED, fontSize: 12.5 } },
  ], { x: lx, y: 2.8, w: lw, h: 0.85, margin: 0, valign: "top", lineSpacingMultiple: 1.12 });

  const kh = 2.85, kw = kh * (759 / 638);
  s.addImage({ path: FIG.kgt, x: lx + (lw - kw) / 2, y: 3.75, w: kw, h: kh });
  s.addText("Equal accuracy; cost (log scale) shows the ×90 gap.", { x: lx, y: 6.65, w: lw, h: 0.35, fontFace: BODY, fontSize: 11, italic: true, color: MUTED, align: "center", margin: 0 });

  // divider
  s.addShape(pres.shapes.LINE, { x: 6.85, y: 2.0, w: 0, h: 4.6, line: { color: HAIR, width: 1 } });

  // RIGHT — IELTS
  const rx = 7.15, rw = W - rx - 0.6;
  s.addText([
    { text: "r = 0.90", options: { fontFace: HEAD, fontSize: 48, bold: true, color: BLUE } },
  ], { x: rx, y: 1.95, w: rw, h: 0.9, margin: 0, valign: "middle" });
  s.addText([
    { text: "System CEFR reading vs human examiner band, 11 IELTS tests. The jump from ", options: { color: MUTED, fontSize: 12.5 } },
    { text: "0.52 → 0.90", options: { color: INK, fontSize: 12.5, bold: true } },
    { text: " came from fixing the mapping only — the engine was never touched.", options: { color: MUTED, fontSize: 12.5 } },
  ], { x: rx, y: 2.8, w: rw, h: 0.85, margin: 0, valign: "top", lineSpacingMultiple: 1.12 });

  const ih = 2.85, iw = ih * (762 / 657);
  s.addImage({ path: FIG.ielts, x: rx + (rw - iw) / 2, y: 3.75, w: iw, h: ih });
  s.addText("Examiner band vs system CEFR — Gemini-tagging arm fits best.", { x: rx, y: 6.65, w: rw, h: 0.35, fontFace: BODY, fontSize: 11, italic: true, color: MUTED, align: "center", margin: 0 });

  s.addNotes("[~40s] Two more results. On the left, RQ5 — personalization. We give a lightweight method, Knowledge Graph Tuning, and a full per-learner gradient retrain the exact same thing to learn. They tie on accuracy at 0.6406 — but KGT is about ninety times cheaper, runs in one closed-form pass, and explains every edge it changes. On the right, the external validation. Run the 11 IELTS tests through the system and its CEFR reading correlates with the human examiner band at r equals 0.90. And the jump from 0.52 to 0.90 came purely from improving the text-to-node mapping — the engine underneath never changed. That's the RQ2 story from the other direction.");
})();

// ============================================================ SLIDE 9 — FURTHER WORK
(() => {
  const s = pres.addSlide();
  s.background = { color: PAPER };
  kicker(s, "Further research planned", BLUE);
  title(s, "Where this goes next");

  const items = [
    ["a", "Grow the map", "From the 113-node seed toward the full English Grammar Profile — the highest-impact lever for mapping coverage and the thin upper-CEFR levels.", GREEN, "HIGHEST IMPACT"],
    ["b", "Deploy + log longitudinally", "Ship into Subturtle and instrument an append-only Leitner review log → the multi-month histories SLAM's 30-day window lacks. Re-activates RQ4 (forgetting) & RQ5 (personalization).", ACCENT, "NEW"],
    ["c", "Add a recommender", "The out-of-scope policy layer — \"what to learn next\" — on the gap scores this system already exports, fed by the longitudinal data from (b).", BLUE, "OUT OF SCOPE HERE"],
  ];
  let y = 2.2;
  const cw = 11.9, chh = 1.36, gy = 0.32;
  items.forEach((it) => {
    card(s, ML, y, cw, chh, SOFT, { line: { color: HAIR, width: 1 } });
    s.addShape(pres.shapes.OVAL, { x: ML + 0.28, y: y + (chh - 0.6) / 2, w: 0.6, h: 0.6, fill: { color: it[3] }, line: { type: "none" } });
    s.addText(it[0], { x: ML + 0.28, y: y + (chh - 0.6) / 2, w: 0.6, h: 0.6, fontFace: HEAD, fontSize: 22, bold: true, color: PAPER, align: "center", valign: "middle", margin: 0 });
    s.addText([
      { text: it[1] + "\n", options: { bold: true, color: INK, fontSize: 16.5 } },
      { text: it[2], options: { color: MUTED, fontSize: 12.5 } },
    ], { x: ML + 1.15, y: y, w: cw - 4.0, h: chh, fontFace: BODY, margin: 0, valign: "middle", lineSpacingMultiple: 1.12, paraSpaceBefore: 2 });
    if (it[4]) {
      const tagw = 2.3;
      card(s, ML + cw - tagw - 0.3, y + (chh - 0.42) / 2, tagw, 0.42, PAPER, { line: { color: it[3], width: 1 } });
      s.addText(it[4], { x: ML + cw - tagw - 0.3, y: y + (chh - 0.42) / 2, w: tagw, h: 0.42, fontFace: BODY, fontSize: 10, bold: true, color: it[3], align: "center", valign: "middle", margin: 0, charSpacing: 1 });
    }
    y += chh + gy;
  });

  s.addNotes("[~20s] Three next steps. First, grow the map toward the full English Grammar Profile — the highest-impact lever for coverage and the thin upper levels. Second, deploy into a live product, Subturtle, and start logging reviews, because review history can't be backfilled — that gives the long, multi-month histories where forgetting and personalization should finally pay off. Third, the out-of-scope recommender — what to learn next — on top of the gap scores the system already exports, fed by that longitudinal data. (On mapping, if asked: Gemini tagging already handles free text at r=0.90, so that's a solved, product-level component, not a research gap.)");
})();

// ============================================================ SLIDE 10 — CONCLUSION
(() => {
  const s = pres.addSlide();
  s.background = { color: INK };
  kicker(s, "Conclusion", ACCENT, true);

  s.addText("The representation carries the value.", {
    x: ML, y: 1.6, w: 11.8, h: 1.1, fontFace: HEAD, fontSize: 40, bold: true, color: PAPER, margin: 0, valign: "top",
  });
  s.addText("Direct evidence predicts; the graph illustrates — built, interpretable, and laptop-cheap. The honest nulls are part of the case for keeping it simple.", {
    x: ML, y: 2.75, w: 11.4, h: 0.9, fontFace: BODY, fontSize: 16, italic: true, color: "C8D4E8", margin: 0, lineSpacingMultiple: 1.15,
  });

  const stats = [
    ["≈ DKT", "graph rivals a sequence model  (RQ1)", GREEN],
    ["×90", "cheaper personalization, same accuracy  (RQ5)", ACCENT],
    ["r = 0.90", "agrees with human IELTS examiners", BLUE],
    ["nulls", "RQ2/3/4 — honest, and they keep it simple", GREY],
  ];
  const cw = 2.85, gx = 0.2, x0 = ML, y0 = 4.0, chh = 1.85;
  stats.forEach((st, i) => {
    const cx = x0 + i * (cw + gx);
    card(s, cx, y0, cw, chh, INK2, { line: { color: "2C3A5C", width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x: cx, y: y0, w: cw, h: 0.07, fill: { color: st[2] }, line: { type: "none" } });
    s.addText(st[0], { x: cx + 0.25, y: y0 + 0.28, w: cw - 0.5, h: 0.8, fontFace: HEAD, fontSize: 30, bold: true, color: st[2], margin: 0, valign: "middle" });
    s.addText(st[1], { x: cx + 0.25, y: y0 + 1.05, w: cw - 0.5, h: 0.7, fontFace: BODY, fontSize: 12, color: "C8D4E8", margin: 0, valign: "top", lineSpacingMultiple: 1.1 });
  });

  s.addText("Thank you — questions welcome.", {
    x: ML, y: 6.5, w: 11, h: 0.5, fontFace: BODY, fontSize: 15, bold: true, color: ACCENT, margin: 0,
  });

  s.addNotes("[~15s] To conclude: one pattern held across every experiment — the direct evidence is what predicts, and the graph is what illustrates. The result is a built, interpretable, laptop-cheap way to model and see a learner's grammar. The graph rivals a sequence model, personalization is essentially free, it agrees with human examiners at r=0.90, and even the negative results make the case for keeping it simple. Thank you — I'm happy to take questions.");
})();

pres.writeFile({ fileName: REPO + "/paper-work/Course Work Paper 2 - Presentation.pptx" }).then((f) => {
  console.log("WROTE", f);
});
