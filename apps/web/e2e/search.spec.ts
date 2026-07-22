import { test, expect } from "@playwright/test";

/**
 * Global search e2e stubs across CRM, projects, education, and files.
 */
test.describe("Search", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/search");
  });

  test("renders search page with input placeholder", async ({ page }) => {
    await expect(page.getByRole("heading", { name: /^search$/i })).toBeVisible();
    await expect(page.getByPlaceholder(/type to search everything/i)).toBeVisible();
  });

  test("empty state prompts user to start typing", async ({ page }) => {
    await expect(page.getByText(/start typing to search/i)).toBeVisible();
  });

  test("typing a customer name returns CRM results", async ({ page }) => {
    const input = page.getByPlaceholder(/type to search everything/i);
    await input.fill("Harbor");
    await expect(page.getByText(/result.*for.*harbor/i)).toBeVisible();
    await expect(page.getByText(/harbor logistics/i)).toBeVisible();
    await expect(page.getByText(/^customer$/i)).toBeVisible();
  });

  test("typing a project name returns project hits", async ({ page }) => {
    const input = page.getByPlaceholder(/type to search everything/i);
    await input.fill("HRIS");
    await expect(page.getByText(/HRIS migration/i)).toBeVisible();
  });

  test("typing a course title returns education hits", async ({ page }) => {
    const input = page.getByPlaceholder(/type to search everything/i);
    await input.fill("CRM mastery");
    await expect(page.getByText(/enterprise crm mastery/i)).toBeVisible();
  });

  test("no-match query shows zero results message", async ({ page }) => {
    const input = page.getByPlaceholder(/type to search everything/i);
    await input.fill("zzzznonexistentquery999");
    await expect(page.getByText(/0 results/i)).toBeVisible();
  });

  test("result links navigate to module pages", async ({ page }) => {
    const input = page.getByPlaceholder(/type to search everything/i);
    await input.fill("Harbor");
    await page.getByRole("link", { name: /harbor/i }).first().click();
    await expect(page).toHaveURL(/\/crm/);
  });
});

test.describe("Search — command palette shortcut", () => {
  test("topbar search affordance exists on dashboard", async ({ page }) => {
    await page.goto("/dashboard");
    const searchTrigger = page.getByRole("button", { name: /search/i }).or(
      page.getByPlaceholder(/search/i),
    );
    await expect(searchTrigger.first()).toBeVisible();
  });
});
