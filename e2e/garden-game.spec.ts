import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { expect, test, type Page } from "@playwright/test";

const fileUrl = (query = "") => pathToFileURL(resolve("design/ui-previews", "garden-game.html")).href + query;
const DESKTOP = { width: 1440, height: 950 };
const PHONE = { width: 390, height: 844 };

async function openGame(page: Page, query = "", size = DESKTOP, random = 0.6) {
  await page.setViewportSize(size);
  await page.addInitScript((value) => { Math.random = () => value; }, random);
  await page.goto(fileUrl(query));
  await expect(page.locator(".hex")).toHaveCount(19);
}

const action = (page: Page, name: string) => page.locator(`[data-action="${name}"]`);
const hex = (page: Page, id: string) => page.locator(`.hex[data-node-id="${id}"]`);
const token = (page: Page, player: 0 | 1) => page.locator(`[data-player-token="${player}"]`);
const card = (page: Page, id: string) => page.locator(`.game-card[data-card-id="${id}"]`);
const score = (page: Page, player: 0 | 1) => page.locator(`[data-score="${player}"] b`);
const resource = (page: Page, key: "insight" | "clarity" | "joy") => page.locator(`[data-resource="${key}"]`);
const topRound = (page: Page) => page.locator("[data-topbar] [data-round]");
const turnLabel = (page: Page) => page.locator("[data-turn-label]");
const actionsLeft = (page: Page) => page.locator("[data-ap]");
const target = (page: Page) => page.locator("[data-trail-target]");
const progress = (page: Page) => page.locator("[data-objective] [data-trail-progress]");
const logEntries = (page: Page) => page.locator("[data-log] .log-entry");
const rules = (page: Page) => page.locator("[data-rules]");
const drawer = (page: Page) => page.locator("#reading-panel");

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

test("gallery promotes the hex board game and keeps Reader links", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("design/ui-previews", "index.html")).href);
  await expect(page.locator(".g-card--garden").nth(0)).toHaveAttribute("href", "./garden-game.html");
  await expect(page.locator(".g-card--garden").nth(1)).toHaveAttribute("href", "./garden-game.html?lang=he");
  await expect(page.locator('iframe[title="Ethica Garden game preview"]')).toHaveAttribute("src", "./garden-game.html");
  await expect(page.locator(".g-card[href=\"./garden-game.html\"]")).toHaveCount(1);
  await expect(page.locator('.g-card[href="./garden-game.html?lang=he"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./reader.html"]')).toHaveCount(1);
  await expect(page.locator('.g-card[href="./reader.html?lang=he"]')).toHaveCount(1);
  await expect(page.locator('iframe[title="Ethica Reader preview"]')).toHaveAttribute("src", "./reader.html");
  await expect(page.locator('.g-card[href="./garden.html"], .g-card[href="./garden-world.html"]')).toHaveCount(0);
  await expect(page.locator(".g-notes")).toContainText("garden-game.html");
});

test("loads the full board-game screen offline with real data", async ({ page }) => {
  const errors: string[] = [];
  const remote: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  await openGame(page);

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(DESKTOP.width);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(DESKTOP.height);
  for (const selector of ["[data-topbar]", "[data-players]", "[data-log-panel]", "[data-board-panel]", "[data-hex-board]", "[data-dice-tray]", "[data-exchange]", "[data-objective]", "[data-hand]", "[data-actions]"]) {
    await expect(page.locator(selector)).toBeVisible();
  }
  await expect(topRound(page)).toHaveText("Round 1");
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expect(actionsLeft(page)).toHaveText("Actions 0");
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
  await expect(page.locator("[data-trail-title]")).toHaveText("The Geometrical Method");
  await expect(page.locator("[data-trail-select] option")).toHaveCount(4);
  await expect(page.locator(".game-card")).toHaveCount(3);
  await expect(page.locator(".game-card").nth(0)).toHaveAttribute("data-card-id", "clear-distinction");
  await expect(page.locator(".game-card").nth(1)).toHaveAttribute("data-card-id", "sufficient-reason");
  await expect(page.locator(".game-card").nth(2)).toHaveAttribute("data-card-id", "common-notion");
  await expect(logEntries(page)).toHaveCount(2);
  await expect(logEntries(page).first()).toContainText("Inquirer's turn");
  expect(errors).toEqual([]);
  expect(remote).toEqual([]);
});

test("draws a 19-hex terrain board with real stops, links, tokens, and target", async ({ page }) => {
  await openGame(page);
  const stopIds = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes
    .map((node) => ({ order: Number((node as HTMLElement).dataset.stop), id: (node as HTMLElement).dataset.nodeId }))
    .sort((a, b) => a.order - b.order).map((x) => x.id));
  expect(stopIds).toEqual(["I-D3", "I-P2", "I-P6", "I-P7", "I-P11"]);
  const terrains = await page.locator(".hex").evaluateAll((nodes) => [...new Set(nodes.map((node) => (node as HTMLElement).dataset.terrain))]);
  expect(terrains.length).toBeGreaterThanOrEqual(4);
  await expect(page.locator(".hex[data-target=\"true\"]")).toHaveCount(1);
  await expect(hex(page, "I-D3")).toHaveAttribute("data-target", "true");
  await expect(hex(page, "I-D3")).toHaveClass(/is-target/);
  await expect(page.locator(".hex-pennant")).toHaveCount(1);
  await expect(page.locator(".hex-pennant")).toContainText("Next proof");
  await expect(page.locator(".hex-label-wrap .type-dot")).toHaveCount(19);
  await expect(page.locator(".hex-label-wrap .hex-plaque")).toHaveCount(19);

  const links = await page.locator(".hex-link").evaluateAll((groups) => groups.map((group) => ({
    from: (group as SVGGElement).dataset.edgeFrom, to: (group as SVGGElement).dataset.edgeTo, kind: (group as SVGGElement).dataset.edgeKind,
  })));
  expect(links.length).toBeGreaterThanOrEqual(10);
  expect(links.filter((link) => link.kind === "proof").length).toBeGreaterThan(0);
  expect(links.filter((link) => link.kind === "sequence").length).toBeGreaterThan(0);
  for (const [a, b] of [["I-D3", "I-P2"], ["I-P2", "I-P6"], ["I-P6", "I-P7"], ["I-P7", "I-P11"]]) {
    expect(links.some((link) => link.from === a && link.to === b)).toBe(true);
  }
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-D3");
  await expect(hex(page, "I-P11")).toHaveAttribute("data-selected", "false");
  await expect(hex(page, "I-P11")).toHaveAccessibleName(/I P11, Proposition, (Flowering meadow|Pine forest|River valley|Snow peak|Star observatory)/);
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I D3");
  await expect(page.locator("[data-inspect-type]")).toHaveText("Definition");
  await expect(page.locator("[data-inspect-text]")).toContainText("By substance, I mean");
});

test("inspects non-linked hexes, rolls dice, and moves along a proof link", async ({ page }) => {
  await openGame(page);
  await expect(action(page, "trace")).toBeDisabled();
  await expect(action(page, "claim")).toBeDisabled();
  await hex(page, "I-P11").click();
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P11");
  await expect(hex(page, "I-P11")).toHaveAttribute("data-selected", "true");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(logEntries(page)).toHaveCount(2);

  await hex(page, "I-P5").click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(page.locator(".gg-inspect__hint")).toHaveText("Roll the dice first.");
  await expect(logEntries(page)).toHaveCount(2);

  await roll(page);
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "4");
  await expect(page.locator("[data-die=\"1\"]")).toHaveAttribute("data-value", "4");
  await expect(actionsLeft(page)).toHaveText("Actions 8");
  await expect(page.locator("[data-dice-status]")).toHaveText("8 actions this turn");
  await expect(logEntries(page).first()).toContainText("Inquirer rolled 4 and 4 — 8 actions.");

  await move(page, "I-P2");
  await expect(actionsLeft(page)).toHaveText("Actions 7");
  await expect(hex(page, "I-P2")).toHaveAttribute("data-selected", "true");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P2");
  await expect(logEntries(page).first()).toContainText("Inquirer moved to I P2 (−1 action).");

  await hex(page, "I-P11").click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P2");
  await expect(actionsLeft(page)).toHaveText("Actions 7");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I P11");
});

test("claims a waypoint and traces the trail proof for rewards", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await move(page, "I-P5");
  await expect(actionsLeft(page)).toHaveText("Actions 7");
  await expect(action(page, "claim")).toBeEnabled();
  await action(page, "claim").click();
  await expect(actionsLeft(page)).toHaveText("Actions 6");
  await expect(resource(page, "insight")).toHaveText("3");
  await expect(score(page, 0)).toHaveText("1");
  await expect(hex(page, "I-P5")).toHaveAttribute("data-claimed-by", "0");
  await expect(page.locator('.hex-label-wrap[data-node-id="I-P5"] .hex-seal')).toBeVisible();
  await expect(logEntries(page).first()).toContainText("Inquirer claimed I P5: +1 insight, +1 blessedness.");
  await expect(action(page, "claim")).toBeDisabled();

  await move(page, "I-D3");
  await expect(actionsLeft(page)).toHaveText("Actions 5");
  await expect(action(page, "trace")).toBeEnabled();
  await trace(page);
  await expect(actionsLeft(page)).toHaveText("Actions 3");
  await expect(score(page, 0)).toHaveText("4");
  await expect(resource(page, "clarity")).toHaveText("1");
  await expect(resource(page, "joy")).toHaveText("1");
  await expect(page.locator(".game-card")).toHaveCount(4);
  await expect(hex(page, "I-D3")).toHaveAttribute("data-traced-by", "0");
  await expect(target(page)).toHaveText("I P2");
  await expect(progress(page)).toHaveText("Stop 2 of 5");
  await expect(page.locator("[data-trail-stop=\"1\"]")).toHaveAttribute("data-state", "done");
  await expect(page.locator("[data-trail-stop=\"2\"]")).toHaveAttribute("data-state", "current");
  await expect(logEntries(page).first()).toContainText("Inquirer traced I D3: +3 blessedness, +1 clarity, +1 joy, and a card.");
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
  await expect(actionsLeft(page)).toHaveText("Actions 10");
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
  await expect(actionsLeft(page)).toHaveText("Actions 5");
  await expect(action(page, "exchange-meditate")).toBeEnabled();
  await expect(action(page, "exchange-reflect")).toBeEnabled();
  await action(page, "exchange-meditate").click();
  await expect(resource(page, "clarity")).toHaveText("0");
  await expect(actionsLeft(page)).toHaveText("Actions 7");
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
  await expect(topRound(page)).toHaveText("Round 1");
  await expect(actionsLeft(page)).toHaveText("Actions 0");
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "0");
  await expect(action(page, "roll")).toBeEnabled();
  await expect(page.locator(".player-card[data-player=\"1\"]")).toHaveAttribute("data-active", "true");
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
  await expect(topRound(page)).toHaveText("Round 2");
  await expect(actionsLeft(page)).toHaveText("Actions 0");
  await expect(page.locator(".game-card").first()).toHaveAttribute("data-card-id", "clear-distinction");
  await expect(logEntries(page).first()).toContainText("Inquirer's turn.");
});

test("completes the trail with a winner overlay and Play again resets", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await move(page, "I-P2");
  await trace(page);
  await move(page, "I-P6");
  await trace(page);
  await expect(score(page, 0)).toHaveText("9");
  await expect(logEntries(page).first()).toContainText("Inquirer traced I P6");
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
  for (const name of ["roll", "claim", "trace", "end-turn"]) await expect(action(page, name)).toBeDisabled();

  await action(page, "play-again").click();
  await expect(overlay).toHaveCount(0);
  await expect(page.locator("#gg-app")).toHaveAttribute("data-over", "false");
  await expect(topRound(page)).toHaveText("Round 1");
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expect(score(page, 0)).toHaveText("0");
  await expect(score(page, 1)).toHaveText("0");
  await expect(target(page)).toHaveText("I D3");
  await expect(progress(page)).toHaveText("Stop 1 of 5");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-D3");
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-D3");
  await expect(hex(page, "I-D3")).toHaveAttribute("data-target", "true");
  await expect(action(page, "roll")).toBeEnabled();
});

test("chooses any of the four real trails and resets the game", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await page.locator("[data-trail-select]").selectOption("emotions");
  await expect(page.locator("[data-trail-title]")).toHaveText("The Life of the Emotions");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(6);
  await expect(target(page)).toHaveText("III P6");
  await expect(topRound(page)).toHaveText("Round 1");
  await expect(score(page, 0)).toHaveText("0");
  await expect(actionsLeft(page)).toHaveText("Actions 0");
  await expect(page.locator("[data-trail-select]")).toHaveValue("emotions");
  expect(page.url()).toContain("trail=emotions");

  await page.locator("[data-trail-select]").selectOption("mind-and-body");
  await expect(page.locator("[data-trail-title]")).toHaveText("Mind and Body");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(5);
  await expect(target(page)).toHaveText("I A4");

  await page.locator("[data-trail-select]").selectOption("freedom");
  await expect(page.locator("[data-trail-title]")).toHaveText("Freedom and Blessedness");
  await expect(page.locator(".hex[data-stop]")).toHaveCount(6);
  await expect(target(page)).toHaveText("V P27");
  const stopIds = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes.map((node) => (node as HTMLElement).dataset.nodeId).sort());
  expect(stopIds).toEqual(["V-P27", "V-P32", "V-P36", "V-P37", "V-P38", "V-P42"]);

  await page.goto(fileUrl("?trail=mind-and-body"));
  await expect(page.locator(".hex")).toHaveCount(19);
  await expect(page.locator("[data-trail-title]")).toHaveText("Mind and Body");
  await expect(page.locator("[data-trail-select]")).toHaveValue("mind-and-body");
});

test("inspects a hex, opens the source drawer, follows links, and opens How to play", async ({ page }) => {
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
  await expect(drawer(page).locator(".conn-group h3")).toHaveText(["Depends on (2)", "Leads to (4)", "Mentioned in notes (0)"]);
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
  await expect(rules(page).locator("li")).toHaveCount(4);
  await expect(rules(page)).toContainText("Roll two dice to gain actions");
  await expect(rules(page).locator("[data-action=\"close-rules\"]").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(rules(page)).toHaveCount(0);
  await expect(action(page, "toggle-rules")).toBeFocused();
});

test("switches live to Hebrew RTL, keeps the whole game, and mirrors the board", async ({ page }) => {
  await openGame(page);
  await roll(page);
  await trace(page);
  await move(page, "I-P2");
  await trace(page);
  await hex(page, "I-P6").click();
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P6");
  await expect(score(page, 0)).toHaveText("6");
  await expect(target(page)).toHaveText("I P6");
  const logCount = await logEntries(page).count();

  await page.locator('[data-action="set-lang"][data-lang="he"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(topRound(page)).toHaveText("סבב 1");
  await expect(turnLabel(page)).toHaveText("התור של החוקר");
  await expect(actionsLeft(page)).toHaveText("פעולות 2");
  await expect(resource(page, "insight")).toHaveText("2");
  await expect(resource(page, "clarity")).toHaveText("2");
  await expect(resource(page, "joy")).toHaveText("2");
  await expect(score(page, 0)).toHaveText("6");
  await expect(score(page, 1)).toHaveText("0");
  await expect(target(page)).toHaveText("א׳ · טענה 6");
  await expect(progress(page)).toHaveText("תחנה 3 מתוך 5");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P6");
  await expect(token(page, 1)).toHaveAttribute("data-node-id", "I-D3");
  await expect(page.locator("[data-die=\"0\"]")).toHaveAttribute("data-value", "4");
  await expect(logEntries(page)).toHaveCount(logCount);
  await expect(page.locator(".game-card").first()).toContainText("הבחנה בהירה");
  await expect(page.locator("[data-actions] [data-action=\"end-turn\"]")).toHaveText("סיום התור");
  await expect(page.locator("[data-objective]")).toContainText("משימה");
  await expect(page.locator("[data-players]")).toContainText("החוקר");
  await expect(page.locator("[data-players]")).toContainText("חבר");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("א׳ · טענה 6");

  const stopX = await page.locator(".hex[data-stop]").evaluateAll((nodes) => nodes
    .map((node) => ({ order: Number((node as HTMLElement).dataset.stop), x: node.getBoundingClientRect().x }))
    .sort((a, b) => a.order - b.order).map((item) => item.x));
  for (let i = 1; i < stopX.length; i++) expect(stopX[i]).toBeLessThan(stopX[i - 1]);
  await expect(page.locator(".gg-board")).toBeVisible();

  const fonts = await page.evaluate(() => ({
    body: getComputedStyle(document.body).fontFamily,
    heading: getComputedStyle(document.querySelector("#reading-panel h2, [data-players] strong")!).fontFamily,
    loaded: [...document.fonts].filter((face) => face.status === "loaded").map((face) => face.family.replace(/"/g, "")),
  }));
  expect(fonts.body).toContain("Heebo Variable");
  expect(fonts.loaded).toEqual(expect.arrayContaining(["Heebo Variable", "Frank Ruhl Libre Variable"]));

  await action(page, "open-source").click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).locator("h2")).toHaveText("חלק א׳ · טענה 6");
  await expect(drawer(page).locator('.source-section[data-section-kind="statement"] h3')).toHaveText("ניסוח");
  await expect(drawer(page).locator('.source-section[data-section-kind="proof"] h3')).toHaveText("הוכחה");
  await expect(drawer(page).locator(".source-notice")).toContainText("אלווס");
  await expect(drawer(page).locator(".conn-group h3").first()).toContainText("נשענת על");
  for (const body of await drawer(page).locator(".source-body").all()) {
    await expect(body).toHaveAttribute("lang", "en");
    await expect(body).toHaveAttribute("dir", "ltr");
    await expect(body).toHaveCSS("direction", "ltr");
  }
  for (const headingEl of await drawer(page).locator(".source-section h3").all()) {
    await expect(headingEl).toHaveCSS("direction", "rtl");
  }
  await page.keyboard.press("Escape");
  await expect(drawer(page)).toHaveCount(0);

  await page.locator('[data-action="set-lang"][data-lang="en"]').click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(turnLabel(page)).toHaveText("Inquirer's turn");
  await expect(actionsLeft(page)).toHaveText("Actions 2");
  await expect(score(page, 0)).toHaveText("6");
  await expect(target(page)).toHaveText("I P6");
  await expect(token(page, 0)).toHaveAttribute("data-node-id", "I-P6");
  await expect(page.locator(".game-card").first()).toContainText("Clear Distinction");
});

test("Hebrew URL, modern terms, rules, and local fonts stay intact", async ({ page }) => {
  const remote: string[] = [];
  page.on("request", (request) => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
  await openGame(page, "?lang=he&trail=emotions");
  await expect(page.locator("html")).toHaveAttribute("lang", "he");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("[data-trail-title]")).toHaveText("חיי הרגשות");
  await expect(target(page)).toHaveText("ג׳ · טענה 6");
  const stopCount = await page.locator(".hex[data-stop]").count();
  expect(stopCount).toBe(6);
  await expect(page.locator("[data-actions] [data-action=\"roll\"]")).toHaveText("הטל קוביות");
  await expect(page.locator("[data-actions] [data-action=\"end-turn\"]")).toHaveText("סיום התור");
  await expect(page.locator("[data-dice-tray]")).toContainText("מגש הקוביות");
  await expect(page.locator("[data-exchange]")).toContainText("לימוד והחלפה");
  await expect(page.locator("[data-hand]")).toContainText("כרטיסי תבונה");
  await expect(page.locator("[data-log-panel]")).toContainText("יומן המהלך");
  await expect(page.locator(".hex-plaque").first()).toContainText(/[א-ת]׳ · /);
  await action(page, "toggle-rules").click();
  await expect(rules(page)).toBeVisible();
  await expect(rules(page).locator("li")).toHaveCount(4);
  await expect(rules(page)).toContainText("הטילו שתי קוביות");
  await rules(page).locator("[data-action=\"close-rules\"]").last().click();
  await expect(rules(page)).toHaveCount(0);
  expect(remote).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(DESKTOP.width);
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
  await expect(actionsLeft(page)).toHaveText("Actions 8");
  await hex(page, "I-D3").focus();
  await page.keyboard.press("Space");
  await expect(page.locator("[data-inspect-ref]")).toHaveText("I D3");
  await page.getByRole("button", { name: "Trace proof", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(target(page)).toHaveText("I P2");
  await expect(page.getByRole("button", { name: "Open source", exact: true })).toBeVisible();
});

test("reduced motion removes transitions while the game stays usable", async ({ page }) => {
  await openGame(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("#gg-app")).toHaveAttribute("data-motion", "static");
  const styles = await page.evaluate(() => ({
    card: getComputedStyle(document.querySelector(".game-card")!).transitionDuration,
    hex: getComputedStyle(document.querySelector(".hex")!).transitionDuration,
    button: getComputedStyle(document.querySelector(".gg-btn")!).transitionDuration,
  }));
  expect(styles.card).toBe("0s");
  expect(styles.hex).toBe("0s");
  expect(styles.button).toBe("0s");
  await roll(page);
  await trace(page);
  await expect(target(page)).toHaveText("I P2");
  await expect(score(page, 0)).toHaveText("3");
});

test.describe("phone", () => {
  test.use({ hasTouch: true });

  test("plays a turn and opens source without overflow", async ({ page }) => {
    await openGame(page, "", PHONE);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width);
    await expect(page.locator("[data-topbar]")).toBeVisible();
    await expect(page.locator("[data-hex-board]")).toBeVisible();
    await expect(page.locator(".hex")).toHaveCount(19);
    const board = (await page.locator("[data-hex-board]").boundingBox())!;
    expect(board.width).toBeGreaterThan(300);
    await expect(action(page, "roll")).toBeVisible();
    await roll(page);
    await trace(page);
    await expect(target(page)).toHaveText("I P2");
    await expect(score(page, 0)).toHaveText("3");
    await hex(page, "I-P2").scrollIntoViewIfNeeded();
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
  });

  test("stays contained at 390 and 360 in both languages", async ({ page }) => {
    await openGame(page, "", PHONE);
    for (const width of [390, 360]) {
      await page.setViewportSize({ width, height: 844 });
      for (const lang of ["he", "en"]) {
        await page.locator(`[data-action="set-lang"][data-lang="${lang}"]`).click();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        for (const selector of ["[data-actions] [data-action=\"roll\"]", "[data-actions] [data-action=\"end-turn\"]", "[data-trail-select]", `[data-action="set-lang"][data-lang="${lang}"]`]) {
          const found = (await page.locator(selector).boundingBox())!;
          expect(found.x, `${width} ${lang} ${selector}`).toBeGreaterThanOrEqual(-1);
          expect(found.x + found.width, `${width} ${lang} ${selector}`).toBeLessThanOrEqual(width + 1);
        }
      }
    }
    await page.setViewportSize({ width: 360, height: 844 });
    await action(page, "new-game").click();
    await roll(page);
    await trace(page);
    await expect(target(page)).toHaveText("I P2");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });
});
