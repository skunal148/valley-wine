import { test, expect } from "@playwright/test";

// The age gate is injected at the root layout level (including /admin routes).
// Set the cookie so it doesn't block interactions in admin tests.
test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
});

test("/admin without session redirects to /admin/login", async ({ page }) => {
  const response = await page.goto("/admin");
  expect(response?.url()).toMatch(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: /Sign in\./i })).toBeVisible();
});

test("/admin/login/check-email page renders correctly", async ({ page }) => {
  // The check-email page is reached after Auth.js processes the magic-link flow.
  // We test it directly since the full flow requires a real SMTP transport.
  await page.goto("/admin/login/check-email");
  await expect(page.getByRole("heading", { name: /A link is on its way/i })).toBeVisible();
});

test("login form shows email field and submit button", async ({ page }) => {
  await page.goto("/admin/login");
  await expect(page.getByLabel(/Admin email/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /Email me a sign-in link/i })).toBeVisible();
});
