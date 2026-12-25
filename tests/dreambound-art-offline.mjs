// Build both targets first, then run: node --experimental-strip-types tests/dreambound-art-offline.mjs
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { EXPANSION } from '../src/dreambound/catalog.ts';
import { OPPONENT_IDS } from '../src/dreambound/engine.ts';

const files = [...Object.keys(EXPANSION), 'mimi', 'cupcake', 'kitten', 'butterfly'].map(id => `dreambound/${id}.webp`)
  .concat(OPPONENT_IDS.map(id => `dreambound/${id}-portrait.webp`), ['dreambound/portraits.webp', 'dreambound/spells.webp']);
const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
try {
  for (const [out, base, port] of [['dist', '/', 47839], ['dist-pages', '/emi-math/', 47840]]) {
    const host = await preview({configFile:false, root:process.cwd(), base, appType:'mpa', build:{outDir:resolve(out)}, preview:{host:'127.0.0.1', port, strictPort:true}});
    const context = await browser.newContext();
    try {
      const page = await context.newPage();
      await page.goto(`http://127.0.0.1:${port}${base}`);
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      assert.ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'service worker controls page');
      await context.setOffline(true);
      const results = await page.evaluate(async urls => Promise.all(urls.map(async url => {
        try {
          const response = await fetch(url);
          const blob = await response.blob();
          const bitmap = await createImageBitmap(blob);
          const dimensions = [bitmap.width, bitmap.height]; bitmap.close();
          return {url, status: response.status, dimensions};
        } catch (error) { return {url, error: String(error)}; }
      })), files.map(file => `${base}${file}`));
      for (const result of results) {
        assert.equal(result.status, 200, JSON.stringify(result));
        assert.ok(result.dimensions[0] > 0 && result.dimensions[1] > 0, JSON.stringify(result));
      }
      console.log(`${out}: ${results.length} cached images decoded offline`);
    } finally { await context.close(); await new Promise((ok, fail) => host.httpServer.close(err => err ? fail(err) : ok())); }
  }
} finally { await browser.close(); }
