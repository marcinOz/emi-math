// Run with: node tests/dreambound-score-recap.mjs
// Mount the real board with deterministic positions immediately before scoring.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { createServer } from "vite";

const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
try {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 768, height: 1024 }]) {
  for (const scenario of [
    { round: 3, scores: { emi: 2, mimi: 1 }, phase: "duel", motion: "no-preference" },
    { round: 6, scores: { emi: 2, mimi: 1 }, phase: "duel", motion: "reduce" },
    { round: 9, scores: { emi: 2, mimi: 1 }, phase: "finished", motion: "no-preference" },
    { round: 9, scores: { emi: 0, mimi: 0 }, phase: "tiebreak", motion: "reduce" },
  ]) {
    const page = await browser.newPage({ viewport, reducedMotion: scenario.motion });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      await page.goto(url);
      await page.evaluate(async ({ round, scores }) => {
        const { createDuel } = await import('/dreambound/engine.ts');
        const { mountBoard } = await import('/dreambound/board.ts');
        const state = createDuel(1);
        Object.assign(state, { round, scores, currentPlayer: 'emi', initiative: 'mimi', turnsThisRound: 1 });
        const creature = (power) => ({ card: 'bee', power, shield: false, moved: false });
        state.players.emi.lanes = [[creature(4)], [creature(1)], [creature(2)]];
        state.players.mimi.lanes = [[creature(1)], [creature(3)], [creature(2)]];
        document.body.innerHTML = '<div id="fixture"></div>';
        window.scoringState = state;
        mountBoard(document.querySelector('#fixture'), state, (next) => { window.scoringState = next; }, () => { window.exited = true; });
      }, scenario);
      await page.getByTestId('end-turn').click();
      const recap = page.getByTestId('score-recap');
      await recap.waitFor();
      const sources = recap.getByTestId('score-recap-source');
      assert.equal(await sources.count(), 3, 'all three sources appear');
      const lines = await sources.allTextContents();
      for (const [index, expected] of [[0, /Księżyc/i], [1, /Gwiazda/i], [2, /Słońce/i]]) assert.match(lines[index], expected);
      for (const [index, expected] of [[0, ['4', '1', 'Emi']], [1, ['1', '3', 'Mimi']], [2, ['2', '2', 'Remis']]]) {
        for (const value of expected) assert.ok(lines[index].includes(value), `source ${index} should show ${value}: ${lines[index]}`);
      }
      const points = scenario.round === 9 ? 2 : 1;
      assert.match(lines[0], new RegExp(`\\+\\s*${points}`));
      assert.match(lines[1], new RegExp(`\\+\\s*${points}`));
      assert.doesNotMatch(lines[2], /\+\s*[12]/);
      const equations = recap.locator('.db-recap-equation');
      for (const [index, name] of [[0, 'Emi'], [1, 'Mimi']]) {
        const previous = scenario.scores[name.toLowerCase()];
        assert.match(await equations.nth(index).getAttribute('aria-label'), new RegExp(`${name}: ${previous} plus ${points} równa się ${previous + points}`));
        assert.equal(await equations.nth(index).locator('.db-recap-crystal').count(), previous + points + previous + points);
      }
      assert.equal(await sources.nth(0).locator('.db-recap-award .db-recap-crystal').count(), points);
      assert.equal(await sources.nth(2).locator('.db-recap-award .db-recap-crystal').count(), 0);
      assert.equal(await page.evaluate(() => window.scoringState.phase), scenario.phase);
      assert.equal(await page.getByTestId('score-recap-continue').isVisible(), true);
      // A completed or tied duel must remain on the recap until the player continues.
      assert.equal(await page.locator('[data-result-exit]').count(), scenario.phase === 'finished' ? 1 : 0);
      if (scenario.phase === 'finished') {
        assert.match(await recap.innerText(), /wygrywa pojedynek/i);
        assert.equal(await page.getByTestId('score-recap-continue').innerText(), 'Wróć do menu');
      }
      await page.getByTestId('score-recap-continue').click();
      if (scenario.phase === 'finished') {
        assert.equal(await page.evaluate(() => window.exited), true);
        assert.equal(await page.locator('.db-modal').count(), 0);
      } else {
        await recap.waitFor({ state: 'hidden' });
        if (scenario.phase === 'tiebreak') assert.match(await page.getByTestId('modal').innerText(), /Dogrywka/i);
      }
      assert.deepEqual(errors, []);
      console.log(`Round ${scenario.round}, ${scenario.phase}, ${scenario.motion}: passed`);
    } finally { await page.close(); }
  }
  }
} finally {
  await browser.close();
  await server.close();
}
