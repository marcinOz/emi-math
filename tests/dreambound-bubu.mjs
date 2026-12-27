// Run against Vite: node tests/dreambound-bubu.mjs [base URL]
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { newCampaign } from "../src/dreambound/campaign.ts";

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 768, height: 1024 }]) {
    const context = await browser.newContext({ viewport, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto((process.argv[2] ?? "http://127.0.0.1:5182/") + "#dreambound");
    await page.locator("[data-dream=duels]").tap();
    await page.locator("[data-map-start=mimi]").tap();
    await page.locator("[data-dream=fight]").tap();
    await page.getByTestId("phase").waitFor();
    const campaign = newCampaign();
    campaign.defeated = ["mimi"];
    campaign.owned.push("mimi");
    await page.evaluate(c => {
      const key = "kuchnia-bao:slots";
      const book = JSON.parse(localStorage.getItem(key));
      const slot = book.slots[book.activeSlot];
      delete slot.dreambound;
      slot.dreamboundCampaign = c;
      localStorage.setItem(key, JSON.stringify(book));
    }, campaign);
    await page.reload();
    await page.locator("[data-dream=duels]").tap();
    await page.locator("[data-map-start=bubu]").tap();
    assert.match(await page.locator(".dream-bubu-tip").innerText(), /przy jednym źródle/);
    await page.locator("[data-dream=fight]").tap();
    await page.locator('.db-board-app[data-opponent="bubu"]').waitFor();
    // Restore a controlled, valid position to check the visual threshold without
    // depending on a random hand or the timing of the opponent's turn.
    for (const count of [1, 2, 3, 1]) {
      await page.evaluate(n => {
        const key = "kuchnia-bao:slots";
        const book = JSON.parse(localStorage.getItem(key));
        const duel = book.slots[book.activeSlot].dreambound;
        const creature = { card: "bee", power: 1, shield: false, moved: false };
        duel.players.mimi.lanes = [Array.from({ length: n }, () => ({ ...creature })), [], []];
        duel.currentPlayer = "emi";
        localStorage.setItem(key, JSON.stringify(book));
      }, count);
      await page.reload();
      await page.locator("[data-dream=resume]").tap();
      await page.locator('.db-board-app[data-opponent="bubu"]').waitFor();
      assert.equal(await page.locator(".db-source--honey").count(), count >= 2 ? 1 : 0);
      assert.equal(await page.getByTestId("lane-mimi-0").evaluate(el => el.classList.contains("db-source--honey")), count >= 2);
      const lane = page.getByTestId("lane-mimi-0");
      if (count >= 2) {
        assert.match(await lane.getAttribute("aria-label"), new RegExp(`grupa Bubu, ${count} stworzenia`));
        assert.equal(await lane.getAttribute("role"), "group");
      } else {
        assert.equal(await lane.getAttribute("aria-label"), null);
      }
      assert.equal(await page.locator('[data-testid^="lane-emi-"].db-source--honey').count(), 0);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log("Bubu introduction and honey signal passed in both tablet orientations.");
} finally {
  await browser.close();
}
