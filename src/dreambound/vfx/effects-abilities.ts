import type { Action, Event, Player, State } from "../engine.ts";
import {
  animateSafe,
  bounceElement,
  registerEffect,
  spawnFloatingLabel,
  spawnRingOverlay,
} from "./effects-core.ts";
import {
  rectCenter,
  toVfxRect,
  type AuraWaveCue,
  type CreatureMoveCue,
  type EvolveCue,
  type SparkOrbCue,
  type VanishCue,
  type VfxContext,
  type VfxCue,
  type VfxRect,
  type VfxRegistry,
  type VfxStep,
} from "./types.ts";

const PLAYERS: readonly Player[] = ["emi", "mimi"];

export function markVfxCue(ctx: VfxContext, marker: string): void {
  if (!ctx.domLayer) return;
  ctx.domLayer.dataset["vfxCue"] = marker;
  ctx.onCleanup(() => {
    if (ctx.domLayer?.dataset["vfxCue"] === marker) {
      delete ctx.domLayer.dataset["vfxCue"];
    }
  });
}

function hideDuringFlight(ctx: VfxContext, key: string | undefined): void {
  if (!key) return;
  const el = ctx.getElement(key);
  if (!el) return;
  // Keep the source hidden until commit re-renders the destination slot.
  el.style.opacity = "0";
}

async function spawnMagicThread(
  from: VfxRect,
  to: VfxRect,
  ctx: VfxContext,
  durationMs: number,
): Promise<void> {
  if (ctx.signal.aborted || !ctx.domLayer || typeof document === "undefined") {
    await ctx.wait(ctx.reducedMotion ? 80 : Math.min(durationMs, 140));
    return;
  }
  const a = rectCenter(from);
  const b = rectCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.max(12, Math.hypot(dx, dy));
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const thread = document.createElement("div");
  thread.className = "db-fx-magic-thread";
  thread.dataset["testid"] = "vfx-magic-thread";
  thread.style.left = `${a.x}px`;
  thread.style.top = `${a.y}px`;
  thread.style.width = `${length}px`;
  thread.style.transform = `rotate(${angle}deg)`;
  ctx.domLayer.append(thread);
  ctx.trackElement(thread);
  try {
    if (ctx.reducedMotion) {
      thread.style.opacity = "0.9";
      await ctx.wait(160);
      return;
    }
    await animateSafe(
      thread,
      [
        { transform: `rotate(${angle}deg) scaleX(0.08)`, opacity: 0 },
        { transform: `rotate(${angle}deg) scaleX(1)`, opacity: 1, offset: 0.45 },
        { transform: `rotate(${angle}deg) scaleX(1)`, opacity: 0 },
      ],
      { duration: durationMs, easing: "ease-out" },
      ctx,
    );
  } finally {
    thread.remove();
  }
}

async function spawnHeartBurst(rect: VfxRect, ctx: VfxContext): Promise<void> {
  if (ctx.reducedMotion || !ctx.domLayer || typeof document === "undefined") return;
  const center = rectCenter(rect);
  const hearts: HTMLElement[] = [];
  for (let i = 0; i < 4; i++) {
    const heart = document.createElement("span");
    heart.className = "db-fx-heart";
    heart.textContent = i % 2 === 0 ? "♥" : "❀";
    heart.style.left = `${center.x + (i - 1.5) * 10}px`;
    heart.style.top = `${center.y}px`;
    ctx.domLayer.append(heart);
    ctx.trackElement(heart);
    hearts.push(heart);
  }
  try {
    await Promise.all(
      hearts.map((heart, i) =>
        animateSafe(
          heart,
          [
            { transform: "translate(-50%, -20%) scale(0.6)", opacity: 0 },
            { transform: `translate(-50%, -90%) scale(1.05)`, opacity: 1, offset: 0.35 },
            { transform: `translate(${(i - 1.5) * 8}px, -140%) scale(0.9)`, opacity: 0 },
          ],
          { duration: 420, delay: i * 40, easing: "ease-out" },
          ctx,
        ),
      ),
    );
  } finally {
    for (const heart of hearts) heart.remove();
  }
}

async function spawnMirrorGhost(
  rect: VfxRect,
  ctx: VfxContext,
  artStyle?: string,
): Promise<void> {
  if (!ctx.domLayer || typeof document === "undefined") return;
  const ghost = document.createElement("div");
  ghost.className = "db-fx-mirror-ghost";
  ghost.dataset["testid"] = "vfx-mirror-ghost";
  ghost.style.left = `${rect.left}px`;
  ghost.style.top = `${rect.top}px`;
  ghost.style.width = `${rect.width}px`;
  ghost.style.height = `${rect.height}px`;
  if (artStyle) {
    const art = document.createElement("span");
    art.className = "db-fx-move-ghost__art";
    art.style.cssText = artStyle;
    ghost.append(art);
  }
  ctx.domLayer.append(ghost);
  ctx.trackElement(ghost);
  try {
    if (ctx.reducedMotion) {
      ghost.style.opacity = "0.7";
      await ctx.wait(160);
      return;
    }
    await animateSafe(
      ghost,
      [
        { transform: "translate(0px, 0px) scale(1)", opacity: 0.2 },
        { transform: "translate(18px, -8px) scale(1.08)", opacity: 0.85, offset: 0.45 },
        { transform: "translate(0px, 0px) scale(0.92)", opacity: 0 },
      ],
      { duration: 380, easing: "ease-in-out" },
      ctx,
    );
  } finally {
    ghost.remove();
  }
}

async function spawnSparkOrb(
  rect: VfxRect,
  ctx: VfxContext,
  durationMs: number,
): Promise<void> {
  if (!ctx.domLayer || typeof document === "undefined") {
    await ctx.wait(ctx.reducedMotion ? 80 : Math.min(durationMs, 140));
    return;
  }
  const center = rectCenter(rect);
  const orb = document.createElement("div");
  orb.className = "db-fx-spark-orb db-fx-spark-orb--live";
  orb.dataset["testid"] = "vfx-spark-orb";
  orb.style.left = `${center.x}px`;
  orb.style.top = `${rect.top + 8}px`;
  ctx.domLayer.append(orb);
  ctx.trackElement(orb);
  try {
    if (ctx.reducedMotion) {
      orb.style.opacity = "1";
      await ctx.wait(180);
      return;
    }
    await animateSafe(
      orb,
      [
        { transform: "translate(-50%, -50%) scale(0.3)", opacity: 0 },
        { transform: "translate(-50%, -90%) scale(1.15)", opacity: 1, offset: 0.4 },
        { transform: "translate(-50%, -70%) scale(1)", opacity: 1, offset: 0.75 },
        { transform: "translate(-50%, -110%) scale(0.85)", opacity: 0 },
      ],
      { duration: durationMs, easing: "ease-out" },
      ctx,
    );
  } finally {
    orb.remove();
  }
}

export async function handleAbilityAuraWave(cue: AuraWaveCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  markVfxCue(ctx, `aura-wave:${cue.tone}`);
  const center = rectCenter(cue.origin);

  if (!ctx.reducedMotion) {
    const particleKind = cue.tone === "frost" ? "snow" : cue.tone === "rose" ? "petal" : "sparkle";
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: particleKind,
      count: cue.tone === "gold" ? 12 : 10,
      spreadRadius: 16,
      speedMin: 55,
      speedMax: cue.tone === "gold" ? 170 : 150,
    });
  }

  if (cue.tone === "magic" && cue.targets?.[0]) {
    await spawnMagicThread(cue.targets[0], cue.origin, ctx, cue.durationMs ?? 340);
  } else if (cue.tone === "magic") {
    await spawnMirrorGhost(cue.origin, ctx);
  }

  if (cue.tone === "rose") {
    await spawnHeartBurst(cue.origin, ctx);
  }

  if (cue.direction === "sweep" && cue.laneRect && ctx.domLayer && typeof document !== "undefined") {
    const sweep = document.createElement("div");
    sweep.className = `db-fx-sweep db-fx-sweep--${cue.tone}`;
    sweep.style.left = `${cue.laneRect.left}px`;
    sweep.style.top = `${cue.laneRect.top}px`;
    sweep.style.width = `${Math.max(40, cue.laneRect.width * 0.45)}px`;
    sweep.style.height = `${Math.max(36, cue.laneRect.height)}px`;
    ctx.domLayer.append(sweep);
    ctx.trackElement(sweep);
    try {
      const duration = cue.durationMs ?? 380;
      if (ctx.reducedMotion) {
        sweep.style.opacity = "0.7";
        await ctx.wait(160);
      } else {
        await animateSafe(
          sweep,
          [
            { transform: "translateX(-25%)", opacity: 0 },
            { transform: `translateX(${cue.laneRect.width * 0.25}px)`, opacity: 0.95, offset: 0.35 },
            { transform: `translateX(${cue.laneRect.width * 0.95}px)`, opacity: 0 },
          ],
          { duration, easing: "ease-out" },
          ctx,
        );
      }
    } finally {
      sweep.remove();
    }
    return;
  }

  const ringClass =
    cue.tone === "gold" ? "db-fx-wave db-fx-wave--gold db-fx-wave--boost" : `db-fx-wave db-fx-wave--${cue.tone}`;
  const ringMs = cue.durationMs ?? (cue.tone === "gold" ? 520 : 380);
  if (cue.tone === "gold" && ctx.domLayer && typeof document !== "undefined") {
    const rings = [cue.origin, ...(cue.targets ?? [])];
    await Promise.all(
      rings.map(async (rect) => {
        const center = rectCenter(rect);
        const size = Math.max(72, Math.max(rect.width, rect.height) * 1.85);
        const ring = document.createElement("span");
        ring.className = ringClass;
        ring.dataset["testid"] = "vfx-boost-ring";
        ring.style.left = `${center.x}px`;
        ring.style.top = `${center.y}px`;
        ring.style.width = `${size}px`;
        ring.style.height = `${size}px`;
        ctx.domLayer!.append(ring);
        ctx.trackElement(ring);
        try {
          if (ctx.reducedMotion) {
            ring.style.transform = "translate(-50%, -50%) scale(1)";
            ring.style.opacity = "0.9";
            await ctx.wait(180);
            return;
          }
          await animateSafe(
            ring,
            [
              { transform: "translate(-50%, -50%) scale(0.28)", opacity: 0 },
              { transform: "translate(-50%, -50%) scale(0.92)", opacity: 1, offset: 0.28 },
              { transform: "translate(-50%, -50%) scale(1.7)", opacity: 0 },
            ],
            { duration: ringMs, easing: "ease-out" },
            ctx,
          );
        } finally {
          ring.remove();
        }
      }),
    );
    return;
  }
  await spawnRingOverlay(cue.origin, ringClass, ctx, ringMs);
}

export async function handleAbilityCreatureMove(
  cue: CreatureMoveCue,
  ctx: VfxContext,
): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "jump");
  markVfxCue(ctx, "creature-move");
  hideDuringFlight(ctx, cue.targetKey);

  const start = rectCenter(cue.from);
  const end = rectCenter(cue.to);
  const dx = start.x - end.x;
  const dy = start.y - end.y;
  const arc = cue.arcHeight ?? Math.min(92, Math.max(42, Math.hypot(dx, dy) * 0.38));

  if (ctx.reducedMotion) {
    await spawnFloatingLabel(cue.to, "Skok!", "buff", ctx, { durationMs: 220 });
    return;
  }

  ctx.canvasStage.burst({
    x: start.x,
    y: start.y,
    kind: cue.trailKind ?? "petal",
    count: 8,
    speedMin: 28,
    speedMax: 95,
  });

  if (!ctx.domLayer || typeof document === "undefined") {
    await ctx.wait(Math.min(cue.durationMs ?? 460, 120));
    return;
  }

  const shadow = document.createElement("div");
  shadow.className = "db-fx-move-shadow";
  shadow.style.left = `${cue.to.left + cue.to.width * 0.5}px`;
  shadow.style.top = `${cue.to.bottom - 4}px`;
  shadow.style.width = `${Math.max(28, cue.to.width * 0.72)}px`;
  ctx.domLayer.append(shadow);
  ctx.trackElement(shadow);

  const ghost = document.createElement("div");
  ghost.className = "db-fx-move-ghost";
  ghost.dataset["testid"] = "vfx-creature-move";
  ghost.style.left = `${cue.to.left}px`;
  ghost.style.top = `${cue.to.top}px`;
  ghost.style.width = `${cue.to.width}px`;
  ghost.style.height = `${cue.to.height}px`;
  if (cue.artStyle) {
    const art = document.createElement("span");
    art.className = "db-fx-move-ghost__art";
    art.style.cssText = cue.artStyle;
    ghost.append(art);
  }
  if (cue.power !== undefined) {
    const badge = document.createElement("span");
    badge.className = "db-fx-move-ghost__power";
    badge.textContent = String(cue.power);
    ghost.append(badge);
  }
  ctx.domLayer.append(ghost);
  ctx.trackElement(ghost);

  const duration = cue.durationMs ?? 460;
  try {
    await Promise.all([
      animateSafe(
        ghost,
        [
          { transform: `translate(${dx}px, ${dy}px) scale(1.04)` },
          {
            transform: `translate(${dx * 0.48}px, ${dy * 0.48 - arc}px) scale(1.18)`,
            offset: 0.5,
          },
          { transform: "translate(0px, 0px) scale(1)" },
        ],
        { duration, easing: "cubic-bezier(.22, .75, .28, 1)" },
        ctx,
      ),
      animateSafe(
        shadow,
        [
          { transform: `translate(${dx}px, 0px) translate(-50%, -50%) scale(1)`, opacity: 0.35 },
          {
            transform: `translate(${dx * 0.48}px, 0px) translate(-50%, -50%) scale(0.72)`,
            opacity: 0.18,
            offset: 0.5,
          },
          { transform: "translate(-50%, -50%) scale(1)", opacity: 0.32 },
        ],
        { duration, easing: "cubic-bezier(.22, .75, .28, 1)" },
        ctx,
      ),
    ]);
    if (!ctx.signal.aborted) {
      ctx.canvasStage.burst({
        x: end.x,
        y: end.y,
        kind: cue.trailKind ?? "sparkle",
        count: 8,
        speedMin: 30,
        speedMax: 105,
      });
    }
  } finally {
    ghost.remove();
    shadow.remove();
  }
}

export async function handleAbilitySparkOrb(cue: SparkOrbCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "spark");
  markVfxCue(ctx, `spark-orb:${cue.mode}`);
  const from = rectCenter(cue.from);

  if (cue.to && (cue.mode === "consume" || cue.mode === "transfer")) {
    const to = rectCenter(cue.to);
    if (!ctx.reducedMotion) {
      const handle = ctx.canvasStage.spawnProjectile({
        from,
        to,
        style: "spark",
        durationMs: cue.durationMs ?? 520,
        trailKind: "sparkle",
        color: "#fff6b0",
        glowColor: "#ffd65a",
        onImpact(pt) {
          ctx.canvasStage.burst({
            x: pt.x,
            y: pt.y,
            kind: "sparkle",
            count: 12,
            speedMin: 45,
            speedMax: 140,
          });
        },
      });
      ctx.onCleanup(() => handle.cancel());
      await handle.finished;
    } else {
      await spawnFloatingLabel(cue.to, "Iskra!", "spark", ctx, { durationMs: 220 });
    }
    return;
  }

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: from.x,
      y: from.y,
      kind: "sparkle",
      count: 12,
      spreadRadius: 14,
      speedMin: 35,
      speedMax: 120,
    });
  }
  await Promise.all([
    spawnSparkOrb(cue.from, ctx, cue.durationMs ?? 360),
    spawnRingOverlay(cue.from, "db-fx-wave db-fx-wave--gold", ctx, cue.durationMs ?? 300),
  ]);
}

export async function handleAbilityEvolve(cue: EvolveCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "evolve");
  markVfxCue(ctx, "evolve");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "sparkle",
      count: 20,
      spreadRadius: 20,
      speedMin: 60,
      speedMax: 190,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldShard",
      count: 10,
      spreadRadius: 16,
      speedMin: 70,
      speedMax: 175,
    });
  }

  if (ctx.domLayer && typeof document !== "undefined") {
    const swirl = document.createElement("div");
    swirl.className = "db-fx-evolve-swirl";
    swirl.dataset["testid"] = "vfx-evolve";
    swirl.style.left = `${center.x}px`;
    swirl.style.top = `${center.y}px`;
    swirl.style.width = `${Math.max(78, rect.width + 36)}px`;
    swirl.style.height = `${Math.max(78, rect.height + 36)}px`;
    ctx.domLayer.append(swirl);
    ctx.trackElement(swirl);
    const duration = cue.durationMs ?? 560;
    try {
      if (ctx.reducedMotion) {
        swirl.style.opacity = "0.9";
        await ctx.wait(200);
      } else {
        await animateSafe(
          swirl,
          [
            { transform: "translate(-50%, -50%) scale(0.4) rotate(0deg)", opacity: 0 },
            { transform: "translate(-50%, -50%) scale(1.18) rotate(140deg)", opacity: 1, offset: 0.55 },
            { transform: "translate(-50%, -50%) scale(1.32) rotate(220deg)", opacity: 0 },
          ],
          { duration, easing: "ease-out" },
          ctx,
        );
      }
    } finally {
      swirl.remove();
    }
  }

  const tasks: Promise<void>[] = [
    spawnRingOverlay(rect, "db-fx-wave db-fx-wave--gold", ctx, cue.durationMs ?? 420),
  ];
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl) {
    tasks.push(bounceElement(targetEl, ctx, { peakScale: 1.25, durationMs: 380 }));
  }
  tasks.push(
    spawnFloatingLabel(rect, cue.label ?? (cue.stage === 2 ? "Złoty Smok!" : "Ewolucja!"), "buff", ctx),
  );
  await Promise.all(tasks);
}

export async function handleAbilityVanish(cue: VanishCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "vanish");
  markVfxCue(ctx, "vanish");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);
  const frosty = cue.cause === "frost" || cue.cause === "weaken";
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: frosty ? "snow" : "sparkle",
      count: 16,
      spreadRadius: Math.min(rect.width * 0.42, 26),
      speedMin: 35,
      speedMax: 135,
      gravity: -48,
      lifeMinMs: 320,
      lifeMaxMs: 620,
    });
    if (frosty) {
      ctx.canvasStage.burst({
        x: center.x,
        y: center.y,
        kind: "iceShard",
        count: 8,
        spreadRadius: Math.min(rect.width * 0.34, 20),
        speedMin: 55,
        speedMax: 160,
        gravity: 90,
      });
    }
  }

  const duration = Math.min(cue.durationMs ?? 280, 320);
  const tasks: Promise<void>[] = [];
  if (targetEl && !ctx.reducedMotion) {
    const prevOpacity = targetEl.style.opacity;
    ctx.onCleanup(() => {
      targetEl.style.opacity = prevOpacity;
    });
    tasks.push(
      animateSafe(
        targetEl,
        [
          { transform: "scale(1)", opacity: 1 },
          { transform: "scale(1.08) translateY(-6px)", opacity: 0.5, offset: 0.4 },
          { transform: "scale(0.55) translateY(-18px)", opacity: 0 },
        ],
        { duration, easing: "ease-in" },
        ctx,
      ),
    );
  }

  if (frosty && ctx.domLayer && typeof document !== "undefined" && !ctx.reducedMotion) {
    const shatter = document.createElement("div");
    shatter.className = "db-fx-frost-shatter";
    shatter.style.left = `${center.x}px`;
    shatter.style.top = `${center.y}px`;
    shatter.style.width = `${Math.max(46, rect.width + 6)}px`;
    shatter.style.height = `${Math.max(46, rect.height + 6)}px`;
    ctx.domLayer.append(shatter);
    ctx.trackElement(shatter);
    tasks.push(
      (async () => {
        try {
          await animateSafe(
            shatter,
            [
              { transform: "translate(-50%, -50%) scale(0.95)", opacity: 0.9 },
              { transform: "translate(-50%, -50%) scale(1.22)", opacity: 0 },
            ],
            { duration, easing: "ease-out" },
            ctx,
          );
        } finally {
          shatter.remove();
        }
      })(),
    );
  }

  if (tasks.length === 0) {
    await ctx.wait(ctx.reducedMotion ? 70 : duration);
    return;
  }
  await Promise.all(tasks);
}

export function registerAbilityEffects(registry: VfxRegistry): VfxRegistry {
  registerEffect(registry, "aura-wave", handleAbilityAuraWave);
  registerEffect(registry, "creature-move", handleAbilityCreatureMove);
  registerEffect(registry, "spark-orb", handleAbilitySparkOrb);
  registerEffect(registry, "evolve", handleAbilityEvolve);
  registerEffect(registry, "vanish", handleAbilityVanish);
  return registry;
}

function creatureRect(
  rects: ReadonlyMap<string, VfxRect>,
  id: number | undefined,
): VfxRect | undefined {
  return id !== undefined ? rects.get(`creature:${id}`) : undefined;
}

function creatureKey(id: number | undefined): string | undefined {
  return id !== undefined ? `creature:${id}` : undefined;
}

function slotRect(
  rects: ReadonlyMap<string, VfxRect>,
  player: Player,
  lane: number,
  index: number,
): VfxRect | undefined {
  return rects.get(`slot:${player}:${lane}:${index}`);
}

function artStyleFromElement(elements: ReadonlyMap<string, HTMLElement> | undefined, key: string): string | undefined {
  const art = elements?.get(key)?.querySelector<HTMLElement>(".db-socketart");
  return art?.getAttribute("style") ?? undefined;
}

export interface BuildBoardActionVfxInput {
  readonly action: Action;
  readonly events: readonly Event[];
  readonly state: State;
  readonly rects: ReadonlyMap<string, VfxRect>;
  readonly elements?: ReadonlyMap<string, HTMLElement>;
}

/** Pre-commit VFX for jumps and retreats, while the creature still occupies its source slot. */
export function buildBoardActionVfxSteps(input: BuildBoardActionVfxInput): readonly VfxStep[] {
  const { action, events, state, rects, elements } = input;
  if (action.type === "retreat") {
    const creature = state.players[action.player].lanes[action.lane]?.[action.index];
    const id = creature?.instanceId ?? events.find((e) => e.type === "retreat")?.creatureId;
    const key = creatureKey(id);
    const rect = (key ? rects.get(key) : undefined) ?? slotRect(rects, action.player, action.lane, action.index);
    if (!rect) return [];
    return [
      {
        type: "vanish",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        cause: "retreat",
        durationMs: 280,
        sfx: "vanish",
      },
    ];
  }

  if (action.type !== "move") return [];

  const move = events.find((e) => e.type === "move");
  const fromLane = move?.fromLane ?? action.fromLane;
  const fromIndex = move?.fromIndex ?? action.index;
  const toLane = move?.toLane ?? action.toLane;
  const toIndex =
    move?.toIndex ?? state.players[action.player].lanes[action.toLane]?.length ?? 0;
  const fromKey = creatureKey(move?.creatureId);
  const from =
    (fromKey ? rects.get(fromKey) : undefined) ??
    slotRect(rects, action.player, fromLane, fromIndex);
  const to = slotRect(rects, action.player, toLane, toIndex);
  if (!from || !to) return [];

  const creature = state.players[action.player].lanes[fromLane]?.[fromIndex];
  const artStyle = fromKey ? artStyleFromElement(elements, fromKey) : undefined;
  const steps: VfxStep[] = [
    {
      type: "creature-move",
      from,
      to,
      ...(fromKey ? { targetKey: fromKey } : {}),
      ...(artStyle ? { artStyle } : {}),
      ...(creature ? { power: creature.power } : {}),
      durationMs: 460,
      trailKind: "petal",
      sfx: "jump",
    },
  ];

  const follow: VfxCue[] = [];
  for (const ev of events) {
    if (ev.type === "spark-create" && ev.player && ev.lane !== undefined) {
      const laneRect = rects.get(`lane:${ev.player}:${ev.lane}`);
      if (laneRect) {
        follow.push({
          type: "spark-orb",
          mode: ev.lane === toLane ? "transfer" : "create",
          from: laneRect,
          ...(ev.lane === toLane ? { to: to } : {}),
          sfx: "spark",
        });
      }
    } else if (ev.type === "spark-consume" && ev.player && ev.lane !== undefined) {
      const laneRect = rects.get(`lane:${ev.player}:${ev.lane}`);
      if (laneRect) {
        follow.push({
          type: "spark-orb",
          mode: "transfer",
          from: laneRect,
          to,
          sfx: "spark",
        });
      }
    } else if (ev.type === "power-change" && ev.delta && ev.delta > 0) {
      const rect = creatureRect(rects, ev.creatureId);
      const key = creatureKey(ev.creatureId);
      if (!rect) continue;
      follow.push({
        type: "power-pop",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        delta: ev.delta,
        tone: "buff",
        bounce: true,
        sfx: "buff",
      });
    }
  }
  if (follow.length > 0) steps.push(follow);
  return steps;
}

export function enrichPostCommitAbilitySteps(
  events: readonly Event[],
  rects: ReadonlyMap<string, VfxRect>,
  existing: readonly VfxStep[],
): VfxStep[] {
  const play = events.find((e) => e.type === "play" && e.creatureId !== undefined);
  const boosts = events.filter((e) => e.type === "power-change" && e.cause === "boost" && (e.delta ?? 0) > 0);
  const grows = events.filter((e) => e.type === "power-change" && e.cause === "grow");
  const extra: VfxCue[] = [];

  if (play?.creatureId !== undefined && boosts.length > 0) {
    const origin = rects.get(`creature:${play.creatureId}`);
    const targets = boosts
      .map((ev) => creatureRect(rects, ev.creatureId))
      .filter((rect): rect is VfxRect => rect !== undefined);
    if (origin) {
      extra.push({
        type: "aura-wave",
        origin,
        ...(targets.length > 0 ? { targets } : {}),
        tone: "gold",
        durationMs: 520,
        sfx: "buff",
      });
    }
  }

  for (const ev of grows) {
    const rect = creatureRect(rects, ev.creatureId);
    const key = creatureKey(ev.creatureId);
    if (!rect) continue;
    extra.push({
      type: "aura-wave",
      origin: rect,
      tone: "gold",
      durationMs: 300,
    });
    extra.push({
      type: "power-pop",
      target: rect,
      ...(key ? { targetKey: key } : {}),
      ...(ev.delta !== undefined ? { delta: ev.delta } : {}),
      tone: "buff",
      bounce: true,
      sfx: "buff",
    });
  }

  if (extra.length === 0) return [...existing];
  return [extra, ...existing];
}

export function snapshotEmptySlots(state: State, root: ParentNode, rects: Map<string, VfxRect>, elements: Map<string, HTMLElement>): void {
  for (const p of PLAYERS) {
    state.players[p].lanes.forEach((_lane, l) => {
      for (let index = 0; index < 3; index++) {
        const slotEl = root.querySelector<HTMLElement>(`[data-testid="slot-${p}-${l}-${index}"]`);
        if (!slotEl) continue;
        const box = slotEl.getBoundingClientRect();
        if (box.width <= 0 || box.height <= 0) continue;
        const key = `slot:${p}:${l}:${index}`;
        rects.set(key, toVfxRect(box));
        if (!elements.has(key)) elements.set(key, slotEl);
      }
    });
  }
}
