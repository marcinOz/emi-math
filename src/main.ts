import { setupBackup } from "./backup.ts";
import "./style.css";
import "./festival.css";
import "./title.css";
import { play, silence, unlock, toggleMute, onNarration } from "./audio";
import { creatorLines, islandLine, titleLine } from "./lines";
import { createDreamboundPlay } from "./dreambound/play";
import { createRestaurantPlay } from "./restaurant/play";
import { recordSale } from "./festival";
import { lastWriteSucceeded } from "./saves";
import {
  awakeLevel,
  defaultCharacter,
  emptySave,
  keepsakeCopy,
  steamerCopy,
  rememberCharacter,
  roundCopy,
  toggleWear,
  wearKeepsakes,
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
import {
  activateSlot,
  activeSave,
  claimEmptySlot,
  continueSlot,
  eraseSlot,
  eraseWarning,
  firstEmptySlot,
  fromSlotRecord,
  hasAnySave,
  loadBook,
  persistActive,
  showcaseSlot,
  writeActiveDuel,
  writeActiveDeck,
  writeActiveCampaign,
  type SaveBook,
  type SlotIndex,
} from "./saves";
import { fillSaveSlots, paintTitleHero } from "./title-ui";

const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
let book: SaveBook = loadBook();
setupBackup();
let save: Save = activeSave(book);
let draft: Character = save.character ?? defaultCharacter;
let pendingGifts: Keepsake[] | null = null;
let place:
  | "title"
  | "saves"
  | "atelier"
  | "island"
  | "kitchen"
  | "wardrobe"
  | "gift"
  | "dreambound" = "title";
let eraseTarget: SlotIndex | null = null;
let holdTimer = 0;
const HOLD_MS = 2000;
function persist() {
  book = persistActive(book, save);
}
let nowSpeaking: { caption: string; recording: `${string}.mp3` } | null = null;
function paintCaptions(text: string) {
  for (const id of ["#atelier-speech", "#festival-speech", "#gift-speech"]) {
    const el = document.querySelector(id);
    if (el) el.textContent = text;
  }
  const note = document.querySelector("#land-note-copy");
  if (note && !$("#land-note").hidden) note.textContent = text;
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
  if (place === "kitchen") return;
  paintCaptions(prompt.caption);
});

function hideFestival() {
  $("#title").hidden = true;
  $("#saves").hidden = true;
  $("#save-guard").hidden = true;
  $("#atelier").hidden = true;
  $("#festival").hidden = true;
  $("#wardrobe").hidden = true;
  $("#gift").hidden = true;
  $("#land-note").hidden = true;
}
function paintTitle() {
  const slot = showcaseSlot(book);
  const record = slot === null ? null : book.slots[slot];
  const showHero = Boolean(record?.character);
  $("#title-hero").dataset["empty"] = String(!showHero);
  if (showHero && record) paintTitleHero($("#title-cast"), record);
  else $("#title-cast").replaceChildren();
  const anySave = hasAnySave(book);
  $("#title-continue").hidden = !anySave;
  $("#title-new").hidden = false;
  $("#title-new").classList.toggle("secondary", anySave);
  $("#title-saves").hidden = false;
  $("#title-copy").textContent = anySave
    ? "Twoja przygoda czeka. Możesz kontynuować albo wybrać zapis."
    : "Wyspy czekają w słońcu. Zacznij nową przygodę.";
}
function showTitle(speakNow = false) {
  place = "title";
  hideFestival();
  $("#title").hidden = false;
  document.body.className = "title";
  paintTitle();
  const line = titleLine(hasAnySave(book));
  nowSpeaking = line;
  if (speakNow) speakLine(line);
}
function showSaves() {
  place = "saves";
  hideFestival();
  $("#saves").hidden = false;
  document.body.className = "saves";
  $("#saves-copy").textContent =
    firstEmptySlot(book) === null
      ? "Wszystkie zapisy są zajęte. Wybierz przygodę albo poproś dorosłego, jeśli trzeba zwolnić miejsce."
      : "Wybierz przygodę. W „Kopie i kod” znajdziesz kod odzyskiwania.";
  fillSaveSlots(book, openSlot, askErase);
}
function openSlot(slot: SlotIndex) {
  const record = book.slots[slot];
  if (!record) {
    const claimed = claimEmptySlot(book, slot);
    if (!claimed) {
      showSaves();
      return;
    }
    book = claimed;
    save = emptySave();
    draft = defaultCharacter;
    pendingGifts = null;
    showAtelier();
    speakLine(creatorLines.intro);
    return;
  }
  book = activateSlot(book, slot);
  save = fromSlotRecord(book.slots[slot]);
  draft = save.character ?? defaultCharacter;
  pendingGifts = null;
  if (save.character) showIsland(true);
  else {
    showAtelier();
    speakLine(creatorLines.intro);
  }
}
function continueAdventure() {
  const slot = continueSlot(book);
  if (slot === null) {
    startNewAdventure();
    return;
  }
  openSlot(slot);
}
function startNewAdventure() {
  const empty = firstEmptySlot(book);
  if (empty === null) {
    showSaves();
    return;
  }
  openSlot(empty);
}
function cancelHold() {
  window.clearTimeout(holdTimer);
  holdTimer = 0;
  $("#erase-hold").classList.remove("holding");
}
function closeErase() {
  cancelHold();
  eraseTarget = null;
  $("#save-guard").hidden = true;
}
function askErase(slot: SlotIndex) {
  const record = book.slots[slot];
  if (!record) return;
  eraseTarget = slot;
  cancelHold();
  $("#save-guard").hidden = false;
  $("#guard-step-ask").hidden = false;
  $("#guard-step-hold").hidden = true;
  $("#guard-title").textContent = "Zostawić ten zapis?";
  $("#guard-copy").textContent = eraseWarning(slot, fromSlotRecord(record));
}
function showEraseHold() {
  if (eraseTarget === null) return;
  $("#guard-step-ask").hidden = true;
  $("#guard-step-hold").hidden = false;
  $("#guard-title").textContent = "Na pewno usunąć?";
  $("#guard-copy").textContent =
    "Przytrzymaj przycisk przez chwilę, żeby usunąć ten zapis. Jeśli puścisz wcześniej, zapis zostanie.";
}
function finishErase() {
  if (eraseTarget === null) return;
  book = eraseSlot(book, eraseTarget);
  save = activeSave(book);
  draft = save.character ?? defaultCharacter;
  closeErase();
  showSaves();
}
function startHold() {
  if (eraseTarget === null) return;
  cancelHold();
  $("#erase-hold").classList.add("holding");
  holdTimer = window.setTimeout(() => finishErase(), HOLD_MS);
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
  if (
    ratio < 0.9 ||
    (window.innerWidth <= 760 && window.innerHeight > window.innerWidth)
  )
    return { srcW: 720, srcH: 1280, x: 360, y: 1196, tall: true };
  if (ratio <= 1.25)
    return { srcW: 1200, srcH: 1200, x: 600, y: 838, tall: false };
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
function showGift(kinds: readonly Keepsake[]) {
  place = "gift";
  hideFestival();
  $("#gift").hidden = false;
  document.body.className = "gift";
  showGiftArt(kinds);
  const steamerGift = kinds.includes("steamer") && kinds.length === 1;
  $("#gift-title").textContent = steamerGift
    ? steamerCopy.celebration
    : roundCopy.celebration;
  $("#gift-copy").textContent = steamerGift
    ? steamerCopy.celebrationDetail
    : roundCopy.celebrationDetail;
  $("#gift-speech").textContent = $("#gift-title").textContent;
  festivalCaption(
    steamerGift ? steamerCopy.celebrationDetail : roundCopy.celebration,
    steamerGift ? "giftsteamer.mp3" : "end.mp3",
  );
}
let muted = false;
function changeSound() {
  muted = toggleMute();
  syncMute(muted);
  return muted;
}

function enterKitchen() {
  const root = $("#restaurant");
  if (!window.WebGL2RenderingContext) {
    $("#fallback").hidden = false;
    return;
  }
  silence();
  place = "kitchen";
  hideFestival();
  document.body.className = "restaurant";
  root.hidden = false;
  const chef = {
    ...(save.character ?? defaultCharacter),
    wearing: save.wearing,
  };
  const restaurant = createRestaurantPlay(root, chef, save.restaurant.balance, {
    progress: save.restaurant,
    updateProgress(progress) {
      save = { ...save, restaurant: progress };
      persist();
      return lastWriteSucceeded();
    },
    hasServed:
      save.restaurant.progression.length > 0 ||
      (save.restaurant.completedRounds?.length ?? 0) > 0,
    experience: save.restaurant.experience,
    hasTriedPair: save.restaurant.progression.some((id) =>
      id.startsWith("restaurant-duo-"),
    ),
    muted,
    mute: changeSound,
    sale(orderId, balance) {
      const result = recordSale(save, orderId, balance);
      save = result.save;
      if (result.gifts.length) pendingGifts = result.gifts;
      persist();
      return lastWriteSucceeded();
    },
    exit() {
      silence();
      restaurant.dispose();
      root.replaceChildren();
      root.hidden = true;
      if (pendingGifts?.length) showGift(pendingGifts);
      else showIsland(true);
    },
  });
}
function enterDreambound() {
  silence();
  place = "dreambound";
  hideFestival();
  document.body.className = "dreambound";
  const root = $("#dreambound");
  root.hidden = false;
  const slot = book.activeSlot ?? book.lastPlayedSlot;
  const saved = slot === null ? null : (book.slots[slot]?.dreambound ?? null);
  const dispose = createDreamboundPlay(
    root,
    saved,
    slot === null ? null : (book.slots[slot]?.dreamboundDeck ?? null),
    slot === null ? null : (book.slots[slot]?.dreamboundCampaign ?? null),
    (campaign) => {
      const previous = book;
      book = writeActiveCampaign(book, save, campaign);
      return book !== previous;
    },
    (deck) => {
      const previous = book;
      book = writeActiveDeck(book, save, deck);
      return book !== previous;
    },
    (duel) => {
      const previous = book;
      book = writeActiveDuel(book, save, duel);
      if (book === previous) return null;
      const active = book.activeSlot ?? book.lastPlayedSlot;
      return active === null
        ? null
        : (book.slots[active]?.dreamboundCampaign ?? null);
    },
    () => {
      dispose();
      root.hidden = true;
      if (location.hash === "#dreambound")
        history.replaceState(null, "", location.pathname + location.search);
      if (save.character) showIsland();
      else showTitle();
    },
  );
}
paintGuests();
for (let i = 0; i < 18; i++) {
  const sparkle = document.createElement("i");
  sparkle.style.cssText = `left:${(i * 17.3) % 100}%;top:${(i * 11.7) % 62}%;animation-delay:${-i * 0.28}s;`;
  $("#title-sparkles").append(sparkle);
  const petal = document.createElement("i");
  petal.style.cssText = `left:${(i * 13.9) % 100}%;animation-delay:${-i * 0.7}s;animation-duration:${9 + (i % 5)}s;`;
  $("#title-petals").append(petal);
}
if (location.hash === "#dreambound") enterDreambound();
else showTitle();
window.addEventListener("resize", () => {
  if (place === "island" || place === "wardrobe") placeIslandHero();
});
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  const first = unlock();
  if (first) {
    if (place === "atelier") speakLine(creatorLines.intro);
    else if (place === "island") speakLine(islandLine(awakeLevel(save) > 0));
    else if (place === "title" || place === "saves")
      speakLine(titleLine(hasAnySave(book)));
  }
});
function control(el: HTMLElement, handler: () => void) {
  el.addEventListener("click", () => {
    unlock();
    handler();
  });
}
function syncMute(off: boolean) {
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-mute]",
  )) {
    button.setAttribute("aria-pressed", String(off));
    button.title = off ? "Włącz dźwięk" : "Wycisz";
    button.setAttribute("aria-label", button.title);
  }
}
for (const button of document.querySelectorAll<HTMLButtonElement>(
  "[data-mute]",
)) {
  control(button, changeSound);
}
control($("#title-continue"), () => continueAdventure());
control($("#title-new"), () => startNewAdventure());
control($("#title-saves"), () => showSaves());
control($("#saves-back"), () => showTitle());
control($("#erase-keep"), () => closeErase());
control($("#erase-keep-hold"), () => closeErase());
control($("#erase-next"), () => showEraseHold());
control($("#title-return"), () => {
  persist();
  showTitle(true);
});
$("#erase-hold").addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  unlock();
  startHold();
});
for (const event of ["pointerup", "pointercancel", "pointerleave"])
  $("#erase-hold").addEventListener(event, cancelHold);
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
control($("#dreambound-open"), enterDreambound);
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
  festivalCaption(
    "Tu możesz zmienić wygląd i założyć pamiątki.",
    "wardrobe.mp3",
  );
});
control($("#wardrobe-close"), () => showIsland(true));
control($("#wardrobe-look"), () => {
  draft = save.character ?? defaultCharacter;
  showAtelier();
});
control($("#gift-speech"), () => {
  if (pendingGifts?.length) festivalCaption(roundCopy.celebration, "end.mp3");
});
function afterGift(next: "island" | "wardrobe") {
  pendingGifts = null;
  if (next === "wardrobe") {
    showWardrobe();
    festivalCaption(
      "Tu możesz zmienić wygląd i założyć pamiątki.",
      "wardrobe.mp3",
    );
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
