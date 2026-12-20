import {
  initialSteamer,
  reduceSteamer,
  steamerCounts,
  steamerEquation,
  steamerPrompt,
  steamerReady,
  steamerStep,
  steamerStepLabels,
  type SteamerAction,
  type SteamerGame,
} from "./steamer-game";
import {
  BASKET_SLOTS,
  sixteenBao,
  steamerGuesses,
  type BasketSlot,
  type SteamerMission,
} from "./steamers";
import { SteamerDiorama } from "./steamer-view";
import type { Answer } from "./game";
import { guessReveal } from "./game";
import { steamerTens } from "./steamers";

const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;

export type SteamerPlay = {
  game: SteamerGame;
  start: (mission: SteamerMission) => void;
  layout: () => void;
  render: () => void;
  dispatch: (action: SteamerAction) => void;
  prompt: () => { caption: string; recording: `${string}.mp3` };
};

export function createSteamerPlay(hooks: {
  onSpeak: () => void;
  onChange: () => void;
  onPacked: (game: SteamerGame) => void;
  onChoice: () => void;
}): SteamerPlay {
  const food = $("#steamer-food");
  const canvas = $<HTMLCanvasElement>("#steamer-scene");
  const loose = Array.from({ length: 20 }, (_, id) => {
    const button = document.createElement("button");
    button.className = "loose-bao";
    button.dataset["bao"] = String(id);
    food.append(button);
    return button;
  });
  const basket = BASKET_SLOTS.map((slot) => {
    const button = document.createElement("button");
    button.className = "basket-slot";
    button.dataset["basket"] = String(slot);
    food.append(button);
    return button;
  });
  const tiers = [0, 1].map((tier) => {
    const button = document.createElement("button");
    button.className = "tier-spot";
    button.dataset["tier"] = String(tier);
    food.append(button);
    return button;
  });
  let game = initialSteamer(sixteenBao);
  const scene = new SteamerDiorama(canvas, game.board, { loose, basket, tiers });

  function prompt() {
    return steamerPrompt(game);
  }

  function render() {
    const counts = steamerCounts(game.board);
    $("#tens-count").textContent = String(counts.tens);
    $("#ones-count").textContent = String(counts.ones);
    const nums = steamerEquation(game);
    const eq = $("#equation");
    eq.setAttribute("aria-label", nums);
    eq.innerHTML = nums
      .split(" ")
      .map((part) =>
        /^\d+$/.test(part) ? `<b>${part}</b>` : `<span>${part}</span>`,
      )
      .join("");
    const labels = steamerStepLabels(game);
    const current = steamerStep(game);
    $("#steps")
      .querySelectorAll("li")
      .forEach((item, i) => {
        const label = labels[i];
        const span = item.querySelector("span");
        if (label && span) span.textContent = label;
        item.toggleAttribute("aria-current", i + 1 === current);
      });
    const guesses = steamerGuesses(game.mission);
    document
      .querySelectorAll<HTMLButtonElement>("#predict [data-guess]")
      .forEach((button, i) => {
        const n = guesses[i];
        if (n === undefined) return;
        button.dataset["answer"] = String(n);
        button.textContent = String(n);
        button.setAttribute("aria-label", `Typ ${n}`);
      });
    $("#predict-title").textContent = game.mission.prompts.predict.caption;
    $("#ticket-copy").textContent = game.mission.prompts.ticket.caption;
    $("#ticket-flavor").textContent = game.mission.flavorName;
    $("#ticket-guest").textContent = game.mission.guest;
    $("#ticket-plain").textContent = String(game.mission.total);
    $("#ticket-leaf").textContent = "10";
    $("#ticket-title").textContent = "Parowar na 10 bao";
    const packing = game.stage === "play";
    loose.forEach((button, id) => {
      const visible = packing && game.board.loose.includes(id);
      button.style.visibility = visible ? "visible" : "hidden";
      button.dataset["picked"] = String(game.selected === id);
      button.dataset["hint"] = String(game.hint > 0 && game.board.loose[0] === id);
      button.setAttribute(
        "aria-label",
        visible ? `Luźne bao ${id + 1}` : "Luźne bao schowane",
      );
      button.tabIndex = visible ? 0 : -1;
    });
    basket.forEach((button, slot) => {
      const occupant = game.board.basket[slot];
      button.style.visibility = packing ? "visible" : "hidden";
      button.dataset["vacant"] = String(occupant === null);
      button.dataset["space"] = String(
        packing && game.selected !== null && occupant === null,
      );
      button.dataset["hint"] = String(
        game.hint > 1 && occupant === null && packing,
      );
      button.setAttribute(
        "aria-label",
        `Koszyk, miejsce ${slot + 1}: ${occupant === null ? "wolne" : "bao"}`,
      );
    });
    tiers.forEach((button, tier) => {
      const visible =
        Boolean(game.board.tiers[tier]) &&
        (game.stage === "play" ||
          game.stage === "packed" ||
          game.stage === "conserved");
      button.style.visibility = visible ? "visible" : "hidden";
      button.dataset["hint"] = String(
        visible && (game.stage === "packed" || game.hint > 0),
      );
      button.setAttribute("aria-label", `Pełne piętro ${tier + 1}, stuknij aby rozpakować`);
      button.tabIndex = visible ? 0 : -1;
    });
    const check = $("#check");
    const full = counts.basket === 10;
    check.toggleAttribute(
      "disabled",
      !(
        (game.stage === "play" && (full || steamerReady(game))) ||
        game.stage === "packed" ||
        game.stage === "conserved"
      ),
    );
    $("#check span").textContent =
      game.stage === "packed" || game.stage === "conserved"
        ? "Dalej"
        : full
          ? "Zamknij piętro"
          : "Sprawdź";
    $("#demo").hidden = !(game.stage === "play" && game.offerDemo && !full);
    const chip = $("#guess-chip");
    const guessed =
      (game.stage === "play" || game.stage === "packed") &&
      game.prediction !== null &&
      !game.confirmReset;
    chip.hidden = !guessed || game.stage === "packed" || game.stage === "conserved";
    if (game.prediction === "unknown") chip.textContent = "Twój typ: nie wiem";
    else if (game.prediction !== null)
      chip.textContent = `Twój typ: ${game.prediction}`;
    const reveal = $("#guess-reveal");
    const tens = steamerTens(game.mission.total);
    const outcome =
      game.prediction === null ? null : guessReveal(game.prediction, tens);
    reveal.hidden =
      !(game.stage === "packed" || game.stage === "conserved") ||
      outcome === null ||
      game.confirmReset;
    if (outcome) {
      reveal.textContent = outcome.text.replace("razem jest", "pełnych pięter jest");
      reveal.dataset["match"] = String(outcome.match);
    }
    $("#place-counter").hidden =
      !(game.stage === "play" || game.stage === "packed" || game.stage === "conserved") ||
      game.confirmReset;
    scene.draw(game.board);
  }

  function layout() {
    render();
    scene.layout(game.board);
    render();
  }

  function dispatch(action: SteamerAction) {
    const prev = game;
    game = reduceSteamer(game, action);
    if (game.mission !== prev.mission) scene.rebuild(game.board);
    else scene.draw(game.board);
    render();
    if (prev.stage !== "packed" && game.stage === "packed") hooks.onPacked(game);
    if (game.stage === "choice" && prev.stage !== "choice") hooks.onChoice();
    hooks.onChange();
    if (game.cue !== prev.cue || game.mission !== prev.mission) hooks.onSpeak();
  }

  function start(mission: SteamerMission) {
    game = initialSteamer(mission);
    scene.rebuild(game.board);
    layout();
    hooks.onChange();
  }

  food.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLButtonElement)) return;
    if (target.classList.contains("loose-bao")) {
      const id = Number(target.dataset["bao"]);
      if (Number.isInteger(id)) dispatch({ type: "tapLoose", id });
    } else if (target.classList.contains("basket-slot")) {
      const slot = Number(target.dataset["basket"]) as BasketSlot;
      if (BASKET_SLOTS.includes(slot)) dispatch({ type: "tapBasket", slot });
    } else if (target.classList.contains("tier-spot")) {
      const tier = Number(target.dataset["tier"]);
      if (tier === 0 || tier === 1) dispatch({ type: "unpack", tier });
    }
  });

  return {
    get game() {
      return game;
    },
    start,
    layout,
    render,
    dispatch,
    prompt,
  };
}

export function steamerAnswer(raw: string | undefined): Answer | null {
  if (raw === "unknown") return "unknown";
  const n = Number(raw);
  return Number.isInteger(n) ? n : null;
}
