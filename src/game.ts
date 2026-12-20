import {
  BASKET,
  SLOTS,
  doneHit,
  doneMiss,
  doneUnknown,
  orderTotal,
  type Counts,
  type Cue,
  type Mission,
  type Prompt,
  type Slot,
} from "./missions.ts";

type Leaf = Readonly<{ id: number; kind: "leaf" }>;
export type Bao = Leaf | Readonly<{ id: number; kind: "plain" }>;
export type Answer = number | "unknown";
export type Stage = "ticket" | "predict" | "play" | "choice" | "farewell";
export type Board = { readonly slots: readonly (Bao | null)[] } & (
  | Readonly<{ phase: "packing"; selected: Leaf | null; found: readonly [] }>
  | Readonly<{
      phase: "checked" | "celebrate" | "closed";
      selected: null;
      found: readonly number[];
    }>
);
type Hint = 0 | 1 | 2 | 3;
export type Game = Readonly<{
  mission: Mission;
  board: Board;
  history: readonly Board[];
  cue: Cue;
  hint: Hint;
  stage: Stage;
  prediction: Answer | null;
  moved: boolean;
  stuck: number;
  offerDemo: boolean;
  shake: Slot | null;
  hit: Slot | null;
  confirmReset: boolean;
}>;
export type Action =
  | { type: "begin" }
  | { type: "predict"; answer: Answer }
  | { type: "tap"; slot: Slot }
  | { type: "drag"; from: Slot; to: Slot }
  | { type: "check" }
  | { type: "undo" }
  | { type: "help" }
  | { type: "demo" }
  | { type: "serve" }
  | { type: "next"; mission: Mission }
  | { type: "again" }
  | { type: "end" }
  | { type: "replay" }
  | { type: "askReset" }
  | { type: "reset" }
  | { type: "cancelReset" };

export function initial(mission: Mission): Game {
  const { initial: n, delivery } = mission;
  const slots = SLOTS.map((i): Bao | null => {
    if (i < n) return { id: i, kind: "plain" };
    if (i >= BASKET && i < BASKET + delivery)
      return { id: n + i - BASKET, kind: "leaf" };
    return null;
  });
  const possible = Array.from(
    { length: Math.min(BASKET - n, delivery) + 1 },
    (_, i) => ({ basket: n + i, tray: delivery - i, total: n + delivery }),
  );
  if (!possible.some(mission.ready))
    throw new RangeError("Unreachable mission goal");
  return {
    mission,
    board: { slots, phase: "packing", selected: null, found: [] },
    history: [],
    cue: "ticket",
    hint: 0,
    stage: "ticket",
    prediction: null,
    moved: false,
    stuck: 0,
    offerDemo: false,
    shake: null,
    hit: null,
    confirmReset: false,
  };
}

export function counts({ slots }: Board): Counts {
  const basket = slots.slice(0, BASKET).filter(Boolean).length;
  const tray = slots.slice(BASKET).filter(Boolean).length;
  return { basket, tray, total: basket + tray };
}

export function split({ board }: Game): Counts {
  let basket = 0,
    tray = 0;
  for (const id of board.found) {
    const slot = board.slots.findIndex((piece) => piece?.id === id);
    if (slot >= 0 && slot < BASKET) basket += 1;
    else if (slot >= BASKET) tray += 1;
  }
  return { basket, tray, total: basket + tray };
}

export function guessReveal(
  prediction: Answer,
  total: number,
): Readonly<{ match: boolean; text: string }> {
  if (prediction === total)
    return {
      match: true,
      text: `Trafiłaś! Twój typ ${total} to strzał w dziesiątkę!`,
    };
  if (prediction === "unknown")
    return {
      match: false,
      text: `Razem jest ${total} — świetnie sprawdzone!`,
    };
  return {
    match: false,
    text: `Blisko! Twój typ to ${prediction}, a razem jest ${total} — świetnie sprawdzone!`,
  };
}

export function doneSpeech(
  prediction: Answer | null,
  total: number,
): Prompt {
  if (prediction === total) return doneHit;
  if (prediction === "unknown" || prediction === null) return doneUnknown;
  return doneMiss;
}

export function kitchenPrompt(game: Game): Prompt {
  if (game.cue === "done")
    return doneSpeech(game.prediction, orderTotal(game.mission));
  return game.mission.prompts[game.cue];
}

export function equation(game: Game): string {
  const { mission, board, stage } = game;
  const { basket, tray, total } = counts(board);
  if (stage === "ticket" || stage === "predict")
    return `${mission.initial} + ${mission.delivery}`;
  if (board.phase === "packing") return `${basket} + ${tray}`;
  if (board.phase === "checked") {
    const found = split(game);
    return `${found.basket} + ${found.tray} = ${found.total}`;
  }
  if (tray === 0) return `${mission.initial} + ${mission.delivery} = ${total}`;
  return `${mission.initial} + ${mission.delivery} = ${basket} + ${tray} = ${total}`;
}

export function stepOf(game: Game): 1 | 2 | 3 {
  const { board, stage } = game;
  if (stage !== "play") return 1;
  if (board.phase === "packing") {
    if (game.mission.ready(counts(board))) return 3;
    return board.selected ? 2 : 1;
  }
  if (board.phase === "checked") return board.found.length ? 2 : 1;
  return 3;
}

export function stepLabels(game: Game): readonly [string, string, string] {
  if (game.board.phase === "packing" || game.stage !== "play")
    return ["Weź bao z listkiem", "Połóż w wolnym miejscu", "Sprawdź koszyk"];
  if (
    game.mission.delivery ===
    counts(game.board).basket - game.mission.initial
  )
    return [
      "Znajdź listki w koszyku",
      "Policz wszystkie listki",
      "Zapakuj koszyk",
    ];
  return [
    "Znajdź listki w koszyku",
    "Znajdź listki na tacce",
    "Zapakuj koszyk",
  ];
}

function packingCue(game: Game): Cue {
  const { board, mission, moved } = game;
  const now = counts(board);
  if (mission.ready(now)) return now.tray === 0 ? "exact" : "full";
  if (board.phase === "packing" && board.selected) return "place";
  if (moved && BASKET - now.basket === 1) return "remain";
  return moved ? "pick" : "together";
}

function cueFor(game: Game): Cue {
  const { board, mission, stage } = game;
  if (stage === "ticket") return "ticket";
  if (stage === "predict") return "predict";
  if (stage === "choice") return "choice";
  if (stage === "farewell") return "end";
  if (board.phase === "closed") return "ready";
  if (board.phase === "celebrate") return "done";
  if (board.phase === "checked") return board.found.length ? "seek" : "found";
  if (mission.ready(counts(board))) return packingCue(game);
  return packingCue(game);
}

function canMove(board: Board, leaf: Leaf, to: Slot) {
  const from = board.slots.indexOf(leaf);
  return (
    board.phase === "packing" &&
    from >= 0 &&
    board.slots[to] === null &&
    from < BASKET !== to < BASKET
  );
}

export function pulseSlots(game: Game): {
  leaf: Slot | null;
  empty: Slot | null;
} {
  if (
    game.stage !== "play" ||
    game.board.phase !== "packing" ||
    game.moved ||
    game.hint ||
    game.board.selected
  )
    return { leaf: null, empty: null };
  const leaf = SLOTS.find(
    (slot) => slot >= BASKET && game.board.slots[slot]?.kind === "leaf",
  );
  const empty = SLOTS.find(
    (slot) => slot < BASKET && game.board.slots[slot] === null,
  );
  return { leaf: leaf ?? null, empty: empty ?? null };
}

export function slotInfo(game: Game, slot: Slot) {
  const { board, hint } = game;
  const piece = board.slots[slot];
  const leaf = piece?.kind === "leaf";
  const vacant = piece === null;
  const marked =
    leaf &&
    (board.phase === "checked" ||
      board.phase === "celebrate" ||
      board.phase === "closed") &&
    board.found.includes(piece.id);
  const pulse = pulseSlots(game);
  return {
    vacant,
    leaf,
    marked,
    picked: leaf && piece === board.selected,
    space:
      board.phase === "packing" &&
      board.selected !== null &&
      canMove(board, board.selected, slot),
    highlight:
      board.phase === "checked"
        ? hint > 0 && leaf && !marked
        : (hint === 1 && leaf && slot >= BASKET) ||
          (hint === 2 && vacant && slot < BASKET) ||
          (hint === 3 &&
            ((leaf && slot >= BASKET) || (vacant && slot < BASKET))),
    pulse: pulse.leaf === slot || pulse.empty === slot,
    shake: game.shake === slot,
    hit: game.hit === slot,
  };
}

function withCue(game: Game, cue = cueFor(game)): Game {
  return { ...game, cue, shake: null, hit: null };
}

// Only committed board changes create an undo step; selections and hints do not.
function commit(game: Game, board: Board, cue?: Cue): Game {
  const next: Game = {
    ...game,
    board,
    history: [...game.history, { ...game.board, selected: null }],
    hint: 0,
    moved: true,
    stuck: 0,
    offerDemo: false,
    shake: null,
    hit: null,
    confirmReset: false,
    cue: "together",
  };
  return { ...next, cue: cue ?? cueFor(next) };
}

function move(game: Game, piece: Bao | null | undefined, to: Slot): Game {
  const { board } = game;
  if (
    game.stage !== "play" ||
    board.phase !== "packing" ||
    piece?.kind !== "leaf" ||
    !canMove(board, piece, to)
  )
    return game;
  const slots = board.slots.slice();
  slots[slots.indexOf(piece)] = null;
  slots[to] = piece;
  return commit(game, { ...board, slots, selected: null });
}

function bumpStuck(game: Game, cue: Cue, shake: Slot | null): Game {
  const stuck = game.stuck + 1;
  const packing = game.board.phase === "packing";
  const ready = game.mission.ready(counts(game.board));
  return {
    ...game,
    stuck,
    offerDemo: game.offerDemo || stuck >= 2,
    shake,
    hit: null,
    hint: packing && !ready ? 1 : game.board.phase === "checked" ? 1 : 0,
    cue,
    confirmReset: false,
  };
}

function tap(game: Game, slot: Slot): Game {
  const { board, mission } = game;
  if (game.stage !== "play") return game;
  const piece = board.slots[slot];
  if (board.phase === "closed" || piece === undefined) return game;
  if (board.phase !== "packing") {
    if (board.phase === "celebrate") return withCue(game, "pack");
    if (piece?.kind === "leaf" && !board.found.includes(piece.id)) {
      const found = [...board.found, piece.id];
      const done = found.length === mission.delivery;
      return {
        ...commit(
          game,
          { ...board, found, phase: done ? "celebrate" : "checked" },
          done ? "done" : "seek",
        ),
        hit: slot,
      };
    }
    if (piece?.kind === "leaf") return { ...withCue(game, "seek"), hit: slot };
    return bumpStuck(game, cueFor(game), slot);
  }
  if (piece === null && board.selected) return move(game, board.selected, slot);
  if (piece?.kind === "leaf") {
    const nextBoard = {
      ...board,
      selected: piece === board.selected ? null : piece,
    };
    const next: Game = {
      ...game,
      board: nextBoard,
      hint: 0,
      shake: null,
      hit: nextBoard.selected ? slot : null,
    };
    return {
      ...next,
      cue: nextBoard.selected ? "place" : cueFor(next),
    };
  }
  if (piece === null) return bumpStuck(game, "empty", slot);
  if (board.selected) return bumpStuck(game, "place", slot);
  return bumpStuck(
    game,
    mission.ready(counts(board)) ? packingCue(game) : "wrong",
    slot,
  );
}

function firstDemo(game: Game): { from: Slot; to: Slot } | null {
  const from = SLOTS.find(
    (slot) => slot >= BASKET && game.board.slots[slot]?.kind === "leaf",
  );
  const to = SLOTS.find(
    (slot) => slot < BASKET && game.board.slots[slot] === null,
  );
  return from !== undefined && to !== undefined ? { from, to } : null;
}

export function reduce(game: Game, action: Action): Game {
  const { mission, board, history } = game;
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
            cue: "together",
            confirmReset: false,
          }
        : game;
    case "tap":
      return tap(game, action.slot);
    case "drag":
      return game.stage === "play"
        ? move(game, board.slots[action.from], action.to)
        : game;
    case "check": {
      if (game.stage !== "play") return game;
      if (board.phase === "celebrate")
        return commit(game, { ...board, phase: "closed" }, "ready");
      if (board.phase !== "packing") return withCue(game, cueFor(game));
      if (!mission.ready(counts(board)))
        return {
          ...bumpStuck(game, "space", null),
          board: { ...board, selected: null },
          hint: 2,
        };
      return commit(
        game,
        { ...board, phase: "checked", selected: null, found: [] },
        "found",
      );
    }
    case "undo": {
      if (game.stage !== "play") return game;
      const prev = board.selected
        ? { ...board, selected: null }
        : (history.at(-1) ?? board);
      const nextHistory = board.selected ? history : history.slice(0, -1);
      const next: Game = {
        ...game,
        board: prev,
        history: nextHistory,
        hint: 0,
        shake: null,
        hit: null,
        moved: nextHistory.length > 0,
        offerDemo: false,
        confirmReset: false,
        cue: "together",
      };
      return { ...next, cue: cueFor(next) };
    }
    case "help": {
      if (game.stage !== "play") return withCue(game);
      if (board.phase === "celebrate")
        return { ...game, hint: 1, cue: "pack", offerDemo: false };
      if (board.phase === "checked") return { ...game, hint: 1, cue: "found" };
      if (board.phase !== "packing" || mission.ready(counts(board)))
        return { ...game, hint: 1, cue: cueFor(game) };
      if (game.offerDemo || game.hint === 3)
        return { ...game, hint: 3, offerDemo: true, cue: "try" };
      const hint: Hint = game.hint === 1 ? 2 : game.hint === 2 ? 3 : 1;
      return {
        ...game,
        hint,
        offerDemo: hint === 3,
        cue: hint === 1 ? "pick" : hint === 2 ? "where" : "try",
      };
    }
    case "demo": {
      if (
        game.stage !== "play" ||
        board.phase !== "packing" ||
        mission.ready(counts(board))
      )
        return game;
      const hop = firstDemo(game);
      if (!hop) return game;
      return { ...move(game, board.slots[hop.from], hop.to), cue: "demo" };
    }
    case "serve":
      return board.phase === "closed"
        ? { ...game, stage: "choice", cue: "choice", confirmReset: false }
        : game;
    case "next":
      return game.stage === "choice" ? initial(action.mission) : game;
    case "again":
      return game.stage === "choice" || game.stage === "farewell"
        ? initial(mission)
        : game;
    case "end":
      return game.stage === "choice"
        ? { ...game, stage: "farewell", cue: "end" }
        : game;
    case "replay":
      return game.stage === "farewell" ? initial(mission) : game;
    case "askReset":
      return { ...game, confirmReset: true, cue: "back" };
    case "reset":
      return game.confirmReset ? initial(mission) : game;
    case "cancelReset":
      return game.confirmReset
        ? { ...game, confirmReset: false, cue: "stay" }
        : game;
    default:
      return action satisfies never;
  }
}
