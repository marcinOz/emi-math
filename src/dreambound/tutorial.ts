import { CARDS, legalActions, type Action, type State } from "./engine";
import { lessons } from "./lessons";
import { speak, stopVoice } from "./narration";
import "./tutorial.css";

type Step = {
  id: string;
  selector?: string;
  wait?: "card" | "slot" | "end";
  card?: string;
  lane?: number;
  index?: number;
};
const intro: Step[] = [
  { id: "welcome", selector: '[data-testid="round"]' },
  { id: "portraits", selector: ".db-player .db-identity" },
  { id: "sources", selector: '[data-testid="track-emi"]' },
  { id: "moonIntro", selector: '[data-testid="lane-emi-0"]' },
  { id: "starIntro", selector: '[data-testid="lane-emi-1"]' },
  { id: "sunIntro", selector: '[data-testid="lane-emi-2"]' },
  { id: "goal", selector: '[data-testid="score-emi"]' },
  { id: "roundsIntro", selector: ".db-scoretimeline" },
  { id: "mana", selector: '[data-testid="energy"]' },
  { id: "bee", wait: "card", card: "bee" },
  { id: "cost" },
  { id: "place", wait: "slot", lane: 0, index: 0 },
  { id: "spent", selector: '[data-testid="energy"]' },
  { id: "apple", wait: "card", card: "apple" },
  { id: "apple", wait: "slot", lane: 0, index: 0 },
  { id: "power", wait: "end", selector: '[data-testid="end-turn"]' },
];
const roundTwo: Step[] = [
  { id: "refill", selector: '[data-testid="energy"]' },
  { id: "draw" },
  { id: "growth" },
  { id: "rabbit", wait: "card", card: "rabbit" },
  { id: "rabbit", wait: "slot", lane: 0, index: 1 },
  { id: "sum", wait: "end", selector: '[data-testid="end-turn"]' },
];
const roundThree: Step[] = [
  { id: "round3", selector: '[data-testid="round"]' },
  { id: "dragon", wait: "card", card: "dragon" },
  { id: "dragon", wait: "slot", lane: 1, index: 0 },
  { id: "dragon", wait: "end", selector: '[data-testid="end-turn"]' },
];

/** View-local guidance: the duel remains the sole authority on legal moves. */
export function createTutorialGuide(
  app: HTMLElement,
  getState: () => State,
  refresh: () => void,
) {
  let queue = [...intro];
  let skipped = false;
  let lastSpoken = "";
  const shown = new Set<string>();
  const step = () => (!skipped ? queue[0] : undefined);
  function advance() {
    queue.shift();
    lastSpoken = "";
    refresh();
  }
  function selector(s: Step): string | undefined {
    if (s.id === "cost") {
      const i = getState().players.emi.hand.indexOf("bee");
      return `[data-card="${i}"] .db-cost`;
    }
    if (s.id === "draw") {
      const i = getState().players.emi.hand.indexOf("dragon");
      return `[data-card="${i}"]`;
    }
    if (s.wait === "card") {
      const index = getState().players.emi.hand.indexOf(s.card as never);
      return index < 0 ? undefined : `[data-card="${index}"]`;
    }
    if (s.wait === "slot")
      return `[data-testid="slot-emi-${s.lane}-${s.index}"]`;
    return s.selector;
  }
  function render() {
    app.querySelector(".db-tutorial")?.remove();
    app
      .querySelectorAll(".db-tutorial-focus")
      .forEach((el) => el.classList.remove("db-tutorial-focus"));
    const s = step();
    if (!s) return;
    const target = selector(s);
    if (target) app.querySelector(target)?.classList.add("db-tutorial-focus");
    const panel = document.createElement("aside");
    panel.className = "db-tutorial";
    panel.setAttribute("aria-live", "polite");
    panel.innerHTML = `<span class="db-tutorial-hand" aria-hidden="true">☝</span><div><b>Trening · ${Math.min(getState().round, 9)} / 9</b><p></p><div class="db-tutorial-actions">${s.wait ? "" : '<button type="button" data-tutorial-next>Dalej</button>'}<button type="button" data-tutorial-replay aria-label="Powtórz wskazówkę">🔊 Powtórz</button><button type="button" data-tutorial-skip>Pomiń wskazówki</button></div></div>`;
    panel.querySelector("p")!.textContent = lessons[s.id] || "";
    panel
      .querySelector("[data-tutorial-next]")
      ?.addEventListener("click", advance);
    panel
      .querySelector("[data-tutorial-replay]")
      ?.addEventListener("click", () => speak("lesson-" + s.id));
    panel
      .querySelector("[data-tutorial-skip]")
      ?.addEventListener("click", () => {
        skipped = true;
        queue = [];
        stopVoice();
        refresh();
      });
    app.append(panel);
    const focus = target ? app.querySelector<HTMLElement>(target) : null;
    if (focus) {
      const a = focus.getBoundingClientRect(),
        b = panel.getBoundingClientRect();
      if (
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top
      ) {
        panel.style.bottom = "auto";
        panel.style.top = "1rem";
      }
    }
    if (lastSpoken !== s.id) {
      lastSpoken = s.id;
      speak("lesson-" + s.id);
    }
  }
  function allows(
    kind: "card" | "slot" | "end",
    value?: string | number,
    index?: number,
  ): boolean {
    const s = step();
    if (!s || getState().round > 3) return true;
    if (s.wait !== kind) return false;
    return kind === "card"
      ? value === s.card
      : kind === "slot"
        ? value === s.lane && index === s.index
        : true;
  }
  function performed(kind: "card" | "slot" | "end") {
    if (getState().round > 3) queue = [];
    else if (step()?.wait === kind) queue.shift();
  }
  function transition(before: State, after: State, action: Action) {
    if (skipped || action.type === "undo") return;
    if (
      action.type === "end" &&
      before.currentPlayer === "emi" &&
      after.currentPlayer === "mimi" &&
      after.round <= 3
    ) {
      const id = after.round === 2 ? "round2" : "mimi";
      queue.push({ id });
    }
    if (after.round > 3 && before.round !== after.round) queue = [];
    if (
      before.round === 1 &&
      after.round === 2 &&
      after.currentPlayer === "mimi"
    )
      queue.push({ id: "round2" });
    if (
      before.currentPlayer === "mimi" &&
      after.currentPlayer === "emi" &&
      after.phase === "duel"
    ) {
      if (after.round === 2 && !shown.has("round2")) {
        shown.add("round2");
        queue.push(...roundTwo);
      }
    }
    if (
      after.round === 3 &&
      after.currentPlayer === "emi" &&
      !shown.has("round3")
    ) {
      shown.add("round3");
      queue.push(...roundThree);
    }
    if (after.round >= 4 && after.round <= 9 && before.round !== after.round) {
      const ids = [
        "",
        "",
        "",
        "",
        "plan",
        "full",
        "secondScore",
        "",
        "prepare",
        "final",
      ];
      const id = ids[after.round];
      if (id && !shown.has(id)) {
        shown.add(id);
        queue.push({ id });
      }
    }
    if (
      after.round > 3 &&
      after.currentPlayer === "emi" &&
      after.phase === "duel"
    ) {
      const available = legalActions(after, "emi");
      for (const [type, id] of [
        ["move", "move"],
        ["retreat", "retreat"],
      ] as const) {
        if (
          !shown.has(id) &&
          available.some((action) => action.type === type)
        ) {
          shown.add(id);
          queue.push({ id });
        }
      }
    }
    if (before.round === 3 && after.round > 3 && !shown.has("later")) {
      shown.add("later");
      queue.push({ id: "later" });
    }
  }
  function syncUndo(state: State) {
    if (skipped || state.round > 3) return;
    const moon = state.players.emi.lanes[0] || [];
    if (state.round === 1)
      queue =
        moon.length === 0
          ? intro.slice(intro.findIndex((s) => s.id === "bee"))
          : moon[0]!.power < 3
            ? intro.slice(intro.findIndex((s) => s.id === "apple"))
            : intro.slice(intro.findIndex((s) => s.id === "power"));
    else if (state.round === 2)
      queue = moon.some((c) => c.card === "rabbit")
        ? roundTwo.slice(-1)
        : roundTwo.slice(3);
    else
      queue = state.players.emi.lanes[1]?.some((c) => c.card === "dragon")
        ? roundThree.slice(-1)
        : roundThree.slice(1);
    lastSpoken = "";
  }
  function aiAction(state: State): Action | null {
    const actions = legalActions(state, "mimi");
    if (state.round > 3 || state.phase !== "duel") return null;
    if (state.history.length)
      return actions.find((a) => a.type === "end") || null;
    return (
      actions.find(
        (a) =>
          a.type === "play" &&
          CARDS[state.players.mimi.hand[a.cardIndex]!]!.power !== undefined &&
          a.lane === (state.round - 1) % 3,
      ) ||
      actions.find((a) => a.type === "end") ||
      null
    );
  }
  return {
    render,
    allows,
    performed,
    transition,
    syncUndo,
    aiAction,
    paused: () => !!step() && getState().round <= 3,
    isSkipped: () => skipped,
  };
}
