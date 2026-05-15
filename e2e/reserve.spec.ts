import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
});

test("happy-path reservation through 3 steps to confirmation", async ({ page }) => {
  // Add to cart first
  await page.goto("/c/castelletto-sangiovese-2019");
  await page.getByRole("button", { name: /Add to Collection/i }).click();
  await page.waitForURL(/\/reserve$/);

  // Step 1
  await expect(page.getByRole("heading", { name: /Hold this bottle/i, level: 1 })).toBeVisible();
  await page.getByLabel(/Your name/i).fill("Test Customer");
  await page.getByLabel(/Email/i).fill(`test+${Date.now()}@example.com`);
  await page.getByLabel(/Phone/i).fill("(203) 555-0100");
  await page.getByRole("button", { name: /Continue/i }).click();

  // Step 2 — SegmentedControl uses role="radio" on each option button
  await page.waitForURL(/\/reserve\/pickup$/);
  await page.getByRole("radio", { name: /Tomorrow/i }).click();
  await page.getByRole("button", { name: /Review/i }).click();

  // Step 3 — review
  await page.waitForURL(/\/reserve\/review$/);
  await expect(page.getByText(/Test Customer/)).toBeVisible();
  await page.getByRole("button", { name: /Confirm reservation/i }).click();

  // Confirmation
  await page.waitForURL(/\/reserve\/confirm\//);
  await expect(page.getByRole("heading", { name: /is yours\./i, level: 1 })).toBeVisible();
});

test("step 1 with invalid email shows inline error", async ({ page }) => {
  // Seed cart by hitting the product detail page first
  await page.goto("/c/castelletto-sangiovese-2019");
  await page.getByRole("button", { name: /Add to Collection/i }).click();
  await page.waitForURL(/\/reserve$/);

  await page.getByLabel(/Your name/i).fill("X");
  await page.getByLabel(/Email/i).fill("not-an-email");
  await page.getByLabel(/Phone/i).fill("(203) 555-0100");
  await page.getByRole("button", { name: /Continue/i }).click();

  // The Field component renders errors with testid `field-error-<id>`
  await expect(page.getByTestId("field-error-email")).toBeVisible();
});

test("dedupes a re-submit within 5 minutes (API)", async ({ request }) => {
  const email = `dupe+${Date.now()}@example.com`;
  const body = {
    productSlug: "castelletto-sangiovese-2019",
    customerName: "Dupe",
    email,
    phone: "(203) 555-0100",
    pickupWindow: "tomorrow",
  };
  const first = await request.post("/api/reservations", { data: body });
  expect(first.status()).toBe(201);
  const second = await request.post("/api/reservations", { data: body });
  expect(second.status()).toBe(200);
  const j1 = await first.json();
  const j2 = await second.json();
  expect(j1.id).toBe(j2.id);
  expect(j2.deduped).toBe(true);
});

test("empty /reserve shows empty state", async ({ browser }) => {
  const context = await browser.newContext();
  await context.addCookies([
    { name: "vws_age_ok", value: "1", domain: "localhost", path: "/" },
  ]);
  const page = await context.newPage();
  await page.goto("/reserve");
  // EmptyCart includes "Pick a bottle first." headline.
  await expect(page.getByText(/Pick a bottle first/i)).toBeVisible({ timeout: 5000 });
  await context.close();
});
