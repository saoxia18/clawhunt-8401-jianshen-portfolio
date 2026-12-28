import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(resolve(root, "reference/package.json"));
const { chromium } = require("playwright");
const assets = resolve(root, "assets");
const output = resolve(root, "reference/public/artworks");
await mkdir(output, { recursive: true });
const data = JSON.parse(await readFile(resolve(assets, "works.json"), "utf8"));
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
const results = [];
try {
  for (const work of data.works) {
    const source = resolve(assets, `${work.id}.svg`);
    const svg = await readFile(source, "utf8");
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.setContent(`<!doctype html><html><head><style>*{margin:0}html,body{width:1200px;height:900px;overflow:hidden}svg{display:block}</style></head><body>${svg}</body></html>`);
    const png = await page.screenshot({ type: "png" });
    const targets = [resolve(assets, `${work.id}.png`), resolve(output, `${work.id}.png`)];
    await Promise.all(targets.map((target) => writeFile(target, png)));
    results.push({ id: work.id, pngBytes: png.length, width: 1200, height: 900, seed: work.seed, sha256Png: createHash("sha256").update(png).digest("hex") });
  }
} finally {
  await browser.close();
}
await writeFile(resolve(assets, "render_manifest.json"), JSON.stringify({ renderer: "Playwright Chromium", deterministicSvgSeeds: true, artworks: results }, null, 2) + "\n");
console.log(`Rendered ${results.length} original artworks at 1200×900.`);
