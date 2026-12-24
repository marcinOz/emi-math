import { denominations, orderPrice, prices } from "./orders.ts";
import type { Flavor, Order } from "./model.ts";
import { icon } from "./icons.ts";

const flavorLabel: Readonly<Record<Flavor, string>> = { mango: "Mango", blueberry: "Jagoda", matcha: "Matcha" };
const coinButtons = (values: readonly number[], addAttr: string, removeAttr: string) =>
  `<div class="r-change-coins" role="group" aria-label="Monety do wydania">${values.length ? values.map((value, index) => `<button class="r-coin" ${removeAttr}="${index}" aria-label="Usuń monetę ${value}">${value}</button>`).join("") : `<span class="r-coin-placeholder" aria-hidden="true">✦</span>`}</div><div class="r-coins">${denominations.map((value) => `<button class="r-coin" ${addAttr}="${value}" aria-label="Dodaj monetę ${value}">${value}</button>`).join("")}</div>`;

export function renderChange(order: Order): string {
  const due = order.changeDue ?? 0;
  const tender = orderPrice(order) + due;
  return `<section class="r-special-card r-change-card" aria-labelledby="change-title"><h2 id="change-title">Wydaj resztę</h2><p>Pudełko kosztuje <strong>${orderPrice(order)}</strong>. Gość dał <strong>${tender} monet</strong>. Policz resztę, zanim sprawdzisz.</p><div class="r-change-total" aria-live="polite">${(order.changeCoins ?? []).reduce((a, b) => a + b, 0)} monet</div>${coinButtons(order.changeCoins ?? [], "data-change-coin", "data-remove-change")}<button class="r-action primary" data-check-change>Sprawdź resztę</button></section>`;
}

const requestVisual = (order: Order) => {
  const budget = order.budget === undefined ? "" : `<span class="r-request-budget">${icon("coin", 28)} <b>do ${order.budget}</b></span>`;
  if (order.special === "budget") return `<span class="r-request-mark">${icon("coin", 34)}</span><span>Wymyśl bao za najwyżej ${order.budget ?? 5} monet.</span>${order.minBuns ? `<small>Co najmniej ${order.minBuns} bao.</small>` : ""}`;
  if (order.special === "distinct") return `<span class="r-request-mark">${icon("mango", 30)}${icon("blueberry", 30)}${icon("matcha", 30)}</span><span>Wybierz co najmniej dwa różne smaki.</span>${budget}${order.minBuns ? `<small>Co najmniej ${order.minBuns} bao.</small>` : ""}`;
  return `<span class="r-request-mark">${icon("mango", 32)}<b>=</b>${icon("blueberry", 32)}</span><span>Tyle samo mango co jagód.</span>${budget}${order.minBuns ? `<small>Co najmniej ${order.minBuns} bao.</small>` : ""}`;
};

export function renderProposal(order: Order): string {
  const rows = (["mango", "blueberry", "matcha"] as const).map((flavor) =>
    `<div class="r-proposal-row"><span class="r-proposal-flavor">${icon(flavor, 38)}<span>${flavorLabel[flavor]}<small>${prices[flavor]} mon.</small></span></span><button class="r-round" data-proposal-flavor="${flavor}" data-proposal-delta="-1" aria-label="Mniej ${flavorLabel[flavor]}">−</button><output>${order.wanted[flavor]}</output><button class="r-round" data-proposal-flavor="${flavor}" data-proposal-delta="1" aria-label="Więcej ${flavorLabel[flavor]}">+</button></div>`
  ).join("");
  const count = (["mango", "blueberry", "matcha"] as const).reduce((sum, flavor) => sum + order.wanted[flavor], 0);
  return `<section class="r-special-card r-proposal-card" aria-labelledby="proposal-title"><h2 id="proposal-title">Prośba smakosza</h2><div class="r-request-brief">${requestVisual(order)}</div><div class="r-proposal-rows">${rows}</div><p class="r-proposal-total">Twoja propozycja: <strong>${count} bao</strong></p><button class="r-action primary" data-confirm-proposal>${order.proposalConfirmed ? "Zapisz zmianę" : "Zatwierdź pomysł"}</button></section>`;
}
