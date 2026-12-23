import type { Prompt } from "./lines";
const narrate = new Audio();
const audio = new AudioContext();
const output = audio.createGain();
output.connect(audio.destination);
let started = false,
  muted = false,
  playId = 0,
  advancing = false;
let queued: Prompt[] = [];
let heard: ((prompt: Prompt) => void) | undefined;
const pentatonic = [392, 440, 494, 587, 659, 784, 880, 988, 1175, 1319];

function voiceLevel(level: number) {
  return narrate.paused ? level : level * 0.42;
}
function env(
  gain: GainNode,
  t: number,
  level: number,
  attack: number,
  duration: number,
) {
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(Math.max(level, 0.0002), t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
}
function bell(
  hz: number,
  end: number,
  level: number,
  duration: number,
  delay = 0,
) {
  const tone = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime + delay;
  tone.connect(gain).connect(output);
  tone.frequency.setValueAtTime(hz, t);
  tone.frequency.exponentialRampToValueAtTime(Math.max(end, 1), t + duration);
  env(gain, t, voiceLevel(level), 0.009, duration);
  tone.start(t);
  tone.stop(t + duration);
}
function marimba(
  hz: number,
  duration: number,
  level: number,
  delay = 0,
  drop = 0.985,
) {
  const t = audio.currentTime + delay;
  const mix = audio.createGain();
  mix.connect(output);
  env(mix, t, voiceLevel(level), 0.006, duration);
  for (const [type, ratio, amp] of [
    ["sine", 1, 1],
    ["triangle", 2.01, 0.28],
    ["sine", 3.02, 0.08],
  ] as const) {
    const tone = audio.createOscillator();
    const partial = audio.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(hz * ratio, t);
    tone.frequency.exponentialRampToValueAtTime(
      hz * ratio * drop,
      t + duration,
    );
    partial.gain.value = amp;
    tone.connect(partial).connect(mix);
    tone.start(t);
    tone.stop(t + duration + 0.02);
  }
}
function wood(level = 0.09, delay = 0) {
  const t = audio.currentTime + delay;
  const noise = audio.createBuffer(
    1,
    Math.floor(audio.sampleRate * 0.05),
    audio.sampleRate,
  );
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  src.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.value = 920;
  filter.Q.value = 1.4;
  src.connect(filter).connect(gain).connect(output);
  env(gain, t, voiceLevel(level), 0.002, 0.05);
  src.start(t);
  marimba(310, 0.08, level * 0.7, delay, 0.92);
}
function hiss(duration: number, level: number, delay = 0, hz = 1800) {
  const t = audio.currentTime + delay;
  const frames = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, frames, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  src.buffer = buffer;
  filter.type = "highpass";
  filter.frequency.value = hz;
  src.connect(filter).connect(gain).connect(output);
  env(gain, t, voiceLevel(level), 0.02, duration);
  src.start(t);
}
export function puff() {
  wood(0.08);
  marimba(523, 0.16, 0.07, 0.01);
}
export function knock() {
  wood(0.11);
  marimba(392, 0.14, 0.08, 0.012);
  marimba(587, 0.12, 0.05, 0.04);
}
export function steam() {
  hiss(0.46, 0.045, 0, 1400);
  marimba(220, 0.42, 0.05);
  marimba(330, 0.5, 0.035, 0.04);
  marimba(494, 0.36, 0.03, 0.08);
}
export function tapSoft() {
  wood(0.07);
}
export function pickBun() {
  wood(0.06);
  marimba(659, 0.18, 0.09, 0.01);
}
export function plop(count: number) {
  const hz =
    pentatonic[Math.max(0, Math.min(pentatonic.length - 1, count - 1))] ?? 523;
  wood(0.08);
  marimba(hz, 0.26, 0.12, 0.012, 0.97);
  marimba(hz * 2, 0.16, 0.035, 0.02);
}
export function hmm() {
  marimba(247, 0.22, 0.09, 0, 0.94);
  marimba(220, 0.28, 0.07, 0.11, 0.93);
}
export function chime() {
  marimba(659, 0.2, 0.1);
  marimba(784, 0.24, 0.09, 0.07);
  marimba(988, 0.36, 0.08, 0.14);
}
export function tenFanfare() {
  hiss(0.55, 0.05, 0, 1200);
  const notes = [523, 659, 784, 1046];
  notes.forEach((hz, i) => marimba(hz, 0.34, 0.11, i * 0.09));
  marimba(1319, 0.5, 0.08, 0.38);
}
export function serveStamp() {
  wood(0.12);
  marimba(392, 0.16, 0.08, 0.02);
  marimba(523, 0.2, 0.09, 0.1);
  marimba(784, 0.32, 0.1, 0.2);
  hiss(0.28, 0.03, 0.04, 1600);
}
export function guessNote() {
  wood(0.06);
  marimba(587, 0.2, 0.09, 0.01);
  marimba(740, 0.24, 0.06, 0.08);
}
export function onNarration(listener: (prompt: Prompt) => void) {
  heard = listener;
}
export function play(prompt: Prompt) {
  if (muted) return;
  if (!advancing) queued = [];
  const id = ++playId;
  const src = `${import.meta.env.BASE_URL}voice/${prompt.recording}`;
  narrate.pause();
  if (narrate.getAttribute("src") !== src) {
    narrate.src = src;
    narrate.load();
  } else narrate.currentTime = 0;
  heard?.(prompt);
  void narrate.play().catch(() => {
    if (id === playId) document.body.classList.remove("talk");
  });
}
export function playAll(prompts: readonly Prompt[]) {
  const [first, ...rest] = prompts;
  if (!first) return;
  play(first);
  queued = rest;
}
export function silence() {
  playId += 1;
  queued = [];
  narrate.pause();
}
narrate.onplaying = () => document.body.classList.add("talk");
narrate.onpause = () => document.body.classList.remove("talk");
narrate.onended = () => {
  document.body.classList.remove("talk");
  const next = queued.shift();
  if (!next || muted) return;
  advancing = true;
  play(next);
  advancing = false;
};
export function unlock() {
  if (audio.state !== "running") void audio.resume();
  if (started) return false;
  started = true;
  let i = 0;
  const notes = [
    392, 523, 659, 0, 587, 523, 440, 0, 330, 392, 440, 523, 0, 392, 0, 0,
  ];
  setInterval(() => {
    const hz = notes[i++ % notes.length];
    if (!hz || muted || document.hidden) return;
    const vol = narrate.paused ? 0.021 : 0.003;
    bell(hz, hz, vol, 1.65);
    bell(hz / 2, hz / 2, vol * 0.76, 1.9);
  }, 846);
  return true;
}
export function toggleMute() {
  muted = !muted;
  output.gain.value = muted ? 0 : 1;
  if (muted) silence();
  return muted;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    silence();
    void audio.suspend();
  } else if (started) void audio.resume();
});
