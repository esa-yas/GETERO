import { test, expect } from "@playwright/test";

/**
 * Billing & subscriptions page e2e stubs.
 */
test.describe("Billing", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/billing");
  });

  test("renders billing page title", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /billing.*subscriptions/i })).toBeVisible();
    await expect(page.getByText(/manage your plan/i)).toBeVisible();
  });

  test("shows MRR and ARR KPI cards", async ({ page }) => {
    await expect(page.getByText(/^MRR$/)).toBeVisible();
    await expect(page.getByText(/^ARR$/)).toBeVisible();
    await expect(page.getByText(/outstanding/i)).toBeVisible();
  });

  test("displays current subscription with plan and seat usage", async ({ page }) => {
    await expect(page.getByText(/current subscription/i)).toBeVisible();
    await expect(page.getByText(/seat usage/i)).toBeVisible();
    await expect(page.getByText(/payment method/i)).toBeVisible();
  });

  test("lists available plans for upgrade comparison", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /^plans$/i })).toBeVisible();
  });

  test("invoice table shows historical billing records", async ({ page }) => {
    await expect(page.getByText(/invoices/i)).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /invoice|number/i }).first()).toBeVisible();
  });

  test("manage payment method button is interactive", async ({ page }) => {
    const btn = page.getByRole("button", { name: /manage payment method/i });
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });
});

test.describe("Billing — plan cards", () => {
  test("enterprise plan highlights included features", async ({ page }) => {
    await page.goto("/billing");
    const enterpriseCard = page.locator("text=Enterprise").first();
    await expect(enterpriseCard).toBeVisible();
  });
});
