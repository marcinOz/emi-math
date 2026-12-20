import {
  initialSteamer,
  reduceSteamer,
  steamerCounts,
  steamerEquation,
  steamerGuessReveal,
  steamerPrompt,
  steamerReady,
  steamerStep,
  steamerStepLabels,
  steamerTierLabel,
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
import { SteamerDiorama, type SteamerFx } from "./steamer-view";
import type { Answer } from "./game";
import {
  chime,
  hmm,
  knock,
  pickBun,
  plop,
  puff,
  serveStamp,
  steam,
  tapSoft,
  tenFanfare,
} from "./audio";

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
  let tenPlayed = "";
  const scene = new SteamerDiorama(canvas, game.board, { loose, basket, tiers });
  let gesture:
    | {
        pointer: number;
        kind: "loose" | "basket" | "tier";
        id: number;
        x: number;
        y: number;
        drag: boolean;
      }
    | undefined;

  function prompt() {
    return steamerPrompt(game);
  }

  function fx(prev?: SteamerGame): SteamerFx {
    const fill = steamerCounts(game.board).basket;
    return {
      shake: game.shake,
      selected: game.selected,
      fill,
      ten: game.stage === "play" && fill === 10,
      cheer: game.stage === "packed" || game.stage === "conserved",
      sealing: Boolean(
        prev &&
          prev.board.tiers.length < game.board.tiers.length &&
          steamerCounts(prev.board).basket === 10,
      ),
      unpacking: Boolean(
        prev && prev.board.tiers.length > game.board.tiers.length,
      ),
    };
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

  function render() {
    const counts = steamerCounts(game.board);
    $("#tens-count").textContent = String(counts.tens);
    $("#ones-count").textContent = String(counts.ones);
    const tensLabel = $("#place-counter p span");
    if (tensLabel) tensLabel.textContent = steamerTierLabel(counts.tens);
    const onesLabel = $("#place-counter p + p span");
    if (onesLabel)
      onesLabel.textContent = counts.ones === 1 ? "luźne bao" : "luźne bao";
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
        if (i + 1 === current) item.setAttribute("aria-current", "step");
        else item.removeAttribute("aria-current");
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
    const verifying = game.stage === "packed" || game.stage === "conserved";
    loose.forEach((button, id) => {
      const visible =
        (packing || game.stage === "conserved") && game.board.loose.includes(id);
      button.style.visibility = visible ? "visible" : "hidden";
      button.dataset["picked"] = String(game.selected === id);
      button.dataset["hint"] = String(
        game.hint > 0 && game.board.loose[0] === id,
      );
      button.setAttribute(
        "aria-label",
        visible ? `Luźne bao ${id + 1}` : "Luźne bao schowane",
      );
      button.tabIndex = visible ? 0 : -1;
    });
    basket.forEach((button, slot) => {
      const occupant = game.board.basket[slot];
      const showBasket =
        packing || game.stage === "conserved" || game.stage === "packed";
      button.style.visibility = showBasket ? "visible" : "hidden";
      button.dataset["vacant"] = String(occupant === null);
      button.dataset["space"] = String(
        packing && occupant === null && (game.selected !== null || counts.basket < 10),
      );
      button.dataset["hint"] = String(
        game.hint > 1 && occupant === null && packing,
      );
      button.dataset["pulse"] = String(
        packing && occupant === null && counts.basket < 10,
      );
      button.setAttribute(
        "aria-label",
        `Koszyk, miejsce ${slot + 1}: ${occupant === null ? "wolne" : "bao"}`,
      );
    });
    tiers.forEach((button, tier) => {
      const visible =
        Boolean(game.board.tiers[tier]) && (packing || verifying);
      button.style.visibility = visible ? "visible" : "hidden";
      button.dataset["ready"] = String(visible && game.stage === "packed");
      button.dataset["hint"] = String(visible && game.hint > 0 && game.stage === "packed");
      button.setAttribute(
        "aria-label",
        `Pełne piętro ${tier + 1}, stuknij aby rozpakować`,
      );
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
    check.classList.toggle("call", game.stage === "play" && full);
    $("#check span").textContent =
      game.stage === "packed" || game.stage === "conserved"
        ? "Dalej"
        : full
          ? "Zamknij piętro (10)"
          : "Sprawdź";
    $("#demo").hidden = !(game.stage === "play" && game.offerDemo && !full);
    const chip = $("#guess-chip");
    const guessed =
      (game.stage === "play" || game.stage === "packed") &&
      game.prediction !== null &&
      !game.confirmReset;
    chip.hidden =
      !guessed || game.stage === "packed" || game.stage === "conserved";
    if (game.prediction === "unknown") chip.textContent = "Twój typ: nie wiem";
    else if (game.prediction !== null)
      chip.textContent = `Twój typ: ${game.prediction}`;
    const reveal = $("#guess-reveal");
    const outcome = steamerGuessReveal(game);
    reveal.hidden =
      !(game.stage === "packed" || game.stage === "conserved") ||
      outcome === null ||
      game.confirmReset;
    if (outcome) {
      reveal.textContent = outcome.text;
      reveal.dataset["match"] = String(outcome.match);
    }
    const playing =
      (game.stage === "play" ||
        game.stage === "packed" ||
        game.stage === "conserved") &&
      !game.confirmReset;
    $("#place-counter").hidden = !playing;
    const meter = $("#steamer-meter");
    meter.hidden = game.stage !== "play" || game.confirmReset;
    meter.dataset["near"] = String(counts.basket >= 9 && counts.basket < 10);
    meter.dataset["full"] = String(counts.basket === 10);
    $("#steamer-count").textContent = String(counts.basket);
    const glow = $("#steamer-glow");
    glow.hidden = game.stage !== "play" || game.confirmReset;
    glow.dataset["full"] = String(counts.basket === 10);
    glow.dataset["near"] = String(counts.basket >= 9);
    $("#ten-call").hidden = !(game.stage === "play" && full) || game.confirmReset;
    $("#unpack-cue").hidden = game.stage !== "packed" || game.confirmReset;
    document.body.dataset["flavor"] = game.mission.flavor;
    document.body.dataset["fill"] = String(counts.basket);
    scene.draw(game.board, undefined, fx());
  }

  function layout() {
    render();
    scene.layout(game.board);
    render();
  }

  function juice(prev: SteamerGame, action: SteamerAction) {
    const fill = steamerCounts(game.board).basket;
    const prevFill = steamerCounts(prev.board).basket;
    if (action.type === "undo" || action.type === "cancelReset") {
      puff();
      return;
    }
    if (action.type === "tapLoose" && game.selected !== null) {
      pickBun();
      return;
    }
    if (
      (action.type === "tapBasket" || action.type === "dragToBasket") &&
      fill > prevFill
    ) {
      plop(fill);
      const slot =
        action.type === "tapBasket" ? action.slot : action.slot;
      const spot = basket[slot];
      if (spot) {
        const box = spot.getBoundingClientRect();
        burst(box.left + box.width / 2, box.top);
      }
      if (fill === 10 && tenPlayed !== game.mission.id + String(game.board.tiers.length)) {
        tenPlayed = game.mission.id + String(game.board.tiers.length);
        tenFanfare();
        steam();
        document.body.classList.add("ten", "puff");
      }
      return;
    }
    if (action.type === "seal" || (action.type === "check" && prevFill === 10)) {
      knock();
      steam();
      if (game.stage === "packed") {
        serveStamp();
        document.body.classList.add("served", "happy");
      }
      return;
    }
    if (action.type === "unpack") {
      chime();
      steam();
      return;
    }
    if (game.shake !== null) {
      hmm();
      return;
    }
    if (
      action.type === "tapLoose" ||
      action.type === "tapBasket" ||
      action.type === "dragToBasket"
    )
      tapSoft();
  }

  function dispatch(action: SteamerAction) {
    const prev = game;
    game = reduceSteamer(game, action);
    if (game.mission !== prev.mission) {
      tenPlayed = "";
      scene.rebuild(game.board, game.mission.flavor);
    } else scene.draw(game.board, undefined, fx(prev));
    juice(prev, action);
    render();
    if (prev.stage !== "packed" && game.stage === "packed") hooks.onPacked(game);
    if (game.stage === "choice" && prev.stage !== "choice") hooks.onChoice();
    hooks.onChange();
    if (game.cue !== prev.cue || game.mission !== prev.mission) hooks.onSpeak();
  }

  function start(mission: SteamerMission) {
    game = initialSteamer(mission);
    tenPlayed = "";
    scene.rebuild(game.board, mission.flavor);
    layout();
    hooks.onChange();
  }

  function hitLoose(target: EventTarget | null) {
    if (!(target instanceof HTMLButtonElement)) return null;
    if (!target.classList.contains("loose-bao")) return null;
    const id = Number(target.dataset["bao"]);
    return Number.isInteger(id) ? id : null;
  }
  function hitBasket(target: EventTarget | null) {
    if (!(target instanceof HTMLButtonElement)) return null;
    if (!target.classList.contains("basket-slot")) return null;
    const slot = Number(target.dataset["basket"]);
    return BASKET_SLOTS.includes(slot as BasketSlot) ? (slot as BasketSlot) : null;
  }
  function hitTier(target: EventTarget | null) {
    if (!(target instanceof HTMLButtonElement)) return null;
    if (!target.classList.contains("tier-spot")) return null;
    const tier = Number(target.dataset["tier"]);
    return tier === 0 || tier === 1 ? tier : null;
  }

  food.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    if (game.stage !== "play" && game.stage !== "packed" && game.stage !== "conserved")
      return;
    const looseId = hitLoose(event.target);
    const slot = hitBasket(event.target);
    const tier = hitTier(event.target);
    if (looseId === null && slot === null && tier === null) return;
    gesture = {
      pointer: event.pointerId,
      kind: looseId !== null ? "loose" : slot !== null ? "basket" : "tier",
      id: looseId ?? slot ?? tier ?? 0,
      x: event.clientX,
      y: event.clientY,
      drag: false,
    };
    food.setPointerCapture(event.pointerId);
    if (looseId !== null) scene.press(looseId);
  });
  food.addEventListener("pointermove", (event) => {
    if (!gesture || event.pointerId !== gesture.pointer) return;
    if (Math.hypot(gesture.x - event.clientX, gesture.y - event.clientY) > 16)
      gesture.drag = true;
    if (gesture.drag && gesture.kind === "loose")
      scene.press(gesture.id, { x: event.clientX, y: event.clientY });
  });
  food.addEventListener("pointerup", (event) => {
    if (!gesture || event.pointerId !== gesture.pointer) return;
    const current = gesture;
    gesture = undefined;
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const slot = hitBasket(target);
    if (current.kind === "loose" && current.drag && slot !== null) {
      dispatch({ type: "dragToBasket", id: current.id, slot });
      return;
    }
    if (current.kind === "loose" && !current.drag)
      dispatch({ type: "tapLoose", id: current.id });
    else if (current.kind === "basket" && !current.drag)
      dispatch({ type: "tapBasket", slot: current.id as BasketSlot });
    else if (current.kind === "tier" && !current.drag)
      dispatch({ type: "unpack", tier: current.id });
    else scene.press(null);
  });
  for (const name of ["pointercancel", "lostpointercapture"])
    food.addEventListener(name, () => {
      gesture = undefined;
      scene.press(null);
    });

  food.addEventListener("click", (event) => {
    if (event.detail !== 0) return;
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
