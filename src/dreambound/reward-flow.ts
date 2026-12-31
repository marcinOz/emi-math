import { isNight, REGULAR_PATTERNS, type Campaign } from "./campaign.ts";
import type { State } from "./engine.ts";

/** Describe only the settlement of this duel; older queued offers remain untouched. */
export function resultReward(before: Campaign, after: Campaign, state: State) {
  const settled = Boolean(
    state.duelId &&
    !before.settled.includes(state.duelId) &&
    after.settled.includes(state.duelId),
  );
  const offer =
    settled && after.pending.some((item) => item.id === state.duelId);
  const automatic =
    settled &&
    (after.owned.some(
      (id) => !before.owned.includes(id) && id !== (state.opponent ?? "mimi"),
    ) ||
      after.golden.some((id) => !before.golden.includes(id)));
  const automaticCards = settled
    ? [
        ...after.owned.filter(
          (id) =>
            !before.owned.includes(id) && id !== (state.opponent ?? "mimi"),
        ),
        ...after.golden.filter((id) => !before.golden.includes(id)),
      ]
    : [];
  return {
    settled,
    automaticCards,
    offer,
    automatic,
    firstInQueue: offer && after.pending[0]?.id === state.duelId,
    exhausted:
      REGULAR_PATTERNS.every((id) => after.owned.includes(id)) &&
      after.owned.every((id) => after.golden.includes(id)),
    fragmentGain: settled && state.winner === "mimi" ? 1 : 0,
    fragmentCount: after.fragment,
  };
}

export function resultNoticeText(
  context: ReturnType<typeof resultReward>,
  state: State,
) {
  const noNightPrize =
    isNight(state.opponent) && !context.automatic && !context.offer;
  const message =
    noNightPrize && state.winner === "shared"
      ? "Remis! Żeby zdobyć kolejną kartę wyspy, wygraj pojedynek."
      : noNightPrize && state.winner === "mimi" && context.fragmentCount === 0
        ? "Masz już wszystkie złote wersje swoich kart z tego rozdziału. Spróbuj zdobyć nową kartę wyspy."
        : noNightPrize && state.winner === "emi"
          ? "Wygrywasz! Masz już komplet kart tej wyspy i ich złotych wersji."
          : state.winner === "emi" && state.opponent === "strazniczka"
            ? "Udało się! Latarnia Snów świeci, a Kraina Zapomnianych Snów jest ocalona. Możesz wrócić na wszystkie wyspy i odkryć pozostałe karty."
            : context.fragmentGain
              ? context.fragmentCount === 1
                ? "Zdobywasz fragment! Masz 1 z 2 fragmentów. Dwa fragmenty dają wybór karty."
                : "Zdobywasz drugi fragment! Dwa fragmenty zamieniają się w prezent."
              : state.winner === "shared"
                ? "Wspólne zwycięstwo daje prezent!"
                : "Za zwycięstwo otrzymujesz prezent!";
  const completion = context.automatic
    ? "Zdobyta karta została dodana do kolekcji."
    : !context.offer && context.exhausted && context.fragmentCount !== 1
      ? "Wszystkie dostępne karty i złote warianty są już w kolekcji."
      : context.offer && !context.firstInQueue
        ? "Nagroda za ten pojedynek czeka w kolejce. Najpierw odbierz wcześniejszy prezent."
        : "";
  return { message, completion };
}
