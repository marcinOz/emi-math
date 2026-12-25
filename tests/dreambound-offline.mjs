import assert from "node:assert/strict";
import { resolve } from "node:path";
import { preview } from "vite";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
try {
  for (const [out, base, port] of [
    ["dist", "/", 47837],
    ["dist-pages", "/emi-math/", 47838],
  ]) {
    const host = await preview({
      configFile: false,
      root: process.cwd(),
      base,
      appType: "mpa",
      build: { outDir: resolve(out) },
      preview: { host: "127.0.0.1", port, strictPort: true },
    });
    const context = await browser.newContext();
    const page = await context.newPage();
    try {
      await page.goto(`http://127.0.0.1:${port}${base}#dreambound`);
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      await page.locator("[data-dream=duels]").click();
      await page.locator("[data-map-start=mimi]").click();
      await page.locator("[data-dream=fight]").click();
      await page.locator("[data-testid=phase]").waitFor();
      const before = await page.evaluate(() => {
        const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return b.slots[b.activeSlot].dreambound;
      });
      await context.setOffline(true);
      await page.reload();
      await page.locator("[data-dream=resume]").click();
      await page.locator("[data-testid=phase]").waitFor();
      const after = await page.evaluate(() => {
        const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return b.slots[b.activeSlot].dreambound;
      });
      assert.equal(after.duelId, before.duelId);
      assert.equal(after.opponent, before.opponent);
      assert.equal(after.rng, before.rng);
      await page.evaluate(() => {
        const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        const d = b.slots[b.activeSlot].dreambound;
        d.round = 9;
        d.currentPlayer = "mimi";
        d.turnsThisRound = 1;
        d.scores = { emi: 50, mimi: 0 };
        d.players.mimi.hand = [];
        d.energy = 0;
        d.history = [];
        localStorage.setItem("kuchnia-bao:slots", JSON.stringify(b));
      });
      await page.reload();
      await page.locator("[data-dream=resume]").click();
      await page.locator("[data-result-exit]").waitFor({ timeout: 15000 });
      await page.locator("[data-result-exit]").click();
      await page.reload();
      await page.locator("[data-dream=reward]").click();
      assert.deepEqual(await page.evaluate(async () => Promise.all(["reward-back.webp", "reward-chest.webp"].map(async name => { const image = new Image(); image.src = new URL(`dreambound/${name}`, document.baseURI).href; await image.decode(); return image.naturalWidth > 0; }))), [true, true]);
      await page.locator("[data-reward-reveal-all]").click();
      await page.locator("[data-reward-card]").first().click();
      await page.locator("[data-reward-confirm]").click();
      await page.locator("[data-dream=back]").click();
      await page.reload();
      const progress = await page.evaluate(() => {
        const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return b.slots[b.activeSlot].dreamboundCampaign;
      });
      assert.equal(progress.owned.length, 14);
      assert.equal(progress.pending.length, 0);
      console.log(`${out}: offline duel, reward and reload passed`);
    } finally {
      await context.close();
      await host.httpServer.close();
    }
  }
} finally {
  await browser.close();
}
