import type { Prompt } from "./missions";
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
  tone.frequency.exponentialRampToValueAtTime(end, t + duration);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(level, t + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  tone.start(t);
  tone.stop(t + duration);
}
export function puff() {
  bell(460, 177, 0.14, 0.18);
  bell(376, 588, 0.074, 0.14, 0.028);
}
export function knock() {
  bell(690, 683, 0.12, 0.12);
  bell(1250, 1190, 0.072, 0.09);
  bell(432, 423, 0.13, 0.16, 0.04);
}
export function steam() {
  bell(220, 140, 0.08, 0.42);
  bell(330, 180, 0.05, 0.5, 0.04);
  bell(510, 240, 0.04, 0.36, 0.08);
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
