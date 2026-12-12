import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testIgnore: "**/legacy/**",
  fullyParallel: true,
  // Dense SVG sampling is CPU-heavy; keep shared-machine runs bounded.
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:4326",
    // Bundled Chromium by default. Set PLAYWRIGHT_USE_CHROME=1 to run
    // against installed Google Chrome instead.
    channel: process.env.PLAYWRIGHT_USE_CHROME ? "chrome" : undefined,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 13"], browserName: "chromium" } },
  ],
  webServer: {
    command: "npm run preview -- --ignore-lock --host 127.0.0.1 --port 4326",
    url: "http://127.0.0.1:4326",
    reuseExistingServer: !process.env.CI,
  },
});
