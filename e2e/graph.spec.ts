import { expect, test, type Page } from "@playwright/test";
import type { CorpusEdge, CorpusNode } from "../src/lib/types";

const viewport = (page: Page) => page.locator(".graph-viewport");
const node = (page: Page, id: string, role: "up" | "focus" | "down") =>
  page.locator(`[data-node-id="${id}"][data-role="${role}"]`);
const control = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const edge = (page: Page, from: string, to: string, kind: string) =>
  page.locator(`[data-edge-from="${from}"][data-edge-to="${to}"][data-edge-kind="${kind}"]`);

function view(page: Page) {
  return page.locator(".graph-layer").evaluate((layer) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(layer).transform);
    return { x: matrix.e, y: matrix.f, k: matrix.a };
  });
}

async function expectCentered(page: Page, id: string) {
  await expect(node(page, id, "focus")).toBeVisible();
  const canvas = (await viewport(page).boundingBox())!;
  const focus = (await node(page, id, "focus").boundingBox())!;
  expect(Math.abs(focus.x + focus.width / 2 - canvas.x - canvas.width / 2)).toBeLessThan(1);
  expect(Math.abs(focus.y + focus.height / 2 - canvas.y - canvas.height / 2)).toBeLessThan(1);
}

async function expectAllNodesFit(page: Page) {
  const { count, outside } = await viewport(page).evaluate((canvas) => {
    const area = canvas.getBoundingClientRect();
    const cards = [...canvas.querySelectorAll("[data-node-id]")];
    const overflow = cards.filter((card) => {
      const box = card.getBoundingClientRect();
      return box.left < area.left || box.top < area.top || box.right > area.right || box.bottom > area.bottom;
    });
    return { count: cards.length, outside: overflow.map((card) => card.getAttribute("data-instance-key")) };
  });
  expect(count).toBeGreaterThan(1);
  expect(outside).toEqual([]);
}

const fixtureNodes: CorpusNode[] = [
  ["I-P7", "VII"], ["I-P11", "XI"], ["I-P12", "XII"],
].map(([id, numeral], sortOrder): CorpusNode => ({
  id,
  part: "I",
  type: "proposition",
  printedLabel: `Proposition ${numeral}`,
  ref: id.replace("-", " "),
  group: "propositions",
  sortOrder,
  statement: `Fixture statement ${numeral}.`,
  sections: [],
  text: `Fixture statement ${numeral}.`,
}));

function serveFixture(page: Page, links: Pick<CorpusEdge, "source" | "target" | "kind">[]) {
  return page.route("**/data/ethics.json", (route) => route.fulfill({
    json: {
      nodes: fixtureNodes,
      edges: links.map((link) => ({ ...link, evidence: [], occurrences: 1 })),
      parts: [{ id: "I", roman: "I", title: "Concerning God", propositionCount: 3, colorToken: "part-1" }],
      mentions: [],
    },
  }));
}

test.describe("Focus neighborhood graph", () => {
  test("opens on the direct neighborhood of I-P11 using local assets", async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== origin) external.push(request.url());
    });
    await page.goto("/");
    await expectCentered(page, "I-P11");
    await expect(control(page, "Depth 1")).toHaveAttribute("aria-pressed", "true");
    await expect(node(page, "I-P7", "up")).toBeVisible();
    await expect(node(page, "I-P12", "down")).toBeVisible();
    await expect(edge(page, "I-P7", "I-P11", "proof")).toHaveCount(1);
    await expect(edge(page, "I-P11", "I-P12", "sequence")).toHaveCount(1);
    await expect(page.locator('[data-depth="2"]')).toHaveCount(0);
    expect(external).toEqual([]);
  });

  test("adds and removes two-step nodes when switching depth", async ({ page }) => {
    await page.goto("/?node=I-P11&depth=1");
    await control(page, "Depth 2").click();
    await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
    const twoStep = page.locator('[data-depth="2"]');
    await expect(twoStep.first()).toBeVisible();
    await expect(page).toHaveURL(/depth=2/);
    await control(page, "Depth 1").click();
    await expect(twoStep).toHaveCount(0);
    await expect(page).not.toHaveURL(/depth=/);
  });

  test("quiets unrelated edges and traces only the hovered card's links", async ({ page }) => {
    await page.goto("/?node=I-P11&depth=2");
    await expect(node(page, "I-P11", "focus")).toBeVisible();
    const highlighted = page.locator('.graph-edges > path[data-edge-highlighted="true"]');
    const quiet = page.locator('.graph-edges > path:not([data-edge-highlighted="true"]):not([data-edge-dimmed="true"])');
    await expect(highlighted.first()).toHaveCSS("opacity", "1");
    await expect(quiet.first()).toHaveCSS("opacity", "0.5");
    const focusEdgeCount = await highlighted.count();
    expect(focusEdgeCount).toBeGreaterThan(0);
    expect(await quiet.count()).toBeGreaterThan(0);
    await control(page, "Fit graph").click();
    await expectAllNodesFit(page);

    const key = await page.locator('button[data-depth="2"]').evaluateAll((cards) => {
      const paths = [...document.querySelectorAll(".graph-edges > path")];
      for (const card of cards) {
        const instance = card.getAttribute("data-instance-key");
        if (paths.some((path) =>
          path.getAttribute("data-from-instance") === instance || path.getAttribute("data-to-instance") === instance,
        )) return instance;
      }
      return null;
    });
    expect(key).not.toBeNull();
    await page.locator(`[data-instance-key="${key}"]`).hover();
    await expect(highlighted.first()).toHaveCSS("opacity", "1");
    const edges = await page.locator(".graph-edges > path").evaluateAll((paths, instance) => paths.map((path) => ({
      touches: path.getAttribute("data-from-instance") === instance || path.getAttribute("data-to-instance") === instance,
      highlighted: path.getAttribute("data-edge-highlighted") === "true",
      dimmed: path.getAttribute("data-edge-dimmed") === "true",
      opacity: getComputedStyle(path).opacity,
    })), key);
    expect(edges.some(({ touches }) => touches)).toBe(true);
    for (const edge of edges) {
      if (edge.touches) {
        expect(edge.highlighted).toBe(true);
        expect(edge.dimmed).toBe(false);
        expect(edge.opacity).toBe("1");
      } else {
        expect(edge.highlighted).toBe(false);
        expect(edge.dimmed).toBe(true);
        expect(edge.opacity).toBe("0.14");
      }
    }

    const canvas = (await viewport(page).boundingBox())!;
    await page.mouse.move(canvas.x + 8, canvas.y + 8);
    await expect(page.locator('.graph-edges > path[data-edge-dimmed="true"]')).toHaveCount(0);
    await expect(highlighted).toHaveCount(focusEdgeCount);
  });

  test("renders solid proof arrows, dashed sequence arrows and a visible legend", async ({ page }) => {
    await page.goto("/");
    const proof = edge(page, "I-P7", "I-P11", "proof");
    const sequence = edge(page, "I-P11", "I-P12", "sequence");
    await expect(proof).toHaveCSS("stroke-dasharray", "none");
    await expect(sequence).toHaveCSS("stroke-dasharray", /5(?:px)?[ ,]+4/);
    for (const path of [proof, sequence]) {
      await expect(path).not.toHaveCSS("stroke", "none");
      await expect(path).toHaveAttribute("marker-end", /^url\(#.+\)$/);
    }
    await expect(page.locator(".graph-edges marker")).toHaveAttribute("orient", "auto");
    const legend = page.getByRole("list", { name: "Edge legend" });
    await expect(legend.getByText("Proof", { exact: true })).toBeVisible();
    await expect(legend.getByText("Sequence", { exact: true })).toBeVisible();
  });

  test("cycles keep unique upstream and downstream instances and parallel edges", async ({ page }) => {
    const keyWarnings: string[] = [];
    page.on("console", (message) => {
      if (/same key|unique.*key/i.test(message.text())) keyWarnings.push(message.text());
    });
    await serveFixture(page, [
      { source: "I-P7", target: "I-P11", kind: "proof" },
      { source: "I-P7", target: "I-P11", kind: "sequence" },
      { source: "I-P7", target: "I-P11", kind: "proof" },
      { source: "I-P11", target: "I-P12", kind: "sequence" },
      { source: "I-P12", target: "I-P7", kind: "proof" },
    ]);
    await page.goto("/?node=I-P11&depth=2");
    await expect(control(page, "Depth 2")).toHaveAttribute("aria-pressed", "true");
    await expect(node(page, "I-P7", "up")).toHaveAttribute("data-depth", "1");
    await expect(node(page, "I-P7", "down")).toHaveAttribute("data-depth", "2");
    await expect(page.locator('[data-node-id="I-P11"]')).toHaveCount(1);
    for (const attribute of ["data-instance-key", "data-edge-key"]) {
      const keys = await page.locator(`[${attribute}]`).evaluateAll(
        (elements, name) => elements.map((element) => element.getAttribute(name)), attribute,
      );
      expect(keys.length).toBeGreaterThan(0);
      expect(new Set(keys).size).toBe(keys.length);
    }
    const proof = edge(page, "I-P7", "I-P11", "proof");
    const sequence = edge(page, "I-P7", "I-P11", "sequence");
    await expect(proof).toHaveCount(1);
    await expect(sequence).toHaveCount(1);
    expect(await proof.getAttribute("d")).not.toBe(await sequence.getAttribute("d"));
    expect(keyWarnings).toEqual([]);
  });

  test("shows a message on the empty side without collapsing the graph", async ({ page }) => {
    await serveFixture(page, [{ source: "I-P11", target: "I-P12", kind: "sequence" }]);
    await page.goto("/");
    await control(page, "Fit graph").click();
    await expect(page.getByText("No prerequisites", { exact: true })).toBeInViewport();
    await expect(page.getByText("No dependents yet", { exact: true })).toHaveCount(0);
    const height = (await viewport(page).boundingBox())!.height;
    await node(page, "I-P12", "down").click();
    await control(page, "Fit graph").click();
    await expect(page.getByText("No dependents yet", { exact: true })).toBeInViewport();
    await expect(page.getByText("No prerequisites", { exact: true })).toHaveCount(0);
    expect((await viewport(page).boundingBox())!.height).toBe(height);
    expect(height).toBeGreaterThan(300);
  });

  for (const method of ["pointer", "keyboard"]) {
    test(`${method} activation refocuses the graph, reading panel and URL`, async ({ page }) => {
      await page.goto("/");
      const neighbor = node(page, "I-P7", "up");
      if (method === "pointer") {
        await control(page, "Fit graph").click();
        await neighbor.click();
      } else {
        await control(page, "Reset view").focus();
        const upstreamCount = await page.locator('button[data-role="up"]').count();
        for (let i = 0; i < upstreamCount; i += 1) {
          await page.keyboard.press("Tab");
          if (await neighbor.evaluate((button) => button === document.activeElement)) break;
        }
        await expect(neighbor).toBeFocused();
        await expect(neighbor).toBeInViewport();
        await page.keyboard.press("Enter");
      }
      const selected = node(page, "I-P7", "focus");
      await expect(selected).toBeFocused();
      await expect(selected).toHaveCSS("outline-style", "solid");
      await expect(selected).toHaveCSS("outline-width", "2px");
      await expectCentered(page, "I-P7");
      const reading = page.getByRole("region", { name: "Reading panel" });
      await expect(reading.getByRole("heading", { name: "Part I Proposition VII" })).toBeVisible();
      await expect(reading).toContainText("Existence belongs to the nature of substances.");
      await expect(page).toHaveURL(/node=I-P7(?:&|$)/);
    });
  }

  test("pans and wheel-zooms, then fits all nodes and resets to the centered default scale", async ({ page }) => {
    await page.goto("/?node=I-P11&depth=2");
    await expectCentered(page, "I-P11");
    const start = await view(page);
    const canvas = (await viewport(page).boundingBox())!;
    // The center column only contains the focus card, so its top is open background.
    const middle = canvas.x + canvas.width / 2;
    await page.mouse.move(middle, canvas.y + 18);
    await page.mouse.down();
    await page.mouse.move(middle + 58, canvas.y + 50, { steps: 4 });
    await page.mouse.up();
    const panned = await view(page);
    expect(panned.x).toBeGreaterThan(start.x);
    expect(panned.y).toBeGreaterThan(start.y);
    await page.mouse.wheel(0, -240);
    await expect.poll(async () => (await view(page)).k).toBeGreaterThan(1);
    await control(page, "Fit graph").click();
    await expectAllNodesFit(page);
    await control(page, "Reset view").click();
    await expectCentered(page, "I-P11");
    expect(await view(page)).toEqual(start);
  });

  test("Tab, Enter and Space operate all viewport controls", async ({ page }) => {
    await page.goto("/?depth=2");
    await control(page, "Depth 2").focus();
    await page.keyboard.press("Tab");
    await expect(control(page, "Zoom in")).toBeFocused();
    await page.keyboard.press("Enter");
    expect((await view(page)).k).toBeCloseTo(1.25);

    await page.keyboard.press("Tab");
    await expect(control(page, "Zoom out")).toBeFocused();
    await page.keyboard.press("Space");
    expect((await view(page)).k).toBeCloseTo(1);

    await page.keyboard.press("Tab");
    await expect(control(page, "Fit graph")).toBeFocused();
    await page.keyboard.press("Enter");
    expect((await view(page)).k).toBeLessThan(1);
    await expectAllNodesFit(page);

    await page.keyboard.press("Tab");
    await expect(control(page, "Reset view")).toBeFocused();
    await page.keyboard.press("Space");
    expect((await view(page)).k).toBe(1);
    await expectCentered(page, "I-P11");
  });

  test("fits and keeps controls usable at a narrow viewport", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/?node=invalid&depth=invalid");
    await expectCentered(page, "I-P11");
    await expect(control(page, "Depth 1")).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/\?node=I-P11$/);
    await control(page, "Fit graph").click();
    await expectAllNodesFit(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test("recovers from a local corpus load failure", async ({ page }) => {
    const pattern = "**/data/ethics.json";
    await page.route(pattern, (route) => route.fulfill({ status: 503 }));
    await page.goto("/");
    await expect(page.getByRole("alert")).toHaveText("The corpus could not be loaded.");
    await page.unroute(pattern);
    await control(page, "Retry").click();
    await expectCentered(page, "I-P11");
  });
});
