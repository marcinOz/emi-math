import type { Action, CardId, Event, Player, State } from "../engine.ts";
import { cardStats } from "../engine.ts";
import {
  animateSafe,
  bounceElement,
  createCoreRegistry,
  formatSignedPower,
  registerEffect,
  shakeElement,
  spawnFloatingLabel,
  spawnRingOverlay,
} from "./effects-core.ts";
import { enrichPostCommitAbilitySteps, snapshotEmptySlots } from "./effects-abilities.ts";
import { snapshotScoreHud } from "./effects-scoring.ts";
import {
  rectCenter,
  resolvePoint,
  toVfxRect,
  type FrostHitCue,
  type ProjectileCue,
  type ShieldBreakCue,
  type ShieldGainCue,
  type VanishCue,
  type VfxContext,
  type VfxCue,
  type VfxRect,
  type VfxRegistry,
  type VfxStep,
} from "./types.ts";
import { registerAbilityEffects } from "./effects-abilities.ts";
import { registerScoringEffects } from "./effects-scoring.ts";

const SVG_NS = "http://www.w3.org/2000/svg";
const PLAYERS: readonly Player[] = ["emi", "mimi"];

export interface BoardGeometrySnapshot {
  readonly rects: Map<string, VfxRect>;
  readonly elements: Map<string, HTMLElement>;
}

/**
 * Snapshot creature slot & lane coordinates before or after `render()`.
 * Mirrors `ensureCreatureIds` in `engine.ts` without mutating `state`, so even
 * legacy saves or test fixtures lacking `instanceId` map deterministically to
 * the `creatureId` values emitted by `reduceDuel`.
 */
export function snapshotBoardGeometry(
  state: State,
  root: ParentNode,
  pendingPlay?: { readonly action: Extract<Action, { readonly type: "play" }>; readonly events: readonly Event[] },
): BoardGeometrySnapshot {
  const rects = new Map<string, VfxRect>();
  const elements = new Map<string, HTMLElement>();

  let maxId = 0;
  for (const p of PLAYERS) {
    for (const lane of state.players[p].lanes) {
      for (const c of lane) {
        if (c.instanceId !== undefined && c.instanceId > maxId) {
          maxId = c.instanceId;
        }
      }
    }
  }
  for (const snap of state.history) {
    for (const p of PLAYERS) {
      for (const lane of snap.players[p].lanes) {
        for (const c of lane) {
          if (c.instanceId !== undefined && c.instanceId > maxId) {
            maxId = c.instanceId;
          }
        }
      }
    }
    if (snap.nextCreatureId !== undefined && snap.nextCreatureId - 1 > maxId) {
      maxId = snap.nextCreatureId - 1;
    }
  }

  let nextId = Math.max(state.nextCreatureId ?? 1, maxId + 1);
  for (const p of PLAYERS) {
    state.players[p].lanes.forEach((lane, l) => {
      const laneEl = root.querySelector<HTMLElement>(`[data-testid="lane-${p}-${l}"]`);
      if (laneEl) {
        const box = laneEl.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          rects.set(`lane:${p}:${l}`, toVfxRect(box));
          elements.set(`lane:${p}:${l}`, laneEl);
        }
      }
      lane.forEach((creature, index) => {
        const id = creature.instanceId ?? nextId++;
        const slotEl = root.querySelector<HTMLElement>(`[data-testid="slot-${p}-${l}-${index}"]`);
        if (slotEl) {
          const box = slotEl.getBoundingClientRect();
          if (box.width > 0 && box.height > 0) {
            const key = `creature:${id}`;
            rects.set(key, toVfxRect(box));
            elements.set(key, slotEl);
          }
        }
      });
    });
  }

  if (pendingPlay) {
    const playEvent = pendingPlay.events.find(
      (e) => e.type === "play" && e.creatureId !== undefined,
    );
    if (playEvent?.creatureId !== undefined) {
      const p = pendingPlay.action.player;
      const l = pendingPlay.action.lane;
      const newIndex = state.players[p].lanes[l]?.length ?? 0;
      const slotEl = root.querySelector<HTMLElement>(`[data-testid="slot-${p}-${l}-${newIndex}"]`);
      if (slotEl) {
        const box = slotEl.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          const key = `creature:${playEvent.creatureId}`;
          rects.set(key, toVfxRect(box));
          elements.set(key, slotEl);
        }
      }
    }
  }

  snapshotEmptySlots(state, root, rects, elements);
  snapshotScoreHud(root, rects, elements);
  return { rects, elements };
}

export interface PlayVfxPlan {
  readonly preCommitSteps: readonly VfxStep[];
  readonly postCommitEvents: readonly Event[];
}

export interface BuildPlayVfxInput {
  readonly action: Extract<Action, { readonly type: "play" }>;
  readonly card: CardId;
  readonly events: readonly Event[];
  readonly originRect: VfxRect | null;
  readonly rects: ReadonlyMap<string, VfxRect>;
}

/**
 * Translate rich engine events from a `play` action into choreographed VFX steps.
 * Pre-commit steps run while targets still occupy their pre-action slots (spells,
 * shield breaks, frost hits, vanish). Post-commit events run on the freshly rendered
 * board once newly summoned creatures exist in the DOM (e.g. shield-gain inflation).
 */
export function buildPlayVfxPlan(input: BuildPlayVfxInput): PlayVfxPlan {
  const { action, card, events, originRect, rects } = input;
  const isSpell = cardStats(card).power === undefined;
  const preCommitSteps: VfxStep[] = [];
  const postCommitEvents: Event[] = [];

  const creatureRect = (id: number | undefined): VfxRect | undefined =>
    id !== undefined ? rects.get(`creature:${id}`) : undefined;
  const creatureKey = (id: number | undefined): string | undefined =>
    id !== undefined ? `creature:${id}` : undefined;

  if (isSpell) {
    const originPoint = originRect ? rectCenter(originRect) : undefined;
    const shieldBreaks = events.filter((e) => e.type === "shield-break");
    const removedEvents = events.filter((e) => e.type === "removed");
    const shieldGains = events.filter((e) => e.type === "shield-gain");
    const primaryPowerChanges = events.filter(
      (e) =>
        e.type === "power-change" &&
        e.cause !== "magic" &&
        !(card === "snowflake" && e.cause === "boost"),
    );
    const reactionBoosts = events.filter(
      (e) =>
        e.type === "power-change" &&
        (e.cause === "magic" || (card === "snowflake" && e.cause === "boost")),
    );
    const reactionSparks = events.filter((e) => e.type === "spark-create");
    const evolveEvents = events.filter((e) => e.type === "evolve");

    if (card === "snowflake") {
      const targetEvent = shieldBreaks[0] ?? primaryPowerChanges[0];
      const targetRect = creatureRect(targetEvent?.creatureId);
      const targetKey = creatureKey(targetEvent?.creatureId);
      const blocked = shieldBreaks.length > 0;

      if (originRect && targetRect) {
        const bubbleOffset = Math.round(Math.max(targetRect.width, targetRect.height) * 0.46);
        preCommitSteps.push({
          type: "projectile",
          style: "snowball",
          from: originRect,
          to: targetRect,
          durationMs: 390,
          radius: 16,
          peakScale: 1.38,
          trailKind: "snow",
          trailIntervalMs: 14,
          ...(blocked ? { impactOffset: bubbleOffset, bounceBack: true } : {}),
          sfx: "snowball-throw",
        });
      }

      if (targetRect && blocked) {
        preCommitSteps.push({
          type: "shield-break",
          target: targetRect,
          ...(targetKey ? { targetKey } : {}),
          ...(originPoint ? { impactFrom: originPoint } : {}),
          label: "Tarcza ochroniła!",
          sfx: "shield-pop",
        });
      } else if (targetRect) {
        const delta = primaryPowerChanges[0]?.delta ?? -2;
        const willRemove = removedEvents.some((e) => e.creatureId === targetEvent?.creatureId);
        preCommitSteps.push({
          type: "frost-hit",
          target: targetRect,
          ...(targetKey ? { targetKey } : {}),
          delta,
          freeze: true,
          intensity: "heavy",
          durationMs: willRemove ? 430 : 540,
          sfx: "frost-hit",
        });
        if (willRemove) {
          preCommitSteps.push({
            type: "vanish",
            target: targetRect,
            ...(targetKey ? { targetKey } : {}),
            cause: "frost",
            durationMs: 280,
            sfx: "vanish",
          });
        }
      }
    } else if (card === "piorko") {
      const gain = shieldGains[0];
      const targetRect = creatureRect(gain?.creatureId);
      const targetKey = creatureKey(gain?.creatureId);
      if (originRect && targetRect) {
        preCommitSteps.push({
          type: "projectile",
          style: "feather",
          from: originRect,
          to: targetRect,
          durationMs: 340,
          radius: 13,
          trailKind: "goldShard",
          sfx: "card-play",
        });
      }
      if (targetRect) {
        preCommitSteps.push({
          type: "shield-gain",
          target: targetRect,
          ...(targetKey ? { targetKey } : {}),
          cause: "feather",
          label: "Złota Tarcza!",
          durationMs: 360,
          sfx: "shield-gain",
        });
      }
    } else if (card === "cake") {
      const flightCues: VfxCue[] = [];
      const aggregated = new Map<number, { rect: VfxRect; key: string; delta: number }>();

      primaryPowerChanges.forEach((ev, idx) => {
        const rect = creatureRect(ev.creatureId);
        const key = creatureKey(ev.creatureId);
        if (!rect || !key || ev.creatureId === undefined) return;
        if (originRect) {
          flightCues.push({
            type: "projectile",
            style: "cake",
            from: originRect,
            to: rect,
            delayMs: idx * 80,
            durationMs: 280,
            trailKind: "sparkle",
            ...(idx === 0 ? { sfx: "card-play" as const } : {}),
          });
        }
        const entry = aggregated.get(ev.creatureId);
        if (entry) {
          entry.delta += ev.delta ?? 1;
        } else {
          aggregated.set(ev.creatureId, { rect, key, delta: ev.delta ?? 1 });
        }
      });

      if (flightCues.length > 0) {
        preCommitSteps.push(flightCues);
      }

      const impactCues: VfxCue[] = [];
      let sfxAdded = false;
      for (const { rect, key, delta } of aggregated.values()) {
        impactCues.push({
          type: "aura-wave",
          origin: rect,
          tone: "rose",
          durationMs: 340,
        });
        impactCues.push({
          type: "power-pop",
          target: rect,
          targetKey: key,
          delta,
          tone: "buff",
          bounce: true,
          ...(!sfxAdded ? { sfx: "buff" as const } : {}),
        });
        sfxAdded = true;
      }
      if (impactCues.length > 0) {
        preCommitSteps.push(impactCues);
      }
    } else {
      // apple, mirror, or any future single-target buff spell
      const ev = primaryPowerChanges[0];
      const targetRect = creatureRect(ev?.creatureId);
      const targetKey = creatureKey(ev?.creatureId);
      const style = card === "apple" ? "apple" : card === "mirror" ? "mirror" : "magic";
      const waveTone = card === "apple" ? "rose" : "magic";

      if (originRect && targetRect) {
        preCommitSteps.push({
          type: "projectile",
          style,
          from: originRect,
          to: targetRect,
          durationMs: 330,
          sfx: "card-play",
        });
      }
      if (targetRect && ev) {
        preCommitSteps.push([
          {
            type: "aura-wave",
            origin: targetRect,
            tone: waveTone,
            durationMs: 340,
          },
          {
            type: "power-pop",
            target: targetRect,
            ...(targetKey ? { targetKey } : {}),
            ...(ev.delta !== undefined ? { delta: ev.delta } : {}),
            tone: "buff",
            bounce: true,
            sfx: "buff",
          },
        ]);
      }
    }

    const secondaryCues: VfxCue[] = [];
    for (const ev of reactionBoosts) {
      const rect = creatureRect(ev.creatureId);
      const key = creatureKey(ev.creatureId);
      if (!rect) continue;
      if (ev.cause === "magic") {
        secondaryCues.push({
          type: "aura-wave",
          origin: rect,
          ...(originRect ? { targets: [originRect] } : {}),
          tone: "magic",
          durationMs: 340,
        });
      }
      secondaryCues.push({
        type: "power-pop",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        ...(ev.delta !== undefined ? { delta: ev.delta } : {}),
        tone: "buff",
        bounce: true,
        sfx: "buff",
      });
    }
    for (const ev of reactionSparks) {
      const laneRect = ev.player && ev.lane !== undefined
        ? rects.get(`lane:${ev.player}:${ev.lane}`)
        : undefined;
      if (!laneRect) continue;
      secondaryCues.push({
        type: "spark-orb",
        mode: "create",
        from: laneRect,
        sfx: "spark",
      });
    }
    if (secondaryCues.length > 0) {
      preCommitSteps.push(secondaryCues);
    }
    for (const ev of evolveEvents) {
      postCommitEvents.push(ev);
    }
  } else {
    // Creature play: enemy `weaken` effects run pre-commit while enemies remain in DOM;
    // ally/self shield-gain, boosts, sparks, and evolutions run post-commit on the newly rendered slot.
    const enemy: Player = action.player === "emi" ? "mimi" : "emi";
    const weakenBreaks = events.filter((e) => e.type === "shield-break" && e.cause === "weaken");
    const weakenHits = events.filter((e) => e.type === "power-change" && e.cause === "weaken");
    const weakenRemovals = events.filter((e) => e.type === "removed" && e.cause === "weaken");
    const weakenKasztanek = events.filter(
      (e) => e.type === "power-change" && e.cause === "boost" && e.player === enemy,
    );

    if (weakenBreaks.length > 0 || weakenHits.length > 0) {
      const enemyLaneRect = rects.get(`lane:${enemy}:${action.lane}`);
      const ownLaneRect = rects.get(`lane:${action.player}:${action.lane}`);
      const playEv = events.find((e) => e.type === "play" && e.creatureId !== undefined);
      const origin = creatureRect(playEv?.creatureId) ?? ownLaneRect ?? enemyLaneRect;

      if (origin && enemyLaneRect) {
        preCommitSteps.push({
          type: "aura-wave",
          origin,
          laneRect: enemyLaneRect,
          tone: "frost",
          direction: "sweep",
          durationMs: 320,
          sfx: "snowball-throw",
        });
      }

      const impactCues: VfxCue[] = [];
      const originPt = origin ? rectCenter(origin) : undefined;
      for (const brk of weakenBreaks) {
        const rect = creatureRect(brk.creatureId);
        const key = creatureKey(brk.creatureId);
        if (!rect) continue;
        impactCues.push({
          type: "shield-break",
          target: rect,
          ...(key ? { targetKey: key } : {}),
          ...(originPt ? { impactFrom: originPt } : {}),
          label: "Tarcza ochroniła!",
          sfx: "shield-pop",
        });
      }
      for (const hit of weakenHits) {
        const rect = creatureRect(hit.creatureId);
        const key = creatureKey(hit.creatureId);
        if (!rect) continue;
        impactCues.push({
          type: "frost-hit",
          target: rect,
          ...(key ? { targetKey: key } : {}),
          delta: hit.delta ?? -1,
          freeze: true,
          intensity: "normal",
          durationMs: 420,
          sfx: "frost-hit",
        });
      }
      if (impactCues.length > 0) {
        preCommitSteps.push(impactCues);
      }

      if (weakenKasztanek.length > 0) {
        const kaszCues: VfxCue[] = [];
        for (const ev of weakenKasztanek) {
          const rect = creatureRect(ev.creatureId);
          const key = creatureKey(ev.creatureId);
          if (!rect) continue;
          kaszCues.push({
            type: "power-pop",
            target: rect,
            ...(key ? { targetKey: key } : {}),
            ...(ev.delta !== undefined ? { delta: ev.delta } : {}),
            tone: "buff",
            bounce: true,
            sfx: "buff",
          });
        }
        if (kaszCues.length > 0) preCommitSteps.push(kaszCues);
      }

      if (weakenRemovals.length > 0) {
        const vanishCues: VfxCue[] = [];
        for (const rem of weakenRemovals) {
          const rect = creatureRect(rem.creatureId);
          const key = creatureKey(rem.creatureId);
          if (!rect) continue;
          vanishCues.push({
            type: "vanish",
            target: rect,
            ...(key ? { targetKey: key } : {}),
            cause: "weaken",
            durationMs: 260,
            sfx: "vanish",
          });
        }
        if (vanishCues.length > 0) preCommitSteps.push(vanishCues);
      }
    }

    for (const ev of events) {
      if (
        ev.type === "play" ||
        ev.type === "shield-gain" ||
        ev.type === "evolve" ||
        ev.type === "spark-create" ||
        ev.type === "spark-consume" ||
        (ev.type === "power-change" && ev.cause !== "weaken" && ev.player === action.player)
      ) {
        postCommitEvents.push(ev);
      }
    }
  }

  return { preCommitSteps, postCommitEvents };
}

/**
 * Build post-commit VFX steps after `commitAction()` has rendered newly created
 * creatures and shields into the DOM.
 */
export function buildPostCommitSteps(
  events: readonly Event[],
  rects: ReadonlyMap<string, VfxRect>,
): readonly VfxStep[] {
  if (events.length === 0) return [];
  const cues: VfxCue[] = [];
  let buffSfxAdded = false;
  let shieldSfxAdded = false;

  for (const ev of events) {
    const key = ev.creatureId !== undefined ? `creature:${ev.creatureId}` : undefined;
    const rect = key ? rects.get(key) : undefined;

    if (ev.type === "shield-gain" && rect) {
      cues.push({
        type: "shield-gain",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        cause: ev.cause === "piorko" ? "feather" : "play",
        durationMs: 340,
        ...(!shieldSfxAdded ? { sfx: "shield-gain" as const } : {}),
      });
      shieldSfxAdded = true;
    } else if (ev.type === "power-change" && rect && ev.delta && ev.delta > 0) {
      cues.push({
        type: "power-pop",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        delta: ev.delta,
        tone: ev.cause === "spark" ? "spark" : "buff",
        bounce: true,
        ...(!buffSfxAdded ? { sfx: "buff" as const } : {}),
      });
      buffSfxAdded = true;
    } else if (ev.type === "evolve" && rect) {
      cues.push({
        type: "evolve",
        target: rect,
        ...(key ? { targetKey: key } : {}),
        ...(ev.stage !== undefined ? { stage: ev.stage } : {}),
        label: ev.stage === 2 ? "Złoty Smok!" : "Ewolucja!",
        sfx: "evolve",
      });
    } else if (ev.type === "spark-create" && ev.player && ev.lane !== undefined) {
      const laneRect = rects.get(`lane:${ev.player}:${ev.lane}`);
      if (laneRect) {
        cues.push({
          type: "spark-orb",
          mode: "create",
          from: laneRect,
          sfx: "spark",
        });
      }
    } else if (ev.type === "spark-consume" && ev.player && ev.lane !== undefined) {
      const laneRect = rects.get(`lane:${ev.player}:${ev.lane}`);
      if (laneRect) {
        cues.push({
          type: "spark-orb",
          mode: "consume",
          from: laneRect,
          ...(rect ? { to: rect } : {}),
          sfx: "spark",
        });
      }
    }
  }

  const base = cues.length > 0 ? [cues] : [];
  return enrichPostCommitAbilitySteps(events, rects, base);
}

/** Rich inline SVG golden fracture grid + bright core burst for `shield-break`. */
function createGoldenFractureOverlay(rect: VfxRect): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const center = rectCenter(rect);
  const width = Math.max(58, rect.width + 18);
  const height = Math.max(58, rect.height + 18);

  const wrapper = document.createElement("div");
  wrapper.className = "db-fx-shield-crack";
  wrapper.dataset["testid"] = "vfx-shield-crack";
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
  ring.setAttribute("fill", "rgba(255, 232, 134, 0.42)");
  ring.setAttribute("stroke", "#ffdf6e");
  ring.setAttribute("stroke-width", "4.8");
  svg.append(ring);

  const crackPaths = [
    "M50 50 L36 30 L21 12 M36 30 L13 26",
    "M50 50 L66 32 L82 15 M66 32 L89 39",
    "M50 50 L70 62 L87 76 M70 62 L75 90",
    "M50 50 L31 65 L15 81 M31 65 L10 59",
    "M50 50 L50 8 M50 50 L48 92",
    "M22 44 L36 30 L66 32 L80 54 L66 74 L31 65 Z",
  ];
  // Dark amber contrast halo underneath so golden cracks stay unmistakable over light art.
  for (const d of crackPaths) {
    const shadow = document.createElementNS(SVG_NS, "path");
    shadow.setAttribute("d", d);
    shadow.setAttribute("fill", "none");
    shadow.setAttribute("stroke", "rgba(110, 58, 0, 0.85)");
    shadow.setAttribute("stroke-width", "6.2");
    shadow.setAttribute("stroke-linecap", "round");
    shadow.setAttribute("stroke-linejoin", "round");
    svg.append(shadow);
  }
  for (const d of crackPaths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#fffce8");
    path.setAttribute("stroke-width", "3.2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
  }

  const core = document.createElementNS(SVG_NS, "circle");
  core.setAttribute("cx", "50");
  core.setAttribute("cy", "50");
  core.setAttribute("r", "11");
  core.setAttribute("fill", "rgba(255, 253, 224, 0.96)");
  core.setAttribute("stroke", "#ffb82e");
  core.setAttribute("stroke-width", "2.5");
  svg.append(core);

  wrapper.append(svg);
  return wrapper;
}

/** Rich inline SVG icicle crown + corner frost crystal facets for `frost-hit`. */
function createFrozenShellOverlay(rect: VfxRect): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const center = rectCenter(rect);
  const el = document.createElement("div");
  el.className = "db-fx-frost-hit";
  el.dataset["testid"] = "vfx-frost-hit";
  el.style.left = `${center.x}px`;
  el.style.top = `${center.y}px`;
  el.style.width = `${Math.max(46, rect.width + 8)}px`;
  el.style.height = `${Math.max(46, rect.height + 8)}px`;

  const icicleSvg = document.createElementNS(SVG_NS, "svg");
  icicleSvg.setAttribute("class", "db-fx-icicles");
  icicleSvg.setAttribute("viewBox", "0 0 100 40");
  icicleSvg.setAttribute("preserveAspectRatio", "none");
  icicleSvg.setAttribute("aria-hidden", "true");

  const icicleBody = document.createElementNS(SVG_NS, "path");
  icicleBody.setAttribute(
    "d",
    "M0 0 H100 V10 L93 29 L85 11 L75 35 L66 10 L55 38 L44 11 L33 32 L23 11 L12 27 L4 10 L0 12 Z",
  );
  icicleBody.setAttribute("fill", "rgba(226, 252, 255, 0.94)");
  icicleBody.setAttribute("stroke", "#7ee0ff");
  icicleBody.setAttribute("stroke-width", "1.6");
  icicleBody.setAttribute("stroke-linejoin", "round");
  icicleSvg.append(icicleBody);

  const highlight = document.createElementNS(SVG_NS, "path");
  highlight.setAttribute("d", "M12 4 L12 21 M33 4 L33 25 M55 4 L55 30 M75 4 L75 27 M93 4 L93 22");
  highlight.setAttribute("stroke", "#ffffff");
  highlight.setAttribute("stroke-width", "1.4");
  highlight.setAttribute("stroke-linecap", "round");
  icicleSvg.append(highlight);
  el.append(icicleSvg);

  const crystalSvg = document.createElementNS(SVG_NS, "svg");
  crystalSvg.setAttribute("class", "db-fx-frost-crystals");
  crystalSvg.setAttribute("viewBox", "0 0 100 100");
  crystalSvg.setAttribute("aria-hidden", "true");

  const facets = [
    "M4 96 L4 74 L16 84 L26 96 Z",
    "M96 96 L96 74 L84 84 L74 96 Z",
    "M14 58 L22 50 L14 42 L6 50 Z",
    "M86 58 L94 50 L86 42 L78 50 Z",
  ];
  for (const d of facets) {
    const poly = document.createElementNS(SVG_NS, "path");
    poly.setAttribute("d", d);
    poly.setAttribute("fill", "rgba(220, 250, 255, 0.65)");
    poly.setAttribute("stroke", "#a2ecff");
    poly.setAttribute("stroke-width", "1.4");
    crystalSvg.append(poly);
  }

  // Subtle central frost star etched across the ice plate
  const star = document.createElementNS(SVG_NS, "path");
  star.setAttribute("d", "M50 38 V66 M38 45 L62 59 M62 45 L38 59");
  star.setAttribute("stroke", "rgba(255, 255, 255, 0.72)");
  star.setAttribute("stroke-width", "2");
  star.setAttribute("stroke-linecap", "round");
  crystalSvg.append(star);

  el.append(crystalSvg);
  return el;
}

async function handleFlagshipProjectile(cue: ProjectileCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  const from = resolvePoint(cue.from);
  const to = resolvePoint(cue.to);

  if (ctx.domLayer) {
    const marker = `projectile:${cue.style}`;
    ctx.domLayer.dataset["vfxCue"] = marker;
    ctx.onCleanup(() => {
      if (ctx.domLayer?.dataset["vfxCue"] === marker) {
        delete ctx.domLayer.dataset["vfxCue"];
      }
    });
  }

  if (!ctx.reducedMotion) {
    if (cue.style === "snowball") {
      ctx.canvasStage.burst({
        x: from.x,
        y: from.y,
        kind: "snow",
        count: 6,
        spreadRadius: 10,
        speedMin: 24,
        speedMax: 80,
        lifeMinMs: 180,
        lifeMaxMs: 340,
      });
    } else if (cue.style === "feather") {
      ctx.canvasStage.burst({
        x: from.x,
        y: from.y,
        kind: "sparkle",
        count: 6,
        spreadRadius: 10,
        speedMin: 25,
        speedMax: 85,
      });
    }
  }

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
    ...(cue.style === "snowball" ? { trailCount: 2 } : {}),
    ...(cue.impactOffset !== undefined ? { impactOffset: cue.impactOffset } : {}),
    ...(cue.bounceBack !== undefined ? { bounceBack: cue.bounceBack } : {}),
    ...(cue.color !== undefined ? { color: cue.color } : {}),
    ...(cue.glowColor !== undefined ? { glowColor: cue.glowColor } : {}),
  });
  ctx.onCleanup(() => handle.cancel());
  await handle.finished;
  if (ctx.domLayer?.dataset["vfxCue"] === `projectile:${cue.style}`) {
    delete ctx.domLayer.dataset["vfxCue"];
  }
}

/** Clamp a target rect horizontally so wide floating badges stay inside the viewport. */
function clampLabelRect(rect: VfxRect, text: string, ctx: VfxContext): VfxRect {
  const layerWidth = ctx.domLayer?.clientWidth ?? 0;
  if (layerWidth <= 0) return rect;
  const approxHalfWidth = Math.min(layerWidth * 0.42, Math.max(28, text.length * 4.5 + 16));
  const centerX = rect.left + rect.width / 2;
  const clampedCenterX = Math.max(
    approxHalfWidth,
    Math.min(layerWidth - approxHalfWidth, centerX),
  );
  if (Math.abs(clampedCenterX - centerX) < 1) return rect;
  return {
    ...rect,
    left: clampedCenterX - rect.width / 2,
  };
}

async function handleFlagshipShieldBreak(cue: ShieldBreakCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  const bubbleEl = targetEl?.querySelector<HTMLElement>(".db-shield-bubble") ?? null;

  // Phase 1: Golden fracture grid flashes on the bubble surface (~230 ms) so cracks are unmistakable.
  const crack = ctx.domLayer ? createGoldenFractureOverlay(rect) : null;
  if (crack && ctx.domLayer) {
    ctx.domLayer.append(crack);
    ctx.trackElement(crack);
    try {
      if (ctx.reducedMotion) {
        crack.style.opacity = "0.95";
        ctx.playSfx(cue.sfx ?? "shield-pop");
        await ctx.wait(240);
      } else {
        await animateSafe(
          crack,
          [
            { transform: "translate(-50%, -50%) scale(0.95)", opacity: 0.98 },
            { transform: "translate(-50%, -50%) scale(1.06)", opacity: 1, offset: 0.78 },
            { transform: "translate(-50%, -50%) scale(1.22)", opacity: 0 },
          ],
          { duration: 230, easing: "ease-out" },
          ctx,
        );
      }
    } finally {
      crack.remove();
    }
  } else {
    ctx.playSfx(cue.sfx ?? "shield-pop");
  }

  if (ctx.signal.aborted) return;

  // Phase 2: POP! Hide the bubble, burst ~26 golden bubbles & shards, bounce creature happily.
  if (!ctx.reducedMotion) {
    ctx.playSfx(cue.sfx ?? "shield-pop");
  }
  if (bubbleEl) {
    bubbleEl.classList.add("db-shield-bubble--popped");
    ctx.onCleanup(() => bubbleEl.classList.remove("db-shield-bubble--popped"));
  }

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldBubble",
      count: 14,
      spreadRadius: Math.min(rect.width * 0.44, 28),
      speedMin: 60,
      speedMax: 185,
      sizeMin: 7,
      sizeMax: 14,
      lifeMinMs: 420,
      lifeMaxMs: 720,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldShard",
      count: 12,
      spreadRadius: Math.min(rect.width * 0.38, 24),
      speedMin: 90,
      speedMax: 220,
      sizeMin: 6,
      sizeMax: 12,
      lifeMinMs: 360,
      lifeMaxMs: 640,
    });
    if (cue.impactFrom) {
      const impactAngle = Math.atan2(cue.impactFrom.y - center.y, cue.impactFrom.x - center.x);
      ctx.canvasStage.burst({
        x: center.x,
        y: center.y,
        kind: "goldShard",
        count: 4,
        angleMin: impactAngle - 0.65,
        angleMax: impactAngle + 0.65,
        speedMin: 110,
        speedMax: 225,
        sizeMin: 6,
        sizeMax: 11,
        lifeMinMs: 360,
        lifeMaxMs: 600,
      });
    }
  }

  const tasks: Promise<void>[] = [];
  if (!ctx.reducedMotion) {
    tasks.push(spawnRingOverlay(rect, "db-fx-shield-pop-ring", ctx, 380));
  }
  if (targetEl) {
    tasks.push(bounceElement(targetEl, ctx, { peakScale: 1.09, durationMs: 280 }));
  }
  const label = cue.label ?? "Tarcza ochroniła!";
  tasks.push(
    spawnFloatingLabel(clampLabelRect(rect, label, ctx), label, "shield", ctx, {
      durationMs: cue.durationMs ?? (ctx.reducedMotion ? 240 : 600),
    }),
  );
  await Promise.all(tasks);
}

async function handleFlagshipFrostHit(cue: FrostHitCue, ctx: VfxContext): Promise<void> {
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
      count: heavy ? 14 : 8,
      spreadRadius: Math.min(rect.width * 0.28, 18),
      speedMin: 75,
      speedMax: heavy ? 200 : 145,
      lifeMinMs: 280,
      lifeMaxMs: 540,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "snow",
      count: heavy ? 12 : 7,
      spreadRadius: Math.min(rect.width * 0.34, 22),
      speedMin: 35,
      speedMax: 130,
      lifeMinMs: 300,
      lifeMaxMs: 580,
    });
  }

  const tasks: Promise<void>[] = [];
  if (!ctx.reducedMotion) {
    tasks.push(spawnRingOverlay(rect, "db-fx-frost-flash", ctx, 320));
  }

  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  if (targetEl) {
    tasks.push(shakeElement(targetEl, ctx, { amplitudePx: heavy ? 4.5 : 3.2, durationMs: 260 }));
  }

  const overlay = ctx.domLayer ? createFrozenShellOverlay(rect) : null;
  if (overlay && ctx.domLayer) {
    ctx.domLayer.append(overlay);
    ctx.trackElement(overlay);
    const duration = cue.durationMs ?? (heavy ? 540 : 420);
    tasks.push(
      (async () => {
        try {
          if (ctx.reducedMotion) {
            overlay.style.opacity = "0.92";
            await ctx.wait(Math.min(duration, 260));
          } else {
            await animateSafe(
              overlay,
              [
                { transform: "translate(-50%, -50%) scale(0.82)", opacity: 0 },
                { transform: "translate(-50%, -50%) scale(1.04)", opacity: 1, offset: 0.16 },
                { transform: "translate(-50%, -50%) scale(1)", opacity: 0.96, offset: 0.78 },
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
    tasks.push(
      spawnFloatingLabel(rect, label, "frost", ctx, {
        durationMs: ctx.reducedMotion ? 240 : 500,
      }),
    );
  }

  if (tasks.length === 0) {
    await ctx.wait(ctx.reducedMotion ? 80 : 180);
  } else {
    await Promise.all(tasks);
  }
}

async function handleFlagshipShieldGain(cue: ShieldGainCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  if (cue.sfx) ctx.playSfx(cue.sfx);
  else ctx.playSfx("shield-gain");

  const rect = (cue.targetKey ? ctx.getRect(cue.targetKey) : undefined) ?? cue.target;
  const center = rectCenter(rect);
  const targetEl = cue.targetKey ? ctx.getElement(cue.targetKey) : null;
  const existingBubble = targetEl?.querySelector<HTMLElement>(".db-shield-bubble") ?? null;

  if (!ctx.reducedMotion) {
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "goldBubble",
      count: 8,
      spreadRadius: Math.min(rect.width * 0.36, 22),
      speedMin: 28,
      speedMax: 85,
    });
    ctx.canvasStage.burst({
      x: center.x,
      y: center.y,
      kind: "sparkle",
      count: 10,
      spreadRadius: Math.min(rect.width * 0.38, 24),
      speedMin: 35,
      speedMax: 105,
    });
    if (cue.cause === "feather") {
      ctx.canvasStage.burst({
        x: center.x,
        y: center.y,
        kind: "goldShard",
        count: 6,
        spreadRadius: 16,
        speedMin: 30,
        speedMax: 90,
      });
    }
  }

  const tasks: Promise<void>[] = [];
  const duration = cue.durationMs ?? 340;

  if (existingBubble && !ctx.reducedMotion) {
    tasks.push(
      animateSafe(
        existingBubble,
        [
          { transform: "scale(0.2)", opacity: 0 },
          { transform: "scale(1.16)", opacity: 1, offset: 0.62 },
          { transform: "scale(0.96)", opacity: 1, offset: 0.84 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration, easing: "cubic-bezier(.22, 1, .36, 1)" },
        ctx,
      ),
    );
    tasks.push(spawnRingOverlay(rect, "db-fx-wave db-fx-wave--gold", ctx, 320));
  } else if (ctx.domLayer && typeof document !== "undefined") {
    const bubble = document.createElement("div");
    bubble.className = "db-fx-shield-inflate";
    bubble.dataset["testid"] = "vfx-shield-inflate";
    bubble.style.left = `${center.x}px`;
    bubble.style.top = `${center.y}px`;
    bubble.style.width = `${Math.max(48, rect.width + 10)}px`;
    bubble.style.height = `${Math.max(48, rect.height + 10)}px`;
    ctx.domLayer.append(bubble);
    ctx.trackElement(bubble);
    tasks.push(
      (async () => {
        try {
          if (ctx.reducedMotion) {
            bubble.style.opacity = "0.92";
            await ctx.wait(Math.min(duration, 220));
          } else {
            await animateSafe(
              bubble,
              [
                { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0 },
                { transform: "translate(-50%, -50%) scale(1.16)", opacity: 1, offset: 0.62 },
                { transform: "translate(-50%, -50%) scale(0.98)", opacity: 0.95, offset: 0.85 },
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
    tasks.push(
      spawnFloatingLabel(clampLabelRect(rect, cue.label, ctx), cue.label, "shield", ctx, {
        durationMs: ctx.reducedMotion ? 220 : 420,
      }),
    );
  }

  if (tasks.length === 0) {
    await ctx.wait(ctx.reducedMotion ? 80 : 180);
  } else {
    await Promise.all(tasks);
  }
}

async function handleFlagshipVanish(cue: VanishCue, ctx: VfxContext): Promise<void> {
  if (ctx.signal.aborted) return;
  ctx.playSfx(cue.sfx ?? "vanish");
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
      gravity: -40,
      lifeMinMs: 320,
      lifeMaxMs: 600,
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

  const duration = Math.min(cue.durationMs ?? 280, 300);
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
          { transform: "scale(1.06)", opacity: 0.55, offset: 0.35 },
          { transform: "scale(0.65) translateY(-10px)", opacity: 0 },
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
  } else {
    await Promise.all(tasks);
  }
}

/** Register P2.1 flagship frost & golden shield effects on a VFX registry. */
export function registerFrostShieldEffects(registry: VfxRegistry): VfxRegistry {
  registerEffect(registry, "projectile", handleFlagshipProjectile);
  registerEffect(registry, "shield-break", handleFlagshipShieldBreak);
  registerEffect(registry, "frost-hit", handleFlagshipFrostHit);
  registerEffect(registry, "shield-gain", handleFlagshipShieldGain);
  registerEffect(registry, "vanish", handleFlagshipVanish);
  return registry;
}

/** Create a ready-to-use VFX registry with core cues + P2.1 flagship frost & shield effects. */
export function createFrostShieldRegistry(): VfxRegistry {
  const registry = registerFrostShieldEffects(createCoreRegistry());
  // Keep P3.1 jump / spark / evolve / scoring handlers after flagship frost overrides.
  registerAbilityEffects(registry);
  registerScoringEffects(registry);
  return registry;
}
