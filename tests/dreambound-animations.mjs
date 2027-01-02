// Run with a Vite dev server on port 5194.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });

async function setup(page, {
  player = 'emi',
  card = 'snowflake',
  shield = false,
  power = 3,
  energy = 4,
  extra = null,
} = {}) {
  await page.evaluate(async ({ player, card, shield, power, energy, extra }) => {
    const { createDuel } = await import('/dreambound/engine.ts');
    const { mountBoard } = await import('/dreambound/board.ts');
    window.testUnmount?.();
    const state = createDuel(42);
    state.currentPlayer = player;
    state.energy = energy;
    state.players.emi.hand = player === 'emi' ? [card] : [];
    state.players.mimi.hand = player === 'mimi' ? [card] : [];
    state.players.emi.lanes = [[], [], []];
    state.players.mimi.lanes = [[], [], []];
    const other = player === 'emi' ? 'mimi' : 'emi';
    if (card === 'snowflake') {
      state.players[other].lanes[0].push({ card: 'panda', power, shield, moved: false });
    }
    if (card === 'cake') {
      state.players.emi.lanes[0].push(
        { card: 'rabbit', power: 3, shield: false, moved: false },
        { card: 'bee', power: 1, shield: false, moved: false },
      );
    }
    if (card === 'piorko') {
      state.players.emi.lanes[0].push(
        { card: 'rabbit', power: 3, shield: false, moved: false },
      );
    }
    if (extra === 'yuki-weaken') {
      state.players.mimi.lanes[0].push(
        { card: 'panda', power: 4, shield: true, moved: false },
        { card: 'rabbit', power: 3, shield: false, moved: false },
      );
    }
    document.body.innerHTML = '<div id="test-root"></div>';
    window.testState = state;
    window.testUnmount = mountBoard(
      document.querySelector('#test-root'),
      state,
      next => { window.testState = next; },
      () => {},
    );
  }, { player, card, shield, power, energy, extra });
}

/**
 * Install a DOM MutationObserver inside the page BEFORE triggering an action so
 * fast transient VFX beats (e.g. ~200 ms shield fracture flash) are captured
 * synchronously with exact geometry and pre-commit state, never missed by polling.
 */
async function startVfxRecorder(page, targetSelector) {
  await page.evaluate((sel) => {
    window.__vfxObs?.disconnect();
    const rec = {
      cues: [],
      seen: {},
      alignments: {},
      preCommitShield: null,
      waveCount: 0,
    };
    window.__vfxRec = rec;
    const record = () => {
      const dom = document.querySelector('.db-fx-dom');
      if (dom?.dataset.vfxCue && !rec.cues.includes(dom.dataset.vfxCue)) {
        rec.cues.push(dom.dataset.vfxCue);
      }
      const target = sel ? document.querySelector(sel)?.getBoundingClientRect() : null;
      for (const cls of [
        'db-fx-shield-crack',
        'db-fx-shield-pop-ring',
        'db-fx-pop--shield',
        'db-fx-frost-hit',
        'db-fx-pop--frost',
        'db-fx-shield-inflate',
        'db-fx-sweep--frost',
        'db-fx-wave--rose',
      ]) {
        const els = document.querySelectorAll(`.${cls}`);
        if (els.length > 0 && !rec.seen[cls]) {
          const el = els[0];
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          rec.seen[cls] = {
            width: r.width,
            height: r.height,
            display: cs.display,
            visibility: cs.visibility,
            text: el.textContent?.trim() ?? '',
            icicles: el.querySelectorAll('.db-fx-icicles').length,
          };
          if (target) {
            rec.alignments[cls] = Math.hypot(
              target.x + target.width / 2 - (r.x + r.width / 2),
              target.y + target.height / 2 - (r.y + r.height / 2),
            );
          }
          if (cls === 'db-fx-shield-crack') {
            rec.preCommitShield = window.testState?.players?.mimi?.lanes?.[0]?.[0]?.shield ?? null;
          }
        }
        if (cls === 'db-fx-wave--rose' && els.length > rec.waveCount) {
          rec.waveCount = els.length;
        }
      }
    };
    record();
    const obs = new MutationObserver(record);
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-vfx-cue'],
    });
    window.__vfxObs = obs;
  }, targetSelector);
}

async function readVfxRecorder(page) {
  return page.evaluate(() => {
    window.__vfxObs?.disconnect();
    window.__vfxObs = null;
    return window.__vfxRec;
  });
}

try {
  for (const [width, height] of [[390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width <= 1024 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5194/reward-preview.html');

    // 1. Creature play + persistent VFX sibling layers + tablet slot sizing
    await setup(page, { card: 'rabbit' });
    const layersOk = await page.evaluate(() => {
      const boardApp = document.querySelector('.db-board-app');
      const main = boardApp?.querySelector(':scope > .db-app');
      const canvas = boardApp?.querySelector(':scope > .db-fx-canvas');
      const dom = boardApp?.querySelector(':scope > .db-fx-dom');
      return Boolean(main && canvas && dom);
    });
    assert.equal(layersOk, true, 'VFX canvas and DOM layers must be mounted as siblings of .db-app');

    if (width === 1024 || width === 768) {
      const metrics = await page.evaluate(() => {
        const socket = document.querySelector('[data-testid="slot-emi-0-0"]').getBoundingClientRect();
        const card = document.querySelector('[data-testid="card-0"]').getBoundingClientRect();
        return {
          sw: socket.width,
          sh: socket.height,
          cardBottom: card.bottom,
          vh: window.innerHeight,
        };
      });
      assert(metrics.sw >= 56 && metrics.sh >= 56, `Tablet socket below 56px at ${width}x${height}: ${JSON.stringify(metrics)}`);
      if (width === 1024) {
        assert(metrics.sw >= 60 && metrics.sh >= 66, `Landscape tablet socket not enlarged at 1024x768: ${JSON.stringify(metrics)}`);
      }
      assert(metrics.cardBottom <= metrics.vh + 2, `Hand card clipped at ${width}x${height}: ${JSON.stringify(metrics)}`);
    }

    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-emi-0-0"]').click();
    await page.locator('[data-testid="creature-play-animation"]').waitFor();
    assert.equal(await page.evaluate(() => window.testState.players.emi.lanes[0].length), 0);
    await page.waitForFunction(() => window.testState.players.emi.lanes[0].length === 1);

    // Verify persistent VFX sibling layers survived re-render
    const layersStillOk = await page.evaluate(() => {
      const boardApp = document.querySelector('.db-board-app');
      return Boolean(
        boardApp?.querySelector(':scope > .db-fx-canvas') &&
        boardApp?.querySelector(':scope > .db-fx-dom'),
      );
    });
    assert.equal(layersStillOk, true, 'VFX layers must persist across render()');

    // 2. Golden Shield Bubble + Snowball flight + Shield shatter
    await setup(page, { card: 'snowflake', shield: true });
    assert.equal(await page.locator('[data-testid="slot-mimi-0-0"] .db-shield-bubble').count(), 1);
    assert.equal(await page.locator('.db-shield').count(), 0, 'Legacy 11px emoji .db-shield must be replaced');
    const shieldAria = await page.locator('[data-testid="slot-mimi-0-0"]').getAttribute('aria-label');
    assert.match(shieldAria || '', /tarcza aktywna/);

    await startVfxRecorder(page, '[data-testid="slot-mimi-0-0"]');
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Śnieżynka[\s\S]*ZAKLĘCIE/);
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.shield === false);
    const shieldRec = await readVfxRecorder(page);
    assert(shieldRec.cues.includes('projectile:snowball'), `Missing snowball flight cue: ${JSON.stringify(shieldRec)}`);
    assert(shieldRec.seen['db-fx-shield-crack'], 'Shield crack overlay must appear on shield break');
    assert(shieldRec.alignments['db-fx-shield-crack'] < 2, `Shield crack misses target by ${shieldRec.alignments['db-fx-shield-crack']}px`);
    assert.equal(shieldRec.preCommitShield, true, 'Shield should still be true in state during crack VFX before commit');
    assert(shieldRec.seen['db-fx-pop--shield']?.text.includes('Tarcza'), 'Shield protection label must appear');
    assert.equal(await page.evaluate(() => window.testState.players.mimi.lanes[0][0].power), 3);
    assert.equal(await page.locator('[data-testid="slot-mimi-0-0"] .db-shield-bubble').count(), 0);

    // 3. Snowball hitting unshielded creature -> visible freeze overlay + -2 pop
    await setup(page, { card: 'snowflake', shield: false, power: 3 });
    await startVfxRecorder(page, '[data-testid="slot-mimi-0-0"]');
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.locator('[data-testid="play-reveal"]').waitFor();
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.power === 1);
    const frostRec = await readVfxRecorder(page);
    assert(frostRec.cues.includes('projectile:snowball'), `Missing snowball flight cue: ${JSON.stringify(frostRec)}`);
    assert(frostRec.seen['db-fx-frost-hit'], 'Frost hit overlay must appear on unshielded target');
    assert.equal(frostRec.seen['db-fx-frost-hit'].icicles, 1, 'Frost overlay must include SVG icicles');
    assert(frostRec.alignments['db-fx-frost-hit'] < 2, `Frost hit misses target by ${frostRec.alignments['db-fx-frost-hit']}px`);
    assert(frostRec.seen['db-fx-pop--frost']?.text.includes('2'), 'Frost damage pop (-2) must appear');

    // 4. Opponent Snowball lethal hit -> frost hit + vanish removal
    await setup(page, { player: 'mimi', card: 'snowflake', power: 2 });
    await startVfxRecorder(page, '[data-testid="slot-emi-0-0"]');
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Śnieżynka/);
    await page.waitForFunction(() => window.testState.players.emi.lanes[0].length === 0);
    const lethalRec = await readVfxRecorder(page);
    assert(lethalRec.seen['db-fx-frost-hit'], 'Opponent snowball must trigger frost-hit before vanish');

    // 5. Opponent creature play
    await setup(page, { player: 'mimi', card: 'rabbit' });
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Królik/);
    await page.locator('[data-testid="creature-play-animation"]').waitFor();
    await page.waitForFunction(() => window.testState.players.mimi.lanes.some(lane => lane.length === 1));

    // 6. Shield gain via piorko + Yuki weaken wave on tablet landscape
    if (width === 1024) {
      await setup(page, { card: 'piorko', energy: 3 });
      assert.equal(await page.locator('[data-testid="slot-emi-0-0"] .db-shield-bubble').count(), 0);
      await startVfxRecorder(page, '[data-testid="slot-emi-0-0"]');
      await page.locator('[data-testid="card-0"]').click();
      await page.locator('[data-testid="slot-emi-0-0"]').click();
      await page.waitForFunction(() => window.testState.players.emi.lanes[0][0]?.shield === true);
      const gainRec = await readVfxRecorder(page);
      assert(gainRec.seen['db-fx-shield-inflate'], 'Piorko must play shield-gain inflate animation');
      assert.equal(await page.locator('[data-testid="slot-emi-0-0"] .db-shield-bubble').count(), 1);

      await setup(page, { card: 'yuki', energy: 5, extra: 'yuki-weaken' });
      await startVfxRecorder(page, '[data-testid="slot-mimi-0-0"]');
      await page.locator('[data-testid="card-0"]').click();
      await page.locator('[data-testid="slot-emi-0-0"]').click();
      await page.waitForFunction(() =>
        window.testState.players.mimi.lanes[0][0]?.shield === false &&
        window.testState.players.mimi.lanes[0][1]?.power === 2,
      );
      const yukiRec = await readVfxRecorder(page);
      assert(yukiRec.seen['db-fx-sweep--frost'], 'Yuki weaken must play frost lane sweep');
      assert(yukiRec.seen['db-fx-shield-crack'], 'Yuki weaken must shatter shielded enemy bubble');
      assert(yukiRec.seen['db-fx-frost-hit'], 'Yuki weaken must frost-hit unshielded enemy');
    }

    // 7. Cake multi-target on portrait tablet
    if (width === 768) {
      await setup(page, { card: 'cake' });
      await startVfxRecorder(page, '[data-testid="slot-emi-0-0"]');
      await page.locator('[data-testid="card-0"]').click();
      await page.locator('[data-testid="slot-emi-0-0"]').click();
      for (let i = 0; i < 3; i++) await page.locator('[data-testid="slot-emi-0-1"]').click();
      await page.waitForFunction(() => window.testState.players.emi.lanes[0][1].power === 4);
      const cakeRec = await readVfxRecorder(page);
      assert.equal(cakeRec.waveCount, 2, 'Cake must spawn 2 target waves for 2 unique targets');
      assert.equal(await page.evaluate(() => window.testState.players.emi.lanes[0][0].power), 4);
    }

    // 8. Spell drag aim line on desktop
    if (width === 1440) {
      await setup(page, { card: 'snowflake' });
      const card = await page.locator('[data-testid="card-0"]').boundingBox();
      const target = await page.locator('[data-testid="slot-mimi-0-0"]').boundingBox();
      await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
      await page.mouse.down();
      await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 10 });
      assert.equal(await page.locator('.db-spell-aim').count(), 1);
      await page.mouse.up();
      await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0].power === 1);
      assert.equal(await page.locator('.db-spell-aim').count(), 0);
    }

    assert.deepEqual(errors, []);
    console.log(`Animations passed ${width}x${height}`);
    await context.close();
  }

  // 9. prefers-reduced-motion: reduce in both tablet orientations (768x1024 and 1024x768)
  for (const [width, height] of [[768, 1024], [1024, 768]]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5194/reward-preview.html');

    await setup(page, { card: 'snowflake', shield: true });
    assert.equal(await page.locator('[data-testid="slot-mimi-0-0"] .db-shield-bubble').count(), 1);
    const canvasDisplay = await page.evaluate(() =>
      getComputedStyle(document.querySelector('.db-fx-canvas')).display,
    );
    assert.equal(canvasDisplay, 'none', 'VFX canvas should be hidden under prefers-reduced-motion: reduce');

    await startVfxRecorder(page, '[data-testid="slot-mimi-0-0"]');
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.shield === false);
    const rmShieldRec = await readVfxRecorder(page);
    assert(rmShieldRec.seen['db-fx-shield-crack'], 'Static shield crack should appear under reduced motion');
    assert.equal(await page.locator('[data-testid="play-reveal"]').count(), 0);
    assert.equal(await page.locator('[data-testid="slot-mimi-0-0"] .db-shield-bubble').count(), 0);

    await setup(page, { card: 'snowflake', shield: false, power: 3 });
    await startVfxRecorder(page, '[data-testid="slot-mimi-0-0"]');
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.power === 1);
    const rmFrostRec = await readVfxRecorder(page);
    assert(rmFrostRec.seen['db-fx-frost-hit'], 'Static frost-hit overlay should appear under reduced motion');

    assert.deepEqual(errors, []);
    console.log(`Reduced-motion passed ${width}x${height}`);
    await context.close();
  }
} finally {
  await browser.close();
}
