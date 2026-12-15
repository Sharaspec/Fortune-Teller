import { defineConfig, devices } from "@playwright/test";
// Chromium only (preinstalled). iPhone and Android are emulated: viewport, touch, user agent, device scale.
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 45_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://127.0.0.1:4173", trace: "off", screenshot: "off", serviceWorkers: "block" },
  projects: [
    { name: "iphone", use: { ...devices["iPhone 13"], browserName: "chromium", defaultBrowserType: "chromium" } },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: "npm run build:e2e && node tests/e2e/server.ts dist-e2e 4173", url: "http://127.0.0.1:4173/", reuseExistingServer: true, timeout: 120_000 },
});
