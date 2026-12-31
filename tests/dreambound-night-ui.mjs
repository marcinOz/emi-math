// Run against the local Vite server on port 5182.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { newCampaign } from "../src/dreambound/campaign.ts";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
try {
  for (const [width, height] of [
    [1024, 768],
    [768, 1024],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("http://127.0.0.1:5182/#dreambound");
    await page.locator("[data-dream=duels]").click();
    await page.locator("[data-map-chapter=two]").click();
    assert.match(
      await page.locator(".dbv-night-locked").innerText(),
      /Pokonaj Lunę/,
    );
    await page.locator("[data-map-chapter=one]").click();
    await page.locator("[data-map-start=mimi]").click();
    await page.locator("[data-dream=fight]").click();
    await page.locator("[data-testid=phase]").waitFor();
    const campaign = newCampaign();
    campaign.defeated = ["mimi", "bubu", "piko", "nori", "aura", "luna"];
    await page.evaluate((c) => {
      const key = "kuchnia-bao:slots";
      const book = JSON.parse(localStorage.getItem(key));
      book.slots[book.activeSlot].dreamboundCampaign = c;
      localStorage.setItem(key, JSON.stringify(book));
    }, campaign);
    await page.reload();
    await page.locator("[data-dream=duels]").click();
    await page.locator("[data-map-chapter=two]").click();
    assert.equal(
      await page.locator(".dbv-map--night [data-map-start]").count(),
      1,
    );
    assert.equal(
      await page.locator(".dbv-map--night [data-map-locked]").count(),
      9,
    );
    await page.locator("[data-map-locked=borsuk]").click();
    assert.match(
      await page.locator("[data-map-message]").innerText(),
      /Wydrę lub Rosiczkę/,
    );
    if (process.argv.includes("--review"))
      await page.screenshot({
        path: "/private/tmp/dream-night-" + width + ".png",
      });
    const nodes = page.locator(".dbv-map--night .dbv-map__location");
    const rects = await nodes.evaluateAll((es) =>
      es.map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height };
      }),
    );
    for (const r of rects) assert.ok(r.w >= 56 && r.h >= 56, JSON.stringify(r));
    for (let i = 0; i < rects.length; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i],
          b = rects[j];
        const dx = Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), 0);
        const dy = Math.max(b.y - (a.y + a.h), a.y - (b.y + b.h), 0);
        assert.ok(
          dx >= 5 || dy >= 5,
          `${width}x${height} ${i}, ${j}: ${dx}, ${dy}`,
        );
      }
    await page.locator("[data-map-start=rudek]").click();
    assert.match(await page.locator("body").innerText(), /Wypróbuj iskrę/);
    const savedBefore = await page.evaluate(() =>
      localStorage.getItem("kuchnia-bao:slots"),
    );
    await page.locator("[data-dream=spark-lesson]").click();
    await page.locator("[data-testid=phase]").waitFor();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("kuchnia-bao:slots")),
      savedBefore,
    );
    for (let i = 0; i < 2; i++) {
      await page.getByTestId("card-0").tap();
      await page.getByTestId("slot-emi-0-" + i).tap();
      await page.locator(".db-socket.filled").nth(i).waitFor();
    }
    await page.locator("[data-lesson-done]").waitFor();
    assert.match(await page.locator(".db-modal").innerText(), /3 mocy/);
    await page.locator("[data-lesson-done]").click();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("kuchnia-bao:slots")),
      savedBefore,
    );
    await page.locator("[data-dream=fight]").click();
    await page.locator("[data-dream=confirm]").click();
    await page.locator(".db-board").waitFor();
    await page.evaluate(() => {
      const key = "kuchnia-bao:slots";
      const book = JSON.parse(localStorage.getItem(key));
      const d = book.slots[book.activeSlot].dreambound;
      Object.assign(d, {
        round: 9,
        currentPlayer: "mimi",
        turnsThisRound: 1,
        scores: { emi: 50, mimi: 0 },
        energy: 0,
        history: [],
        intent: null,
      });
      d.players.mimi.hand = [];
      localStorage.setItem(key, JSON.stringify(book));
    });
    await page.reload();
    await page.locator("[data-dream=resume]").click();
    await page.locator("[data-result-exit]").click();
    await page.locator("[data-reward-reveal-all]").waitFor();
    await page.reload();
    await page.locator("[data-dream=reward]").click();
    assert.equal(await page.locator("[data-reward-reveal]").count(), 2);
    await page.locator("[data-reward-reveal-all]").click();
    await page
      .locator("[data-reward-card]")
      .nth(width === 1024 ? 0 : 1)
      .click();
    await page.locator("[data-reward-confirm]").click();
    const won = await page.evaluate(() => {
      const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
      return b.slots[b.activeSlot].dreamboundCampaign;
    });
    assert.ok(won.owned.includes("rudek"));
    assert.equal(
      won.owned.filter((c) => ["cma", "swietlik"].includes(c)).length,
      1,
    );
    assert.equal(won.pending.length, 0);
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log(
    "Night map, branch hint, chapter gate, responsive layout and loan lesson passed.",
  );
} finally {
  await browser.close();
}
