import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

let mockMuted = false;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier === "./narration.ts" &&
      context.parentURL?.includes("/src/dreambound/sfx.ts")
    ) {
      return {
        url: "data:text/javascript,export function isMuted(){return globalThis.__dreamboundSfxTestMuted===true;}",
        shortCircuit: true,
      };
    }
    return nextResolve(specifier, context);
  },
});

type RampCall = {
  method: "setValueAtTime" | "exponentialRampToValueAtTime";
  value: number;
  time: number;
};

class FakeAudioParam {
  value = 0;
  calls: RampCall[] = [];
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.calls.push({ method: "setValueAtTime", value, time });
  }
  exponentialRampToValueAtTime(value: number, time: number) {
    if (value <= 0) {
      throw new RangeError(
        `exponentialRampToValueAtTime requires positive value, got ${value}`,
      );
    }
    this.value = value;
    this.calls.push({ method: "exponentialRampToValueAtTime", value, time });
  }
}

class FakeNode {
  connected: FakeNode[] = [];
  connect(target: FakeNode) {
    this.connected.push(target);
  }
}

class FakeGainNode extends FakeNode {
  gain = new FakeAudioParam();
}

class FakeOscillatorNode extends FakeNode {
  type: OscillatorType = "sine";
  frequency = new FakeAudioParam();
  started = false;
  stopped = false;
  startTime = 0;
  stopTime = 0;
  start(time = 0) {
    this.started = true;
    this.startTime = time;
  }
  stop(time = 0) {
    this.stopped = true;
    this.stopTime = time;
  }
}

class FakeBiquadFilterNode extends FakeNode {
  type: BiquadFilterType = "lowpass";
  frequency = new FakeAudioParam();
  Q = new FakeAudioParam();
}

class FakeBufferSourceNode extends FakeNode {
  buffer: AudioBuffer | null = null;
  started = false;
  stopped = false;
  startTime = 0;
  stopTime = 0;
  start(time = 0) {
    this.started = true;
    this.startTime = time;
  }
  stop(time = 0) {
    this.stopped = true;
    this.stopTime = time;
  }
}

class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  state: AudioContextState = "running";
  sampleRate = 44100;
  currentTime = 1.5;
  destination = new FakeNode();
  oscillators: FakeOscillatorNode[] = [];
  bufferSources: FakeBufferSourceNode[] = [];
  gains: FakeGainNode[] = [];
  filters: FakeBiquadFilterNode[] = [];
  resumeCalls = 0;

  constructor() {
    FakeAudioContext.instances.push(this);
  }

  resume() {
    this.resumeCalls++;
    this.state = "running";
    return Promise.resolve();
  }

  createOscillator() {
    const node = new FakeOscillatorNode();
    this.oscillators.push(node);
    return node;
  }

  createGain() {
    const node = new FakeGainNode();
    this.gains.push(node);
    return node;
  }

  createBiquadFilter() {
    const node = new FakeBiquadFilterNode();
    this.filters.push(node);
    return node;
  }

  createBufferSource() {
    const node = new FakeBufferSourceNode();
    this.bufferSources.push(node);
    return node;
  }

  createBuffer(channels: number, length: number, sampleRate: number) {
    const data = new Float32Array(length);
    return {
      numberOfChannels: channels,
      length,
      sampleRate,
      duration: length / sampleRate,
      getChannelData: () => data,
    };
  }
}

function setMutedState(value: boolean) {
  mockMuted = value;
  (globalThis as Record<string, unknown>)["__dreamboundSfxTestMuted"] =
    mockMuted;
}

function resetGlobals() {
  FakeAudioContext.instances = [];
  delete (globalThis as Record<string, unknown>)["AudioContext"];
  delete (globalThis as Record<string, unknown>)["webkitAudioContext"];
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: undefined,
  });
  setMutedState(false);
}

let importCounter = 0;
async function loadFreshSfx() {
  importCounter++;
  return (await import(
    `../src/dreambound/sfx.ts?case=${importCounter}`
  )) as typeof import("../src/dreambound/sfx.ts");
}

test("exports the 10 expected SFX names and max gain cap", async () => {
  resetGlobals();
  const sfx = await loadFreshSfx();
  assert.deepEqual(sfx.SFX_NAMES, [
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
  ]);
  assert.equal(sfx.MAX_SFX_GAIN, 0.18);
});

test("fails safely with no exceptions when AudioContext is unavailable", async () => {
  resetGlobals();
  const sfx = await loadFreshSfx();
  for (const name of sfx.SFX_NAMES) {
    assert.equal(sfx.playSfx(name), false, name);
  }
  assert.equal(sfx.unlockSfx(), false);
});

test("does not instantiate AudioContext before first user gesture", async () => {
  resetGlobals();
  (globalThis as Record<string, unknown>)["AudioContext"] = FakeAudioContext;
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value: { userActivation: { hasBeenActive: false } },
  });
  const sfx = await loadFreshSfx();
  assert.equal(FakeAudioContext.instances.length, 0);
  assert.equal(sfx.playSfx("card-play"), false);
  assert.equal(FakeAudioContext.instances.length, 0);

  assert.equal(sfx.unlockSfx(), true);
  assert.equal(FakeAudioContext.instances.length, 1);
  assert.equal(sfx.playSfx("card-play"), true);
  assert.equal(FakeAudioContext.instances.length, 1);
});

test("respects isMuted() and blocks SFX completely", async () => {
  resetGlobals();
  (globalThis as Record<string, unknown>)["AudioContext"] = FakeAudioContext;
  setMutedState(true);
  const sfx = await loadFreshSfx();
  for (const name of sfx.SFX_NAMES) {
    assert.equal(sfx.playSfx(name), false, `expected muted block for ${name}`);
  }
  assert.equal(FakeAudioContext.instances.length, 0);

  setMutedState(false);
  assert.equal(sfx.playSfx("spark"), true);
  assert.equal(FakeAudioContext.instances.length, 1);
  const ctx = FakeAudioContext.instances[0]!;
  const countAfterSpark = ctx.oscillators.length + ctx.bufferSources.length;
  assert.ok(countAfterSpark > 0);

  setMutedState(true);
  assert.equal(sfx.playSfx("evolve"), false);
  assert.equal(
    ctx.oscillators.length + ctx.bufferSources.length,
    countAfterSpark,
  );
});

test("plays every named SFX with soft positive exponential ramps capped at MAX_SFX_GAIN", async () => {
  resetGlobals();
  (globalThis as Record<string, unknown>)["AudioContext"] = FakeAudioContext;
  const sfx = await loadFreshSfx();
  assert.equal(FakeAudioContext.instances.length, 0);

  for (const name of sfx.SFX_NAMES) {
    const prevInstances = FakeAudioContext.instances.length;
    const prevCtx = FakeAudioContext.instances[0];
    const prevOsc = prevCtx ? prevCtx.oscillators.length : 0;
    const prevBuf = prevCtx ? prevCtx.bufferSources.length : 0;
    const prevGain = prevCtx ? prevCtx.gains.length : 0;

    assert.equal(sfx.playSfx(name), true, `expected ${name} to play`);
    if (prevInstances === 0) {
      assert.equal(FakeAudioContext.instances.length, 1);
    } else {
      assert.equal(FakeAudioContext.instances.length, 1);
    }

    const ctx = FakeAudioContext.instances[0]!;
    const newOsc = ctx.oscillators.slice(prevOsc);
    const newBuf = ctx.bufferSources.slice(prevBuf);
    const newGains = ctx.gains.slice(prevGain);

    assert.ok(
      newOsc.length + newBuf.length > 0,
      `${name} should schedule at least one source`,
    );
    assert.ok(newGains.length > 0, `${name} should create gain envelopes`);

    for (const osc of newOsc) {
      assert.equal(osc.started, true, `${name} oscillator started`);
      assert.equal(osc.stopped, true, `${name} oscillator stopped`);
      assert.ok(osc.stopTime > osc.startTime, `${name} oscillator stop > start`);
    }
    for (const src of newBuf) {
      assert.equal(src.started, true, `${name} noise source started`);
      assert.equal(src.stopped, true, `${name} noise source stopped`);
      assert.ok(src.stopTime > src.startTime, `${name} noise stop > start`);
    }
    for (const g of newGains) {
      assert.ok(
        g.connected.includes(ctx.destination),
        `${name} gain connects to destination`,
      );
      const ramps = g.gain.calls.filter(
        (c) => c.method === "exponentialRampToValueAtTime",
      );
      assert.ok(ramps.length >= 2, `${name} uses exponential attack+release`);
      for (const call of g.gain.calls) {
        assert.ok(
          call.value > 0 && call.value <= sfx.MAX_SFX_GAIN,
          `${name} gain ${call.value} out of bounds (0, ${sfx.MAX_SFX_GAIN}]`,
        );
      }
    }
  }
});

test("resumes suspended AudioContext and survives throwing constructor", async () => {
  resetGlobals();
  class SuspendedAudioContext extends FakeAudioContext {
    override state: AudioContextState = "suspended";
  }
  (globalThis as Record<string, unknown>)["AudioContext"] =
    SuspendedAudioContext;
  const sfx1 = await loadFreshSfx();
  assert.equal(sfx1.playSfx("buff"), true);
  assert.equal(FakeAudioContext.instances[0]!.resumeCalls, 1);

  resetGlobals();
  class BrokenAudioContext {
    constructor() {
      throw new Error("blocked");
    }
  }
  (globalThis as Record<string, unknown>)["AudioContext"] = BrokenAudioContext;
  const sfx2 = await loadFreshSfx();
  assert.equal(sfx2.playSfx("jump"), false);
});
