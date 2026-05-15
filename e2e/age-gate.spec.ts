import { test, expect } from "@playwright/test";

test("age gate appears on first visit and disappears after confirm", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: /are you 21/i });
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: /yes, i am/i }).click();
  await expect(dialog).toBeHidden();
});

test("age gate does not appear on subsequent visits", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto("/");
  await page.getByRole("button", { name: /yes, i am/i }).click();
  await page.reload();
  await expect(page.getByRole("dialog", { name: /are you 21/i })).toHaveCount(0);
});

test("Tab cycles focus between dialog buttons", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto("/");
  await expect(page.getByRole("dialog", { name: /are you 21/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /yes, i am/i })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /no, take me away/i })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /yes, i am/i })).toBeFocused();
});

test("Escape does not dismiss the gate", async ({ page, context }) => {
  await context.clearCookies();
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: /are you 21/i });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
});
