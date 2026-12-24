import { expect, test, type Page } from "@playwright/test";

const search = (page: Page) => page.getByRole("combobox", { name: "Search the Ethics" });
const results = (page: Page) => page.getByRole("listbox", { name: "Search results" });
const options = (page: Page) => results(page).getByRole("option");
const filters = (page: Page) => page.getByRole("group", { name: "Part filters" });
const part = (page: Page, numeral: string) => filters(page).getByRole("button", { name: `Part ${numeral}`, exact: true });
const focus = (page: Page, id: string) => page.locator(`[data-node-id="${id}"][data-role="focus"]`);
const notice = (page: Page) => page.getByRole("status").filter({ hasText: /hidden connections?/ });

async function expectFirstReference(page: Page, id: string) {
  await expect(options(page).first().getByText(id, { exact: true })).toBeVisible();
}

test("finds I-P11 first for each reference variant", async ({ page }) => {
  await page.goto("/?node=II-P7");
  for (const query of ["I P11", "1p11", "IP11", "Part I Proposition 11"]) {
    await search(page).fill(query);
    await expectFirstReference(page, "I-P11");
  }
});

test("searches by type and ranks a matching statement first", async ({ page }) => {
  await page.goto("/?node=II-P7");
  await search(page).fill("axioms");
  await expectFirstReference(page, "I-A1");
  await expect(options(page).first().getByText("axiom", { exact: true })).toBeVisible();
  await search(page).fill("Existence belongs to the nature of substances");
  await expectFirstReference(page, "I-P7");
  await expect(options(page).first()).toContainText("Existence belongs to the nature of substances");
});

test("only the current focus is exempt from a restored Part filter", async ({ page }) => {
  await page.goto("/?node=I-P11&hide=I");
  await search(page).fill("1p11");
  await expectFirstReference(page, "I-P11");
  await search(page).fill("2p7");
  await expectFirstReference(page, "II-P7");
  await search(page).press("Enter");
  await expect(focus(page, "II-P7")).toBeVisible();
  await expect(part(page, "I")).toHaveAttribute("aria-pressed", "false");
  await search(page).fill("1p11");
  await expect(page.getByText("No matching items", { exact: true })).toBeVisible();
  await expect(options(page)).toHaveCount(0);
});

test("finds a distinctive phrase from I-P11's proof and shows a matching snippet", async ({ page }) => {
  await page.goto("/");
  await search(page).fill("non--existence of a square circle");
  const hit = options(page).filter({ has: page.getByText("I-P11", { exact: true }) });
  await expect(hit).toBeVisible();
  await expect(hit.getByText("proposition", { exact: true })).toBeVisible();
  await expect(hit).toContainText("non--existence of a square circle");
});

test("slash, arrows, Enter, and Escape operate the search without moving focus on dismissal", async ({ page }) => {
  await page.goto("/?node=II-P7&depth=2&hide=III");
  await part(page, "II").focus();
  await page.keyboard.press("/");
  await expect(search(page)).toBeFocused();
  await expect(page.getByText("Search by reference, Part, type, or text.")).toBeVisible();
  await page.keyboard.type("Part I");

  const selected = results(page).getByRole("option", { selected: true });
  await page.keyboard.press("ArrowDown");
  await expect(selected.getByText("I-D1", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(selected.getByText("I-D2", { exact: true })).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await expect(selected.getByText("I-D1", { exact: true })).toBeVisible();
  const activeId = await selected.getAttribute("id");
  expect(activeId).toBeTruthy();
  await expect(search(page)).toHaveAttribute("aria-activedescendant", activeId!);
  await page.keyboard.press("Enter");
  await expect(results(page)).toHaveCount(0);
  await expect(focus(page, "I-D1")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Part I Definition I", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/node=I-D1&depth=2&hide=III$/);

  await search(page).fill("I-P11");
  await expectFirstReference(page, "I-P11");
  await page.keyboard.press("Escape");
  await expect(results(page)).toHaveCount(0);
  await expect(search(page)).toBeFocused();
  await expect(focus(page, "I-D1")).toBeVisible();
});

test("blank and unmatched queries replace old results with a clear message", async ({ page }) => {
  await page.goto("/");
  await search(page).click();
  await expect(page.getByText("Search by reference, Part, type, or text.")).toBeVisible();
  await expect(options(page)).toHaveCount(0);
  await search(page).fill("1p11");
  await expectFirstReference(page, "I-P11");
  await search(page).press("ArrowDown");
  await search(page).fill("magenta penguins on Mars");
  await expect(page.getByText("No matching items", { exact: true })).toBeVisible();
  await expect(options(page)).toHaveCount(0);
  await expect(search(page)).not.toHaveAttribute("aria-activedescendant");
  await search(page).fill("");
  await expect(page.getByText("Search by reference, Part, type, or text.")).toBeVisible();
  await expect(page.getByText("No matching items", { exact: true })).toHaveCount(0);
  await expect(options(page)).toHaveCount(0);
});

test("disabling Part I hides its search result and graph prerequisite; Show all restores both", async ({ page }) => {
  await page.goto("/?node=II-P7");
  const prerequisite = page.locator('[data-node-id="I-A4"][data-role="up"]');
  const neighborhood = () => page.locator("[data-instance-key]").evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("data-instance-key")),
  );
  await expect(prerequisite).toBeVisible();
  const before = await neighborhood();
  await expect(filters(page).getByRole("button", { pressed: true })).toHaveCount(5);
  await part(page, "I").click();
  await expect(prerequisite).toHaveCount(0);
  await expect(focus(page, "II-P7")).toBeVisible();
  await expect(notice(page)).toHaveText(/^[1-9]\d* hidden connections? due to Part filters\.$/);
  await part(page, "III").click();

  await search(page).fill("1p11");
  await expect(page.getByText("No matching items", { exact: true })).toBeVisible();
  await expect(options(page)).toHaveCount(0);
  await filters(page).getByRole("button", { name: "Show all Parts", exact: true }).click();
  await expect(filters(page).getByRole("button", { pressed: true })).toHaveCount(5);
  await expect(notice(page)).toHaveCount(0);
  await expect(prerequisite).toBeVisible();
  expect(await neighborhood()).toEqual(before);
  await expect(page).not.toHaveURL(/hide=/);

  await search(page).click();
  await expectFirstReference(page, "I-P11");
  await options(page).first().click();
  await expect(focus(page, "I-P11")).toBeVisible();
  await expect(results(page)).toHaveCount(0);
});

test("a focused item from a disabled Part keeps its graph card and Part accent", async ({ page }) => {
  await page.goto("/?node=I-P11");
  const focused = focus(page, "I-P11");
  const accent = "rgb(168, 107, 18)";
  await expect(focused).toHaveCSS("border-left-color", accent);
  await part(page, "I").click();
  await expect(part(page, "I")).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-node-id][data-part="I"]')).toHaveCount(1);
  await expect(focused).toBeVisible();
  await expect(focused).toHaveAttribute("data-part", "I");
  await expect(focused).toHaveCSS("border-left-color", accent);
  await search(page).fill("Part I");
  await expect(options(page)).toHaveCount(1);
  await expectFirstReference(page, "I-P11");
});
