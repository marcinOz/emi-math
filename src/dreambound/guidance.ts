import { DREAM_CARDS, EXPANSION, NIGHT_CARDS, ABILITY_TEXT } from "./catalog.ts";
import { cardStats, legalActions, type CardId, type State } from "./engine";

export const effects: Record<CardId, string> = {
  ...Object.fromEntries(Object.entries(NIGHT_CARDS).map(([id, card]) => [id, card.effect])) as Record<keyof typeof NIGHT_CARDS, string>,
  ...Object.fromEntries(Object.entries(DREAM_CARDS).map(([id, card]) => [id, card.effect])) as Record<keyof typeof DREAM_CARDS, string>,
  ...(Object.fromEntries(
    Object.entries(EXPANSION).map(([id, card]) => [
      id,
      ABILITY_TEXT[card.ability],
    ]),
  ) as Record<keyof typeof EXPANSION, string>),
  bee: "Proste stworzenie bez dodatkowej umiejętności.",
  chicken: "Po każdym punktowaniu zyskuje 1 mocy.",
  rabbit: "Silne stworzenie bez dodatkowej umiejętności.",
  frog: "Raz w swojej turze może przeskoczyć do sąsiedniego źródła z wolnym miejscem.",
  dragon: "Jego wygląd zmienia się przy 5 i 10 mocy.",
  panda: "Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.",
  fox: "Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.",
  bear: "Bardzo silne stworzenie bez dodatkowej umiejętności.",
  apple: "Daje +2 mocy jednemu twojemu stworzeniu.",
  snowflake:
    "Odbiera 2 mocy stworzeniu Mimi. Przy 0 mocy stworzenie znika; tarcza Pandy zatrzymuje zaklęcie.",
  cake: "Rozdziel 4 punkty mocy między swoje stworzenia, dotykając ich cztery razy.",
  mirror: "Dodaje twojemu stworzeniu jego bazową moc, podaną na karcie.",
  mimi: "Przy wejściu daje +1 mocy każdemu innemu twojemu stworzeniu na tym źródle.",
  cupcake: "Słodki przyjaciel bez dodatkowej umiejętności.",
  kitten: "Tarcza zatrzymuje pierwszą Śnieżynkę, a potem znika.",
  butterfly: "Lekki przyjaciel bez dodatkowej umiejętności.",
};

export function suggestedCard(state: State): CardId | null {
  if (
    !state.tutorial ||
    state.phase !== "duel" ||
    state.round !== 1 ||
    state.currentPlayer !== "emi"
  )
    return null;
  const side = state.players.emi;
  const legal = legalActions(state, "emi");
  const canPlay = (id: CardId) =>
    legal.some((a) => a.type === "play" && side.hand[a.cardIndex] === id);
  if (
    side.lanes.flat().length === 0 &&
    !side.discard.includes("bee") &&
    canPlay("bee")
  )
    return "bee";
  if (side.lanes.flat().some((c) => c.card === "bee") && canPlay("apple"))
    return "apple";
  return null;
}

export function hint(state: State, selected: number | null): string {
  if (state.phase === "finished")
    return "Pojedynek dobiegł końca. Otwórz wynik lub zagraj ponownie!";
  if (state.currentPlayer === "mimi")
    return "Teraz ruch Mimi. Obserwuj, jak zmienia się moc na źródłach.";
  if (selected !== null) {
    const id = state.players.emi.hand[selected];
    if (!id) return "Wybierz kartę z ręki.";
    if (cardStats(id).cost > state.energy)
      return "Ta karta kosztuje więcej many, niż masz teraz. Wybierz inną lub zakończ turę.";
    if (
      !legalActions(state, "emi").some(
        (a) => a.type === "play" && a.cardIndex === selected,
      )
    )
      return "Nie ma teraz dostępnego celu dla tej karty. Wybierz inną lub zakończ turę.";
    if (id === "cake")
      return "Dotknij swoich stworzeń cztery razy, by rozdzielić moc Tortu.";
    if (id === "zyczko")
      return "Wybierz życzenie: wzmocnij przyjaciela albo dobierz dwie karty.";
    if (id === "lodek" || id === "wicher" || id === "snowflake")
      return "Dotknij wrogiego stworzenia, które ma być celem zaklęcia.";
    if (id === "banka" || id === "kakao" || id === "most" || id === "apple" || id === "piorko" || id === "mirror")
      return "Dotknij swojego stworzenia, które ma otrzymać magię.";
    if (id === "latarnia")
      return "Dotknij źródła, na którym ma zapalić się Iskra.";
    if (id === "kolysanka")
      return "Zagraj Kołysankę, aby wzmocnić wszystkie swoje stworzenia.";
    if (id === "lisek")
      return "Połóż Liska, a potem wskaż dwa swoje stworzenia na różnych źródłach.";
    return "Dotknij podświetlonego miejsca albo przeciągnij na nie kartę.";
  }
  if (!legalActions(state, "emi").some((a) => a.type === "play"))
    return "Nie możesz teraz zagrać żadnej karty. Naciśnij „Zakończ turę”.";
  if (state.phase === "tiebreak")
    return "Dogrywka: zdobądź większą moc na Księżycu, a potem zakończ turę.";
  const suggestion = suggestedCard(state);
  if (suggestion === "bee")
    return "Gramy 9 rund. Wygrywa osoba z większą liczbą punktów ze źródeł. Na początku tury dostajesz 2 punkty many. Wybierz Pszczołę i połóż ją na swoim Księżycu: kosztuje 1 manę.";
  if (suggestion === "apple")
    return "Świetnie! Wybierz Jabłko i dotknij swojego stworzenia, aby dać mu +2 mocy.";
  if (!state.tutorial)
    return "Wybierz kartę i podświetlone miejsce, a potem zakończ turę.";
  const lessons = [
    "",
    "Kiedy skończysz, naciśnij „Zakończ turę”. Niewykorzystana mana nie przechodzi dalej.",
    "Na początku drugiej rundy dostajesz 3 punkty many i dobierasz kartę. Wybierz dostępną kartę i spróbuj zdobyć przewagę na źródle.",
    "Po tej rundzie porównamy moc na każdym źródle. Wyższa moc daje 1 punkt, remis nie daje punktów.",
    "Punkty zostały z nami, a stworzenia zostają na planszy. Wzmacniaj źródła przed kolejnym liczeniem.",
    "Na każdym źródle mieszczą się trzy stworzenia. Żaba może raz na turę przeskoczyć do sąsiedniego źródła.",
    "Po tej rundzie znów liczymy źródła: po 1 punkcie za każde wygrane, nic za remis.",
    "Dotknij wybranej karty ponownie, by poznać jej umiejętność.",
    "Przygotuj się na finał: po rundzie 9 każde wygrane źródło da aż 2 punkty.",
    "Ostatnia runda! Porównaj moc na każdym źródle. Remis źródła nie daje punktów.",
  ];
  return (
    lessons[state.round] ||
    "Wybierz kartę i podświetlone miejsce, a potem zakończ turę."
  );
}
