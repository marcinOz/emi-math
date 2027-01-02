import type {
  AuraWaveCue,
  CreatureMoveCue,
  EvolveCue,
  FreezeThawCue,
  FrostHitCue,
  PowerPopCue,
  ProjectileCue,
  ScoreCrystalCue,
  ShieldBreakCue,
  ShieldGainCue,
  SparkOrbCue,
  VanishCue,
  VfxContext,
  VfxCue,
  VfxCueType,
  VfxEffectHandler,
  VfxRect,
  VfxRegistry,
} from "./types.ts";
import { rectCenter, resolvePoint } from "./types.ts";
import { registerAbilityEffects } from "./effects-abilities.ts";
import { registerScoringEffects } from "./effects-scoring.ts";

const SVG_NS = "http://www.w3.org/2000/svg";

export function formatSignedPower(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `−${Math.abs(delta)}`;
  return "0";
}

export function createVfxRegistry(): VfxRegistry {
  const handlers = new Map<VfxCueType, VfxEffectHandler<VfxCue>>();

  return {
    register<K extends VfxCueType>(
      type: K,
      handler: VfxEffectHandler<Extract<VfxCue, { readonly type: K }>>,
    ) {
      handlers.set(type, handler as VfxEffectHandler<VfxCue>);
    },
    get<K extends VfxCueType>(
      type: K,
    ): VfxEffectHandler<Extract<VfxCue, { readonly type: K }>> | undefined {
      return handlers.get(type) as
        | VfxEffectHandler<Extract<VfxCue, { readonly type: K }>>
        | undefined;
    },
    has(type: VfxCueType) {
      return handlers.has(type);
    },
    types() {
      return [...handlers.keys()];
    },
    clone() {
      const next = createVfxRegistry();
      for (const [type, handler] of handlers.entries()) {
        next.register(type, handler as VfxEffectHandler<Extract<VfxCue, { readonly type: typeof type }>>);
      }
      return next;
    },
  };
}

export function registerEffect<K extends VfxCueType>(
  registry: VfxRegistry,
  type: K,
  handler: VfxEffectHandler<Extract<VfxCue, { readonly type: K }>>,
): void {
  registry.register(type, handler);
}

/**
 * Safely run a WAAPI animation on `transform` / `opacity`, tracking it in `ctx`
 * so cancellation immediately cancels it and resolves without throwing.
 */
export function animateSafe(
  element: Element | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
  ctx: VfxContext,
): Promise<void> {
  if (ctx.signal.aborted || !element) return Promise.resolve();
  const animatable = element as Partial<Animatable>;
  if (typeof animatable.animate !== "function") {
    const duration = typeof options.duration === "number" ? options.duration : 0;
    const delay = options.delay ?? 0;
    return duration + delay > 0 ? ctx.wait(duration + delay) : Promise.resolve();
  }
  const animation = animatable.animate(keyframes, { fill: "both", ...options });
  ctx.trackAnimation(animation);
  return new Promise<void>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    const onAbort = () => {
      animation.cancel();
      finish();
    };
    if (ctx.signal.aborted) {
      onAbort();
      return;
    }
    ctx.signal.addEventListener("abort", onAbort, { once: true });
    animation.finished.then(
      () => {
        ctx.signal.removeEventListener("abort", onAbort);
        finish();
      },
      () => {
        ctx.signal.removeEventListener("abort", onAbort);
        finish();
      },
    );
  });
}

export interface ShakeOptions {
  readonly amplitudePx?: number;
  readonly durationMs?: number;
}

/** Quick "brrr!" horizontal shake on `transform` only. No-op under reduced motion. */
export function shakeElement(
  element: Element | null,
  ctx: VfxContext,
  options: ShakeOptions = {},
): Promise<void> {
  if (ctx.reducedMotion || ctx.signal.aborted || !element) return Promise.resolve();
  const amp = options.amplitudePx ?? 4;
  const duration = options.durationMs ?? 240;
  return animateSafe(
    element,
    [
      { transform: "translateX(0px)" },
      { transform: `translateX(${-amp}px)`, offset: 0.2 },
      { transform: `translateX(${amp}px)`, offset: 0.45 },
      { transform: `translateX(${-amp * 0.7}px)`, offset: 0.7 },
      { transform: `translateX(${amp * 0.45}px)`, offset: 0.88 },
      { transform: "translateX(0px)" },
    ],
    { duration, easing: "ease-out" },
    ctx,
  );
}

export interface BounceOptions {
  readonly peakScale?: number;
  readonly durationMs?: number;
}

/** Joyful scale bounce on `transform` only. No-op under reduced motion. */
export function bounceElement(
  element: Element | null,
  ctx: VfxContext,
  options: BounceOptions = {},
): Promise<void> {
  if (ctx.reducedMotion || ctx.signal.aborted || !element) return Promise.resolve();
  const peak = options.peakScale ?? 1.09;
  const duration = options.durationMs ?? 260;
  return animateSafe(
    element,
    [
      { transform: "scale(1)" },
      { transform: `scale(${peak})`, offset: 0.42 },
      { transform: "scale(0.97)", offset: 0.76 },
      { transform: "scale(1)" },
    ],
    { duration, easing: "cubic-bezier(.22, 1, .36, 1)" },
    ctx,
  );
}

export interface FloatingLabelOptions {
  readonly durationMs?: number;
  readonly offsetY?: number;
}

/** Spawn a crisp floating number or status badge using `transform` + `opacity` only. */
export async function spawnFloatingLabel(
  rect: VfxRect,
  text: string,
  tone: "buff" | "frost" | "shield" | "spark" | "neutral",
  ctx: VfxContext,
  options: FloatingLabelOptions = {},
): Promise<void> {
  if (ctx.signal.aborted || !text) return;
  if (!ctx.domLayer || typeof document === "undefined") {
    await ctx.wait(ctx.reducedMotion ? 80 : Math.min(options.durationMs ?? 480, 120));
    return;
  }

  const center = rectCenter(rect);
  const el = document.createElement("span");
  el.className = `db-fx-pop db-fx-pop--${tone}`;
  el.textContent = text;
  el.style.left = `${center.x}px`;
  el.style.top = `${center.y + (options.offsetY ?? -Math.min(18, rect.height * 0.25))}px`;
  ctx.domLayer.append(el);
  ctx.trackElement(el);

  try {
    if (ctx.reducedMotion) {
      el.style.transform = "translate(-50%, -90%)";
      el.style.opacity = "1";
      await ctx.wait(Math.min(options.durationMs ?? 320, 360));
      return;
    }
    const duration = options.durationMs ?? 520;
    await animateSafe(
      el,
      [
        { transform: "translate(-50%, -25%) scale(0.75)", opacity: 0 },
        { transform: "translate(-50%, -75%) scale(1.08)", opacity: 1, offset: 0.22 },
        { transform: "translate(-50%, -105%) scale(1)", opacity: 1, offset: 0.72 },
        { transform: "translate(-50%, -155%) scale(0.92)", opacity: 0 },
      ],
      { duration, easing: "cubic-bezier(.2, .85, .3, 1)" },
      ctx,
    );
  } finally {
    el.remove();
  }
}

export async function spawnRingOverlay(
  rect: VfxRect,
  className: string,
  ctx: VfxContext,
  durationMs = 380,
): Promise<void> {
  if (ctx.signal.aborted || !ctx.domLayer || typeof document === "undefined") return;
  const center = rectCenter(rect);
  const size = Math.max(48, Math.max(rect.width, rect.height) * 1.25);
  const el = document.createElement("span");
  el.className = className;
  el.style.left = `${center.x}px`;
  el.style.top = `${center.y}px`;
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  ctx.domLayer.append(el);
  ctx.trackElement(el);

  try {
    if (ctx.reducedMotion) {
      el.style.transform = "translate(-50%, -50%) scale(1)";
      el.style.opacity = "0.85";
      await ctx.wait(Math.min(durationMs, 200));
      return;
    }
    await animateSafe(
      el,
      [
        { transform: "translate(-50%, -50%) scale(0.32)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(0.95)", opacity: 0.95, offset: 0.3 },
        { transform: "translate(-50%, -50%) scale(1.55)", opacity: 0 },
      ],
      { duration: durationMs, easing: "ease-out" },
      ctx,
    );
  } finally {
    el.remove();
  }
}

/** Creates an inline SVG golden fracture grid for the shield-pop moment (P2.1). */
export function createShieldCrackOverlay(rect: VfxRect): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const center = rectCenter(rect);
  const width = Math.max(48, rect.width + 12);
  const height = Math.max(48, rect.height + 12);

  const wrapper = document.createElement("div");
  wrapper.className = "db-fx-shield-crack";
  wrapper.style.left = `${center.x}px`;
  wrapper.style.top = `${center.y}px`;
  wrapper.style.width = `${width}px`;
  wrapper.style.height = `${height}px`;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");

  const ring = document.createElementNS(SVG_NS, "ellipse");
  ring.setAttribute("cx", "50");
  ring.setAttribute("cy", "50");
  ring.setAttribute("rx", "47");
  ring.setAttribute("ry", "45");
  ring.setAttribute("fill", "rgba(255, 240, 175, 0.28)");
  ring.setAttribute("stroke", "#fff5be");
  ring.setAttribute("stroke-width", "3.5");
  svg.append(ring);

  const paths = [
    "M50 50 L28 16 M28 16 L16 26",
    "M50 50 L78 20 M66 32 L85 38",
    "M50 50 L84 68 M70 60 L74 82",
    "M50 50 L22 76 M34 66 L14 60",
    "M50 50 L50 12",
  ];
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#fffbe0");
    path.setAttribute("stroke-width", "2.8");
    path.setAttribute("stroke-linecap", "round");
    svg.append(path);
  }

  wrapper.append(svg);
  return wrapper;
}

/** Creates an inline SVG icicle crown + frost rim overlay for frost-hit impacts (P2.1). */
export function createFrostHitOverlay(rect: VfxRect): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const center = rectCenter(rect);
  const el = document.createElement("div");
  el.className = "db-fx-frost-hit";
  el.style.left = `${center.x}px`;
  el.style.top = `${center.y}px`;
  el.style.width = `${Math.max(40, rect.width + 6)}px`;
  el.style.height = `${Math.max(40, rect.height + 6)}px`;

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "db-fx-icicles");
  svg.setAttribute("viewBox", "0 0 100 36");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");

  const icicles = document.createElementNS(SVG_NS, "path");
  icicles.setAttribute(
    "d",
    "M0 0 H100 V9 L92 26 L84 10 L74 30 L64 9 L53 34 L43 10 L32 28 L22 10 L11 24 L0 8 Z",
  );
  icicles.setAttribute("fill", "rgba(218, 250, 255, 0.88)");
  icicles.setAttribute("stroke", "#8de6ff");
  icicles.setAttribute("stroke-width", "1.4");
  svg.append(icicles);

  el.append(svg);
  return el;
}

async function handleProjectile(cue: ProjectileCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const from = resolvePoint(cue.from);
  const to = resolvePoint(cue.to);
  const handle = ctx.canvasStage.spawnProjectile({
    from,
    to,
    style: cue.style,
    ...(cue.durationMs !== undefined ? { durationMs: cue.durationMs } : {}),
    ...(cue.arcHeight !== undefined ? { arcHeight: cue.arcHeight } : {}),
    ...(cue.radius !== undefined ? { radius: cue.radius } : {}),
    ...(cue.peakScale !== undefined ? { peakScale: cue.peakScale } : {}),
    ...(cue.trailKind !== undefined ? { trailKind: cue.trailKind } : {}),
    ...(cue.trailIntervalMs !== undefined ? { trailIntervalMs: cue.trailIntervalMs } : {}),
    ...(cue.impactOffset !== undefined ? { impactOffset: cue.impactOffset } : {}),
    ...(cue.bounceBack !== undefined ? { bounceBack: cue.bounceBack } : {}),
    ...(cue.color !== undefined ? { color: cue.color } : {}),
    ...(cue.glowColor !== undefined ? { glowColor: cue.glowColor } : {}),
  });
  ctx.onCleanup(() => handle.cancel());
  await handle.finished;
}

async function handleFrostHit(cue: FrostHitCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "frost-hit");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);
  const heavy = cue.intensity !== "normal";

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "iceShard",
      count: heavy ? 12 : 7,
      spreadRadius: Math.min(rect.width * 0.25, 16),
      speedMin: 70,
      speedMax: heavy ? 190 : 140,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "snow",
      count: heavy ? 10 : 6,
      spreadRadius: Math.min(rect.width * 0.3, 20),
      speedMin: 35,
      speedMax: 120,
    });
  }

  const tasks: Promise<void>[] = [];
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl) {
    tasks.push(shakeElement(targetEl, ctx, { amplitudePx: heavy ? 4.5 : 3, durationMs: 240 }));
  }

  const overlay = ctx.domLayer ? createFrostHitOverlay(rect) : null;
  if (overlay && ctx.domLayer) {
    ctx.domLayer.append(overlay);
    ctx.trackElement(overlay);
    const duration = cue.durationMs ?? (cue.freeze ? 520 : 380);
    tasks.push(
      (async () => {
        try {
          if (ctx.reducedMotion) {
            overlay.style.opacity = "0.9";
            await ctx.wait(Math.min(duration, 260));
          } else {
            await animateSafe(
              overlay,
              [
                { transform: "translate(-50%, -50%) scale(0.84)", opacity: 0 },
                { transform: "translate(-50%, -50%) scale(1.04)", opacity: 1, offset: 0.2 },
                { transform: "translate(-50%, -50%) scale(1)", opacity: 0.92, offset: 0.72 },
                { transform: "translate(-50%, -50%) scale(1.02)", opacity: 0 },
              ],
              { duration, easing: "ease-out" },
              ctx,
            );
          }
        } finally {
          overlay.remove();
        }
      })(),
    );
  }

  const label = cue.label ?? (cue.delta !== undefined ? formatSignedPower(cue.delta) : undefined);
  if (label) {
    tasks.push(spawnFloatingLabel(rect, label, "frost", ctx));
  }

  if (tasks.length === 0) {
    await ctx.wait(ctx.reducedMotion ? 80 : 180);
  } else {
    await Promise.all(tasks);
  }
}

async function handleShieldGain(cue: ShieldGainCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "shield-gain");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldBubble",
      count: 6,
      spreadRadius: Math.min(rect.width * 0.35, 22),
      speedMin: 25,
      speedMax: 75,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "sparkle",
      count: 8,
      spreadRadius: Math.min(rect.width * 0.35, 24),
      speedMin: 35,
      speedMax: 95,
    });
  }

  const tasks: Promise<void>[] = [];
  if (ctx.domLayer && typeof document !== "undefined") {
    const bubble = document.createElement("div");
    bubble.className = "db-fx-shield-inflate";
    bubble.style.left = `${center.x}px`;
    bubble.style.top = `${center.y}px`;
    bubble.style.width = `${Math.max(44, rect.width + 10)}px`;
    bubble.style.height = `${Math.max(44, rect.height + 10)}px`;
    ctx.domLayer.append(bubble);
    ctx.trackElement(bubble);
    const duration = cue.durationMs ?? 320;
    tasks.push(
      (async () => {
        try {
          if (ctx.reducedMotion) {
            bubble.style.opacity = "0.9";
            await ctx.wait(Math.min(duration, 220));
          } else {
            await animateSafe(
              bubble,
              [
                { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 },
                { transform: "translate(-50%, -50%) scale(1.14)", opacity: 1, offset: 0.65 },
                { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
              ],
              { duration, easing: "cubic-bezier(.22, 1, .36, 1)" },
              ctx,
            );
          }
        } finally {
          bubble.remove();
        }
      })(),
    );
  }

  if (cue.label) {
    tasks.push(spawnFloatingLabel(rect, cue.label, "shield", ctx));
  }

  if (tasks.length === 0) {
    await ctx.wait(ctx.reducedMotion ? 80 : 180);
  } else {
    await Promise.all(tasks);
  }
}

async function handleShieldBreak(cue: ShieldBreakCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "shield-pop");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  const crack = ctx.domLayer ? createShieldCrackOverlay(rect) : null;
  if (crack && ctx.domLayer) {
    ctx.domLayer.append(crack);
    ctx.trackElement(crack);
    try {
      if (ctx.reducedMotion) {
        crack.style.opacity = "0.9";
        await ctx.wait(140);
      } else {
        await animateSafe(
          crack,
          [
            { transform: "translate(-50%, -50%) scale(0.96)", opacity: 0.95 },
            { transform: "translate(-50%, -50%) scale(1.08)", opacity: 1, offset: 0.72 },
            { transform: "translate(-50%, -50%) scale(1.22)", opacity: 0 },
          ],
          { duration: 150, easing: "ease-out" },
          ctx,
        );
      }
    } finally {
      crack.remove();
    }
  }

  if (ctx.signal.aborted) return;

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldBubble",
      count: 11,
      spreadRadius: Math.min(rect.width * 0.4, 24),
      speedMin: 60,
      speedMax: 175,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldShard",
      count: 11,
      spreadRadius: Math.min(rect.width * 0.35, 20),
      speedMin: 85,
      speedMax: 210,
    });
    if (cue.impactFrom) {
      const baseAngle = Math.atan2(cue.impactFrom.y - center.y, cue.impactFrom.x - center.x);
      ctx.canvasStage.burst({
        x: center.x,
        y: center.y,
        kind: "goldShard",
        count: 4,
        angleMin: baseAngle - 0.6,
        angleMax: baseAngle + 0.6,
        speedMin: 110,
        speedMax: 220,
      });
    }
  }

  const tasks: Promise<void>[] = [];
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl) {
    tasks.push(bounceElement(targetEl, ctx, { peakScale: 1.08, durationMs: 240 }));
  }
  const label = cue.label ?? "Tarcza ochroniła!";
  tasks.push(spawnFloatingLabel(rect, label, "shield", ctx, { durationMs: cue.durationMs ?? 480 }));
  await Promise.all(tasks);
}

async function handlePowerPop(cue: PowerPopCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);
  const tone =
    cue.tone ??
    (cue.delta !== undefined ? (cue.delta > 0 ? "buff" : cue.delta < 0 ? "frost" : "neutral") : "neutral");
  const text = cue.text ?? (cue.delta !== undefined ? formatSignedPower(cue.delta) : "");

  if (!ctx.reducedMotion && tone === "buff") {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "sparkle",
      count: 6,
      spreadRadius: Math.min(rect.width * 0.25, 16),
      speedMin: 35,
      speedMax: 95,
    });
  }

  const tasks: Promise<void>[] = [];
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl && cue.shake) tasks.push(shakeElement(targetEl, ctx));
  if (targetEl && cue.bounce) tasks.push(bounceElement(targetEl, ctx));
  if (text) {
    tasks.push(
      spawnFloatingLabel(
        rect,
        text,
        tone,
        ctx,
        cue.durationMs !== undefined ? { durationMs: cue.durationMs } : {},
      ),
    );
  }
  await Promise.all(tasks);
}

async function handleAuraWave(cue: AuraWaveCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const center = rectCenter(cue.origin);

  if (!ctx.reducedMotion) {
    const particleKind = cue.tone === "frost" ? "snow" : cue.tone === "rose" ? "petal" : "sparkle";
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: particleKind,
      count: 10,
      spreadRadius: 14,
      speedMin: 55,
      speedMax: 150,
    });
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

  await spawnRingOverlay(
    cue.origin,
    `db-fx-wave db-fx-wave--${cue.tone}`,
    ctx,
    cue.durationMs ?? 380,
  );
}

async function handleCreatureMove(cue: CreatureMoveCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "jump");
  if (ctx.reducedMotion) return;

  const start = rectCenter(cue.from);
  const end = rectCenter(cue.to);
  const dx = start.x - end.x;
  const dy = start.y - end.y;
  const arc = cue.arcHeight ?? Math.min(64, Math.max(26, Math.hypot(dx, dy) * 0.24));

  ctx.canvasStage.burst({
    x: start.x,
    y: start.y,
    kind: cue.trailKind ?? "sparkle",
    count: 6,
    speedMin: 28,
    speedMax: 85,
  });

  if (!ctx.domLayer || typeof document === "undefined") {
    await ctx.wait(Math.min(cue.durationMs ?? 340, 100));
    return;
  }

  const ghost = document.createElement("div");
  ghost.className = "db-fx-move-ghost";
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

  try {
    await animateSafe(
      ghost,
      [
        { transform: `translate(${dx}px, ${dy}px) scale(1.04)` },
        {
          transform: `translate(${dx * 0.45}px, ${dy * 0.45 - arc}px) scale(1.16)`,
          offset: 0.5,
        },
        { transform: "translate(0px, 0px) scale(1)" },
      ],
      { duration: cue.durationMs ?? 340, easing: "cubic-bezier(.22, .75, .28, 1)" },
      ctx,
    );
    if (!ctx.signal.aborted) {
      ctx.canvasStage.burst({
        x: end.x,
        y: end.y,
        kind: cue.trailKind ?? "sparkle",
        count: 7,
        speedMin: 30,
        speedMax: 95,
      });
    }
  } finally {
    ghost.remove();
  }
}

async function handleSparkOrb(cue: SparkOrbCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "spark");
  const from = rectCenter(cue.from);

  if (cue.to && (cue.mode === "consume" || cue.mode === "transfer")) {
    const to = rectCenter(cue.to);
    const handle = ctx.canvasStage.spawnProjectile({
      from,
      to,
      style: "spark",
      durationMs: cue.durationMs ?? 300,
      trailKind: "sparkle",
      onImpact(pt) {
        ctx.canvasStage.burst({
          x: pt.x,
          y: pt.y,
          kind: "sparkle",
          count: 10,
          speedMin: 45,
          speedMax: 130,
        });
      },
    });
    ctx.onCleanup(() => handle.cancel());
    await handle.finished;
    return;
  }

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: from.x,
      y: from.y,
      kind: "sparkle",
      count: 10,
      spreadRadius: 12,
      speedMin: 35,
      speedMax: 110,
    });
  }
  await spawnRingOverlay(cue.from, "db-fx-wave db-fx-wave--gold", ctx, cue.durationMs ?? 300);
}

async function handleEvolve(cue: EvolveCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "evolve");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "sparkle",
      count: 14,
      spreadRadius: 18,
      speedMin: 60,
      speedMax: 180,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldShard",
      count: 8,
      spreadRadius: 14,
      speedMin: 70,
      speedMax: 165,
    });
  }

  const tasks: Promise<void>[] = [
    spawnRingOverlay(rect, "db-fx-wave db-fx-wave--gold", ctx, cue.durationMs ?? 420),
  ];
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl) {
    tasks.push(bounceElement(targetEl, ctx, { peakScale: 1.22, durationMs: 360 }));
  }
  if (cue.label) {
    tasks.push(spawnFloatingLabel(rect, cue.label, "buff", ctx));
  }
  await Promise.all(tasks);
}

async function handleVanish(cue: VanishCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "vanish");
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  if (!ctx.reducedMotion) {
    const frosty = cue.cause === "frost" || cue.cause === "weaken";
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: frosty ? "snow" : "sparkle",
      count: 14,
      spreadRadius: Math.min(rect.width * 0.4, 24),
      speedMin: 35,
      speedMax: 120,
      gravity: -35,
    });
    if (frosty) {
      ctx.canvasStage.burst({
        x: center.x,
        y: center.y,
        kind: "iceShard",
        count: 6,
        spreadRadius: 14,
        speedMin: 50,
        speedMax: 135,
      });
    }
  }
  await ctx.wait(ctx.reducedMotion ? 60 : Math.min(cue.durationMs ?? 260, 280));
}

async function handleScoreCrystal(cue: ScoreCrystalCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const from = rectCenter(cue.from);
  const to = rectCenter(cue.to);
  const handle = ctx.canvasStage.spawnProjectile({
    from,
    to,
    style: "crystal",
    durationMs: cue.durationMs ?? 420,
    color: cue.winner === "emi" ? "#fff8d2" : "#e6d8ff",
    glowColor: cue.winner === "emi" ? "#ffd25a" : "#b596ff",
    onImpact(pt) {
      ctx.canvasStage.burst({
        x: pt.x,
        y: pt.y,
        kind: "sparkle",
        count: 10,
        speedMin: 45,
        speedMax: 135,
      });
    },
  });
  ctx.onCleanup(() => handle.cancel());
  await handle.finished;
}

async function handleFreezeThaw(cue: FreezeThawCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "droplet",
      count: 8,
      spreadRadius: Math.min(rect.width * 0.35, 22),
      speedMin: 25,
      speedMax: 95,
      gravity: 260,
    });
  }
  await spawnRingOverlay(rect, "db-fx-wave db-fx-wave--gold", ctx, cue.durationMs ?? 260);
}

/** Creates a registry pre-populated with all core Dreambound VFX cues. */
export function createCoreRegistry(): VfxRegistry {
  const registry = createVfxRegistry();
  registerEffect(registry, "projectile", handleProjectile);
  registerEffect(registry, "frost-hit", handleFrostHit);
  registerEffect(registry, "shield-gain", handleShieldGain);
  registerEffect(registry, "shield-break", handleShieldBreak);
  registerEffect(registry, "power-pop", handlePowerPop);
  registerEffect(registry, "aura-wave", handleAuraWave);
  registerEffect(registry, "creature-move", handleCreatureMove);
  registerEffect(registry, "spark-orb", handleSparkOrb);
  registerEffect(registry, "evolve", handleEvolve);
  registerEffect(registry, "vanish", handleVanish);
  registerEffect(registry, "score-crystal", handleScoreCrystal);
  registerEffect(registry, "freeze-thaw", handleFreezeThaw);
  registerAbilityEffects(registry);
  registerScoringEffects(registry);
  return registry;
}
