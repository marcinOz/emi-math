import type { Cue } from "./cues.ts";
import type { Bao, Flavor, RestaurantState, Station } from "./model.ts";
import { flavors } from "./orders.ts";

export type Phase = "welcome" | "register" | "play";
export type Guidance = {
  target: string;
  cue: Cue;
  hand: boolean;
  highlight: boolean;
  narrate: boolean;
};

const destination: Record<Station, Cue> = {
  mango: "goMango",
  blueberry: "goBlueberry",
  matcha: "goMatcha",
  counter: "goCounter",
  packing: "goPacking",
  steamer: "goSteamer",
};
const count = (items: readonly Bao[], flavor: Flavor) =>
  items.filter((item) => item.flavor === flavor).length;

// Read-only advice. Never compare a proposed amount to the price here.
export function deriveGuidance(
  state: RestaurantState,
  experience: number,
  phase: Phase = "play",
): Guidance {
  const { station, orders, tray, steamer } = state;
  const help = state.hintLevel > 0;
  const point = (target: string, cue: Cue): Guidance => ({
    target,
    cue,
    hand: help || experience === 0,
    highlight: help || experience < 3,
    narrate: help || experience < 2,
  });
  const action = (name: string, cue: Cue) =>
    point(`[data-action="${name}"]`, cue);
  const move = (id: Station, cue = destination[id]) =>
    point(`.r-nav [data-station="${id}"]`, cue);
  const item = (bao: Bao, cue: Cue) => point(`[data-bao-id="${bao.id}"]`, cue);
  if (phase === "welcome") return point('[data-customer="panda"]', "welcome");
  if (phase === "register") return move("counter", "toRegister");
  const order = orders.find((o) => o.id === state.selectedOrderId)!;
  if (order.status === "served") {
    const next = orders.find((o) => o.status !== "served");
    return next
      ? point(`[data-order-id="${next.id}"]`, "nextTicket")
      : {
          target: "",
          cue: "finish",
          hand: false,
          highlight: false,
          narrate: false,
        };
  }
  if (order.status === "change")
    return station === "counter"
      ? { ...point(".r-change-card .r-coins", "change"), hand: false }
      : move("counter");
  if (order.status === "register" && order.special && !order.proposalConfirmed)
    return station === "counter"
      ? {
          ...point(
            ".r-proposal-rows",
            order.special === "budget"
              ? "budgetRequest"
              : order.special === "distinct"
                ? "distinctRequest"
                : "equalRequest",
          ),
          hand: false,
        }
      : move("counter");
  if (order.status === "register") {
    if (station !== "counter") return move("counter", "toRegister");
    if (state.feedback === "price-low" || state.feedback === "price-high")
      return point(".r-coins", state.feedback === "price-low" ? "low" : "high");
    return order.coins.length
      ? action("check-price", "checkPrice")
      : point(".r-coins", "price");
  }
  const need = (f: Flavor) => order.wanted[f] - count(order.box, f);
  if (flavors.every((f) => need(f) === 0))
    return station === "counter"
      ? action("check-order", "ready")
      : move("counter");
  const extra = order.box.find((b) => need(b.flavor) < 0);
  const bothFull = tray.length === 6 && steamer.length === 10;
  if (extra && !bothFull)
    return station === "packing" ? item(extra, "extra") : move("packing");

  const cooked = steamer.find((b) => b.cooked && need(b.flavor) > 0);
  if (cooked)
    return station === "packing" ? item(cooked, "pack") : move("packing");
  const raw = steamer.some((b) => !b.cooked && need(b.flavor) > 0);
  const load = tray.find((b) => need(b.flavor) > count(steamer, b.flavor));
  const missing = flavors.find(
    (f) => need(f) > count(tray, f) + count(steamer, f),
  );
  // Respect an early visit to the steamer and allow separate batches.
  if (station === "steamer" && load && steamer.length < 10)
    return item(load, "load");
  if (station === "steamer" && raw) return action("cook", "heat");
  if (missing && tray.length < 6 && steamer.length < 10)
    return station === missing ? action("collect", missing) : move(missing);
  if (raw || (load && steamer.length < 10)) return move("steamer");

  // When both containers are blocked, free a tray slot before unloading.
  const active = orders.filter((o) => o.status === "preparing");
  const surplus = (b: Bao) =>
    count(tray, b.flavor) + count(steamer, b.flavor) >
    active.reduce(
      (n, o) => n + Math.max(0, o.wanted[b.flavor] - count(o.box, b.flavor)),
      0,
    );
  if (steamer.length === 10 && !bothFull) {
    const unload =
      steamer.find(surplus) ??
      steamer.find((b) => need(b.flavor) <= 0) ??
      steamer[0]!;
    return station === "steamer"
      ? item(unload, "steamerFull")
      : move("steamer");
  }
  const back =
    tray.find(surplus) ?? tray.find((b) => need(b.flavor) <= 0) ?? tray[0]!;
  return station === back.flavor ? item(back, "return") : move(back.flavor);
}
