import { expect, test, type Page } from "@playwright/test";

const control = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const path = (page: Page) => page.getByRole("navigation", { name: "Recent path" }).getByRole("button");
const notice = (page: Page) => page.getByRole("status").filter({ hasText: "Unknown reference" });
const trailStatus = (page: Page) => page.getByRole("region", { name: "Guided trails" }).getByRole("status");
const historyLength = (page: Page) => page.evaluate(() => history.length);
const pathIds = (page: Page) => path(page).evaluateAll((buttons) => buttons.map((button) => button.getAttribute("data-path-node-id")));

async function expectPath(page: Page, ids: string[]) {
  await expect.poll(() => pathIds(page)).toEqual(ids);
}

async function expectFocus(page: Page, id: string) {
  const graphNode = page.locator(`[data-role="focus"][data-node-id="${id}"]`);
  await expect(graphNode).toBeVisible();
  expect(new URL(page.url()).searchParams.get("node")).toBe(id);

  const readingRegion = page.getByRole("region", { name: "Reading panel" });
  const splitView = await readingRegion.isVisible();
  const readingPanel = splitView ? readingRegion : page.getByRole("tabpanel", { name: "Text", exact: true });
  if (!splitView) await page.getByRole("tab", { name: "Text", exact: true }).click();
  await expect(readingPanel).toBeVisible();
  await expect(readingPanel.locator(".reading-pane__ref")).toHaveText(id.replace("-", " "));

  if (!splitView) {
    await page.getByRole("tab", { name: "Graph", exact: true }).click();
    await expect(graphNode).toBeVisible();
  }
}

async function searchFor(page: Page, id: string) {
  const search = page.getByRole("combobox", { name: "Search the Ethics" });
  await search.fill(id);
  await expect(page.getByRole("option")).toContainText(id);
  await search.press("Enter");
  await expectFocus(page, id);
}

test("a direct link restores its node and non-default depth after reload", async ({ page }) => {
  await page.goto("/?node=II-P7&depth=2");
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expectFocus(page, "II-P7");
    await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-depth="2"]').first()).toBeVisible();
  }
});

test("a shared URL restores trail progress and disabled Parts on reload", async ({ page }) => {
  await page.goto("/?node=II-P7&trail=mind-and-body&step=2&hide=II,IV");
  for (const reload of [false, true]) {
    if (reload) await page.reload();
    await expectFocus(page, "II-P7");
    await expect(trailStatus(page)).toContainText("Step 2 of 5");
    await expect(control(page, "Part II")).toHaveAttribute("aria-pressed", "false");
    await expect(control(page, "Part IV")).toHaveAttribute("aria-pressed", "false");
    await expect(control(page, "Part I")).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-node-id][data-part="II"]')).toHaveCount(1);
  }
});

test("an unknown reference is canonicalized, announced, and cleared after navigating", async ({ page }) => {
  await page.goto("/?node=missing&trail=mind-and-body&step=2");
  await expect(page).toHaveURL(/\?node=I-P11$/);
  await expectFocus(page, "I-P11");
  await expect(notice(page)).toHaveText(/Unknown reference.*missing.*Showing I-P11/);
  await expect(trailStatus(page)).toHaveCount(0);
  await expectPath(page, ["I-P11"]);
  await searchFor(page, "I-P7");
  await expect(notice(page)).toHaveCount(0);
});

test("a missing node uses the canonical default without a warning", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\?node=I-P11$/);
  await expectFocus(page, "I-P11");
  await expect(notice(page)).toHaveCount(0);
  await expectPath(page, ["I-P11"]);
});

test("each focus change pushes once; Back and Forward restore that entry's view", async ({ page }) => {
  await page.goto("/?node=I-P11");
  await expectFocus(page, "I-P11");
  const before = await historyLength(page);
  await searchFor(page, "I-P7");
  expect(await historyLength(page)).toBe(before + 1);
  await control(page, "Depth 2").click();
  await control(page, "Part IV").click();
  expect(await historyLength(page)).toBe(before + 1);
  await searchFor(page, "I-P6");
  expect(await historyLength(page)).toBe(before + 2);

  await page.goBack();
  await expectFocus(page, "I-P7");
  await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
  await expect(control(page, "Part IV")).toHaveAttribute("aria-pressed", "false");
  await page.goBack();
  await expectFocus(page, "I-P11");
  await expect(control(page, "Depth 1")).toHaveAttribute("aria-pressed", "true");
  await expect(control(page, "Part IV")).toHaveAttribute("aria-pressed", "true");
  await page.goForward();
  await expectFocus(page, "I-P7");
  await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
  await expect(control(page, "Part IV")).toHaveAttribute("aria-pressed", "false");
  expect(await historyLength(page)).toBe(before + 2);
  await expectPath(page, ["I-P11", "I-P7", "I-P6"]);
  await expect(path(page).nth(1)).toHaveAttribute("aria-current", "true");
});

test("history buttons and route chips show how each stop was reached", async ({ page }) => {
  await page.goto("/?node=I-P11");
  await expectFocus(page, "I-P11");
  const back = page.getByRole("button", { name: "Go back in history" });
  const forward = page.getByRole("button", { name: "Go forward in history" });
  await expect(back).toBeDisabled();
  await expect(forward).toBeDisabled();
  await expect(page.locator('[data-previous="true"]')).toHaveCount(0);

  const start = path(page).first();
  await expect(start).toHaveAttribute("data-via", "start");
  await expect(start).toContainText("Start");
  await expect(start).toContainText("I P11");
  await expect(start).toContainText("God, or substance");

  await page.locator('[data-node-id="I-P7"][data-role="up"]').first().click();
  await expectFocus(page, "I-P7");
  await expectPath(page, ["I-P11", "I-P7"]);
  const proofChip = path(page).nth(1);
  await expect(proofChip).toHaveAttribute("data-via", "proof");
  await expect(proofChip).toContainText("via proof");
  await expect(proofChip).toContainText("I P7");
  await expect(proofChip).toContainText("Existence belongs to the nature of substances.");
  await expect(back).toBeEnabled();
  await expect(forward).toBeDisabled();
  const previous = page.locator('[data-node-id="I-P11"][data-previous="true"]');
  await expect(previous).toBeVisible();
  await expect(previous).toContainText("Previous");

  await back.click();
  await expectFocus(page, "I-P11");
  await expect(back).toBeDisabled();
  await expect(forward).toBeEnabled();
  await forward.click();
  await expectFocus(page, "I-P7");
  await expect(back).toBeEnabled();
  await expect(forward).toBeDisabled();
  await expect(previous).toBeVisible();
});

test("the recent path recalls stops by keyboard, caps at eight, and skips consecutive duplicates", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/?node=I-P11");
  for (const id of ["I-P7", "I-P6", "I-P7"]) await searchFor(page, id);
  await expectPath(page, ["I-P11", "I-P7", "I-P6", "I-P7"]);
  await expect(path(page).last()).toHaveAttribute("aria-current", "true");
  await expect(path(page).nth(1)).not.toHaveAttribute("aria-current", "true");

  const before = await historyLength(page);
  await path(page).first().press("Enter");
  await expectFocus(page, "I-P11");
  await expectPath(page, ["I-P11", "I-P7", "I-P6", "I-P7", "I-P11"]);
  expect(await historyLength(page)).toBe(before + 1);
  await path(page).last().press("Space");
  await expect(path(page)).toHaveCount(5);
  expect(await historyLength(page)).toBe(before + 1);

  for (const id of ["I-P2", "I-P3", "I-P4", "I-P5"]) await searchFor(page, id);
  await expectPath(page, ["I-P7", "I-P6", "I-P7", "I-P11", "I-P2", "I-P3", "I-P4", "I-P5"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await page.reload();
  await expectFocus(page, "I-P5");
  await expectPath(page, ["I-P5"]);
});

test("Back restores the previous trail step and recalling a stop exits the trail", async ({ page }) => {
  await page.goto("/?node=I-P11&depth=2&hide=IV");
  await control(page, "The Geometrical Method").click();
  await expectFocus(page, "I-D3");
  await expect(trailStatus(page)).toContainText("Step 1 of 5");
  await control(page, "Next").click();
  await expectFocus(page, "I-P2");
  await expect(trailStatus(page)).toContainText("Step 2 of 5");
  await page.goBack();
  await expectFocus(page, "I-D3");
  await expect(trailStatus(page)).toContainText("Step 1 of 5");
  await expect(control(page, "Previous")).toBeDisabled();
  await expectPath(page, ["I-P11", "I-D3", "I-P2"]);
  await page.goForward();
  await expectFocus(page, "I-P2");
  await expect(trailStatus(page)).toContainText("Step 2 of 5");

  const before = await historyLength(page);
  await path(page).first().press("Enter");
  await expectFocus(page, "I-P11");
  await expect(trailStatus(page)).toHaveCount(0);
  await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
  await expect(control(page, "Part IV")).toHaveAttribute("aria-pressed", "false");
  await expect(page).toHaveURL(/\?node=I-P11&depth=2&hide=IV$/);
  expect(await historyLength(page)).toBe(before + 1);
});
