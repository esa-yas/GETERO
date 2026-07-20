import { test, expect } from "@playwright/test";

test.describe("Getero smoke", () => {
  test("landing page renders brand", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Getero/i })).toBeVisible();
  });

  test("login page is reachable", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
  });
});
