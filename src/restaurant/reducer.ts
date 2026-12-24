import type {
  Action,
  Bao,
  Order,
  PreparationSnapshot,
  RestaurantState,
} from "./model.ts";
import {
  denominations,
  enteredPrice,
  flavors,
  orderPrice,
  scenarioOrders,
} from "./orders.ts";

export function initialRestaurant(
  scenario: "solo" | "duo",
  balance: number,
): RestaurantState {
  const orders = scenarioOrders(scenario);
  return {
    station: "counter",
    orders,
    selectedOrderId: orders[0]!.id,
    tray: [],
    steamer: [],
    nextBaoId: 1,
    balance: Number.isSafeInteger(balance) && balance >= 0 ? balance : 0,
    feedback: null,
    mismatch: null,
    hintLevel: 0,
    history: [],
  };
}
export function restaurantWithOrders(
  orders: readonly Order[],
  balance: number,
): RestaurantState {
  const base = initialRestaurant("solo", balance);
  if (!orders.length) return base;
  return { ...base, orders, selectedOrderId: orders[0]!.id };
}
function snapshot(state: RestaurantState): PreparationSnapshot {
  return {
    tray: state.tray,
    steamer: state.steamer,
    boxes: Object.fromEntries(state.orders.map((o) => [o.id, o.box])),
  };
}
function changed(
  state: RestaurantState,
  update: Partial<RestaurantState>,
): RestaurantState {
  return {
    ...state,
    ...update,
    feedback: null,
    mismatch: null,
    history: [...state.history, snapshot(state)],
  };
}
function replaceOrder(state: RestaurantState, order: Order): readonly Order[] {
  return state.orders.map((o) => (o.id === order.id ? order : o));
}
const remove = (items: readonly Bao[], id: string): readonly Bao[] =>
  items.filter((b) => b.id !== id);
function demo(state: RestaurantState): RestaurantState {
  const order = state.orders.find(
    (o) => o.id === state.selectedOrderId && o.status === "preparing",
  );
  if (!order) return state;
  if (state.station === "steamer") {
    const raw = state.steamer.find((b) => !b.cooked);
    if (raw) return reduceRestaurant(state, { type: "cook" });
    const tray = state.tray[0];
    if (tray && state.steamer.length < 10)
      return reduceRestaurant(state, { type: "load-steamer", baoId: tray.id });
  }
  if (state.station === "packing") {
    const needed = state.steamer.find(
      (b) =>
        b.cooked &&
        order.box.filter((item) => item.flavor === b.flavor).length <
          order.wanted[b.flavor],
    );
    if (needed)
      return reduceRestaurant(state, {
        type: "pack",
        baoId: needed.id,
        orderId: order.id,
      });
  }
  if (
    state.station !== "counter" &&
    state.station !== "steamer" &&
    state.station !== "packing"
  ) {
    const flavor = state.station;
    const have = [
      ...state.tray,
      ...state.steamer,
      ...state.orders.flatMap((o) => o.box),
    ].filter((b) => b.flavor === flavor).length;
    const want = state.orders
      .filter((o) => o.status === "preparing")
      .reduce((n, o) => n + o.wanted[flavor], 0);
    if (have < want && state.tray.length < 6)
      return reduceRestaurant(state, { type: "collect", flavor });
  }
  return state;
}
export function reduceRestaurant(
  state: RestaurantState,
  action: Action,
): RestaurantState {
  const next = applyAction(state, action);
  return action.type !== "hint" && next !== state && next.hintLevel > 0
    ? { ...next, hintLevel: 0 }
    : next;
}

export function validProposal(order: Order, wanted = order.wanted): boolean {
  if (!flavors.every((f) => Number.isSafeInteger(wanted[f]) && wanted[f] >= 0))
    return false;
  const count = flavors.reduce((n, f) => n + wanted[f], 0);
  const price = orderPrice({ ...order, wanted });
  if (
    count < (order.minBuns ?? 1) ||
    (order.budget !== undefined && price > order.budget)
  )
    return false;
  if (
    order.special === "distinct" &&
    flavors.filter((f) => wanted[f] > 0).length < 2
  )
    return false;
  if (
    order.special === "equal" &&
    (wanted.mango === 0 || wanted.mango !== wanted.blueberry)
  )
    return false;
  return true;
}

function applyAction(state: RestaurantState, action: Action): RestaurantState {
  const order =
    "orderId" in action
      ? state.orders.find((o) => o.id === action.orderId)
      : undefined;
  switch (action.type) {
    case "set-proposal":
      if (
        state.station !== "counter" ||
        !order?.special ||
        order.status !== "register" ||
        !flavors.every(
          (f) =>
            Number.isSafeInteger(action.wanted[f]) &&
            action.wanted[f] >= 0 &&
            action.wanted[f] <= 10,
        )
      )
        return state;
      return {
        ...state,
        orders: replaceOrder(state, {
          ...order,
          wanted: { ...action.wanted },
          coins: [],
          proposalConfirmed: false,
        }),
        feedback: null,
      };
    case "confirm-proposal":
      if (
        state.station !== "counter" ||
        !order?.special ||
        order.status !== "register"
      )
        return state;
      return validProposal(order)
        ? {
            ...state,
            orders: replaceOrder(state, { ...order, proposalConfirmed: true }),
            feedback: null,
          }
        : { ...state, feedback: "proposal-wrong" };
    case "set-change":
      if (
        state.station !== "counter" ||
        order?.status !== "change" ||
        !action.coins.every((c) => denominations.includes(c))
      )
        return state;
      return {
        ...state,
        orders: replaceOrder(state, {
          ...order,
          changeCoins: [...action.coins],
        }),
        feedback: null,
      };
    case "check-change":
      if (state.station !== "counter" || order?.status !== "change")
        return state;
      if (
        (order.changeCoins ?? []).reduce((a, b) => a + b, 0) !== order.changeDue
      )
        return { ...state, feedback: "change-wrong" };
      return {
        ...state,
        orders: replaceOrder(state, { ...order, status: "served", box: [] }),
        balance: state.balance + orderPrice(order),
        history: [],
        feedback: "served",
        mismatch: null,
      };

    case "visit":
      return {
        ...state,
        station: action.station,
        feedback: null,
        mismatch: null,
      };
    case "select-order":
      return order
        ? {
            ...state,
            selectedOrderId: order.id,
            feedback: null,
            mismatch: null,
          }
        : state;
    case "set-price":
      return state.station === "counter" &&
        order?.status === "register" &&
        action.coins.every((coin) => denominations.includes(coin))
        ? {
            ...state,
            orders: replaceOrder(state, {
              ...order,
              coins: [...action.coins],
            }),
            feedback: null,
            mismatch: null,
          }
        : state;
    case "check-price": {
      if (state.station !== "counter" || order?.status !== "register")
        return state;
      if (order.special && !order.proposalConfirmed)
        return { ...state, feedback: "proposal-wrong" };
      const price = orderPrice(order);
      if (enteredPrice(order) !== price)
        return {
          ...state,
          feedback: enteredPrice(order) < price ? "price-low" : "price-high",
          mismatch: null,
        };
      return {
        ...state,
        orders: replaceOrder(state, { ...order, status: "preparing" }),
        feedback: "price-ok",
        mismatch: null,
      };
    }
    case "collect": {
      if (
        state.station !== action.flavor ||
        !state.orders.some((o) => o.status === "preparing")
      )
        return state;
      if (state.tray.length >= 6) return { ...state, feedback: "tray-full" };
      return changed(state, {
        tray: [
          ...state.tray,
          {
            id: `bao-${state.nextBaoId}`,
            flavor: action.flavor,
            cooked: false,
          },
        ],
        nextBaoId: state.nextBaoId + 1,
      });
    }
    case "return-to-stand": {
      const bao = state.tray.find((b) => b.id === action.baoId);
      return bao && state.station === bao.flavor
        ? changed(state, { tray: remove(state.tray, bao.id) })
        : state;
    }
    case "load-steamer": {
      const bao = state.tray.find((b) => b.id === action.baoId);
      if (state.station !== "steamer" || !bao) return state;
      if (state.steamer.length >= 10)
        return { ...state, feedback: "steamer-full" };
      return changed(state, {
        tray: remove(state.tray, bao.id),
        steamer: [...state.steamer, bao],
      });
    }
    case "unload-steamer": {
      const bao = state.steamer.find((b) => b.id === action.baoId);
      if (state.station !== "steamer" || !bao) return state;
      if (state.tray.length >= 6) return { ...state, feedback: "tray-full" };
      return changed(state, {
        steamer: remove(state.steamer, bao.id),
        tray: [...state.tray, bao],
      });
    }
    case "cook":
      return state.station === "steamer" && state.steamer.some((b) => !b.cooked)
        ? changed(state, {
            steamer: state.steamer.map((b) => ({ ...b, cooked: true })),
          })
        : state;
    case "pack": {
      const bao = state.steamer.find((b) => b.id === action.baoId && b.cooked);
      return state.station === "packing" && bao && order?.status === "preparing"
        ? changed(state, {
            steamer: remove(state.steamer, bao.id),
            orders: replaceOrder(state, { ...order, box: [...order.box, bao] }),
          })
        : state;
    }
    case "unpack": {
      const bao = order?.box.find((b) => b.id === action.baoId);
      if (state.station !== "packing" || !bao || order?.status !== "preparing")
        return state;
      const orders = replaceOrder(state, {
        ...order,
        box: remove(order.box, bao.id),
      });
      if (state.steamer.length < 10)
        return changed(state, { orders, steamer: [...state.steamer, bao] });
      if (state.tray.length < 6)
        return changed(state, { orders, tray: [...state.tray, bao] });
      return { ...state, feedback: "tray-full" };
    }
    case "check-order": {
      if (state.station !== "counter" || order?.status !== "preparing")
        return state;
      const flavor = flavors.find(
        (f) =>
          order.box.filter((b) => b.flavor === f).length !== order.wanted[f],
      );
      if (flavor)
        return {
          ...state,
          feedback: "box-mismatch",
          mismatch: {
            flavor,
            direction:
              order.box.filter((b) => b.flavor === flavor).length <
              order.wanted[flavor]
                ? "too-few"
                : "too-many",
          },
        };
      if (order.special && !validProposal(order))
        return { ...state, feedback: "proposal-wrong" };
      if ((order.changeDue ?? 0) > 0)
        return {
          ...state,
          orders: replaceOrder(state, {
            ...order,
            status: "change",
            changeCoins: [],
          }),
          history: [],
          feedback: "change-needed",
          mismatch: null,
        };
      return {
        ...state,
        orders: replaceOrder(state, { ...order, status: "served", box: [] }),
        balance: state.balance + orderPrice(order),
        history: [],
        feedback: "served",
        mismatch: null,
      };
    }
    case "undo": {
      const previous = state.history.at(-1);
      if (!previous) return state;
      return {
        ...state,
        tray: previous.tray,
        steamer: previous.steamer,
        orders: state.orders.map((o) => ({
          ...o,
          box: previous.boxes[o.id] ?? o.box,
        })),
        history: state.history.slice(0, -1),
        feedback: null,
        mismatch: null,
      };
    }
    case "hint":
      return {
        ...state,
        hintLevel: Math.min(3, state.hintLevel + 1) as 0 | 1 | 2 | 3,
      };
    case "demo":
      return demo(state);
  }
}
