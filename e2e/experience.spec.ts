import { expect, test, type Locator, type Page } from "@playwright/test";

const graph = (page: Page) => page.locator(".graph-pane");
const reading = (page: Page) => page.locator(".reading-pane");
const viewport = (page: Page) => page.locator(".graph-viewport");
const focused = (page: Page, id: string) => page.locator(`[data-node-id="${id}"][data-role="focus"]`);
const tab = (page: Page, name: "Graph" | "Text") => page.getByRole("tab", { name, exact: true });
const filters = (page: Page) => page.getByRole("group", { name: "Part filters" });
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const search = (page: Page) => page.getByRole("combobox", { name: "Search the Ethics" });
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 800 };

function graphScale(page: Page) {
  return page.locator(".graph-layer").evaluate((layer) => new DOMMatrixReadOnly(getComputedStyle(layer).transform).a);
}

async function expectCentered(page: Page, id: string) {
  const card = focused(page, id);
  await expect(card).toBeVisible();
  await expect.poll(async () => {
    const area = (await viewport(page).boundingBox())!;
    const node = (await card.boundingBox())!;
    return Math.max(
      Math.abs(node.x + node.width / 2 - area.x - area.width / 2),
      Math.abs(node.y + node.height / 2 - area.y - area.height / 2),
    );
  }).toBeLessThan(1);
}

function horizontalOverflow(pane: Locator) {
  return pane.evaluate((element) => element.scrollWidth - element.clientWidth);
}

test.describe("Editorial visual system and responsive shell", () => {
  test("all five Parts pair their accents with visible labels", async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/");
    await expect(filters(page).getByRole("button", { pressed: true })).toHaveCount(5);

    for (const [part, color] of [
      ["I", "rgb(168, 107, 18)"],
      ["II", "rgb(30, 119, 116)"],
      ["III", "rgb(191, 67, 45)"],
      ["IV", "rgb(77, 75, 140)"],
      ["V", "rgb(95, 120, 52)"],
    ]) {
      await page.goto(`/?node=${part}-P1`);
      const filter = filters(page).getByRole("button", { name: `Part ${part}`, exact: true });
      await expect(filter).toBeVisible();
      await expect(filter).toHaveText(part);
      await expect(filter).toHaveCSS("border-left-color", color);
      const card = focused(page, `${part}-P1`);
      await expect(card.getByText(`${part} P1`, { exact: true })).toBeInViewport();
      await expect(card).toHaveCSS("border-left-color", color);
    }

    const olive = button(page, "Part V");
    await olive.click();
    await expect(olive).toHaveAttribute("aria-pressed", "false");
    await expect(olive).toHaveCSS("border-top-style", "dashed");
    await expect(olive).toHaveCSS("border-left-color", "rgb(95, 120, 52)");
  });

  test("the current node is distinct and neighbors keep their accents on hover", async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/?node=I-P11");
    await button(page, "Fit graph").click();
    const current = focused(page, "I-P11");
    const neighbor = graph(page).locator('[data-node-id="I-P7"][data-role="up"]');
    await expect(current).toHaveAttribute("aria-current", "true");
    await expect(current).toHaveCSS("background-color", "rgb(31, 27, 22)");
    await expect(current.getByText("In focus", { exact: true })).toBeInViewport();
    await expect(neighbor).not.toHaveAttribute("aria-current", "true");
    await expect(neighbor).toHaveCSS("background-color", "rgb(250, 246, 236)");
    await neighbor.hover();
    await expect(neighbor.getByText("I P7", { exact: true })).toBeInViewport();
    await expect(neighbor).toHaveCSS("border-left-color", "rgb(168, 107, 18)");
    await neighbor.click();
    await expect(focused(page, "I-P7")).toBeFocused();
    await expect(focused(page, "I-P7")).toHaveCSS("outline-style", "solid");
  });

  test("reading text and controls use role-based typography with local fonts", async ({ page, baseURL }) => {
    await page.setViewportSize(desktop);
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    const fonts = new Set<string>();
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== origin) external.push(request.url());
      if (request.resourceType() === "font") fonts.add(request.url());
    });
    await page.goto("/?node=I-P11");
    await expect(reading(page).locator(".reading-pane__statement")).toHaveCSS("font-family", /Georgia, serif$/);
    await expect(button(page, "Depth 1")).toHaveCSS("font-family", /^"?Manrope Variable"?,/);
    await expect(reading(page).locator(".reading-pane__ref")).toHaveCSS("font-family", /^"?JetBrains Mono Variable"?,/);
    const loaded = await page.evaluate(async () => {
      const fonts = ["Manrope Variable", "JetBrains Mono Variable"];
      const faces = await Promise.all(fonts.map((font) => document.fonts.load(`16px "${font}"`, "Ethica I P11")));
      await document.fonts.ready;
      return faces.map((matches) => matches.length > 0 && matches.every((face) => face.status === "loaded"));
    });
    expect(loaded).toEqual([true, true]);
    expect(external).toEqual([]);
    expect(fonts.size).toBeGreaterThanOrEqual(2);
  });

  test("both named regions sit side by side at 1280 and 1024 with independent reading scroll", async ({ page }) => {
    await page.setViewportSize(desktop);
    await page.goto("/?node=I-P11");
    await expect(focused(page, "I-P11")).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const graphRegion = page.getByRole("region", { name: "Proof graph", exact: true });
    const readingRegion = page.getByRole("region", { name: "Reading panel", exact: true });
    for (const width of [1280, 1024]) {
      await page.setViewportSize({ width, height: 800 });
      await expect(page.getByRole("tablist")).toHaveCount(0);
      await expect(graphRegion).toBeVisible();
      await expect(readingRegion).toBeVisible();
      const left = (await graphRegion.boundingBox())!;
      const right = (await readingRegion.boundingBox())!;
      expect(right.x).toBeCloseTo(left.x + left.width, 0);
      expect(right.y).toBeCloseTo(left.y, 0);
      await readingRegion.evaluate((element) => { element.scrollTop = 0; });
      const before = await viewport(page).boundingBox();
      await readingRegion.hover();
      await page.mouse.wheel(0, 400);
      await expect.poll(() => readingRegion.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
      expect(await viewport(page).boundingBox()).toEqual(before);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
    }
  });

  test("phone tabs show only the selected pane and support keyboard navigation and scrolling", async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto("/?node=I-P11");
    await expect(tab(page, "Graph")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Graph")).toHaveAttribute("aria-controls", "graph-panel");
    await expect(page.getByRole("tabpanel", { name: "Graph" })).toBeVisible();
    await expect(reading(page)).toHaveCount(1);
    await expect(reading(page)).toBeHidden();
    await button(page, "Fit graph").click();
    const fittedScale = await graphScale(page);
    expect(fittedScale).toBeLessThan(1);

    await tab(page, "Graph").focus();
    await page.keyboard.press("ArrowRight");
    await expect(tab(page, "Text")).toBeFocused();
    await expect(tab(page, "Text")).toHaveCSS("outline-style", "solid");
    await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
    await expect(tab(page, "Graph")).toHaveAttribute("tabindex", "-1");
    await expect(graph(page)).toHaveCount(1);
    await expect(graph(page)).toBeHidden();
    const text = page.getByRole("tabpanel", { name: "Text" });
    await expect(tab(page, "Text")).toHaveAttribute("aria-controls", "reading-panel");
    await expect(text.getByRole("article", { name: "Source text" })).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(text).toBeFocused();
    await page.keyboard.press("PageDown");
    await expect.poll(() => text.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press("/");
    await expect(text).toBeFocused();

    await tab(page, "Text").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(tab(page, "Graph")).toBeFocused();
    await expect(text).toBeHidden();
    expect(await graphScale(page)).toBeCloseTo(fittedScale);
    await expect(page.getByText("Search by reference, Part, type, or text.")).toHaveCount(0);
    await page.keyboard.press("/");
    await expect(search(page)).toBeFocused();
    await expect(page.getByText("Search by reference, Part, type, or text.")).toBeVisible();
  });

  test("a phone deep link stays focused when switching panes without changing the URL", async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto("/?node=I-P7");
    await expectCentered(page, "I-P7");
    await expect(focused(page, "I-P7")).toHaveAttribute("aria-current", "true");
    const url = page.url();
    const historyLength = await page.evaluate(() => history.length);
    await tab(page, "Text").click();
    await expect(reading(page).getByRole("heading", { name: "Part I Proposition VII", exact: true })).toBeInViewport();
    await expect(reading(page).locator(".reading-pane__statement")).toHaveText("Existence belongs to the nature of substances.");
    await expect(page).toHaveURL(url);
    await tab(page, "Graph").click();
    await expectCentered(page, "I-P7");
    await expect(page).toHaveURL(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  });

  test("at 360 pixels both panes fit and all graph header controls remain reachable", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/?node=I-P11&depth=2");
    const headerControls = graph(page).locator(".discovery-controls button, .discovery-controls input, .trail-bar button, .node-nav button, .path-strip button, .graph-toolbar button");
    await expect(button(page, "Reset view")).toBeVisible();
    for (const control of await headerControls.all()) {
      await control.scrollIntoViewIfNeeded();
      await expect(control).toBeInViewport({ ratio: 0.95 });
    }
    await search(page).fill("I-P7");
    await expect(page.getByRole("option").first()).toBeInViewport();
    expect(await horizontalOverflow(graph(page))).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await tab(page, "Text").click();
    await expect(reading(page).getByRole("article", { name: "Source text" })).toBeVisible();
    expect(await horizontalOverflow(reading(page))).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test("resizing preserves pane selection and zoom, and reading navigation recenters the hidden graph", async ({ page }) => {
    await page.setViewportSize(phone);
    await page.goto("/?node=I-P11");
    await button(page, "Zoom in").click();
    expect(await graphScale(page)).toBeCloseTo(1.25);
    await tab(page, "Text").click();
    await expect(graph(page)).toBeHidden();

    await page.setViewportSize(desktop);
    await expect(page.getByRole("region", { name: "Proof graph" })).toBeVisible();
    await expectCentered(page, "I-P11");
    expect(await graphScale(page)).toBeCloseTo(1.25);
    await expect(page.getByRole("region", { name: "Reading panel" })).toBeVisible();

    await page.setViewportSize(phone);
    await expect(tab(page, "Text")).toHaveAttribute("aria-selected", "true");
    await expect(graph(page)).toBeHidden();
    await reading(page).locator('[data-section-kind="proof"]')
      .getByRole("button", { name: /^Prop\. vii\. — Go to Part I Proposition VII/ }).click();
    await expect(reading(page).getByRole("heading", { name: "Part I Proposition VII", exact: true })).toBeFocused();
    await expect(page).toHaveURL(/node=I-P7$/);
    await tab(page, "Graph").click();
    await expectCentered(page, "I-P7");
    expect(await graphScale(page)).toBe(1);

    await page.goBack();
    await expectCentered(page, "I-P11");
  });
});
