import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

// Root of the project (two levels up from e2e/_fixtures/).
const PROJECT_ROOT = resolve(__dirname, "../../");

/**
 * Seeds the test admin idempotently. Safe to call from beforeAll in any spec.
 */
export function seedTestAdmin(email = "admin@vws.test") {
  execFileSync("npx", ["tsx", "prisma/seed.ts"], {
    cwd: PROJECT_ROOT,
    env: { ...process.env, SEED_ADMIN_EMAIL: email },
    stdio: "inherit",
  });
}
