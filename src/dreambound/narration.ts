import { nightLines, nightCues, twistLines } from "./night-lines.ts";
import { lessons } from "./lessons";
import { isKnownCard, type CardId } from "./engine";
import { extraLines, newLines } from "./card-lines.ts";

const descriptions = {
  ...newLines,
  ...nightLines,
  bee: "Pszczoła. Kosztuje jeden kryształek many. Ma jeden punkt mocy.",
  chicken:
    "Kurczak. Kosztuje jeden kryształek i ma jeden punkt mocy. Po każdym liczeniu punktów jego moc rośnie o jeden.",
  rabbit: "Królik. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  frog: "Żaba. Dwa kryształki, dwa punkty mocy. Raz na turę może skoczyć na wolne miejsce przy sąsiednim źródłe.",
  dragon:
    "Smok. Kosztuje dwa kryształki. Ma dwa punkty mocy. Przy pięciu i dziesięciu punktach mocy zmienia wygląd.",
  panda:
    "Panda. Trzy kryształki, cztery punkty mocy. Jej tarcza zatrzymuje pierwszą Śnieżynkę.",
  fox: "Lis. Trzy kryształki, dwa punkty mocy. Gdy wchodzi, dodaje po jednym punkcie mocy twoim pozostałym przyjaciołom przy tym źródłe.",
  bear: "Niedźwiedź. Kosztuje cztery kryształki many i ma aż sześć punktów mocy!",
  apple:
    "Jabłko. Za jeden kryształek many dodaje dwa punkty mocy twojemu przyjacielowi.",
  cake: "Tort. Kosztuje dwa kryształki. Rozdaj cztery punkty mocy. Możesz kilka razy dotknąć tego samego przyjaciela.",
  mirror:
    "Lustro. Kosztuje trzy kryształki. Dodaje przyjacielowi tyle mocy, ile miał na początku.",
} satisfies Partial<Record<CardId | "moon", string>>;
export const lines: Record<string, string> = {
  ...descriptions,
  ...extraLines,
  ...twistLines,
  ...nightCues,
  ...{
    star: "Gwiazda. Po każdej stronie mogą tu stać trzy stworzenia. Dodaj ich moc.",
    sun: "Słońce. Wyższa suma mocy wygrywa. Przy remisie nikt nie dostaje punktu.",
    rounds:
      "Mecz trwa dziewięć rund. Po trzeciej i szóstej zdobywasz po punkcie za każde wygrane źródło. Po dziewiątej po dwa!",
  },
  ...Object.fromEntries(
    Object.entries(lessons).map(([id, line]) => ["lesson-" + id, line]),
  ),
};

// A gesture replaces the current cue; sequence callbacks cannot revive an old cue.
const voice = new Audio();
let muted = false;
let active: string | null = null;
let generation = 0;
function updateButtons() {
  document.querySelectorAll<HTMLElement>("[data-listen]").forEach((button) => {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset["listen"] === active),
    );
  });
}
export function isSpeaking(id: string) {
  return active === id;
}
export function isMuted() {
  return muted;
}
export function setMuted(value: boolean) {
  muted = value;
  if (value) stopVoice();
}
export function stopVoice() {
  generation++;
  active = null;
  voice.onended = voice.onerror = null;
  voice.pause();
  voice.removeAttribute("src");
  voice.load();
  updateButtons();
}
export function speak(id: string) {
  if (isKnownCard(id) && active === id) {
    stopVoice();
    return;
  }
  speakSequence(id);
}

export function speakSequence(...ids: string[]) {
  stopVoice();
  if (muted) return;
  const clips = ids.filter((id) => Object.hasOwn(lines, id));
  const current = generation;
  function next() {
    if (current !== generation) return;
    const id = clips.shift();
    if (!id || muted) {
      active = null;
      voice.onended = voice.onerror = null;
      updateButtons();
      return;
    }
    active = id;
    updateButtons();
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      next();
    };
    voice.onended = voice.onerror = finish;
    voice.src = import.meta.env.BASE_URL + "dreambound/pl/" + id + ".mp3";
    void voice.play().catch(finish);
  }
  next();
}
