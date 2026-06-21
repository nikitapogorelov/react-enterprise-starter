import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("authenticates and loads the dashboard", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Monthly active users")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("searches users and opens user details", async ({ page }) => {
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Users" }).click();
  await page.getByRole("searchbox", { name: "Search" }).fill("Avery");
  await expect(page.getByText("avery.chen1@example.com")).toBeVisible();
  await page.getByRole("link", { name: "View" }).first().click();
  await expect(page.getByRole("heading", { name: "Avery Chen" })).toBeVisible();
});

test("persists settings and theme preference", async ({ page }) => {
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Settings" }).click();
  await page.getByLabel("Color theme").selectOption("dark");
  await page.getByRole("checkbox", { name: /Product updates/ }).check();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Settings saved")).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
