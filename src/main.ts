import "./style.css";
import {
  initial,
  reduce,
  counts,
  equation,
  slotInfo,
  type Action,
} from "./game";
import { BASKET, SLOTS, eightPlusFive as mission, type Slot } from "./missions";
import { Diorama } from "./view";
import { play, silence, unlock, toggleMute, knock, puff } from "./audio";

const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const food = $("#food"),
  line = $("#line"),
  eq = $("#equation");
const reset = $("#reset"),
  mute = $("#mute"),
  confirm = $("#check");
const canvas = $<HTMLCanvasElement>("#scene");
if (
  !canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: "low-power",
  })
) {
  $("#fallback").hidden = false;
  throw new Error("WebGL 2 jest niedostępny.");
}
let game = initial(mission);
let first = false;
const buttons = SLOTS.map((slot) => {
  const b = document.createElement("button");
  b.className = "spot";
  b.dataset["slot"] = String(slot);
  food.append(b);
  return b;
});
for (let i = 0; i < 29; i++) {
  const mote = document.createElement("i");
  mote.style.cssText = `left:${(i * 17.1) % 100}%;top:${(i * 9.7) % 32}%;animation-delay:${-i * 0.35}s;`;
  $("#dust").append(mote);
}
const scene = new Diorama(canvas, game.board, buttons);
const repeat = () => play(mission.prompts[game.cue]);
function render() {
  const { board, cue } = game;
  const checked = board.phase !== "packing",
    closed = board.phase === "closed";
  line.textContent = mission.prompts[cue].caption;
  document.body.classList.toggle("checked", checked);
  document.body.classList.toggle("closed", closed);
  reset.classList.toggle("call", cue === "back");
  confirm.classList.toggle("call", mission.ready(counts(board)) && !checked);
  $("#check span").textContent = checked
    ? closed
      ? "Otwórz"
      : "Zamknij"
    : "Sprawdź";
  const nums = equation(game);
  eq.setAttribute("aria-label", nums);
  eq.innerHTML = nums
    .split(" ")
    .map((v, i) =>
      v === "?"
        ? "<i></i>"
        : `<b class="${i === 2 || i === 6 || i === 8 ? "new" : ""}">${v}</b>`,
    )
    .join("");
  buttons.forEach((b, i) => {
    const slot = SLOTS[i];
    if (slot === undefined) return;
    const {
      vacant: empty,
      leaf,
      marked,
      picked,
      space,
      highlight,
    } = slotInfo(game, slot);
    b.dataset["picked"] = String(picked);
    b.dataset["fixed"] = String(!empty && !leaf);
    b.dataset["vacant"] = String(empty);
    b.dataset["space"] = String(space);
    b.dataset["hint"] = String(highlight);
    b.dataset["marked"] = String(marked);
    b.style.visibility = closed ? "hidden" : "visible";
    b.setAttribute(
      "aria-label",
      `${i < BASKET ? "Koszyk" : "Tacka"}, miejsce ${(i % BASKET) + 1}: ${empty ? "wolne" : leaf ? "bao z listkiem" : "bao"}`,
    );
    b.setAttribute("aria-pressed", String(picked || marked));
    b.tabIndex = leaf || empty ? 0 : -1;
  });
}
function dispatch(action: Action) {
  const prev = game;
  game = reduce(game, action);
  const { board, cue } = game;
  const interaction = action.type === "tap" || action.type === "drag";
  const moved = interaction && prev.board.slots !== board.slots;
  if (action.type === "undo") {
    silence();
    puff();
  } else if (interaction) {
    if (moved && mission.ready(counts(prev.board))) silence();
    if (board.selected || prev.board.found !== board.found) puff();
    if (
      (moved && cue === "check") ||
      (cue === "done" && prev.board.found !== board.found) ||
      (cue === "pick" && !first)
    )
      repeat();
  } else {
    if (action.type === "check" && board.phase !== "packing") knock();
    repeat();
  }
  if (interaction || board !== prev.board)
    scene.draw(board, moved ? knock : undefined);
  render();
}

type Gesture = {
  pointer: number;
  slot: Slot;
  x: number;
  y: number;
  drag: boolean;
};
let gesture: Gesture | undefined;
function cancel() {
  if (!gesture) return;
  gesture = undefined;
  scene.press(null);
}
function layout() {
  cancel();
  scene.layout(game.board);
  render();
}
layout();
window.addEventListener("resize", layout);
window.addEventListener("blur", cancel);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) layout();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  first = unlock();
  if (first && food.contains(e.target as Node)) play(mission.prompts.ask);
});
function hit(target: EventTarget | null) {
  return target instanceof HTMLButtonElement
    ? SLOTS[buttons.indexOf(target)]
    : undefined;
}
food.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0 || gesture) return;
  const i = hit(e.target);
  if (i === undefined) return;
  gesture = {
    pointer: e.pointerId,
    slot: i,
    x: e.clientX,
    y: e.clientY,
    drag: false,
  };
  food.setPointerCapture(e.pointerId);
  scene.press(game.board.slots[i]?.id ?? null);
});
food.addEventListener("pointermove", (e) => {
  if (!gesture || e.pointerId !== gesture.pointer) return;
  if (Math.hypot(gesture.x - e.clientX, gesture.y - e.clientY) > 16)
    gesture.drag = true;
  const piece = game.board.slots[gesture.slot];
  if (
    gesture.drag &&
    piece?.kind === "leaf" &&
    game.board.phase === "packing"
  ) {
    scene.press(piece.id, { x: e.clientX, y: e.clientY });
  }
});
food.addEventListener("pointerup", (e) => {
  if (!gesture || e.pointerId !== gesture.pointer) return;
  const { slot, drag } = gesture;
  gesture = undefined;
  const i = hit(document.elementFromPoint(e.clientX, e.clientY));
  if (i === slot && !drag) dispatch({ type: "tap", slot });
  else if (i !== slot && i !== undefined)
    dispatch({ type: "drag", from: slot, to: i });
  else scene.press(null);
});
for (const event of ["pointercancel", "lostpointercapture"])
  food.addEventListener(event, cancel);
food.addEventListener("click", (e) => {
  const i = hit(e.target);
  if (i !== undefined && e.detail === 0) {
    unlock();
    dispatch({ type: "tap", slot: i });
  }
});
function control(el: HTMLElement, handler: () => void) {
  el.addEventListener("click", () => {
    if (gesture) return;
    unlock();
    handler();
  });
}
control($("#speech"), repeat);
control(mute, () => {
  const off = toggleMute();
  mute.setAttribute("aria-pressed", String(off));
  mute.title = off ? "Włącz dźwięk" : "Wycisz";
  mute.setAttribute("aria-label", mute.title);
  if (!off) repeat();
});
control($("#help"), () => dispatch({ type: "help" }));
control($("#undo"), () => dispatch({ type: "undo" }));
control(reset, () => dispatch({ type: "reset" }));
control(confirm, () => dispatch({ type: "check" }));
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch(() => console.warn("Gra działa tylko online."));
}
