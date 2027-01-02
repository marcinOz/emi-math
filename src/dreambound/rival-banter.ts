import type { OpponentId } from "./engine.ts";
import { OPPONENT_IDS } from "./engine.ts";

export const BANTER_MOMENTS = [
  "start",
  "intentBlocked",
  "shieldPop",
  "roundScore",
] as const;

export type BanterMoment = (typeof BANTER_MOMENTS)[number];

export type BanterEvent = {
  readonly type: string;
};

const HIDE_MS = 2600;
const VIEW_PAD = 8;
const GAP = 8;

/** Warm 2–5 word Polish lines for every rival and every banter moment. */
export const RIVAL_BANTER: Record<OpponentId, Record<BanterMoment, string>> = {
  mimi: {
    start: "Cześć, kochana Emi!",
    intentBlocked: "Oj, zmieniłam plan!",
    shieldPop: "Bańka mnie ochroniła!",
    roundScore: "Brawo, piękna runda!",
  },
  bubu: {
    start: "Miód i przyjaźń!",
    intentBlocked: "Oj, plasterek spadł!",
    shieldPop: "Miodowa bańka pękła!",
    roundScore: "Słodka runda, brawo!",
  },
  piko: {
    start: "Lecimy razem, Emi!",
    intentBlocked: "Wiatr zmienił plan!",
    shieldPop: "Hop, tarcza pękła!",
    roundScore: "Piękny lot rundy!",
  },
  yuki: {
    start: "Zimowy uśmiech dla Ciebie!",
    intentBlocked: "Oj, śnieżka minęła!",
    shieldPop: "Lód puścił tarczę!",
    roundScore: "Iskrzy się ta runda!",
  },
  nori: {
    start: "Perły witają Ciebie!",
    intentBlocked: "Fala zmyła mój plan!",
    shieldPop: "Bańka pękła, plusk!",
    roundScore: "Morze klaszcze nam!",
  },
  aura: {
    start: "Gwiazdy witają Ciebie!",
    intentBlocked: "Czar się nie udał!",
    shieldPop: "Tarcza zgasła, oj!",
    roundScore: "Magiczna runda, brawo!",
  },
  iskierka: {
    start: "Ciepły żar na start!",
    intentBlocked: "Plan poszedł w dym!",
    shieldPop: "Tarcza zgasła w żarze!",
    roundScore: "Wielki finał rundy!",
  },
  luna: {
    start: "Księżyc wita Ciebie!",
    intentBlocked: "Plan schował się!",
    shieldPop: "Srebrna tarcza pękła!",
    roundScore: "Księżyc liczy punkty!",
  },
  rudek: {
    start: "Zobaczysz mój ruch!",
    intentBlocked: "Ojej, przejrzałaś mnie!",
    shieldPop: "Oj, tarcza pękła!",
    roundScore: "Ale emocje, brawo!",
  },
  salamandra: {
    start: "Złapmy świetliki razem!",
    intentBlocked: "Ojej, iskra zgasła!",
    shieldPop: "Bańka puściła blask!",
    roundScore: "Ale blask tej rundy!",
  },
  lunetka: {
    start: "Księżyc już świeci!",
    intentBlocked: "Cichutko, plan zniknął!",
    shieldPop: "Tarcza pękła w blasku!",
    roundScore: "Światło klaszcze nam!",
  },
  wydra: {
    start: "Plusk na start!",
    intentBlocked: "Oj, prąd mnie zmylił!",
    shieldPop: "Bańka pękła, plusk!",
    roundScore: "Fajna runda, plusk!",
  },
  rosiczka: {
    start: "Rosa wita Ciebie!",
    intentBlocked: "Kropelka zmieniła plan!",
    shieldPop: "Bańka pękła jak rosa!",
    roundScore: "Rosa błyszczy, brawo!",
  },
  borsuk: {
    start: "Moja złota bańka!",
    intentBlocked: "Oj, plan się schował!",
    shieldPop: "Oj, pękła!",
    roundScore: "Twierdza klaszcze, brawo!",
  },
  kruk: {
    start: "Czas na odrobinę magii!",
    intentBlocked: "Czar się rozsypał!",
    shieldPop: "Tarcza pękła, och!",
    roundScore: "Magia rundy, brawo!",
  },
  labedz: {
    start: "Spójrz w taflę jeziora!",
    intentBlocked: "Odbicie zmieniło plan!",
    shieldPop: "Tarcza pękła w tafli!",
    roundScore: "Jezioro klaszcze nam!",
  },
  rys: {
    start: "Szybki skok przez przełęcz!",
    intentBlocked: "Oj, skok się nie udał!",
    shieldPop: "Tarcza pękła w locie!",
    roundScore: "Zwinna runda, brawo!",
  },
  strazniczka: {
    start: "Latarnia Snów budzi się!",
    intentBlocked: "Plan zgasł jak iskra!",
    shieldPop: "Tarcza pękła przy latarni!",
    roundScore: "Latarnia liczy punkty!",
  },
};

export function banterWordCount(line: string): number {
  return line
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0).length;
}

export function banterLine(opponent: string, moment: BanterMoment): string {
  const id = (OPPONENT_IDS as readonly string[]).includes(opponent)
    ? (opponent as OpponentId)
    : "mimi";
  return RIVAL_BANTER[id][moment];
}

export function banterMomentFromEvents(
  events: readonly BanterEvent[],
  scored = false,
): BanterMoment | null {
  if (events.some((event) => event.type === "intent-blocked")) return "intentBlocked";
  if (events.some((event) => event.type === "shield-break")) return "shieldPop";
  if (scored || events.some((event) => event.type === "score")) return "roundScore";
  return null;
}

interface RectLike {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}

function overlaps(a: RectLike, b: RectLike, pad = 2): boolean {
  return !(
    a.right + pad <= b.left ||
    a.left >= b.right + pad ||
    a.bottom + pad <= b.top ||
    a.top >= b.bottom + pad
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function collectForbidden(root: HTMLElement): RectLike[] {
  const nodes = root.querySelectorAll<HTMLElement>(
    [
      ".db-socket",
      "button",
      ".db-card",
      ".db-action",
      ".db-menu-orb",
      ".db-intent",
      ".db-tool-orb",
      ".db-side-mana.mimi",
      ".db-mimi-deck",
      ".db-opponent-extra",
      ".db-opponent-corner",
      '[data-testid="mimi-energy"]',
      ".db-player:not(.bottom) .db-hero-plaque",
      ".db-player:not(.bottom) .db-name",
      ".db-player:not(.bottom) .db-role",
      ".db-player:not(.bottom) .db-score",
      ".db-player:not(.bottom) .db-avatar",
      '[data-testid^="lane-"] .db-lane-emblem',
      '[data-testid^="lane-"] .db-sourcehead .power',
      '[data-testid^="lane-"] .db-lanelead',
      ".db-plan-pin",
      ".db-spark",
      ".db-round-crest",
    ].join(", "),
  );
  const rects: RectLike[] = [];
  for (const node of nodes) {
    const style = getComputedStyle(node);
    if (style.display === "none" || style.visibility === "hidden") continue;
    const rect = node.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) rects.push(rect);
  }
  return rects;
}

function laneTop(root: HTMLElement): number {
  let top = Number.POSITIVE_INFINITY;
  for (const node of root.querySelectorAll<HTMLElement>('[data-testid^="lane-mimi-"]')) {
    const rect = node.getBoundingClientRect();
    if (rect.height > 0) top = Math.min(top, rect.top);
  }
  return top;
}

function rivalHeaderGap(
  root: HTMLElement,
  width: number,
  anchorX: number,
): { left: number } | null {
  const lanes = [...root.querySelectorAll<HTMLElement>('[data-testid^="lane-mimi-"]')];
  let best: { left: number; dist: number } | null = null;
  for (const lane of lanes) {
    const emblem = lane.querySelector<HTMLElement>(".db-lane-emblem");
    const power = lane.querySelector<HTMLElement>(".db-sourcehead .power");
    if (!emblem || !power) continue;
    const gapLeft = emblem.getBoundingClientRect().right + 4;
    const gapRight = power.getBoundingClientRect().left - 4;
    const span = gapRight - gapLeft;
    if (span + 1 < width) continue;
    const laneRect = lane.getBoundingClientRect();
    const dist = Math.abs(laneRect.left + laneRect.width / 2 - anchorX);
    const left = clamp(anchorX - width / 2, gapLeft, gapRight - width);
    if (!best || dist < best.dist) best = { left, dist };
  }
  return best;
}

function setTail(
  bubble: HTMLElement,
  side: "top" | "right" | "bottom" | "left",
  avatarRect: RectLike,
  left: number,
  top: number,
  width: number,
  height: number,
): void {
  bubble.dataset["tail"] = side;
  const avatarX = avatarRect.left + avatarRect.width / 2;
  const avatarY = avatarRect.top + avatarRect.height / 2;
  if (side === "top" || side === "bottom") {
    const x = clamp(avatarX - left, 14, Math.max(14, width - 14));
    bubble.style.setProperty("--tail-x", `${Math.round(x)}px`);
    bubble.style.removeProperty("--tail-y");
  } else {
    const y = clamp(avatarY - top, 12, Math.max(12, height - 12));
    bubble.style.setProperty("--tail-y", `${Math.round(y)}px`);
    bubble.style.removeProperty("--tail-x");
  }
}

function fits(
  left: number,
  top: number,
  width: number,
  height: number,
  forbidden: readonly RectLike[],
  viewW: number,
  viewH: number,
): boolean {
  if (left < VIEW_PAD || top < VIEW_PAD) return false;
  if (left + width > viewW - VIEW_PAD || top + height > viewH - VIEW_PAD) return false;
  const box: RectLike = {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
  };
  return forbidden.every((rect) => !overlaps(box, rect));
}

export interface RivalBanterHandle {
  cue(moment: BanterMoment): void;
  react(events: readonly BanterEvent[], scored?: boolean): void;
  sync(): void;
  dispose(): void;
}

export function mountRivalBanter(
  root: HTMLElement,
  opponentId: () => string,
): RivalBanterHandle {
  const bubble = document.createElement("div");
  bubble.className = "db-rival-banter";
  bubble.dataset["testid"] = "rival-banter";
  bubble.setAttribute("role", "status");
  bubble.setAttribute("aria-live", "polite");
  bubble.hidden = true;
  const text = document.createElement("p");
  text.className = "db-rival-banter__text";
  bubble.append(text);
  root.append(bubble);

  let hideTimer: ReturnType<typeof setTimeout> | null = null;
  let visible = false;
  let disposed = false;
  const reducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const rivalAvatar = () =>
    root.querySelector<HTMLElement>(".db-player:not(.bottom) .db-avatar");

  const rivalPlaque = () =>
    root.querySelector<HTMLElement>(".db-player:not(.bottom) .db-hero-plaque");

  const clearBounce = () => {
    root
      .querySelectorAll(".db-avatar--talk")
      .forEach((node) => node.classList.remove("db-avatar--talk"));
  };

  const hide = () => {
    visible = false;
    bubble.hidden = true;
    bubble.classList.remove("is-visible");
    clearBounce();
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  };

  const place = () => {
    if (!visible || disposed) return;
    const avatar = rivalAvatar();
    const plaque = rivalPlaque() ?? avatar;
    if (!avatar || !plaque) return;

    const avatarRect = avatar.getBoundingClientRect();
    const plaqueRect = plaque.getBoundingClientRect();
    const width = Math.max(bubble.offsetWidth, 1);
    const height = Math.max(bubble.offsetHeight, 1);
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const forbidden = collectForbidden(root);
    const midY = avatarRect.top + avatarRect.height / 2 - height / 2;

    const belowTop = plaqueRect.bottom + 6;
    const sourcesTop = laneTop(root);
    const lanesSitBelowPlaque =
      Number.isFinite(sourcesTop) && sourcesTop >= plaqueRect.bottom - 4;
    const canSitAboveLanes =
      lanesSitBelowPlaque && belowTop + height + 2 <= sourcesTop;
    const plaqueCenterX = plaqueRect.left + plaqueRect.width / 2;
    const headerGap = lanesSitBelowPlaque
      ? rivalHeaderGap(root, width, plaqueCenterX)
      : null;

    const candidates: Array<readonly [number, number, "top" | "right" | "bottom" | "left"]> = [
      ...(lanesSitBelowPlaque
        ? ([
            [plaqueCenterX - width / 2, belowTop, "top"],
            [avatarRect.left + avatarRect.width / 2 - width / 2, belowTop, "top"],
            ...(headerGap ? ([[headerGap.left, belowTop, "top"]] as const) : []),
            ...(canSitAboveLanes
              ? ([
                  [plaqueRect.left, belowTop, "top"],
                  [avatarRect.left, belowTop, "top"],
                ] as const)
              : []),
          ] as Array<readonly [number, number, "top" | "right" | "bottom" | "left"]>)
        : []),
      [avatarRect.left + avatarRect.width / 2 - width / 2, plaqueRect.top - height - GAP, "bottom"],
      [plaqueRect.left, plaqueRect.top - height - GAP, "bottom"],
      [avatarRect.right + GAP, midY, "left"],
      [plaqueRect.left - width - GAP, midY, "right"],
      [avatarRect.left - width - GAP, midY, "right"],
      [plaqueRect.right + GAP, midY, "left"],
    ];

    const tryPlace = (rawLeft: number, rawTop: number): readonly [number, number] | null => {
      const left = clamp(rawLeft, VIEW_PAD, Math.max(VIEW_PAD, viewW - VIEW_PAD - width));
      const top = clamp(rawTop, VIEW_PAD, Math.max(VIEW_PAD, viewH - VIEW_PAD - height));
      return fits(left, top, width, height, forbidden, viewW, viewH) ? [left, top] : null;
    };

    let chosen: readonly [number, number] | null = null;
    let tail: "top" | "right" | "bottom" | "left" = "left";
    for (const [rawLeft, rawTop, side] of candidates) {
      chosen = tryPlace(rawLeft, rawTop);
      if (chosen) {
        tail = side;
        break;
      }
    }

    if (!chosen) {
      const originX = avatarRect.left + avatarRect.width / 2;
      const originY = avatarRect.top + avatarRect.height / 2;
      const spots: Array<readonly [number, number, number]> = [];
      for (let top = VIEW_PAD; top <= viewH - VIEW_PAD - height; top += 10) {
        for (let left = VIEW_PAD; left <= viewW - VIEW_PAD - width; left += 10) {
          const placed = tryPlace(left, top);
          if (!placed) continue;
          if (!lanesSitBelowPlaque && placed[1] > plaqueRect.bottom + 4) continue;
          const dx = placed[0] + width / 2 - originX;
          const dy = placed[1] + height / 2 - originY;
          spots.push([placed[0], placed[1], dx * dx + dy * dy]);
        }
      }
      spots.sort((a, b) => a[2] - b[2]);
      if (spots[0]) {
        chosen = [spots[0][0], spots[0][1]];
        const cx = chosen[0] + width / 2;
        const cy = chosen[1] + height / 2;
        const ax = avatarRect.left + avatarRect.width / 2;
        const ay = avatarRect.top + avatarRect.height / 2;
        tail = Math.abs(cx - ax) > Math.abs(cy - ay)
          ? cx >= ax
            ? "left"
            : "right"
          : cy >= ay
            ? "top"
            : "bottom";
      }
    }

    if (!chosen) {
      bubble.hidden = true;
      return;
    }
    bubble.hidden = false;

    bubble.style.left = `${Math.round(chosen[0])}px`;
    bubble.style.top = `${Math.round(chosen[1])}px`;
    setTail(bubble, tail, avatarRect, chosen[0], chosen[1], width, height);

    if (!reducedMotion()) {
      avatar.classList.add("db-avatar--talk");
    }
  };

  const show = (moment: BanterMoment) => {
    if (disposed) return;
    text.textContent = banterLine(opponentId(), moment);
    bubble.hidden = false;
    bubble.classList.add("is-visible");
    visible = true;
    place();
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, HIDE_MS);
  };

  const onResize = () => {
    if (visible) place();
  };
  window.addEventListener("resize", onResize);

  return {
    cue(moment) {
      show(moment);
    },
    react(events, scored = false) {
      const moment = banterMomentFromEvents(events, scored);
      if (moment) show(moment);
    },
    sync() {
      if (!visible || disposed) return;
      clearBounce();
      place();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      hide();
      window.removeEventListener("resize", onResize);
      bubble.remove();
    },
  };
}
