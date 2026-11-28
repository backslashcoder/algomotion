import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // `next build` occasionally stops once to print an upgrade notice; a single retry continues
    command: `(npm run build || npm run build) && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    // inlined at build time; the Web3Forms request itself is intercepted in the tests
    env: { NEXT_PUBLIC_WEB3FORMS_KEY: "test-access-key" },
    timeout: 240_000,
  },
});
