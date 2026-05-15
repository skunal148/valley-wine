import { defineConfig, devices } from "@playwright/test";
import { config as dotenv } from "dotenv";
import { resolve } from "path";

// Load .env.local into the test-runner process so fixtures can read
// AUTH_SECRET and match whatever the webServer is using. dotenv does not
// override variables that are already set in the OS environment (CI sets them).
dotenv({ path: resolve(__dirname, ".env.local"), override: false });

// The auth secret used by both the webServer and by e2e/_fixtures/admin-session.ts.
// In CI there is no .env.local; the webServer env block below sets the secret and
// the CI runner's process.env picks it up via the dotenv call above (no-op when unset).
// In local dev, .env.local is loaded above, so both layers see the same value.
const AUTH_SECRET = process.env.AUTH_SECRET ?? "test-secret-for-e2e-only";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-safari", use: { ...devices["iPhone 13"] } },
  ],
  webServer: {
    command: "npm run build && npm start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: {
      AUTH_SECRET,
      AUTH_URL: "http://localhost:3000",
      ADMIN_ALLOWED_EMAILS: `admin@vws.test,${process.env.ADMIN_ALLOWED_EMAILS ?? ""}`.replace(
        /,$/,
        "",
      ),
    },
  },
});
