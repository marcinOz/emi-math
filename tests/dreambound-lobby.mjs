// Run against the dev server: node tests/dreambound-lobby.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
try {
  for (const [suffix, viewport] of [
    ["", { width: 1024, height: 768 }],
    ["-portrait", { width: 768, height: 1024 }],
  ]) {
    const context = await browser.newContext({
      viewport,
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("http://localhost:5182/#dreambound", {
      waitUntil: "networkidle",
    });
    const snap = async (name) => {
      await page.evaluate(() =>
        Promise.all(
          [...document.images].map((image) => image.decode().catch(() => {})),
        ),
      );
      await page.screenshot({ path: `/tmp/db-${name}${suffix}.png` });
    };
    await page.locator("[data-dream=duels]").waitFor();
    await snap("menu");
    await page.locator("[data-dream=atlas]").tap();
    await page.evaluate(async () => {
      await Promise.all(
        ["portraits.webp", "spells.webp"].map((name) => {
          const image = new Image();
          image.src = `/dreambound/${name}`;
          return image.decode();
        }),
      );
    });
    assert.equal(await page.locator("[data-inspect]").count(), 12);
    await snap("atlas");
    await page.locator("[data-filter=type]").selectOption("spell");
    assert.equal(await page.locator("[data-inspect]").count(), 4);
    await page.locator("[data-filter=mana]").selectOption("1");
    assert.equal(await page.locator("[data-inspect]").count(), 1);
    await page.locator("[data-filter=type]").selectOption("all");
    await page.locator("[data-filter=mana]").selectOption("all");
    await page.locator("[data-inspect=dragon]").tap();
    assert.equal(
      await page.locator(".dream-dragon-forms .dream-art").count(),
      3,
    );
    await page.locator(".dream-inspect__close").tap();
    await page.locator("[data-dream=back]").last().tap();
    await page.locator("[data-dream=deck]").tap();
    await snap("deck");
    await page.locator("[data-remove=bee]").tap();
    assert.equal(await page.locator("[data-dream=save]").isDisabled(), true);
    await page.locator("[data-add=chicken]").tap();
    assert.equal(await page.locator("[data-dream=save]").isEnabled(), true);
    await page.locator("[data-dream=save]").tap();
    await page.reload({ waitUntil: "networkidle" });
    await page.locator("[data-dream=deck]").tap();
    assert.match(
      await page.locator("[data-inspect=bee]").innerText(),
      /W talii: 1\/2/,
    );
    assert.match(
      await page.locator("[data-inspect=chicken]").innerText(),
      /W talii: 2\/2/,
    );
    await page.locator("[data-remove=chicken]").tap();
    await page.locator("[data-dream=back]").last().tap();
    await page.locator("[data-dream=deck]").tap();
    assert.match(
      await page.locator("[data-inspect=chicken]").innerText(),
      /W talii: 2\/2/,
    );
    await page.locator("[data-dream=back]").last().tap();
    await page.locator("[data-dream=duels]").tap();
    await page.locator("[data-map-start]").first().tap();
    await snap("duels");
    await page.locator("[data-dream=fight]").tap();
    await page.locator("[data-testid=phase]").waitFor();
    const saved = await page.evaluate(() => {
      const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
      return book.slots[book.activeSlot];
    });
    assert.equal(
      saved.dreamboundDeck.filter((id) => id === "chicken").length,
      2,
    );
    assert.equal(
      [
        ...saved.dreambound.players.emi.hand,
        ...saved.dreambound.players.emi.deck,
      ].filter((id) => id === "chicken").length,
      2,
    );
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      `Lobby touch and persistence passed: ${viewport.width}×${viewport.height}`,
    );
  }
} finally {
  await browser.close();
}
