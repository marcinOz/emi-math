// Run from the repository with Vite on port 5183: node tests/dreambound-gold.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { CARDS, createDuel } from '../src/dreambound/engine.ts';
import { newCampaign } from '../src/dreambound/campaign.ts';

const output = fileURLToPath(new URL('../../D41-review/', import.meta.url));
await mkdir(output, { recursive: true });
const ids = Object.keys(CARDS);
assert.equal(ids.length, 48);
const baseline = new Map();
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
try {
  for (const [width, height] of [[768, 1024], [1024, 768]]) {
    for (const gold of [false, true]) {
      const variant = gold ? 'gold' : 'normal';
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const snap = async name => {
        await page.screenshot({ path: `${output}${width}x${height}-${variant}-${name}.png`, animations: 'disabled' });
      };
      try {
        await page.goto('http://127.0.0.1:5183/#dreambound');
        // Initialize the save slot through the same flow as dreambound-art-review.
        await page.locator('[data-dream=duels]').tap();
        await page.locator('[data-map-start]').first().tap();
        await page.locator('[data-dream=fight]').tap();
        await page.locator('[data-testid=phase]').waitFor();
        const state = createDuel(42, undefined, 'bubu');
        state.players.emi.hand = ['bubu', 'beehive', 'snowflake', 'dragon', 'bee'];
        const creature = card => ({ card, power: CARDS[card].power, shield: false, moved: false });
        state.players.emi.lanes = [[creature('bubu')], [creature('beehive')], [creature('dragon')]];
        const campaign = newCampaign();
        campaign.defeated = ['mimi'];
        campaign.owned = [...ids];
        campaign.golden = gold ? [...ids] : [];
        await page.evaluate(({ state, campaign }) => {
          const key = 'kuchnia-bao:slots';
          const book = JSON.parse(localStorage.getItem(key));
          Object.assign(book.slots[book.activeSlot], { dreambound: state, dreamboundCampaign: campaign });
          localStorage.setItem(key, JSON.stringify(book));
        }, { state, campaign });
        await page.reload();
        await page.locator('[data-dream=atlas]').tap();
        assert.equal(await page.locator('.dream-collection__card.dream-golden').count(), gold ? 48 : 0);
        await snap('atlas');
        for (const id of ids) {
          await page.locator(`[data-inspect="${id}"]`).tap();
          const panel = page.locator('.dream-inspect__panel');
          await panel.waitFor();
          assert.equal(await panel.evaluate(el => el.classList.contains('dream-golden')), gold, `${id}: inspection gold class`);
          const info = await panel.locator('h2, p').allTextContents();
          const key = `${width}x${height}:${id}`;
          if (!gold) baseline.set(key, info);
          else assert.deepEqual(info, baseline.get(key), `${id}: inspection information changed`);
          if (id === 'dragon') assert.equal(await panel.locator('.dream-dragon-forms > div').count(), 3);
          if (['bubu', 'beehive', 'snowflake', 'dragon'].includes(id)) await snap(`inspect-${id}`);
          await panel.locator('.dream-inspect__close').tap();
        }
        await page.locator('[data-dream=back]').last().tap();
        await page.locator('[data-dream=deck]').tap();
        assert.equal(await page.locator('.dream-collection__card.dream-golden').count(), gold ? 48 : 0);
        await snap('deck');
        await page.locator('[data-inspect=bubu]').tap();
        assert.equal(await page.locator('.dream-inspect__panel.dream-golden').count(), gold ? 1 : 0);
        await page.locator('.dream-inspect__close').tap();
        await page.locator('[data-dream=back]').last().tap();
        await page.locator('[data-dream=resume]').tap();
        await page.locator('[data-testid=phase]').waitFor();
        assert.equal(await page.locator('.db-hands .db-card.db-golden').count(), gold ? 5 : 0);
        assert.equal(await page.locator('.db-socket.filled.db-golden').count(), gold ? 3 : 0);
        await snap('board-hand');
        const card = page.locator('.db-hands [data-testid=card-0]');
        await card.hover();
        assert.equal(await card.evaluate(el => el.classList.contains('db-golden')), gold);
        await page.locator('.db-card-enlarged').waitFor();
        assert.equal(await page.locator('.db-card-enlarged.db-golden').count(), gold ? 1 : 0);
        await snap('hand-hover');
        await card.tap();
        await snap('hand-selected');
        await page.locator('.db-hands [data-testid=card-0]').tap();
        assert.equal(await page.locator('.db-inspect-card.db-golden').count(), gold ? 1 : 0);
        await snap('hand-inspect');
        assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
        assert.equal(await page.evaluate(() => document.getAnimations().filter(a => a.animationName?.startsWith('db-gold-')).length), 0, 'gold animation respects reduced motion');
        if (gold) {
          // Offer three not-yet-golden cards, retaining gold cards in the deck for swap.
          await page.evaluate(() => {
            const key = 'kuchnia-bao:slots';
            const book = JSON.parse(localStorage.getItem(key));
            const campaign = book.slots[book.activeSlot].dreamboundCampaign;
            campaign.golden = campaign.golden.filter(id => !['bubu', 'beehive', 'snowflake'].includes(id));
            campaign.pending = [{ id: 'gold-test', opponent: 'bubu', seed: 1, cards: ['bubu', 'beehive', 'snowflake'], gold: true }];
            localStorage.setItem(key, JSON.stringify(book));
          });
          await page.reload();
          await page.locator('[data-dream=reward]').tap();
          await page.locator('[data-reward-reveal-all]').tap();
          assert.equal(await page.locator('.dbv-choices .dbv-card.is-gold').count(), 3);
          await page.locator('[data-reward-card=bubu]').tap();
          assert.equal(await page.locator('.dbv-reward-detail .dbv-card.is-gold').count(), 1);
          await snap('reward-detail');
          await page.locator('[data-reward-confirm]').tap();
          await page.locator('[data-swap-incoming=bubu]').tap();
          assert.equal(await page.locator('[data-swap-in].is-gold').count(), 1);
          assert.ok(await page.locator('.dbv-swap__choices .is-gold').count() > 0);
          await snap('swap');
        }
      } finally { await context.close(); }
    }
  }
  console.log('Gold regression passed for 48 cards in both orientations.');
} finally { await browser.close(); }
