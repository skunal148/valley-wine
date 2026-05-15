import { test } from "@playwright/test";
import { injectAxe, checkA11y } from "axe-playwright";

const PAGES = [
  "/",
  "/visit",
  "/heritage",
  "/privacy",
  "/terms",
  "/collections",
  "/c/castelletto-sangiovese-2019",
];

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
});

for (const path of PAGES) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path);
    await injectAxe(page);
    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
      axeOptions: { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } },
    });
  });
}
