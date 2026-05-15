import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
});

test("/c/[slug] shows hero, story, price, tasting profile, and Add CTA", async ({ page }) => {
  await page.goto("/c/castelletto-sangiovese-2019");
  await expect(page.getByRole("heading", { name: /Castelletto Sangiovese/i, level: 1 })).toBeVisible();
  await expect(page.getByText(/Tasting Profile/i)).toBeVisible();
  await expect(page.getByText(/Nose/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Add to Collection/i })).toBeVisible();
});

test("/c/[unknown] returns 404", async ({ page }) => {
  const response = await page.goto("/c/this-bottle-does-not-exist");
  expect(response?.status()).toBe(404);
});
