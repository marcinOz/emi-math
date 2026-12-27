// Run with a Vite dev server on port 5194.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox'] });
try {
  for (const [width, height] of [[390, 844], [768, 1024], [1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 1000 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:5194/reward-preview.html');
    async function setup({ player = 'emi', card = 'snowflake', shield = false, power = 3 } = {}) {
      await page.evaluate(async ({ player, card, shield, power }) => {
        const { createDuel } = await import('/dreambound/engine.ts');
        const { mountBoard } = await import('/dreambound/board.ts');
        window.testUnmount?.();
        const state = createDuel(42);
        state.currentPlayer = player;
        state.energy = 3;
        state.players.emi.hand = player === 'emi' ? [card] : [];
        state.players.mimi.hand = player === 'mimi' ? [card] : [];
        state.players.emi.lanes = [[], [], []];
        state.players.mimi.lanes = [[], [], []];
        const other = player === 'emi' ? 'mimi' : 'emi';
        if (card === 'snowflake') state.players[other].lanes[0].push({ card: 'panda', power, shield, moved: false });
        if (card === 'cake') state.players.emi.lanes[0].push(
          { card: 'rabbit', power: 3, shield: false, moved: false },
          { card: 'bee', power: 1, shield: false, moved: false });
        document.body.innerHTML = '<div id="test-root"></div>';
        window.testState = state;
        window.testUnmount = mountBoard(document.querySelector('#test-root'), state, next => { window.testState = next; }, () => {});
      }, { player, card, shield, power });
    }
    await setup({ card: 'rabbit' });
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-emi-0-0"]').click();
    await page.locator('[data-testid="creature-play-animation"]').waitFor();
    assert.equal(await page.evaluate(() => window.testState.players.emi.lanes[0].length), 0);
    await page.waitForFunction(() => window.testState.players.emi.lanes[0].length === 1);
    await setup({ card: 'snowflake', shield: true });
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Śnieżynka[\s\S]*ZAKLĘCIE/);
    await page.locator('.db-spell-fx__ring--shield').waitFor();
    const alignment = await page.evaluate(() => {
      const target = document.querySelector('[data-testid="slot-mimi-0-0"]').getBoundingClientRect();
      const ring = document.querySelector('.db-spell-fx__ring--shield').getBoundingClientRect();
      return Math.hypot(target.x + target.width / 2 - ring.x - ring.width / 2,
        target.y + target.height / 2 - ring.y - ring.height / 2);
    });
    assert(alignment < 2, `Shield effect misses its target by ${alignment}px`);
    await page.screenshot({ path: `/tmp/dreambound-spell-${width}.png` });
    assert.equal(await page.evaluate(() => window.testState.players.mimi.lanes[0][0].shield), true);
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.shield === false);
    assert.equal(await page.evaluate(() => window.testState.players.mimi.lanes[0][0].power), 3);
    await setup({ player: 'mimi', card: 'snowflake', power: 2 });
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Śnieżynka/);
    await page.locator('.db-spell-fx__ring').waitFor();
    await page.waitForFunction(() => window.testState.players.emi.lanes[0].length === 0);
    await setup({ player: 'mimi', card: 'rabbit' });
    await page.locator('[data-testid="play-reveal"]').waitFor();
    assert.match(await page.locator('[data-testid="play-reveal"]').innerText(), /Królik/);
    await page.locator('[data-testid="creature-play-animation"]').waitFor();
    await page.waitForFunction(() => window.testState.players.mimi.lanes.some(lane => lane.length === 1));
    if (width === 768) {
      await setup({ card: 'cake' });
      await page.locator('[data-testid="card-0"]').click();
      await page.locator('[data-testid="slot-emi-0-0"]').click();
      for (let i = 0; i < 3; i++) await page.locator('[data-testid="slot-emi-0-1"]').click();
      await page.locator('.db-spell-fx__ring').first().waitFor();
      assert.equal(await page.locator('.db-spell-fx__ring').count(), 2);
      await page.waitForFunction(() => window.testState.players.emi.lanes[0][1].power === 4);
      assert.equal(await page.evaluate(() => window.testState.players.emi.lanes[0][0].power), 4);
    }
    if (width === 1440) {
      await setup({ card: 'snowflake' });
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
  const context = await browser.newContext({ viewport: { width: 768, height: 1024 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:5194/reward-preview.html');
  await page.evaluate(async () => {
    const { createDuel } = await import('/dreambound/engine.ts');
    const { mountBoard } = await import('/dreambound/board.ts');
    const state = createDuel(42);
    state.players.emi.hand = ['snowflake'];
    state.players.mimi.lanes[0] = [{ card: 'panda', power: 3, shield: true, moved: false }];
    document.body.innerHTML = '<div id="test-root"></div>';
    window.testState = state;
    mountBoard(document.querySelector('#test-root'), state, next => { window.testState = next; }, () => {});
  });
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-mimi-0-0"]').click();
  await page.locator('.db-spell-fx__still--shield').waitFor();
  assert.equal(await page.locator('[data-testid="play-reveal"]').count(), 0);
  await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.shield === false);
  console.log('Reduced-motion spell passed');
  await context.close();
} finally { await browser.close(); }
