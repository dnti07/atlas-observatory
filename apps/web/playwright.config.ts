import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "atlas.spec.ts",
  workers: 1,
  timeout: 90000,
  projects: (process.env.CI
    ? (["chromium", "webkit", "firefox"] as const)
    : (["chromium"] as const)
  ).map((browserName) => ({ name: browserName, use: { browserName } })),
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:8091/atlas-observatory/",
    launchOptions: { executablePath: process.env.CHROME },
  },
});
