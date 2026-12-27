import type { CardId } from "./engine.ts";
import "./spell-fx.css";

/** An existing board element affected by the spell. */
export interface SpellImpact {
  target: HTMLElement;
  /** True when a shield absorbed the spell. */
  blocked?: boolean;
  /** Signed change in power, when applicable. */
  powerDelta?: number;
}

export interface SpellSource {
  /** Display name of the card. */
  name: string;
  /** Trusted CSS background declarations for the card artwork. */
  artStyle: string;
}

export interface SpellFlight {
  finished: Promise<void>;
  cancel: () => void;
}

const palettes: Record<string, string> = {
  apple: "apple",
  snowflake: "frost",
  cake: "cake",
  mirror: "mirror",
};

/**
 * Animate a spell from its hand element to each affected board element.
 * Await finished before rendering the new state. Cancel on navigation or unmount.
 */
export function spellFlight(
  root: HTMLElement,
  card: CardId,
  origin: HTMLElement,
  impacts: readonly SpellImpact[],
  source?: SpellSource,
): SpellFlight {
  if (!impacts.length || !root.isConnected) {
    return { finished: Promise.resolve(), cancel: () => {} };
  }
  const originRect = origin.getBoundingClientRect();
  const measured = impacts.map((impact) => ({
    ...impact,
    rect: impact.target.getBoundingClientRect(),
  }));
  let resolveFinished: () => void = () => {};
  const finished = new Promise<void>((resolve) => { resolveFinished = resolve; });
  const overlay = document.createElement("div");
  overlay.className = "db-spell-fx";
  overlay.dataset["spell"] = palettes[card] ?? "mirror";
  overlay.setAttribute("aria-hidden", "true");
  root.append(overlay);
  const animations: Animation[] = [];
  let timer: ReturnType<typeof setTimeout>;
  let disposed = false;
  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    clearTimeout(timer);
    animations.forEach((animation) => animation.cancel());
    overlay.remove();
    resolveFinished();
  };
  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const center = (rect: DOMRectReadOnly) => ({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  });
  const start = source
    ? { x: window.innerWidth / 2, y: window.innerHeight * .42 }
    : center(originRect);
  const revealDelay = source ? 380 : 0;
  if (source) {
    const preview = document.createElement("div");
    preview.className = "db-spell-fx__source";
    preview.style.left = `${start.x}px`;
    preview.style.top = `${start.y}px`;
    const art = document.createElement("span");
    art.className = "db-spell-fx__source-art";
    art.style.cssText = source.artStyle;
    const name = document.createElement("strong");
    name.textContent = source.name;
    preview.append(art, name);
    overlay.append(preview);
    if (!motionReduced && typeof preview.animate === "function") {
      animations.push(preview.animate([
        { transform: "translate(-50%, -50%) scale(.75)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: .18 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: .68 },
        { transform: "translate(-50%, -50%) scale(.85)", opacity: 0 },
      ], { duration: 650, fill: "both", easing: "ease-out" }));
    }
  }
  const add = (className: string, x: number, y: number) => {
    const element = document.createElement("span");
    element.className = className;
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    overlay.append(element);
    return element;
  };
  const animate = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) => {
    if (typeof element.animate !== "function") return;
    animations.push(element.animate(frames, { ...options, fill: "both" }));
  };
  measured.forEach(({ rect, blocked, powerDelta }, index) => {
    const end = center(rect);
    if (motionReduced || typeof overlay.animate !== "function") {
      const mark = add("db-spell-fx__still", end.x, end.y);
      if (blocked) mark.classList.add("db-spell-fx__still--shield");
      if (blocked || powerDelta) {
        const label = add("db-spell-fx__label", end.x, end.y);
        label.style.transform = "translate(-50%, -180%)";
        label.textContent = blocked ? "Zablokowano" : `${powerDelta! > 0 ? "+" : ""}${powerDelta} mocy`;
      }
      return;
    }
    const delay = revealDelay + Math.min(index * 45, 180);
    if (blocked || powerDelta) {
      const label = add("db-spell-fx__label", end.x, end.y);
      label.textContent = blocked ? "Zablokowano" : `${powerDelta! > 0 ? "+" : ""}${powerDelta} mocy`;
      animate(label, [
        { transform: "translate(-50%, -40%)", opacity: 0 },
        { transform: "translate(-50%, -70%)", opacity: 1, offset: .2 },
        { transform: "translate(-50%, -150%)", opacity: 0 },
      ], { duration: 450, delay: delay + 300, easing: "ease-out" });
    }
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const arc = Math.min(95, Math.hypot(dx, dy) * 0.22);
    const bolt = add("db-spell-fx__bolt", start.x, start.y);
    animate(bolt, [
      { transform: "translate(-50%, -50%) scale(.6)", opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * .5}px), calc(-50% + ${dy * .5 - arc}px)) scale(1.15)`, opacity: 1, offset: .5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.7)`, opacity: 1, offset: .92 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.5)`, opacity: 0 },
    ], { duration: 360, delay, easing: "ease-in-out" });
    const ring = add(`db-spell-fx__ring${blocked ? " db-spell-fx__ring--shield" : ""}`, end.x, end.y);
    const size = Math.max(42, Math.min(110, rect.width * 1.15));
    ring.style.width = `${size}px`;
    ring.style.height = `${size}px`;
    animate(ring, [
      { transform: "translate(-50%, -50%) scale(.3)", opacity: 0 },
      { transform: "translate(-50%, -50%) scale(.9)", opacity: 1, offset: .28 },
      { transform: "translate(-50%, -50%) scale(1.35)", opacity: 0 },
    ], { duration: 440, delay: delay + 300, easing: "ease-out" });
    for (let n = 0; n < 7; n++) {
      const spark = add("db-spell-fx__spark", end.x, end.y);
      const angle = n * Math.PI * 2 / 7;
      const x = Math.cos(angle) * size * .65;
      const y = Math.sin(angle) * size * .65;
      animate(spark, [
        { transform: "translate(-50%, -50%) scale(.4)", opacity: 0 },
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: .2 },
        { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(.2)`, opacity: 0 },
      ], { duration: 440, delay: delay + 310, easing: "ease-out" });
    }
  });
  timer = setTimeout(cleanup, motionReduced ? (source ? 500 : 220) : 1050 + revealDelay);
  return { finished, cancel: cleanup };
}
