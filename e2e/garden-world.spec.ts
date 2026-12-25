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
  for (const layer of ["backdrop", "mountain", "paths", "tiles", "ambient", "hud"]) {
    await expect(page.locator(`[data-world-stage] [data-world-${layer}]`), layer).toBeVisible();
  }
  for (const layer of ["island", "cliff"]) await expect(page.locator(`[data-world-${layer}]`), layer).toHaveCount(0);
  const plate = page.locator("[data-world-backdrop] img");
  await expect(plate).toHaveAttribute("src", "./assets/alpine-ascent.jpg");
  await expect.poll(() => plate.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThanOrEqual(1600);
  const fonts = await page.evaluate(async () => (await document.fonts.load('16px "Manrope Variable"')).length);
  expect(fonts).toBeGreaterThan(0);
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test("climbs the I-P2 neighbourhood with compact waypoints", async ({ page }) => {
  await openWorld(page);
  await expect(tile(page, "I-P2")).toHaveAttribute("data-role", "focus");
  await expect(page.locator(".world-tile")).toHaveCount(7);
  const stage = await box(page, "[data-world-stage]");
  const focus = await box(page, '.world-tile[data-node-id="I-P2"]');
  const centre = (item: Box) => ({ x: item.x + item.width / 2, y: item.y + item.height / 2 });
  expect(Math.abs(centre(focus).x - (stage.x + stage.width / 2))).toBeLessThan(stage.width * 0.15);
  expect(Math.abs(centre(focus).y - (stage.y + stage.height / 2))).toBeLessThan(stage.height * 0.15);
  for (const [ids, role, side] of [[["I-D3", "I-P1"], "up", -1], [["I-P3", "I-P6", "I-P11", "I-P12"], "down", 1]] as const) {
    for (const id of ids) {
      await expect(tile(page, id)).toHaveAttribute("data-role", role);
      const other = centre(await box(page, `.world-tile[data-node-id="${id}"]`));
      expect(Math.sign(other.x - centre(focus).x), id).toBe(side);
      // Prerequisites sit below the camp (+y), dependents above it (-y).
      expect((centre(focus).y - other.y) * side, id).toBeGreaterThanOrEqual(18);
    }
  }
  const statements = await page.evaluate(() => (window as unknown as {
    PREVIEW_DATA: { corpus: { nodes: { id: string; statement: string }[] } };
  }).PREVIEW_DATA.corpus.nodes.map((node) => [node.id, node.statement] as const));
  for (const stone of await page.locator("button.world-tile").all()) {
    for (const part of [".world-tile__cairn", ".type-dot", ".world-tile__ref", ".world-tile__type", ".waypoint__state"]) {
      await expect(stone.locator(part), part).toBeVisible();
    }
    const id = (await stone.getAttribute("data-node-id"))!;
    expect(await stone.innerText()).not.toContain(new Map(statements).get(id)!.slice(0, 30));
    await expect(stone).toHaveAttribute("data-part", "I");
    await expect(stone).toHaveAttribute("aria-label", /Part I .+, (Proposition|Definition), (camp|lower|higher) waypoint/);
    if (id !== "I-P2") expect((await stone.boundingBox())!.width).toBeLessThanOrEqual(170);
  }
  await expect(page.locator(".world-tile__statement, .world-tile__face")).toHaveCount(0);
  await expectNoOverlap(page);
  await expectInsideStage(page);
});

test("draws proof ropes and sequence stones and traces one path at a time", async ({ page }) => {
  await openWorld(page);
  const edges = await page.locator(".world-edge").evaluateAll((groups) => groups.map((group) => {
    const data = (group as SVGGElement).dataset;
    return {
      from: data.edgeFrom!,
      to: data.edgeTo!,
      kind: data.edgeKind!,
      ropes: group.querySelectorAll(".world-edge__rope[marker-end]").length,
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
    if (edge.kind === "proof") expect(edge.ropes).toBe(1);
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
  const camp = (boxes: typeof tilted) => boxes.find((item) => item.id === "focus:I-P2")!;
  expect(Math.abs(camp(await tileBoxes(page)).y - camp(tilted).y)).toBeGreaterThan(15);
  await expectNoOverlap(page);
  await expectAllClickable(page);
  await action(page, "fit").click();
  await expectInsideStage(page);
  await action(page, "reset").click();
  const ridge = await box(page, '.world-tile[data-node-id="I-P2"]');
  const view = await box(page, "[data-world-stage]");
  expect(Math.abs(ridge.y + ridge.height / 2 - (view.y + view.height / 2))).toBeLessThan(2);
  await action(page, "fit").click();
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
  expect((await box(page, '.world-tile[data-node-id="I-P1"]')).y).toBeGreaterThan(focus.y);
  expect((await box(page, '.world-tile[data-node-id="I-P3"]')).y).toBeLessThan(focus.y);
});

test("switches language live without losing the climb", async ({ page }) => {
  await openWorld(page);
  await page.locator('[data-action="set-depth"][data-depth="2"]').click();
  await page.locator('[data-action="toggle-part"][data-part="II"]').click();
  await action(page, "toggle-tilt").click();
  await page.getByRole("button", { name: "Start the trail" }).click();
  await action(page, "trail-next").click();
  const chips = await page.locator(".path-chip").count();

  for (const [lang, dir, progress] of [["he", "rtl", "שלב 2 מתוך 5"], ["en", "ltr", "Step 2 of 5"]]) {
    const button = page.locator(`[data-action="set-lang"][data-lang="${lang}"]`);
    await button.click();
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toBeFocused();
    await expect(tile(page, "I-P2")).toHaveAttribute("data-role", "focus");
    await expect(page.locator('[data-action="set-depth"][data-depth="2"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('[data-action="toggle-part"][data-part="II"]')).toHaveAttribute("aria-pressed", "false");
    await expect(app(page)).toHaveAttribute("data-camera", "overhead");
    await expect(page.locator(".gw-trail__progress")).toHaveText(progress);
    await expect(page.locator(".path-chip")).toHaveCount(chips);
    expect(page.url()).toContain(`lang=${lang}`);
    expect(page.url()).toContain("node=I-P2");
  }
});

test("rests ambient motion when hidden or reduced", async ({ page }) => {
  await openWorld(page);
  await expect(app(page)).toHaveAttribute("data-motion", "running");
  await expect(page.locator(".gw-mote")).toHaveCount(20);
  const setHidden = (hidden: boolean) => page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  await setHidden(true);
  await expect(app(page)).toHaveAttribute("data-motion", "paused");
  await setHidden(false);
  await expect(app(page)).toHaveAttribute("data-motion", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(app(page)).toHaveAttribute("data-motion", "static");
  await expect(page.locator("[data-motion-note]")).toBeVisible();
  await expect(page.locator(".gw-mote").first()).toHaveCSS("animation-name", "none");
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
  const statement = await page.evaluate((id) => (window as unknown as {
    PREVIEW_DATA: { corpus: { nodes: { id: string; statement: string }[] } };
  }).PREVIEW_DATA.corpus.nodes.find((node) => node.id === id)!.statement, target);
  await expect(page.locator("#reading-panel .source-body").first()).toHaveText(statement.trim());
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

test("offers the Trailhead, other trails and How to move", async ({ page }) => {
  await openWorld(page);
  const card = page.locator(".gw-entrance");
  await expect(card).toContainText("Trailhead");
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
  await expect(page.locator(".gw-entrance")).toContainText("ראש השביל");
  await expect(action(page, "back")).toHaveAttribute("aria-label", "חזרה בהיסטוריית הניווט");
  await expect(page.locator(".you-are-here")).toHaveText("אתם כאן");
  await expect(page.locator('#reading-panel [data-section-kind="statement"] h3')).toHaveText("ניסוח");
  await expect(page.locator('#reading-panel [data-group="dependsOn"] h3')).toContainText("נשענת על");
});

test("loads a shared Hebrew URL with the I-P11 climb mirrored for RTL", async ({ page }) => {
  await openWorld(page, "?lang=he&node=I-P11");
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(heading(page)).toHaveText("חלק א׳ · טענה 11");
  const focus = await box(page, '.world-tile[data-node-id="I-P11"]');
  const lower = await box(page, '.world-tile[data-node-id="I-P7"]');
  const higher = await box(page, '.world-tile[data-node-id="I-P12"]');
  expect(lower.x).toBeGreaterThan(focus.x);
  expect(lower.y).toBeGreaterThan(focus.y);
  expect(higher.x).toBeLessThan(focus.x);
  expect(higher.y).toBeLessThan(focus.y);

  const proof = page.locator('.world-edge[data-edge-from="I-P7"][data-edge-to="I-P11"][data-edge-kind="proof"]');
  await expect(proof.locator(".world-edge__rope[marker-end]")).toHaveCount(1);
  const dependent = page.locator('.world-edge[data-edge-from="I-P11"][data-edge-to="I-P12"]');
  await expect(dependent).toHaveCount(1);
  await expect(dependent.locator("[marker-end]")).toHaveCount(1);

  await page.getByRole("button", { name: "התחל במסלול" }).click();
  const stones = page.locator(".gw-stone");
  await expect(stones).toHaveCount(5);
  const stoneX = await stones.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().x));
  for (let i = 1; i < stoneX.length; i++) expect(stoneX[i]).toBeLessThan(stoneX[i - 1]);
  await action(page, "trail-next").click();
  await expect(tile(page, "I-P2")).toHaveAttribute("data-role", "focus");
  const chipX = await page.locator(".path-chip").evaluateAll((items) => items.map((item) => item.getBoundingClientRect().x));
  expect(chipX.length).toBeGreaterThanOrEqual(2);
  expect(chipX[0]).toBeGreaterThan(chipX[chipX.length - 1]);

  await action(page, "level-up").click();
  const menu = page.locator(".node-nav__menu");
  await expect(menu).toBeVisible();
  const nav = (await page.locator(".gw-nav").boundingBox())!;
  const menuBox = (await menu.boundingBox())!;
  expect(Math.abs((menuBox.x + menuBox.width) - (nav.x + nav.width))).toBeLessThan(2);
  const titles = menu.locator(".node-nav__item-title");
  expect(await titles.count()).toBeGreaterThan(1);
  for (const title of await titles.all()) {
    await expect(title).toHaveAttribute("lang", "en");
    await expect(title).toHaveAttribute("dir", "ltr");
    await expect(title).toHaveCSS("direction", "ltr");
  }
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(action(page, "level-up")).toBeFocused();
});

test("renders modern Hebrew copy, local fonts, and LTR Elwes source", async ({ page }) => {
  const remote: string[] = [];
  page.on("request", (request) => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  await openWorld(page, "?lang=he&node=I-P11");
  await expect(hub(page).locator(".world-tile__ref")).toHaveText("א׳ · טענה 11");
  await expect(hub(page).locator(".world-tile__type")).toHaveText("טענה");
  const legend = page.locator("[data-world-legend]");
  for (const label of ["טענה", "הגדרה", "אקסיומה", "פוסטולט", "למה", "הגדרת רגש", "חבל הוכחה", "אבני רצף"]) {
    await expect(legend).toContainText(label);
  }
  await expect(page.locator(".gw-entrance")).toContainText("ראש השביל");
  await expect(page.locator('[data-action="toggle-tilt"]')).toContainText("תצוגת טיפוס");
  await expect(page.locator('[data-camera-bar]')).toContainText("התאם עולם");
  await expect(page.locator('[data-camera-bar]')).toContainText("אפס תצוגה");
  await expect(action(page, "zoom-in")).toHaveAttribute("aria-label", "זום פנימה");
  await expect(action(page, "toggle-guide")).toContainText("איך זזים כאן?");

  for (const body of await page.locator("#reading-panel .source-body").all()) {
    await expect(body).toHaveAttribute("lang", "en");
    await expect(body).toHaveAttribute("dir", "ltr");
    await expect(body).toHaveCSS("direction", "ltr");
  }
  for (const headingEl of await page.locator("#reading-panel .source-section h3").all()) {
    await expect(headingEl).toHaveCSS("direction", "rtl");
  }
  await expect(page.locator("#reading-panel .source-notice")).toContainText("אלווס");
  const snippet = page.locator(".path-chip__title").first();
  await expect(snippet).toHaveAttribute("lang", "en");
  await expect(snippet).toHaveAttribute("dir", "ltr");
  await expect(snippet).toHaveCSS("direction", "ltr");

  const fonts = await page.evaluate(() => ({
    body: getComputedStyle(document.body).fontFamily,
    heading: getComputedStyle(document.querySelector("#reading-panel h2")!).fontFamily,
    control: getComputedStyle(document.querySelector('[data-action="fit"]')!).fontFamily,
    loaded: [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/"/g, "")),
  }));
  expect(fonts.body).toContain("Heebo Variable");
  expect(fonts.control).toContain("Heebo Variable");
  expect(fonts.heading).toContain("Frank Ruhl Libre Variable");
  expect(fonts.loaded).toEqual(expect.arrayContaining(["Heebo Variable", "Frank Ruhl Libre Variable"]));

  for (const [id, ref] of [
    ["I-D3", "א׳ · הגדרה 3"],
    ["I-A4", "א׳ · אקסיומה 4"],
    ["II-A6", "ב׳ · אקסיומה 1 (תנועה ומנוחה)"],
    ["II-A8", "ב׳ · אקסיומה 1 (אופנים של גוף אחד)"],
    ["III-E-GENERAL", "ג׳ · הגדרה כללית של הרגשות"],
  ] as const) {
    await openWorld(page, `?lang=he&node=${id}`);
    await expect(hub(page).locator(".world-tile__ref")).toHaveText(ref);
  }
  expect(remote).toEqual([]);
});

test("keeps focus I-P6 across a live language switch", async ({ page }) => {
  await openWorld(page);
  await tile(page, "I-P6").click();
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P6");
  await page.locator('[data-action="set-depth"][data-depth="2"]').click();
  await page.locator('[data-action="toggle-part"][data-part="II"]').click();
  await action(page, "toggle-tilt").click();
  await page.locator('[data-action="set-lang"][data-lang="he"]').click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P6");
  await expect(hub(page).locator(".world-tile__ref")).toHaveText("א׳ · טענה 6");
  await expect(page.locator('[data-action="set-depth"][data-depth="2"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-action="toggle-part"][data-part="II"]')).toHaveAttribute("aria-pressed", "false");
  await expect(app(page)).toHaveAttribute("data-camera", "overhead");
  expect(page.url()).toContain("lang=he");
  expect(page.url()).toContain("node=I-P6");
  await page.locator('[data-action="set-lang"][data-lang="en"]').click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(hub(page)).toHaveAttribute("data-node-id", "I-P6");
  await expect(hub(page).locator(".world-tile__ref")).toHaveText("I P6");
  await expect(app(page)).toHaveAttribute("data-camera", "overhead");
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

  test("crops to the peaks, pauses on Text and never overflows", async ({ page }) => {
    await openWorld(page, "", PHONE);
    await expect(page.locator("[data-world-backdrop] img")).toHaveCSS("object-position", "44% 46%");
    await expect(page.locator(".gw-mote")).toHaveCount(8);
    await page.getByRole("tab", { name: "Text" }).click();
    await expect(app(page)).toHaveAttribute("data-motion", "paused");
    await page.getByRole("tab", { name: "World" }).click();
    for (const width of [PHONE.width, 360]) {
      await page.setViewportSize({ width, height: PHONE.height });
      for (const lang of ["he", "en"]) {
        const button = page.locator(`[data-action="set-lang"][data-lang="${lang}"]`);
        await button.click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        const found = (await button.boundingBox())!;
        expect(found.x).toBeGreaterThanOrEqual(0);
        expect(found.x + found.width).toBeLessThanOrEqual(width);
      }
    }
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
