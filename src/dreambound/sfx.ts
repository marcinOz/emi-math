import { isMuted } from "./narration.ts";

export const SFX_NAMES = [
  "card-play",
  "snowball-throw",
  "frost-hit",
  "shield-gain",
  "shield-pop",
  "buff",
  "jump",
  "spark",
  "evolve",
  "vanish",
] as const;

export type SfxName = (typeof SFX_NAMES)[number];

export const MAX_SFX_GAIN = 0.18;

const EPS = 0.0001;
const MIN_ATTACK = 0.006;

type AudioContextCtor = new () => AudioContext;

interface SfxGlobal {
  AudioContext?: AudioContextCtor;
  webkitAudioContext?: AudioContextCtor;
  navigator?: { userActivation?: { hasBeenActive?: boolean } };
}

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let gestureUnlocked = false;
let gestureListenersAttached = false;

function getAudioContextCtor(): AudioContextCtor | null {
  const scope = globalThis as unknown as SfxGlobal;
  return scope.AudioContext ?? scope.webkitAudioContext ?? null;
}

function hasUserGesture(): boolean {
  if (gestureUnlocked) return true;
  const scope = globalThis as unknown as SfxGlobal;
  const activation = scope.navigator?.userActivation;
  if (activation && activation.hasBeenActive === false) {
    return false;
  }
  return true;
}

function handleFirstGesture() {
  gestureUnlocked = true;
  detachGestureListeners();
  ensureContext();
}

function detachGestureListeners() {
  if (!gestureListenersAttached) return;
  if (typeof document === "undefined" || typeof document.removeEventListener !== "function") {
    return;
  }
  gestureListenersAttached = false;
  for (const event of ["pointerdown", "keydown", "touchstart", "click"] as const) {
    document.removeEventListener(event, handleFirstGesture, true);
  }
}

function attachGestureListeners() {
  if (gestureListenersAttached || gestureUnlocked) return;
  if (typeof document === "undefined" || typeof document.addEventListener !== "function") {
    return;
  }
  gestureListenersAttached = true;
  const options: AddEventListenerOptions = { capture: true, passive: true };
  for (const event of ["pointerdown", "keydown", "touchstart", "click"] as const) {
    document.addEventListener(event, handleFirstGesture, options);
  }
}

function ensureContext(): AudioContext | null {
  if (!hasUserGesture()) return null;
  if (ctx && ctx.state !== "closed") {
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      try {
        const result = ctx.resume();
        if (result && typeof result.catch === "function") {
          result.catch(() => {});
        }
      } catch {
        // Ignore resume errors on restricted browsers.
      }
    }
    return ctx;
  }
  const Ctor = getAudioContextCtor();
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    noiseBuffer = null;
    if (ctx.state === "suspended" && typeof ctx.resume === "function") {
      const result = ctx.resume();
      if (result && typeof result.catch === "function") {
        result.catch(() => {});
      }
    }
    return ctx;
  } catch {
    ctx = null;
    return null;
  }
}

function getNoiseBuffer(context: AudioContext): AudioBuffer | null {
  if (noiseBuffer) return noiseBuffer;
  const sampleRate = context.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * 0.5));
  const buffer = context.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  // Deterministic PRNG so offline synthesis is reproducible.
  let seed = 0x51a9c3;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 0xffffffff) * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

function clampGain(value: number): number {
  return Math.max(EPS, Math.min(MAX_SFX_GAIN, value));
}

function scheduleTone(
  context: AudioContext,
  options: {
    type: OscillatorType;
    startFreq: number;
    endFreq?: number;
    midFreq?: number;
    midTime?: number;
    start: number;
    attack?: number;
    duration: number;
    peak: number;
  },
) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  const start = options.start;
  const attack = Math.max(MIN_ATTACK, options.attack ?? 0.01);
  const end = start + Math.max(attack + 0.015, options.duration);
  const peak = clampGain(options.peak);

  osc.type = options.type;
  osc.frequency.setValueAtTime(Math.max(20, options.startFreq), start);
  if (options.midFreq !== undefined && options.midTime !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, options.midFreq),
      start + options.midTime,
    );
  }
  if (options.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, options.endFreq), end);
  }

  gain.gain.setValueAtTime(EPS, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(EPS, end);

  osc.connect(gain);
  gain.connect(context.destination);
  osc.start(start);
  osc.stop(end + 0.02);
}

function scheduleNoise(
  context: AudioContext,
  options: {
    filterType: BiquadFilterType;
    startFreq: number;
    midFreq?: number;
    endFreq?: number;
    q?: number;
    start: number;
    attack?: number;
    duration: number;
    peak: number;
  },
) {
  const buffer = getNoiseBuffer(context);
  if (!buffer) return;
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const start = options.start;
  const attack = Math.max(MIN_ATTACK, options.attack ?? 0.01);
  const end = start + Math.max(attack + 0.015, options.duration);
  const peak = clampGain(options.peak);

  source.buffer = buffer;
  filter.type = options.filterType;
  filter.Q.setValueAtTime(options.q ?? 1.2, start);
  filter.frequency.setValueAtTime(Math.max(40, options.startFreq), start);
  if (options.midFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.midFreq),
      start + (end - start) * 0.45,
    );
  }
  if (options.endFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, options.endFreq), end);
  }

  gain.gain.setValueAtTime(EPS, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + attack);
  gain.gain.exponentialRampToValueAtTime(EPS, end);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(context.destination);
  source.start(start);
  source.stop(end + 0.02);
}

const SYNTH: Record<SfxName, (context: AudioContext, now: number) => void> = {
  "card-play": (context, now) => {
    // Soft paper rustle
    scheduleNoise(context, {
      filterType: "bandpass",
      startFreq: 2200,
      endFreq: 1600,
      q: 1.6,
      start: now,
      attack: 0.01,
      duration: 0.09,
      peak: 0.055,
    });
    // Delicate chime
    scheduleTone(context, {
      type: "sine",
      startFreq: 659.25,
      endFreq: 880,
      start: now + 0.015,
      attack: 0.01,
      duration: 0.16,
      peak: 0.09,
    });
    scheduleTone(context, {
      type: "sine",
      startFreq: 1318.5,
      start: now + 0.02,
      attack: 0.008,
      duration: 0.15,
      peak: 0.04,
    });
  },

  "snowball-throw": (context, now) => {
    // Short filtered wind whoosh (~220 ms)
    scheduleNoise(context, {
      filterType: "bandpass",
      startFreq: 450,
      midFreq: 1850,
      endFreq: 600,
      q: 2.2,
      start: now,
      attack: 0.055,
      duration: 0.22,
      peak: 0.12,
    });
  },

  "frost-hit": (context, now) => {
    // Crystalline ice crunch
    scheduleNoise(context, {
      filterType: "highpass",
      startFreq: 2600,
      endFreq: 4200,
      q: 1.2,
      start: now,
      attack: 0.008,
      duration: 0.085,
      peak: 0.09,
    });
    // High cold bell
    scheduleTone(context, {
      type: "sine",
      startFreq: 1760,
      start: now,
      attack: 0.008,
      duration: 0.23,
      peak: 0.11,
    });
    scheduleTone(context, {
      type: "triangle",
      startFreq: 2637,
      start: now + 0.025,
      attack: 0.007,
      duration: 0.21,
      peak: 0.05,
    });
  },

  "shield-gain": (context, now) => {
    // Warm golden rising chord (~260 ms)
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, i) => {
      scheduleTone(context, {
        type: i % 2 === 0 ? "sine" : "triangle",
        startFreq: freq,
        start: now + i * 0.03,
        attack: 0.028,
        duration: 0.26 - i * 0.03,
        peak: 0.06 - i * 0.006,
      });
    });
  },

  "shield-pop": (context, now) => {
    // Crisp pleasant bubble "ping-pop!"
    scheduleTone(context, {
      type: "sine",
      startFreq: 320,
      endFreq: 980,
      start: now,
      attack: 0.008,
      duration: 0.075,
      peak: 0.14,
    });
    scheduleTone(context, {
      type: "sine",
      startFreq: 1318.5,
      start: now + 0.02,
      attack: 0.007,
      duration: 0.16,
      peak: 0.09,
    });
    // Falling sparkles
    const sparkles = [1975.5, 1568, 1174.7];
    sparkles.forEach((freq, i) => {
      scheduleTone(context, {
        type: "sine",
        startFreq: freq,
        start: now + 0.065 + i * 0.045,
        attack: 0.006,
        duration: 0.12,
        peak: 0.05 - i * 0.008,
      });
    });
  },

  buff: (context, now) => {
    // Cheerful 2-note upward harp
    scheduleTone(context, {
      type: "triangle",
      startFreq: 523.25,
      start: now,
      attack: 0.01,
      duration: 0.15,
      peak: 0.11,
    });
    scheduleTone(context, {
      type: "triangle",
      startFreq: 783.99,
      start: now + 0.075,
      attack: 0.01,
      duration: 0.22,
      peak: 0.13,
    });
    scheduleTone(context, {
      type: "sine",
      startFreq: 1567.98,
      start: now + 0.075,
      attack: 0.008,
      duration: 0.18,
      peak: 0.04,
    });
  },

  jump: (context, now) => {
    // Soft short "boing"
    scheduleTone(context, {
      type: "sine",
      startFreq: 220,
      midFreq: 520,
      midTime: 0.06,
      endFreq: 360,
      start: now,
      attack: 0.012,
      duration: 0.16,
      peak: 0.14,
    });
  },

  spark: (context, now) => {
    // Bright firefly sparkle
    const freqs = [1568, 2093, 2637];
    freqs.forEach((freq, i) => {
      scheduleTone(context, {
        type: "sine",
        startFreq: freq,
        start: now + i * 0.04,
        attack: 0.006,
        duration: 0.11,
        peak: 0.075 - i * 0.01,
      });
    });
  },

  evolve: (context, now) => {
    // Short fairy-tale 4-note fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const isLast = i === notes.length - 1;
      scheduleTone(context, {
        type: "triangle",
        startFreq: freq,
        start: now + i * 0.085,
        attack: 0.012,
        duration: isLast ? 0.26 : 0.15,
        peak: isLast ? 0.13 : 0.09 + i * 0.01,
      });
    });
    scheduleTone(context, {
      type: "sine",
      startFreq: 2093,
      start: now + 0.255,
      attack: 0.012,
      duration: 0.24,
      peak: 0.05,
    });
  },

  vanish: (context, now) => {
    // Gentle "poof" with descending tone
    scheduleNoise(context, {
      filterType: "lowpass",
      startFreq: 1400,
      endFreq: 260,
      q: 0.9,
      start: now,
      attack: 0.012,
      duration: 0.18,
      peak: 0.09,
    });
    scheduleTone(context, {
      type: "sine",
      startFreq: 587.33,
      endFreq: 196,
      start: now,
      attack: 0.012,
      duration: 0.22,
      peak: 0.09,
    });
  },
};

export function unlockSfx(): boolean {
  gestureUnlocked = true;
  detachGestureListeners();
  return ensureContext() !== null;
}

export function playSfx(name: SfxName): boolean {
  if (isMuted()) return false;
  if (!hasUserGesture()) return false;
  const context = ensureContext();
  if (!context) return false;
  try {
    SYNTH[name](context, context.currentTime);
    return true;
  } catch {
    return false;
  }
}

attachGestureListeners();
