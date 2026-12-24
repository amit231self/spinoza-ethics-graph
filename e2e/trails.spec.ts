import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import type { Trail } from "../src/lib/types";

const trails: Trail[] = JSON.parse(readFileSync(new URL("../src/data/trails.json", import.meta.url), "utf8"));

const geometry = trails[0];
const trailBar = (page: Page) => page.getByRole("region", { name: "Guided trails" });
const trailButton = (page: Page, name: string) => trailBar(page).getByRole("button", { name, exact: true });
const reading = (page: Page) => page.getByRole("region", { name: "Reading panel" });
const graphFocus = (page: Page, id: string) => page.locator(`[data-role="focus"][data-node-id="${id}"]`);
const historyLength = (page: Page) => page.evaluate(() => history.length);
const params = (page: Page) => new URL(page.url()).searchParams;

async function expectTrailStep(page: Page, trail: Trail, step: number) {
  const { nodeId, prompt } = trail.stops[step - 1];
  await expect(graphFocus(page, nodeId)).toBeVisible();
  await expect(trailBar(page).getByRole("status")).toContainText(`Step ${step} of ${trail.stops.length}`);
  await expect(trailBar(page).getByRole("status")).toContainText(prompt);
  expect(params(page).get("node")).toBe(nodeId);
  expect(params(page).get("trail")).toBe(trail.id);
  expect(params(page).get("step")).toBe(String(step));
  expect(params(page).has("trailComplete")).toBe(false);
}

const expectGeometryStep = (page: Page, step: number) => expectTrailStep(page, geometry, step);

async function expectFreeExploration(page: Page, nodeId: string) {
  await expect(graphFocus(page, nodeId)).toBeVisible();
  await expect(trailButton(page, geometry.title)).toBeVisible();
  await expect(trailBar(page).getByRole("status")).toHaveCount(0);
  expect(params(page).get("node")).toBe(nodeId);
  for (const key of ["trail", "step", "trailComplete"]) expect(params(page).has(key)).toBe(false);
}

test("offers all four trail purposes and opens the first geometrical stop by keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(trailBar(page).getByRole("button")).toHaveCount(4);
  for (const { title, purpose } of trails) {
    await expect(trailButton(page, title)).toBeVisible();
    await expect(trailBar(page).getByText(purpose, { exact: true })).toBeVisible();
  }

  const before = await historyLength(page);
  await trailButton(page, "The Geometrical Method").press("Enter");
  await expectGeometryStep(page, 1);
  expect(await historyLength(page)).toBe(before + 1);
  await expect(trailBar(page).getByRole("heading", { name: geometry.title })).toBeFocused();
  await expect(reading(page).getByRole("heading", { name: "Part I Definition III", exact: true })).toBeVisible();
  await expect(reading(page)).toContainText("By substance, I mean that which is in itself");
  await expect(trailButton(page, "Previous")).toBeDisabled();
  await page.goBack();
  await expectFreeExploration(page, "I-P11");
});

test("Next and Previous update the passage and add one entry each; Back and Forward do not add entries", async ({ page }) => {
  await page.goto("/");
  await trailButton(page, geometry.title).click();
  await expectGeometryStep(page, 1);
  const before = await historyLength(page);

  await trailButton(page, "Next").click();
  await expectGeometryStep(page, 2);
  await expect(reading(page).getByRole("heading", { name: "Part I Proposition II", exact: true })).toBeVisible();
  expect(await historyLength(page)).toBe(before + 1);

  await trailButton(page, "Previous").click();
  await expectGeometryStep(page, 1);
  expect(await historyLength(page)).toBe(before + 2);
  await expect(trailButton(page, "Previous")).toBeDisabled();

  await page.goBack();
  await expectGeometryStep(page, 2);
  expect(await historyLength(page)).toBe(before + 2);
  await page.goForward();
  await expectGeometryStep(page, 1);
  expect(await historyLength(page)).toBe(before + 2);
});

test("Next on the final step completes the trail, and Explore freely keeps the final passage", async ({ page }) => {
  await page.goto("/");
  await trailButton(page, geometry.title).click();
  const total = geometry.stops.length;
  const final = geometry.stops[total - 1].nodeId;
  for (let step = 2; step <= total; step += 1) {
    await trailButton(page, "Next").click();
    await expectGeometryStep(page, step);
  }
  await trailButton(page, "Next").click();
  await expect(trailBar(page).getByRole("status")).toContainText("Trail complete.");
  await expect(graphFocus(page, final)).toBeVisible();
  expect(params(page).get("trailComplete")).toBe("1");

  await trailButton(page, "Explore freely").press("Space");
  await expectFreeExploration(page, final);
  await expect(reading(page).getByRole("heading", { name: "Part I Proposition XI", exact: true })).toBeVisible();
  await page.goBack();
  await expect(trailButton(page, "Explore freely")).toBeVisible();
  await expect(graphFocus(page, final)).toBeVisible();
});

for (const id of ["emotions", "freedom"]) {
  test(`${id}: visits all six passages before completing and keeps the last passage on exit`, async ({ page }) => {
    const trail = trails.find((item) => item.id === id)!;
    expect(trail.stops).toHaveLength(6);
    await page.goto("/");
    await trailButton(page, trail.title).click();
    const ref = reading(page).locator(".reading-pane__ref");
    for (const [index, stop] of trail.stops.entries()) {
      if (index > 0) await trailButton(page, "Next").click();
      await expectTrailStep(page, trail, index + 1);
      await expect(ref).toHaveText(stop.nodeId.replace("-", " "));
    }

    const final = trail.stops[5].nodeId;
    await trailButton(page, "Next").click();
    await expect(trailBar(page).getByRole("status")).toContainText("Trail complete.");
    await expect(graphFocus(page, final)).toBeVisible();
    await trailButton(page, "Explore freely").click();
    await expectFreeExploration(page, final);
    await expect(ref).toHaveText(final.replace("-", " "));
  });
}

test("keeps depth and filters across a Part boundary and restores the shared step after reload", async ({ page }) => {
  await page.goto("/?depth=2&hide=II&view=reader");
  await trailButton(page, "Mind and Body").click();
  await expect(graphFocus(page, "I-A4")).toBeVisible();
  await trailButton(page, "Next").click();
  await expect(graphFocus(page, "II-P7")).toBeVisible();
  await expect(page.locator('[data-node-id][data-part="II"]')).toHaveCount(1);
  const before = await historyLength(page);
  await page.reload();
  await expect(graphFocus(page, "II-P7")).toBeVisible();
  await expect(trailBar(page).getByRole("status")).toContainText("Step 2 of 5");
  await expect(page.getByRole("button", { name: "Depth 2", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Part II", exact: true })).toHaveAttribute("aria-pressed", "false");
  expect(params(page).get("view")).toBe("reader");
  expect(await historyLength(page)).toBe(before);
});

test("drops invalid trail parameters without overriding the requested node", async ({ page }) => {
  await page.goto("/?node=I-P7&trail=geometrical-method&step=99&trailComplete=1");
  await expect(page).toHaveURL(/\?node=I-P7$/);
  await expectFreeExploration(page, "I-P7");
});

for (const method of ["graph", "search", "citation", "connection"] as const) {
  test(`leaves the trail when selecting a passage by ${method}`, async ({ page }) => {
    await page.goto(`/?trail=${geometry.id}&step=${geometry.stops.length}`);
    await expectGeometryStep(page, geometry.stops.length);
    if (method === "graph") {
      await page.getByRole("button", { name: "Fit graph", exact: true }).click();
      await page.locator('[data-role="up"][data-node-id="I-P7"]').click();
    } else if (method === "search") {
      const search = page.getByRole("combobox", { name: "Search the Ethics" });
      await search.fill("I P7");
      await expect(page.getByRole("option").first()).toContainText("I-P7");
      await search.press("Enter");
    } else if (method === "citation") {
      await reading(page).locator('[data-section-kind="proof"]')
        .getByRole("button", { name: /^Prop\. vii\. — Go to Part I Proposition VII/ }).click();
    } else {
      await reading(page).getByRole("region", { name: /^Depends on / })
        .getByRole("button", { name: /I P7.*Proof reference/ }).click();
    }
    await expectFreeExploration(page, "I-P7");
  });
}
