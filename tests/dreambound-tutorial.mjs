// Run against a local Vite server: node tests/dreambound-tutorial.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox"],
});
const base = process.env.DREAMBOUND_URL || "http://127.0.0.1:5182/";
for (const viewport of [
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
]) {
  const page = await browser.newPage({
    viewport,
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  const lessonHistory = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const step = () => page.locator(".db-tutorial p").innerText();
  const waitForLesson = (text) =>
    page.waitForFunction(
      (needle) =>
        document.querySelector(".db-tutorial p")?.textContent?.includes(needle),
      text,
      { timeout: 15000 },
    );
  const advance = async () => {
    while (await page.locator("[data-tutorial-next]").count()) {
      lessonHistory.push(await step());
      if ((await step()).includes("dwa niebieskie"))
        await page.screenshot({ path: "/tmp/db-mana.png" });
      await page.locator("[data-tutorial-next]").tap();
    }
  };
  const card = (name) =>
    page.locator("[data-card]").filter({ hasText: name }).first();
  try {
    await page.goto(`${base.replace(/\/$/, "")}/#dreambound`);
    await page.locator('[data-dream="tutorial"]').tap();
    await page.screenshot({ path: "/tmp/db-training.png" });
    await advance();
    assert.match(await step(), /Pszczoł/i);
    await card("Pszczoła").tap();
    await advance();
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    await page.locator('[data-testid="undo"]').tap();
    assert.match(await step(), /Pszczoł/i);
    await card("Pszczoła").tap();
    await advance();
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    await advance();
    await card("Jabłko").tap();
    await page.locator('[data-testid="slot-emi-0-0"]').tap();
    assert.match(await step(), /trzy|3/i);
    await page.locator('[data-testid="end-turn"]').tap();
    await advance();
    for (let i = 0; i < 10; i++) {
      await page.waitForFunction(
        () =>
          document.querySelector("[data-tutorial-next]") ||
          document
            .querySelector(".db-tutorial p")
            ?.textContent?.includes("Królika"),
        null,
        { timeout: 15000 },
      );
      if (!(await page.locator("[data-tutorial-next]").count())) break;
      lessonHistory.push(await step());
      await page.locator("[data-tutorial-next]").tap();
    }
    await card("Królik").tap();
    await page.locator('[data-testid="slot-emi-0-1"]').tap();
    assert.match(await step(), /sześć|6/i);
    await page.locator('[data-testid="end-turn"]').tap();
    await waitForLesson("Teraz moja tura.");
    await advance();
    await page.waitForFunction(() => {
      const lesson = document.querySelector(".db-tutorial p")?.textContent || "";
      return lesson.includes("Trzecia runda!") || lesson.includes("Wybierz Smoka");
    }, null, { timeout: 15000 });
    if ((await step()).includes("Trzecia runda!")) await advance();
    await waitForLesson("Wybierz Smoka");
    await card("Smok").tap();
    await page.locator('[data-testid="slot-emi-1-0"]').tap();
    await page.locator('[data-testid="end-turn"]').tap();
    await waitForLesson("Teraz moja tura.");
    await advance();
    await page.locator("[data-score-next]").waitFor({ timeout: 15000 });
    await page.screenshot({ path: "/tmp/db-scoring.png" });
    for (let i = 0; i < 3; i++)
      await page.locator("[data-score-next]").tap({ timeout: 15000 });
    await page.getByTestId("score-recap-continue").tap();
    // Finish every remaining round, including any tiebreak, using touch input.
    const deadline = Date.now() + 180000;
    let checkedHelp = false;
    while (Date.now() < deadline) {
      if (
        await page
          .locator("[data-result-exit]")
          .isVisible()
          .catch(() => false)
      )
        break;
      const nextScore = page.locator("[data-score-next]:visible");
      const finishScore = page.locator('[data-testid="score-recap-continue"]:visible');
      const close = page.locator(
        "[data-testid=modal].open [data-close-modal]:visible",
      );
      const nextLesson = page.locator("[data-tutorial-next]:visible");
      const end = page.locator('[data-testid="end-turn"]:enabled');
      if (
        !checkedHelp &&
        (await end.count()) &&
        !(await close.count()) &&
        !(await nextScore.count()) &&
        !(await finishScore.count())
      ) {
        const snapshot = () =>
          page.locator('[data-testid^="slot-"]').allTextContents();
        const before = await snapshot();
        await page.locator('[data-testid="help-hint"]').tap();
        assert.deepEqual(
          await snapshot(),
          before,
          "help must not play an action",
        );
        const suggested = page.locator("[data-card].db-legal-hint");
        if (await suggested.count()) {
          assert.equal(
            await page.locator("[data-side].db-legal-hint").count(),
            1,
          );
          await suggested.tap();
          assert.equal(
            await page.locator('[data-card][aria-pressed="true"]').count(),
            1,
          );
          await page.locator(".db-player.bottom .db-avatar").tap();
          assert.equal(
            await page.locator('[data-card][aria-pressed="true"]').count(),
            0,
          );
          assert.deepEqual(
            await snapshot(),
            before,
            "deselect must not play an action",
          );
        }
        checkedHelp = true;
      }
      if (await nextScore.count()) await nextScore.tap();
      else if (await finishScore.count()) await finishScore.tap();
      else if (await close.count()) await close.tap();
      else if (await nextLesson.count()) {
        lessonHistory.push(await step());
        await nextLesson.tap();
      }
      else if (await end.count()) {
        try { await end.tap({ timeout: 1000 }); }
        catch (error) { if (!(await page.locator('.db-veil.open').count())) throw error; }
      }
      else await page.waitForTimeout(200);
    }
    assert.equal(
      await page.locator("[data-result-exit]").isVisible(),
      true,
      "duel should reach its result",
    );
    assert.equal(
      checkedHelp,
      true,
      "help should be available after guided rounds",
    );
    const roundTwoLesson = lessonHistory.findIndex((line) =>
      line.startsWith("Każda z nas ma jedną turę"),
    );
    const refillLesson = lessonHistory.findIndex((line) =>
      line.startsWith("Druga runda!"),
    );
    assert.ok(roundTwoLesson >= 0, "round two turn order should be explained");
    assert.ok(
      refillLesson > roundTwoLesson,
      "round two turn order should come before the refill lesson",
    );
    assert.deepEqual(errors, []);
    console.log(
      `All nine rounds and result passed at ${viewport.width}x${viewport.height}`,
    );
  } catch (error) {
    console.error(
      "DEBUG",
      await page.locator(".db-tutorial").allTextContents(),
      await page.locator("[data-testid=player]").allTextContents(),
      await page.locator("[data-testid=round]").allTextContents(),
    );
    throw error;
  } finally {
    await page.close();
  }
}
await browser.close();
