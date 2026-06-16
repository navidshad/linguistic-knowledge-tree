/*
 * make_viewer_figures.js — capture the Cytoscape knowledge-map viewer in each
 * layout mode (matrix / concentric / force) for the Work 2 paper.
 *
 * Companion to make_figures.py (matplotlib charts). This one drives the real
 * frontend so the figures are the actual interactive visualization, not a mock.
 *
 * Prereqs (see CLAUDE.md / dev-environment memory):
 *   - backend on :8000   (uvicorn klg_server.main:app)
 *   - frontend on :5173  (vite dev, or `python3 -m http.server 5173 -d frontend/dist`)
 *
 * Run:
 *   /opt/homebrew/opt/node@22/bin/node docs/work2-figures/make_viewer_figures.js
 *
 * Writes: docs/work2-figures/fig_viewer_{matrix,concentric,force}.png       (full app UI — for the paper)
 *         docs/work2-figures/fig_viewer_{matrix,concentric,force}_nodes.png (graph canvas only — for the slides)
 *
 * The *_nodes.png variants clip the screenshot to the Cytoscape canvas bounding
 * box, dropping the sidebar + header so the nodes read large for a presentation
 * audience (the slide carries its own status legend).
 */
const path = require("path");
const puppeteer = require("/Users/navid-shad/.npm/_npx/23232c69e5d221f3/node_modules/puppeteer");

const CHROME =
  "/Users/navid-shad/.cache/puppeteer/chrome/mac_arm-148.0.7778.97/chrome-mac-arm64/" +
  "Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing";
const URL = "http://127.0.0.1:5173/";
const OUT = path.resolve(__dirname);
const LAYOUTS = [
  ["matrix", "fig_viewer_matrix.png"],
  ["concentric", "fig_viewer_concentric.png"],
  ["force", "fig_viewer_force.png"],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--force-color-profile=srgb"],
    defaultViewport: { width: 1600, height: 1100, deviceScaleFactor: 2 },
  });
  const page = await browser.newPage();
  page.on("console", (m) => console.log("  [page]", m.text()));

  console.log("→ loading", URL);
  await page.goto(URL, { waitUntil: "networkidle2", timeout: 30000 });

  // Open the "Demo — mixed, with gaps" learner (has the interior gaps).
  await page.waitForFunction(
    () => /mixed, with gaps/i.test(document.body.innerText),
    { timeout: 15000 }
  );
  await page.evaluate(() => {
    const el = [...document.querySelectorAll("h1,h2,h3,h4,p,div,span,strong,a,button")].find(
      (e) => /mixed, with gaps/i.test(e.textContent) && e.querySelectorAll("*").length < 4
    );
    el.click();
  });

  // Wait for the map page: the LAYOUT <select> (has a 'concentric' option).
  await page.waitForFunction(
    () =>
      [...document.querySelectorAll("select")].some((s) =>
        [...s.options].some((o) => o.value === "concentric")
      ),
    { timeout: 15000 }
  );
  await page.waitForSelector("canvas", { timeout: 15000 });
  await sleep(1500);

  const counts = await page.evaluate(() => document.body.innerText.match(/Known\s+\d+[\s\S]{0,60}/)?.[0] || "");
  console.log("→ loaded demo learner:", counts.replace(/\s+/g, " ").trim());

  function setLayout(val) {
    const sel = [...document.querySelectorAll("select")].find((s) =>
      [...s.options].some((o) => o.value === val)
    );
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, val);
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }

  for (const [val, file] of LAYOUTS) {
    await page.evaluate(setLayout, val);
    await sleep(2200); // let cytoscape relayout + animate, then settle
    const out = path.join(OUT, file);
    await page.screenshot({ path: out });
    console.log("✓ wrote", out);

    // Node-only variant: clip to the Cytoscape canvas (drops sidebar + header).
    const clip = await page.evaluate(() => {
      const c = document.querySelector("canvas");
      const r = c.getBoundingClientRect();
      return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) };
    });
    const nodesOut = path.join(OUT, file.replace(/\.png$/, "_nodes.png"));
    await page.screenshot({ path: nodesOut, clip });
    console.log("✓ wrote", nodesOut, `(${clip.width}x${clip.height} css px)`);
  }

  await browser.close();
  console.log("done.");
})().catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});
