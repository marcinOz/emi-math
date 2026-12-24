// Run against the dev server: npm run dev -- --host 127.0.0.1 --port 5182
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createDuel } from "../src/dreambound/engine.ts";

const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
try {
  for (const [width, height] of [[768, 1024], [1024, 768]]) {
    const context = await browser.newContext({
      hasTouch: true, isMobile: true, viewport: { width, height }, reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const saved = () => page.evaluate(() => {
      const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
      return book.slots[book.activeSlot].dreambound;
    });
    try {
      await page.goto("http://127.0.0.1:5182/#dreambound");
      await page.locator('[data-dream="duels"]').tap();
    await page.locator('[data-map-start]').first().tap();
      await page.locator('[data-dream="fight"]').tap();
      await page.locator('[data-testid="phase"]').waitFor();
      for (const count of [5, 7]) {
        const state = createDuel(42);
        if (count === 7) state.players.emi.hand.push(...state.players.emi.deck.splice(0, 2));
        assert.equal(state.players.emi.hand.length, count);
        await page.evaluate((duel) => {
          const key = "kuchnia-bao:slots";
          const book = JSON.parse(localStorage.getItem(key));
          book.slots[book.activeSlot].dreambound = duel;
          localStorage.setItem(key, JSON.stringify(book));
        }, state);
        await page.reload();
        await page.locator('[data-dream="resume"]').tap();
        await page.locator('[data-testid="phase"]').waitFor();
        assert.equal(await page.locator('[data-testid^="card-"]').count(), count);
        const bounds = await page.evaluate(() => {
          const rect = (el) => {
            const { x, y, width, height, right, bottom } = el.getBoundingClientRect();
            return { x, y, width, height, right, bottom };
          };
          const cards = [...document.querySelectorAll('[data-testid^="card-"]')];
          const mana = document.querySelector('[data-testid="energy"]');
          return { cards: cards.map(rect), mana: rect(mana),
            manaHit: mana.contains(document.elementFromPoint(
              mana.getBoundingClientRect().x + mana.getBoundingClientRect().width / 2,
              mana.getBoundingClientRect().y + mana.getBoundingClientRect().height / 2)) };
        });
        for (const [index, box] of bounds.cards.entries()) {
          assert(box.x >= 0 && box.y >= 0 && box.right <= width && box.bottom <= height,
            `${width}x${height}, ${count} cards: card ${index} clipped: ${JSON.stringify(box)}`);
        }
        const mana = bounds.mana;
        assert(mana.x >= 0 && mana.y >= 0 && mana.right <= width && mana.bottom <= height,
          `${width}x${height}, ${count} cards: mana clipped: ${JSON.stringify(mana)}`);
        assert(bounds.manaHit, `${width}x${height}, ${count} cards: mana center obscured`);
        if (count === 7) await page.screenshot({ path: `/tmp/db-final-${width}.png` });
        const before = await saved();
        for (let i = 0; i < count; i++) {
          const card = page.locator(`[data-testid="card-${i}"]`);
          const box = await card.boundingBox();
          assert(box);
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
          assert.equal(await page.locator(`[data-testid="card-${i}"]`).getAttribute("aria-pressed"), "true",
            `${width}x${height}, ${count} cards: center tap failed for card ${i}`);
        }
        await page.locator('[data-testid="help-hint"]').tap();
        assert(await page.locator('.db-legal-hint').count(), "hint did not highlight an action");
        assert.deepEqual(await saved(), before, "selecting cards or requesting a hint changed game state");
      }
      assert.deepEqual(errors, []);
      console.log(`Dreambound hand passed at ${width}x${height}`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
