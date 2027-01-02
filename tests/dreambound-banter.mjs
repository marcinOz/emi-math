// Checks rival banter bubbles never cover lanes, buttons, or rival HUD.
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";
import { chromium } from "playwright";

const artifacts = "/opt/cursor/artifacts";
mkdirSync(artifacts, { recursive: true });

const server = await createServer({
  configFile: resolve("vite.config.mjs"),
  server: { host: "127.0.0.1", port: 5196, strictPort: true },
});
await server.listen();

const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });

function rectsOverlap(a, b, pad = 1) {
  return !(
    a.right + pad <= b.left ||
    a.left >= b.right + pad ||
    a.bottom + pad <= b.top ||
    a.top >= b.bottom + pad
  );
}

async function mountDuel(page, opponent = "mimi") {
  await page.evaluate(async (rival) => {
    const { createDuel } = await import("/dreambound/engine.ts");
    const { mountBoard } = await import("/dreambound/board.ts");
    window.testUnmount?.();
    const state = createDuel(42, undefined, rival);
    document.body.innerHTML = '<div id="test-root"></div>';
    window.testState = state;
    window.testUnmount = mountBoard(
      document.querySelector("#test-root"),
      state,
      (next) => {
        window.testState = next;
      },
      () => {},
    );
  }, opponent);
}

async function bubbleLayout(page) {
  return page.evaluate(() => {
    const bubble = document.querySelector('[data-testid="rival-banter"]');
    if (!bubble || bubble.hidden) return { visible: false };
    const box = bubble.getBoundingClientRect();
    const collect = (selector) =>
      [...document.querySelectorAll(selector)]
        .map((el) => {
          const style = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return {
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            id: el.getAttribute("data-testid") || el.className,
            hidden: style.display === "none" || style.visibility === "hidden" || r.width < 2 || r.height < 2,
          };
        })
        .filter((item) => !item.hidden);
    return {
      visible: true,
      text: bubble.textContent?.trim() ?? "",
      pointerEvents: getComputedStyle(bubble).pointerEvents,
      tail: bubble.getAttribute("data-tail"),
      box: { left: box.left, top: box.top, right: box.right, bottom: box.bottom, width: box.width, height: box.height },
      lanes: collect('[data-testid^="lane-"] .db-socket, [data-testid^="lane-"] .db-lane-emblem, [data-testid^="lane-"] .db-sourcehead .power'),
      buttons: collect("button"),
      hud: collect('.db-side-mana.mimi, .db-mimi-deck, .db-opponent-extra, [data-testid="mimi-energy"], .db-menu-orb, [data-testid="exit"], .db-player:not(.bottom) .db-hero-plaque, .db-player:not(.bottom) .db-name, .db-player:not(.bottom) .db-role, .db-player:not(.bottom) .db-score, .db-player:not(.bottom) .db-avatar'),
    };
  });
}

function assertClear(layout, label) {
  assert.equal(layout.visible, true, `${label}: bubble should be visible`);
  assert.ok(layout.text.split(/\s+/).length >= 2, `${label}: bubble text too short`);
  assert.equal(layout.pointerEvents, "none", `${label}: bubble must ignore pointer events`);
  assert.ok(layout.box.width > 24 && layout.box.height > 16, `${label}: bubble too small`);
  assert.ok(layout.tail, `${label}: bubble should point a tail toward the rival avatar`);
  for (const lane of layout.lanes) {
    assert.equal(
      rectsOverlap(layout.box, lane),
      false,
      `${label}: bubble overlaps lane chip/slot ${lane.id} ${JSON.stringify({ bubble: layout.box, lane })}`,
    );
  }
  for (const button of layout.buttons) {
    assert.equal(
      rectsOverlap(layout.box, button),
      false,
      `${label}: bubble overlaps button ${button.id} ${JSON.stringify({ bubble: layout.box, button })}`,
    );
  }
  for (const hud of layout.hud) {
    assert.equal(
      rectsOverlap(layout.box, hud),
      false,
      `${label}: bubble overlaps HUD ${hud.id} ${JSON.stringify({ bubble: layout.box, hud })}`,
    );
  }
}

async function assertMiddleRow(page, label) {
  const row = await page.evaluate(() => {
    const pick = (selector) => {
      const el = document.querySelector(selector);
      if (!el) return null;
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return null;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return null;
      return {
        id: selector,
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
        text: (el.textContent || "").trim(),
      };
    };
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      items: [
        pick(".db-intent"),
        pick('[data-testid="feedback"]'),
        pick(".db-hint-text"),
        pick('[data-testid="end-turn"]'),
      ].filter(Boolean),
    };
  });
  assert.ok(row.items.length >= 2, `${label}: middle row should show hint and end-turn`);
  for (const item of row.items) {
    assert.ok(item.left >= -0.5, `${label}: ${item.id} clipped on the left ${JSON.stringify(item)}`);
    assert.ok(item.top >= -0.5, `${label}: ${item.id} clipped on the top ${JSON.stringify(item)}`);
    assert.ok(item.right <= row.vw + 0.5, `${label}: ${item.id} clipped on the right ${JSON.stringify(item)}`);
    assert.ok(item.bottom <= row.vh + 0.5, `${label}: ${item.id} clipped on the bottom ${JSON.stringify(item)}`);
    if (item.id === ".db-hint-text" || item.id === ".db-intent") {
      assert.ok(
        item.scrollWidth <= item.clientWidth + 1,
        `${label}: ${item.id} text is clipped ${JSON.stringify(item)}`,
      );
    }
  }
  for (let i = 0; i < row.items.length; i += 1) {
    for (let j = i + 1; j < row.items.length; j += 1) {
      const a = row.items[i];
      const b = row.items[j];
      if (a.id === ".db-hint-text" && b.id === '[data-testid="feedback"]') continue;
      if (b.id === ".db-hint-text" && a.id === '[data-testid="feedback"]') continue;
      assert.equal(
        rectsOverlap(a, b),
        false,
        `${label}: middle-row ${a.id} overlaps ${b.id} ${JSON.stringify({ a, b })}`,
      );
    }
  }
}

try {
  for (const [width, height, shot] of [
    [1024, 768, "banter-1024x768.png"],
    [768, 1024, "banter-768x1024.png"],
    [1180, 820, "banter-1180x820.png"],
    [844, 390, "banter-844x390.png"],
    [390, 844, "banter-390x844.png"],
  ]) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width <= 1180,
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !/favicon\.ico/.test(msg.location().url || msg.text())) {
        errors.push(msg.text());
      }
    });
    await page.goto("http://127.0.0.1:5196/reward-preview.html");
    await mountDuel(page, width === 768 ? "yuki" : "salamandra");

    await page.locator('[data-testid="rival-banter"]').waitFor({ state: "visible" });
    const startLayout = await bubbleLayout(page);
    assertClear(startLayout, `${width}x${height} start`);
    if (width === 1024 || width === 1180 || width === 390 || width === 768) {
      const plaque = await page.locator(".db-player:not(.bottom) .db-hero-plaque").boundingBox();
      assert.ok(plaque, `${width}x${height}: rival plaque missing`);
      assert.ok(
        startLayout.box.top >= plaque.y + plaque.height - 1,
        `${width}x${height}: bubble should sit below the rival avatar pill`,
      );
      assert.equal(startLayout.tail, "top", `${width}x${height}: tail should point up at the rival`);
      const plaqueCenter = plaque.x + plaque.width / 2;
      const bubbleCenter = (startLayout.box.left + startLayout.box.right) / 2;
      assert.ok(
        Math.abs(bubbleCenter - plaqueCenter) <= 90,
        `${width}x${height}: bubble should stay under the rival pill, not drift onto a side lane`,
      );
    }
    if (width === 844) {
      const plaque = await page.locator(".db-player:not(.bottom) .db-hero-plaque").boundingBox();
      assert.ok(plaque, "844x390: rival plaque missing");
      assert.ok(
        startLayout.box.bottom <= plaque.y + plaque.height + 8,
        "844x390: bubble should stay by the rival pill, not drop onto Emi's lanes",
      );
    }
    if (width === 390 || width === 844) {
      await assertMiddleRow(page, `${width}x${height}`);
    }
    await page.screenshot({ path: `${artifacts}/${shot}` });

    await page.waitForTimeout(2800);
    const hidden = await page.locator('[data-testid="rival-banter"]').evaluate((el) => el.hidden);
    assert.equal(hidden, true, `${width}x${height}: bubble should auto-hide after ~2.6s`);

    assert.deepEqual(errors, []);
    console.log(`Banter layout passed ${width}x${height}: "${startLayout.text}"`);
    await context.close();
  }

  // Shield-pop banter uses the existing shield-break event path.
  {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !/favicon\.ico/.test(msg.location().url || msg.text())) {
        errors.push(msg.text());
      }
    });
    await page.goto("http://127.0.0.1:5196/reward-preview.html");
    await page.evaluate(async () => {
      const { createDuel } = await import("/dreambound/engine.ts");
      const { mountBoard } = await import("/dreambound/board.ts");
      window.testUnmount?.();
      const state = createDuel(42);
      state.currentPlayer = "emi";
      state.energy = 4;
      state.players.emi.hand = ["snowflake"];
      state.players.mimi.hand = [];
      state.players.emi.lanes = [[], [], []];
      state.players.mimi.lanes = [[{ card: "panda", power: 4, shield: true, moved: false }], [], []];
      document.body.innerHTML = '<div id="test-root"></div>';
      window.testState = state;
      window.testUnmount = mountBoard(
        document.querySelector("#test-root"),
        state,
        (next) => {
          window.testState = next;
        },
        () => {},
      );
    });
    await page.locator('[data-testid="rival-banter"]').waitFor({ state: "visible" });
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-mimi-0-0"]').click();
    await page.waitForFunction(() => window.testState.players.mimi.lanes[0][0]?.shield === false);
    await page.waitForFunction(() => {
      const bubble = document.querySelector('[data-testid="rival-banter"]');
      return Boolean(bubble && !bubble.hidden && /bańka|tarcza|pęk/i.test(bubble.textContent || ""));
    });
    const popLayout = await bubbleLayout(page);
    assertClear(popLayout, "1024x768 shieldPop");
    assert.deepEqual(errors, []);
    console.log(`Banter shieldPop passed: "${popLayout.text}"`);
    await context.close();
  }

  // Banter and ability VFX from P3.1 must run together without console errors.
  {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !/favicon\.ico/.test(msg.location().url || msg.text())) {
        errors.push(msg.text());
      }
    });
    await page.goto("http://127.0.0.1:5196/reward-preview.html");
    await page.evaluate(async () => {
      const { createDuel } = await import("/dreambound/engine.ts");
      const { mountBoard } = await import("/dreambound/board.ts");
      window.testUnmount?.();
      const state = createDuel(42, undefined, "salamandra");
      state.currentPlayer = "emi";
      state.energy = 6;
      state.players.emi.hand = ["fox"];
      state.players.mimi.hand = [];
      state.players.emi.lanes = [[{ card: "rabbit", power: 3, shield: false, moved: false, instanceId: 1 }], [], []];
      state.players.mimi.lanes = [[], [], []];
      document.body.innerHTML = '<div id="test-root"></div>';
      window.testState = state;
      window.testUnmount = mountBoard(
        document.querySelector("#test-root"),
        state,
        (next) => {
          window.testState = next;
        },
        () => {},
      );
    });
    await page.locator('[data-testid="rival-banter"]').waitFor({ state: "visible" });
    assertClear(await bubbleLayout(page), "1024x768 before ability VFX");
    await page.locator('[data-testid="card-0"]').click();
    await page.locator('[data-testid="slot-emi-0-1"]').click();
    await page.waitForFunction(() => window.testState.players.emi.lanes[0].some((c) => c.card === "fox"));
    await page.waitForFunction(() => window.testState.players.emi.lanes[0][0]?.power === 4);
    const ambientAlive = await page.evaluate(() => Boolean(document.querySelector(".db-fx-canvas")));
    assert.equal(ambientAlive, true, "shared VFX canvas must stay mounted with banter");
    assert.deepEqual(errors, []);
    console.log("Banter + ability VFX passed without console errors");
    await context.close();
  }

  // Reduced motion keeps the bubble readable and skips ambient canvas motion.
  {
    const context = await browser.newContext({
      viewport: { width: 1024, height: 768 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:5196/reward-preview.html");
    await mountDuel(page, "yuki");
    await page.locator('[data-testid="rival-banter"]').waitFor({ state: "visible" });
    const layout = await bubbleLayout(page);
    assertClear(layout, "reduced-motion start");
    const canvasDisplay = await page.evaluate(() => getComputedStyle(document.querySelector(".db-fx-canvas")).display);
    assert.equal(canvasDisplay, "none");
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
