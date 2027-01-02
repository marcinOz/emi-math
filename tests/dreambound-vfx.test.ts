import { test } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import {
  MAX_PARTICLES,
  MAX_VFX_DPR,
  computeCanvasMetrics,
  createCanvasStage,
} from "../src/dreambound/vfx/canvas-stage.ts";
import {
  createCoreRegistry,
  createVfxRegistry,
  formatSignedPower,
  registerEffect,
} from "../src/dreambound/vfx/effects-core.ts";
import { createVfxRunner } from "../src/dreambound/vfx/runner.ts";
import {
  rectCenter,
  toVfxRect,
  type ParticleKind,
  type VfxPoint,
  type VfxSfxName,
} from "../src/dreambound/vfx/types.ts";

interface FakeRafHarness {
  readonly requestFrame: (cb: FrameRequestCallback) => number;
  readonly cancelFrame: (id: number) => void;
  readonly now: () => number;
  readonly pendingCount: () => number;
  readonly totalScheduled: () => number;
  step(dtMs: number): boolean;
  stepUntilIdle(dtMs?: number, maxSteps?: number): number;
}

function createFakeRaf(): FakeRafHarness {
  let nextId = 1;
  let clock = 0;
  let total = 0;
  const callbacks = new Map<number, FrameRequestCallback>();

  const step = (dtMs: number): boolean => {
    if (callbacks.size === 0) return false;
    clock += dtMs;
    const batch = [...callbacks.entries()];
    callbacks.clear();
    for (const [, cb] of batch) {
      cb(clock);
    }
    return true;
  };

  return {
    requestFrame(cb) {
      const id = nextId++;
      total += 1;
      callbacks.set(id, cb);
      return id;
    },
    cancelFrame(id) {
      callbacks.delete(id);
    },
    now: () => clock,
    pendingCount: () => callbacks.size,
    totalScheduled: () => total,
    step,
    stepUntilIdle(dtMs = 16, maxSteps = 300) {
      let frames = 0;
      while (callbacks.size > 0 && frames < maxSteps) {
        step(dtMs);
        frames += 1;
      }
      return frames;
    },
  };
}

function createMockCanvasContext() {
  const calls: string[] = [];
  const noop = (name: string) => () => {
    calls.push(name);
  };
  const ctx = {
    globalAlpha: 1,
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    setTransform: noop("setTransform"),
    clearRect: noop("clearRect"),
    save: noop("save"),
    restore: noop("restore"),
    translate: noop("translate"),
    rotate: noop("rotate"),
    beginPath: noop("beginPath"),
    closePath: noop("closePath"),
    arc: noop("arc"),
    ellipse: noop("ellipse"),
    moveTo: noop("moveTo"),
    lineTo: noop("lineTo"),
    quadraticCurveTo: noop("quadraticCurveTo"),
    fill: noop("fill"),
    stroke: noop("stroke"),
  };
  return {
    calls,
    context: ctx as unknown as CanvasRenderingContext2D,
  };
}

test("computeCanvasMetrics caps DPR at 1.5 and sanitizes dimensions", () => {
  assert.equal(MAX_VFX_DPR, 1.5);
  assert.deepEqual(computeCanvasMetrics(1024, 768, 3), {
    cssWidth: 1024,
    cssHeight: 768,
    dpr: 1.5,
    pixelWidth: 1536,
    pixelHeight: 1152,
  });
  assert.deepEqual(computeCanvasMetrics(768, 1024, 1.25), {
    cssWidth: 768,
    cssHeight: 1024,
    dpr: 1.25,
    pixelWidth: 960,
    pixelHeight: 1280,
  });
  assert.deepEqual(computeCanvasMetrics(0, -10, Number.NaN), {
    cssWidth: 1,
    cssHeight: 1,
    dpr: 1,
    pixelWidth: 1,
    pixelHeight: 1,
  });
});

test("CanvasStage idles at 0 rAF and stops automatically when particles expire", () => {
  const raf = createFakeRaf();
  const mock = createMockCanvasContext();
  const stage = createCanvasStage(null, {
    context: mock.context,
    width: 1024,
    height: 768,
    dpr: 2,
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    random: () => 0.5,
    reducedMotion: false,
  });

  // Idle at creation: 0 rAF scheduled.
  assert.equal(stage.dpr, 1.5);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);
  assert.equal(raf.totalScheduled(), 0);

  const spawned = stage.burst({
    x: 200,
    y: 200,
    kind: "goldBubble",
    count: 10,
    lifeMinMs: 120,
    lifeMaxMs: 120,
  });
  assert.equal(spawned, 10);
  assert.equal(stage.activeParticleCount, 10);
  assert.equal(stage.isRunning, true);
  assert.equal(raf.pendingCount(), 1);

  const frames = raf.stepUntilIdle(20, 40);
  assert.ok(frames >= 6 && frames < 40, `expected natural expiry, got ${frames} frames`);
  assert.equal(stage.activeParticleCount, 0);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);
  assert.equal(mock.calls.at(-1), "clearRect");

  stage.dispose();
});

test("CanvasStage enforces 120-particle pool limit and renders all 7 particle kinds", () => {
  const raf = createFakeRaf();
  const mock = createMockCanvasContext();
  const stage = createCanvasStage(null, {
    context: mock.context,
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    random: () => 0.4,
    reducedMotion: false,
  });

  assert.equal(stage.maxParticles, MAX_PARTICLES);
  assert.equal(MAX_PARTICLES, 120);

  // Oversized single burst caps strictly at 120.
  const spawned = stage.burst({
    x: 300,
    y: 300,
    kind: "snow",
    count: 250,
    lifeMinMs: 300,
    lifeMaxMs: 300,
  });
  assert.equal(spawned, 120);
  assert.equal(stage.activeParticleCount, 120);

  // Advance a couple frames so existing particles age, then spawn all 7 kinds.
  raf.step(16);
  raf.step(32);
  const allKinds: readonly ParticleKind[] = [
    "snow",
    "iceShard",
    "goldBubble",
    "goldShard",
    "sparkle",
    "petal",
    "droplet",
  ];
  for (const kind of allKinds) {
    stage.burst({ x: 400, y: 250, kind, count: 4, lifeMinMs: 120, lifeMaxMs: 120 });
    assert.ok(stage.activeParticleCount <= 120, "pool must never exceed 120 particles");
  }
  assert.equal(stage.activeParticleCount, 120);

  // Rendering all 7 particle types succeeds and drains back to 0 rAF.
  raf.stepUntilIdle(25, 100);
  assert.equal(stage.activeParticleCount, 0);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);
  assert.ok(mock.calls.includes("arc"));
  assert.ok(mock.calls.includes("ellipse"));
  assert.ok(mock.calls.includes("quadraticCurveTo"));

  stage.dispose();
});

test("CanvasStage spawnProjectile flies with trail, supports shield impactOffset + bounceBack, and stops rAF", async () => {
  const raf = createFakeRaf();
  const mock = createMockCanvasContext();
  const stage = createCanvasStage(null, {
    context: mock.context,
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    random: () => 0.5,
    reducedMotion: false,
  });

  let impactPoint: VfxPoint | null = null;
  const handle = stage.spawnProjectile({
    from: { x: 100, y: 500 },
    to: { x: 500, y: 500 },
    style: "snowball",
    durationMs: 200,
    impactOffset: 40,
    bounceBack: true,
    onImpact(pt) {
      impactPoint = pt;
    },
  });

  assert.equal(stage.activeProjectileCount, 1);
  assert.equal(stage.isRunning, true);

  // First frame initializes timestamp (dt=0), subsequent frames advance flight.
  raf.step(16);
  raf.step(40);
  raf.step(40);
  assert.ok(stage.activeParticleCount > 0, "snowball must emit snow trail particles");
  assert.equal(impactPoint, null);

  // Step through impact and verify stop offset (500 - 40 = 460).
  let settled = false;
  void handle.finished.then(() => {
    settled = true;
  });
  for (let i = 0; i < 6; i++) raf.step(40);
  await handle.finished;
  assert.equal(settled, true);
  assert.ok(impactPoint !== null);
  assert.ok(Math.abs((impactPoint as VfxPoint).x - 460) < 0.01);
  assert.ok(Math.abs((impactPoint as VfxPoint).y - 500) < 0.01);

  // Rebound + remaining trail particles finish cleanly and return to 0 rAF.
  raf.stepUntilIdle(25, 100);
  assert.equal(stage.activeProjectileCount, 0);
  assert.equal(stage.activeParticleCount, 0);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);

  stage.dispose();
});

test("CanvasStage projectile cancel() resolves immediately and stops rAF", async () => {
  const raf = createFakeRaf();
  const stage = createCanvasStage(null, {
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    reducedMotion: false,
  });

  const handle = stage.spawnProjectile({
    from: { x: 0, y: 0 },
    to: { x: 300, y: 200 },
    style: "snowball",
    durationMs: 400,
  });
  assert.equal(stage.isRunning, true);
  handle.cancel();
  await handle.finished;
  assert.equal(stage.activeProjectileCount, 0);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);

  stage.dispose();
});

test("reducedMotion: true spawns 0 particles, schedules 0 rAF, and still triggers impact + SFX", async () => {
  const raf = createFakeRaf();
  const stage = createCanvasStage(null, {
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    reducedMotion: true,
  });

  assert.equal(stage.burst({ x: 100, y: 100, kind: "goldBubble", count: 20 }), 0);
  assert.equal(stage.activeParticleCount, 0);
  assert.equal(raf.totalScheduled(), 0);

  let impacted = false;
  const proj = stage.spawnProjectile({
    from: { x: 10, y: 10 },
    to: { x: 200, y: 200 },
    style: "snowball",
    onImpact() {
      impacted = true;
    },
  });
  await proj.finished;
  assert.equal(impacted, true);
  assert.equal(raf.totalScheduled(), 0);

  const playedSfx: VfxSfxName[] = [];
  const runner = createVfxRunner(null, {
    canvasStage: stage,
    reducedMotion: true,
    playSfx: (name) => playedSfx.push(name),
  });
  const target = toVfxRect({ left: 300, top: 200, width: 64, height: 72 });
  const playback = runner.play([
    {
      type: "projectile",
      style: "snowball",
      from: { x: 100, y: 600 },
      to: rectCenter(target),
      sfx: "snowball-throw",
    },
    { type: "shield-break", target },
    { type: "frost-hit", target, delta: -2 },
  ]);
  await playback.finished;

  assert.equal(raf.totalScheduled(), 0);
  assert.equal(stage.activeParticleCount, 0);
  assert.deepEqual(playedSfx, ["snowball-throw", "shield-pop", "frost-hit"]);

  runner.dispose();
});

test("VfxRunner executes sequential steps and parallel groups in exact order", async () => {
  const order: string[] = [];
  const registry = createVfxRegistry();

  registerEffect(registry, "projectile", async (cue, ctx) => {
    order.push(`start:projectile:${cue.style}`);
    await ctx.wait(15);
    order.push(`end:projectile:${cue.style}`);
  });
  registerEffect(registry, "shield-break", async (_cue, ctx) => {
    order.push("start:shield-break");
    await ctx.wait(25);
    order.push("end:shield-break");
  });
  registerEffect(registry, "power-pop", async (cue, ctx) => {
    order.push(`start:power-pop:${cue.text ?? ""}`);
    assert.ok(ctx.getRect("target-1"), "rects map must be reachable through VfxContext");
    await ctx.wait(10);
    order.push(`end:power-pop:${cue.text ?? ""}`);
  });
  registerEffect(registry, "frost-hit", async () => {
    order.push("frost-hit");
  });

  const runner = createVfxRunner(null, { registry, reducedMotion: false });
  const target = toVfxRect({ left: 100, top: 100, width: 60, height: 70 });
  const rects = new Map([["target-1", target]]);

  const playback = runner.play(
    [
      { type: "projectile", style: "snowball", from: { x: 0, y: 0 }, to: target },
      [
        { type: "shield-break", target },
        { type: "power-pop", target, targetKey: "target-1", text: "Ochrona!" },
      ],
      { type: "frost-hit", target },
    ],
    { rects },
  );

  assert.equal(runner.isBusy, true);
  await playback.finished;
  assert.equal(runner.isBusy, false);

  // Step 1 finishes before step 2 parallel cues start.
  assert.equal(order[0], "start:projectile:snowball");
  assert.equal(order[1], "end:projectile:snowball");
  // Both parallel cues start before either finishes.
  assert.deepEqual(order.slice(2, 4), ["start:shield-break", "start:power-pop:Ochrona!"]);
  // Shorter parallel cue finishes before longer one, and step 3 runs only after both finish.
  assert.equal(order[4], "end:power-pop:Ochrona!");
  assert.equal(order[5], "end:shield-break");
  assert.equal(order[6], "frost-hit");

  runner.dispose();
});

test("VfxRunner cancel() and dispose() immediately abort timers, animations, elements, and resolve cleanly", async () => {
  const raf = createFakeRaf();
  const stage = createCanvasStage(null, {
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    reducedMotion: false,
  });

  const registry = createVfxRegistry();
  let animationCancelled = false;
  let elementRemoved = false;
  let cleanupCalled = false;
  let secondStepRan = false;

  registerEffect(registry, "shield-gain", async (_cue, ctx) => {
    ctx.canvasStage.burst({ x: 100, y: 100, kind: "goldBubble", count: 8 });
    ctx.trackAnimation({
      cancel() {
        animationCancelled = true;
      },
    } as unknown as Animation);
    ctx.trackElement({
      remove() {
        elementRemoved = true;
      },
    } as unknown as Element);
    ctx.onCleanup(() => {
      cleanupCalled = true;
    });
    await ctx.wait(10_000);
  });

  registerEffect(registry, "vanish", async () => {
    secondStepRan = true;
  });

  const runner = createVfxRunner(null, {
    registry,
    canvasStage: stage,
    reducedMotion: false,
  });
  const target = toVfxRect({ left: 10, top: 20, width: 60, height: 60 });

  const playback = runner.play([
    { type: "shield-gain", target },
    { type: "vanish", target },
  ]);

  // Allow microtask to enter step 1.
  await Promise.resolve();
  assert.equal(runner.isBusy, true);
  assert.equal(stage.isRunning, true);

  playback.cancel();
  await playback.finished;

  assert.equal(animationCancelled, true);
  assert.equal(elementRemoved, true);
  assert.equal(cleanupCalled, true);
  assert.equal(secondStepRan, false);
  assert.equal(runner.isBusy, false);

  runner.cancelAll();
  assert.equal(stage.activeParticleCount, 0);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);

  runner.dispose();
  assert.equal(runner.disposed, true);
  assert.equal(stage.disposed, true);

  // Subsequent play() on disposed runner is a safe no-op.
  const afterDispose = runner.play([{ type: "vanish", target }]);
  await afterDispose.finished;
  assert.equal(secondStepRan, false);
});

test("createCoreRegistry exposes all core cue types and supports clean cloning/overrides for P2.1/P3.1", async () => {
  const core = createCoreRegistry();
  const expectedTypes = [
    "projectile",
    "frost-hit",
    "shield-gain",
    "shield-break",
    "power-pop",
    "aura-wave",
    "creature-move",
    "spark-orb",
    "evolve",
    "vanish",
    "score-crystal",
    "freeze-thaw",
  ] as const;

  for (const type of expectedTypes) {
    assert.equal(core.has(type), true, `missing core handler for ${type}`);
  }
  assert.equal(formatSignedPower(2), "+2");
  assert.equal(formatSignedPower(-2), "−2");
  assert.equal(formatSignedPower(0), "0");

  // Cloning and overriding must not mutate the base registry.
  const custom = core.clone();
  let customInvoked = false;
  registerEffect(custom, "shield-break", async () => {
    customInvoked = true;
  });

  const runner = createVfxRunner(null, { registry: custom, reducedMotion: true });
  await runner.play([
    {
      type: "shield-break",
      target: toVfxRect({ left: 0, top: 0, width: 64, height: 64 }),
    },
  ]).finished;
  assert.equal(customInvoked, true);
  assert.notEqual(core.get("shield-break"), custom.get("shield-break"));
  runner.dispose();
});

test("vfx.css defines core layers, golden shield bubble, frost states, reduced-motion, and avoids animated blur/shadow", () => {
  const css = readFileSync(new URL("../src/dreambound/vfx/vfx.css", import.meta.url), "utf8");
  for (const selector of [
    ".db-fx-canvas",
    ".db-fx-dom",
    ".db-fx-pop",
    ".db-shield-bubble",
    ".db-fx-frost-hit",
    ".db-fx-frozen",
    "prefers-reduced-motion: reduce",
  ]) {
    assert.ok(css.includes(selector), `vfx.css missing ${selector}`);
  }

  // Ensure @keyframes blocks never animate expensive box-shadow or filter properties.
  const keyframeBlocks = css.match(/@keyframes[\s\S]*?\}\s*\}/g) ?? [];
  assert.ok(keyframeBlocks.length > 0);
  for (const block of keyframeBlocks) {
    assert.equal(/box-shadow\s*:/.test(block), false, "keyframes must not animate box-shadow");
    assert.equal(/filter\s*:/.test(block), false, "keyframes must not animate filter");
  }
});

test("CanvasStage addLayer supports ambient layers, reduced-motion toggle, and stops rAF on removal", () => {
  const raf = createFakeRaf();
  const mock = createMockCanvasContext();
  const stage = createCanvasStage(null, {
    context: mock.context,
    requestFrame: raf.requestFrame,
    cancelFrame: raf.cancelFrame,
    now: raf.now,
    reducedMotion: false,
  });

  let draws = 0;
  const remove = stage.addLayer(() => {
    draws += 1;
    return true;
  });

  assert.equal(stage.isRunning, true);
  raf.step(16);
  raf.step(16);
  assert.equal(draws, 2);

  // Toggling reducedMotion pauses rAF immediately; turning it off resumes the layer.
  stage.setReducedMotion(true);
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);

  stage.setReducedMotion(false);
  assert.equal(stage.isRunning, true);
  raf.step(16);
  assert.equal(draws, 3);

  remove();
  assert.equal(stage.isRunning, false);
  assert.equal(raf.pendingCount(), 0);

  stage.dispose();
});

test("VfxRunner interrupt cancels prior playback and handler errors never cause unhandled rejections", async () => {
  const registry = createVfxRegistry();
  let firstAborted = false;
  const errors: unknown[] = [];

  registerEffect(registry, "shield-gain", async (_cue, ctx) => {
    ctx.onCleanup(() => {
      if (ctx.signal.aborted) firstAborted = true;
    });
    await ctx.wait(5000);
  });
  registerEffect(registry, "evolve", () => {
    throw new Error("boom");
  });

  const runner = createVfxRunner(null, {
    registry,
    reducedMotion: false,
    onError: (err) => errors.push(err),
  });
  const target = toVfxRect({ left: 0, top: 0, width: 64, height: 64 });

  const first = runner.play([{ type: "shield-gain", target }]);
  await Promise.resolve();

  const second = runner.play([{ type: "evolve", target }], { interrupt: true });
  await Promise.all([first.finished, second.finished]);

  assert.equal(firstAborted, true);
  assert.equal(errors.length, 1);
  assert.equal((errors[0] as Error).message, "boom");

  runner.dispose();
});

