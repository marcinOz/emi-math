import type { Event, Player } from "../engine.ts";
import { animateSafe, registerEffect, spawnFloatingLabel } from "./effects-core.ts";
import {
  rectCenter,
  toVfxRect,
  type ScoreCrystalCue,
  type VfxContext,
  type VfxCue,
  type VfxRect,
  type VfxRegistry,
  type VfxStep,
} from "./types.ts";

function markVfxCue(ctx: VfxContext, marker: string): void {
  if (!ctx.domLayer) return;
  ctx.domLayer.dataset["vfxCue"] = marker;
  ctx.onCleanup(() => {
    if (ctx.domLayer?.dataset["vfxCue"] === marker) {
      delete ctx.domLayer.dataset["vfxCue"];
    }
  });
}

export async function handleScoringCrystal(cue: ScoreCrystalCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "buff");
  markVfxCue(ctx, "score-crystal");
  const from = rectCenter(cue.from);
  const to = rectCenter(cue.to);
  const count = Math.max(1, Math.min(3, cue.points));

  if (ctx.reducedMotion) {
    await spawnFloatingLabel(cue.to, `+${cue.points}`, cue.winner === "emi" ? "buff" : "spark", ctx, {
      durationMs: 240,
    });
    return;
  }

  const flights: Promise<void>[] = [];
  for (let i = 0; i < count; i++) {
    const handle = ctx.canvasStage.spawnProjectile({
      from: { x: from.x + (i - (count - 1) / 2) * 10, y: from.y },
      to,
      style: "crystal",
      durationMs: (cue.durationMs ?? 560) + i * 40,
      arcHeight: 36 + i * 8,
      color: cue.winner === "emi" ? "#fff8d2" : "#e6d8ff",
      glowColor: cue.winner === "emi" ? "#ffd25a" : "#b596ff",
      trailKind: "sparkle",
      onImpact(pt) {
        ctx.canvasStage.burst({
          x: pt.x,
          y: pt.y,
          kind: "sparkle",
          count: 8,
          speedMin: 40,
          speedMax: 120,
        });
      },
    });
    ctx.onCleanup(() => handle.cancel());
    flights.push(handle.finished);
  }

  if (ctx.domLayer && typeof document !== "undefined") {
    const crystal = document.createElement("div");
    crystal.className = "db-fx-score-crystal";
    crystal.dataset["testid"] = "vfx-score-crystal";
    crystal.style.left = `${from.x}px`;
    crystal.style.top = `${from.y}px`;
    ctx.domLayer.append(crystal);
    ctx.trackElement(crystal);
    flights.push(
      (async () => {
        try {
          await animateSafe(
            crystal,
            [
              { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0 },
              { transform: "translate(-50%, -80%) scale(1.1)", opacity: 1, offset: 0.25 },
              {
                transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) translate(-50%, -50%) scale(0.7)`,
                opacity: 0.2,
              },
            ],
            { duration: cue.durationMs ?? 560, easing: "cubic-bezier(.2,.7,.2,1)" },
            ctx,
          );
        } finally {
          crystal.remove();
        }
      })(),
    );
  }

  await Promise.all(flights);
  await spawnFloatingLabel(cue.to, `+${cue.points}`, cue.winner === "emi" ? "buff" : "spark", ctx, {
    durationMs: 360,
  });
}

export function registerScoringEffects(registry: VfxRegistry): VfxRegistry {
  registerEffect(registry, "score-crystal", handleScoringCrystal);
  return registry;
}

export function snapshotScoreHud(root: ParentNode, rects: Map<string, VfxRect>, elements: Map<string, HTMLElement>): void {
  for (const player of ["emi", "mimi"] as const) {
    const el =
      root.querySelector<HTMLElement>(`[data-testid="score-${player}"]`) ??
      root.querySelector<HTMLElement>(player === "emi" ? ".db-player.bottom .db-score" : ".db-player:not(.bottom) .db-score");
    if (!el) continue;
    const box = el.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) continue;
    rects.set(`score:${player}`, toVfxRect(box));
    elements.set(`score:${player}`, el);
  }

  root.querySelectorAll<HTMLElement>(".db-source.db-lit").forEach((laneEl, index) => {
    const box = laneEl.getBoundingClientRect();
    if (box.width <= 0 || box.height <= 0) return;
    const key = laneEl.dataset["testid"] ? `lit:${laneEl.dataset["testid"]}` : `lit:${index}`;
    rects.set(key, toVfxRect(box));
    elements.set(key, laneEl);
  });
}

export interface BuildScoreVfxInput {
  readonly events: readonly Event[];
  readonly rects: ReadonlyMap<string, VfxRect>;
  readonly previousLightLane?: number | null;
  readonly nextLightLane?: number | null;
}

export function buildScoreVfxSteps(input: BuildScoreVfxInput): readonly VfxStep[] {
  const { events, rects } = input;
  const steps: VfxStep[] = [];
  const growCues: VfxCue[] = [];

  for (const ev of events) {
    if (ev.type !== "power-change" || ev.cause !== "grow" || ev.creatureId === undefined) continue;
    const rect = rects.get(`creature:${ev.creatureId}`);
    if (!rect) continue;
    growCues.push({
      type: "aura-wave",
      origin: rect,
      tone: "gold",
      durationMs: 280,
    });
    growCues.push({
      type: "power-pop",
      target: rect,
      targetKey: `creature:${ev.creatureId}`,
      ...(ev.delta !== undefined ? { delta: ev.delta } : {}),
      tone: "buff",
      bounce: true,
      sfx: "buff",
    });
  }
  if (growCues.length > 0) steps.push(growCues);

  const crystals: VfxCue[] = [];
  let sfxAdded = false;
  for (const ev of events) {
    if (ev.type !== "score" || ev.lane === undefined || !ev.player) continue;
    const winner: Player = ev.player;
    const laneRect =
      rects.get(`lane:${winner}:${ev.lane}`) ??
      rects.get(`lane:emi:${ev.lane}`) ??
      rects.get(`lane:mimi:${ev.lane}`);
    const scoreRect = rects.get(`score:${winner}`);
    if (!laneRect || !scoreRect) continue;
    const points = Number(ev.message ?? "1") || 1;
    crystals.push({
      type: "score-crystal",
      from: laneRect,
      to: scoreRect,
      points,
      winner: winner === "emi" ? "emi" : "opponent",
      durationMs: 560,
      ...(!sfxAdded ? { sfx: "buff" as const } : {}),
    });
    sfxAdded = true;
  }
  if (crystals.length > 0) steps.push(crystals);

  return steps;
}

export async function playLightLaneShift(
  root: ParentNode,
  fromLane: number | null | undefined,
  toLane: number | null | undefined,
  reducedMotion: boolean,
): Promise<void> {
  if (toLane === null || toLane === undefined) return;
  if (typeof document === "undefined") return;
  const toEl = root.querySelector<HTMLElement>(`[data-testid="lane-emi-${toLane}"]`);
  if (!toEl) return;
  const to = toVfxRect(toEl.getBoundingClientRect());
  const fromEl =
    fromLane === null || fromLane === undefined
      ? null
      : root.querySelector<HTMLElement>(`[data-testid="lane-emi-${fromLane}"]`);
  const from = fromEl ? toVfxRect(fromEl.getBoundingClientRect()) : null;
  const layer = document.querySelector<HTMLElement>(".db-fx-dom");
  if (!layer) return;

  const beam = document.createElement("div");
  beam.className = "db-fx-light-beam";
  beam.dataset["testid"] = "vfx-light-beam";
  const start = from ?? to;
  beam.style.left = `${start.left + start.width * 0.5}px`;
  beam.style.top = `${start.top}px`;
  beam.style.width = `${Math.max(36, start.width * 0.42)}px`;
  beam.style.height = `${Math.max(48, start.height + 18)}px`;
  layer.append(beam);
  layer.dataset["vfxCue"] = "light-beam";
  try {
    if (reducedMotion || !from) {
      beam.style.opacity = "0.85";
      await new Promise((resolve) => setTimeout(resolve, 160));
      return;
    }
    const dx = to.left - from.left;
    const animation = beam.animate(
      [
        { transform: "translate(-50%, -8%) scaleY(0.7)", opacity: 0 },
        { transform: "translate(-50%, 0%) scaleY(1)", opacity: 0.95, offset: 0.28 },
        { transform: `translate(calc(-50% + ${dx}px), 0%) scaleY(1)`, opacity: 0.9, offset: 0.78 },
        { transform: `translate(calc(-50% + ${dx}px), 6%) scaleY(0.92)`, opacity: 0 },
      ],
      { duration: 420, easing: "ease-in-out", fill: "both" },
    );
    await animation.finished.catch(() => undefined);
  } finally {
    beam.remove();
    if (layer.dataset["vfxCue"] === "light-beam") delete layer.dataset["vfxCue"];
  }
}
