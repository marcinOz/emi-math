import { createCanvasStage, type CanvasStageOptions } from "./canvas-stage.ts";
import { createCoreRegistry } from "./effects-core.ts";
import type {
  CanvasStage,
  VfxContext,
  VfxCue,
  VfxPlayback,
  VfxPlayOptions,
  VfxRect,
  VfxRegistry,
  VfxRunner,
  VfxSfxName,
  VfxStep,
} from "./types.ts";

export interface VfxRunnerOptions {
  readonly registry?: VfxRegistry;
  readonly canvasStage?: CanvasStage;
  readonly canvasOptions?: CanvasStageOptions;
  readonly domLayer?: HTMLElement | null;
  readonly playSfx?: (name: VfxSfxName) => void;
  readonly reducedMotion?: boolean;
  readonly onError?: (error: unknown, cue: VfxCue) => void;
}

interface ActivePlayback {
  cancel(): void;
}

function queryReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isStepGroup(step: VfxStep): step is readonly VfxCue[] {
  return Array.isArray(step);
}

/**
 * Creates a reusable Dreambound VFX sequencer with a shared 2D `<canvas>` layer
 * (`.db-fx-canvas`) and a DOM/WAAPI overlay layer (`.db-fx-dom`).
 *
 * Mount `root` on a container that survives board re-renders (e.g. `.db-board-app`,
 * as a sibling of `.db-app`). Pass `null` in headless tests.
 */
export function createVfxRunner(
  root: HTMLElement | null,
  options: VfxRunnerOptions = {},
): VfxRunner {
  const registry = options.registry ?? createCoreRegistry();
  const canvasStage =
    options.canvasStage ??
    createCanvasStage(root, {
      ...(options.reducedMotion !== undefined ? { reducedMotion: options.reducedMotion } : {}),
      ...options.canvasOptions,
    });

  let domLayer: HTMLElement | null = options.domLayer ?? null;
  let ownsDomLayer = false;
  if (!domLayer && root && typeof document !== "undefined") {
    domLayer = document.createElement("div");
    domLayer.className = "db-fx-dom";
    domLayer.setAttribute("aria-hidden", "true");
    root.append(domLayer);
    ownsDomLayer = true;
  }

  const defaultPlaySfx = options.playSfx ?? (() => {});
  const activePlaybacks = new Set<ActivePlayback>();
  let disposed = false;

  const isReducedMotion = (override?: boolean): boolean => {
    if (override !== undefined) return override;
    if (options.reducedMotion !== undefined) return options.reducedMotion;
    return queryReducedMotion();
  };

  const play = (
    steps: readonly VfxStep[],
    playOptions: VfxPlayOptions = {},
  ): VfxPlayback => {
    if (disposed || steps.length === 0) {
      return { finished: Promise.resolve(), cancel() {} };
    }
    if (root && "isConnected" in root && !root.isConnected) {
      return { finished: Promise.resolve(), cancel() {} };
    }
    if (playOptions.interrupt) {
      cancelAll();
    }

    const reducedMotion = isReducedMotion(playOptions.reducedMotion);
    canvasStage.setReducedMotion(reducedMotion);

    const rects: ReadonlyMap<string, VfxRect> = playOptions.rects ?? new Map();
    const elements: ReadonlyMap<string, HTMLElement> = playOptions.elements ?? new Map();
    const playSfx = playOptions.playSfx ?? defaultPlaySfx;

    const controller = new AbortController();
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const animations = new Set<Animation>();
    const trackedElements = new Set<Element>();
    const cleanups = new Set<() => void>();

    let settled = false;
    let resolveFinished!: () => void;
    const finished = new Promise<void>((resolve) => {
      resolveFinished = resolve;
    });

    const runCleanups = () => {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();

      for (const anim of animations) {
        try {
          anim.cancel();
        } catch {
          // Ignore already-cancelled animations.
        }
      }
      animations.clear();

      for (const el of trackedElements) {
        el.remove();
      }
      trackedElements.clear();

      for (const fn of cleanups) {
        try {
          fn();
        } catch {
          // Ensure all cleanup hooks run even if one fails.
        }
      }
      cleanups.clear();
    };

    const settle = () => {
      if (settled) return;
      settled = true;
      activePlaybacks.delete(activeHandle);
      runCleanups();
      resolveFinished();
    };

    const cancel = () => {
      if (settled) return;
      if (!controller.signal.aborted) {
        controller.abort();
      }
      settle();
    };

    const activeHandle: ActivePlayback = { cancel };
    activePlaybacks.add(activeHandle);

    const ctx: VfxContext = {
      canvasStage,
      domLayer,
      reducedMotion,
      rects,
      signal: controller.signal,
      getRect(key: string) {
        return rects.get(key);
      },
      getElement(key: string) {
        return elements.get(key) ?? null;
      },
      playSfx(name: VfxSfxName) {
        if (!controller.signal.aborted && !disposed) {
          playSfx(name);
        }
      },
      wait(ms: number) {
        if (controller.signal.aborted || disposed || ms <= 0) {
          return Promise.resolve();
        }
        return new Promise<void>((resolve) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            resolve();
          };
          const timer = setTimeout(() => {
            timers.delete(timer);
            controller.signal.removeEventListener("abort", onAbort);
            finish();
          }, ms);
          const onAbort = () => {
            clearTimeout(timer);
            timers.delete(timer);
            finish();
          };
          timers.add(timer);
          controller.signal.addEventListener("abort", onAbort, { once: true });
        });
      },
      trackAnimation(animation: Animation) {
        if (controller.signal.aborted || disposed) {
          animation.cancel();
          return;
        }
        animations.add(animation);
      },
      trackElement(element: Element) {
        if (controller.signal.aborted || disposed) {
          element.remove();
          return;
        }
        trackedElements.add(element);
      },
      onCleanup(fn: () => void) {
        if (controller.signal.aborted || disposed) {
          fn();
          return;
        }
        cleanups.add(fn);
      },
    };

    const runCue = async (cue: VfxCue): Promise<void> => {
      if (controller.signal.aborted || disposed) return;
      if (cue.delayMs && cue.delayMs > 0 && !reducedMotion) {
        await ctx.wait(cue.delayMs);
      }
      if (controller.signal.aborted || disposed) return;
      const handler = registry.get(cue.type);
      if (!handler) return;
      try {
        await (handler as (c: VfxCue, context: VfxContext) => Promise<void> | void)(cue, ctx);
      } catch (error) {
        if (!controller.signal.aborted && !disposed) {
          options.onError?.(error, cue);
        }
      }
    };

    void (async () => {
      try {
        for (const step of steps) {
          if (controller.signal.aborted || disposed) break;
          if (isStepGroup(step)) {
            if (step.length === 0) continue;
            await Promise.all(step.map((cue) => runCue(cue)));
          } else {
            await runCue(step);
          }
        }
      } finally {
        settle();
      }
    })();

    return { finished, cancel };
  };

  const playParallel = (
    cues: readonly VfxCue[],
    playOptions?: VfxPlayOptions,
  ): VfxPlayback => {
    if (cues.length === 0) return { finished: Promise.resolve(), cancel() {} };
    return play([cues], playOptions);
  };

  const cancelAll = () => {
    for (const playback of [...activePlaybacks]) {
      playback.cancel();
    }
    activePlaybacks.clear();
    canvasStage.clear();
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAll();
    canvasStage.dispose();
    if (ownsDomLayer && domLayer) {
      domLayer.remove();
    }
    domLayer = null;
  };

  return {
    get canvasStage() {
      return canvasStage;
    },
    get domLayer() {
      return domLayer;
    },
    get registry() {
      return registry;
    },
    get isBusy() {
      return activePlaybacks.size > 0;
    },
    get disposed() {
      return disposed;
    },
    play,
    playParallel,
    cancelAll,
    dispose,
  };
}
