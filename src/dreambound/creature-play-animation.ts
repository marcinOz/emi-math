/** A short, non-interactive flight before the actual creature play is applied. */
export interface CreaturePlayAnimationOptions {
  root: HTMLElement;
  source: HTMLElement | null;
  target: HTMLElement | null;
  card: { artStyle: string; power: number };
}

export interface CreaturePlayAnimation {
  /** False means the animation was cancelled and the queued play must be discarded. */
  finished: Promise<boolean>;
  cancel(): void;
}

export function animateCreaturePlay({ root, source, target, card }: CreaturePlayAnimationOptions): CreaturePlayAnimation {
  const immediate = (): CreaturePlayAnimation => ({ finished: Promise.resolve(true), cancel() {} });
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !source || !target || !root.isConnected) return immediate();
  const start = source.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  if (!start.width || !start.height || !end.width || !end.height || typeof target.animate !== "function") return immediate();

  const token = document.createElement("div");
  token.setAttribute("aria-hidden", "true");
  token.setAttribute("data-testid", "creature-play-animation");
  Object.assign(token.style, {
    position: "fixed", left: `${end.left}px`, top: `${end.top}px`,
    width: `${end.width}px`, height: `${end.height}px`,
    zIndex: "10000", pointerEvents: "none", transformOrigin: "center",
    overflow: "hidden", borderRadius: "10px", border: "1px solid #e8cd96",
    background: "#211d36", boxShadow: "0 5px 18px #090718b3, 0 0 15px #e9c78b88",
  });
  const portrait = document.createElement("span");
  portrait.style.cssText = card.artStyle;
  Object.assign(portrait.style, { position: "absolute", inset: "0", backgroundRepeat: "no-repeat" });
  const power = document.createElement("span");
  power.textContent = String(card.power);
  Object.assign(power.style, {
    position: "absolute", right: "2px", bottom: "2px", borderRadius: "8px",
    padding: "1px 4px", background: "#111426df", color: "#fff4d7", font: "800 11px system-ui, sans-serif",
  });
  token.append(portrait, power);
  const circle = document.createElement("div");
  circle.setAttribute("aria-hidden", "true");
  Object.assign(circle.style, {
    position: "fixed", left: `${end.left + end.width / 2}px`, top: `${end.top + end.height / 2}px`,
    width: `${Math.max(48, end.width * 1.4)}px`, height: `${Math.max(48, end.width * 1.4)}px`,
    zIndex: "9999", pointerEvents: "none", borderRadius: "50%", border: "2px solid #ffecb4",
    boxShadow: "0 0 18px #f7d68c, inset 0 0 16px #f7d68c", opacity: "0",
  });
  root.appendChild(circle);
  const circleAnimation = circle.animate([
    { transform: "translate(-50%, -50%) scale(.4)", opacity: 0, offset: 0 },
    { transform: "translate(-50%, -50%) scale(.4)", opacity: 0, offset: .48 },
    { transform: "translate(-50%, -50%) scale(1)", opacity: 1, offset: .8 },
    { transform: "translate(-50%, -50%) scale(1.2)", opacity: 0 },
  ], { duration: 460, easing: "ease-out", fill: "both" });
  root.appendChild(token);
  const dx = start.left + start.width / 2 - (end.left + end.width / 2);
  const dy = start.top + start.height / 2 - (end.top + end.height / 2);
  const animation = token.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(1.25) rotate(-7deg)`, opacity: 0.65 },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 18}px) scale(1.1) rotate(0deg)`, opacity: 1, offset: 0.55 },
    { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1 },
  ], { duration: 460, easing: "cubic-bezier(.22,.7,.25,1)", fill: "forwards" });
  let settled = false;
  let resolve!: (completed: boolean) => void;
  const finished = new Promise<boolean>((done) => { resolve = done; });
  const settle = (completed: boolean) => {
    if (settled) return;
    settled = true;
    token.remove();
    circle.remove();
    circleAnimation.cancel();
    animation.cancel();
    resolve(completed);
  };
  animation.onfinish = () => settle(true);
  animation.oncancel = () => settle(false);
  return { finished, cancel: () => settle(false) };
}
