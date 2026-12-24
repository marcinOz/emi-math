import "./restaurant.css";
import "./restaurant-v2.css";
import rabbitArt from "./art-v2/rabbit.svg?url";
import foxArt from "./art-v2/fox.svg?url";
import { baoIcon, icon } from "./icons";
import { deriveGuidance } from "./guidance";
import { chime, hmm, pickBun, steam, tapSoft } from "../audio";
import type { Character, Save } from "../festival";
import { getRound, type ChapterId, type Difficulty } from "./catalog";
import { buyDecoration, toggleDecoration, type DecorationId } from "./shop";
import { speakOrder } from "./order-audio";
import { renderStorybookPanel } from "./storybook-ui";
import { renderPreview, renderShopPanel } from "./shop-ui";
import { finishRound } from "./progress";
import { renderChange, renderProposal } from "./special-ui";
import { cues, speak, type Cue } from "./audio";
import { createScene } from "./scene";
import { restaurantWithOrders, reduceRestaurant } from "./reducer";
import {
  denominations,
  enteredPrice,
  flavors,
  orderPrice,
  prices,
} from "./orders";
import type {
  Action,
  Bao,
  Flavor,
  Order,
  RestaurantState,
  Station,
} from "./model";

type Callbacks = {
  progress: Save["restaurant"];
  updateProgress: (progress: Save["restaurant"]) => boolean;
  sale: (orderId: string, balance: number) => boolean;
  exit: () => void;
  mute: () => boolean;
  muted: boolean;
  hasServed: boolean;
  hasTriedPair: boolean;
  experience: number;
};
const info = {
  mango: { label: "mango" },
  blueberry: { label: "jagodowe" },
  matcha: { label: "matcha" },
} as const;
const stations: readonly { id: Station; label: string }[] = [
  { id: "mango", label: "Mango" },
  { id: "blueberry", label: "Jagody" },
  { id: "matcha", label: "Matcha" },
  { id: "counter", label: "Kasa" },
  { id: "steamer", label: "Parowar" },
  { id: "packing", label: "Pakowanie" },
];
const mismatchCues: Record<"too-few" | "too-many", Record<Flavor, Cue>> = {
  "too-few": {
    mango: "missingMango",
    blueberry: "missingBlueberry",
    matcha: "missingMatcha",
  },
  "too-many": {
    mango: "extraMango",
    blueberry: "extraBlueberry",
    matcha: "extraMatcha",
  },
};
const names = {
  panda: "Panda",
  kitten: "Kotek",
  rabbit: "Królik",
  fox: "Lis",
} as const;
const faces = {
  panda: icon("panda", 34),
  kitten: icon("kitten", 34),
  rabbit: `<img src="${rabbitArt}" width="34" height="34" alt="">`,
  fox: `<img src="${foxArt}" width="34" height="34" alt="">`,
} as const;
const item = (bao: Bao, action: string, description: string, cookedIndex = -1) =>
  `<button class="r-item ${bao.cooked ? "cooked" : "raw"}${cookedIndex >= 0 ? " just-cooked" : ""}"${cookedIndex >= 0 ? ` style="--bao-delay:${cookedIndex * 80}ms"` : ""} data-action="${action}" data-bao-id="${bao.id}" aria-label="${description} ${info[bao.flavor].label}${bao.cooked ? ", ugotowane" : ""}"><span class="r-bun ${bao.flavor}" aria-hidden="true">${baoIcon(bao.flavor, bao.cooked, 48)}</span></button>`;
const empties = (n: number) =>
  Array.from(
    { length: Math.max(0, n) },
    () => `<span class="r-empty" aria-hidden="true">·</span>`,
  ).join("");
const bunsInOrder = (order: Order) =>
  flavors
    .filter((f) => order.wanted[f] > 0)
    .map((f) =>
      Array.from(
        { length: order.wanted[f] },
        () =>
          `<span class="r-bun-mini ${f}" aria-label="${info[f].label}">${icon(f, 36)}</span>`,
      ).join(""),
    )
    .join(" ");
const allServed = (state: RestaurantState) =>
  state.orders.every((order) => order.status === "served");

let nextRestaurantInstance = 0;
export function createRestaurantPlay(
  root: HTMLElement,
  character: Character,
  balance: number,
  callbacks: Callbacks,
): { dispose: () => void } {
  let progress = { ...callbacks.progress, balance };
  let chapter: ChapterId = "opening";
  let round: 1 | 2 | 3 | 4 = 1;
  let difficulty: Difficulty = progress.difficulty ?? 2;
  let free = false;
  let menu = callbacks.hasServed;
  let shopOpen = false;
  let preview: DecorationId | null = null;
  let previewScroll = 0;
  let previewFocus: DecorationId | null = null;
  let newlyCooked: string[] = [];
  let actionVersion = 0;
  function startRound(c: ChapterId, r: 1 | 2 | 3 | 4, d: Difficulty) {
    chapter = c;
    round = r;
    difficulty = d;
    const spec = getRound(c, r, d);
    const orders: Order[] = spec.orders.map((o, i) => ({
      ...o,
      ...(o.special ? { wanted: { mango: 0, blueberry: 0, matcha: 0 } } : {}),
      ...(o.special ? { budget: o.budget ?? { 1: 5, 2: 10, 3: 20 }[d] } : {}),
      id: `run-${Date.now()}-${++nextRestaurantInstance}-${i}`,
      definitionId: `${c}-${r}-${d}-${i}`,
      status: "register",
      coins: [],
      box: [],
      proposalConfirmed: !o.special,
      ...(c === "savings"
        ? {
            changeDue:
              { 1: 5, 2: 10, 3: 20 }[d] -
              orderPrice({
                ...o,
                id: "price",
                status: "register",
                coins: [],
                box: [],
              }),
            changeCoins: [],
          }
        : {}),
    }));
    return restaurantWithOrders(orders, progress.balance);
  }
  let state = startRound(chapter, round, difficulty);
  let currentCue: Cue = "solo";
  let muted = callbacks.muted;
  let warning = false;
  let destroyed = false;
  let panelOpen = callbacks.hasServed;
  let ticketOpen = false;
  let phase: "welcome" | "register" | "play" = callbacks.hasServed
    ? "play"
    : "welcome";
  let experience = callbacks.experience;
  let lastGuidance = "";
  let replaying = false;
  let firstPair = false;
  root.innerHTML = `<header class="r-head"><div class="r-balance" aria-label="Monety restauracji"><span class="r-coin-mark">✦</span><span data-balance></span></div><button class="r-round" data-action="menu" aria-label="Księga rozdziałów">📖</button><button class="r-round" data-action="mute" aria-label="Wycisz dźwięk">${icon("sound", 32)}</button><button class="r-round" data-action="exit" aria-label="Wróć na wyspę">${icon("home", 32)}</button></header><div class="r-stage"><canvas aria-hidden="true"></canvas><nav class="r-nav" aria-label="Stanowiska restauracji"></nav></div><button class="r-customer" data-customer="panda" aria-label="Porozmawiaj z pandą"></button><div class="r-ticketline"></div><div class="r-message" aria-live="polite"></div><div class="r-dock"></div><div class="r-preview-panel" hidden></div><section class="r-workbench" aria-label="Zamówienia i przygotowanie"><button class="r-close r-round" data-action="close" aria-label="Zamknij">${icon("close", 32)}</button><div class="r-content"></div></section>`;
  const canvas = root.querySelector<HTMLCanvasElement>("canvas")!;
  const nav = root.querySelector<HTMLElement>(".r-nav")!;
  const tickets = root.querySelector<HTMLElement>(".r-ticketline")!;
  const content = root.querySelector<HTMLElement>(".r-content")!;
  const message = root.querySelector<HTMLElement>(".r-message")!;
  const dock = root.querySelector<HTMLElement>(".r-dock")!;
  const scene = createScene(canvas, character);
  const previewPanel = root.querySelector<HTMLElement>(".r-preview-panel")!;
  const workbench = root.querySelector<HTMLElement>(".r-workbench")!;
  const shopState = () => ({ balance: progress.balance, purchases: progress.purchases, equipped: progress.equipped ?? [] });
  const decorateScene = () => {
    const canvasRect = canvas.getBoundingClientRect();
    const panelRect = previewPanel.getBoundingClientRect();
    const inset = preview ? Math.max(0, canvasRect.bottom - Math.max(canvasRect.top, panelRect.top)) : 0;
    scene.decorate([... (progress.equipped ?? []), ...(progress.chapterRewards ?? [])], preview, inset);
  };
  const closePreview = () => {
    preview = null;
    render();
    workbench.scrollTop = previewScroll;
    if (previewFocus) root.querySelector<HTMLButtonElement>(`[data-preview="${previewFocus}"]`)?.focus();
  };
  nav.innerHTML = stations
    .map(
      (station) =>
        `<button class="r-station" data-station="${station.id}" aria-label="Idź do stanowiska ${station.label}"><span class="r-station-icon" aria-hidden="true">${icon(station.id, 42)}</span><span>${station.label}</span></button>`,
    )
    .join("");
  const order = () =>
    state.orders.find((candidate) => candidate.id === state.selectedOrderId) ??
    state.orders[0]!;
  const say = (cue: Cue, audible = true) => {
    currentCue = cue;
    if (audible && !muted) speak(cue);
  };
  const positionStations = () => {
    for (const station of stations) {
      const button = nav.querySelector<HTMLElement>(
        `[data-station="${station.id}"]`,
      )!;
      const point = scene.position(station.id);
      button.style.left = `${Math.max(7, Math.min(93, point.x * 100))}%`;
      button.style.top = `${Math.max(10, Math.min(90, point.y * 100))}%`;
      button.setAttribute("aria-pressed", String(state.station === station.id));
    }
    const customer = root.querySelector<HTMLElement>("[data-customer=panda]")!;
    const point = scene.position("panda");
    customer.style.left = `${point.x * 100}%`;
    customer.style.top = `${point.y * 100}%`;
  };
  const tray = (action: string, label: string, filter?: Flavor) =>
    `<div class="r-group"><div class="r-label">Tacka ${state.tray.length}/6</div><div class="r-items">${state.tray.map((b) => (!filter || b.flavor === filter ? item(b, action, label) : `<span class="r-item" aria-label="Bao ${info[b.flavor].label}"><span class="r-bun ${b.flavor}">${baoIcon(b.flavor, b.cooked, 48)}</span></span>`)).join("")}${empties(6 - state.tray.length)}</div></div>`;
  const steamer = (action: string, label: string, cookedOnly = false) =>
    `<div class="r-group"><div class="r-label">Parowar ${state.steamer.length}/10</div><div class="r-items r-steamer-items">${state.steamer.map((b) => (!cookedOnly || b.cooked ? item(b, action, label, newlyCooked.indexOf(b.id)) : `<span class="r-item raw" aria-label="Surowe bao ${info[b.flavor].label}"><span class="r-bun ${b.flavor}">${baoIcon(b.flavor, b.cooked, 48)}</span></span>`)).join("")}${empties(10 - state.steamer.length)}</div></div>`;
  const box = (selected: Order, interactive: boolean) =>
    `<div class="r-group"><div class="r-label">Pudełko ${names[selected.customer]}</div><div class="r-items">${selected.box.length ? selected.box.map((b) => (interactive ? item(b, "unpack", "Wyjmij z pudełka") : `<span class="r-item"><span class="r-bun ${b.flavor}">${baoIcon(b.flavor, b.cooked, 48)}</span></span>`)).join("") : `<span class="r-empty" aria-hidden="true">·</span>`}</div></div>`;
  const controls = () =>
    `<div class="r-row"><button class="r-round" data-action="undo" aria-label="Cofnij ruch" ${state.history.length ? "" : "disabled"}>${icon("undo", 32)}</button><button class="r-round" data-action="hint" aria-label="Podpowiedź">${icon("hint", 34)}</button>${state.hintLevel >= 2 ? `<button class="r-action mint" data-action="demo" ${reduceRestaurant(state, { type: "demo" }) === state ? "disabled" : ""}>Pokaż jeden ruch</button>` : ""}</div>`;
  function menuPanel(): string {
    return shopOpen
      ? renderShopPanel(
          {
            balance: progress.balance,
            purchases: progress.purchases,
            equipped: progress.equipped ?? [],
          },
          preview as DecorationId | null,
        )
      : renderStorybookPanel(
          {
            balance: progress.balance,
            completedRounds: progress.completedRounds ?? [],
            chapterRewards: progress.chapterRewards ?? [],
          },
          difficulty,
          free,
        );
  }
  function panel(): string {
    if (menu) return menuPanel();
    const selected = order();
    if (allServed(state))
      return `<div class="r-body"><div class="r-panel"><h2>Pięknie! Goście są najedzeni ♡</h2><button class="r-choice" data-action="menu">Wybierz następną rundę</button></div></div>`;
    if (state.station === "counter") {
      if (selected.status === "served")
        return `<div class="r-panel"><h2>${faces[selected.customer]} Dziękuję!</h2><p>Wybierz kolejną karteczkę.</p>${controls()}</div>`;
      if (selected.status === "change")
        return (
          renderChange(selected) +
          (state.feedback === "change-wrong"
            ? "<p>Policz resztę jeszcze raz.</p>"
            : "")
        );
      if (
        selected.status === "register" &&
        selected.special &&
        !selected.proposalConfirmed
      )
        return (
          renderProposal(selected) +
          (state.feedback === "proposal-wrong"
            ? "<p>Spróbuj innego zestawu.</p>"
            : "")
        );
      if (selected.status === "register")
        return `<div class="r-body"><div class="r-panel"><div class="r-menu-card"><span class="r-label">Nasze menu</span><div class="r-menu" aria-label="Menu i ceny">${flavors.map((f) => `<span>${icon(f, 38)} ${info[f].label} <b class="r-menu-price">${prices[f]} <span class="r-coin-mark">✦</span></b></span>`).join("")}</div></div><div class="r-cash"><h2>Kasa</h2>${selected.special ? `<button class="r-choice" data-edit-proposal>Zmień propozycję</button>` : ""}<div class="r-payment"><div><span class="r-label">Monety na ladzie</span><div class="r-coin-tray" aria-label="Wyłożone monety">${selected.coins.length ? selected.coins.map((n, i) => `<button class="r-small-coin" data-remove-coin="${i}" aria-label="Usuń monetę ${n}">${n}</button>`).join("") : `<span class="r-coin-placeholder">✦</span><span class="r-coin-placeholder">✦</span><span class="r-coin-placeholder">✦</span>`}</div></div><output class="r-total" aria-label="Wybrana kwota">${enteredPrice(selected)}</output></div><div class="r-row"><div class="r-coins" role="group" aria-label="Wybierz monety">${denominations.map((n) => `<button class="r-coin" data-coin="${n}" aria-label="Dodaj monetę ${n}">${n}</button>`).join("")}</div><button class="r-round" data-action="minus" aria-label="Usuń ostatnią monetę" ${selected.coins.length ? "" : "disabled"}>${icon("undo", 32)}</button></div><div class="r-row"><button class="r-action primary r-check-price" data-action="check-price">Sprawdź cenę ✓</button></div></div></div><div class="r-side">${controls()}</div></div>`;
      return `<div class="r-body"><div class="r-panel"><h2>Podaj gościowi</h2><p>Sprawdź pudełko i podaj gościowi.</p><div class="r-row">${box(selected, false)}<button class="r-action primary" data-action="check-order">${icon("check", 36)} Gotowe!</button></div></div><div class="r-side">${controls()}</div></div>`;
    }
    if (
      state.station === "mango" ||
      state.station === "blueberry" ||
      state.station === "matcha"
    ) {
      const flavor = state.station;
      const ready = state.orders.some((o) => o.status === "preparing");
      return `<div class="r-body"><div class="r-panel"><h2>Stoisko ${info[flavor].label}</h2><p>${ready ? "Dotknij bao, aby włożyć je na tackę. Dotknij bao na tacce, by je oddać." : "Najpierw sprawdź cenę przy ladzie."}</p><div class="r-row"><button class="r-action primary" data-action="collect" aria-label="Weź bao ${info[flavor].label}" ${ready ? "" : "disabled"}>${icon("plus", 28)} ${baoIcon(flavor, false, 52)}</button>${tray("return", "Oddaj bao", flavor)}</div></div><div class="r-side">${controls()}</div></div>`;
    }
    if (state.station === "steamer")
      return `<div class="r-body"><div class="r-panel"><h2>Parowar</h2><p>Dotknij bao, aby przełożyć je między tacką i parowarem.</p><div class="r-groups">${tray("load", "Włóż do parowaru")}${steamer("unload", "Przełóż na tackę")}</div><div class="r-row"><button class="r-action primary" data-action="cook" ${state.steamer.some((b) => !b.cooked) ? "" : "disabled"}>${icon("steamer", 38)} Ugotuj!</button></div></div><div class="r-side">${controls()}</div></div>`;
    return `<div class="r-body"><div class="r-panel"><h2>Pakowanie · ${faces[selected.customer]} ${names[selected.customer]}</h2><p>Dotknij ugotowanego bao, aby włożyć je do pudełka. Dotknij pudełka, aby coś wyjąć.</p><div class="r-groups">${steamer("pack", "Włóż do pudełka", true)}${state.orders.map((o) => `<div data-box="${o.id}" class="r-box-choice ${o.id === selected.id ? "selected" : ""}"><button class="r-box-select" data-select-box="${o.id}">${faces[o.customer]} ${names[o.customer]}</button>${box(o, o.status === "preparing")}</div>`).join("")}</div><p>Gotowe? Zamknij okno i wybierz następne miejsce w restauracji.</p></div><div class="r-side">${controls()}</div></div>`;
  }
  function render() {
    if (destroyed) return;
    root.querySelector<HTMLElement>("[data-balance]")!.textContent = String(
      state.balance,
    );
    root.querySelector<HTMLButtonElement>(
      '.r-head [data-action="menu"]',
    )!.style.display = allServed(state) ? "none" : "";
    const mute = root.querySelector<HTMLButtonElement>('[data-action="mute"]')!;
    mute.innerHTML = icon(muted ? "mute" : "sound", 32);
    mute.setAttribute("aria-label", muted ? "Włącz dźwięk" : "Wycisz dźwięk");
    mute.setAttribute("aria-pressed", String(muted));
    tickets.innerHTML = `<span class="r-ticketline-label">Goście</span>${state.orders
      .map(
        (o) =>
          `<button class="r-order" aria-label="${names[o.customer]} – ${flavors
            .filter((f) => o.wanted[f])
            .map((f) => o.wanted[f] + " " + info[f].label)
            .join(
              ", ",
            )}" data-order-id="${o.id}" aria-pressed="${o.id === state.selectedOrderId}"><span class="r-order-face" aria-hidden="true">${faces[o.customer]}</span><span class="r-order-text"><span class="r-name">${names[o.customer]}</span> ${bunsInOrder(o)}<small>${o.status === "served" ? "✓ Podano" : o.status === "register" ? "Kasa" : "W przygotowaniu"}</small></span></button>`,
      )
      .join("")}`;
    message.innerHTML = `<span class="r-say" aria-hidden="true">✿</span><span>${cues[currentCue]}</span>${warning ? `<span class="r-note">Nie udało się zapisać. Postęp może zniknąć po zamknięciu gry.</span>` : ""}`;
    content.innerHTML = menu || panelOpen || allServed(state) ? panel() : "";
    previewPanel.hidden = !preview;
    previewPanel.innerHTML = preview ? renderPreview(shopState(), preview) : "";
    root.querySelector<HTMLElement>(".r-workbench")!.style.visibility = preview
      ? "hidden"
      : "";
    root.querySelector<HTMLElement>(".r-stage")!.style.filter = preview
      ? "none"
      : "";
    root.classList.toggle("r-previewing", !!preview);
    const modal =
      (panelOpen &&
        ["counter", "steamer", "packing"].includes(state.station)) ||
      allServed(state) ||
      menu;
    root.classList.toggle("r-modal", modal);
    root.classList.toggle("r-complete", allServed(state) && !menu);
    root.classList.toggle("r-first", phase === "welcome");
    root.classList.toggle("r-duo", state.orders.length > 1);

    root.classList.toggle(
      "r-price",
      order().status === "register" && state.station === "counter",
    );
    root.classList.toggle(
      "r-panel-open",
      menu || panelOpen || allServed(state),
    );
    root.classList.toggle(
      "r-stand-open",
      panelOpen &&
        (state.station === "mango" ||
          state.station === "blueberry" ||
          state.station === "matcha"),
    );
    root.classList.toggle("r-ticket-open", ticketOpen);
    dock.innerHTML = panelOpen
      ? ""
      : `${tray(state.station === "steamer" ? "load" : "return", state.station === "steamer" ? "Włóż do parowaru" : "Oddaj bao", state.station === "mango" || state.station === "blueberry" || state.station === "matcha" ? state.station : undefined)}${controls()}`;
    root.classList.toggle("r-grouping", state.hintLevel >= 2);
    root.dataset["feedback"] = state.feedback ?? "";
    scene.focusPanel(modal && !allServed(state));
    scene.update(state);
    decorateScene();
    newlyCooked = [];
    positionStations();
    root
      .querySelectorAll(".r-guided")
      .forEach((el) => el.classList.remove("r-guided", "r-hand"));
    if (menu || preview) {
      root.querySelectorAll(".r-hand-icon").forEach((el) => el.remove());
      return;
    }
    const guidance = deriveGuidance(state, experience, phase);
    const secondTicket =
      firstPair &&
      order().status === "preparing" &&
      state.orders.find((o) => o.status === "register");
    if (secondTicket) {
      guidance.target = `[data-order-id="${secondTicket.id}"]`;
      guidance.cue = "nextTicket";
      guidance.highlight = guidance.hand = guidance.narrate = true;
    }
    let selector = guidance.target;
    if (
      !panelOpen &&
      phase === "play" &&
      selector &&
      !selector.startsWith(".r-nav") &&
      !selector.startsWith("[data-order-id")
    )
      selector = `.r-nav [data-station="${state.station}"]`;
    if (modal && selector.startsWith(".r-nav")) {
      selector = '[data-action="close"]';
    }

    const guidanceKey = `${phase}:${guidance.cue}:${state.hintLevel}`;
    const guideVoice =
      guidance.narrate &&
      !replaying &&
      !warning &&
      ![
        "box-mismatch",
        "tray-full",
        "steamer-full",
        "served",
        "change-needed",
        "change-wrong",
        "proposal-wrong",
      ].includes(state.feedback ?? "");
    if (guidanceKey !== lastGuidance || state.hintLevel === 1) {
      lastGuidance = guidanceKey;
      if (guideVoice && state.hintLevel < 2) say(guidance.cue);
    }
    const target = selector ? root.querySelector<HTMLElement>(selector) : null;
    if (target && guidance.highlight) target.classList.add("r-guided");
    root.querySelectorAll(".r-hand-icon").forEach((el) => el.remove());
    if (target && guidance.hand) {
      target.classList.add("r-hand");
      target.insertAdjacentHTML(
        "beforeend",
        `<span class="r-hand-icon">${icon("hand", 48)}</span>`,
      );
    }
    if (guideVoice && state.hintLevel < 2)
      message.innerHTML = `<span class="r-say" aria-hidden="true">✿</span><span>${cues[guidance.cue]}</span>${warning ? `<span class="r-note">Nie udało się zapisać. Postęp może zniknąć po zamknięciu gry.</span>` : ""}`;
  }
  function dispatch(action: Action) {
    const version = ++actionVersion;
    const previous = state;
    state = reduceRestaurant(state, action);
    if (
      action.type === "visit" ||
      (action.type === "select-order" &&
        action.orderId !== previous.selectedOrderId)
    )
      firstPair = false;
    if (action.type !== "select-order") ticketOpen = false;
    if (
      action.type === "visit" &&
      action.station === "counter" &&
      order().status === "register"
    )
      phase = "play";
    if (action.type === "check-price" && state.feedback === "price-ok")
      panelOpen = false;
    newlyCooked = state.steamer.filter((b) => b.cooked && previous.steamer.some((old) => old.id === b.id && !old.cooked)).map((b) => b.id);
    if (action.type === "check-order" && state.feedback === "served")
      panelOpen = allServed(state);
    if (
      action.type === "select-order" &&
      state.station === "counter" &&
      order().status !== "served" &&
      (previous.selectedOrderId !== action.orderId ||
        order().status === "register")
    )
      panelOpen = phase === "play";
    if (
      (action.type === "check-order" || action.type === "check-change") &&
      previous.orders.find((o) => o.id === action.orderId)?.status ===
        (action.type === "check-change" ? "change" : "preparing") &&
      state.orders.find((o) => o.id === action.orderId)?.status === "served"
    ) {
      const sold = previous.orders.find((o) => o.id === action.orderId)!;
      const index = previous.orders.indexOf(sold);
      const legacy =
        chapter === "opening" && round === 1 && difficulty === 2
          ? "restaurant-solo-panda"
          : chapter === "friends" && round === 1 && difficulty === 3
            ? ["restaurant-duo-panda", "restaurant-duo-kitten"][index]
            : undefined;
      if (legacy && !progress.progression.includes(legacy)) {
        callbacks.sale(legacy, state.balance);
        progress = {
          ...progress,
          progression: [...progress.progression, legacy],
        };
      }
      progress = {
        ...progress,
        balance: state.balance,
        experience: Math.min(3, progress.experience + 1),
      };
      if (allServed(state) && !free) {
        progress = {
          ...progress,
          ...finishRound(
            progress.completedRounds ?? [],
            progress.chapterRewards ?? [],
            chapter,
            round,
          ),
        };
      }
      if (!callbacks.updateProgress(progress)) {
        warning = true;
        say("saveError");
      } else
        say(
          action.type === "check-change"
            ? "changeCorrect"
            : allServed(state)
              ? "finish"
              : "served",
        );
      experience += 1;
      chime();
    } else if (action.type === "hint") {
      say(state.hintLevel === 1 ? "hint" : "group");
    } else if (state.feedback === "change-needed") {
      say("change");
    } else if (state.feedback === "change-wrong") {
      say("changeTryAgain");
      hmm();
    } else if (
      action.type === "confirm-proposal" &&
      state !== previous &&
      state.feedback !== "proposal-wrong"
    ) {
      say("proposalReady");
    } else if (state.feedback === "price-low") {
      say("low");
      hmm();
    } else if (state.feedback === "price-high") {
      say("high");
      hmm();
    } else if (state.feedback === "price-ok") {
      say("collect", experience >= 2 && !firstPair);
      chime();
    } else if (state.feedback === "tray-full") {
      say("full");
      hmm();
    } else if (state.feedback === "steamer-full") {
      say("steamerFull");
      hmm();
    } else if (state.feedback === "box-mismatch") {
      say(
        state.mismatch
          ? mismatchCues[state.mismatch.direction][state.mismatch.flavor]
          : "mismatch",
      );
      hmm();
    } else if (action.type === "visit") {
      say(deriveGuidance(state, experience, phase).cue, false);
    } else if (action.type === "select-order")
      say(
        order().status === "served"
          ? "served"
          : order().special
            ? order().special === "budget"
              ? "budgetRequest"
              : order().special === "distinct"
                ? "distinctRequest"
                : "equalRequest"
            : "price",
      );
    else if (action.type === "demo") {
      say("demo");
      if (newlyCooked.length) steam();
      else tapSoft();
    } else if (action.type === "undo") {
      say("undo");
      tapSoft();
    } else if (action.type === "cook" && state !== previous) {
      say("cooked");
      steam();
    } else if (action.type === "return-to-stand") {
      say("return", false);
      pickBun();
    } else if (
      ["collect", "load-steamer", "unload-steamer", "pack", "unpack"].includes(
        action.type,
      ) &&
      state !== previous
    ) {
      tapSoft();
    }
    const showCooking = newlyCooked.length > 0 && state.station === "steamer";
    render();
    if (showCooking) window.setTimeout(() => {
      if (destroyed || actionVersion !== version || menu || preview || state.station !== "steamer") return;
      panelOpen = false;
      render();
    }, 1100);
    if (
      !muted &&
      ((action.type === "select-order" && order().status !== "served") ||
        (action.type === "visit" &&
          action.station === "counter" &&
          order().status === "register"))
    )
      speakOrder(order());
    if (
      state.feedback === "served" &&
      action.type === "check-order" &&
      state !== previous
    ) {
      const from = scene.position(
        previous.orders.find((o) => o.id === action.orderId)!.customer,
      );
      const thanks = document.createElement("span");
      thanks.className = "r-thanks";
      thanks.style.left = from.x * 100 + "%";
      thanks.style.top = from.y * 100 + "%";
      thanks.innerHTML =
        icon("heart", 42) +
        icon("coin", 42) +
        "+" +
        (state.balance - previous.balance);
      root.append(thanks);
      window.setTimeout(() => thanks.remove(), 2200);
    }
    if (
      state !== previous &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      if (
        action.type === "collect" &&
        state.tray.length > previous.tray.length
      ) {
        const start = nav
          .querySelector(`[data-station="${action.flavor}"]`)!
          .getBoundingClientRect();
        const end = root
          .querySelector(`[data-bao-id="${state.tray.at(-1)!.id}"]`)
          ?.getBoundingClientRect();
        if (end) {
          const flying = document.createElement("span");
          flying.style.cssText = `pointer-events:none;position:absolute;z-index:20;left:${end.left}px;top:${end.top}px`;
          flying.innerHTML = baoIcon(action.flavor, false, 56);
          root.append(flying);
          const dx = start.left - end.left,
            dy = start.top - end.top;
          const animation = flying.animate(
            [
              { transform: `translate(${dx}px,${dy}px) scale(.8)` },
              {
                transform: `translate(${dx * 0.5}px,${dy * 0.5 - 48}px) scale(1.45)`,
              },
              { transform: "translate(0,0)" },
            ],
            { duration: 380, easing: "ease-out" },
          );
          animation.onfinish = () => flying.remove();
        }
      }
      if (
        action.type === "set-price" &&
        order().coins.length >
          (previous.orders.find((o) => o.id === action.orderId)?.coins.length ??
            0)
      )
        root.querySelector(".r-small-coin:last-child")?.animate(
          [
            { transform: "translateY(25px)", opacity: 0 },
            { transform: "translateY(0)", opacity: 1 },
          ],
          { duration: 180 },
        );
      if (state.feedback === "tray-full")
        root
          .querySelector(".r-items")
          ?.animate(
            [
              { transform: "translateX(-4px)" },
              { transform: "translateX(4px)" },
              { transform: "none" },
            ],
            { duration: 190, iterations: 2 },
          );
    }
  }
  const click = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (preview && !(target.closest(".r-preview-panel"))) return;
    if (target === canvas && root.classList.contains("r-modal")) return;
    if (target === canvas && event instanceof MouseEvent && !allServed(state)) {
      const station = scene.stationAt(event.clientX, event.clientY);
      if (
        station === "panda" ||
        station === "kitten" ||
        station === "rabbit" ||
        station === "fox"
      ) {
        if (phase === "welcome") {
          phase = "register";
          panelOpen = false;
          render();
        } else {
          const guest = state.orders.find((o) => o.customer === station);
          if (guest) {
            state = reduceRestaurant(state, {
              type: "select-order",
              orderId: guest.id,
            });
            phase = "play";
            panelOpen = true;
            dispatch({ type: "visit", station: "counter" });
          }
        }
      } else if (
        station &&
        station === state.station &&
        panelOpen &&
        flavors.some((f) => f === station)
      ) {
        dispatch({ type: "collect", flavor: station as Flavor });
      } else if (station) {
        panelOpen = true;
        dispatch({ type: "visit", station });
      }
      return;
    }
    const button = target.closest<HTMLButtonElement>("button");
    if (!button || !root.contains(button) || button.disabled) return;
    if (button.dataset["customer"] === "panda") {
      phase = "register";
      panelOpen = false;
      render();
      return;
    }
    const station = button.dataset["station"] as Station | undefined;
    const orderId = button.dataset["orderId"] ?? button.dataset["selectBox"];
    const coin = button.dataset["coin"];
    const action = button.dataset["action"];
    const baoId = button.dataset["baoId"];
    if (station && stations.some((s) => s.id === station)) {
      if (
        station === state.station &&
        panelOpen &&
        flavors.some((f) => f === station)
      ) {
        dispatch({ type: "collect", flavor: station as Flavor });
        return;
      }
      panelOpen = true;
      dispatch({ type: "visit", station });
      return;
    }
    if (orderId) {
      ticketOpen =
        !!button.dataset["orderId"] &&
        orderId === state.selectedOrderId &&
        !ticketOpen;
      replaying = true;
      if (
        state.orders.find((o) => o.id === orderId)?.status === "register" &&
        phase === "play"
      )
        panelOpen = true;
      dispatch({ type: "select-order", orderId });
      replaying = false;
      return;
    }
    if (button.dataset["preview"]) {
      previewScroll = workbench.scrollTop;
      previewFocus = button.dataset["preview"] as DecorationId;
      preview = previewFocus;
      render();
      previewPanel.querySelector<HTMLButtonElement>('[data-action="preview-close"]')?.focus();
      return;
    }
    if (button.dataset["decoration"]) {
      const id = button.dataset["decoration"] as DecorationId;
      const store = {
        balance: progress.balance,
        purchases: progress.purchases,
        equipped: progress.equipped ?? [],
      };
      const next = store.purchases.includes(id)
        ? toggleDecoration(store, id)
        : buyDecoration(store, id);
      progress = {
        ...progress,
        ...next,
        purchases: [...next.purchases],
        equipped: [...next.equipped],
      };
      state = { ...state, balance: next.balance };
      if (!callbacks.updateProgress(progress)) { warning = true; say("saveError"); }
      if (preview) closePreview();
      else render();
      return;
    }
    if (button.dataset["level"]) {
      difficulty = Number(button.dataset["level"]) as Difficulty;
      progress = { ...progress, difficulty };
      callbacks.updateProgress(progress);
      render();
      return;
    }
    if (button.dataset["round"]) {
      const [c, r] = button.dataset["round"].split(":");
      state = startRound(
        c as ChapterId,
        Number(r) as 1 | 2 | 3 | 4,
        difficulty,
      );
      menu = false;
      panelOpen = true;
      phase = "play";
      render();
      if (!muted) speakOrder(order());
      return;
    }
    if (button.dataset["changeCoin"]) {
      dispatch({
        type: "set-change",
        orderId: order().id,
        coins: [
          ...(order().changeCoins ?? []),
          Number(button.dataset["changeCoin"]),
        ],
      });
      return;
    }
    if (button.dataset["removeChange"] !== undefined) {
      dispatch({
        type: "set-change",
        orderId: order().id,
        coins: (order().changeCoins ?? []).filter(
          (_, i) => i !== Number(button.dataset["removeChange"]),
        ),
      });
      return;
    }
    if (button.hasAttribute("data-check-change")) {
      dispatch({ type: "check-change", orderId: order().id });
      return;
    }
    if (button.dataset["proposalFlavor"]) {
      const f = button.dataset["proposalFlavor"] as Flavor;
      dispatch({
        type: "set-proposal",
        orderId: order().id,
        wanted: {
          ...order().wanted,
          [f]: Math.max(
            0,
            order().wanted[f] + Number(button.dataset["proposalDelta"]),
          ),
        },
      });
      return;
    }
    if (button.hasAttribute("data-edit-proposal")) {
      dispatch({
        type: "set-proposal",
        orderId: order().id,
        wanted: order().wanted,
      });
      return;
    }
    if (button.hasAttribute("data-confirm-proposal")) {
      dispatch({ type: "confirm-proposal", orderId: order().id });
      return;
    }
    if (button.dataset["removeCoin"] !== undefined) {
      const selected = order();
      const index = Number(button.dataset["removeCoin"]);
      dispatch({
        type: "set-price",
        orderId: selected.id,
        coins: selected.coins.filter((_, i) => i !== index),
      });
      return;
    }
    if (coin) {
      const selected = order();
      dispatch({
        type: "set-price",
        orderId: selected.id,
        coins: [...selected.coins, Number(coin)],
      });
      tapSoft();
      return;
    }
    switch (action) {
      case "preview-close":
        closePreview();
        break;
      case "menu":
        menu = true;
        panelOpen = true;
        say("storyWelcome");
        render();
        break;
      case "free":
        free = !free;
        render();
        break;
      case "shop":
        shopOpen = !shopOpen;
        preview = null;
        if (shopOpen) say("shopWelcome");
        render();
        root.querySelector<HTMLElement>(".r-workbench")!.scrollTop = 0;
        break;
      case "close":
        if (menu) {
          menu = false;
          shopOpen = false;
          preview = null;
        }
        panelOpen = false;
        render();
        break;
      case "minus": {
        const selected = order();
        dispatch({
          type: "set-price",
          orderId: selected.id,
          coins: selected.coins.slice(0, -1),
        });
        break;
      }
      case "check-price":
        dispatch({ type: "check-price", orderId: order().id });
        break;
      case "check-order":
        dispatch({ type: "check-order", orderId: order().id });
        break;
      case "collect":
        if (
          state.station === "mango" ||
          state.station === "blueberry" ||
          state.station === "matcha"
        )
          dispatch({ type: "collect", flavor: state.station });
        break;
      case "return":
        {
          const bao = state.tray.find((b) => b.id === baoId);
          if (bao && state.station !== bao.flavor) {
            panelOpen = true;
            dispatch({ type: "visit", station: bao.flavor });
          } else if (bao) dispatch({ type: "return-to-stand", baoId: bao.id });
        }
        break;
      case "load":
        if (baoId) dispatch({ type: "load-steamer", baoId });
        break;
      case "unload":
        if (baoId) dispatch({ type: "unload-steamer", baoId });
        break;
      case "pack":
        if (baoId) dispatch({ type: "pack", baoId, orderId: order().id });
        break;
      case "unpack":
        if (baoId)
          dispatch({
            type: "unpack",
            baoId,
            orderId:
              button.closest<HTMLElement>("[data-box]")?.dataset["box"] ??
              order().id,
          });
        break;
      case "cook":
        dispatch({ type: "cook" });
        break;
      case "undo":
        dispatch({ type: "undo" });
        break;
      case "hint":
        dispatch({ type: "hint" });
        break;
      case "demo":
        dispatch({ type: "demo" });
        break;
      case "mute":
        muted = callbacks.mute();
        if (!muted) speak(currentCue);
        render();
        break;
      case "exit":
        callbacks.exit();
        break;
    }
  };
  root.addEventListener("click", click);
  const observer = new ResizeObserver(() => { positionStations(); decorateScene(); });
  observer.observe(canvas);
  observer.observe(previewPanel);
  say(menu ? "storyWelcome" : phase === "welcome" ? "welcome" : "price");
  render();
  return {
    dispose() {
      destroyed = true;
      root.removeEventListener("click", click);
      observer.disconnect();
      scene.dispose();
      root.replaceChildren();
    },
  };
}
