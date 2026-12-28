import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(resolve(root, "reference/package.json"));
const { chromium } = require("playwright");
const port = process.env.PORT || 8401;
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: "dark" });
await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
const page = await context.newPage();
try {
  await page.goto(`http://127.0.0.1:${port}`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "装置", exact: true }).click();
  await page.getByLabel("按年份").selectOption("2025");
  await page.getByRole("button", { name: "查看作品：风之坐标" }).click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "切换至浅色主题" }).first().click();
  await page.getByLabel("按年份").selectOption("2024");
  await page.getByRole("button", { name: "重置全部筛选" }).click();
  await page.locator("#contact-name").fill("策展人");
  await page.locator("#contact-email").fill("curator@example.org");
  await page.locator("#contact-message").fill("我们计划在明年春天策划一场关于城市感知的展览，空间约三百平方米，希望讨论新的生成装置。");
  await page.getByRole("button", { name: "校验合作意向" }).click();
  await page.locator('.form-status[data-status="success"]').waitFor();
} finally {
  await context.tracing.stop({ path: resolve(root, "verification/interaction-trace.zip") });
  await browser.close();
}
console.log("Captured real interaction trace: filters, Lightbox, theme, reset and contact form.");
