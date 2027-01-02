// Full board-UI duel on every island. Run after `npm run build`:
// node --experimental-strip-types tests/dreambound-islands-smoke.mjs
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { preview } from "vite";
import { chromium } from "playwright";
import {
  OPPONENT_IDS,
  createDuel,
  legalActions,
} from "../src/dreambound/engine.ts";

const port = 4326;
const host = await preview({
  configFile: false,
  root: resolve("."),
  base: "/",
  appType: "mpa",
  build: { outDir: resolve("dist") },
  preview: { host: "127.0.0.1", port, strictPort: true },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});

const saved = (page) =>
  page.evaluate(() => {
    const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    return book.slots[book.activeSlot].dreambound;
  });

async function clickIfVisible(page, selector) {
  const node = page.locator(selector).first();
  if ((await node.count()) === 0) return false;
  if (!(await node.isVisible().catch(() => false))) return false;
  try {
    await node.click({ timeout: 4000 });
    return true;
  } catch (error) {
    if (await modalOpen(page)) return false;
    throw error;
  }
}

async function safeClick(page, selector, timeout = 5000) {
  try {
    await page.locator(selector).click({ timeout });
    return true;
  } catch (error) {
    if (await modalOpen(page)) return false;
    throw error;
  }
}

async function modalOpen(page) {
  return page
    .locator('[data-testid="modal"].open')
    .isVisible()
    .catch(() => false);
}

async function waitSettled(page) {
  await page.waitForFunction(
    () => {
      const veil = document.querySelector('[data-testid="modal"]');
      if (veil?.classList.contains("open")) return true;
      const main = document.querySelector(".db-app");
      if (!main) return true;
      if (main.hasAttribute("inert")) return false;
      if (main.getAttribute("aria-busy") === "true") return false;
      if (document.querySelector("[aria-busy='true']")) return false;
      return true;
    },
    null,
    { timeout: 20000 },
  );
}

async function waitForSaveChange(page, before) {
  const snapshot = JSON.stringify(before);
  await page
    .waitForFunction(
      (prev) => {
        const veil = document.querySelector('[data-testid="modal"]');
        if (veil?.classList.contains("open")) return true;
        const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        const state = book?.slots?.[book.activeSlot]?.dreambound;
        return JSON.stringify(state) !== prev;
      },
      snapshot,
      { timeout: 15000 },
    )
    .catch(() => {});
  await waitSettled(page);
}

async function selectHandCard(page, index) {
  if (await modalOpen(page)) return false;
  const card = page.locator(`[data-testid="card-${index}"]`);
  await card.waitFor({ timeout: 8000 });
  if ((await card.getAttribute("aria-pressed")) !== "true") {
    if (!(await safeClick(page, `[data-testid="card-${index}"]`))) return false;
  }
  if (await page.locator('[data-testid="modal"].open .db-inspect-card').count()) {
    await page.locator("[data-close-modal]").click();
  }
  if (await modalOpen(page)) return false;
  await page
    .locator(`[data-testid="card-${index}"][aria-pressed="true"]`)
    .waitFor({ timeout: 4000 });
  return true;
}

async function clickSlot(page, testId) {
  await waitSettled(page);
  if (await modalOpen(page)) return false;
  if (await page.locator('[data-testid="modal"].open .db-inspect-card').count()) {
    await page.locator("[data-close-modal]").click();
    await waitSettled(page);
  }
  return safeClick(page, `[data-testid="${testId}"]`, 8000);
}

async function injectDuel(page, duel) {
  await page.evaluate((state) => {
    const key = "kuchnia-bao:slots";
    const book = JSON.parse(localStorage.getItem(key));
    book.slots[book.activeSlot].dreambound = state;
    localStorage.setItem(key, JSON.stringify(book));
  }, duel);
  await page.reload();
  await page.locator('[data-dream="resume"]').click();
  await page.locator('[data-testid="phase"]').waitFor();
  await waitSettled(page);
}

async function inspectTokens(page, seen) {
  const state = await saved(page);
  if (!state || state.currentPlayer !== "emi" || state.phase === "finished")
    return;
  if ((await page.locator(".db-card.selected").count()) > 0) return;
  const token = page.locator(
    '[data-testid^="slot-"][aria-label*="Lustrzane Odbicie"], [data-testid^="slot-"][aria-label*="Kropelka"]',
  );
  const count = await token.count();
  for (let i = 0; i < count; i++) {
    const label = await token.nth(i).getAttribute("aria-label");
    if (!label || seen.has(label)) continue;
    await token.nth(i).click();
    const modal = page.locator('[data-testid="modal"].open');
    if (!(await modal.isVisible().catch(() => false))) continue;
    seen.add(label);
    const title = await page.locator("#db-modal-title").innerText();
    assert.match(title, /Lustrzane Odbicie|Kropelka/);
    await page.locator("[data-close-modal]").click();
    await waitSettled(page);
  }
}

async function playIsland(page, opponent) {
  const duel = createDuel(41, undefined, opponent, "high");
  duel.duelId = `smoke-${opponent}`;
  await injectDuel(page, duel);

  const deadline = Date.now() + 240000;
  const seenTokens = new Set();
  let idle = 0;
  while (Date.now() < deadline) {
    if (await clickIfVisible(page, '[data-testid="score-recap-continue"]')) {
      idle = 0;
      await waitSettled(page);
      continue;
    }
    if (await clickIfVisible(page, "[data-result-exit]")) break;
    if (await clickIfVisible(page, "[data-choose]")) {
      idle = 0;
      await waitSettled(page);
      continue;
    }
    if (await clickIfVisible(page, "[data-copy]")) {
      idle = 0;
      await waitSettled(page);
      continue;
    }
    if (await clickIfVisible(page, "[data-close-modal]")) {
      idle = 0;
      await waitSettled(page);
      continue;
    }

    await waitSettled(page);
    if (await modalOpen(page)) continue;
    const state = await saved(page);
    if (!state) throw new Error(`${opponent}: missing saved duel`);
    if (state.phase === "finished") break;
    await inspectTokens(page, seenTokens);
    if (state.currentPlayer !== "emi") {
      await page.waitForTimeout(250);
      idle += 1;
      if (idle > 80) throw new Error(`${opponent}: stuck waiting for rival`);
      continue;
    }
    idle = 0;

    await page
      .locator('[data-testid="end-turn"]:not([disabled])')
      .waitFor({ timeout: 8000 });
    const plays = legalActions(state, "emi").filter(
      (action) => action.type === "play",
    );
    if (plays.length) {
      const action = plays[0];
      if (!(await selectHandCard(page, action.cardIndex))) continue;
      if (await clickIfVisible(page, '[data-choose="1"]')) {
        await waitForSaveChange(page, state);
        continue;
      }
      if (await clickIfVisible(page, '[data-choose="0"]')) {
        const target =
          action.choice === 0
            ? action.target
            : plays.find((play) => play.choice === 0)?.target;
        if (target)
          await clickSlot(
            page,
            `slot-${target.player}-${target.lane}-${target.index}`,
          );
        await waitForSaveChange(page, state);
        continue;
      }
      if (action.targets?.length) {
        for (const target of action.targets)
          if (
            !(await clickSlot(
              page,
              `slot-${target.player}-${target.lane}-${target.index}`,
            ))
          )
            break;
      } else if (action.target && action.target.index >= 0) {
        await clickSlot(
          page,
          `slot-${action.target.player}-${action.target.lane}-${action.target.index}`,
        );
      } else {
        const slot = state.players.emi.lanes[action.lane].length;
        await clickSlot(page, `slot-emi-${action.lane}-${slot}`);
        await clickIfVisible(page, "[data-copy]");
      }
      await waitForSaveChange(page, state);
      continue;
    }

    if (await modalOpen(page)) continue;
    if (!(await safeClick(page, '[data-testid="end-turn"]'))) continue;
    await waitForSaveChange(page, state);
  }

  const finished = await saved(page);
  assert.equal(finished?.phase, "finished", `${opponent}: duel did not finish`);
  await clickIfVisible(page, '[data-testid="score-recap-continue"]');
  await clickIfVisible(page, "[data-result-exit]");
}

async function returnHome(page) {
  await page.goto(`http://127.0.0.1:${port}/#dreambound`);
  await page.reload();
  await page.locator('[data-dream="duels"]').waitFor();
}

async function playChooseCard(page) {
  const duel = createDuel(7, undefined, "mimi", "high");
  duel.duelId = "smoke-choose";
  duel.players.emi.hand[0] = "zyczko";
  duel.players.emi.lanes = [
    [
      {
        card: "bee",
        power: 1,
        shield: false,
        moved: false,
        instanceId: 90,
      },
    ],
    [],
    [],
  ];
  await injectDuel(page, duel);
  await selectHandCard(page, 0);
  await page.locator('[data-choose="1"]').waitFor({ timeout: 4000 });
  await page.locator('[data-choose="1"]').click();
  await waitForSaveChange(page, duel);
  const after = await saved(page);
  assert.equal(
    after.players.emi.hand.includes("zyczko"),
    false,
    "choose card should leave the hand after a modal choice",
  );
}

try {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto(`http://127.0.0.1:${port}/#dreambound`);
  await page.locator('[data-dream="duels"]').click();
  await page.locator("[data-map-start]").first().click();
  await page.locator('[data-dream="fight"]').click();
  await page.locator('[data-testid="phase"]').waitFor();

  for (const opponent of OPPONENT_IDS) {
    console.log(`Island smoke starting ${opponent}`);
    await playIsland(page, opponent);
    await returnHome(page);
    console.log(`Island smoke finished ${opponent}`);
  }

  await playChooseCard(page);
  assert.deepEqual(errors, []);
  console.log(`Island smoke passed for ${OPPONENT_IDS.length} duels`);
} finally {
  await browser.close();
  await host.close();
}
