import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const fileUrl = (name: string, query = "") => pathToFileURL(resolve("design/ui-previews", name)).href + query;
const DESKTOP = { width: 1440, height: 950 };
const PHONE = { width: 390, height: 844 };

type Box = { x: number; y: number; width: number; height: number };

async function openWorld(page: Page, query = "", size = DESKTOP) {
  await page.setViewportSize(size);
  await page.goto(fileUrl("garden-world.html", query));
  await expect(page.locator('.world-tile[data-role="focus"]')).toBeVisible();
}

const tile = (page: Page, id: string) => page.locator(`.world-tile[data-node-id="${id}"]`);
const app = (page: Page) => page.locator("#gw-app");
const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`);

async function box(page: Page, selector: string): Promise<Box> {
  const found = await page.locator(selector).boundingBox();
  if (!found) throw new Error(`No box for ${selector}`);
  return found;
}

const tileBoxes = (page: Page) => page.locator(".world-tile").evaluateAll((nodes) => nodes.map((node) => {
  const rect = node.getBoundingClientRect();
  return { id: (node as HTMLElement).dataset.instanceKey!, x: rect.x, y: rect.y, width: rect.width, height: rect.height };
}));

async function expectNoOverlap(page: Page) {
  const boxes = await tileBoxes(page);
  const clashes: string[] = [];
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    const dx = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
    const dy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
    if (dx > 0.5 && dy > 0.5) clashes.push(`${a.id}/${b.id}`);
  }));
  expect(clashes).toEqual([]);
}

async function expectInsideStage(page: Page) {
  const stage = await box(page, "[data-world-stage]");
  for (const item of await tileBoxes(page)) {
    expect(item.x, item.id).toBeGreaterThanOrEqual(stage.x - 1);
    expect(item.y, item.id).toBeGreaterThanOrEqual(stage.y - 1);
    expect(item.x + item.width, item.id).toBeLessThanOrEqual(stage.x + stage.width + 1);
    expect(item.y + item.height, item.id).toBeLessThanOrEqual(stage.y + stage.height + 1);
  }
}

async function expectAllClickable(page: Page) {
  for (const stone of await page.locator(".world-tile").all()) await stone.click({ trial: true });
}

test("gallery promotes the world preview and keeps the Reader links", async ({ page }) => {
  await page.goto(fileUrl("index.html"));
  await expect(page.locator(".g-card--garden").nth(0)).toHaveAttribute("href", "./garden-world.html");
  await expect(page.locator(".g-card--garden").nth(1)).toHaveAttribute("href", "./garden-world.html?lang=he");
  await expect(page.locator('iframe[title="Ethica Garden preview"]')).toHaveAttribute("src", "./garden-world.html");
  await expect(page.locator(".g-notes")).toContainText("garden-world.html");
  await expect(page.locator('.g-card[href="./reader.html"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./reader.html?lang=he"]')).toHaveCount(1);
});

test("loads a full-viewport world from disk with no errors or network requests", async ({ page }) => {
  const errors: string[] = [];
  const remote: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  await openWorld(page);

  const stage = await box(page, "[data-world-stage]");
  expect(stage.width).toBeGreaterThanOrEqual(850);
  expect(stage.height).toBeGreaterThanOrEqual(700);
  for (const layer of ["sky", "sun", "clouds", "peaks", "island", "cliff", "water", "flora", "paths", "tiles", "ambient", "hud"]) {
    await expect(page.locator(`[data-world-stage] [data-world-${layer}]`), layer).toBeVisible();
  }
  const fonts = await page.evaluate(async () => (await document.fonts.load('16px "Manrope Variable"')).length);
  expect(fonts).toBeGreaterThan(0);
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test("stands the I-P2 neighbourhood on the root and canopy sides", async ({ page }) => {
  await openWorld(page);
  await expect(tile(page, "I-P2")).toHaveAttribute("data-role", "focus");
  await expect(page.locator(".world-tile")).toHaveCount(7);
  const focus = await box(page, '.world-tile[data-node-id="I-P2"]');
  for (const [ids, role, side] of [[["I-D3", "I-P1"], "up", -1], [["I-P3", "I-P6", "I-P11", "I-P12"], "down", 1]] as const) {
    for (const id of ids) {
      await expect(tile(page, id)).toHaveAttribute("data-role", role);
      const other = await box(page, `.world-tile[data-node-id="${id}"]`);
      expect(Math.sign(other.x - focus.x), id).toBe(side);
    }
  }
  for (const stone of await page.locator("button.world-tile").all()) {
    await expect(stone.locator(".type-dot")).toBeVisible();
    await expect(stone.locator(".world-tile__ref")).toBeVisible();
    await expect(stone.locator(".world-tile__type")).toBeVisible();
    await expect(stone.locator('.world-tile__statement[lang="en"][dir="ltr"]')).not.toBeEmpty();
    await expect(stone).toHaveAttribute("data-part", "I");
    await expect(stone.locator(".world-tile__face")).not.toHaveCSS("border-left-width", "1px");
  }
  await expectNoOverlap(page);
  await expectInsideStage(page);
});

test("draws proof stems and sequence stones and traces one path at a time", async ({ page }) => {
  await openWorld(page);
  const edges = await page.locator(".world-edge").evaluateAll((groups) => groups.map((group) => {
    const data = (group as SVGGElement).dataset;
    return {
      from: data.edgeFrom!,
      to: data.edgeTo!,
      kind: data.edgeKind!,
      stems: group.querySelectorAll(".world-edge__stem[marker-end]").length,
      stones: group.querySelectorAll(".world-edge__stone").length,
      arrows: group.querySelectorAll("[marker-end]").length,
    };
  }));
  const known = await page.evaluate(() => (window as unknown as {
    PREVIEW_DATA: { corpus: { edges: { source: string; target: string; kind: string }[] } };
  }).PREVIEW_DATA.corpus.edges.map((edge) => `${edge.source}>${edge.target}:${edge.kind}`));
  expect(edges.length).toBeGreaterThanOrEqual(6);
  for (const edge of edges) {
    expect(known).toContain(`${edge.from}>${edge.to}:${edge.kind}`);
    expect(edge.arrows).toBe(1);
    if (edge.kind === "proof") expect(edge.stems).toBe(1);
    else expect(edge.stones).toBeGreaterThanOrEqual(3);
  }

  const expectTraced = async (id: string) => {
    const states = await page.locator(".world-edge").evaluateAll((groups) => groups.map((group) => ({ ...(group as SVGGElement).dataset })));
    for (const edge of states) expect(edge.trace).toBe(edge.edgeFrom === id || edge.edgeTo === id ? "active" : "dim");
  };
  await tile(page, "I-P3").hover();
  await expectTraced("I-P3");
  await page.mouse.move(2, 2);
  await expect(page.locator('.world-edge[data-trace="idle"]')).toHaveCount(edges.length);
  await tile(page, "I-P3").focus();
  await expectTraced("I-P3");
});

test("tilts, pans, zooms, fits and resets the camera", async ({ page }) => {
  await openWorld(page);
  await expectAllClickable(page);
  const tilted = await tileBoxes(page);
  await action(page, "toggle-tilt").click();
  await expect(app(page)).toHaveAttribute("data-camera", "overhead");
  await expect(tile(page, "I-P2")).toHaveAttribute("data-role", "focus");
  expect(await tileBoxes(page)).not.toEqual(tilted);
  await expectNoOverlap(page);
  await expectAllClickable(page);
  await action(page, "toggle-tilt").click();
  await expect(app(page)).toHaveAttribute("data-camera", "tilted");

  const stage = await box(page, "[data-world-stage]");
  const before = await box(page, '.world-tile[data-node-id="I-P2"]');
  await page.mouse.move(stage.x + 12, stage.y + stage.height / 2);
  await page.mouse.down();
  await page.mouse.move(stage.x + 92, stage.y + stage.height / 2 + 40, { steps: 4 });
  await page.mouse.up();
  const panned = await box(page, '.world-tile[data-node-id="I-P2"]');
  expect(panned.x - before.x).toBeCloseTo(80, 0);
  expect(panned.y - before.y).toBeCloseTo(40, 0);

  await action(page, "zoom-in").click();
  expect((await box(page, '.world-tile[data-node-id="I-P2"]')).width).toBeGreaterThan(panned.width);
  await action(page, "zoom-out").click();
  expect((await box(page, '.world-tile[data-node-id="I-P2"]')).width).toBeCloseTo(panned.width, 0);

  await action(page, "fit").click();
  await expectInsideStage(page);
  await action(page, "reset").click();
  const reset = await box(page, '.world-tile[data-node-id="I-P2"]');
  expect(reset.width).toBeCloseTo(196, 0);
  expect(Math.abs(reset.x + reset.width / 2 - (stage.x + stage.width / 2))).toBeLessThan(2);
  expect(Math.abs(reset.y + reset.height / 2 - (stage.y + stage.height / 2))).toBeLessThan(2);
});

test("rebuilds the board on selection, depth and Part filters", async ({ page }) => {
  await openWorld(page);
  await action(page, "toggle-tilt").click();
  await tile(page, "I-P6").click();
  await expect(tile(page, "I-P6")).toHaveAttribute("data-role", "focus");
  await expect(tile(page, "I-P2")).toHaveAttribute("data-previous", "true");
  await expect(page.locator('.world-edge[data-edge-from="I-P6"], .world-edge[data-edge-to="I-P6"]').first()).toBeAttached();
  const shallow = await page.locator(".world-tile").count();
  await page.locator('[data-action="set-depth"][data-depth="2"]').click();
  const deep = await page.locator(".world-tile").count();
  expect(deep).toBeGreaterThanOrEqual(shallow);
  await expectNoOverlap(page);
  await page.locator('[data-action="toggle-part"][data-part="I"]').click();
  await expect(page.locator('.world-tile[data-part="I"]:not([data-role="focus"])')).toHaveCount(0);
  await action(page, "show-all-parts").click();
  await expect(page.locator(".world-tile")).toHaveCount(deep);
  await expect(tile(page, "I-P6")).toHaveAttribute("data-role", "focus");
  await expect(app(page)).toHaveAttribute("data-camera", "overhead");
});

for (const id of ["I-D3", "I-P11", "II-P7", "V-P27"]) {
  test(`keeps ${id} free of overlaps at both depths and cameras`, async ({ page }) => {
    await openWorld(page, `?node=${id}`);
    for (const depth of [1, 2]) {
      await page.locator(`[data-action="set-depth"][data-depth="${depth}"]`).click();
      for (let camera = 0; camera < 2; camera++) {
        await action(page, "fit").click();
        await expectNoOverlap(page);
        await expectInsideStage(page);
        await action(page, "toggle-tilt").click();
      }
    }
  });
}

test("opens in Hebrew with mirrored sides", async ({ page }) => {
  await openWorld(page, "?lang=he");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  const focus = await box(page, '.world-tile[data-node-id="I-P2"]');
  expect((await box(page, '.world-tile[data-node-id="I-P1"]')).x).toBeGreaterThan(focus.x);
  expect((await box(page, '.world-tile[data-node-id="I-P3"]')).x).toBeLessThan(focus.x);
  await expect(tile(page, "I-P2").locator(".world-tile__type")).toHaveText("טענה");
});

const hub = (page: Page) => page.locator('.world-tile[data-role="focus"]');
const heading = (page: Page) => page.locator("#reading-panel h2");

test("shows the focused source and its connections in the reading folio", async ({ page }) => {
  await openWorld(page);
  const folio = page.locator("#reading-panel");
  await expect(heading(page)).toHaveText("Part I Proposition II");
  await expect(folio.locator(".source-notice")).toContainText("Elwes translation, 1883");
  await expect(folio.locator('.source-section[data-section-kind="statement"] h3')).toHaveText("Statement");
  await expect(folio.locator('.source-section[data-section-kind="proof"] h3')).toHaveText("Proof");
  for (const body of await folio.locator(".source-body").all()) {
    await expect(body).toHaveAttribute("lang", "en");
    await expect(body).toHaveAttribute("dir", "ltr");
  }
  await expect(folio.locator(".cite").first()).toBeVisible();
  await expect(folio.locator(".conn-group h3")).toHaveText(["Depends on (2)", "Leads to (4)", "Mentioned in notes (0)"]);
  await folio.locator('.conn-entry[data-node-id="I-D3"]').click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-D3");
  await expect(heading(page)).toHaveText("Part I Definition III");
});

test("keeps world, folio and recent path in sync for stones and citations", async ({ page }) => {
  await openWorld(page);
  await tile(page, "I-P6").click();
  await expect(heading(page)).toHaveText("Part I Proposition VI");
  await expect(page.locator(".path-chip").last()).toHaveAttribute("data-node-id", "I-P6");
  await expect(page.locator(".path-chip").last()).toHaveAttribute("data-via", "proof");
  await action(page, "back").click();

  const cite = page.locator('#reading-panel [data-section-kind="proof"] .cite').first();
  const target = (await cite.getAttribute("data-cite-target"))!;
  await cite.click();
  await expect(hub(page)).toHaveAttribute("data-node-id", target);
  const title = await heading(page).innerText();
  expect(await hub(page).getAttribute("aria-label")).toContain(title);
  await expect(page.locator("#reading-panel .source-body").first()).toHaveText((await hub(page).locator(".world-tile__statement").innerText()).trim());
  const hubEdges = await page.locator(".world-edge--hub").evaluateAll((groups) => groups.map((group) => ({ ...(group as SVGGElement).dataset })));
  expect(hubEdges.length).toBeGreaterThan(0);
  for (const edge of hubEdges) expect([edge.edgeFrom, edge.edgeTo]).toContain(target);
  await expect(page.locator(".path-chip").last()).toHaveAttribute("data-node-id", target);
  await expect(page.locator(".path-chip").last()).toHaveAttribute("data-via", "proof");
});

test("uses Back, Level up and Forward as history controls", async ({ page }) => {
  await openWorld(page);
  await expect(action(page, "back")).toBeDisabled();
  await expect(action(page, "forward")).toBeDisabled();
  await tile(page, "I-P6").click();
  await action(page, "back").click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P2");

  await action(page, "level-up").click();
  const choices = page.locator('[role="menu"] [role="menuitem"]');
  await expect(choices).toHaveCount(2);
  await expect(choices.nth(0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(choices.nth(1)).toHaveAttribute("data-node-id", "I-P1");
  await expect(choices.locator(".type-dot")).toHaveCount(2);
  await expect(choices.nth(0)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  await expect(action(page, "level-up")).toBeFocused();

  await action(page, "level-up").click();
  await choices.nth(0).click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-D3");
  await expect(page.locator('[role="menu"]')).toHaveCount(0);
  await action(page, "forward").click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P6");

  await action(page, "back").click();
  await action(page, "back").click();
  await action(page, "level-up").click();
  await choices.nth(1).click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P1");
});

test("offers the Garden entrance, other trails and How to move", async ({ page }) => {
  await openWorld(page);
  const card = page.locator(".gw-entrance");
  await expect(card).toContainText("Garden entrance");
  await expect(card).toContainText("The Geometrical Method");
  await expect(card.getByRole("button", { name: "Start the trail" })).toBeVisible();

  await action(page, "toggle-other-trails").click();
  const others = page.locator('.gw-others [data-action="start-trail"]');
  await expect(others.locator("strong")).toHaveText(["Mind and Body", "The Life of the Emotions", "Freedom and Blessedness"]);

  await action(page, "toggle-guide").click();
  await expect(page.locator(".gw-others")).toHaveCount(0);
  await expect(page.locator(".gw-guide li")).toHaveCount(6);
  await page.keyboard.press("Escape");
  await expect(page.locator(".gw-guide")).toHaveCount(0);
  await expect(action(page, "toggle-guide")).toBeFocused();
});

test("walks a guided trail on numbered stepping stones", async ({ page }) => {
  await openWorld(page);
  await page.getByRole("button", { name: "Start the trail" }).click();
  const stops = ["I-D3", "I-P2", "I-P6", "I-P7", "I-P11"];
  const stones = page.locator(".gw-stone");
  const prompts = new Set<string>();
  const expectStop = async (index: number) => {
    await expect(hub(page)).toHaveAttribute("data-node-id", stops[index]);
    await expect(page.locator(".gw-trail__progress")).toHaveText(`Step ${index + 1} of 5`);
    await expect(stones).toHaveCount(5);
    for (let i = 0; i < 5; i++) await expect(stones.nth(i)).toHaveAttribute("data-state", i < index ? "done" : i === index ? "current" : "upcoming");
    await expect(page.locator(".you-are-here")).toHaveCount(1);
    await expect(hub(page).locator(".you-are-here")).toBeVisible();
  };
  for (let i = 0; i < stops.length; i++) {
    await expectStop(i);
    prompts.add(await page.locator(".gw-trail__prompt").innerText());
    if (i < stops.length - 1) await action(page, "trail-next").click();
  }
  expect(prompts.size).toBe(5);
  await hub(page).click({ trial: true });
  for (const name of ["back", "level-up", "trail-prev", "trail-next"]) await action(page, name).click({ trial: true });

  await action(page, "trail-prev").click();
  await expectStop(3);
  await action(page, "trail-next").click();
  await action(page, "trail-next").click();
  await expect(page.locator(".gw-trail__prompt")).toHaveText("Trail complete.");
  await expect(page.locator('.gw-stone[data-state="done"]')).toHaveCount(5);
  await action(page, "explore-free").click();
  await expect(page.locator(".gw-entrance")).toBeVisible();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P11");
});

test("keeps one You are here token on the focus stone", async ({ page }) => {
  await openWorld(page);
  const expectToken = async () => {
    await expect(page.locator(".you-are-here")).toHaveCount(1);
    await expect(hub(page).locator(".you-are-here")).toHaveText("You are here");
    await expect(hub(page).locator(".you-are-here")).toBeVisible();
  };
  await expectToken();
  await tile(page, "I-P6").click();
  await expectToken();
  await action(page, "back").click();
  await expectToken();
});

test("labels the entrance, navigation and folio in Hebrew", async ({ page }) => {
  await openWorld(page, "?lang=he");
  await expect(page.locator(".gw-entrance")).toContainText("כניסה לגן");
  await expect(action(page, "back")).toHaveAttribute("aria-label", "חזרה בהיסטוריית הניווט");
  await expect(page.locator(".you-are-here")).toHaveText("אתם כאן");
  await expect(page.locator('#reading-panel [data-section-kind="statement"] h3')).toHaveText("ניסוח");
  await expect(page.locator('#reading-panel [data-group="dependsOn"] h3')).toContainText("נשענת על");
});

test.describe("phone", () => {
  test.use({ hasTouch: true });

  test("opens Text on a stone tap and returns to the same world", async ({ page }) => {
    await openWorld(page, "", PHONE);
    const stage = await box(page, "[data-world-stage]");
    const top = await box(page, "[data-hud-top]");
    expect(top.y + top.height - stage.y).toBeLessThanOrEqual(215);
    const side = (await tileBoxes(page)).find((item) => item.x > PHONE.width / 2 && item.x < PHONE.width - 20)!;
    const id = side.id.split(":")[1];
    await page.touchscreen.tap((side.x + PHONE.width) / 2, side.y + side.height / 2);
    await expect(app(page)).toHaveAttribute("data-mobile-pane", "text");
    await expect(heading(page)).toBeVisible();
    await expect(heading(page)).toBeFocused();
    const camera = page.locator("[data-world-camera]");
    const transform = await camera.getAttribute("style");

    await page.getByRole("tab", { name: "World" }).click();
    await expect(hub(page)).toHaveAttribute("data-node-id", id);
    await expect(hub(page)).toBeVisible();
    await expect(camera).toHaveAttribute("style", transform!);
    await expect(app(page)).toHaveAttribute("data-camera", "tilted");
    await expect(page.locator('[data-action="set-depth"][data-depth="1"]')).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
  });

  test("opens a readable world centred on the focus stone", async ({ page }) => {
    await openWorld(page, "", PHONE);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
    const stage = await box(page, "[data-world-stage]");
    expect(stage.width).toBe(PHONE.width);
    expect(stage.y + stage.height).toBeCloseTo(PHONE.height, 0);
    const focus = await box(page, '.world-tile[data-node-id="I-P2"]');
    expect(focus.width).toBeGreaterThan(150);
    expect(Math.abs(focus.x + focus.width / 2 - PHONE.width / 2)).toBeLessThan(2);
    await tile(page, "I-P2").click({ trial: true });

    const peeking = (await tileBoxes(page)).filter((item) => {
      const visible = Math.min(item.x + item.width, PHONE.width) - Math.max(item.x, 0);
      return visible > 20 && visible < item.width;
    });
    const right = peeking.find((item) => item.x > PHONE.width / 2);
    expect(peeking.some((item) => item.x < 0)).toBe(true);
    expect(right).toBeTruthy();
    const id = right!.id.split(":")[1];
    await page.touchscreen.tap((right!.x + PHONE.width) / 2, right!.y + right!.height / 2);
    await expect(tile(page, id)).toHaveAttribute("data-selected", "true");
  });
});
