import { defineConfig } from "@playwright/test";

const port = Number(process.env.PORT || 8401);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: ".",
  testMatch: "portfolio.spec.ts",
  timeout: 45000,
  expect: { timeout: 8000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"], ["json", { outputFile: "../verification/playwright-report.json" }]],
  outputDir: "../verification/test-results",
  use: {
    baseURL,
    viewport: { width: 1440, height: 1000 },
    colorScheme: "dark",
    actionTimeout: 10000,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run preview -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
