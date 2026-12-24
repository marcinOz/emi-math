import { lessons } from "./lessons";
import type { CardId } from "./engine";

const descriptions: Partial<Record<CardId, string>> = {
  bee: "Pszczoła. Kosztuje jeden kryształek many. Ma jeden punkt mocy.",
  chicken:
    "Kurczak. Kosztuje jeden kryształek i ma jeden punkt mocy. Po każdym liczeniu punktów jego moc rośnie o jeden.",
  rabbit: "Królik. Kosztuje dwa kryształki many i ma trzy punkty mocy.",
  frog: "Żaba. Dwa kryształki, dwa punkty mocy. Raz na turę może skoczyć na wolne miejsce przy sąsiednim źródle.",
  dragon:
    "Smok. Kosztuje dwa kryształki. Ma dwa punkty mocy. Przy pięciu i dziesięciu punktach mocy zmienia wygląd.",
  panda:
    "Panda. Trzy kryształki, cztery punkty mocy. Jej tarcza zatrzymuje pierwszą Śnieżynkę.",
  fox: "Lis. Trzy kryształki, dwa punkty mocy. Gdy wchodzi, dodaje po jednym punkcie mocy twoim pozostałym przyjaciołom przy tym źródle.",
  bear: "Niedźwiedź. Kosztuje cztery kryształki many i ma aż sześć punktów mocy!",
  apple:
    "Jabłko. Za jeden kryształek many dodaje dwa punkty mocy twojemu przyjacielowi.",
  snowflake:
    "Śnieżynka. Za dwa kryształki odbiera dwa punkty mocy stworzeniu Mimi. Gdy moc spada do zera, stworzenie znika.",
  cake: "Tort. Kosztuje dwa kryształki. Rozdaj cztery punkty mocy. Możesz kilka razy dotknąć tego samego przyjaciela.",
  mirror:
    "Lustro. Kosztuje trzy kryształki. Dodaje przyjacielowi tyle mocy, ile miał na początku.",
};
export const lines: Record<string, string> = {
  ...descriptions,
  ...{
    moon: "Księżyc. Tu porównujemy sumę mocy twoich przyjaciół z mocą drużyny Mimi.",
    star: "Gwiazda. Po każdej stronie mogą tu stać trzy stworzenia. Dodaj ich moc.",
    sun: "Słońce. Wyższa suma mocy wygrywa. Przy remisie nikt nie dostaje punktu.",
    rounds:
      "Mecz trwa dziewięć rund. Po trzeciej i szóstej zdobywasz po punkcie za każde wygrane źródło. Po dziewiątej po dwa!",
  },
  ...Object.fromEntries(
    Object.entries(lessons).map(([id, line]) => ["lesson-" + id, line]),
  ),
};

// A gesture can replace a cue immediately. Never leave a second player speaking.
const voice = new Audio();
let muted = false;
export function isMuted() {
  return muted;
}
export function setMuted(value: boolean) {
  muted = value;
  if (value) stopVoice();
}
export function stopVoice() {
  voice.onended = voice.onerror = null;
  voice.pause();
  voice.removeAttribute("src");
  voice.load();
}
export function speak(id: string) {
  speakSequence(id);
}

export function speakSequence(...ids: string[]) {
  if (muted) return;
  const clips = ids.filter((id) => Object.hasOwn(lines, id));
  function next() {
    const id = clips.shift();
    if (!id || muted) {
      voice.onended = voice.onerror = null;
      return;
    }
    voice.onended = voice.onerror = next;
    voice.src = import.meta.env.BASE_URL + "dreambound/pl/" + id + ".mp3";
    void voice.play().catch(() => {
      /* The caption stays usable without playback. */
    });
  }
  next();
}
