import { test, expect } from "@playwright/test";

/**
 * Authentication flows for Getero web.
 * Uses demo credentials with offline fallback when API is unavailable.
 */
test.describe("Login", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("renders sign-in form with brand and fields", async ({ page }) => {
    await expect(page.getByRole("link", { name: "Getero" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /sign in/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
  });

  test("prefills demo credentials", async ({ page }) => {
    await expect(page.locator("#email")).toHaveValue("admin@getero.local");
    await expect(page.locator("#password")).not.toHaveValue("");
  });

  test("shows validation when fields are cleared", async ({ page }) => {
    await page.locator("#email").fill("");
    await page.locator("#password").fill("");
    await page.getByRole("button", { name: /sign in/i }).click();
    // HTML5 required validation prevents navigation
    await expect(page).toHaveURL(/\/login/);
  });

  test("submits and lands on dashboard", async ({ page }) => {
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });

  test("register link is reachable", async ({ page }) => {
    await page.getByRole("link", { name: /create an organization/i }).click();
    await expect(page).toHaveURL(/\/register/);
  });
});

test.describe("Login — session persistence", () => {
  test("authenticated user can revisit dashboard without re-login", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/dashboard/, { timeout: 15_000 });

    await page.goto("/crm");
    await expect(page.getByRole("heading", { name: /crm/i })).toBeVisible();

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });
});
