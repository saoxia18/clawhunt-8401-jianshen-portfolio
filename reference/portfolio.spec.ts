import { test, expect } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const evidence = (name: string) => fileURLToPath(new URL(`../verification/${name}`, import.meta.url));
const expectedFilteredIds = ["coordinates-of-wind", "silent-magnetic-field"];

async function openProduction(page: import("@playwright/test").Page) {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".work-card")).toHaveCount(12);
}

async function loadAllArtworks(page: import("@playwright/test").Page) {
  const images = page.locator(".work-card img");
  for (let index = 0; index < 12; index += 1) await images.nth(index).scrollIntoViewIfNeeded();
  await images.evaluateAll((elements) => Promise.all(elements.map((image) => (image as HTMLImageElement).decode())));
}

test("BR-01/02: production page renders 12 unique works without runtime or image errors", async ({ page }) => {
  const errors: string[] = [];
  const failedImages: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => { if (response.status() >= 400 && response.url().includes("/artworks/")) failedImages.push(`${response.status()} ${response.url()}`); });
  await openProduction(page);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(18, 19, 16)");
  expect(await page.evaluate(() => getComputedStyle(document.body).color)).toBe("rgb(238, 239, 230)");
  const images = page.locator(".work-card img");
  await loadAllArtworks(page);
  expect(await images.evaluateAll((elements) => elements.every((image) => (image as HTMLImageElement).naturalWidth === 1200 && (image as HTMLImageElement).naturalHeight === 900))).toBe(true);
  expect(new Set(await images.evaluateAll((elements) => elements.map((image) => (image as HTMLImageElement).src))).size).toBe(12);
  expect(errors).toEqual([]);
  expect(failedImages).toEqual([]);
  await page.locator("#top").scrollIntoViewIfNeeded();
  await page.screenshot({ path: evidence("desktop-dark.png"), fullPage: true, animations: "disabled" });
});

test("BR-02: combined medium/year filters, result count, empty state and reset match source data", async ({ page }) => {
  await openProduction(page);
  await page.getByRole("button", { name: "装置", exact: true }).click();
  await page.getByLabel("按年份").selectOption("2025");
  await expect(page.locator(".work-card")).toHaveCount(2);
  expect(await page.locator(".work-card").evaluateAll((cards) => cards.map((card) => card.getAttribute("data-work-id")))).toEqual(expectedFilteredIds);
  await expect(page.locator(".result-count")).toHaveAttribute("data-result-count", "2");
  const duration = await page.evaluate(() => new Promise<number>((resolve) => {
    const select = document.querySelector<HTMLSelectElement>("#year-filter")!;
    select.value = "2024";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    const start = performance.now();
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start)));
  }));
  await expect(page.locator(".work-card")).toHaveCount(0);
  await expect(page.getByText("这个交集暂时没有作品。")).toBeVisible();
  await page.getByRole("button", { name: "重置全部筛选" }).click();
  await expect(page.locator(".work-card")).toHaveCount(12);
  await page.getByRole("button", { name: "全部媒介", exact: true }).click();
  const measuredDuration = await page.evaluate(() => new Promise<number>((resolve) => {
    const button = Array.from(document.querySelectorAll<HTMLButtonElement>(".media-filters button")).find((item) => item.textContent === "装置")!;
    const start = performance.now();
    button.click();
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(performance.now() - start)));
  }));
  await expect(page.locator(".work-card")).toHaveCount(4);
  expect(measuredDuration).toBeLessThan(100);
  await writeFile(evidence("filter-metrics.json"), JSON.stringify({ combinedFilterDurationMs: measuredDuration, initialEmptyStateFrameDurationMs: duration, thresholdMs: 100, pass: measuredDuration < 100 }, null, 2) + "\n");
});

test("BR-03: Lightbox keyboard navigation, full metadata, scroll containment and focus return", async ({ page }) => {
  await openProduction(page);
  const trigger = page.getByRole("button", { name: "查看作品：潮汐记忆" });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("data-work-index", "0");
  await expect(page.getByRole("button", { name: "关闭作品详情" })).toBeFocused();
  await expect(dialog.locator("img")).toHaveAttribute("src", "/artworks/tidal-memory.png");
  await expect(dialog).toContainText("840101");
  const beforeScroll = await page.evaluate(() => window.scrollY);
  await page.mouse.move(10, 10);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(beforeScroll);
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAttribute("data-work-id", "folds-of-light");
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAttribute("data-work-id", "coordinates-of-wind");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toHaveAttribute("data-work-id", "folds-of-light");
  await page.keyboard.press("ArrowRight");
  await page.screenshot({ path: evidence("lightbox-desktop.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await trigger.click();
  await expect(dialog).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  expect((await dialog.boundingBox())?.width).toBe(390);
  await page.screenshot({ path: evidence("lightbox-mobile.png"), animations: "disabled" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("BR-05: exact light colors, contrast, persistence and early theme initialization", async ({ page }) => {
  await openProduction(page);
  await page.getByRole("button", { name: "切换至浅色主题" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(250, 250, 247)");
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).color)).toBe("rgb(20, 20, 20)");
  const colors = await page.evaluate(() => ({ background: getComputedStyle(document.body).backgroundColor, text: getComputedStyle(document.body).color }));
  expect(colors).toEqual({ background: "rgb(250, 250, 247)", text: "rgb(20, 20, 20)" });
  const contrast = await page.evaluate(() => {
    const luminance = (rgb: number[]) => {
      const channels = rgb.map((value) => { const c = value / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
      return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
    };
    const l1 = luminance([250, 250, 247]);
    const l2 = luminance([20, 20, 20]);
    return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
  });
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  expect(await page.evaluate(() => localStorage.getItem("jianshen-theme"))).toBe("light");
  await loadAllArtworks(page);
  await page.locator("#top").scrollIntoViewIfNeeded();
  await page.screenshot({ path: evidence("desktop-light.png"), fullPage: true, animations: "disabled" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: evidence("mobile-light.png"), fullPage: true, animations: "disabled" });
  await writeFile(evidence("contrast.json"), JSON.stringify({ light: { background: "#FAFAF7", text: "#141414", ratio: contrast, threshold: 4.5, pass: contrast >= 4.5 } }, null, 2) + "\n");
});

test("BR-01: pause/resume and off-screen suspension control the actual animation loop", async ({ page }) => {
  await openProduction(page);
  const canvas = page.locator("canvas.flow-canvas");
  await expect(canvas).toHaveAttribute("data-raf-active", "true");
  await page.getByRole("button", { name: "暂停流场" }).click();
  await expect(canvas).toHaveAttribute("data-raf-active", "false");
  await page.getByRole("button", { name: "继续流场" }).click();
  await expect(canvas).toHaveAttribute("data-raf-active", "true");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute("data-raf-active", "false");
});

test("BR-01: reduced-motion renders a stable static Canvas and disables continuous animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openProduction(page);
  const canvas = page.locator("canvas.flow-canvas");
  await expect(canvas).toHaveAttribute("data-reduced-motion", "true");
  await expect(canvas).toHaveAttribute("data-raf-active", "false");
  await expect(page.getByRole("button", { name: "静态流场 · 减少动态" })).toBeDisabled();
  const frameA = await canvas.screenshot();
  await page.waitForTimeout(350);
  const frameB = await canvas.screenshot();
  expect(frameA.equals(frameB)).toBe(true);
});

test("BR-04: exhibition timeline is operable by mouse and keyboard", async ({ page }) => {
  await openProduction(page);
  const timeline = page.locator(".timeline details");
  await expect(timeline.nth(0)).toHaveAttribute("open", "");
  await timeline.nth(1).locator("summary").click();
  await expect(timeline.nth(1)).toHaveAttribute("open", "");
  await timeline.nth(1).locator("summary").focus();
  await page.keyboard.press("Space");
  await expect(timeline.nth(1)).not.toHaveAttribute("open", "");
  await timeline.nth(2).locator("summary").click();
  await expect(timeline.nth(2)).toContainText("黑夜测量计划");
});

test("BR-06: invalid and valid contact submissions expose complete local-only feedback", async ({ page }) => {
  const submissions: string[] = [];
  await openProduction(page);
  page.on("request", (request) => { if (request.method() !== "GET") submissions.push(`${request.method()} ${request.url()}`); });
  await page.getByRole("button", { name: "校验合作意向" }).click();
  await expect(page.locator(".form-status")).toHaveAttribute("data-status", "error");
  await expect(page.locator(".field-error")).toHaveCount(3);
  await expect(page.locator("#contact-name")).toBeFocused();
  await page.locator("#contact-name").fill("策展人");
  await page.locator("#contact-email").fill("abc");
  await page.getByRole("button", { name: "校验合作意向" }).click();
  await expect(page.locator("#email-error")).toContainText("有效邮箱");
  await page.locator("#contact-email").fill("curator@example.org");
  await page.locator("#contact-message").fill("我们计划在明年春天策划一场关于城市感知的展览，空间约三百平方米，希望讨论新的生成装置。");
  await page.getByRole("button", { name: "校验合作意向" }).click();
  await expect(page.locator(".form-status")).toHaveAttribute("data-status", "submitting");
  await expect(page.locator(".form-status")).toHaveAttribute("data-status", "success");
  await expect(page.locator(".form-status")).toContainText("未向任何服务器发送");
  expect(submissions).toEqual([]);
  await page.screenshot({ path: evidence("contact-success.png"), animations: "disabled" });
});

test("BR-07: all target widths have no horizontal overflow and controls meet touch target floor", async ({ page }) => {
  await openProduction(page);
  await loadAllArtworks(page);
  const results = [];
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.locator("#top").scrollIntoViewIfNeeded();
    await page.waitForTimeout(120);
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
    expect(dimensions.document).toBeLessThanOrEqual(width);
    expect(dimensions.body).toBeLessThanOrEqual(width);
    const tooSmall = await page.locator("button:visible, a:visible, select:visible").evaluateAll((elements) => elements.filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && (rect.width < 44 || rect.height < 44);
    }).map((element) => ({ tag: element.tagName, text: element.textContent?.trim().slice(0, 30), rect: element.getBoundingClientRect().toJSON() })));
    expect(tooSmall).toEqual([]);
    results.push({ width, ...dimensions, pass: true });
    if (width === 390) await page.screenshot({ path: evidence("mobile-dark.png"), fullPage: true, animations: "disabled" });
    if (width === 768 || width === 1024) await page.screenshot({ path: evidence(`responsive-${width}.png`), fullPage: true, animations: "disabled" });
  }
  await writeFile(evidence("responsive.json"), JSON.stringify({ results, threshold: "document and body scrollWidth <= innerWidth; visible controls >= 44×44 CSS px", pass: true }, null, 2) + "\n");
});

test("BR-08: semantic landmarks, labels and in-page navigation targets are complete", async ({ page }) => {
  await openProduction(page);
  await expect(page.locator("main")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "主导航" })).toBeVisible();
  const brokenAnchors = await page.locator('a[href^="#"]').evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute("href")!).filter((href) => href !== "#" && !document.querySelector(href)));
  expect(brokenAnchors).toEqual([]);
  await page.getByRole("link", { name: "进入作品现场" }).click();
  expect(page.url()).toContain("#works");
  await page.getByRole("link", { name: "展览", exact: true }).click();
  expect(page.url()).toContain("#exhibitions");
  await page.getByRole("link", { name: "联系", exact: true }).click();
  expect(page.url()).toContain("#contact");
  await expect(page.locator("label[for='contact-email']")).toHaveText("联系邮箱");
});

test("QUANT-01: Canvas averages at least 50 FPS over a real five-second rAF sample", async ({ page }) => {
  await openProduction(page);
  await expect(page.locator("canvas.flow-canvas")).toHaveAttribute("data-raf-active", "true");
  await page.waitForTimeout(500);
  const measurement = await page.evaluate(() => new Promise<{ frames: number; elapsedMs: number; averageFps: number }>((resolve) => {
    let frames = 0;
    let start = 0;
    const tick = (time: number) => {
      if (!start) start = time;
      frames += 1;
      if (time - start >= 5000) resolve({ frames, elapsedMs: time - start, averageFps: (frames - 1) * 1000 / (time - start) });
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
  expect(measurement.averageFps).toBeGreaterThanOrEqual(50);
  await writeFile(evidence("performance.json"), JSON.stringify({ sample: "Chromium requestAnimationFrame; 1440×1000; headless desktop", ...measurement, thresholdFps: 50, pass: measurement.averageFps >= 50 }, null, 2) + "\n");
});
