import { NIGHT_CARDS, type NightId } from "./catalog.ts";

export const nightLines = Object.fromEntries(
  Object.entries(NIGHT_CARDS).map(([id, card]) => [
    id,
    `${card.name}. Koszt many, ${card.cost}. ${"power" in card ? "Moc, " + card.power + "." : "Zaklęcie."} ${card.effect.replaceAll("+", "plus ")}`,
  ]),
) as Record<NightId, string>;

/** Warm island-twist explanations. Keys match IslandTwist.voiceId, plus Mimi's classic island. */
export const twistLines = {
  "twist-mimi": "Słodkie Wzgórza. Tu nie ma dodatkowej magii wyspy.",
  "twist-honey-hive":
    "Miodowy Ul. Źródło z trzema stworzeniami jednego gracza dostaje jeden punkt mocy.",
  "twist-tailwind":
    "Pomyślny Wiatr. Pierwszy skok w turze daje stworzeniu jeden punkt mocy.",
  "twist-snow-gust":
    "Śnieżny Podmuch. Po rundzie trzeciej i szóstej śnieżka zabiera jeden punkt mocy najsilniejszemu stworzeniu. Tarcza ją zatrzymuje.",
  "twist-pearl-tide":
    "Perłowy Przypływ. Jedno źródło daje dwa punkty temu, kto ma tam co najmniej dwa stworzenia.",
  "twist-magic-current":
    "Magiczny Prąd. Pierwsze zaklęcie w turze kosztuje o jeden mniej, ale zawsze co najmniej jeden.",
  "twist-dragon-ember":
    "Smoczy Żar. Na początku rundy siódmej wszystkie stworzenia dostają jeden punkt mocy.",
  "twist-golden-moon":
    "Złoty Księżyc. W rundzie dziewiątej Księżyc jest wart aż trzy punkty.",
  "twist-tide-chest":
    "Skrzynia Przypływu. W rundzie czwartej obie strony dostają darmowe zaklęcie.",
  "twist-firefly-swarm":
    "Rój Świetlików. Na początku rund drugiej, piątej i ósmej zapala się iskra dla obu graczy.",
  "twist-dancing-glow":
    "Tańczący Blask. Światło daje dwa punkty mocy, a po rundzie szóstej zmienia kierunek.",
  "twist-river-current":
    "Rzeczny Prąd. Po punktowaniu w rundach trzeciej i szóstej jedno stworzenie spływa o jedno źródło w prawo.",
  "twist-blooming-dew":
    "Kwitnąca Rosa. Pierwsze stworzenie na oświetlonym źródle dostaje złotą bańkę.",
  "twist-golden-fortress":
    "Złota Twierdza. Stworzenia za trzy lub więcej many wchodzą od razu z tarczą.",
  "twist-spellbook":
    "Księga Czarów. Na starcie i w rundzie szóstej obie strony dostają losowe zaklęcie.",
  "twist-mirror-lake":
    "Lustrzana Tafla. W rundzie piątej pierwsze stworzenie przywołuje obok siebie Lustrzane Odbicie.",
  "twist-nimble-paws":
    "Zwinne Łapy. Stworzenia za jeden albo dwa mogą raz w turze skoczyć na sąsiednie źródło.",
  "twist-three-lantern-phases":
    "Trzy Fazy Latarni. Najpierw świetliki, potem rosa i tarcze, a na końcu świecą wszystkie trzy źródła.",
} as const;

export const nightCues = {
  "intent-blocked": "Plan udaremniony! Rywal musi zmienić ruch.",
  "intent-play": "Rywal planuje zagrać kartę.",
  "intent-move": "Rywal planuje skok.",
  "intent-0": "Cel to Księżyc.",
  "intent-1": "Cel to Gwiazda.",
  "intent-2": "Cel to Słońce.",
  "night-win": "Wygrywasz pojedynek! Twoja latarnia świeci.",
  "night-loss": "Tym razem wygrywa rywal. Możesz spróbować innego planu.",
  "night-shared": "Remis! Wspólne zwycięstwo!",
  "night-light": "W świetle każde stworzenie daje dodatkowy punkt mocy.",
  "night-spark": "Czeka tu twoja iskra.",
};
