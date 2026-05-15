import { test } from "@playwright/test";
import { injectAxe, checkA11y } from "axe-playwright";
import { adminSessionCookie } from "./_fixtures/admin-session";
import { seedTestAdmin } from "./_fixtures/seed-admin";

const PAGES = ["/admin/login", "/admin"];

test.beforeAll(() => seedTestAdmin());

for (const path of PAGES) {
  test(`axe (admin): ${path}`, async ({ browser }) => {
    const context = await browser.newContext();
    if (path !== "/admin/login") {
      await context.addCookies([await adminSessionCookie("admin@vws.test")]);
    }
    const page = await context.newPage();
    await page.goto(path);
    await injectAxe(page);
    await checkA11y(page, undefined, {
      detailedReport: true,
      axeOptions: { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } },
    });
    await context.close();
  });
}
