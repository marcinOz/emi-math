import type { Flavor, Order } from "./model.ts";

export const flavors: readonly Flavor[] = ["mango", "blueberry", "matcha"];
export const denominations: readonly number[] = [1, 2, 5, 10];
export const enteredPrice = (order: Order) =>
  order.coins.reduce((total, coin) => total + coin, 0);
export const prices: Readonly<Record<Flavor, number>> = {
  mango: 2,
  blueberry: 3,
  matcha: 5,
};
export const orderPrice = (order: Order): number =>
  flavors.reduce(
    (sum, flavor) => sum + order.wanted[flavor] * prices[flavor],
    0,
  );
const makeOrder = (
  id: string,
  customer: Order["customer"],
  wanted: Record<Flavor, number>,
): Order => ({
  id,
  customer,
  wanted,
  status: "register",
  coins: [],
  box: [],
});
export function scenarioOrders(scenario: "solo" | "duo"): readonly Order[] {
  return scenario === "solo"
    ? [
        makeOrder("restaurant-solo-panda", "panda", {
          mango: 2,
          blueberry: 1,
          matcha: 0,
        }),
      ]
    : [
        makeOrder("restaurant-duo-panda", "panda", {
          mango: 3,
          blueberry: 2,
          matcha: 0,
        }),
        makeOrder("restaurant-duo-kitten", "kitten", {
          mango: 2,
          blueberry: 1,
          matcha: 1,
        }),
      ];
}
