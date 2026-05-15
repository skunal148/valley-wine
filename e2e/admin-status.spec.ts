import { test, expect } from "@playwright/test";
import { adminSessionCookie } from "./_fixtures/admin-session";
import { seedTestAdmin } from "./_fixtures/seed-admin";

test.beforeAll(() => seedTestAdmin());

test("staff confirms a reservation and the badge updates", async ({ browser, request }) => {
  // Create a reservation via the public API
  const body = {
    productSlug: "castelletto-sangiovese-2019",
    customerName: "E2E Confirm",
    email: `confirm+${Date.now()}@example.com`,
    phone: "(203) 555-0100",
    pickupWindow: "tomorrow",
  };
  const res = await request.post("/api/reservations", { data: body });
  const { id } = await res.json();

  // Open detail page with admin session (also set age-ok to bypass the gate)
  const context = await browser.newContext();
  await context.addCookies([
    await adminSessionCookie("admin@vws.test"),
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
  const page = await context.newPage();
  await page.goto(`/admin/r/${id}`);
  await expect(page.getByText(/Pending/i).first()).toBeVisible();

  await page.getByRole("button", { name: /^Confirm$/ }).click();
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(/Confirmed/i).first()).toBeVisible();
  await context.close();
});
