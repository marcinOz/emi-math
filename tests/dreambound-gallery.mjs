// Build first, then run: node --experimental-strip-types tests/dreambound-gallery.mjs
import { chromium } from 'playwright';
import { preview } from 'vite';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { EXPANSION } from '../src/dreambound/catalog.ts';
import { spellAtlasSize } from '../src/dreambound/art.ts';
const legacy = ['bee','chicken','rabbit','frog','dragon','panda','fox','bear','apple','snowflake','cake','mirror'];
const standalone = [...Object.keys(EXPANSION), 'mimi', 'cupcake', 'kitten', 'butterfly'];
const names = {bee:'Pszczoła', chicken:'Kurczak', rabbit:'Królik', frog:'Żaba', dragon:'Smok', panda:'Panda', fox:'Lis', bear:'Niedźwiedź', apple:'Jabłko', snowflake:'Śnieżynka', cake:'Tort', mirror:'Lustro', mimi:'Mimi', cupcake:'Babeczka', kitten:'Kotek', butterfly:'Motyl', ...Object.fromEntries(Object.entries(EXPANSION).map(([id,card]) => [id,card.name]))};
const host = await preview({configFile:false, root:process.cwd(), base:'/', appType:'mpa', build:{outDir:resolve('dist')}, preview:{host:'127.0.0.1', port:47841, strictPort:true}});
const browser = await chromium.launch({channel:'chrome', args:['--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}, deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:47841/');
  await page.evaluate(({legacy, standalone, names, spellSizes}) => {
    document.head.innerHTML = '<style>body{margin:0;padding:24px;background:#171334;color:white;font:16px sans-serif}h1{margin:0 0 20px}.grid{display:grid;grid-template-columns:repeat(8,1fr);gap:14px}.card{background:#302951;border-radius:12px;padding:8px;text-align:center}.art{width:100%;aspect-ratio:1;background-repeat:no-repeat;border-radius:8px}.label{padding:7px 0 2px}</style>';
    document.body.innerHTML = '<h1>Dreambound — kolekcja 48 kart</h1><div class="grid"></div>';
    const grid = document.querySelector('.grid');
    for (const [index,id] of [...legacy,...standalone].entries()) {
      const art = document.createElement('div'); art.className = 'art';
      if (index < 12) {
        const spell = index >= 8; const n = spell ? index - 8 : index;
        art.style.backgroundImage = `url(/dreambound/${spell ? 'spells' : 'portraits'}.webp)`;
        art.style.backgroundSize = spell ? spellSizes[n] : '400% 300%';
        art.style.backgroundPosition = spell ? `${(n%2)*100}% ${Math.floor(n/2)*100}%` : `${(n%4)*100/3}% ${Math.floor(n/4)*50}%`;
      } else { art.style.backgroundImage = `url(/dreambound/${id}.webp)`; art.style.backgroundSize = 'cover'; }
      const card = document.createElement('div'); card.className = 'card'; card.append(art);
      const label = document.createElement('div'); label.className = 'label'; label.textContent = names[id]; card.append(label); grid.append(card);
    }
  }, {legacy, standalone, names, spellSizes:[0,1,2,3].map(spellAtlasSize)});
  await page.evaluate(async ids => Promise.all(ids.map(async id => { const image = new Image(); image.src = `/dreambound/${id}.webp`; await image.decode(); })), standalone);
  await mkdir(resolve('../D41-review'), {recursive:true});
  await page.screenshot({path:resolve('../D41-review/collection.png'), fullPage:true});
  console.log('Saved ../D41-review/collection.png');
} finally { await browser.close(); await new Promise((ok, fail) => host.httpServer.close(err => err ? fail(err) : ok())); }
