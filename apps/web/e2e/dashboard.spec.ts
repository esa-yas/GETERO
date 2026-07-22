import { test, expect } from "@playwright/test";

/**
 * Executive dashboard smoke and layout checks.
 */
test.describe("Dashboard", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dashboard");
  });

  test("renders page title and description", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
    await expect(page.getByText(/executive snapshot/i)).toBeVisible();
  });

  test("displays KPI cards with revenue and pipeline metrics", async ({ page }) => {
    await expect(page.getByText(/monthly revenue/i)).toBeVisible();
    await expect(page.getByText(/open pipeline/i)).toBeVisible();
    await expect(page.getByText(/active projects/i)).toBeVisible();
    await expect(page.getByText(/learning completion/i)).toBeVisible();
  });

  test("shows revenue and headcount chart sections", async ({ page }) => {
    await expect(page.getByText(/revenue & pipeline/i)).toBeVisible();
    await expect(page.getByText(/people movement/i)).toBeVisible();
  });

  test("task list and quick actions are present", async ({ page }) => {
    await expect(page.getByText(/my tasks/i)).toBeVisible();
    await expect(page.getByText(/quick actions/i)).toBeVisible();
  });

  test("activity feed lists recent workspace events", async ({ page }) => {
    await expect(page.getByText(/activity feed/i)).toBeVisible();
  });

  test("priority projects section highlights delivery status", async ({ page }) => {
    await expect(page.getByText(/priority projects/i)).toBeVisible();
  });

  test("sidebar navigation links to core modules", async ({ page }) => {
    const sidebar = page.locator("aside, nav").first();
    await expect(sidebar.getByRole("link", { name: /crm/i })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: /projects/i })).toBeVisible();
    await expect(sidebar.getByRole("link", { name: /hr/i })).toBeVisible();
  });
});

test.describe("Dashboard — navigation", () => {
  test("quick action navigates to AI assistant", async ({ page }) => {
    await page.goto("/dashboard");
    const aiLink = page.getByRole("link", { name: /ai assistant|ask ai/i }).first();
    if (await aiLink.isVisible()) {
      await aiLink.click();
      await expect(page).toHaveURL(/\/ai/);
    }
  });
});
