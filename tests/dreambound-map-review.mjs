// Run against the D4.1 dev server: node --experimental-strip-types tests/dreambound-map-review.mjs
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { newCampaign, FIRST_REALMS, SECOND_REALMS } from '../src/dreambound/campaign.ts';
const output = fileURLToPath(new URL('../../D41-review/', import.meta.url));
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
try {
  for (const [orientation, width, height] of [['landscape', 1024, 768], ['portrait', 768, 1024]]) {
    for (const [name, defeated] of [['start', []], ['fork', ['mimi', ...FIRST_REALMS.slice(0, 2)]], ['all', ['mimi', ...FIRST_REALMS, ...SECOND_REALMS, 'luna']]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto('http://127.0.0.1:5183/#dreambound');
      await page.locator('[data-dream=duels]').tap();
      await page.locator('[data-map-start=mimi]').tap();
      await page.locator('[data-dream=fight]').tap();
      await page.locator('[data-testid=phase]').waitFor();
      const campaign = newCampaign(); campaign.defeated = defeated;
      await page.evaluate(c => { const key = 'kuchnia-bao:slots'; const book = JSON.parse(localStorage.getItem(key)); book.slots[book.activeSlot].dreamboundCampaign = c; localStorage.setItem(key, JSON.stringify(book)); }, campaign);
      await page.reload();
      await page.locator('[data-dream=duels]').tap();
      await page.locator('.dbv-map__island').first().waitFor();
      await page.evaluate(() => Promise.all(Array.from(document.images, img => img.decode().catch(() => {}))));
      assert.equal(await page.locator('.dbv-map__island').evaluateAll(es => es.filter(e => e.naturalWidth > 0).length), 8);
      const footer = await page.locator('.dbv-map__footer').boundingBox();
      assert.ok(footer && footer.y + footer.height <= height, 'footer fits in viewport');
      const nodes = page.locator('.dbv-map__location');
      assert.equal(await nodes.count(), 8);
      const rects = await nodes.evaluateAll(es => es.map(e => { const r = e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; }));
      for (const r of rects) { assert.ok(r.w >= 56 && r.h >= 56, JSON.stringify(r)); assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= width && r.y + r.h <= height, JSON.stringify(r)); }
      for (let i=0; i<rects.length; i++) for (let j=i+1; j<rects.length; j++) {
        const a=rects[i], b=rects[j];
        const dx=Math.max(b.x-(a.x+a.w), a.x-(b.x+b.w), 0), dy=Math.max(b.y-(a.y+a.h), a.y-(b.y+b.h), 0);
        assert.ok(dx >= 8 || dy >= 8, `${orientation} ${i}, ${j}: ${dx}, ${dy}`);
      }
      if (name === 'start') {
        const bubu = await page.locator('[data-map-locked=bubu]').boundingBox();
        await page.touchscreen.tap(bubu.x + bubu.width / 2, bubu.y + 5);
        assert.match(await page.locator('[data-map-message]').innerText(), /pokonaj Mimi/i);
        await page.locator('[data-map-start=mimi]').tap();
        assert.ok(await page.locator('[data-dream=fight]').isVisible());
        await page.locator('[data-dream=back]').last().tap();
      }
      assert.deepEqual(errors, []);
      await page.screenshot({path: `${output}C-${name}-${orientation}.png`, fullPage: true});
      await context.close();
    }
  }
} finally { await browser.close(); }
