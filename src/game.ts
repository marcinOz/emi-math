import {
  BASKET,
  SLOTS,
  type Counts,
  type Cue,
  type Mission,
  type Slot,
} from "./missions.ts";

type Leaf = Readonly<{ id: number; kind: "leaf" }>;
export type Bao = Leaf | Readonly<{ id: number; kind: "plain" }>;
export type Board = { readonly slots: readonly (Bao | null)[] } & (
  | Readonly<{ phase: "packing"; selected: Leaf | null; found: readonly [] }>
  | Readonly<{
      phase: "checked" | "closed";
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
}>;
export type Action =
  | { type: "tap"; slot: Slot }
  | { type: "drag"; from: Slot; to: Slot }
  | { type: "check" }
  | { type: "undo" }
  | { type: "help" }
  | { type: "reset" };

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
    cue: "ask",
    hint: 0,
  };
}

export function counts({ slots }: Board): Counts {
  const basket = slots.slice(0, BASKET).filter(Boolean).length;
  const tray = slots.slice(BASKET).filter(Boolean).length;
  return { basket, tray, total: basket + tray };
}
export function equation({ mission, board }: Game): string {
  const { basket, tray, total } = counts(board);
  return board.phase === "packing"
    ? `${basket} + ${tray} = ?`
    : `${mission.initial} + ${mission.delivery} = ${basket} + ${tray} = ${total}`;
}
function cueFor(mission: Mission, board: Board): Cue {
  if (board.phase === "closed") return "close";
  if (board.phase === "checked")
    return board.found.length === mission.delivery ? "done" : "show";
  if (mission.ready(counts(board))) return "check";
  return board.selected ? "place" : "ask";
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
export function slotInfo({ board, hint }: Game, slot: Slot) {
  const piece = board.slots[slot];
  const leaf = piece?.kind === "leaf";
  const vacant = piece === null;
  const marked =
    leaf && board.phase === "checked" && board.found.includes(piece.id);
  return {
    vacant,
    leaf,
    marked,
    picked: leaf && piece === board.selected,
    space: board.selected !== null && canMove(board, board.selected, slot),
    highlight:
      board.phase === "checked"
        ? hint > 0 && leaf && !marked
        : (hint === 1 && leaf && slot >= BASKET) ||
          (hint === 3 && vacant && slot < BASKET),
  };
}

// Only committed board changes create an undo step; selections and hints do not.
function commit(
  game: Game,
  board: Board,
  cue = cueFor(game.mission, board),
): Game {
  return {
    ...game,
    board,
    history: [...game.history, { ...game.board, selected: null }],
    cue,
    hint: 0,
  };
}
function move(game: Game, piece: Bao | null | undefined, to: Slot): Game {
  const { board } = game;
  if (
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
function tap(game: Game, slot: Slot): Game {
  const { board, mission } = game;
  const piece = board.slots[slot];
  if (board.phase === "closed" || piece === undefined) return game;
  if (board.phase !== "packing") {
    if (piece?.kind === "leaf" && !board.found.includes(piece.id)) {
      return commit(game, { ...board, found: [...board.found, piece.id] });
    }
    return { ...game, cue: cueFor(mission, board), hint: 0 };
  }
  if (piece === null && board.selected) return move(game, board.selected, slot);
  if (piece?.kind === "leaf") {
    const next = {
      ...board,
      selected: piece === board.selected ? null : piece,
    };
    return {
      ...game,
      board: next,
      hint: 0,
      cue: next.selected ? "place" : cueFor(mission, next),
    };
  }
  if (board.selected) return { ...game, hint: 0, cue: "place" };
  return mission.ready(counts(board))
    ? { ...game, hint: 0, cue: "check" }
    : { ...game, hint: 1, cue: "pick" };
}
export function reduce(game: Game, action: Action): Game {
  const { mission, board, history } = game;
  switch (action.type) {
    case "tap":
      return tap(game, action.slot);
    case "drag":
      return move(game, board.slots[action.from], action.to);
    case "check": {
      if (board.phase !== "packing") {
        return board.phase === "closed"
          ? commit(game, { ...board, phase: "checked" }, "show")
          : commit(game, { ...board, phase: "closed" });
      }
      if (!mission.ready(counts(board)))
        return {
          ...game,
          board: { ...board, selected: null },
          hint: 3,
          cue: "space",
        };
      return commit(
        game,
        { ...board, phase: "checked", selected: null },
        "found",
      );
    }
    case "undo": {
      const prev = board.selected
        ? { ...board, selected: null }
        : (history.at(-1) ?? board);
      return {
        ...game,
        board: prev,
        history: board.selected ? history : history.slice(0, -1),
        hint: 0,
        cue: cueFor(mission, prev),
      };
    }
    case "help": {
      if (board.phase !== "packing" || mission.ready(counts(board)))
        return { ...game, hint: 1, cue: cueFor(mission, board) };
      const hint = game.hint === 1 ? 2 : game.hint === 2 ? 3 : 1;
      return {
        ...game,
        hint,
        cue: hint === 1 ? "pick" : hint === 2 ? "where" : "try",
      };
    }
    case "reset":
      return game.cue === "back" ? initial(mission) : { ...game, cue: "back" };
    default:
      return action satisfies never;
  }
}
