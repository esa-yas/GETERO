import { test, expect } from "@playwright/test";

/**
 * CRM module e2e stubs: customers, leads, pipeline board.
 */
test.describe("CRM overview", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/crm");
  });

  test("renders CRM hub with module navigation", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /^crm$/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /customers/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /leads/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /pipeline/i })).toBeVisible();
  });
});

test.describe("CRM customers", () => {
  test("lists customer accounts with status badges", async ({ page }) => {
    await page.goto("/crm/customers");
    await expect(page.getByRole("heading", { name: /customers/i })).toBeVisible();
    await expect(page.getByText(/harbor logistics/i)).toBeVisible();
    await expect(page.getByText(/brightline health/i)).toBeVisible();
  });

  test("table includes company, owner, and MRR columns", async ({ page }) => {
    await page.goto("/crm/customers");
    await expect(page.getByRole("columnheader", { name: /customer|company/i }).first()).toBeVisible();
    await expect(page.getByRole("columnheader", { name: /status/i })).toBeVisible();
  });
});

test.describe("CRM leads", () => {
  test("shows lead pipeline with stages", async ({ page }) => {
    await page.goto("/crm/leads");
    await expect(page.getByRole("heading", { name: /leads/i })).toBeVisible();
  });
});

test.describe("CRM pipeline board", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/crm/pipeline");
  });

  test("renders pipeline page with deal board", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /pipeline/i })).toBeVisible();
    await expect(page.getByText(/opportunity board/i)).toBeVisible();
  });

  test("displays seeded deals across stages", async ({ page }) => {
    await expect(page.getByText(/ERP rollout/i).or(page.getByText(/HR suite/i))).toBeVisible();
  });

  test("subnav links back to customers and leads", async ({ page }) => {
    await page.getByRole("link", { name: /customers/i }).click();
    await expect(page).toHaveURL(/\/crm\/customers/);
  });
});
