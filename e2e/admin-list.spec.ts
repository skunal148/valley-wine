import { test, expect } from "@playwright/test";
import { adminSessionCookie } from "./_fixtures/admin-session";
import { seedTestAdmin } from "./_fixtures/seed-admin";

test.beforeAll(() => seedTestAdmin());

test("/admin lists reservations for an authenticated admin", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addCookies([await adminSessionCookie("admin@vws.test")]);
  const page = await context.newPage();
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: /Reservations/i, level: 1 })).toBeVisible();
  await context.close();
});

test("non-allow-listed email is bounced to /admin/login", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addCookies([await adminSessionCookie("intruder@vws.test")]);
  const page = await context.newPage();
  await page.goto("/admin");
  await page.waitForURL(/\/admin\/login/);
  await context.close();
});
