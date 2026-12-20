import {
  BASKET_SLOTS,
  TIER,
  steamerOnes,
  steamerTens,
  type BasketSlot,
  type SteamerCue,
  type SteamerMission,
} from "./steamers.ts";
import type { Answer } from "./game.ts";
import type { Prompt } from "./missions.ts";
import { doneHit, doneMiss, doneUnknown } from "./missions.ts";

export type SteamerStage =
  | "ticket"
  | "predict"
  | "play"
  | "packed"
  | "conserved"
  | "choice"
  | "farewell";

export type SteamerBoard = Readonly<{
  loose: readonly number[];
  basket: readonly (number | null)[];
  tiers: readonly (readonly number[])[];
}>;

export type SteamerCounts = Readonly<{
  tens: number;
  ones: number;
  basket: number;
  loose: number;
  total: number;
}>;

type Hint = 0 | 1 | 2 | 3;

export type SteamerGame = Readonly<{
  mission: SteamerMission;
  board: SteamerBoard;
  history: readonly SteamerBoard[];
  cue: SteamerCue;
  hint: Hint;
  stage: SteamerStage;
  prediction: Answer | null;
  selected: number | null;
  moved: boolean;
  stuck: number;
  offerDemo: boolean;
  unpacked: boolean;
  confirmReset: boolean;
  shake: number | null;
}>;

export type SteamerAction =
  | { type: "begin" }
  | { type: "predict"; answer: Answer }
  | { type: "tapLoose"; id: number }
  | { type: "tapBasket"; slot: BasketSlot }
  | { type: "dragToBasket"; id: number; slot: BasketSlot }
  | { type: "seal" }
  | { type: "unpack"; tier: number }
  | { type: "check" }
  | { type: "undo" }
  | { type: "help" }
  | { type: "demo" }
  | { type: "next"; mission: SteamerMission }
  | { type: "again" }
  | { type: "end" }
  | { type: "replay" }
  | { type: "askReset" }
  | { type: "reset" }
  | { type: "cancelReset" };

export function steamerIds(total: number): number[] {
  return Array.from({ length: total }, (_, i) => i);
}

export function initialSteamer(mission: SteamerMission): SteamerGame {
  return {
    mission,
    board: {
      loose: steamerIds(mission.total),
      basket: BASKET_SLOTS.map(() => null),
      tiers: [],
    },
    history: [],
    cue: "ticket",
    hint: 0,
    stage: "ticket",
    prediction: null,
    selected: null,
    moved: false,
    stuck: 0,
    offerDemo: false,
    unpacked: false,
    confirmReset: false,
    shake: null,
  };
}

export function steamerCounts(board: SteamerBoard): SteamerCounts {
  const basket = board.basket.filter((id) => id !== null).length;
  const loose = board.loose.length;
  const tens = board.tiers.length;
  const ones = loose + basket;
  return { tens, ones, basket, loose, total: tens * TIER + ones };
}

export function steamerReady(game: SteamerGame): boolean {
  const counts = steamerCounts(game.board);
  return (
    counts.basket === 0 &&
    counts.tens === steamerTens(game.mission.total) &&
    counts.ones === steamerOnes(game.mission.total) &&
    counts.total === game.mission.total
  );
}

export function steamerEquation(game: SteamerGame): string {
  const { mission, board, stage } = game;
  const counts = steamerCounts(board);
  if (stage === "ticket" || stage === "predict") return String(mission.total);
  if (stage === "packed" || stage === "conserved" || stage === "choice") {
    if (counts.tens === 0) return String(counts.total);
    if (counts.tens === 1)
      return `10 + ${counts.ones} = ${counts.total}`;
    return `10 + 10 = ${counts.total}`;
  }
  if (counts.tens === 0) return `${counts.ones}`;
  if (counts.tens === 1) return `10 + ${counts.ones}`;
  return `10 + 10 + ${counts.ones}`;
}

export function steamerPrompt(game: SteamerGame): Prompt {
  if (game.cue === "done") return steamerDoneSpeech(game);
  return game.mission.prompts[game.cue];
}

export function steamerDoneSpeech(game: SteamerGame): Prompt {
  const tens = steamerTens(game.mission.total);
  if (game.prediction === tens) return doneHit;
  if (game.prediction === "unknown" || game.prediction === null)
    return doneUnknown;
  return doneMiss;
}

export function steamerTierLabel(tens: number): string {
  if (tens === 1) return "pełne piętro";
  if (tens >= 2 && tens <= 4) return "pełne piętra";
  return "pełnych pięter";
}

export function steamerGuessReveal(
  game: SteamerGame,
): Readonly<{ match: boolean; text: string }> | null {
  if (game.prediction === null) return null;
  const total = game.mission.total;
  const tens = steamerTens(total);
  if (game.prediction === tens)
    return {
      match: true,
      text: `Trafiłaś! Twój typ ${tens} to strzał w dziesiątkę!`,
    };
  if (game.prediction === "unknown")
    return {
      match: false,
      text: `Razem jest ${total} — świetnie sprawdzone!`,
    };
  return {
    match: false,
    text: `Blisko! Twój typ to ${game.prediction}, a razem jest ${total} — świetnie sprawdzone!`,
  };
}

export function steamerStep(game: SteamerGame): 1 | 2 | 3 {
  if (game.stage !== "play" && game.stage !== "packed" && game.stage !== "conserved")
    return 1;
  if (game.stage === "packed" || game.stage === "conserved") return 3;
  if (steamerCounts(game.board).basket === TIER) return 3;
  return game.selected !== null ? 2 : 1;
}

export function steamerStepLabels(
  game: SteamerGame,
): readonly [string, string, string] {
  if (game.stage === "packed" || game.stage === "conserved")
    return [
      "Zobacz pełne piętra",
      "Rozpakuj jedno piętro",
      "Sprawdź, że bao jest tyle samo",
    ];
  if (steamerCounts(game.board).basket === TIER)
    return ["Weź luźne bao", "Połóż w koszyku", "Zamknij pełne piętro"];
  return ["Weź luźne bao", "Połóż w koszyku", "Zamknij pełne piętro"];
}

function cueFor(game: SteamerGame): SteamerCue {
  if (game.stage === "ticket") return "ticket";
  if (game.stage === "predict") return "predict";
  if (game.stage === "choice") return "choice";
  if (game.stage === "farewell") return "end";
  if (game.stage === "conserved") return "same";
  if (game.stage === "packed") return game.unpacked ? "packed" : "unpack";
  const counts = steamerCounts(game.board);
  if (counts.basket === TIER) return "full";
  if (game.selected !== null) return "place";
  return game.moved ? "pack" : "pack";
}

function cloneBoard(board: SteamerBoard): SteamerBoard {
  return {
    loose: [...board.loose],
    basket: [...board.basket],
    tiers: board.tiers.map((tier) => [...tier]),
  };
}

function commit(game: SteamerGame, board: SteamerBoard, cue?: SteamerCue): SteamerGame {
  const next: SteamerGame = {
    ...game,
    board,
    history: [...game.history, cloneBoard(game.board)],
    hint: 0,
    moved: true,
    stuck: 0,
    offerDemo: false,
    selected: null,
    shake: null,
    confirmReset: false,
    cue: "pack",
  };
  const ready = steamerReady({ ...next, stage: "play" });
  const stage: SteamerStage = ready && next.stage === "play" ? "packed" : next.stage;
  const withStage = { ...next, stage };
  return { ...withStage, cue: cue ?? cueFor(withStage) };
}

function bump(game: SteamerGame, cue: SteamerCue, shake: number | null): SteamerGame {
  const stuck = game.stuck + 1;
  return {
    ...game,
    stuck,
    offerDemo: game.offerDemo || stuck >= 2,
    shake,
    hint: 1,
    cue,
    confirmReset: false,
  };
}

function firstEmpty(board: SteamerBoard): BasketSlot | null {
  const slot = BASKET_SLOTS.find((index) => board.basket[index] === null);
  return slot ?? null;
}

function placeInBasket(
  game: SteamerGame,
  id: number,
  slot: BasketSlot,
): SteamerGame {
  if (game.stage !== "play") return game;
  if (!game.board.loose.includes(id)) return game;
  if (game.board.basket[slot] !== null) return game;
  if (steamerCounts(game.board).basket === TIER) return bump(game, "full", id);
  const basket = game.board.basket.slice();
  basket[slot] = id;
  return commit(game, {
    loose: game.board.loose.filter((item) => item !== id),
    basket,
    tiers: game.board.tiers,
  });
}

function takeFromBasket(game: SteamerGame, slot: BasketSlot): SteamerGame {
  if (game.stage !== "play") return game;
  const id = game.board.basket[slot];
  if (id === null || id === undefined) return game;
  const basket = game.board.basket.slice();
  basket[slot] = null;
  return commit(game, {
    loose: [...game.board.loose, id],
    basket,
    tiers: game.board.tiers,
  });
}

function sealTier(game: SteamerGame): SteamerGame {
  if (game.stage !== "play") return game;
  if (steamerCounts(game.board).basket !== TIER)
    return bump(game, "space", null);
  const packed = game.board.basket.filter((id): id is number => id !== null);
  if (packed.length !== TIER) return game;
  const next = commit(game, {
    loose: [...game.board.loose],
    basket: BASKET_SLOTS.map(() => null),
    tiers: [...game.board.tiers, packed],
  });
  return next.stage === "packed" ? next : { ...next, cue: "seal" };
}

function unpackTier(game: SteamerGame, tier: number): SteamerGame {
  if (game.stage !== "play" && game.stage !== "packed" && game.stage !== "conserved")
    return game;
  const group = game.board.tiers[tier];
  if (!group) return game;
  if (steamerCounts(game.board).basket !== 0)
    return bump(game, "space", null);
  const nextBoard: SteamerBoard = {
    loose: [...game.board.loose, ...group],
    basket: [...game.board.basket],
    tiers: game.board.tiers.filter((_, index) => index !== tier),
  };
  const fromPacked = game.stage === "packed" || game.stage === "conserved";
  const next = commit(
    {
      ...game,
      stage: "play",
      unpacked: true,
    },
    nextBoard,
    "same",
  );
  if (fromPacked)
    return { ...next, stage: "conserved", unpacked: true, cue: "same" };
  return { ...next, unpacked: true, cue: "same" };
}

export function reduceSteamer(
  game: SteamerGame,
  action: SteamerAction,
): SteamerGame {
  switch (action.type) {
    case "begin":
      return game.stage === "ticket"
        ? { ...game, stage: "predict", cue: "predict", confirmReset: false }
        : game;
    case "predict":
      return game.stage === "predict"
        ? {
            ...game,
            stage: "play",
            prediction: action.answer,
            cue: "pack",
            confirmReset: false,
          }
        : game;
    case "tapLoose": {
      if (game.stage !== "play") return game;
      if (!game.board.loose.includes(action.id))
        return bump(game, "empty", action.id);
      if (game.selected === action.id)
        return {
          ...game,
          selected: null,
          cue: cueFor({ ...game, selected: null }),
          shake: null,
        };
      const empty = firstEmpty(game.board);
      if (empty === null) return bump(game, "full", action.id);
      return {
        ...game,
        selected: action.id,
        hint: 0,
        shake: null,
        cue: "place",
        confirmReset: false,
      };
    }
    case "tapBasket": {
      if (game.stage !== "play") return game;
      const occupant = game.board.basket[action.slot];
      if (occupant !== null && occupant !== undefined)
        return takeFromBasket(game, action.slot);
      if (game.selected === null) return bump(game, "empty", null);
      return placeInBasket(game, game.selected, action.slot);
    }
    case "dragToBasket":
      return placeInBasket(game, action.id, action.slot);
    case "seal":
      return sealTier(game);
    case "unpack":
      return unpackTier(game, action.tier);
    case "check": {
      if (game.stage === "play" && steamerCounts(game.board).basket === TIER)
        return sealTier(game);
      if (game.stage === "play" && steamerReady(game))
        return { ...game, stage: "packed", cue: "unpack", selected: null };
      if (game.stage === "packed" || game.stage === "conserved")
        return { ...game, stage: "choice", cue: "choice", selected: null };
      if (game.stage === "play") return bump(game, "space", null);
      return game;
    }
    case "undo": {
      if (
        game.stage !== "play" &&
        game.stage !== "packed" &&
        game.stage !== "conserved"
      )
        return game;
      if (game.selected !== null)
        return {
          ...game,
          selected: null,
          cue: cueFor({ ...game, selected: null }),
          shake: null,
        };
      const prev = game.history.at(-1);
      if (!prev) return game;
      const next: SteamerGame = {
        ...game,
        board: cloneBoard(prev),
        history: game.history.slice(0, -1),
        selected: null,
        hint: 0,
        shake: null,
        moved: game.history.length > 1,
        offerDemo: false,
        confirmReset: false,
        stage: "play",
        cue: "pack",
      };
      const ready = steamerReady(next);
      const staged = ready
        ? { ...next, stage: "packed" as const }
        : next;
      return { ...staged, cue: cueFor(staged) };
    }
    case "help": {
      if (game.stage === "packed")
        return { ...game, hint: 1, cue: "unpack" };
      if (game.stage !== "play") return game;
      if (steamerCounts(game.board).basket === TIER)
        return { ...game, hint: 1, cue: "full" };
      if (game.offerDemo || game.hint === 3)
        return { ...game, hint: 3, offerDemo: true, cue: "demo" };
      const hint: Hint = game.hint === 1 ? 2 : game.hint === 2 ? 3 : 1;
      return {
        ...game,
        hint,
        offerDemo: hint === 3,
        cue: hint === 1 ? "help" : hint === 2 ? "space" : "demo",
      };
    }
    case "demo": {
      if (game.stage !== "play") return game;
      const id = game.board.loose[0];
      const slot = firstEmpty(game.board);
      if (id === undefined || slot === null) return game;
      return { ...placeInBasket(game, id, slot), cue: "demo" };
    }
    case "next":
      return game.stage === "choice" ? initialSteamer(action.mission) : game;
    case "again":
      return game.stage === "choice" || game.stage === "farewell"
        ? initialSteamer(game.mission)
        : game;
    case "end":
      return game.stage === "choice"
        ? { ...game, stage: "farewell", cue: "end" }
        : game;
    case "replay":
      return game.stage === "farewell" ? initialSteamer(game.mission) : game;
    case "askReset":
      return { ...game, confirmReset: true, cue: "back" };
    case "reset":
      return game.confirmReset ? initialSteamer(game.mission) : game;
    case "cancelReset":
      return game.confirmReset
        ? { ...game, confirmReset: false, cue: "stay" }
        : game;
    default:
      return action satisfies never;
  }
}

export function steamerPieces(board: SteamerBoard): number[] {
  return [
    ...board.loose,
    ...board.basket.filter((id): id is number => id !== null),
    ...board.tiers.flat(),
  ].sort((a, b) => a - b);
}
