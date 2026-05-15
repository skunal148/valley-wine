import { test, expect } from "@playwright/test";

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "vws_age_ok", value: "1", domain: "localhost", path: "/" }]);
});

test("home renders hero + featured + visit sections", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Hand-picked/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Explore collections/i })).toHaveAttribute(
    "href",
    "/collections",
  );
  await expect(page.getByText(/Featured bottles/i)).toBeVisible();
  await expect(
    page
      .getByRole("main")
      .getByText(/380 N Main St/i)
      .first(),
  ).toBeVisible();
});
