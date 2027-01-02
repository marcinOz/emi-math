import type {
  CanvasLayerCallback,
  CanvasStage,
  ParticleBurstOptions,
  ParticleKind,
  ProjectileHandle,
  ProjectileOptions,
  ProjectileStyle,
  SingleParticleOptions,
  VfxPoint,
} from "./types.ts";

export const MAX_PARTICLES = 120;
export const MAX_VFX_DPR = 1.5;
const MAX_DT_MS = 50;
const REBOUND_DURATION_MS = 130;
const TAU = Math.PI * 2;

export interface CanvasMetrics {
  readonly cssWidth: number;
  readonly cssHeight: number;
  readonly dpr: number;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
}

export function computeCanvasMetrics(
  width: number,
  height: number,
  rawDpr = 1,
): CanvasMetrics {
  const safeDpr = Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : 1;
  const dpr = Math.min(Math.max(safeDpr, 1), MAX_VFX_DPR);
  const cssWidth = Math.max(1, Math.round(Number.isFinite(width) && width > 0 ? width : 1));
  const cssHeight = Math.max(1, Math.round(Number.isFinite(height) && height > 0 ? height : 1));
  return {
    cssWidth,
    cssHeight,
    dpr,
    pixelWidth: Math.max(1, Math.round(cssWidth * dpr)),
    pixelHeight: Math.max(1, Math.round(cssHeight * dpr)),
  };
}

export interface CanvasStageOptions {
  readonly maxParticles?: number;
  readonly reducedMotion?: boolean;
  readonly canvas?: HTMLCanvasElement | null;
  readonly context?: CanvasRenderingContext2D | null;
  readonly width?: number;
  readonly height?: number;
  readonly dpr?: number;
  readonly requestFrame?: (callback: FrameRequestCallback) => number;
  readonly cancelFrame?: (id: number) => void;
  readonly now?: () => number;
  readonly random?: () => number;
}

interface ParticleSlot {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  rotation: number;
  vRot: number;
  ageMs: number;
  lifeMs: number;
  color: string;
  secondaryColor: string;
}

interface ActiveProjectile {
  readonly from: VfxPoint;
  readonly end: VfxPoint;
  readonly dirX: number;
  readonly dirY: number;
  readonly style: ProjectileStyle;
  readonly durationMs: number;
  readonly arcHeight: number;
  readonly radius: number;
  readonly peakScale: number;
  readonly color: string;
  readonly glowColor: string;
  readonly trailKind: ParticleKind;
  readonly trailIntervalMs: number;
  readonly trailCount: number;
  readonly bounceBack: boolean;
  readonly onImpact: ((point: VfxPoint) => void) | undefined;
  readonly resolve: () => void;
  elapsedMs: number;
  trailAccumMs: number;
  impacted: boolean;
  reboundElapsedMs: number;
  cancelled: boolean;
  x: number;
  y: number;
  scale: number;
  alpha: number;
  spin: number;
}

interface ParticleDefaults {
  readonly color: string;
  readonly secondaryColor: string;
  readonly sizeMin: number;
  readonly sizeMax: number;
  readonly speedMin: number;
  readonly speedMax: number;
  readonly gravity: number;
  readonly drag: number;
  readonly lifeMinMs: number;
  readonly lifeMaxMs: number;
}

const PARTICLE_DEFAULTS: Record<ParticleKind, ParticleDefaults> = {
  snow: {
    color: "#ffffff",
    secondaryColor: "#bceeff",
    sizeMin: 2.5,
    sizeMax: 6.2,
    speedMin: 22,
    speedMax: 110,
    gravity: 65,
    drag: 0.96,
    lifeMinMs: 280,
    lifeMaxMs: 620,
  },
  iceShard: {
    color: "#eefcff",
    secondaryColor: "#6cd4ff",
    sizeMin: 4,
    sizeMax: 8.5,
    speedMin: 75,
    speedMax: 195,
    gravity: 160,
    drag: 0.95,
    lifeMinMs: 260,
    lifeMaxMs: 520,
  },
  goldBubble: {
    color: "#fff4c2",
    secondaryColor: "#f6c453",
    sizeMin: 4.5,
    sizeMax: 10,
    speedMin: 48,
    speedMax: 165,
    gravity: -32,
    drag: 0.94,
    lifeMinMs: 320,
    lifeMaxMs: 640,
  },
  goldShard: {
    color: "#fff9dc",
    secondaryColor: "#f2b83a",
    sizeMin: 3.5,
    sizeMax: 8,
    speedMin: 85,
    speedMax: 220,
    gravity: 185,
    drag: 0.95,
    lifeMinMs: 240,
    lifeMaxMs: 520,
  },
  sparkle: {
    color: "#fffdf0",
    secondaryColor: "#ffe184",
    sizeMin: 3,
    sizeMax: 7.5,
    speedMin: 35,
    speedMax: 135,
    gravity: -18,
    drag: 0.94,
    lifeMinMs: 260,
    lifeMaxMs: 560,
  },
  petal: {
    color: "#ffe4b5",
    secondaryColor: "#f99c72",
    sizeMin: 4,
    sizeMax: 8,
    speedMin: 30,
    speedMax: 115,
    gravity: 48,
    drag: 0.95,
    lifeMinMs: 340,
    lifeMaxMs: 680,
  },
  droplet: {
    color: "#d4f7ff",
    secondaryColor: "#5ac6ff",
    sizeMin: 3,
    sizeMax: 6.5,
    speedMin: 30,
    speedMax: 110,
    gravity: 260,
    drag: 0.97,
    lifeMinMs: 280,
    lifeMaxMs: 540,
  },
};

interface ProjectileDefaults {
  readonly radius: number;
  readonly peakScale: number;
  readonly color: string;
  readonly glowColor: string;
  readonly trailKind: ParticleKind;
}

const PROJECTILE_DEFAULTS: Record<ProjectileStyle, ProjectileDefaults> = {
  snowball: {
    radius: 15,
    peakScale: 1.35,
    color: "#effaff",
    glowColor: "#7ddbff",
    trailKind: "snow",
  },
  frost: {
    radius: 11,
    peakScale: 1.22,
    color: "#e6fbff",
    glowColor: "#63ceff",
    trailKind: "iceShard",
  },
  apple: {
    radius: 11,
    peakScale: 1.2,
    color: "#fff2b3",
    glowColor: "#f59448",
    trailKind: "petal",
  },
  cake: {
    radius: 10,
    peakScale: 1.22,
    color: "#fff4d9",
    glowColor: "#f596c6",
    trailKind: "sparkle",
  },
  mirror: {
    radius: 11,
    peakScale: 1.24,
    color: "#f4e2ff",
    glowColor: "#b388ff",
    trailKind: "sparkle",
  },
  spark: {
    radius: 9,
    peakScale: 1.2,
    color: "#fffce0",
    glowColor: "#ffd84f",
    trailKind: "sparkle",
  },
  feather: {
    radius: 12,
    peakScale: 1.15,
    color: "#fff5cc",
    glowColor: "#f6c453",
    trailKind: "goldShard",
  },
  crystal: {
    radius: 10,
    peakScale: 1.25,
    color: "#fff9e0",
    glowColor: "#ffe074",
    trailKind: "sparkle",
  },
  magic: {
    radius: 10,
    peakScale: 1.2,
    color: "#f4dcff",
    glowColor: "#a884ff",
    trailKind: "sparkle",
  },
};

function createEmptySlot(): ParticleSlot {
  return {
    active: false,
    kind: "sparkle",
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    gravity: 0,
    drag: 0.96,
    size: 4,
    rotation: 0,
    vRot: 0,
    ageMs: 0,
    lifeMs: 400,
    color: "#ffffff",
    secondaryColor: "#ffe184",
  };
}

function defaultReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function defaultRequestFrame(): (callback: FrameRequestCallback) => number {
  if (typeof globalThis.requestAnimationFrame === "function") {
    return (cb) => globalThis.requestAnimationFrame(cb);
  }
  return (cb) => Number(setTimeout(() => cb(Date.now()), 16));
}

function defaultCancelFrame(): (id: number) => void {
  if (typeof globalThis.cancelAnimationFrame === "function") {
    return (id) => globalThis.cancelAnimationFrame(id);
  }
  return (id) => clearTimeout(id);
}

export function createCanvasStage(
  root: HTMLElement | null,
  options: CanvasStageOptions = {},
): CanvasStage {
  const maxParticles = Math.max(1, Math.min(MAX_PARTICLES, Math.floor(options.maxParticles ?? MAX_PARTICLES)));
  const pool: ParticleSlot[] = Array.from({ length: maxParticles }, createEmptySlot);
  const activeProjectiles: ActiveProjectile[] = [];
  const customLayers = new Set<CanvasLayerCallback>();

  const requestFrame = options.requestFrame ?? defaultRequestFrame();
  const cancelFrame = options.cancelFrame ?? defaultCancelFrame();
  const now = options.now ?? (() => (typeof performance !== "undefined" ? performance.now() : Date.now()));
  const random = options.random ?? Math.random;

  let reducedMotion = options.reducedMotion ?? defaultReducedMotion();
  let disposed = false;
  let activeParticleCount = 0;
  let nextSlotHint = 0;
  let rafId: number | null = null;
  let lastTimestamp: number | null = null;

  let canvas: HTMLCanvasElement | null = options.canvas ?? null;
  let ctx: CanvasRenderingContext2D | null = options.context ?? null;

  if (!canvas && root && typeof document !== "undefined") {
    canvas = document.createElement("canvas");
    canvas.className = "db-fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    root.append(canvas);
  }
  if (!ctx && canvas && typeof canvas.getContext === "function") {
    ctx = canvas.getContext("2d");
  }

  let cssWidth = options.width ?? (typeof window !== "undefined" ? window.innerWidth : 1024);
  let cssHeight = options.height ?? (typeof window !== "undefined" ? window.innerHeight : 768);
  let dpr = Math.min(
    Math.max(options.dpr ?? (typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1), 1),
    MAX_VFX_DPR,
  );

  const applyMetrics = (w?: number, h?: number, rawDpr?: number) => {
    const measuredW =
      w ??
      (canvas?.clientWidth && canvas.clientWidth > 0
        ? canvas.clientWidth
        : typeof window !== "undefined"
          ? window.innerWidth
          : cssWidth);
    const measuredH =
      h ??
      (canvas?.clientHeight && canvas.clientHeight > 0
        ? canvas.clientHeight
        : typeof window !== "undefined"
          ? window.innerHeight
          : cssHeight);
    const measuredDpr =
      rawDpr ?? (typeof window !== "undefined" ? window.devicePixelRatio || 1 : dpr);
    const metrics = computeCanvasMetrics(measuredW, measuredH, measuredDpr);
    cssWidth = metrics.cssWidth;
    cssHeight = metrics.cssHeight;
    dpr = metrics.dpr;
    if (canvas) {
      if (canvas.width !== metrics.pixelWidth) canvas.width = metrics.pixelWidth;
      if (canvas.height !== metrics.pixelHeight) canvas.height = metrics.pixelHeight;
    }
    if (ctx && typeof ctx.setTransform === "function") {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  };

  applyMetrics(options.width, options.height, options.dpr);

  let resizeObserver: ResizeObserver | null = null;
  let windowResizeHandler: (() => void) | null = null;

  if (canvas && typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(() => {
      if (!disposed) applyMetrics();
    });
    resizeObserver.observe(canvas);
  } else if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    windowResizeHandler = () => {
      if (!disposed) applyMetrics();
    };
    window.addEventListener("resize", windowResizeHandler);
  }

  const hasWork = () =>
    activeParticleCount > 0 || activeProjectiles.length > 0 || customLayers.size > 0;

  const stopLoop = () => {
    if (rafId !== null) {
      cancelFrame(rafId);
      rafId = null;
    }
    lastTimestamp = null;
  };

  const clearCanvasPixels = () => {
    if (!ctx) return;
    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.clearRect(0, 0, cssWidth, cssHeight);
  };

  const startLoop = () => {
    if (disposed || reducedMotion || rafId !== null || !hasWork()) return;
    lastTimestamp = null;
    rafId = requestFrame(tick);
  };

  const allocateSlot = (): ParticleSlot | null => {
    if (activeParticleCount < maxParticles) {
      for (let offset = 0; offset < maxParticles; offset++) {
        const idx = (nextSlotHint + offset) % maxParticles;
        const slot = pool[idx]!;
        if (!slot.active) {
          nextSlotHint = (idx + 1) % maxParticles;
          slot.active = true;
          activeParticleCount += 1;
          return slot;
        }
      }
    }
    // Pool is at capacity: recycle the most-aged particle that has already rendered at least one step.
    let oldest: ParticleSlot | null = null;
    let highestProgress = 0;
    for (let i = 0; i < maxParticles; i++) {
      const slot = pool[i]!;
      if (slot.active && slot.ageMs > 0) {
        const progress = slot.ageMs / slot.lifeMs;
        if (progress > highestProgress) {
          highestProgress = progress;
          oldest = slot;
        }
      }
    }
    return oldest;
  };

  const spawnParticle = (opts: SingleParticleOptions): boolean => {
    if (disposed || reducedMotion) return false;
    const slot = allocateSlot();
    if (!slot) return false;
    const defaults = PARTICLE_DEFAULTS[opts.kind];
    slot.kind = opts.kind;
    slot.x = opts.x;
    slot.y = opts.y;
    slot.vx = opts.vx;
    slot.vy = opts.vy;
    slot.gravity = opts.gravity ?? defaults.gravity;
    slot.drag = opts.drag ?? defaults.drag;
    slot.size = Math.max(1, opts.size);
    slot.rotation = opts.rotation ?? random() * TAU;
    slot.vRot = opts.vRot ?? (random() - 0.5) * 6;
    slot.ageMs = 0;
    slot.lifeMs = Math.max(40, opts.lifeMs);
    slot.color = opts.color ?? defaults.color;
    slot.secondaryColor = opts.secondaryColor ?? defaults.secondaryColor;
    startLoop();
    return true;
  };

  const burst = (opts: ParticleBurstOptions): number => {
    if (disposed || reducedMotion || opts.count <= 0) return 0;
    const defaults = PARTICLE_DEFAULTS[opts.kind];
    const speedMin = opts.speedMin ?? defaults.speedMin;
    const speedMax = opts.speedMax ?? defaults.speedMax;
    const angleMin = opts.angleMin ?? 0;
    const angleMax = opts.angleMax ?? TAU;
    const sizeMin = opts.sizeMin ?? defaults.sizeMin;
    const sizeMax = opts.sizeMax ?? defaults.sizeMax;
    const lifeMin = opts.lifeMinMs ?? defaults.lifeMinMs;
    const lifeMax = opts.lifeMaxMs ?? defaults.lifeMaxMs;
    const spread = opts.spreadRadius ?? 0;
    const count = Math.floor(opts.count);
    let spawned = 0;

    for (let i = 0; i < count; i++) {
      const angle = angleMin + random() * (angleMax - angleMin);
      const speed = speedMin + random() * (speedMax - speedMin);
      const offsetDist = spread > 0 ? Math.sqrt(random()) * spread : 0;
      const offsetAngle = spread > 0 ? random() * TAU : 0;
      const ok = spawnParticle({
        kind: opts.kind,
        x: opts.x + Math.cos(offsetAngle) * offsetDist,
        y: opts.y + Math.sin(offsetAngle) * offsetDist,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: opts.gravity ?? defaults.gravity,
        drag: opts.drag ?? defaults.drag,
        size: sizeMin + random() * (sizeMax - sizeMin),
        lifeMs: lifeMin + random() * (lifeMax - lifeMin),
        ...(opts.color !== undefined ? { color: opts.color } : {}),
        ...(opts.secondaryColor !== undefined ? { secondaryColor: opts.secondaryColor } : {}),
      });
      if (ok) spawned += 1;
    }
    return spawned;
  };

  const spawnProjectile = (opts: ProjectileOptions): ProjectileHandle => {
    const style: ProjectileStyle = opts.style ?? "snowball";
    const defaults = PROJECTILE_DEFAULTS[style];
    const dx = opts.to.x - opts.from.x;
    const dy = opts.to.y - opts.from.y;
    const rawDist = Math.hypot(dx, dy);
    const dirX = rawDist > 0.001 ? dx / rawDist : 1;
    const dirY = rawDist > 0.001 ? dy / rawDist : 0;
    const offset = Math.min(Math.max(0, opts.impactOffset ?? 0), Math.max(0, rawDist - 4));
    const end: VfxPoint = {
      x: opts.to.x - dirX * offset,
      y: opts.to.y - dirY * offset,
    };

    if (disposed || reducedMotion) {
      opts.onImpact?.(end);
      return { finished: Promise.resolve(), cancel() {} };
    }

    const travelDist = Math.hypot(end.x - opts.from.x, end.y - opts.from.y);
    const arcHeight =
      opts.arcHeight ?? Math.min(115, Math.max(26, travelDist * 0.26));
    const durationMs = Math.max(60, opts.durationMs ?? 380);

    let resolveFinished!: () => void;
    const finished = new Promise<void>((resolve) => {
      resolveFinished = resolve;
    });

    const projectile: ActiveProjectile = {
      from: opts.from,
      end,
      dirX,
      dirY,
      style,
      durationMs,
      arcHeight,
      radius: opts.radius ?? defaults.radius,
      peakScale: opts.peakScale ?? defaults.peakScale,
      color: opts.color ?? defaults.color,
      glowColor: opts.glowColor ?? defaults.glowColor,
      trailKind: opts.trailKind ?? defaults.trailKind,
      trailIntervalMs: Math.max(8, opts.trailIntervalMs ?? 16),
      trailCount: Math.max(1, Math.floor(opts.trailCount ?? 1)),
      bounceBack: opts.bounceBack ?? false,
      onImpact: opts.onImpact,
      resolve: resolveFinished,
      elapsedMs: 0,
      trailAccumMs: 0,
      impacted: false,
      reboundElapsedMs: 0,
      cancelled: false,
      x: opts.from.x,
      y: opts.from.y,
      scale: 1,
      alpha: 1,
      spin: 0,
    };

    activeProjectiles.push(projectile);
    startLoop();

    return {
      finished,
      cancel() {
        if (projectile.cancelled) return;
        projectile.cancelled = true;
        const idx = activeProjectiles.indexOf(projectile);
        if (idx >= 0) activeProjectiles.splice(idx, 1);
        if (!projectile.impacted) {
          projectile.impacted = true;
          projectile.resolve();
        }
        if (!hasWork()) {
          stopLoop();
          clearCanvasPixels();
        }
      },
    };
  };

  const updateProjectiles = (dtMs: number) => {
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const p = activeProjectiles[i]!;
      if (p.cancelled) {
        activeProjectiles.splice(i, 1);
        continue;
      }

      if (!p.impacted) {
        p.elapsedMs += dtMs;
        const t = Math.min(1, p.elapsedMs / p.durationMs);
        const arc = 4 * t * (1 - t);
        p.x = p.from.x + (p.end.x - p.from.x) * t;
        p.y = p.from.y + (p.end.y - p.from.y) * t - p.arcHeight * arc;
        p.scale = 1 + (p.peakScale - 1) * arc;
        p.alpha = t < 0.08 ? t / 0.08 : 1;
        p.spin += dtMs * 0.011;

        p.trailAccumMs += dtMs;
        while (p.trailAccumMs >= p.trailIntervalMs) {
          p.trailAccumMs -= p.trailIntervalMs;
          for (let n = 0; n < p.trailCount; n++) {
            const jitterX = (random() - 0.5) * p.radius * 0.9;
            const jitterY = (random() - 0.5) * p.radius * 0.9;
            spawnParticle({
              kind: p.trailKind,
              x: p.x + jitterX,
              y: p.y + jitterY,
              vx: -p.dirX * (18 + random() * 35) + (random() - 0.5) * 44,
              vy: -p.dirY * (18 + random() * 35) + (random() - 0.5) * 44,
              size: 2.5 + random() * 3.8,
              lifeMs: 220 + random() * 240,
            });
          }
        }

        if (t >= 1) {
          p.impacted = true;
          p.x = p.end.x;
          p.y = p.end.y;
          p.onImpact?.(p.end);
          p.resolve();
          if (p.bounceBack) {
            burst({
              x: p.end.x,
              y: p.end.y,
              kind: p.trailKind,
              count: 7,
              speedMin: 40,
              speedMax: 130,
              lifeMinMs: 180,
              lifeMaxMs: 360,
            });
          } else {
            activeProjectiles.splice(i, 1);
          }
        }
      } else {
        // Short rebound fade-out when bouncing off a golden shield bubble.
        p.reboundElapsedMs += dtMs;
        const rt = Math.min(1, p.reboundElapsedMs / REBOUND_DURATION_MS);
        const reboundDist = 22 * rt;
        p.x = p.end.x - p.dirX * reboundDist;
        p.y = p.end.y - p.dirY * reboundDist - 12 * Math.sin(rt * Math.PI);
        p.scale = 1 - 0.45 * rt;
        p.alpha = 1 - rt;
        p.spin -= dtMs * 0.018;
        if (rt >= 1) {
          activeProjectiles.splice(i, 1);
        }
      }
    }
  };

  const updateParticles = (dtMs: number) => {
    if (activeParticleCount === 0) return;
    const dtSec = dtMs / 1000;
    const dragPow = dtMs / 16.6667;
    for (let i = 0; i < maxParticles; i++) {
      const slot = pool[i]!;
      if (!slot.active) continue;
      slot.ageMs += dtMs;
      if (slot.ageMs >= slot.lifeMs) {
        slot.active = false;
        activeParticleCount -= 1;
        continue;
      }
      const dragFactor = Math.pow(slot.drag, dragPow);
      slot.vx *= dragFactor;
      slot.vy = slot.vy * dragFactor + slot.gravity * dtSec;
      slot.x += slot.vx * dtSec;
      slot.y += slot.vy * dtSec;
      slot.rotation += slot.vRot * dtSec;
    }
  };

  const renderFrame = (dtMs: number) => {
    if (!ctx) {
      // Still allow custom layers in headless environments if any registered.
      return;
    }
    if (typeof ctx.setTransform === "function") {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    for (const layer of customLayers) {
      const keep = layer(ctx, dtMs, cssWidth, cssHeight);
      if (!keep) customLayers.delete(layer);
    }

    if (activeParticleCount > 0) {
      for (let i = 0; i < maxParticles; i++) {
        const slot = pool[i]!;
        if (!slot.active) continue;
        drawParticle(ctx, slot);
      }
    }

    for (let i = 0; i < activeProjectiles.length; i++) {
      drawProjectile(ctx, activeProjectiles[i]!);
    }
  };

  const tick: FrameRequestCallback = (timestamp) => {
    rafId = null;
    if (disposed || reducedMotion) {
      stopLoop();
      clearCanvasPixels();
      return;
    }

    const currentTs = Number.isFinite(timestamp) ? timestamp : now();
    const dtMs =
      lastTimestamp === null
        ? 0
        : Math.min(MAX_DT_MS, Math.max(0, currentTs - lastTimestamp));
    lastTimestamp = currentTs;

    updateProjectiles(dtMs);
    updateParticles(dtMs);
    renderFrame(dtMs);

    if (hasWork()) {
      rafId = requestFrame(tick);
    } else {
      lastTimestamp = null;
      clearCanvasPixels();
    }
  };

  const clear = () => {
    for (let i = 0; i < maxParticles; i++) {
      pool[i]!.active = false;
    }
    activeParticleCount = 0;
    while (activeProjectiles.length > 0) {
      const p = activeProjectiles.pop()!;
      p.cancelled = true;
      if (!p.impacted) {
        p.impacted = true;
        p.resolve();
      }
    }
    if (!hasWork() || reducedMotion || disposed) {
      stopLoop();
      clearCanvasPixels();
    }
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    customLayers.clear();
    clear();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (windowResizeHandler && typeof window !== "undefined") {
      window.removeEventListener("resize", windowResizeHandler);
      windowResizeHandler = null;
    }
    if (canvas && !options.canvas) {
      canvas.remove();
    }
  };

  return {
    get canvas() {
      return canvas;
    },
    get maxParticles() {
      return maxParticles;
    },
    get activeParticleCount() {
      return activeParticleCount;
    },
    get activeProjectileCount() {
      return activeProjectiles.length;
    },
    get isRunning() {
      return rafId !== null;
    },
    get width() {
      return cssWidth;
    },
    get height() {
      return cssHeight;
    },
    get dpr() {
      return dpr;
    },
    get disposed() {
      return disposed;
    },
    setReducedMotion(reduced: boolean) {
      reducedMotion = reduced;
      if (reduced) {
        stopLoop();
        clear();
      } else if (hasWork()) {
        startLoop();
      }
    },
    resize(width?: number, height?: number, rawDpr?: number) {
      if (!disposed) applyMetrics(width, height, rawDpr);
    },
    spawnParticle,
    burst,
    spawnProjectile,
    addLayer(callback: CanvasLayerCallback) {
      if (disposed) return () => {};
      customLayers.add(callback);
      startLoop();
      return () => {
        customLayers.delete(callback);
        if (!hasWork()) {
          stopLoop();
          clearCanvasPixels();
        }
      };
    },
    clear,
    dispose,
  };
}

function drawParticle(ctx: CanvasRenderingContext2D, p: ParticleSlot): void {
  const progress = Math.min(1, p.ageMs / p.lifeMs);
  const fadeIn = progress < 0.14 ? progress / 0.14 : 1;
  const fadeOut = 1 - progress * progress;
  const alpha = Math.max(0, Math.min(1, fadeIn * fadeOut));
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);

  const r = p.size * (0.7 + 0.35 * (1 - progress));

  switch (p.kind) {
    case "snow": {
      ctx.fillStyle = p.secondaryColor;
      ctx.globalAlpha = alpha * 0.32;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.45, 0, TAU);
      ctx.fill();

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, TAU);
      ctx.fill();

      if (r >= 4.2) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let arm = 0; arm < 3; arm++) {
          const a = (arm * Math.PI) / 3;
          const cx = Math.cos(a) * r * 1.15;
          const cy = Math.sin(a) * r * 1.15;
          ctx.moveTo(-cx, -cy);
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
      break;
    }

    case "iceShard": {
      ctx.fillStyle = p.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.45);
      ctx.lineTo(r * 0.65, 0);
      ctx.lineTo(0, r * 1.45);
      ctx.lineTo(-r * 0.65, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.15);
      ctx.lineTo(r * 0.32, 0);
      ctx.lineTo(0, r * 0.45);
      ctx.lineTo(-r * 0.32, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "goldBubble": {
      ctx.fillStyle = p.secondaryColor;
      ctx.globalAlpha = alpha * 0.24;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();

      ctx.globalAlpha = alpha * 0.95;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1.2, r * 0.22);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.arc(-r * 0.32, -r * 0.32, Math.max(1, r * 0.24), 0, TAU);
      ctx.fill();
      break;
    }

    case "goldShard": {
      ctx.fillStyle = p.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.35);
      ctx.lineTo(r * 0.72, -r * 0.15);
      ctx.lineTo(r * 0.22, r * 1.25);
      ctx.lineTo(-r * 0.68, r * 0.1);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(r * 0.32, 0);
      ctx.lineTo(0, r * 0.65);
      ctx.lineTo(-r * 0.32, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "sparkle": {
      const inner = r * 0.32;
      ctx.fillStyle = p.secondaryColor;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r * 1.3 : inner;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, inner * 1.1, 0, TAU);
      ctx.fill();
      break;
    }

    case "petal": {
      ctx.fillStyle = p.secondaryColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.58, 0, 0, TAU);
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.globalAlpha = alpha * 0.7;
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, -r * 0.1, r * 0.55, r * 0.26, 0, 0, TAU);
      ctx.fill();
      break;
    }

    case "droplet": {
      ctx.fillStyle = p.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.25);
      ctx.quadraticCurveTo(r * 0.95, r * 0.15, 0, r * 1.05);
      ctx.quadraticCurveTo(-r * 0.95, r * 0.15, 0, -r * 1.25);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(-r * 0.2, r * 0.1, Math.max(0.9, r * 0.24), 0, TAU);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, p: ActiveProjectile): void {
  if (p.alpha <= 0.01) return;
  const r = p.radius * p.scale;

  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.translate(p.x, p.y);

  // Outer soft halo (layered circle, avoids slow shadowBlur on Android Canvas 2D)
  ctx.fillStyle = p.glowColor;
  ctx.globalAlpha = p.alpha * 0.26;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, TAU);
  ctx.fill();

  if (p.style === "snowball") {
    // Storybook 30px snowball: icy body + crisp pale rim + spinning crystal star + specular highlight
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = "#b8ebff";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();

    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(-r * 0.1, -r * 0.1, r * 0.86, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.96, 0, TAU);
    ctx.stroke();

    // Rotating crystal core
    ctx.save();
    ctx.rotate(p.spin);
    ctx.strokeStyle = "#7ddbff";
    ctx.lineWidth = Math.max(1.2, r * 0.1);
    ctx.beginPath();
    for (let arm = 0; arm < 3; arm++) {
      const a = (arm * Math.PI) / 3;
      const sx = Math.cos(a) * r * 0.48;
      const sy = Math.sin(a) * r * 0.48;
      ctx.moveTo(-sx, -sy);
      ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();

    // Specular highlight dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-r * 0.32, -r * 0.34, r * 0.26, 0, TAU);
    ctx.fill();
  } else if (p.style === "crystal") {
    ctx.rotate(p.spin * 0.5);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.glowColor;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.25);
    ctx.lineTo(r * 0.8, 0);
    ctx.lineTo(0, r * 1.25);
    ctx.lineTo(-r * 0.8, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(r * 0.42, 0);
    ctx.lineTo(0, r * 0.85);
    ctx.lineTo(-r * 0.42, 0);
    ctx.closePath();
    ctx.fill();
  } else if (p.style === "feather") {
    ctx.rotate(Math.sin(p.spin) * 0.35 - 0.35);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.glowColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.3, r * 0.5, 0, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = p.color;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 1.15, 0);
    ctx.lineTo(r * 1.15, 0);
    ctx.stroke();
  } else {
    ctx.globalAlpha = p.alpha * 0.85;
    ctx.fillStyle = p.glowColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.95, 0, TAU);
    ctx.fill();

    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(-r * 0.14, -r * 0.14, r * 0.62, 0, TAU);
    ctx.fill();
  }

  ctx.restore();
}
