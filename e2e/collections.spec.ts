import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
});

test("/collections shows products and filters by category", async ({ page }) => {
  await page.goto("/collections");
  await expect(page.getByRole("heading", { name: /Curated Collections/i, level: 1 })).toBeVisible();
  const initialCount = await page.getByRole("listitem").count();
  expect(initialCount).toBeGreaterThan(5);

  // The FilterCheckbox for Wine: label wraps an input with id="cat-WINE".
  // Use .click() (not .check()) because React controls the checked state
  // and Playwright's .check() verification fires before the re-render completes.
  await page.getByLabel(/^Wine/).click();
  await page.waitForURL(/category=WINE/);
  const wineCount = await page.getByRole("listitem").count();
  expect(wineCount).toBeGreaterThan(0);
  expect(wineCount).toBeLessThanOrEqual(initialCount);
});

test("clicking a product card navigates to /c/[slug]", async ({ page }) => {
  await page.goto("/collections");
  await page.getByRole("listitem").first().getByRole("link").click();
  await expect(page).toHaveURL(/\/c\/[a-z0-9-]+/);
});
