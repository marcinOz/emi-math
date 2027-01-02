export type VfxSfxName =
  | "card-play"
  | "snowball-throw"
  | "frost-hit"
  | "shield-gain"
  | "shield-pop"
  | "buff"
  | "jump"
  | "spark"
  | "evolve"
  | "vanish";

export interface VfxPoint {
  readonly x: number;
  readonly y: number;
}

export interface VfxRect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly right: number;
  readonly bottom: number;
}

export type ParticleKind =
  | "snow"
  | "iceShard"
  | "goldBubble"
  | "goldShard"
  | "sparkle"
  | "petal"
  | "droplet";

export type ProjectileStyle =
  | "snowball"
  | "frost"
  | "apple"
  | "cake"
  | "mirror"
  | "spark"
  | "feather"
  | "crystal"
  | "magic";

export interface SingleParticleOptions {
  readonly kind: ParticleKind;
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly lifeMs: number;
  readonly size: number;
  readonly gravity?: number;
  readonly drag?: number;
  readonly rotation?: number;
  readonly vRot?: number;
  readonly color?: string;
  readonly secondaryColor?: string;
}

export interface ParticleBurstOptions {
  readonly x: number;
  readonly y: number;
  readonly kind: ParticleKind;
  readonly count: number;
  readonly spreadRadius?: number;
  readonly speedMin?: number;
  readonly speedMax?: number;
  readonly angleMin?: number;
  readonly angleMax?: number;
  readonly gravity?: number;
  readonly drag?: number;
  readonly sizeMin?: number;
  readonly sizeMax?: number;
  readonly lifeMinMs?: number;
  readonly lifeMaxMs?: number;
  readonly color?: string;
  readonly secondaryColor?: string;
}

export interface ProjectileOptions {
  readonly from: VfxPoint;
  readonly to: VfxPoint;
  readonly style?: ProjectileStyle;
  readonly durationMs?: number;
  readonly arcHeight?: number;
  readonly radius?: number;
  readonly peakScale?: number;
  readonly color?: string;
  readonly glowColor?: string;
  readonly trailKind?: ParticleKind;
  readonly trailIntervalMs?: number;
  readonly trailCount?: number;
  /** Stop this many CSS pixels before `to` (e.g. on a golden shield bubble surface). */
  readonly impactOffset?: number;
  /** Rebound slightly backwards at impact and burst snow/sparks. */
  readonly bounceBack?: boolean;
  readonly onImpact?: (impactPoint: VfxPoint) => void;
}

export interface ProjectileHandle {
  readonly finished: Promise<void>;
  cancel(): void;
}

/**
 * Custom per-frame draw callback (used e.g. by island ambient particle layer).
 * Return `false` to unregister automatically when done.
 */
export type CanvasLayerCallback = (
  ctx: CanvasRenderingContext2D,
  dtMs: number,
  width: number,
  height: number,
) => boolean;

export interface CanvasStage {
  readonly canvas: HTMLCanvasElement | null;
  readonly maxParticles: number;
  readonly activeParticleCount: number;
  readonly activeProjectileCount: number;
  readonly isRunning: boolean;
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly disposed: boolean;
  setReducedMotion(reduced: boolean): void;
  resize(width?: number, height?: number, dpr?: number): void;
  spawnParticle(options: SingleParticleOptions): boolean;
  burst(options: ParticleBurstOptions): number;
  spawnProjectile(options: ProjectileOptions): ProjectileHandle;
  addLayer(callback: CanvasLayerCallback): () => void;
  clear(): void;
  dispose(): void;
}

export interface VfxCueBase {
  readonly delayMs?: number;
  readonly durationMs?: number;
}

export interface ProjectileCue extends VfxCueBase {
  readonly type: "projectile";
  readonly style: ProjectileStyle;
  readonly from: VfxPoint | VfxRect;
  readonly to: VfxPoint | VfxRect;
  readonly arcHeight?: number;
  readonly radius?: number;
  readonly peakScale?: number;
  readonly trailKind?: ParticleKind;
  readonly trailIntervalMs?: number;
  readonly impactOffset?: number;
  readonly bounceBack?: boolean;
  readonly color?: string;
  readonly glowColor?: string;
  readonly sfx?: VfxSfxName;
}

export interface FrostHitCue extends VfxCueBase {
  readonly type: "frost-hit";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly delta?: number;
  readonly freeze?: boolean;
  readonly intensity?: "normal" | "heavy";
  readonly label?: string;
  readonly sfx?: VfxSfxName;
}

export interface ShieldGainCue extends VfxCueBase {
  readonly type: "shield-gain";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly cause?: "play" | "spell" | "feather" | "twist";
  readonly label?: string;
  readonly sfx?: VfxSfxName;
}

export interface ShieldBreakCue extends VfxCueBase {
  readonly type: "shield-break";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly impactFrom?: VfxPoint;
  readonly label?: string;
  readonly sfx?: VfxSfxName;
}

export interface PowerPopCue extends VfxCueBase {
  readonly type: "power-pop";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly delta?: number;
  readonly text?: string;
  readonly tone?: "buff" | "frost" | "shield" | "spark" | "neutral";
  readonly shake?: boolean;
  readonly bounce?: boolean;
  readonly sfx?: VfxSfxName;
}

export interface AuraWaveCue extends VfxCueBase {
  readonly type: "aura-wave";
  readonly origin: VfxRect;
  readonly targets?: readonly VfxRect[];
  readonly laneRect?: VfxRect;
  readonly tone: "gold" | "frost" | "magic" | "rose" | "moon";
  readonly direction?: "radial" | "sweep";
  readonly sfx?: VfxSfxName;
}

export interface CreatureMoveCue extends VfxCueBase {
  readonly type: "creature-move";
  readonly from: VfxRect;
  readonly to: VfxRect;
  readonly targetKey?: string;
  readonly artStyle?: string;
  readonly power?: number;
  readonly arcHeight?: number;
  readonly trailKind?: ParticleKind;
  readonly sfx?: VfxSfxName;
}

export interface SparkOrbCue extends VfxCueBase {
  readonly type: "spark-orb";
  readonly mode: "create" | "consume" | "transfer";
  readonly from: VfxRect;
  readonly to?: VfxRect;
  readonly sfx?: VfxSfxName;
}

export interface EvolveCue extends VfxCueBase {
  readonly type: "evolve";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly stage?: 1 | 2;
  readonly label?: string;
  readonly sfx?: VfxSfxName;
}

export interface VanishCue extends VfxCueBase {
  readonly type: "vanish";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly cause?: "frost" | "weaken" | "retreat" | "rebirth" | "other";
  readonly artStyle?: string;
  readonly sfx?: VfxSfxName;
}

export interface ScoreCrystalCue extends VfxCueBase {
  readonly type: "score-crystal";
  readonly from: VfxRect;
  readonly to: VfxRect;
  readonly points: number;
  readonly winner: "emi" | "opponent";
  readonly sfx?: VfxSfxName;
}

export interface FreezeThawCue extends VfxCueBase {
  readonly type: "freeze-thaw";
  readonly target: VfxRect;
  readonly targetKey?: string;
  readonly sfx?: VfxSfxName;
}

export type VfxCue =
  | ProjectileCue
  | FrostHitCue
  | ShieldGainCue
  | ShieldBreakCue
  | PowerPopCue
  | AuraWaveCue
  | CreatureMoveCue
  | SparkOrbCue
  | EvolveCue
  | VanishCue
  | ScoreCrystalCue
  | FreezeThawCue;

export type VfxCueType = VfxCue["type"];

/** Either a single cue or a group of cues executed in parallel. */
export type VfxStep = VfxCue | readonly VfxCue[];

export interface VfxContext {
  readonly canvasStage: CanvasStage;
  readonly domLayer: HTMLElement | null;
  readonly reducedMotion: boolean;
  readonly rects: ReadonlyMap<string, VfxRect>;
  readonly signal: AbortSignal;
  getRect(key: string): VfxRect | undefined;
  getElement(key: string): HTMLElement | null;
  playSfx(name: VfxSfxName): void;
  wait(ms: number): Promise<void>;
  trackAnimation(animation: Animation): void;
  trackElement(element: Element): void;
  onCleanup(fn: () => void): void;
}

export type VfxEffectHandler<T extends VfxCue = VfxCue> = (
  cue: T,
  ctx: VfxContext,
) => Promise<void> | void;

export interface VfxRegistry {
  register<K extends VfxCueType>(
    type: K,
    handler: VfxEffectHandler<Extract<VfxCue, { readonly type: K }>>,
  ): void;
  get<K extends VfxCueType>(
    type: K,
  ): VfxEffectHandler<Extract<VfxCue, { readonly type: K }>> | undefined;
  has(type: VfxCueType): boolean;
  types(): readonly VfxCueType[];
  clone(): VfxRegistry;
}

export interface VfxPlayback {
  readonly finished: Promise<void>;
  cancel(): void;
}

export interface VfxPlayOptions {
  readonly rects?: ReadonlyMap<string, VfxRect>;
  readonly elements?: ReadonlyMap<string, HTMLElement>;
  readonly playSfx?: (name: VfxSfxName) => void;
  readonly reducedMotion?: boolean;
  /** Cancel any in-flight playbacks before starting this one. */
  readonly interrupt?: boolean;
}

export interface VfxRunner {
  readonly canvasStage: CanvasStage;
  readonly domLayer: HTMLElement | null;
  readonly registry: VfxRegistry;
  readonly isBusy: boolean;
  readonly disposed: boolean;
  play(steps: readonly VfxStep[], options?: VfxPlayOptions): VfxPlayback;
  playParallel(cues: readonly VfxCue[], options?: VfxPlayOptions): VfxPlayback;
  cancelAll(): void;
  dispose(): void;
}

export function isVfxRect(value: VfxPoint | VfxRect): value is VfxRect {
  return "left" in value && "top" in value && "width" in value && "height" in value;
}

export function toVfxRect(rect: {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}): VfxRect {
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    right: rect.left + rect.width,
    bottom: rect.top + rect.height,
  };
}

export function rectCenter(rect: VfxRect): VfxPoint {
  return {
    x: rect.left + rect.width * 0.5,
    y: rect.top + rect.height * 0.5,
  };
}

export function resolvePoint(value: VfxPoint | VfxRect): VfxPoint {
  return isVfxRect(value) ? rectCenter(value) : value;
}
