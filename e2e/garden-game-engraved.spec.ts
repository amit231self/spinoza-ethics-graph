import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const fileUrl = (query = "") => pathToFileURL(resolve("design/ui-previews", "garden-game-engraved.html")).href + query;
const DESKTOP = { width: 1440, height: 950 };
const PHONE = { width: 390, height: 844 };

async function openGame(page: Page, query = "?open=1", size = DESKTOP, random = 0.6) {
  await page.setViewportSize(size);
  await page.addInitScript((value) => { Math.random = () => value; }, random);
  await page.goto(fileUrl(query));
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "open");
  await expect(page.locator(".hex")).toHaveCount(19);
}

const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`);
const hex = (page: Page, id: string) => page.locator(`.hex[data-node-id="${id}"]`);
const token = (page: Page, player: 0 | 1) => page.locator(`[data-player-token="${player}"]`);
const card = (page: Page, id: string) => page.locator(`.game-card[data-card-id="${id}"]`);
const score = (page: Page, player: 0 | 1) => page.locator(`[data-score="${player}"] b`);
const resource = (page: Page, key: "insight" | "clarity" | "joy") => page.locator(`[data-resource="${key}"]`);
const roundLabel = (page: Page) => page.locator("[data-topbar] [data-round]");
const turnLabel = (page: Page) => page.locator("[data-turn-label]");
const apLabel = (page: Page) => page.locator("[data-ap]");
const target = (page: Page) => page.locator("[data-trail-target]");
const progress = (page: Page) => page.locator("[data-objective] [data-trail-progress]");
const logEntries = (page: Page) => page.locator("[data-log] .log-entry");
const rules = (page: Page) => page.locator("[data-rules]");
const drawer = (page: Page) => page.locator("#reading-panel");
const targetRing = (page: Page) => page.locator("[data-target-ring]");

async function expectActions(page: Page, n: number) {
  await expect(apLabel(page)).toHaveAttribute("aria-label", `Actions ${n}`);
  await expect(apLabel(page).locator("b")).toHaveText(String(n));
}
async function roll(page: Page) {
  await action(page, "roll").click();
  await expect(action(page, "roll")).toBeDisabled();
}
async function move(page: Page, id: string) {
  await hex(page, id).click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", id);
}
async function trace(page: Page) {
  await expect(action(page, "trace")).toBeEnabled();
  await action(page, "trace").click();
}

test("opens as a closed oxblood binding and unfolds into the engraved pop-up board", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize(DESKTOP);
  await page.goto(fileUrl());
  await expect(page).toHaveTitle("Garden of Reasons — A Pop-up Quest · Engraved Edition");
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "closed");
  await expect(page.locator("#gg-app")).toHaveAttribute("data-art-draft", "popup-quest-engraved");
  await expect(page.locator("[data-cover-scene]")).toBeVisible();
  await expect(page.locator(".gg-cover-book")).toContainText("Garden");
  await expect(page.locator(".gg-cover-book")).toContainText("Reasons");
  await expect(page.locator(".gg-cover-book")).toContainText("A collector's edition");
  await expect(page.locator(".gg-cover-book")).toContainText("through Spinoza's Ethics");
  await expect(page.locator(".gg-cover-front .pp-cover-ornament")).toHaveCount(1);
  await expect(page.locator(".hex")).toHaveCount(0);
  await expect(page.locator("[data-topbar]")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(DESKTOP.width);
  await page.screenshot({ path: test.info().outputPath("popup-cover.png") });

  await page.getByRole("button", { name: "Open the book", exact: true }).click();
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "opening");
  await expect(page.locator(".gg-lift")).toHaveCount(1);
  await expect(page.locator(".gg-shell")).toHaveClass(/is-unfolding/);
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "open", { timeout: 5000 });
  await expect(page.locator(".gg-lift")).toHaveCount(0);
  await expect(page.locator(".gg-shell")).not.toHaveClass(/is-unfolding/);
  await expect(page.locator(".hex")).toHaveCount(19);
  await expect(page.locator("[data-cover-scene]")).toHaveCount(0);
  await expect(action(page, "roll")).toBeFocused();
  expect(errors).toEqual([]);
});

test("gallery lists the engraved edition for review and keeps every earlier preview", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("design/ui-previews", "index.html")).href);
  await expect(page.locator("a.g-banner")).toHaveAttribute("href", "./garden-game-engraved.html");
  await expect(page.locator("a.g-banner")).toContainText("Engraved Edition");
  await expect(page.locator('iframe[title="Ethica Garden engraved edition preview"]')).toHaveAttribute("src", "./garden-game-engraved.html");
  await expect(page.locator('nav a[href="./garden-game-engraved.html"]')).toHaveCount(1);
  await expect(page.locator(".g-feature")).toHaveAttribute("href", "./garden-game-popup.html");
  await expect(page.locator(".g-feature")).toContainText("The Pop-up Quest");
  await expect(page.locator('iframe[title="Ethica Garden pop-up quest preview"]')).toHaveAttribute("src", "./garden-game-popup.html");
  await expect(page.locator('iframe[title="Ethica Garden art draft preview"]')).toHaveAttribute("src", "./garden-game-premium.html");
  await expect(page.locator('iframe[title="Ethica Garden game preview"]')).toHaveAttribute("src", "./garden-game.html");
  await expect(page.locator('iframe[title="Ethica Reader preview"]')).toHaveAttribute("src", "./reader.html");
  await expect(page.locator('.g-card[href="./garden-game-premium.html"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./garden-game.html"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./garden-game.html?lang=he"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./reader.html"]')).toHaveCount(1);
  await expect(page.locator('nav a[href="./garden-game-popup.html"]')).toHaveCount(1);
  await expect(page.locator('nav a[href="./garden-game-premium.html"]')).toHaveCount(1);
});

test("loads the English pop-up screen offline with local art, fonts, and unique ids", async ({ page }) => {
  const errors: string[] = [];
  const remote: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  await openGame(page);
  await page.evaluate(() => document.fonts.ready);

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(DESKTOP.width);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(DESKTOP.height);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(action(page, "set-lang")).toHaveCount(0);
  for (const selector of ["[data-topbar]", "[data-players]", "[data-log-panel]", "[data-board-panel]", "[data-hex-board]", "[data-dice-tray]", "[data-exchange]", "[data-objective]", "[data-hand]", "[data-actions]", "[data-book-stage]", "[data-inspect]"]) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(page.locator(".pp-brand h1")).toHaveText("Garden of Reasons");
  await expect(page.locator(".pp-brand p")).toContainText("A collector's edition through Spinoza's Ethics");
  await expect(roundLabel(page)).toHaveAttribute("aria-label", "Round 1");
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expectActions(page, 0);
  await expect(resource(page, "insight")).toHaveText("2");
  await expect(resource(page, "clarity")).toHaveText("0");
  await expect(resource(page, "joy")).toHaveText("0");
  await expect(score(page, 0)).toHaveText("0");
  await expect(score(page, 1)).toHaveText("0");
  await expect(page.locator(".player-card[data-player=\"0\"]")).toHaveAttribute("data-active", "true");
  await expect(page.locator(".player-card[data-player=\"1\"]")).toHaveAttribute("data-active", "false");
  await expect(page.locator(".player-card[data-player=\"0\"]")).toContainText("Inquirer");
  await expect(page.locator(".player-card[data-player=\"1\"]")).toContainText("Friend");
  await expect(page.locator("[data-die]")).toHaveCount(2);
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "0");
  await expect(page.locator("[data-trail-title]")).toHaveCount(0);
  await expect(page.locator("[data-trail-select] option")).toHaveCount(4);
  await expect(page.locator(".game-card")).toHaveCount(3);
  await expect(page.locator(".game-card").nth(0)).toHaveAttribute("data-card-id", "clear-distinction");
  await expect(page.locator(".game-card").nth(1)).toHaveAttribute("data-card-id", "sufficient-reason");
  await expect(page.locator(".game-card").nth(2)).toHaveAttribute("data-card-id", "common-notion");
  await expect(page.locator(".game-card__art svg")).toHaveCount(3);
  await expect(page.locator(".gg-objective__quote")).toContainText("order and connection of ideas");
  await expect(logEntries(page)).toHaveCount(2);
  await expect(logEntries(page).first()).toContainText("Inquirer's turn");
  await expect(page.locator("body")).not.toContainText(/[\u0590-\u05FF]/);

  const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);

  const fonts = await page.evaluate(() => ({
    loaded: [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/"/g, "")),
    brand: getComputedStyle(document.querySelector(".pp-brand h1")!).fontFamily,
    trail: getComputedStyle(document.querySelector(".pp-objective__card strong")!).fontFamily,
    card: getComputedStyle(document.querySelector(".game-card p")!).fontFamily,
  }));
  // The engraved edition sets its interface in Cormorant Garamond instead of the sans UI face.
  expect(fonts.loaded).toEqual(expect.arrayContaining(["Cinzel", "Cormorant Garamond"]));
  expect(fonts.loaded).not.toContain("Manrope Variable");
  expect(fonts.brand).toContain("Cinzel");
  expect(fonts.trail).toContain("Cormorant Garamond");
  expect(fonts.card).toContain("Cormorant Garamond");
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test("draws engraved plates: hatching, five washed terrains and five distinct card emblems", async ({ page }) => {
  await openGame(page);
  const report = await page.evaluate(() => {
    const art = window.POPUP_ART;
    const terrain = ["summit", "forest", "river", "meadow", "observatory"];
    const cards = ["sufficient-reason", "clear-distinction", "common-notion", "intuitive-glance", "joyful-step"];
    const tiles = terrain.map((t) => art.tileFace(t, false));
    const cutouts = terrain.map((t) => art.cutout(t, false));
    return {
      tilesHaveHatch: tiles.every((s) => /stroke-width="\.\d/.test(s)),
      cutoutsEngraved: cutouts.map((s) => ({ ink: s.includes('stroke="#241c13"'), hatch: s.includes("url(#pp-hatch"), fine: (s.match(/stroke-width="\.\d/g) || []).length >= 8 })),
      distinctCutouts: new Set(cutouts).size,
      cards: cards.map((id) => art.cardArt(id)),
      cover: art.coverOrnament(),
      pawns: [art.pawn(0), art.pawn(1)],
      pageEmblem: art.pageEmblem(),
    };
  });
  expect(report.tilesHaveHatch).toBe(true);
  expect(report.distinctCutouts).toBe(5);
  for (const item of report.cutoutsEngraved) { expect(item.ink).toBe(true); expect(item.hatch).toBe(true); expect(item.fine).toBe(true); }
  const [dice, deck, eyes, glances, step] = report.cards;
  expect(report.cards.every((s) => s.includes('stroke="#241c13"') && s.includes("url(#pp-hatch"))).toBe(true);
  expect(new Set(report.cards).size).toBe(5);
  expect(new Set(report.cards.map((s) => (s.match(/url\(#pp-card-[a-z]+\)/) || [""])[0])).size).toBe(4);
  // Sufficient Reason: two engraved dice, the first tumbling at -14 degrees.
  expect(dice).toContain("translate(44 39) rotate(-14)");
  expect(dice).toContain("translate(77 41) rotate(12)");
  // Clear Distinction: a fanned deck and one lifted card with the antique diamond.
  expect(deck).toContain("translate(38 71) rotate(-30)");
  expect(deck).toContain("translate(89 39) rotate(9)");
  // Common Notion: two irises and the shared gold lens between them.
  expect(eyes).toContain('r="8.2"');
  expect((eyes.match(/r="8\.2"/g) || []).length).toBe(2);
  expect(eyes).toContain("M51.6 38 Q60 28.4 68.4 38");
  // Intuitive Glance: two suns over one eye.
  expect((glances.match(/fill="#e4d0a0"/g) || []).length).toBe(2);
  expect((glances.match(/<circle /g) || []).length).toBeGreaterThanOrEqual(14);
  // Joyful Step: one footprint with the three-lobed joy petal and a rising dotted path.
  expect(step).toContain("M0 -15.4 C7.8 -15.4");
  expect(step).toContain("M12 20.4C7.8 16.6");
  expect(step).toContain("stroke-dasharray=\"1.2 3.4\"");
  // Cover: tooled hexagon holding the six-petal rose (six circles around the centre), no tree.
  expect((report.cover.match(/<circle cx=/g) || []).length).toBeGreaterThanOrEqual(10);
  expect(report.cover).toContain("points=");
  expect(report.cover).not.toContain("M${cx} 334");
  expect(report.pawns[0]).toContain("url(#pp-pawn-gold)");
  expect(report.pawns[1]).toContain("url(#pp-pawn-teal)");
  expect(report.pageEmblem).toContain('stroke="#6b5333"');
  expect(report.pageEmblem).toContain("<polygon");
  await expect(page.locator(".hex__pop svg").first()).toBeVisible();
});

test("stages 19 tiles as 3D pop-up pieces with real stops, links, pawns, and a target ring", async ({ page }) => {
  await openGame(page);
  const stopIds = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes
    .map((node) => ({ order: Number((node as HTMLElement).dataset.stop), id: (node as HTMLElement).dataset.nodeId }))
    .sort((a, b) => a.order - b.order).map((x) => x.id));
  expect(stopIds).toEqual(["I-D3", "I-P2", "I-P6", "I-P7", "I-P11"]);
  const terrains = await page.locator(".hex").evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.terrain));
  const counts: Record<string, number> = {};
  for (const name of terrains) if (name) counts[name] = (counts[name] || 0) + 1;
  expect(Object.keys(counts).sort()).toEqual(["forest", "meadow", "observatory", "river", "summit"]);
  expect(Object.values(counts).sort()).toEqual([3, 4, 4, 4, 4]);
  const stopTerrains = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes
    .map((node) => ({ order: Number((node as HTMLElement).dataset.stop), terrain: (node as HTMLElement).dataset.terrain }))
    .sort((a, b) => a.order - b.order).map((x) => x.terrain));
  expect(stopTerrains).toEqual(["summit", "forest", "river", "meadow", "observatory"]);

  // Every hex is a thick paper tile with a printed face, a standing cut-out, and a front plaque.
  await expect(page.locator(".hex .hex-face-svg")).toHaveCount(19);
  await expect(page.locator(".hex .hex__pop .hex-pop-svg")).toHaveCount(19);
  await expect(page.locator(".hex .hex__edge--low")).toHaveCount(19);
  await expect(page.locator(".hex .hex__edge--mid")).toHaveCount(19);
  await expect(page.locator(".hex .hex__plaque .type-dot")).toHaveCount(19);
  await expect(page.locator(".hex .hex__plaque")).toHaveCount(19);
  await expect(page.locator(".hex .hex__pop svg path").first()).toBeAttached();
  await expect(page.locator(".hex__pennant")).toHaveCount(0);

  const geometry = await hex(page, "I-D3").evaluate((el) => {
    const pop = el.querySelector(".hex__pop") as HTMLElement;
    const face = el.querySelector(".hex__face") as HTMLElement;
    const edge = el.querySelector(".hex__edge--mid") as HTMLElement;
    const spread = el.closest(".gg-spread") as HTMLElement;
    const book = el.closest(".gg-book") as HTMLElement;
    const parse = (transform: string) => {
      const values = transform.match(/matrix3d\(([^)]+)\)/)?.[1]?.split(",").map(Number) || [];
      return { is3d: values.length === 16, m14: values[14] ?? 0 };
    };
    return {
      pop: parse(getComputedStyle(pop).transform),
      face: parse(getComputedStyle(face).transform),
      edge: parse(getComputedStyle(edge).transform),
      spreadStyle: getComputedStyle(spread).transformStyle,
      bookStyle: getComputedStyle(book).transformStyle,
      stageRx: getComputedStyle(el.closest(".gg-stage") as HTMLElement).getPropertyValue("--rx").trim(),
    };
  });
  expect(geometry.pop.is3d).toBe(true);
  expect(geometry.face.is3d).toBe(true);
  expect(geometry.edge.is3d).toBe(true);
  expect(geometry.face.m14).toBeGreaterThan(geometry.edge.m14);
  expect(geometry.spreadStyle).toBe("preserve-3d");
  expect(geometry.bookStyle).toBe("preserve-3d");
  expect(geometry.stageRx).toBe("50deg");

  await expect(page.locator(".hex[data-target=\"true\"]")).toHaveCount(1);
  await expect(hex(page, "I-D3")).toHaveAttribute("data-target", "true");
  await expect(hex(page, "I-D3")).toHaveClass(/is-target/);
  await expect(targetRing(page)).toHaveCount(1);
  await expect(targetRing(page)).toHaveAttribute("data-target-ring", "I-D3");
  await expect(hex(page, "I-D3").locator("[data-target-ring] polygon")).toHaveCount(2);
  await expect(page.locator("[data-stop-badge]")).toHaveCount(5);

  const links = await page.locator(".hex-link").evaluateAll((groups) => groups.map((group) => ({
    from: (group as SVGGElement).dataset.edgeFrom, to: (group as SVGGElement).dataset.edgeTo, kind: (group as SVGGElement).dataset.edgeKind,
  })));
  expect(links.length).toBeGreaterThanOrEqual(10);
  expect(links.filter((link) => link.kind === "proof").length).toBeGreaterThan(0);
  expect(links.filter((link) => link.kind === "sequence").length).toBeGreaterThan(0);
  for (const [a, b] of [["I-D3", "I-P2"], ["I-P2", "I-P6"], ["I-P6", "I-P7"], ["I-P7", "I-P11"]]) {
    expect(links.some((link) => link.from === a && link.to === b)).toBe(true);
  }

  // Pawns stand vertically above the board and draw in front of every cut-out.
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-D3");
  await expect(token(page, 0).locator("svg")).toHaveCount(1);
  await expect(token(page, 0)).toHaveClass(/is-active/);
  const tokenStyle = await token(page, 0).evaluate((el) => ({
    transform: getComputedStyle(el).transform,
    standee: getComputedStyle(el.querySelector(".player-token__standee") as HTMLElement).transform,
    lift: (el.closest(".gg-stage") as HTMLElement).style.getPropertyValue("--token-y"),
  }));
  expect(tokenStyle.transform).toMatch(/matrix3d/);
  expect(tokenStyle.standee).toMatch(/matrix3d/);
  expect(tokenStyle.lift).toMatch(/^1[23]\d(\.\d)?px$/);
  const box = (await token(page, 0).locator(".player-token__standee").boundingBox())!;
  const stageBox = (await page.locator(".gg-stage").boundingBox())!;
  expect(box.width).toBeGreaterThan(20);
  expect(box.height).toBeGreaterThan(20);
  expect(box.x).toBeGreaterThan(stageBox.x);
  expect(box.x + box.width).toBeLessThan(stageBox.x + stageBox.width);

  await expect(hex(page, "I-P11")).toHaveAttribute("data-selected", "false");
  await expect(hex(page, "I-P11")).toHaveAccessibleName(/I P11, Proposition, (Flowering meadow|Pine forest|River valley|Snow peak|Star observatory)/);
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I D3");
  await expect(page.locator("[data-inspect-type]")).toHaveText("Definition");
  await expect(page.locator("[data-inspect-text]")).toContainText("By substance, I mean");
});

test("inspects non-linked hexes, rolls dice, moves along a proof link, and keeps a pre-roll action bonus", async ({ page }) => {
  await openGame(page);
  await expect(action(page, "trace")).toBeDisabled();
  await expect(action(page, "claim")).toBeDisabled();
  await expect(hex(page, "I-D3")).toHaveAttribute("data-reachable", "false");
  await hex(page, "I-P11").click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P11");
  await expect(hex(page, "I-P11")).toHaveAttribute("data-selected", "true");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(logEntries(page)).toHaveCount(2);

  await hex(page, "I-P5").click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(page.locator(".gg-inspect__hint")).toHaveText("Roll the dice first.");
  await expect(logEntries(page)).toHaveCount(2);

  // A card played before rolling adds actions that the dice roll must keep.
  await card(page, "sufficient-reason").locator("[data-action=\"play-card\"]").click();
  await expect(resource(page, "insight")).toHaveText("1");
  await expectActions(page, 2);
  await expect(page.locator(".game-card")).toHaveCount(2);
  await expect(logEntries(page).nth(1)).toContainText("Inquirer played Sufficient Reason.");

  await roll(page);
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "4");
  await expect(page.locator("[data-die=\"1\"]")).toHaveAttribute("data-value", "4");
  await expectActions(page, 10);
  await expect(page.locator("[data-dice-status]")).toHaveText("10 actions this turn");
  await expect(logEntries(page).first()).toContainText("Inquirer rolled 4 and 4 — 8 actions.");
  await expect(hex(page, "I-P2")).toHaveAttribute("data-reachable", "true");
  await expect(hex(page, "I-D3")).toHaveAttribute("data-reachable", "false");
  await expect(hex(page, "I-P11")).toHaveAttribute("data-reachable", "false");

  await move(page, "I-P2");
  await expectActions(page, 9);
  await expect(hex(page, "I-P2")).toHaveAttribute("data-selected", "true");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P2");
  await expect(logEntries(page).first()).toContainText("Inquirer moved to I P2 (−1 action).");

  // I-P2 rests on I-P11 by a proof reference, but the tiles are not neighbours: the thread is visible,
  // yet only inspection happens when the distant tile is clicked.
  await expect(page.locator('.reason-thread[data-thread-from="I-P2"][data-thread-to="I-P11"]')).toHaveCount(1);
  await hex(page, "I-P11").click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P2");
  await expectActions(page, 9);
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P11");
});

test("lays the page out by the order of reasons, lifts every real link, and lets reason chips walk the argument", async ({ page }) => {
  await openGame(page);

  // Foundations settle at the roots and later propositions rise: non-stop tiles never step back in rank.
  const fill = await page.locator(".hex:not([data-stop])").evaluateAll((nodes) => nodes.map((node) => {
    const el = node as HTMLElement;
    return { top: parseFloat(el.style.top), rank: (el.dataset.rank || "").split(".").map(Number), type: el.dataset.type || "", id: el.dataset.nodeId || "" };
  }));
  expect(fill).toHaveLength(14);
  const bottomUp = [...fill].sort((a, b) => b.top - a.top);
  for (let i = 1; i < bottomUp.length; i++) {
    const [pa, la, na] = bottomUp[i - 1].rank;
    const [pb, lb, nb] = bottomUp[i].rank;
    expect(pa - pb || la - lb || na - nb, `${bottomUp[i - 1].rank} sits below ${bottomUp[i].rank}`).toBeLessThanOrEqual(0);
  }
  expect(bottomUp.slice(0, 3).map((tile) => tile.type).sort()).toEqual(["axiom", "axiom", "definition"]);
  await expect(page.locator(".gg-page-ascent")).toContainText("Order of reasons");
  await expect(page.locator(".gg-page-ascent")).toContainText("Roots");
  await expect(page.locator(".gg-page-ascent")).toContainText("Crown");

  // The quest trail is a solid ribbon of real references along the climb.
  const trailLinks = await page.locator(".hex-link.is-trail").evaluateAll((groups) => groups.map((g) => `${(g as SVGGElement).dataset.edgeFrom}>${(g as SVGGElement).dataset.edgeTo}`));
  for (const [a, b] of [["I-D3", "I-P2"], ["I-P2", "I-P6"], ["I-P6", "I-P7"], ["I-P7", "I-P11"]]) {
    expect(trailLinks, `${a} → ${b}`).toContain(`${a}>${b}`);
  }
  const stitches = await page.locator(".hex-link").evaluateAll((groups) => groups.map((g) => `${(g as SVGGElement).dataset.edgeFrom}>${(g as SVGGElement).dataset.edgeTo}`));

  // Selecting a tile lights its real relations to distant tiles as threads, and never duplicates a stitch.
  const threads = async () => page.locator(".reason-thread").evaluateAll((groups) => groups.map((g) => ({
    from: (g as SVGGElement).dataset.threadFrom || "", to: (g as SVGGElement).dataset.threadTo || "",
    kind: (g as SVGGElement).dataset.threadKind || "", dir: (g as SVGGElement).dataset.threadDirection || "",
  })));
  await expect(page.locator("[data-reason-threads]")).toHaveCount(1);
  const startThreads = await threads();
  expect(startThreads.map((t) => `${t.from}>${t.to}`).sort()).toEqual(["I-D3>I-P10", "I-D3>I-P15", "I-D3>I-P28", "I-D3>I-P4", "I-D3>I-P6"]);
  for (const thread of startThreads) {
    expect(thread.dir).toBe("out");
    expect(stitches).not.toContain(`${thread.from}>${thread.to}`);
  }
  const threadStyle = await page.locator(".gg-threads").evaluate((el) => ({
    transform: getComputedStyle(el).transform, lift: (el.closest(".gg-stage") as HTMLElement).style.getPropertyValue("--thread-y"),
  }));
  expect(threadStyle.transform).toMatch(/matrix3d/);
  expect(threadStyle.lift).toMatch(/^1[012]\d(\.\d)?px$/);

  // The reasons row names direct proof and sequence neighbours; the start tile has eight leads, seven shown.
  await expect(page.locator('[data-reasons-group="depends"] .reason-chip')).toHaveCount(0);
  await expect(page.locator('[data-reasons-group="leads"] .reason-chip')).toHaveCount(7);
  await expect(page.locator('[data-reasons-group="leads"] .reasons-more')).toHaveText("+1");

  await hex(page, "I-P2").click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P2");
  await expect(page.locator('[data-reasons-group="depends"] .reason-chip')).toHaveText(["I D3", "I P1"]);
  await expect(page.locator('[data-reasons-group="leads"] .reason-chip')).toHaveText(["I P3", "I P6", "I P11", "I P12"]);
  const p2Threads = await threads();
  expect(p2Threads).toHaveLength(2);
  expect(p2Threads).toEqual(expect.arrayContaining([
    expect.objectContaining({ from: "I-P2", to: "I-P11", kind: "proof", dir: "out" }),
    expect.objectContaining({ from: "I-P2", to: "I-P3", kind: "sequence", dir: "out" }),
  ]));
  for (const thread of p2Threads) expect(stitches).not.toContain(`${thread.from}>${thread.to}`);

  // A reason chip follows the argument to its neighbour without spending an action or moving the pawn.
  await page.locator('[data-reasons-group="depends"] .reason-chip[data-inspect-node="I-P1"]').click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P1");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  expect(await threads()).toEqual([expect.objectContaining({ from: "I-P1", to: "I-P5", kind: "proof", dir: "out" })]);
  await page.locator('.reason-chip[data-inspect-node="I-P2"]').click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P2");

  // Reasons that are not on this page stay visible but dimmed and dashed.
  await hex(page, "I-P11").click();
  await expect(page.locator('[data-reasons-group="depends"] .reason-chip.is-off-page')).toHaveText(["I D6"]);
  await expect(page.locator('[data-reasons-group="depends"] .reason-chip:not(.is-off-page)')).toHaveText(["I A1", "I P2", "I P7", "I P10"]);
});

test("claims a waypoint and traces the trail proof for rewards", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await move(page, "I-P5");
  await expectActions(page, 7);
  await expect(action(page, "claim")).toBeEnabled();
  await action(page, "claim").click();
  await expectActions(page, 6);
  await expect(resource(page, "insight")).toHaveText("3");
  await expect(score(page, 0)).toHaveText("1");
  await expect(hex(page, "I-P5")).toHaveAttribute("data-claimed-by", "0");
  await expect(hex(page, "I-P5").locator(".hex__seal")).toBeVisible();
  await expect(hex(page, "I-P5").locator(".hex__seal svg")).toHaveCount(1);
  await expect(logEntries(page).first()).toContainText("Inquirer claimed I P5: +1 insight, +1 blessedness.");
  await expect(action(page, "claim")).toBeDisabled();

  await move(page, "I-D3");
  await expectActions(page, 5);
  await expect(action(page, "trace")).toBeEnabled();
  await trace(page);
  await expectActions(page, 3);
  await expect(score(page, 0)).toHaveText("4");
  await expect(resource(page, "clarity")).toHaveText("1");
  await expect(resource(page, "joy")).toHaveText("1");
  await expect(page.locator(".game-card")).toHaveCount(4);
  await expect(hex(page, "I-D3")).toHaveAttribute("data-traced-by", "0");
  await expect(hex(page, "I-D3").locator(".hex__seal--flag")).toBeVisible();
  await expect(hex(page, "I-D3").locator(".hex__badge.is-done")).toContainText("");
  await expect(target(page)).toHaveText("I P2");
  await expect(progress(page)).toHaveText("Stop 2 of 5");
  await expect(targetRing(page)).toHaveAttribute("data-target-ring", "I-P2");
  await expect(hex(page, "I-P2")).toHaveAttribute("data-target", "true");
  await expect(logEntries(page).filter({ hasText: "Inquirer traced I D3: +3 blessedness, +1 clarity, +1 joy, and a card." })).toHaveCount(1);
  await expect(action(page, "trace")).toBeDisabled();
});

test("plays reason cards and uses Study, Meditate, and Reflect", async ({ page }) => {
  await openGame(page);
  await expect(action(page, "exchange-study")).toBeEnabled();
  await expect(action(page, "exchange-meditate")).toBeDisabled();
  await expect(action(page, "exchange-reflect")).toBeDisabled();
  await action(page, "exchange-study").click();
  await expect(resource(page, "insight")).toHaveText("0");
  await expect(page.locator(".game-card")).toHaveCount(4);
  await expect(page.locator(".game-card").last()).toHaveAttribute("data-card-id", "intuitive-glance");
  await expect(action(page, "exchange-study")).toBeDisabled();
  await expect(logEntries(page).first()).toContainText("Inquirer studied: traded 2 insight for a card.");

  await action(page, "new-game").click();
  await expect(page.locator(".game-card")).toHaveCount(3);
  await roll(page);
  await expect(card(page, "sufficient-reason").locator("[data-action=\"play-card\"]")).toBeEnabled();
  await card(page, "sufficient-reason").locator("[data-action=\"play-card\"]").click();
  await expect(resource(page, "insight")).toHaveText("1");
  await expectActions(page, 10);
  await expect(page.locator(".game-card")).toHaveCount(2);
  await expect(card(page, "sufficient-reason")).toHaveCount(0);

  await card(page, "clear-distinction").locator("[data-action=\"play-card\"]").click();
  await expect(resource(page, "insight")).toHaveText("0");
  expect(await page.locator(".game-card").evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.cardId))).toEqual(["common-notion", "intuitive-glance"]);
  await expect(card(page, "common-notion").locator("[data-action=\"play-card\"]")).toBeDisabled();
  await expect(card(page, "intuitive-glance").locator("[data-action=\"play-card\"]")).toBeDisabled();
  const insightBefore = await resource(page, "insight").innerText();
  await card(page, "common-notion").locator("[data-action=\"play-card\"]").click({ force: true });
  await expect(resource(page, "insight")).toHaveText(insightBefore);

  await trace(page);
  await move(page, "I-P2");
  await trace(page);
  await expect(score(page, 0)).toHaveText("6");
  await expect(resource(page, "clarity")).toHaveText("2");
  await expect(resource(page, "joy")).toHaveText("2");
  await expectActions(page, 5);
  await expect(action(page, "exchange-meditate")).toBeEnabled();
  await expect(action(page, "exchange-reflect")).toBeEnabled();
  await action(page, "exchange-meditate").click();
  await expect(resource(page, "clarity")).toHaveText("0");
  await expectActions(page, 7);
  await expect(action(page, "exchange-meditate")).toBeDisabled();
  await action(page, "exchange-reflect").click();
  await expect(resource(page, "joy")).toHaveText("0");
  await expect(score(page, 0)).toHaveText("7");
  await expect(action(page, "exchange-reflect")).toBeDisabled();
  await expect(logEntries(page).first()).toContainText("Inquirer reflected: traded 2 joy for 1 blessedness.");
});

test("ends a turn, switches hands, and advances the round after Friend", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await expect(target(page)).toHaveText("I P2");
  await action(page, "end-turn").click();
  await expect(turnLabel(page)).toHaveText("Friend's turn");
  await expect(page.locator("#gg-app")).toHaveAttribute("data-active-player", "1");
  await expect(roundLabel(page)).toHaveAttribute("aria-label", "Round 1");
  await expectActions(page, 0);
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "0");
  await expect(action(page, "roll")).toBeEnabled();
  await expect(page.locator(".player-card[data-player=\"1\"]")).toHaveAttribute("data-active", "true");
  await expect(page.locator("[data-hand-owner]")).toHaveText("Friend's hand");
  await expect(token(page, 0)).not.toHaveClass(/is-active/);
  await expect(token(page, 1)).toHaveClass(/is-active/);
  expect(await page.locator(".game-card").evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.cardId))).toEqual(["sufficient-reason", "clear-distinction", "joyful-step"]);

  await card(page, "joyful-step").locator("[data-action=\"play-card\"]").click();
  await expect(resource(page, "joy")).toHaveText("1");
  await expect(page.locator(".game-card")).toHaveCount(2);
  await roll(page);
  await hex(page, "I-P2").click();
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-P2");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await trace(page);
  await expect(score(page, 1)).toHaveText("3");
  await expect(target(page)).toHaveText("I P6");
  await action(page, "end-turn").click();
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expect(roundLabel(page)).toHaveAttribute("aria-label", "Round 2");
  await expect(roundLabel(page)).toContainText("II");
  await expectActions(page, 0);
  await expect(page.locator(".game-card").first()).toHaveAttribute("data-card-id", "clear-distinction");
  await expect(logEntries(page).first()).toContainText("Inquirer's turn.");
});

test("completes the trail with a winner overlay, reports a full hand, and Play again resets", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await move(page, "I-P2");
  await trace(page);
  await move(page, "I-P6");
  await trace(page);
  await expect(score(page, 0)).toHaveText("9");
  await expect(page.locator(".game-card")).toHaveCount(5);
  // The third trace is rewarded with a card while the hand is already full: the log says so.
  await expect(logEntries(page).first()).toContainText("Hand is full.");
  await expect(logEntries(page).filter({ hasText: "Inquirer traced I P6" })).toHaveCount(1);
  await action(page, "end-turn").click();

  await roll(page);
  await hex(page, "I-P2").click();
  await hex(page, "I-P6").click();
  await hex(page, "I-P7").click();
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-P7");
  await trace(page);
  await expect(score(page, 1)).toHaveText("3");
  await expect(target(page)).toHaveText("I P11");
  await hex(page, "I-P11").click();
  await trace(page);

  const overlay = page.locator("[data-end-overlay]");
  await expect(overlay).toBeVisible();
  await expect(page.locator("[data-end-title]")).toHaveText("Trail complete!");
  await expect(page.locator("[data-end-winner]")).toHaveText("Inquirer wins with 9 blessedness.");
  await expect(page.locator("[data-end-score=\"0\"]")).toContainText("Inquirer");
  await expect(page.locator("[data-end-score=\"0\"]")).toContainText("9");
  await expect(page.locator("[data-end-score=\"1\"]")).toContainText("Friend");
  await expect(page.locator("[data-end-score=\"1\"]")).toContainText("6");
  await expect(page.locator("#gg-app")).toHaveAttribute("data-over", "true");
  await expect(targetRing(page)).toHaveCount(0);
  for (const name of ["roll", "claim", "trace", "end-turn"]) await expect(action(page, name)).toBeDisabled();
  await expect(action(page, "play-again")).toBeFocused();
  await page.screenshot({ path: test.info().outputPath("popup-end.png") });

  await action(page, "play-again").click();
  await expect(overlay).toHaveCount(0);
  await expect(page.locator("#gg-app")).toHaveAttribute("data-over", "false");
  await expect(roundLabel(page)).toHaveAttribute("aria-label", "Round 1");
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expect(score(page, 0)).toHaveText("0");
  await expect(score(page, 1)).toHaveText("0");
  await expect(target(page)).toHaveText("I D3");
  await expect(progress(page)).toHaveText("Stop 1 of 5");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-D3");
  await expect(hex(page, "I-D3")).toHaveAttribute("data-target", "true");
  await expect(targetRing(page)).toHaveAttribute("data-target-ring", "I-D3");
  await expect(action(page, "roll")).toBeEnabled();
});

test("chooses any of the four real trails and resets the game", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await page.locator("[data-trail-select]").selectOption("emotions");
  await expect(page.locator(".pp-objective__card strong")).toHaveText("The Life of the Emotions");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(6);
  await expect(target(page)).toHaveText("III P6");
  await expect(targetRing(page)).toHaveAttribute("data-target-ring", "III-P6");
  await expect(roundLabel(page)).toHaveAttribute("aria-label", "Round 1");
  await expect(score(page, 0)).toHaveText("0");
  await expectActions(page, 0);
  await expect(page.locator("[data-trail-select]")).toHaveValue("emotions");
  expect(page.url()).toContain("trail=emotions");

  await page.locator("[data-trail-select]").selectOption("mind-and-body");
  await expect(page.locator(".pp-objective__card strong")).toHaveText("Mind and Body");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(5);
  await expect(target(page)).toHaveText("I A4");

  await page.locator("[data-trail-select]").selectOption("freedom");
  await expect(page.locator(".pp-objective__card strong")).toHaveText("Freedom and Blessedness");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(6);
  await expect(target(page)).toHaveText("V P27");
  const stopIds = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.nodeId).sort());
  expect(stopIds).toEqual(["V-P27", "V-P32", "V-P36", "V-P37", "V-P38", "V-P42"]);

  await page.goto(fileUrl("?trail=mind-and-body"));
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "open");
  await expect(page.locator(".hex")).toHaveCount(19);
  await expect(page.locator(".pp-objective__card strong")).toHaveText("Mind and Body");
  await expect(page.locator("[data-trail-select]")).toHaveValue("mind-and-body");
});

test("inspects a hex, opens the reading folio, follows links, and opens How to play", async ({ page }) => {
  await openGame(page);
  await hex(page, "I-P2").click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P2");
  await expect(page.locator("[data-inspect-type]")).toHaveText("Proposition");
  await expect(page.locator("[data-inspect-text]")).toContainText("Two substances, whose attributes are different");
  await expect(drawer(page)).toHaveCount(0);
  await action(page, "open-source").click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).locator("h2")).toHaveText("Part I Proposition II");
  await expect(drawer(page).locator(".source-notice")).toContainText("Elwes translation, 1883");
  await expect(drawer(page).locator('.source-section[data-section-kind="statement"] h3')).toHaveText("Statement");
  await expect(drawer(page).locator('.source-section[data-section-kind="proof"] h3')).toHaveText("Proof");
  for (const body of await drawer(page).locator(".source-body").all()) {
    await expect(body).toHaveAttribute("lang", "en");
    await expect(body).toHaveAttribute("dir", "ltr");
    await expect(body).toHaveCSS("direction", "ltr");
  }
  await expect(drawer(page).locator(".conn-group h3")).toHaveText(["Depends on 2", "Leads to 4", "Mentioned in notes 0"]);
  await expect(drawer(page).locator("[data-action=\"close-source\"]").last()).toBeFocused();

  const cite = drawer(page).locator('.cite[data-cite-target="I-D3"]').first();
  await cite.click();
  await expect(drawer(page).locator("h2")).toHaveText("Part I Definition III");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I D3");
  await expect(drawer(page).locator('.source-body[lang="en"][dir="ltr"]').first()).toContainText("By substance, I mean");

  await drawer(page).locator('.conn-entry[data-node-id="I-P1"]').click();
  await expect(drawer(page).locator("h2")).toHaveText("Part I Proposition I");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P1");
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);
  await expect(action(page, "open-source")).toBeFocused();
  await expect(hex(page, "I-P1")).toHaveAttribute("data-selected", "true");

  await action(page, "toggle-rules").click();
  await expect(rules(page)).toBeVisible();
  await expect(rules(page).locator("li")).toHaveCount(5);
  await expect(rules(page)).toContainText("Roll two dice to gain actions");
  await expect(rules(page)).toContainText("Geometry of reasons");
  await expect(rules(page).locator("[data-action=\"close-rules\"]").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(rules(page)).toHaveCount(0);
  await expect(action(page, "toggle-rules")).toBeFocused();
});

test("all controls have accessible names and work by keyboard", async ({ page }) => {
  await openGame(page);
  const controls = page.locator('button, select, input, textarea, a[href], [role="button"], [role="tab"]').filter({ visible: true });
  expect(await controls.count()).toBeGreaterThan(20);
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName(/\S/);
  const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await expect(page.getByRole("button", { name: "Roll dice", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Roll dice", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expectActions(page, 8);
  await hex(page, "I-D3").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I D3");
  await page.getByRole("button", { name: "Trace proof", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(target(page)).toHaveText("I P2");
  await expect(page.getByRole("button", { name: "Open source", exact: true })).toBeVisible();
});

test("reduced motion opens the book without transitions while the game stays usable", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(fileUrl());
  await expect(page.locator("#gg-app")).toHaveAttribute("data-motion", "static");
  await page.getByRole("button", { name: "Open the book", exact: true }).click();
  await expect(page.locator("#gg-app")).toHaveAttribute("data-phase", "open");
  await expect(page.locator(".gg-lift")).toHaveCount(0);
  const styles = await page.evaluate(() => ({
    card: getComputedStyle(document.querySelector(".game-card")!).transitionDuration,
    hex: getComputedStyle(document.querySelector(".hex")!).transitionDuration,
    button: getComputedStyle(document.querySelector(".pp-btn")!).transitionDuration,
    ring: getComputedStyle(document.querySelector(".hex__ring")!).animationName,
    token: getComputedStyle(document.querySelector(".player-token__standee")!).animationName,
    pop: getComputedStyle(document.querySelector(".hex__pop")!).animationName,
  }));
  expect(styles.card).toBe("0s");
  expect(styles.hex).toBe("0s");
  expect(styles.button).toBe("0s");
  expect(styles.ring).toBe("none");
  expect(styles.token).toBe("none");
  expect(styles.pop).toBe("none");
  await roll(page);
  await trace(page);
  await expect(target(page)).toHaveText("I P2");
  await expect(score(page, 0)).toHaveText("3");
});

test.describe("phone", () => {
  test.use({ hasTouch: true });

  test("pans the pop-up stage, keeps the target in view, and plays a turn without overflow", async ({ page }) => {
    await openGame(page, "?open=1", PHONE);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
    await expect(page.locator("[data-cover-scene]")).toHaveCount(0);
    await expect(page.locator("[data-topbar]")).toBeVisible();
    await expect(page.locator("[data-hex-board]")).toBeVisible();
    await expect(page.locator(".hex")).toHaveCount(19);
    const board = (await page.locator("[data-hex-board]").boundingBox())!;
    expect(board.width).toBeGreaterThan(300);
    await expect(action(page, "roll")).toBeVisible();

    const stage = page.locator("[data-book-stage]");
    const stageBox = (await stage.boundingBox())!;
    const targetBox = (await hex(page, "I-D3").boundingBox())!;
    expect(targetBox.x).toBeGreaterThanOrEqual(stageBox.x - 2);
    expect(targetBox.x + targetBox.width).toBeLessThanOrEqual(stageBox.x + stageBox.width + 2);
    const pan = await stage.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, left: el.scrollLeft }));
    expect(pan.scroll).toBeGreaterThan(pan.client);

    await roll(page);
    await trace(page);
    await expect(target(page)).toHaveText("I P2");
    await expect(score(page, 0)).toHaveText("3");
    await expect(targetRing(page)).toHaveAttribute("data-target-ring", "I-P2");
    // After the trail advances the stage pans so the new target is inside the visible page.
    await expect.poll(async () => (await stage.evaluate((el) => el.scrollLeft)) !== pan.left).toBe(true);
    await expect.poll(async () => {
      const s = (await stage.boundingBox())!;
      const h = (await hex(page, "I-P2").boundingBox())!;
      return h.x + h.width / 2 >= s.x && h.x + h.width / 2 <= s.x + s.width;
    }).toBe(true);
    await hex(page, "I-P2").click();
    await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P2");
    await action(page, "open-source").scrollIntoViewIfNeeded();
    await action(page, "open-source").click();
    await expect(drawer(page)).toBeVisible();
    const box = (await drawer(page).boundingBox())!;
    expect(Math.round(box.width)).toBe(PHONE.width);
    await expect(drawer(page).locator("h2")).toHaveText("Part I Proposition II");
    await drawer(page).locator('[data-action="close-source"]').last().click();
    await expect(drawer(page)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
    const hand = page.locator("[data-hand]");
    await expect(hand).toBeVisible();
    await expect(page.locator(".game-card")).toHaveCount(4);
    const cards = await page.locator(".gg-hand__cards").evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(cards.scroll).toBeGreaterThan(cards.client);
  });

  test("stays contained at 390 and 360 and keeps playing", async ({ page }) => {
    await openGame(page, "?open=1", PHONE);
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      for (const selector of ["[data-actions] [data-action=\"roll\"]", "[data-actions] [data-action=\"end-turn\"]", "[data-trail-select]", "[data-action=\"new-game\"]", ".pp-brand h1", ".hud-turn"]) {
        const found = (await page.locator(selector).boundingBox())!;
        expect(found.x, `${width} ${selector}`).toBeGreaterThanOrEqual(-1);
        expect(found.x + found.width, `${width} ${selector}`).toBeLessThanOrEqual(width + 1);
      }
    }
    await page.setViewportSize({ width: 360, height: 844 });
    await page.screenshot({ path: test.info().outputPath("popup-phone-360.png") });
    await action(page, "new-game").click();
    await roll(page);
    await trace(page);
    await expect(target(page)).toHaveText("I P2");
    await expectActions(page, 6);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });
});
