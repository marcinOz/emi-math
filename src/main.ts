import "./style.css";
import {
  initial,
  reduce,
  counts,
  equation,
  slotInfo,
  stepOf,
  stepLabels,
  type Action,
  type Answer,
} from "./game";
import {
  BASKET,
  SLOTS,
  eightPlusFive,
  nextOrder,
  type Mission,
  type Slot,
} from "./missions";
import { Diorama } from "./view";
import { play, silence, unlock, toggleMute, knock, puff, steam } from "./audio";

const STORE = "kuchnia-bao:progress";
type Progress = { lastFinished: string | null; completed: string[] };

const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const food = $("#food"),
  line = $("#line"),
  eq = $("#equation");
const reset = $("#reset"),
  mute = $("#mute"),
  confirm = $("#check"),
  demo = $("#demo"),
  stamp = $("#stamp");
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

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return { lastFinished: null, completed: [] };
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      lastFinished:
        typeof parsed.lastFinished === "string" ? parsed.lastFinished : null,
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((id) => typeof id === "string")
        : [],
    };
  } catch {
    return { lastFinished: null, completed: [] };
  }
}
function saveProgress(mission: Mission) {
  const prev = loadProgress();
  const completed = prev.completed.includes(mission.id)
    ? prev.completed
    : [...prev.completed, mission.id];
  localStorage.setItem(
    STORE,
    JSON.stringify({ lastFinished: mission.id, completed }),
  );
}

let game = initial(eightPlusFive);
let spoken = "";
let serveTimer = 0;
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
const prompt = () => game.mission.prompts[game.cue];
const repeat = () => play(prompt());
function speakIfNeeded() {
  const key = `${game.mission.id}:${game.cue}:${prompt().caption}`;
  if (key === spoken) return;
  spoken = key;
  repeat();
}
function fx() {
  const shakeSlot = game.shake;
  const piece = shakeSlot === null ? null : game.board.slots[shakeSlot];
  return {
    shake: piece?.id ?? null,
    cheer: game.board.phase === "celebrate" || game.board.phase === "closed",
    present: game.board.phase === "closed" || game.stage === "choice",
  };
}
function show(id: string, on: boolean) {
  $(id).hidden = !on;
}
function render() {
  const { board, cue, mission, stage } = game;
  const packing = board.phase === "packing";
  const checked = board.phase !== "packing";
  const closed = board.phase === "closed";
  const celebrate = board.phase === "celebrate";
  line.textContent = mission.prompts[cue].caption;
  document.body.className = [
    stage,
    checked ? "checked" : "",
    celebrate ? "celebrate happy" : "",
    closed || stage === "choice" ? "closed present" : "",
    game.confirmReset ? "reset" : "",
    document.body.classList.contains("talk") ? "talk" : "",
    document.body.classList.contains("puff") ? "puff" : "",
    document.body.classList.contains("portrait") ? "portrait" : "",
  ]
    .filter(Boolean)
    .join(" ");
  show("#ticket", stage === "ticket" && !game.confirmReset);
  show("#predict", stage === "predict" && !game.confirmReset);
  show("#choice", stage === "choice" && !game.confirmReset);
  show("#farewell", stage === "farewell" && !game.confirmReset);
  show("#restart", game.confirmReset);
  placeSpeech();
  $("#ticket-copy").textContent = mission.prompts.ticket.caption;
  $("#ticket-plain").textContent = String(mission.initial);
  $("#ticket-leaf").textContent = String(mission.delivery);
  stamp.hidden = !(celebrate || closed || stage === "choice");
  stamp.textContent = String(mission.initial + mission.delivery);
  const ready = mission.ready(counts(board));
  confirm.toggleAttribute(
    "disabled",
    stage !== "play" || board.phase === "checked" || closed,
  );
  confirm.classList.toggle(
    "call",
    stage === "play" && ((packing && ready) || celebrate),
  );
  $("#check span").textContent = packing || board.phase === "checked"
    ? "Sprawdź"
    : "Zapakuj";
  demo.hidden = !(stage === "play" && packing && game.offerDemo && !ready);
  const nums = equation(game);
  eq.setAttribute("aria-label", nums);
  eq.innerHTML = nums
    .split(" ")
    .map((v) =>
      /^\d+$/.test(v)
        ? `<b class="${checked ? "new" : ""}">${v}</b>`
        : `<span>${v}</span>`,
    )
    .join("");
  const labels = stepLabels(game);
  const current = stepOf(game);
  $("#steps")
    .querySelectorAll("li")
    .forEach((item, i) => {
      const label = labels[i];
      const span = item.querySelector("span");
      if (label && span) span.textContent = label;
      item.toggleAttribute("aria-current", i + 1 === current);
      if (i + 1 === current) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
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
      pulse,
      shake,
    } = slotInfo(game, slot);
    b.dataset["picked"] = String(picked);
    b.dataset["fixed"] = String(!empty && !leaf);
    b.dataset["vacant"] = String(empty);
    b.dataset["space"] = String(space);
    b.dataset["hint"] = String(highlight);
    b.dataset["marked"] = String(marked);
    b.dataset["pulse"] = String(pulse);
    b.dataset["shake"] = String(shake);
    b.style.visibility = closed || stage !== "play" ? "hidden" : "visible";
    b.setAttribute(
      "aria-label",
      `${i < BASKET ? "Koszyk" : "Tacka"}, miejsce ${(i % BASKET) + 1}: ${empty ? "wolne" : leaf ? "bao z listkiem" : "bao"}`,
    );
    b.setAttribute("aria-pressed", String(picked || marked));
    b.tabIndex = stage === "play" && (leaf || empty) ? 0 : -1;
  });
}
function dispatch(action: Action) {
  const prev = game;
  const prevMission = game.mission;
  game = reduce(game, action);
  const { board, cue } = game;
  if (game.mission !== prevMission) scene.rebuild(board);
  const interaction = action.type === "tap" || action.type === "drag";
  const moved = interaction && prev.board.slots !== board.slots;
  if (action.type === "undo" || action.type === "cancelReset") {
    silence();
    puff();
  } else if (interaction) {
    if (moved && prev.mission.ready(counts(prev.board))) silence();
    if (board.selected || prev.board.found !== board.found) puff();
    if (game.shake !== null) puff();
  } else if (action.type === "check" && board.phase === "closed") {
    knock();
    steam();
    document.body.classList.add("puff");
    saveProgress(game.mission);
    window.clearTimeout(serveTimer);
    serveTimer = window.setTimeout(() => dispatch({ type: "serve" }), 900);
  } else if (action.type === "check" && board.phase !== "packing") {
    knock();
  } else if (action.type === "demo") {
    puff();
  }
  if (interaction || board !== prev.board || game.mission !== prevMission)
    scene.draw(board, moved ? knock : undefined, fx());
  else scene.draw(board, undefined, fx());
  render();
  if (
    game.stage !== prev.stage ||
    game.confirmReset !== prev.confirmReset ||
    game.offerDemo !== prev.offerDemo ||
    game.board.phase !== prev.board.phase
  )
    layout();
  if (cue !== prev.cue || game.mission !== prevMission) speakIfNeeded();
  if (game.shake !== null) {
    window.setTimeout(() => {
      if (game.shake !== null) {
        game = { ...game, shake: null };
        render();
        scene.draw(game.board, undefined, fx());
      }
    }, 420);
  }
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
function placeSpeech() {
  const speech = $("#speech");
  speech.style.marginTop = "";
  if (speech.checkVisibility({ checkVisibilityCSS: true }) === false) return;
  const headerBottom = $("header").getBoundingClientRect().bottom;
  const boardTop = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--board-top"),
  );
  const box = speech.getBoundingClientRect();
  const minTop = headerBottom + 10;
  const maxBottom = boardTop - 10;
  let shift = 0;
  if (box.top < minTop) shift = minTop - box.top;
  if (box.bottom + shift > maxBottom) shift -= box.bottom + shift - maxBottom;
  if (box.top + shift < minTop) shift = minTop - box.top;
  if (shift) speech.style.marginTop = `${shift}px`;
}
function layout() {
  cancel();
  render();
  scene.layout(game.board);
  render();
  placeSpeech();
}
layout();
void document.fonts.ready.then(layout);
window.addEventListener("resize", layout);
window.addEventListener("blur", cancel);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) layout();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  const first = unlock();
  if (first) speakIfNeeded();
});
function hit(target: EventTarget | null) {
  return target instanceof HTMLButtonElement
    ? SLOTS[buttons.indexOf(target)]
    : undefined;
}
food.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0 || gesture || game.stage !== "play") return;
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
control(reset, () => dispatch({ type: "askReset" }));
control(confirm, () => dispatch({ type: "check" }));
control(demo, () => dispatch({ type: "demo" }));
control($("#begin"), () => dispatch({ type: "begin" }));
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "#predict [data-answer]",
)) {
  control(button, () =>
    dispatch({
      type: "predict",
      answer: button.dataset["answer"] as Answer,
    }),
  );
}
control($("#next"), () => dispatch({ type: "next", mission: nextOrder(game.mission) }));
control($("#again"), () => dispatch({ type: "again" }));
control($("#finish"), () => dispatch({ type: "end" }));
control($("#replay"), () => dispatch({ type: "replay" }));
control($("#restart-yes"), () => dispatch({ type: "reset" }));
control($("#restart-no"), () => dispatch({ type: "cancelReset" }));
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch(() => console.warn("Gra działa tylko online."));
}
