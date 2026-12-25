import { expect, test, type Locator, type Page } from "@playwright/test";
import type { ExplorerCorpus } from "../src/lib/corpus";

const corpusRoute = "**/data/ethics.json";
const desktop = { width: 1280, height: 800 };
const phone = { width: 390, height: 844 };
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: true });
const reading = (page: Page) => page.locator("#reading-panel");
const search = (page: Page) => page.getByRole("combobox", { name: "Search the Ethics" });
const skip = (page: Page) => page.getByRole("link", { name: "Skip to reading panel" });
const graphFocus = (page: Page, id: string) => page.locator(`[data-node-id="${id}"][data-role="focus"]`);
const layer = (page: Page) => page.locator(".graph-layer");
const loadStatus = (page: Page) => page.getByRole("status").filter({ hasText: "Preparing the corpus…" });

const isolatedCorpus: ExplorerCorpus = {
  parts: [{ id: "I", roman: "I", title: "Concerning God", propositionCount: 0, colorToken: "part-1" }],
  nodes: [{
    id: "I-D1", part: "I", type: "definition", printedLabel: "Definition I", group: "definitions",
    ref: "I D1", sortOrder: 1, statement: "An isolated definition.", text: "An isolated definition.", sections: [],
  }],
  edges: [],
  mentions: [],
};

function holdRequest() {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  return { pending, release };
}

async function expectVisibleFocus(control: Locator) {
  await expect(control).toBeFocused();
  await expect(control).toBeInViewport();
  await expect(control).toHaveCSS("outline-style", "solid");
  await expect(control).toHaveCSS("outline-width", "2px");
}

async function tabTo(page: Page, control: Locator, key: "Tab" | "Shift+Tab", limit: number) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press(key);
    if (await control.evaluate((element) => element === document.activeElement)) break;
  }
  await expectVisibleFocus(control);
}

async function expectNamedControls(page: Page) {
  const controls = page.locator(
    'a[href], button, input, select, textarea, summary, [role="button"], [role="tab"], [role="combobox"], [role="listbox"], [role="option"]',
  ).filter({ visible: true });
  expect(await controls.count()).toBeGreaterThan(0);
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName(/\S/);
  const ids = await page.locator("[id]").evaluateAll((elements) => elements.map((element) => element.id));
  expect(new Set(ids).size).toBe(ids.length);
  await expect(page).toHaveTitle("Ethica — Spinoza's Ethics, connected");
  await expect(page.getByRole("main")).toHaveCount(1);
}

test.describe("Accessible interaction and resilient states", () => {
  for (const [label, viewport] of [["desktop", desktop], ["phone", phone]] as const) {
    test(`keyboard-only tour on ${label}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/?node=I-P11");
      await expect(graphFocus(page, "I-P11")).toBeVisible();
      await expect(skip(page)).not.toBeInViewport();
      await page.keyboard.press("Tab");
      await expectVisibleFocus(skip(page));

      if (label === "phone") {
        await page.keyboard.press("Tab");
        await expectVisibleFocus(tab(page, "Graph"));
        await page.keyboard.press("ArrowRight");
        await expectVisibleFocus(tab(page, "Text"));
        await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
        await expect(reading(page)).toBeVisible();
        await page.keyboard.press("ArrowLeft");
        await expectVisibleFocus(tab(page, "Graph"));
        await page.keyboard.press("Tab");
        await expectVisibleFocus(page.getByRole("tabpanel", { name: "Graph" }));
      }

      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, "Part I"));
      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, "Part II"));
      await page.keyboard.press("Space");
      await expect(button(page, "Part II")).toHaveAttribute("aria-pressed", "false");
      await page.keyboard.press("Shift+Tab");
      await expectVisibleFocus(button(page, "Part I"));
      for (const name of ["Part II", "Part III", "Part IV", "Part V", "Show all Parts"]) {
        await page.keyboard.press("Tab");
        await expectVisibleFocus(button(page, name));
      }
      await page.keyboard.press("Enter");
      await expect(button(page, "Part II")).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("Tab");
      await expectVisibleFocus(search(page));
      await page.keyboard.type("Part I");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option", { selected: true })).toBeVisible();

      const trail = "The Geometrical Method";
      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, trail));
      await page.keyboard.press("Enter");
      await expectVisibleFocus(page.getByRole("heading", { name: trail }));
      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, "Next"));
      await page.keyboard.press("Space");
      await expect(page.getByRole("status").filter({ hasText: "Step 2 of 5" })).toBeVisible();
      await page.keyboard.press("Shift+Tab");
      await expectVisibleFocus(button(page, "Previous"));
      await page.keyboard.press("Enter");
      await expectVisibleFocus(button(page, "Next"));
      const firstPathStop = page.getByRole("navigation", { name: "Recent path" }).locator('button[data-path-node-id="I-P11"]').first();
      await tabTo(page, firstPathStop, "Tab", 3);
      await page.keyboard.press("Enter");
      if (label === "phone") {
        await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
        await expectVisibleFocus(page.getByRole("heading", { name: "Part I Proposition XI", exact: true }));
        await tab(page, "Graph").click();
        await expect(graphFocus(page, "I-P11")).toBeVisible();
        await tabTo(page, button(page, "Depth 1"), "Tab", 40);
      } else {
        await expect(graphFocus(page, "I-P11")).toBeVisible();
        await tabTo(page, button(page, "Depth 1"), "Tab", 8);
      }
      for (const name of ["Depth 2", "Zoom in", "Zoom out", "Fit graph", "Reset view"]) {
        await page.keyboard.press("Tab");
        await expectVisibleFocus(button(page, name));
      }
      const neighbor = page.getByRole("button", { name: "Part I Proposition VII (I-P7), prerequisite" });
      await tabTo(page, neighbor, "Tab", await page.locator('button[data-role="up"]').count());
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(/node=I-P7$/);

      const graphControls = await page.locator("#graph-panel button, #graph-panel input").count();
      if (label === "phone") {
        await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
        await expectVisibleFocus(page.getByRole("heading", { name: "Part I Proposition VII", exact: true }));
        await tab(page, "Graph").click();
        await expect(graphFocus(page, "I-P7")).toBeVisible();
        await tabTo(page, button(page, "Zoom in"), "Tab", graphControls + 2);
      } else {
        await expectVisibleFocus(graphFocus(page, "I-P7"));
        await tabTo(page, button(page, "Zoom in"), "Shift+Tab", graphControls);
      }
      await page.keyboard.press("Enter");
      await tabTo(page, skip(page), "Shift+Tab", graphControls + 2);
      const transform = await layer(page).evaluate((element) => element.style.transform);
      expect(transform).toContain("scale(1.25)");
      const url = page.url();
      const historyLength = await page.evaluate(() => history.length);
      await page.keyboard.press("Enter");
      await expectVisibleFocus(reading(page));
      if (label === "phone") await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
      await expect(page).toHaveURL(url);
      expect(await page.evaluate(() => history.length)).toBe(historyLength);
      expect(await layer(page).evaluate((element) => element.style.transform)).toBe(transform);

      const citation = reading(page).getByRole("article", { name: "Source text" }).getByRole("button", {
        name: /Go to Part I Proposition VI \(I P6\)/,
      });
      await page.keyboard.press("Tab");
      await expectVisibleFocus(citation);
      await page.keyboard.press("Space");
      await expectVisibleFocus(reading(page).getByRole("heading", { name: "Part I Proposition VI", exact: true }));
      await expect(page).toHaveURL(/node=I-P6$/);
    });

    test(`accessibility sanity at ${viewport.width}×${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/?node=I-P11");
      await expect(graphFocus(page, "I-P11")).toBeVisible();
      await expectNamedControls(page);

      await button(page, "The Geometrical Method").click();
      await expect(button(page, "Next")).toBeVisible();
      await search(page).fill("Part I");
      await page.keyboard.press("ArrowDown");
      await expect(page.getByRole("option", { selected: true })).toBeVisible();
      await expectNamedControls(page);

      // Use a passage with both citations and connection-entry buttons.
      await page.goto("/?node=I-P11");
      if (label === "phone") {
        await tab(page, "Text").click();
        await expect(page.getByRole("tabpanel", { name: "Text" })).toBeVisible();
      }
      await expect(reading(page).locator(".source-text__citation").first()).toBeVisible();
      await expect(reading(page).locator(".connection-entry").first()).toBeVisible();
      await expectNamedControls(page);
    });
  }

  test("reduced motion removes delays and makes focus and graph movement immediate", async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?node=I-P11");
    await expect(graphFocus(page, "I-P11")).toBeVisible();
    // Give the reduced-motion rules nonzero values to override.
    await page.addStyleTag({ content: `
      .graph-layer, .reading-pane, .skip-link {
        transition: transform 1s 2s;
        animation-duration: 1s;
        animation-delay: 2s;
        scroll-behavior: smooth;
      }
    ` });
    expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
    for (const element of [layer(page), reading(page), skip(page)]) {
      const style = await element.evaluate((el) => {
        const css = getComputedStyle(el);
        return {
          transition: css.transitionDuration, animation: css.animationDuration,
          transitionDelay: css.transitionDelay, animationDelay: css.animationDelay, scroll: css.scrollBehavior,
        };
      });
      for (const duration of [style.transition, style.animation]) {
        expect(Number.parseFloat(duration)).toBeLessThanOrEqual(duration.endsWith("ms") ? 1 : 0.001);
      }
      expect(style.transitionDelay).toBe("0s");
      expect(style.animationDelay).toBe("0s");
      expect(style.scroll).toBe("auto");
    }
    await button(page, "Zoom in").press("Enter");
    expect(await layer(page).evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).a)).toBeCloseTo(1.25);
    await skip(page).press("Enter");
    await expectVisibleFocus(reading(page));
    expect(await reading(page).evaluate((element) => {
      element.scrollTo({ top: 100, behavior: "auto" });
      return element.scrollTop;
    })).toBe(100);
  });

  test("a failed request can be retried by keyboard without losing focus", async ({ page }) => {
    await page.setViewportSize(desktop);
    const retryRequest = holdRequest();
    let retrying = false;
    await page.route(corpusRoute, async (route) => {
      if (!retrying) return route.fulfill({ status: 503 });
      await retryRequest.pending;
      await route.continue();
    });
    try {
      await page.goto("/");
      await expect(page.getByRole("alert")).toHaveText("The corpus could not be loaded.");
      await page.keyboard.press("Tab");
      await expectVisibleFocus(page.getByRole("link", { name: "Skip to corpus status" }));
      await page.keyboard.press("Enter");
      const main = page.getByRole("main");
      await expect(main).toHaveAccessibleName("The corpus could not be loaded.");
      await expectVisibleFocus(main);
      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, "Retry"));
      retrying = true;
      await page.keyboard.press("Enter");
      await expect(loadStatus(page)).toBeVisible();
      await expectVisibleFocus(main);

      retryRequest.release();
      await expect(graphFocus(page, "I-P11")).toBeVisible();
      await expect(loadStatus(page)).toHaveCount(0);
      await expect(button(page, "Retry")).toHaveCount(0);
      await expect(main).toBeFocused();
      await page.keyboard.press("Tab");
      await expectVisibleFocus(button(page, "Part I"));
    } finally {
      retryRequest.release();
    }
  });

  test("loading is visible and exposed as a status until the corpus arrives", async ({ page }) => {
    const loadRequest = holdRequest();
    await page.route(corpusRoute, async (route) => {
      await loadRequest.pending;
      await route.continue();
    });
    try {
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(loadStatus(page)).toBeVisible();
      await expect(loadStatus(page)).toBeInViewport();
      await expect(graphFocus(page, "I-P11")).toHaveCount(0);
      await page.keyboard.press("Tab");
      await expectVisibleFocus(page.getByRole("link", { name: "Skip to corpus status" }));
      await page.keyboard.press("Enter");
      const main = page.getByRole("main");
      await expect(main).toHaveAccessibleName("Preparing the corpus…");
      await expectVisibleFocus(main);

      loadRequest.release();
      await expect(graphFocus(page, "I-P11")).toBeVisible();
      await expect(loadStatus(page)).toHaveCount(0);
      await expect(main).toBeFocused();
    } finally {
      loadRequest.release();
    }
  });

  for (const [name, response] of [
    ["invalid JSON", { body: "{", contentType: "application/json" }],
    ["an empty dataset", { json: { ...isolatedCorpus, nodes: [] } }],
    ["missing Parts", { json: { ...isolatedCorpus, parts: undefined } }],
    ["missing edges", { json: { ...isolatedCorpus, edges: undefined } }],
    ["missing mentions", { json: { ...isolatedCorpus, mentions: undefined } }],
    ["a malformed node", { json: { ...isolatedCorpus, nodes: [{ ...isolatedCorpus.nodes[0], sections: null }] } }],
  ] as const) {
    test(`shows a retryable error for ${name}`, async ({ page }) => {
      await page.route(corpusRoute, (route) => route.fulfill(response));
      await page.goto("/");
      await expect(page.getByRole("alert")).toHaveText("The corpus could not be loaded.");
      await expect(button(page, "Retry")).toBeVisible();
      await expect(page.getByRole("combobox")).toHaveCount(0);
    });
  }

  test("a valid corpus with no connections still explains empty views and searches", async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.route(corpusRoute, (route) => route.fulfill({ json: isolatedCorpus }));
    await page.goto("/");
    await button(page, "Fit graph").click();
    await expect(page.locator("#graph-panel").getByText("No prerequisites", { exact: true })).toBeInViewport();
    await expect(page.locator("#graph-panel").getByText("No dependents yet", { exact: true })).toBeInViewport();
    await expect(reading(page).getByText("An isolated definition.")).toBeVisible();
    for (const message of ["No proof dependencies.", "No dependents yet.", "No note mentions."]) {
      await expect(reading(page).getByText(message, { exact: true })).toBeVisible();
    }
    await search(page).fill("unmatched-search-text");
    await expect(page.getByRole("status").filter({ hasText: "No matching items" })).toBeVisible();
    await expect(page.getByRole("option")).toHaveCount(0);
  });
});
