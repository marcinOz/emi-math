import "./style.css";
import "./festival.css";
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
  orderById,
  type Slot,
} from "./missions";
import { Diorama } from "./view";
import {
  play,
  playAll,
  silence,
  unlock,
  toggleMute,
  knock,
  puff,
  steam,
  tapSoft,
  pickBun,
  plop,
  hmm,
  chime,
  tenFanfare,
  serveStamp,
  guessNote,
  onNarration,
} from "./audio";
import {
  creatorLines,
  islandLine,
  kitchenIntro,
  predictChoices,
} from "./lines";
import {
  awakeLevel,
  completeOrder,
  defaultCharacter,
  kitchenRound,
  keepsakeCopy,
  loadSave,
  nextRoundOrder,
  rememberCharacter,
  roundCopy,
  roundProgress,
  toggleWear,
  wearKeepsakes,
  writeSave,
  type Character,
  type EyeColor,
  type HairColor,
  type Keepsake,
  type Save,
} from "./festival";
import {
  fillAtelierChoices,
  fillKeepsakes,
  paintGuests,
  paintHero,
  showGiftArt,
} from "./festival-ui";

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

let save: Save = loadSave();
let draft: Character = save.character ?? defaultCharacter;
let pendingGifts: Keepsake[] | null = null;
let place: "atelier" | "island" | "kitchen" | "wardrobe" | "gift" = save.character
  ? "island"
  : "atelier";
function persist() {
  writeSave(save);
}
let nowSpeaking: { caption: string; recording: `${string}.mp3` } | null = null;
let kitchenSpeech: { caption: string; recording: `${string}.mp3` } | null = null;
function paintCaptions(text: string) {
  for (const id of ["#atelier-speech", "#festival-speech", "#gift-speech"]) {
    const el = document.querySelector(id);
    if (el) el.textContent = text;
  }
  const note = document.querySelector("#land-note-copy");
  if (note && !$("#land-note").hidden) note.textContent = text;
  if (place === "kitchen") line.textContent = text;
}
function festivalCaption(text: string, recording: `${string}.mp3`) {
  paintCaptions(text);
  play({ caption: text, recording });
}
function speakLine(prompt: { caption: string; recording: `${string}.mp3` }) {
  festivalCaption(prompt.caption, prompt.recording);
}
onNarration((prompt) => {
  nowSpeaking = prompt;
  if (place === "kitchen") kitchenSpeech = prompt;
  paintCaptions(prompt.caption);
});

let game = initial(eightPlusFive);
let spoken = "";
let serveTimer = 0;
let predictTimer = 0;
let reactTimer = 0;
let hitTimer = 0;
let tenPlayed = "";
let palReady = false;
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
scene.rebuild(game.board, game.mission.flavor);
const prompt = () => game.mission.prompts[game.cue];
const repeat = () => {
  if (place === "kitchen" && game.cue === "predict")
    playAll([prompt(), predictChoices]);
  else if (nowSpeaking) play(nowSpeaking);
  else play(prompt());
};
function speakIfNeeded() {
  const key = `${game.mission.id}:${game.cue}:${prompt().caption}`;
  if (key === spoken) return;
  spoken = key;
  kitchenSpeech = prompt();
  if (game.cue === "predict") playAll([prompt(), predictChoices]);
  else play(prompt());
}
function fx() {
  const shakeSlot = game.shake;
  const hitSlot = game.hit;
  const piece = shakeSlot === null ? null : game.board.slots[shakeSlot];
  const hitPiece = hitSlot === null ? null : game.board.slots[hitSlot];
  const fill = counts(game.board).basket;
  return {
    shake: piece?.id ?? null,
    cheer:
      game.board.phase === "celebrate" ||
      game.board.phase === "closed" ||
      game.hit !== null,
    present: game.board.phase === "closed" || game.stage === "choice",
    fill,
    ten:
      game.stage === "play" &&
      game.board.phase === "packing" &&
      game.mission.ready(counts(game.board)),
    pop: hitPiece?.id ?? game.board.selected?.id ?? null,
  };
}
function paintPal() {
  const pal = $<HTMLImageElement>("#kitchen-pal");
  const kind = (save.character ?? defaultCharacter).companion;
  pal.src = `${import.meta.env.BASE_URL}art/pal-${kind}.webp`;
  palReady = true;
}
function burst(x: number, y: number) {
  const box = $("#sparkles");
  box.hidden = false;
  box.replaceChildren();
  for (let i = 0; i < 8; i++) {
    const star = document.createElement("i");
    star.style.left = `${x + (i - 4) * 10}px`;
    star.style.top = `${y - 8 - (i % 3) * 8}px`;
    star.style.animationDelay = `${i * 0.03}s`;
    box.append(star);
  }
  window.setTimeout(() => {
    box.hidden = true;
  }, 820);
}
function flashReact(kind: "nudge" | "hit" | "ten" | "served") {
  document.body.classList.remove("nudge", "hit", "ten", "served");
  document.body.classList.add(kind);
  window.clearTimeout(reactTimer);
  reactTimer = window.setTimeout(() => {
    document.body.classList.remove("hit");
  }, 900);
}
function showNudge(text: string) {
  const nudge = $("#nudge");
  nudge.hidden = false;
  nudge.textContent = text;
  flashReact("nudge");
}
function hideNudge() {
  $("#nudge").hidden = true;
  document.body.classList.remove("nudge");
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
  line.textContent = kitchenSpeech?.caption ?? mission.prompts[cue].caption;
  document.body.className = [
    stage,
    checked ? "checked" : "",
    celebrate ? "celebrate happy" : "",
    closed || stage === "choice" ? "closed present" : "",
    game.confirmReset ? "reset" : "",
    document.body.classList.contains("talk") ? "talk" : "",
    document.body.classList.contains("puff") ? "puff" : "",
    document.body.classList.contains("portrait") ? "portrait" : "",
    document.body.classList.contains("nudge") ? "nudge" : "",
    document.body.classList.contains("hit") ? "hit" : "",
    document.body.classList.contains("ten") ? "ten" : "",
    document.body.classList.contains("served") ? "served" : "",
  ]
    .filter(Boolean)
    .join(" ");
  document.body.dataset["flavor"] = mission.flavor;
  document.body.dataset["fill"] = String(counts(board).basket);
  show("#ticket", stage === "ticket" && !game.confirmReset);
  show("#predict", stage === "predict" && !game.confirmReset);
  show("#choice", stage === "choice" && !game.confirmReset);
  show("#farewell", stage === "farewell" && !game.confirmReset);
  show("#restart", game.confirmReset);
  paintRoundProgress();
  const progress = roundProgress(save);
  $("#choice-copy").textContent = progress.complete
    ? "Możesz wziąć kolejne zamówienie albo wrócić na wyspę."
    : roundCopy.remaining(progress.left);
  $("#restart-copy").textContent = progress.complete
    ? "Możesz też zostać w kuchni."
    : roundCopy.leaveHint;
  placeSpeech();
  $("#ticket-copy").textContent = mission.prompts.ticket.caption;
  $("#ticket-flavor").textContent = mission.flavorName;
  $("#ticket-guest").textContent = mission.guest;
  $("#ticket-plain").textContent = String(mission.initial);
  $("#ticket-leaf").textContent = String(mission.delivery);
  const fill = counts(board).basket;
  const meter = $("#steamer-meter");
  meter.hidden = stage !== "play" || closed || game.confirmReset;
  const glow = $("#steamer-glow");
  glow.hidden = stage !== "play" || closed || game.confirmReset;
  glow.dataset["full"] = String(fill === 10);
  glow.dataset["near"] = String(fill >= 9);
  $("#steamer-count").textContent = String(fill);
  meter.dataset["near"] = String(fill >= 9 && fill < 10);
  meter.dataset["full"] = String(fill === 10);
  const tenNow =
    stage === "play" && packing && mission.ready(counts(board));
  $("#ten-call").hidden = !tenNow || game.confirmReset;
  $("#serve-show").hidden = !closed || stage === "choice" || game.confirmReset;
  $("#serve-copy").textContent = `${mission.flavorName} jedzie do gościa!`;
  if (!palReady) paintPal();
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
      hit,
    } = slotInfo(game, slot);
    b.dataset["picked"] = String(picked);
    b.dataset["fixed"] = String(!empty && !leaf);
    b.dataset["vacant"] = String(empty);
    b.dataset["space"] = String(space);
    b.dataset["hint"] = String(highlight);
    b.dataset["marked"] = String(marked);
    b.dataset["pulse"] = String(pulse);
    b.dataset["shake"] = String(shake);
    b.dataset["hit"] = String(hit);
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
  hideNudge();
  game = reduce(game, action);
  const { board, cue } = game;
  if (game.mission !== prevMission) {
    tenPlayed = "";
    scene.rebuild(board, game.mission.flavor);
  }
  const interaction = action.type === "tap" || action.type === "drag";
  const moved = interaction && prev.board.slots !== board.slots;
  if (action.type === "undo" || action.type === "cancelReset") {
    silence();
    puff();
  } else if (interaction) {
    if (moved && prev.mission.ready(counts(prev.board))) silence();
    if (moved) {
      plop(counts(board).basket);
      const spot = buttons[action.type === "tap" ? action.slot : action.to];
      if (spot) {
        const box = spot.getBoundingClientRect();
        burst(box.left + box.width / 2, box.top);
      }
      flashReact("hit");
      if (game.mission.ready(counts(board)) && tenPlayed !== game.mission.id) {
        tenPlayed = game.mission.id;
        tenFanfare();
        steam();
        flashReact("ten");
        document.body.classList.add("puff");
      }
    } else if (board.selected) {
      pickBun();
      flashReact("hit");
    } else if (prev.board.found !== board.found) {
      chime();
      flashReact(board.phase === "celebrate" ? "ten" : "hit");
      const slot = game.hit;
      const spot = slot === null ? null : buttons[slot];
      if (spot) {
        const box = spot.getBoundingClientRect();
        burst(box.left + box.width / 2, box.top);
      }
    } else if (game.shake !== null || game.cue === "space") {
      hmm();
      showNudge(
        board.phase === "checked"
          ? "Prawie! Szukamy bao z listkiem"
          : "Prawie! Policzmy razem",
      );
    } else tapSoft();
  } else if (action.type === "check" && board.phase === "packing") {
    hmm();
    showNudge("Prawie! Policzmy razem");
  } else if (action.type === "check" && board.phase === "closed") {
    knock();
    steam();
    serveStamp();
    flashReact("served");
    document.body.classList.add("puff");
    {
      const result = completeOrder(save, game.mission.id);
      save = result.save;
      persist();
      pendingGifts = result.gifts.length ? result.gifts : pendingGifts;
    }
    window.clearTimeout(serveTimer);
    serveTimer = window.setTimeout(() => dispatch({ type: "serve" }), 1400);
  } else if (action.type === "check" && board.phase !== "packing") {
    chime();
    flashReact("hit");
  } else if (action.type === "demo") {
    plop(counts(board).basket);
  }
  if (interaction || board !== prev.board || game.mission !== prevMission)
    scene.draw(board, undefined, fx());
  else scene.draw(board, undefined, fx());
  render();
  if (
    game.stage !== prev.stage ||
    game.confirmReset !== prev.confirmReset ||
    game.offerDemo !== prev.offerDemo ||
    game.board.phase !== prev.board.phase
  )
    layout();
  if (
    (cue !== prev.cue || game.mission !== prevMission) &&
    !(action.type === "serve" && pendingGifts?.length)
  )
    speakIfNeeded();
  if (action.type === "askReset")
    festivalCaption(
      roundProgress(save).complete
        ? "Wrócić na wyspę festiwalu?"
        : roundCopy.leaveHint,
      "homeask.mp3",
    );
  if (action.type === "cancelReset")
    festivalCaption("Dobrze, zostajemy w kuchni.", "staykitchen.mp3");
  if (action.type === "serve" && pendingGifts?.length) showGift(pendingGifts);
  if (game.hit !== null) {
    const hit = game.hit;
    window.clearTimeout(hitTimer);
    hitTimer = window.setTimeout(() => {
      if (game.hit === hit) {
        game = { ...game, hit: null };
        render();
        scene.draw(game.board, undefined, fx());
      }
    }, 1200);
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
function hideFestival() {
  $("#atelier").hidden = true;
  $("#festival").hidden = true;
  $("#wardrobe").hidden = true;
  $("#gift").hidden = true;
  $("#land-note").hidden = true;
}
function paintIsland() {
  const look = save.character ?? defaultCharacter;
  paintHero($("#island-emi"), look, save.wearing);
  paintHero($("#wardrobe-hero"), look, save.wearing);
  fillKeepsakes(save, (item) => {
    save = toggleWear(save, item);
    persist();
    paintIsland();
    festivalCaption(keepsakeCopy[item].caption, "wear.mp3");
  });
  const awake = awakeLevel(save);
  $("#festival").dataset["awake"] = String(awake);
  $("#island-art").classList.toggle("alive", awake > 0);
  $("#island-art-wardrobe").classList.toggle("alive", awake > 0);
}
function showAtelier() {
  place = "atelier";
  hideFestival();
  $("#atelier").hidden = false;
  document.body.className = "atelier";
  fillAtelierChoices(
    draft,
    (hair) => {
      draft = { ...draft, hair };
      showAtelier();
      speakLine(creatorLines.hair);
    },
    (hairColor: HairColor) => {
      draft = { ...draft, hairColor };
      showAtelier();
      speakLine(creatorLines.hairColor);
    },
    (eyeColor: EyeColor) => {
      draft = { ...draft, eyeColor };
      showAtelier();
      speakLine(creatorLines.eyeColor);
    },
    (outfit) => {
      draft = { ...draft, outfit };
      showAtelier();
      speakLine(creatorLines.outfit);
    },
    (companion) => {
      draft = { ...draft, companion };
      showAtelier();
      speakLine(creatorLines.friend);
    },
  );
  paintHero($("#atelier-hero"), draft, save.wearing);
}
function islandBackdrop() {
  const ratio = window.innerWidth / window.innerHeight;
  if (ratio < 0.9 || (window.innerWidth <= 760 && window.innerHeight > window.innerWidth))
    return { srcW: 720, srcH: 1280, x: 360, y: 1196, tall: true };
  if (ratio <= 1.25) return { srcW: 1200, srcH: 1200, x: 600, y: 838, tall: false };
  return { srcW: 1280, srcH: 720, x: 640, y: 572, tall: false };
}
function placeIslandHero() {
  const hero = $("#island-emi");
  const viewW = window.innerWidth;
  const viewH = window.innerHeight;
  const back = islandBackdrop();
  let scale: number, left: number, top: number;
  if (back.tall) {
    scale = viewH / back.srcH;
    left = (viewW - back.srcW * scale) / 2;
    top = viewH - back.srcH * scale;
  } else {
    scale = Math.max(viewW / back.srcW, viewH / back.srcH);
    left = (viewW - back.srcW * scale) / 2;
    top = (viewH - back.srcH * scale) / 2;
  }
  const x = left + back.x * scale;
  const y = top + back.y * scale;
  hero.style.left = `${x}px`;
  hero.style.top = `${y}px`;
  hero.style.bottom = "auto";
}
function showIsland(speakNow = false) {
  place = "island";
  hideFestival();
  $("#festival").hidden = false;
  document.body.className = "island";
  paintIsland();
  placeIslandHero();
  const intro = islandLine(awakeLevel(save) > 0);
  $("#festival-speech").textContent = intro.caption;
  nowSpeaking = intro;
  if (speakNow) speakLine(intro);
}
function showWardrobe() {
  place = "wardrobe";
  hideFestival();
  $("#wardrobe").hidden = false;
  document.body.className = "wardrobe";
  paintIsland();
  placeIslandHero();
}
function paintRoundProgress() {
  const progress = roundProgress(save);
  $("#round-progress")
    .querySelectorAll("li")
    .forEach((item) => {
      const id = item.getAttribute("data-order");
      const done = Boolean(id && progress.done.includes(id as (typeof kitchenRound)[number]));
      item.setAttribute("data-done", String(done));
      item.toggleAttribute("aria-current", id === game.mission.id);
    });
  $("#round-hint").textContent = progress.complete
    ? "Runda ukończona. Pamiątki są w szafie."
    : roundCopy.progress;
}
function showGift(kinds: readonly Keepsake[]) {
  place = "gift";
  hideFestival();
  $("#gift").hidden = false;
  document.body.className = "gift";
  showGiftArt(kinds);
  $("#gift-title").textContent = roundCopy.celebration;
  $("#gift-copy").textContent = roundCopy.celebrationDetail;
  $("#gift-speech").textContent = roundCopy.celebration;
  festivalCaption(roundCopy.celebration, "end.mp3");
}
function enterKitchen() {
  place = "kitchen";
  hideFestival();
  game = initial(orderById(nextRoundOrder(save)));
  spoken = `${game.mission.id}:ticket:${game.mission.prompts.ticket.caption}`;
  kitchenSpeech = kitchenIntro;
  nowSpeaking = kitchenIntro;
  tenPlayed = "";
  paintPal();
  scene.rebuild(game.board, game.mission.flavor);
  layout();
  playAll([kitchenIntro, game.mission.prompts.ticket]);
}
function leaveKitchen() {
  silence();
  window.clearTimeout(serveTimer);
  window.clearTimeout(predictTimer);
  hideNudge();
  $("#sparkles").hidden = true;
  game = { ...game, confirmReset: false };
  kitchenSpeech = null;
  if (pendingGifts?.length) {
    showGift(pendingGifts);
    return;
  }
  showIsland(true);
}
paintGuests();
if (place === "atelier") showAtelier();
else showIsland();
void document.fonts.ready.then(() => {
  if (place === "kitchen") layout();
});
window.addEventListener("resize", () => {
  if (place === "kitchen") layout();
  if (place === "island" || place === "wardrobe") placeIslandHero();
});
window.addEventListener("blur", cancel);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && place === "kitchen") layout();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  const first = unlock();
  if (first) {
    if (place === "kitchen") speakIfNeeded();
    else if (place === "atelier") speakLine(creatorLines.intro);
    else if (place === "island") speakLine(islandLine(awakeLevel(save) > 0));
  }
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
control($("#ticket-speech"), repeat);
control($("#predict-speech"), repeat);
function syncMute(off: boolean) {
  mute.setAttribute("aria-pressed", String(off));
  mute.title = off ? "Włącz dźwięk" : "Wycisz";
  mute.setAttribute("aria-label", mute.title);
  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-mute]")) {
    button.setAttribute("aria-pressed", String(off));
    button.title = mute.title;
    button.setAttribute("aria-label", mute.title);
  }
}
control(mute, () => {
  const off = toggleMute();
  syncMute(off);
  if (!off && place === "kitchen") repeat();
});
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-mute]")) {
  control(button, () => {
    const off = toggleMute();
    syncMute(off);
    if (!off && place === "kitchen") repeat();
  });
}
control($("#help"), () => dispatch({ type: "help" }));
control($("#undo"), () => dispatch({ type: "undo" }));
control(reset, () => {
  if (game.stage === "ticket" || game.stage === "farewell") leaveKitchen();
  else dispatch({ type: "askReset" });
});
control(confirm, () => dispatch({ type: "check" }));
control(demo, () => dispatch({ type: "demo" }));
control($("#begin"), () => dispatch({ type: "begin" }));
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "#predict [data-answer]",
)) {
  control(button, () => {
    if (predictTimer) return;
    for (const other of document.querySelectorAll<HTMLButtonElement>(
      "#predict [data-answer]",
    ))
      other.setAttribute("aria-pressed", String(other === button));
    guessNote();
    flashReact("hit");
    predictTimer = window.setTimeout(() => {
      predictTimer = 0;
      dispatch({
        type: "predict",
        answer: button.dataset["answer"] as Answer,
      });
      for (const other of document.querySelectorAll<HTMLButtonElement>(
        "#predict [data-answer]",
      ))
        other.setAttribute("aria-pressed", "false");
    }, 640);
  });
}
control($("#next"), () =>
  dispatch({
    type: "next",
    mission: roundProgress(save).complete
      ? nextOrder(game.mission)
      : orderById(nextRoundOrder(save)),
  }),
);
control($("#again"), () => dispatch({ type: "again" }));
control($("#finish"), () => {
  dispatch({ type: "end" });
  if (pendingGifts?.length) showGift(pendingGifts);
  else leaveKitchen();
});
control($("#replay"), () => leaveKitchen());
control($("#restart-yes"), () => leaveKitchen());
control($("#restart-no"), () => dispatch({ type: "cancelReset" }));
control($("#atelier-done"), () => {
  save = rememberCharacter(save, draft);
  persist();
  showIsland(true);
});
control($("#atelier-speech"), () =>
  speakLine(nowSpeaking ?? creatorLines.intro),
);
control($("#festival-speech"), () =>
  speakLine(nowSpeaking ?? islandLine(awakeLevel(save) > 0)),
);
control($("#land-kitchen"), () => {
  enterKitchen();
});
function restLand(copy: string, recording: `${string}.mp3`) {
  $("#land-note").hidden = false;
  $("#land-note-copy").textContent = copy;
  festivalCaption(copy, recording);
}
control($("#land-stage"), () =>
  restLand("Scena Iskier jeszcze odpoczywa.", "stageland.mp3"),
);
control($("#land-lab"), () =>
  restLand("Pracownia Eliksirów jeszcze odpoczywa.", "lablan.mp3"),
);
control($("#land-meadow"), () =>
  restLand("Mapa Polany i Lotów jeszcze odpoczywa.", "meadowland.mp3"),
);
control($("#land-note-close"), () => {
  $("#land-note").hidden = true;
});
control($("#island-emi"), () => {
  draft = save.character ?? defaultCharacter;
  showAtelier();
  speakLine(creatorLines.intro);
});
control($("#wardrobe-open"), () => {
  showWardrobe();
  festivalCaption("Tu możesz zmienić wygląd i założyć pamiątki.", "wardrobe.mp3");
});
control($("#wardrobe-close"), () => showIsland(true));
control($("#wardrobe-look"), () => {
  draft = save.character ?? defaultCharacter;
  showAtelier();
});
control($("#gift-speech"), () => {
  if (pendingGifts?.length)
    festivalCaption(roundCopy.celebration, "end.mp3");
});
function afterGift(next: "island" | "wardrobe") {
  pendingGifts = null;
  if (next === "wardrobe") {
    showWardrobe();
    festivalCaption("Tu możesz zmienić wygląd i założyć pamiątki.", "wardrobe.mp3");
    return;
  }
  showIsland(true);
}
control($("#gift-wear"), () => {
  if (pendingGifts?.length) {
    save = wearKeepsakes(save, pendingGifts);
    persist();
  }
  afterGift("island");
});
control($("#gift-wardrobe"), () => {
  if (pendingGifts?.length) {
    save = wearKeepsakes(save, pendingGifts);
    persist();
  }
  afterGift("wardrobe");
});
control($("#gift-later"), () => afterGift("island"));
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(`${import.meta.env.BASE_URL}sw.js`)
    .catch(() => console.warn("Gra działa tylko online."));
}
