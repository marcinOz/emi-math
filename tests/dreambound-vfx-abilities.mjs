// Run with a Vite dev server on port 5194.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });

async function setup(page, patch) {
  await page.evaluate(async (patch) => {
    const { createDuel } = await import("/dreambound/engine.ts");
    const { mountBoard } = await import("/dreambound/board.ts");
    window.testUnmount?.();
    const opponent = patch.opponent ?? "mimi";
    const state = createDuel(42, undefined, opponent);
    state.currentPlayer = "emi";
    state.energy = patch.energy ?? 6;
    state.round = patch.round ?? 1;
    state.turnsThisRound = patch.turnsThisRound ?? 0;
    state.players.emi.hand = patch.hand ?? [];
    state.players.mimi.hand = [];
    state.players.emi.lanes = patch.emiLanes ?? [[], [], []];
    state.players.mimi.lanes = patch.mimiLanes ?? [[], [], []];
    if (patch.sparks) state.sparks = patch.sparks;
    else if (state.sparks) state.sparks = { emi: [false, false, false], mimi: [false, false, false] };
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
  }, patch);
}

async function startVfxRecorder(page, targets = {}) {
  await page.evaluate((targets) => {
    window.__vfxObs?.disconnect();
    const rec = { cues: [], seen: {}, alignments: {} };
    window.__vfxRec = rec;
    const centerOf = (rect) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const record = () => {
      const dom = document.querySelector(".db-fx-dom");
      if (dom?.dataset.vfxCue && !rec.cues.includes(dom.dataset.vfxCue)) {
        rec.cues.push(dom.dataset.vfxCue);
      }
      for (const sel of [
        "[data-testid='vfx-creature-move']",
        "[data-testid='vfx-spark-orb']",
        "[data-testid='vfx-evolve']",
        "[data-testid='vfx-score-crystal']",
        "[data-testid='vfx-magic-thread']",
        ".db-fx-wave--gold",
        ".db-fx-wave--boost",
        ".db-fx-wave--rose",
        ".db-fx-wave--magic",
        ".db-fx-pop--buff",
        ".db-spark",
      ]) {
        const el = document.querySelector(sel);
        if (el && !rec.seen[sel]) rec.seen[sel] = true;
      }

      const ghost = document.querySelector("[data-testid='vfx-creature-move']");
      if (ghost && targets.jumpTo && rec.alignments.jumpTo === undefined) {
        const dest = document.querySelector(targets.jumpTo)?.getBoundingClientRect();
        if (dest) {
          rec.alignments.jumpTo = dist(
            { x: parseFloat(ghost.style.left), y: parseFloat(ghost.style.top) },
            { x: dest.left, y: dest.top },
          );
          rec.alignments.jumpSize = Math.hypot(
            ghost.getBoundingClientRect().width - dest.width,
            ghost.getBoundingClientRect().height - dest.height,
          );
        }
      }

      const ring = document.querySelector(".db-fx-wave--gold, .db-fx-wave--boost");
      if (ring && targets.boostOrigin && rec.alignments.boostOrigin === undefined) {
        const origin = document.querySelector(targets.boostOrigin)?.getBoundingClientRect();
        if (origin) rec.alignments.boostOrigin = dist(centerOf(ring.getBoundingClientRect()), centerOf(origin));
      }

      const spark = document.querySelector("[data-testid='vfx-spark-orb']");
      if (spark && targets.sparkLane && rec.alignments.sparkLane === undefined) {
        const lane = document.querySelector(targets.sparkLane)?.getBoundingClientRect();
        if (lane) {
          const sparkBox = spark.getBoundingClientRect();
          rec.alignments.sparkLane = Math.abs(centerOf(sparkBox).x - centerOf(lane).x);
          rec.alignments.sparkInsideLane =
            sparkBox.top >= lane.top - 24 && sparkBox.bottom <= lane.bottom + 24;
        }
      }

      const swirl = document.querySelector("[data-testid='vfx-evolve']");
      if (swirl && targets.evolveTarget && rec.alignments.evolveTarget === undefined) {
        const slot = document.querySelector(targets.evolveTarget)?.getBoundingClientRect();
        if (slot) rec.alignments.evolveTarget = dist(centerOf(swirl.getBoundingClientRect()), centerOf(slot));
      }

      const crystal = document.querySelector("[data-testid='vfx-score-crystal']");
      if (crystal && targets.scoreFrom && rec.alignments.scoreFrom === undefined) {
        const lane = document.querySelector(targets.scoreFrom)?.getBoundingClientRect();
        if (lane) rec.alignments.scoreFrom = dist(centerOf(crystal.getBoundingClientRect()), centerOf(lane));
      }
    };
    record();
    const obs = new MutationObserver(record);
    obs.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-vfx-cue"],
    });
    window.__vfxObs = obs;
  }, targets);
}

async function readVfxRecorder(page) {
  return page.evaluate(() => {
    window.__vfxObs?.disconnect();
    window.__vfxObs = null;
    return window.__vfxRec;
  });
}

const context = await browser.newContext({
  viewport: { width: 1024, height: 768 },
  hasTouch: true,
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (msg) => {
  if (msg.type() === "error" && !/favicon\.ico/.test(msg.location().url ?? "")) {
    errors.push(msg.text());
  }
});

try {
  await page.goto("http://127.0.0.1:5194/reward-preview.html");

  // 1. Frog jump uses a FLIP arc instead of teleporting.
  await setup(page, {
    energy: 4,
    emiLanes: [[{ card: "frog", power: 2, shield: false, moved: false, instanceId: 1 }], [], []],
  });
  const layersOk = await page.evaluate(() => {
    const boardApp = document.querySelector(".db-board-app");
    const main = boardApp?.querySelector(":scope > .db-app");
    const canvas = boardApp?.querySelector(":scope > .db-fx-canvas");
    const dom = boardApp?.querySelector(":scope > .db-fx-dom");
    return Boolean(main && canvas && dom);
  });
  assert.equal(layersOk, true, "VFX canvas and DOM layers must stay siblings of the centered .db-app stage");
  await startVfxRecorder(page, { jumpTo: '[data-testid="slot-emi-1-0"]' });
  await page.locator('[data-testid="slot-emi-0-0"]').click();
  await page.locator("[data-modal-move]").click();
  await page.locator('[data-to-lane="1"]').click();
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector("[data-testid='vfx-creature-move']") ||
        document.querySelector(".db-fx-dom")?.dataset.vfxCue === "creature-move" ||
        window.testState.players.emi.lanes[1].some((c) => c.card === "frog"),
    ),
  );
  await page.waitForFunction(() => window.testState.players.emi.lanes[1].some((c) => c.card === "frog"));
  const jumpRec = await readVfxRecorder(page);
  assert(
    jumpRec.cues.includes("creature-move") || jumpRec.seen["[data-testid='vfx-creature-move']"],
    `Frog jump must play FLIP move VFX: ${JSON.stringify(jumpRec)}`,
  );
  assert(
    jumpRec.alignments.jumpTo < 3,
    `Jump ghost must land on the destination slot in the centered stage: ${JSON.stringify(jumpRec.alignments)}`,
  );
  assert.equal(await page.evaluate(() => window.testState.players.emi.lanes[0].length), 0);

  // 2. Fox entry sends a golden boost ring to neighbours.
  await setup(page, {
    energy: 5,
    hand: ["fox"],
    emiLanes: [[{ card: "rabbit", power: 3, shield: false, moved: false, instanceId: 1 }], [], []],
  });
  await startVfxRecorder(page, { boostOrigin: '[data-testid="slot-emi-0-1"]' });
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-emi-0-1"]').click();
  await page.waitForFunction(() => window.testState.players.emi.lanes[0][0]?.power === 4);
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector(".db-fx-wave--gold, .db-fx-wave--boost, .db-fx-pop--buff") ||
        document.querySelector(".db-fx-dom")?.dataset.vfxCue === "aura-wave:gold",
    ),
  );
  const boostRec = await readVfxRecorder(page);
  assert(
    boostRec.seen[".db-fx-wave--gold"] || boostRec.seen[".db-fx-wave--boost"] || boostRec.cues.includes("aura-wave:gold"),
    `Fox boost must show a golden ring: ${JSON.stringify(boostRec)}`,
  );
  assert(
    boostRec.seen[".db-fx-pop--buff"] || boostRec.seen[".db-fx-wave--gold"] || boostRec.seen[".db-fx-wave--boost"],
    "Boosted neighbour must show a +1 power pop or golden ring",
  );
  assert(
    boostRec.alignments.boostOrigin < 24,
    `Golden boost ring must sit on the fox slot: ${JSON.stringify(boostRec.alignments)}`,
  );

  // 3. Cake still lands sweet stars / buffs.
  await setup(page, {
    energy: 4,
    hand: ["cake"],
    emiLanes: [
      [
        { card: "rabbit", power: 3, shield: false, moved: false, instanceId: 1 },
        { card: "bee", power: 1, shield: false, moved: false, instanceId: 2 },
      ],
      [],
      [],
    ],
  });
  await startVfxRecorder(page);
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-emi-0-0"]').click();
  for (let i = 0; i < 3; i++) await page.locator('[data-testid="slot-emi-0-1"]').click();
  await page.waitForFunction(() => window.testState.players.emi.lanes[0][1].power === 4);
  const cakeRec = await readVfxRecorder(page);
  assert(cakeRec.seen[".db-fx-wave--rose"] || cakeRec.seen[".db-fx-pop--buff"], `Cake must show buff VFX: ${JSON.stringify(cakeRec)}`);

  // 4. Firefly spark is a living orb and moth consumes it with a transfer.
  await setup(page, {
    opponent: "rudek",
    energy: 4,
    hand: ["swietlik", "cma"],
    sparks: { emi: [false, false, false], mimi: [false, false, false] },
  });
  await startVfxRecorder(page, { sparkLane: '[data-testid="lane-emi-0"]' });
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-emi-0-0"]').click();
  await page.waitForFunction(() => window.testState.sparks?.emi?.[0] === true);
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector("[data-testid='vfx-spark-orb'], .db-spark") ||
        document.querySelector(".db-fx-dom")?.dataset.vfxCue?.startsWith("spark-orb"),
    ),
  );
  const sparkCreateRec = await readVfxRecorder(page);
  assert(
    sparkCreateRec.cues.includes("spark-orb:create") || sparkCreateRec.seen["[data-testid='vfx-spark-orb']"] || sparkCreateRec.seen[".db-spark"],
    `Firefly must create a living spark: ${JSON.stringify(sparkCreateRec)}`,
  );
  if (sparkCreateRec.alignments.sparkLane !== undefined) {
    assert(
      sparkCreateRec.alignments.sparkLane < 24 && sparkCreateRec.alignments.sparkInsideLane,
      `Spark orb must appear on the firefly lane: ${JSON.stringify(sparkCreateRec.alignments)}`,
    );
  }
  await startVfxRecorder(page);
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-emi-0-1"]').click();
  await page.waitForFunction(() => window.testState.players.emi.lanes[0].some((c) => c.card === "cma" && c.power === 2));
  const sparkConsumeRec = await readVfxRecorder(page);
  assert(
    sparkConsumeRec.cues.includes("spark-orb:consume") || sparkConsumeRec.seen[".db-fx-pop--buff"],
    `Moth must consume the spark with a transfer: ${JSON.stringify(sparkConsumeRec)}`,
  );

  // 5. Dragon evolves at 5 power with a golden swirl.
  await setup(page, {
    energy: 3,
    hand: ["apple"],
    emiLanes: [[{ card: "dragon", power: 4, shield: false, moved: false, instanceId: 1 }], [], []],
  });
  await startVfxRecorder(page, { evolveTarget: '[data-testid="slot-emi-0-0"]' });
  await page.locator('[data-testid="card-0"]').click();
  await page.locator('[data-testid="slot-emi-0-0"]').click();
  await page.waitForFunction(() => window.testState.players.emi.lanes[0][0]?.power === 6);
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector("[data-testid='vfx-evolve']") ||
        document.querySelector(".db-fx-dom")?.dataset.vfxCue === "evolve",
    ),
  );
  const evolveRec = await readVfxRecorder(page);
  assert(
    evolveRec.cues.includes("evolve") || evolveRec.seen["[data-testid='vfx-evolve']"],
    `Dragon must play evolve VFX at 5 power: ${JSON.stringify(evolveRec)}`,
  );
  assert(
    evolveRec.alignments.evolveTarget < 8,
    `Evolve swirl must sit on the dragon slot: ${JSON.stringify(evolveRec.alignments)}`,
  );

  // 6. Scoring sends crystals from won lanes to the score counter before the recap.
  await setup(page, {
    energy: 2,
    round: 3,
    turnsThisRound: 1,
    emiLanes: [[{ card: "chicken", power: 3, shield: false, moved: false, instanceId: 1 }], [], []],
    mimiLanes: [[{ card: "bee", power: 1, shield: false, moved: false, instanceId: 2 }], [], []],
  });
  await startVfxRecorder(page, { scoreFrom: '[data-testid="lane-emi-0"]' });
  await page.locator('[data-testid="end-turn"]').click();
  await page.waitForFunction(() => window.testState.scores.emi >= 1);
  await page.waitForFunction(() =>
    Boolean(
      document.querySelector("[data-testid='vfx-score-crystal']") ||
        document.querySelector(".db-fx-dom")?.dataset.vfxCue === "score-crystal",
    ),
  );
  const scoreRec = await readVfxRecorder(page);
  assert(
    scoreRec.cues.includes("score-crystal") || scoreRec.seen["[data-testid='vfx-score-crystal']"],
    `Scoring must fly crystals to the score: ${JSON.stringify(scoreRec)}`,
  );
  assert(
    scoreRec.alignments.scoreFrom < 36,
    `Scoring crystal must launch from the winning lane: ${JSON.stringify(scoreRec.alignments)}`,
  );
  await page.locator('[data-testid="score-recap"]').waitFor();

  assert.deepEqual(errors, [], `Console/page errors: ${errors.join(" | ")}`);
  console.log("Ability VFX passed 1024x768");
} finally {
  await context.close();
  await browser.close();
}
