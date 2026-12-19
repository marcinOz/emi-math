// Compile-only contracts. Each must be rejected, even after future refactors.
import type { Action, Board } from "../src/game.ts";
import type { Mission } from "../src/missions.ts";

// @ts-expect-error The tray has only five positions.
export const impossible: Mission["delivery"] = 6;
// @ts-expect-error Position 15 is outside this board.
export const outside: Action = { type: "tap", slot: 15 };
// @ts-expect-error Dragging needs both endpoints.
export const missingTarget: Action = { type: "drag", from: 10 };
// @ts-expect-error A closed basket cannot have a selected bao.
export const closed: Board = { slots: [], phase: "closed", selected: { id: 8, kind: "leaf" }, found: [] };
// @ts-expect-error Prediction is a separate stage action.
export const guess: Action = { type: "predict" };
// @ts-expect-error A plain bao can never be selected.
export const fixed: Board["selected"] = { id: 0, kind: "plain" };
