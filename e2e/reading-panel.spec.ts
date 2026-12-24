import { expect, test, type Page } from "@playwright/test";
import type { Corpus, CorpusNode, Segment } from "../src/lib/types";

const panel = (page: Page) => page.getByRole("region", { name: "Reading panel", exact: true });
const source = (page: Page) => panel(page).getByRole("article", { name: "Source text" });
const group = (page: Page, name: string) => panel(page).getByRole("region", { name: new RegExp(`^${name} \\(`) });
const focused = (page: Page, id: string) => page.locator(`[data-node-id="${id}"][data-role="focus"]`);
const text = (segments: Segment[]) => segments.map((segment) => typeof segment === "string" ? segment : segment.text).join("");

async function corpus(page: Page): Promise<Corpus> {
  const response = await page.request.get("/data/ethics.json");
  expect(response.ok()).toBe(true);
  return response.json();
}

async function expectSource(page: Page, item: CorpusNode) {
  await expect(panel(page).getByRole("heading", { name: `Part ${item.part} ${item.printedLabel}`, exact: true })).toBeVisible();
  await expect(panel(page).locator(".reading-pane__ref")).toHaveText(item.ref);
  await expect(panel(page).locator(".reading-pane__type")).toHaveText(item.type);
  const statement = panel(page).locator(".reading-pane__statement");
  await expect(statement).toHaveCount(1);
  expect(await statement.textContent()).toBe(item.statement);
  const sections = source(page).locator("[data-section-kind]");
  await expect(sections).toHaveCount(item.sections.length);
  expect(await sections.locator("h3").allTextContents()).toEqual(item.sections.map(({ label }) => label));
  expect(await sections.locator(".source-text__body").allTextContents()).toEqual(item.sections.map(({ segments }) => text(segments)));
}

async function expectCount(page: Page, title: string, count: number) {
  const section = group(page, title);
  await expect(section.getByRole("heading")).toHaveText(`${title} (${count})`);
  await expect(section.getByRole("button")).toHaveCount(count);
}

const fixture: CorpusNode = {
  id: "I-D1", part: "I", type: "definition", printedLabel: "Definition I", group: "definitions",
  ref: "I D1", sortOrder: 1, statement: "Fixture statement.", text: "Fixture statement.", sections: [],
};

function serveItem(page: Page, item: CorpusNode) {
  return page.route("**/data/ethics.json", (route) => route.fulfill({ json: {
    nodes: [item], edges: [], mentions: [],
    parts: [{ id: "I", roman: "I", title: "Concerning God", propositionCount: 0, colorToken: "part-1" }],
  } }));
}

test.describe("Reading panel with inline citations and connections", () => {
  test("reads a proposition in source order with both alternative proofs", async ({ page }) => {
    const { nodes, parts } = await corpus(page);
    const item = nodes.find(({ id }) => id === "I-P11")!;
    await page.goto("/?node=I-P11");
    await expect(panel(page).getByText(parts.find(({ id }) => id === "I")!.title, { exact: true })).toBeVisible();
    await expectSource(page, item);
    await expect(source(page).getByRole("heading", { name: "Proof", exact: true })).toBeVisible();
    await expect(source(page).getByRole("heading", { name: "Another proof", exact: true })).toHaveCount(2);
  });

  for (const id of ["I-D3", "I-D6"]) {
    test(`reads ${id} without invented sections`, async ({ page }) => {
      const item = (await corpus(page)).nodes.find((node) => node.id === id)!;
      await page.goto(`/?node=${id}`);
      await expectSource(page, item);
      await expect(source(page).getByRole("heading", { name: "Explanation", exact: true })).toHaveCount(id === "I-D6" ? 1 : 0);
      await expect(source(page).getByRole("heading", { name: /proof/i })).toHaveCount(0);
    });
  }

  test("scrolls long source content without moving the graph or the page", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/?node=I-P11");
    await expect(focused(page, "I-P11")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const canvas = page.locator(".graph-viewport");
    const before = await canvas.boundingBox();
    const documentTop = await page.evaluate(() => window.scrollY);
    await panel(page).hover();
    await page.mouse.wheel(0, 480);
    await expect.poll(() => panel(page).evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect(await canvas.boundingBox()).toEqual(before);
    expect(await page.evaluate(() => window.scrollY)).toBe(documentTop);
  });

  for (const method of ["pointer", "Enter"] as const) {
    test(`${method} follows an underlined proof citation and retains the URL depth`, async ({ page }) => {
      await page.goto("/?node=I-P11&depth=2&view=reader");
      const citation = source(page).locator('[data-section-kind="proof"]').getByRole("button", { name: /^Prop\. vii\. — Go to Part I Proposition VII/ });
      await expect(citation).toHaveCSS("text-decoration-line", "underline");
      if (method === "pointer") {
        await citation.click();
      } else {
        await panel(page).focus();
        const buttons = await source(page).getByRole("button").count();
        for (let index = 0; index < buttons; index += 1) {
          await page.keyboard.press("Tab");
          if (await citation.evaluate((button) => button === document.activeElement)) break;
        }
        await expect(citation).toBeFocused();
        await expect(citation).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Enter");
      }
      const title = panel(page).getByRole("heading", { name: "Part I Proposition VII", exact: true });
      await expect(title).toBeFocused();
      await expect(focused(page, "I-P7")).toBeVisible();
      await expect(source(page)).toHaveCount(1);
      const statement = panel(page).locator(".reading-pane__statement");
      await expect(statement).toHaveCount(1);
      await expect(statement).toHaveText("Existence belongs to the nature of substances.");
      await expect(citation).toHaveCount(0);
      await expect(page).toHaveURL(/node=I-P7&depth=2&view=reader$/);
      expect(await panel(page).evaluate((element) => element.scrollTop)).toBe(0);
    });
  }

  test("a note citation navigates without adding a graph edge", async ({ page }) => {
    await page.goto("/?node=II-P10");
    await expect(focused(page, "II-P10")).toBeVisible();
    const pair = page.locator('[data-edge-from="I-P5"][data-edge-to="II-P10"], [data-edge-from="II-P10"][data-edge-to="I-P5"]');
    await expect(pair).toHaveCount(0);
    await source(page).locator('[data-section-kind="note"]').getByRole("button", { name: /^I\.v\. — Go to Part I Proposition V / }).click();
    await expect(focused(page, "I-P5")).toBeVisible();
    await expect(page).toHaveURL(/node=I-P5$/);
    await expect(pair).toHaveCount(0);
    await expect(page.locator('[data-edge-kind]:not([data-edge-kind="proof"], [data-edge-kind="sequence"])')).toHaveCount(0);
    await expect(group(page, "Mentioned in notes").getByRole("button", { name: /II P10.*Cites this item.*Note/ })).toBeVisible();
  });

  test("counts the proposition's proof and sequence connections", async ({ page }) => {
    const { edges, mentions } = await corpus(page);
    await page.goto("/?node=I-P11");
    await expect(group(page, "Depends on").getByRole("button", { name: /I P7.*Proof reference/ })).toBeVisible();
    await expect(group(page, "Leads to").getByRole("button", { name: /I P12.*Sequence reference/ })).toBeVisible();
    await expectCount(page, "Depends on", edges.filter(({ target }) => target === "I-P11").length);
    await expectCount(page, "Leads to", edges.filter(({ source }) => source === "I-P11").length);
    await expectCount(page, "Mentioned in notes", mentions.filter(({ from, to }) => from === "I-P11" || to === "I-P11").length);
  });

  test("lists note-only targets separately and makes them operable", async ({ page }) => {
    await page.goto("/?node=II-P10");
    const entry = group(page, "Mentioned in notes").getByRole("button", { name: /I P5.*Note mention.*Cited by this item.*Note/ });
    await expect(entry).toBeVisible();
    await expect(group(page, "Depends on").getByRole("button", { name: /^I P5\b/ })).toHaveCount(0);
    await entry.press("Enter");
    await expect(focused(page, "I-P5")).toBeVisible();
  });

  test("explains empty groups and reads a statement without stored sections", async ({ page }) => {
    await serveItem(page, fixture);
    await page.goto("/");
    await expect(panel(page).locator(".reading-pane__statement")).toHaveText(fixture.statement);
    for (const [title, message] of [
      ["Depends on", "No proof dependencies."], ["Leads to", "No dependents yet."], ["Mentioned in notes", "No note mentions."],
    ]) {
      await expectCount(page, title, 0);
      await expect(group(page, title).getByText(message, { exact: true })).toBeVisible();
    }
  });

  test("a disabled Part's connections are still reachable and the filter is retained", async ({ page }) => {
    await page.goto("/?node=II-P7");
    const filter = page.getByRole("group", { name: "Part filters" }).getByRole("button", { name: "Part I", exact: true });
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-node-id="I-A4"][data-role="up"]')).toBeVisible();
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator('[data-node-id="I-A4"]')).toHaveCount(0);
    const entry = group(page, "Depends on").getByRole("button", { name: /I A4.*Proof reference.*Filtered/ });
    await entry.click();
    await expect(focused(page, "I-A4")).toBeVisible();
    await expect(page).toHaveURL(/node=I-A4&hide=I$/);
    await page.reload();
    await expect(filter).toHaveAttribute("aria-pressed", "false");
    await expect(focused(page, "I-A4")).toBeVisible();
    await expect(page.locator('[data-part="I"][data-node-id]')).toHaveCount(1);
  });

  test("uses stored footnote markers and preserves their whitespace and plain references", async ({ page }) => {
    const { footnotes } = (await corpus(page)).nodes.find(({ id }) => id === "III-P31")!;
    await page.goto("/?node=III-P31");
    const notes = source(page).locator(".source-text__footnotes");
    await expect(notes.getByRole("heading", { name: "Footnotes" })).toBeVisible();
    expect(await notes.locator("p").allTextContents()).toEqual(footnotes!.map(({ marker, segments }) => `[${marker}] ${text(segments)}`));
    const ovid = notes.locator("p").filter({ hasText: '"Amores," II. xix.' });
    await expect(ovid).toHaveCount(1);
    await expect(ovid.getByRole("button")).toHaveCount(0);
  });

  test("leaves a citation with a missing target as plain text", async ({ page }) => {
    const segments = ["Before (", { text: "Prop. vii.", target: "I-P7" }, ") after.\n\nNext paragraph."];
    const statement = text(segments);
    await serveItem(page, { ...fixture, statement, text: statement, sections: [{ kind: "statement", label: "Statement", segments }] });
    await page.goto("/");
    await expect(source(page).getByText("Before (Prop. vii.) after. Next paragraph.", { exact: true })).toBeVisible();
    expect(await panel(page).locator(".reading-pane__statement").textContent()).toBe(statement);
    await expect(source(page).getByRole("button")).toHaveCount(0);
  });
});
