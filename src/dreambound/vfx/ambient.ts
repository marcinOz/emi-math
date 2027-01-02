import type { OpponentId } from "../engine.ts";
import { OPPONENT_IDS } from "../engine.ts";
import type { CanvasStage } from "./types.ts";

export const MAX_AMBIENT_PARTICLES = 10;

export type AmbientKind =
  | "pollen"
  | "snow"
  | "bubble"
  | "star"
  | "firefly"
  | "dew"
  | "ember"
  | "sparkle"
  | "petal"
  | "gold";

interface AmbientTheme {
  readonly kind: AmbientKind;
  readonly color: string;
  readonly glow: string;
}

const THEMES: Record<OpponentId, AmbientTheme> = {
  mimi: { kind: "petal", color: "#ffd0dc", glow: "#ff9bb3" },
  bubu: { kind: "pollen", color: "#ffe08a", glow: "#f0b429" },
  piko: { kind: "sparkle", color: "#e8f6ff", glow: "#9ad7ff" },
  yuki: { kind: "snow", color: "#ffffff", glow: "#c9ecff" },
  nori: { kind: "bubble", color: "#d8fbff", glow: "#7ad7ea" },
  aura: { kind: "star", color: "#fff4c4", glow: "#d7b4ff" },
  iskierka: { kind: "ember", color: "#ffd19a", glow: "#ff8a4a" },
  luna: { kind: "star", color: "#f4e7ff", glow: "#c9b6ff" },
  rudek: { kind: "dew", color: "#d7f3ff", glow: "#7ec8e8" },
  salamandra: { kind: "firefly", color: "#fff3a8", glow: "#d6ff7a" },
  lunetka: { kind: "star", color: "#e7f0ff", glow: "#b9c8ff" },
  wydra: { kind: "bubble", color: "#d4f6ff", glow: "#6ecfe0" },
  rosiczka: { kind: "dew", color: "#e7ffe8", glow: "#9be0b0" },
  borsuk: { kind: "gold", color: "#ffe7a3", glow: "#f0c14d" },
  kruk: { kind: "sparkle", color: "#efe4ff", glow: "#b79cff" },
  labedz: { kind: "sparkle", color: "#f4fbff", glow: "#c5e4f5" },
  rys: { kind: "sparkle", color: "#eef6ea", glow: "#c5d7b8" },
  strazniczka: { kind: "firefly", color: "#ffe9a8", glow: "#ffd36a" },
};

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  spin: number;
}

export interface IslandAmbientHandle {
  dispose(): void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function themeFor(opponent: string): AmbientTheme {
  const id = (OPPONENT_IDS as readonly string[]).includes(opponent)
    ? (opponent as OpponentId)
    : "mimi";
  return THEMES[id];
}

function wrap(value: number, min: number, max: number): number {
  const span = Math.max(1, max - min);
  let next = value;
  while (next < min) next += span;
  while (next > max) next -= span;
  return next;
}

function drawParticle(
  ctx: CanvasRenderingContext2D,
  kind: AmbientKind,
  p: AmbientParticle,
  theme: AmbientTheme,
  alpha: number,
): void {
  const r = p.size;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = alpha;

  if (kind === "bubble") {
    ctx.strokeStyle = theme.color;
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = alpha * 0.7;
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.28, Math.max(0.8, r * 0.22), 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "star") {
    ctx.rotate(p.spin);
    ctx.fillStyle = theme.glow;
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.35);
    ctx.lineTo(r * 0.32, -r * 0.32);
    ctx.lineTo(r * 1.35, 0);
    ctx.lineTo(r * 0.32, r * 0.32);
    ctx.lineTo(0, r * 1.35);
    ctx.lineTo(-r * 0.32, r * 0.32);
    ctx.lineTo(-r * 1.35, 0);
    ctx.lineTo(-r * 0.32, -r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = theme.color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "snow") {
    ctx.fillStyle = theme.glow;
    ctx.globalAlpha = alpha * 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = theme.color;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "petal") {
    ctx.rotate(p.spin);
    ctx.fillStyle = theme.glow;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = theme.glow;
    ctx.globalAlpha = alpha * 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = theme.color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function mountIslandAmbient(
  canvasStage: CanvasStage,
  opponentId: string,
  root?: HTMLElement | null,
): IslandAmbientHandle {
  if (canvasStage.disposed || prefersReducedMotion()) {
    return { dispose() {} };
  }

  const theme = themeFor(opponentId);
  const particles: AmbientParticle[] = [];
  let disposed = false;
  let seeded = false;

  const boardRect = () => {
    const board = root?.querySelector(".db-board") ?? document.querySelector(".db-board");
    if (board) {
      const rect = board.getBoundingClientRect();
      if (rect.width > 8 && rect.height > 8) return rect;
    }
    return {
      left: 0,
      top: 0,
      width: canvasStage.width,
      height: canvasStage.height,
      right: canvasStage.width,
      bottom: canvasStage.height,
    };
  };

  const seed = (rect: { left: number; top: number; width: number; height: number }) => {
    particles.length = 0;
    for (let i = 0; i < MAX_AMBIENT_PARTICLES; i++) {
      const drift = theme.kind === "bubble" || theme.kind === "ember" || theme.kind === "firefly" ? -1 : 1;
      particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.top + Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 10,
        vy: drift * (6 + Math.random() * 10),
        size: 1.6 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2,
        spin: Math.random() * Math.PI * 2,
      });
    }
    seeded = true;
  };

  const removeLayer = canvasStage.addLayer((ctx, dtMs) => {
    if (disposed || prefersReducedMotion()) return false;
    const rect = boardRect();
    if (!seeded) seed(rect);

    const dt = Math.min(50, Math.max(0, dtMs)) / 1000;
    const count = Math.min(MAX_AMBIENT_PARTICLES, particles.length);
    for (let i = 0; i < count; i++) {
      const p = particles[i]!;
      p.phase += dt * 1.4;
      p.spin += dt * 0.35;
      p.x = wrap(p.x + (p.vx + Math.sin(p.phase) * 6) * dt, rect.left, rect.left + rect.width);
      p.y = wrap(p.y + p.vy * dt, rect.top, rect.top + rect.height);
      const twinkle = 0.28 + 0.22 * (0.5 + 0.5 * Math.sin(p.phase * 1.7));
      drawParticle(ctx, theme.kind, p, theme, twinkle);
    }
    return true;
  });

  const motionQuery =
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const onMotionChange = () => {
    if (prefersReducedMotion()) dispose();
  };
  motionQuery?.addEventListener("change", onMotionChange);

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    motionQuery?.removeEventListener("change", onMotionChange);
    removeLayer();
    particles.length = 0;
  };

  return { dispose };
}
