// Run after both builds: verifies touch play and service-worker offline resume.
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { preview } from "vite";
import { chromium } from "playwright";

for (const pages of [false, true]) {
  const base = pages ? "/emi-math/" : "/";
  const port = pages ? 4318 : 4317;
  const host = await preview({
    configFile: false,
    root: resolve("."),
    base,
    appType: "mpa",
    build: { outDir: resolve(pages ? "dist-pages" : "dist") },
    preview: { host: "127.0.0.1", port, strictPort: true },
  });
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--no-sandbox"],
  });
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 1024, height: 768 },
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.playedCues = [];
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      const file = this.src;
      await play.call(this);
      if (file.includes("/dreambound/pl/")) window.playedCues.push(file);
    };
    Math.random = () => 1 / 0x100000000;
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(`http://127.0.0.1:${port}${base}#dreambound`);
    await page.locator('[data-dream="duels"]').waitFor();
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    await context.setOffline(true);
    await page.reload();
    // Exercise every voice clip through the real service worker, including
    // byte-range requests used by tablet audio players.
    const cues = readdirSync("public/dreambound/pl").filter((file) =>
      file.endsWith(".mp3"),
    );
    await page.evaluate(async (files) => {
      const decoder = new OfflineAudioContext(1, 1, 24000);
      for (const file of files) {
        const path = new URL("dreambound/pl/" + file, location.href);
        const response = await fetch(path, { headers: { Range: "bytes=0-" } });
        if (response.status !== 206)
          throw Error("Missing range response for " + file);
        const decoded = await decoder.decodeAudioData(
          await response.arrayBuffer(),
        );
        if (decoded.duration < 0.5) throw Error("Short cue " + file);
      }
    }, cues);
    await page.locator('[data-dream="duels"]').tap();
    await page.locator('[data-map-start]').first().tap();
    await page.locator('[data-dream="fight"]').tap();
    await page.locator('[data-testid="phase"]').waitFor();
    const portrait = page.locator('[data-testid="card-0"] .db-cardportrait');
    const portraitRect = await portrait.boundingBox();
    assert(
      portraitRect && portraitRect.width >= 40 && portraitRect.height >= 40,
    );
    assert.notEqual(
      await portrait.evaluate((el) => getComputedStyle(el).backgroundImage),
      "none",
    );
    if (!pages) await page.screenshot({ path: "/tmp/dreambound-duel.png" });
    // Reload restores the exact active duel while offline.
    const saved = () =>
      page.evaluate(() => {
        const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return book.slots[book.activeSlot].dreambound;
      });
    const initial = await saved();
    await page.reload();
    await page.locator('[data-dream="resume"]').tap();
    assert.deepEqual(await saved(), initial);
    // Take a legal turn by touching an affordable creature and a free source.
    const cards = page.locator('[data-testid^="card-"]');
    let playedCard = -1;
    for (let i = 0; i < (await cards.count()); i++) {
      const label = await cards.nth(i).getAttribute("aria-label");
      if (
        label.includes("stworzenie") &&
        Number(label.match(/koszt (\d+)/)?.[1]) <= initial.energy
      ) {
        playedCard = i;
        await cards.nth(i).tap();
        await page.locator('[data-testid="slot-emi-0-0"]').tap();
        break;
      }
    }
    assert.notEqual(playedCard, -1);
    assert.notDeepEqual(await saved(), initial);
    await page.locator('[data-testid="undo"]').tap();
    assert.deepEqual(await saved(), initial);
    await cards.nth(playedCard).tap();
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    await page.locator('[data-testid="exit"]').tap();
    const preserved = await saved();
    if (!pages) await page.screenshot({ path: "/tmp/dreambound-menu.png" });
    await page.locator("[data-menu-exit]").tap();
    await page.locator('[data-dream="tutorial"]').tap();
    await page.locator('[data-testid="phase"]').waitFor();
    if (!pages) await page.screenshot({ path: "/tmp/dreambound-training.png" });
    await page.waitForFunction(
      () =>
        window.playedCues.some((file) => file.endsWith("/lesson-welcome.mp3")),
      null,
      { timeout: 5000 },
    );
    await page.locator("[data-tutorial-skip]").tap();
    const advance = async (rounds) => {
      await page.waitForFunction(
        () =>
          document.querySelector(
            ".db-veil.open, [data-testid=end-turn]:enabled",
          ),
        null,
        { timeout: 10000 },
      );
      if (await page.locator("[data-result-exit]").isVisible()) return false;
      const close = page.locator(".db-veil.open [data-close-modal]");
      if (await close.isVisible()) {
        assert.equal(await page.locator(".db-veil.open li").count(), 3);
        await close.tap();
      } else {
        if (rounds)
          rounds.add(await page.locator('[data-testid="round"]').innerText());
        await page.locator('[data-testid="end-turn"]').tap();
      }
      return true;
    };
    const mana = page.locator('[data-testid="energy"]');
    const manaCopy = mana.locator(".db-mana-copy");
    const before = await manaCopy.innerText();
    await page.locator('[data-testid="card-0"]').tap();
    await page.locator('.db-card[data-card="0"][aria-pressed="true"]').waitFor();
    assert.equal(await manaCopy.innerText(), before);
    assert.match(await mana.locator("small").innerText(), /Wybrana karta: −1 · zostanie 1 many/);
    assert.equal(await mana.locator(".db-crystal.selected-cost").count(), 1);
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    assert.notEqual(await manaCopy.innerText(), before);
    await page.locator('[data-testid="card-0"]').tap();
    await page.locator('.db-card[data-card="0"][aria-pressed="true"]').waitFor();
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    assert.equal(
      await page
        .locator('[data-testid="slot-emi-0-0"] .db-socketpower')
        .innerText(),
      "3",
    );
    // Inspect an unaffordable card without committing mana or a move.
    const emptyMana = await manaCopy.innerText();
    await page.locator('[data-testid="card-1"]').tap();
    await page.locator('.db-card[data-card="1"]').tap();
    assert.match(await page.locator(".db-veil.open").innerText(), /Żaba/);
    await page.locator(".db-veil.open [data-close-modal]").tap();
    assert.match(await page.locator(".db-hint-text").innerText(), /many/);
    assert.equal(await manaCopy.innerText(), emptyMana);
    assert.match(await mana.locator("small").innerText(), /Wybrana karta: 2 many · brakuje 2/);
    assert.equal(await mana.locator(".db-crystal.selected-cost").count(), 0);
    await page.locator('[data-testid="card-1"]').tap();
    await page.locator('.db-veil.open [data-listen="frog"]').tap();
    await page.waitForFunction(
      () => window.playedCues.some((file) => file.endsWith("/frog.mp3")),
      null,
      { timeout: 5000 },
    );
    await page.locator(".db-veil.open [data-close-modal]").tap();
    const rounds = new Set();
    for (let step = 0; step < 20; step++) {
      if (!(await advance(rounds))) break;
    }
    await page.locator("[data-result-exit]").waitFor();
    assert.ok(rounds.size >= 9);
    assert.deepEqual(await saved(), preserved);
    await page.locator("[data-result-exit]").tap();
    await page.locator('[data-dream="duels"]').tap();
    await page.locator('[data-map-start]').first().tap();
    await page.locator('[data-dream="fight"]').tap();
    await page.locator('[data-dream="cancel"]').tap();
    await page.locator('[data-dream="back"]').tap();
    await page.locator('[data-dream="back"]').tap();
    assert.deepEqual(await saved(), preserved);
    await page.locator('[data-dream="resume"]').tap();
    // Ending each Emi turn lets Mimi play to the result, including tiebreaks.
    for (let turn = 0; turn < 30; turn++) {
      if ((await saved()).phase === "finished") break;
      if (!(await advance())) break;
    }
    await page.waitForFunction(
      () => {
        const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
        return book.slots[book.activeSlot].dreambound.phase === "finished";
      },
      null,
      { timeout: 30000 },
    );
    await page.locator("[data-result-exit]").tap();
    await page.locator('[data-dream="back"]').tap();
    assert.equal(await page.locator("#title").isVisible(), true);
    // An ordinary adventure can enter from the island using a clear touch target.
    await page.evaluate(() => {
      const key = "kuchnia-bao:slots";
      const book = JSON.parse(localStorage.getItem(key));
      book.slots[book.activeSlot].character = {
        hair: "buns",
        hairColor: "chestnut",
        eyeColor: "brown",
        outfit: "peach",
        companion: "panda",
      };
      localStorage.setItem(key, JSON.stringify(book));
    });
    await page.reload();
    await page.locator("#title-continue").tap();
    if (!pages) await page.screenshot({ path: "/tmp/dreambound-island.png" });
    const entry = page.locator("#dreambound-open");
    const box = await entry.boundingBox();
    assert(
      box &&
        box.width >= 44 &&
        box.height >= 44 &&
        box.x >= 0 &&
        box.y >= 0 &&
        box.x + box.width <= 1024 &&
        box.y + box.height <= 768,
    );
    for (const selector of [
      "#title-return",
      "#wardrobe-open",
      "#festival-speech",
    ]) {
      const other = await page.locator(selector).boundingBox();
      assert(
        other &&
          (box.x + box.width <= other.x ||
            other.x + other.width <= box.x ||
            box.y + box.height <= other.y ||
            other.y + other.height <= box.y),
      );
    }
    await entry.tap();
    await page.locator('[data-dream="duels"]').waitFor();
    assert.equal(
      await page.locator('[data-dream="resume"]').isVisible(),
      false,
    );
    assert.deepEqual(errors, []);
    console.log(
      `${pages ? "Pages" : "default"} offline Dreambound touch smoke passed`,
    );
  } finally {
    await context.close();
    await browser.close();
    host.httpServer.close();
  }
}
