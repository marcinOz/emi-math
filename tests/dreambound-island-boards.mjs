import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import {
  createDuel,
  OPPONENT_IDS,
  CARDS,
  lanePower,
} from "../src/dreambound/engine.ts";
import { tmpdir } from "node:os";
import { join } from "node:path";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5182/#dreambound");
  await page.locator("[data-dream=duels]").waitFor();
  for (const [width, height] of [
    [1024, 768],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    for (const id of OPPONENT_IDS) {
      const state = createDuel(42, undefined, id, "easy");
      const cards = [
        "rudek",
        "swietlik",
        "cma",
        "lunetka",
        "piorko",
        "senek",
        "strazniczka",
      ];
      state.players.emi.hand = cards;
      for (const p of ["emi", "mimi"]) {
        state.players[p].lanes = [0, 1, 2].map((n) =>
          [id, "jezyk", cards[n]].map((card) => ({
            card,
            power: CARDS[card].power,
            shield: false,
            moved: false,
          })),
        );
      }
      if (state.sparks) state.sparks.emi[1] = true;
      await page.evaluate(async (state) => {
        window.stopReview?.();
        const { mountBoard } = await import("/dreambound/board.ts");
        window.stopReview = mountBoard(
          document.getElementById("dreambound"),
          state,
          () => {},
          () => {},
        );
        const img = new Image();
        img.src = "/dreambound/board-" + state.opponent + ".webp";
        await img.decode();
        await document.fonts.ready;
      }, state);
      const board = page.locator(".db-board");
      assert.ok(
        await board.evaluate(
          (el, id) =>
            getComputedStyle(el).backgroundImage.includes(
              "board-" + id + ".webp",
            ),
          id,
        ),
        id,
      );
      assert.equal(await board.locator(".db-socket.filled").count(), 18);
      assert.equal(await page.locator(".db-card[data-card]").count(), 7);
      assert.equal(
        await page.locator("[data-intent]").count(),
        state.intent ? 1 : 0,
      );
      for (const player of ["emi", "mimi"])
        for (let l = 0; l < 3; l++)
          assert.equal(
            await page
              .getByTestId("lane-" + player + "-" + l)
              .locator(".power")
              .getAttribute("aria-label"),
            "Moc na źródle: " + lanePower(state, player, l),
          );
      if (process.argv.includes("--review"))
        await page.screenshot({
          path: join(tmpdir(), "board-" + id + "-" + width + ".png"),
        });
    }
  }
  assert.deepEqual(errors, []);
  console.log("18 islands, full boards and hands, both orientations OK");
} finally {
  await browser.close();
}
