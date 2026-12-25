// Run against the local Vite server: node --experimental-strip-types tests/dreambound-reward.mjs
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { newCampaign } from "../src/dreambound/campaign.ts";

const output = fileURLToPath(new URL("../../D41-review/", import.meta.url));
await mkdir(output, { recursive: true });
const base = process.env.DREAMBOUND_URL ?? "http://127.0.0.1:5183";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
const saved = (page) =>
  page.evaluate(() => {
    const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    return b.slots[b.activeSlot].dreamboundCampaign;
  });
async function setup(
  page,
  cards = ["cupcake", "kitten", "butterfly"],
  queue = false,
  gold = false,
  opponent = "mimi",
) {
  await page.goto(`${base}/#dreambound`);
  // Starting a duel initializes the save slot.
  await page.locator("[data-dream=duels]").tap();
  await page.locator("[data-map-start=mimi]").tap();
  await page.locator("[data-dream=fight]").tap();
  await page.locator("[data-testid=phase]").waitFor();
  const campaign = newCampaign();
  campaign.owned.push(opponent);
  campaign.defeated.push(opponent);
  if (gold) campaign.owned.push(...cards);
  campaign.pending = [
    { id: "test-offer", opponent, seed: 1, cards, gold, signature: true },
    ...(queue
      ? [
          {
            id: "test-next",
            opponent: null,
            seed: 2,
            cards: ["honeybee", "beehive"],
          },
        ]
      : []),
  ];
  await page.evaluate((c) => {
    const b = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    b.slots[b.activeSlot].dreamboundCampaign = c;
    localStorage.setItem("kuchnia-bao:slots", JSON.stringify(b));
  }, campaign);
  await page.reload();
  await page.locator("[data-dream=reward]").tap();
}
try {
  for (const [orientation, width, height] of [
    ["landscape", 1024, 768],
    ["portrait", 768, 1024],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await setup(page, undefined, true);
    const screenshot = async (state) => {
      const problems = await page.locator(".dbv-reward button").evaluateAll(
        (buttons, viewport) =>
          buttons
            .filter((b) => {
              const r = b.getBoundingClientRect();
              return (
                r.width &&
                r.height &&
                (r.width < 56 ||
                  r.height < 56 ||
                  r.left < 0 ||
                  r.top < 0 ||
                  r.right > viewport.width ||
                  r.bottom > viewport.height)
              );
            })
            .map((b) => ({
              label: b.textContent.trim(),
              rect: b.getBoundingClientRect().toJSON(),
            })),
        { width, height },
      );
      assert.deepEqual(
        problems,
        [],
        `${state} controls must fit ${orientation} viewport`,
      );
      const images = await page
        .locator(".dbv-reward img")
        .evaluateAll(async (elements) =>
          Promise.all(
            elements.map(async (img) => {
              try {
                await img.decode();
                return {
                  src: img.getAttribute("src"),
                  ok: img.naturalWidth > 0,
                };
              } catch {
                return { src: img.getAttribute("src"), ok: false };
              }
            }),
          ),
        );
      assert.ok(
        images.length > 0 && images.every((image) => image.ok),
        JSON.stringify(images),
      );
      await page.screenshot({
        path: `${output}D-${state}-${orientation}.png`,
        fullPage: true,
      });
    };
    assert.equal(await page.locator("[data-reward-reveal]").count(), 3);
    await screenshot("closed");
    await page.locator("[data-reward-reveal]").first().tap();
    assert.equal(await page.locator("[data-reward-reveal]").count(), 2);
    await screenshot("partial");
    const offer = (await saved(page)).pending[0];
    assert.equal(
      await page
        .locator(".is-flipping")
        .evaluate((el) => getComputedStyle(el).animationName),
      "none",
    );
    await page.setViewportSize({ width: height, height: width });
    await page.locator("[data-dream=back]").tap();
    await page.locator("[data-dream=reward]").tap();
    assert.equal(await page.locator("[data-reward-reveal]").count(), 2);
    await page.setViewportSize({ width, height });
    // Reveal state is ephemeral; reloading must leave the offer unclaimed.
    await page.reload();
    await page.locator("[data-dream=reward]").tap();
    assert.equal(await page.locator("[data-reward-reveal]").count(), 3);
    await page.locator("[data-reward-reveal-all]").tap();
    assert.equal(await page.locator("[data-reward-card]").count(), 3);
    assert.deepEqual(
      await page
        .locator("[data-reward-card]")
        .evaluateAll((els) => els.map((el) => el.dataset.rewardCard)),
      offer.cards,
    );
    await screenshot("open");
    await page.locator("[data-reward-card]").first().tap();
    await screenshot("zoom");
    await page.locator("[data-reward-detail-back]").tap();
    assert.equal(await page.locator("[data-reward-card]").count(), 3);
    const chosen = await page
      .locator("[data-reward-card]")
      .first()
      .getAttribute("data-reward-card");
    await page.locator("[data-reward-card]").first().tap();
    await page.evaluate(() => {
      window.originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        throw new Error("test quota");
      };
    });
    await page.locator("[data-reward-confirm]").tap();
    assert.match(
      await page.locator("[data-reward-error]").innerText(),
      /nie udało/i,
    );
    assert.equal((await saved(page)).pending.length, 2);
    await page.evaluate(() => {
      Storage.prototype.setItem = window.originalSetItem;
    });
    await page.locator("[data-reward-confirm]").evaluate((button) => {
      button.click();
      button.click();
    });
    const after = await saved(page);
    assert.ok(after.owned.includes(chosen));
    assert.equal(after.pending.length, 1);
    assert.equal(after.pending[0].id, "test-next");
    await page.locator("[data-dream=back]").last().tap();
    await page.locator("[data-dream=reward]").tap();
    assert.equal(await page.locator("[data-reward-reveal]").count(), 2);
    await page.locator("[data-reward-reveal]").first().tap();
    await page.locator("[data-reward-reveal]").first().tap();
    assert.equal(await page.locator("[data-reward-card]").count(), 2);
    assert.deepEqual(errors, []);
    await context.close();
  }
  const goldenContext = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const goldenPage = await goldenContext.newPage();
  await setup(goldenPage, ["cupcake", "kitten"], false, true);
  const beforeGold = await saved(goldenPage);
  await goldenPage.locator("[data-reward-reveal-all]").tap();
  assert.equal(await goldenPage.locator(".is-gold .dbv-art--gold").count(), 2);
  await goldenPage.evaluate(() =>
    Promise.all(Array.from(document.images, (img) => img.decode())),
  );
  await goldenPage.screenshot({
    path: `${output}E-golden-landscape.png`,
    fullPage: true,
  });
  const goldenId = await goldenPage
    .locator("[data-reward-card]")
    .first()
    .getAttribute("data-reward-card");
  await goldenPage.locator("[data-reward-card]").first().tap();
  await goldenPage.locator(".dbv-reward-detail .dbv-art--gold").waitFor();
  await goldenPage.locator("[data-reward-confirm]").evaluate((button) => {
    button.click();
    button.click();
  });
  const golden = await saved(goldenPage);
  assert.deepEqual(golden.golden, [...beforeGold.golden, goldenId]);
  assert.deepEqual(golden.owned, beforeGold.owned);
  assert.equal(golden.pending.length, 0);
  await goldenContext.close();
  const headingContext = await browser.newContext({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const headingPage = await headingContext.newPage();
  await setup(headingPage, undefined, false, false, "iskierka");
  await headingPage.evaluate(() =>
    Promise.all(Array.from(document.images, (img) => img.decode())),
  );
  await headingPage.screenshot({
    path: `${output}D-iskierka-portrait.png`,
    fullPage: true,
  });
  const heading = await headingPage.locator("#dbv-reward-title").boundingBox();
  assert.ok(heading && heading.x >= 0 && heading.x + heading.width <= 768);
  await headingContext.close();
  console.log(
    "Reward reveal, reload, queued and golden offers, and save retry passed",
  );
} finally {
  await browser.close();
}
