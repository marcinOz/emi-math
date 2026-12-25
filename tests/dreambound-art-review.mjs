// Run with a dev server on port 5183: node tests/dreambound-art-review.mjs before|after
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { CARDS, createDuel } from '../src/dreambound/engine.ts';
import { newCampaign } from '../src/dreambound/campaign.ts';
const label = process.argv[2] || 'after';
const output = fileURLToPath(new URL('../../D41-review/', import.meta.url));
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
try {
  for (const [width, height] of [[768,1024],[1024,768]]) {
    const context = await browser.newContext({ viewport: {width,height}, hasTouch:true, isMobile:true, reducedMotion:'reduce' });
    const page = await context.newPage();
    const snap = async name => { await page.waitForTimeout(300); await page.screenshot({path:`${output}${label}-${width}x${height}-${name}.png`}); };
    await page.goto('http://127.0.0.1:5183/#dreambound');
    await page.locator('[data-dream=duels]').tap();
    await page.locator('[data-map-start]').first().tap();
    await page.locator('[data-dream=fight]').tap();
    await page.locator('[data-testid=phase]').waitFor();
    const state = createDuel(42, undefined, 'bubu');
    state.players.emi.hand = ['bee','honeybee','beehive','aurora','bubu'];
    const creature = card => ({card, power: CARDS[card].power, shield:false, moved:false});
    state.players.emi.lanes = [['bee','honeybee'].map(creature), ['beehive','aurora'].map(creature), [creature('bubu')]];
    const campaign = newCampaign(); campaign.defeated = ['mimi']; campaign.owned.push('bubu','honeybee','beehive','aurora');
    await page.evaluate(({state,campaign}) => {const key='kuchnia-bao:slots'; const book=JSON.parse(localStorage.getItem(key)); const slot=book.slots[book.activeSlot]; slot.dreambound=state; slot.dreamboundCampaign=campaign; localStorage.setItem(key,JSON.stringify(book));}, {state,campaign});
    await page.reload();
    await page.locator('[data-dream=duels]').tap();
    await snap('map');
    await page.locator('[data-map-start=bubu]').tap();
    await snap('opponent');
    await page.locator('[data-dream=back]').last().tap();
    await page.locator('[data-dream=back]').last().tap();
    await page.locator('[data-dream=atlas]').tap();
    await page.locator('[data-inspect=bubu]').tap();
    await snap('bubu-card');
    await page.locator('.dream-inspect__close').tap();
    await page.locator('[data-dream=back]').last().tap();
    await page.locator('[data-dream=resume]').tap();
    await page.locator('[data-testid=phase]').waitFor();
    await snap('board-hand');
    await context.close();
  }
} finally { await browser.close(); }
