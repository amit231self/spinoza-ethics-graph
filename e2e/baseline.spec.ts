import { expect, test } from "@playwright/test";

test("the Ethica shell loads with a title, landmark, and placeholder panes", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Ethica — Spinoza's Ethics, connected");
  await expect(page.getByRole("heading", { level: 1, name: "Ethica" })).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("region", { name: "Proof graph" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Reading panel" })).toBeVisible();
  await expect(page.getByText("Spinoza’s Ethics, connected")).toBeVisible();
});
