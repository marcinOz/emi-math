import assert from "node:assert/strict";
import { resolve } from "node:path";
import { preview } from "vite";
import { chromium } from "playwright";
import { NIGHT_CARDS } from "../src/dreambound/catalog.ts";
import { nightCues } from "../src/dreambound/night-lines.ts";
import { CARDS, OPPONENT_IDS } from "../src/dreambound/engine.ts";
const live = process.argv.includes("--live");
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
try {
  for (const [out, base, port] of [
    ["dist", "/", 47837],
    ["dist-pages", "/emi-math/", 47838],
  ]) {
    if (live && out !== "dist-pages") continue;
    const host = live
      ? null
      : await preview({
          configFile: false,
          root: process.cwd(),
          base,
          appType: "mpa",
          build: { outDir: resolve(out) },
          preview: { host: "127.0.0.1", port, strictPort: true },
        });
    const context = await browser.newContext({
      hasTouch: true,
      viewport:
        out === "dist"
          ? { width: 820, height: 1180 }
          : { width: 1024, height: 768 },
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.playedCards = [];
      window.Audio = class extends Audio {
        constructor(...args) {
          super(...args);
          this.addEventListener("playing", () =>
            window.playedCards.push(this.currentSrc),
          );
        }
      };
    });
    try {
      const origin = live
        ? "https://marcinoz.github.io"
        : `http://127.0.0.1:${port}`;
      await page.goto(`${origin}${base}#dreambound`);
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
      // Exercise the same byte-range requests mobile audio players make.
      const playable = await page.evaluate(async (ids) => {
        const audio = new AudioContext();
        try {
          for (const id of ids) {
            const response = await fetch(`dreambound/pl/${id}.mp3`, {
              headers: { Range: "bytes=0-" },
            });
            if (response.status !== 206) return id;
            const clip = await audio.decodeAudioData(
              await response.arrayBuffer(),
            );
            if (
              clip.duration < 1 ||
              !clip.getChannelData(0).some((v) => Math.abs(v) > 0.01)
            )
              return id;
          }
          return true;
        } finally {
          await audio.close();
        }
      }, [...Object.keys(CARDS), ...Object.keys(nightCues)]);
      assert.equal(playable, true, `Offline audio failed for ${playable}`);
      const art = ["map-night", ...Object.keys(NIGHT_CARDS),
        ...OPPONENT_IDS.flatMap(id=>["board-"+id,"island-"+id,id+"-portrait"])];
      await page.evaluate(async ids => {
        for(const id of ids) {
          const image = new Image();
          image.src = new URL("dreambound/"+id+".webp", document.baseURI).href;
          await image.decode();
        }
      },art);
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
      assert.equal(await page.locator("[data-listen]").count(), 0);
      assert.deepEqual(
        await page.evaluate(async () =>
          Promise.all(
            ["reward-back.webp", "reward-chest.webp"].map(async (name) => {
              const image = new Image();
              image.src = new URL(`dreambound/${name}`, document.baseURI).href;
              await image.decode();
              return image.naturalWidth > 0;
            }),
          ),
        ),
        [true, true],
      );
      await page.locator("[data-reward-reveal-all]").click();
      const chosen = await page
        .locator("[data-reward-card]")
        .first()
        .getAttribute("data-reward-card");
      await page.locator(`[data-listen="${chosen}"]`).tap();
      await page.waitForFunction(
        (id) =>
          window.playedCards.some((url) => url.endsWith("/" + id + ".mp3")),
        chosen,
        { timeout: 5000 },
      );
      assert.equal(await page.locator("[data-reward-card]").count(), 3);
      await page.locator("[data-reward-card]").first().click();
      await page.locator("[data-reward-confirm]").click();
      await page.locator('[data-remove="bee"]').tap();
      await page.locator(`[data-add="${chosen}"]`).tap();
      await page.locator('[data-dream="save"]').tap();
      await page.reload();
      const progress = await page.evaluate(() => {
        const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return b.slots[b.activeSlot].dreamboundCampaign;
      });
      assert.equal(progress.owned.length, 14);
      assert.equal(progress.pending.length, 0);
      await page.locator("[data-dream=atlas]").tap();
      const acquired = page.locator(`[data-inspect="${chosen}"]`);
      assert.match(await acquired.innerText(), /1\/2/);
      await acquired.tap();
      const listen = page.locator(`[data-listen="${chosen}"]`);
      await listen.tap();
      await page
        .locator("[data-listen][aria-pressed=true]")
        .waitFor({ timeout: 3000 });
      await listen.tap();
      assert.equal(await listen.getAttribute("aria-pressed"), "false");
      await listen.tap();
      await page.getByRole("button", { name: "Wycisz dźwięk" }).tap();
      assert.equal(await listen.getAttribute("aria-pressed"), "false");
      assert.equal(await listen.isDisabled(), true);
      await page.locator(".dream-inspect__close").tap();
      await acquired.tap();
      assert.equal(await listen.isDisabled(), true);
      await page.getByRole("button", { name: "Włącz dźwięk" }).tap();
      assert.equal(await listen.isEnabled(), true);
      console.log(`${out}: offline duel, reward and reload passed`);
    } finally {
      await context.close();
      await host?.httpServer.close();
    }
  }
} finally {
  await browser.close();
}
