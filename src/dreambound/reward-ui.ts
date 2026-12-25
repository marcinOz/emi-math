import { cardArt, spellAtlasSize } from "./art.ts";
import type { CardId } from "./engine.ts";
import "./reward-ui.css";

export interface DisplayCardView {
  id: string;
  name: string;
  cost: number;
  power?: number;
  effect: string;
  artUrl?: string;
  sprite?: number;
  spell?: boolean;
  gold?: boolean;
}

export interface MapOpponentView {
  id: string;
  name: string;
  region: string;
  open: boolean;
  defeated: boolean;
  missingSeals: number;
  rewardName: string;
  description: string;
  portraitUrl?: string;
}

const safe = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ]!,
  );

const base = import.meta.env.BASE_URL;

export function renderCardArt(item: DisplayCardView, className = ""): string {
  const gold = item.gold ? " dbv-art--gold" : "";
  const classes = `dbv-art${gold}${className ? ` ${className}` : ""}`;
  if (item.artUrl) {
    return `<span class="${classes}"><img src="${safe(item.artUrl)}" alt="" loading="eager"></span>`;
  }
  if (item.sprite !== undefined) {
    const columns = item.spell ? 2 : 4;
    const rows = item.spell ? 2 : 3;
    const x = ((item.sprite % columns) * 100) / (columns - 1);
    const y = (Math.floor(item.sprite / columns) * 100) / (rows - 1);
    return `<span class="${classes} dbv-art--sprite ${item.spell ? "dbv-art--spell" : ""}" style="${item.spell ? `background-size:${spellAtlasSize(item.sprite)};` : ""}background-position:${x}% ${y}%" aria-hidden="true"></span>`;
  }
  const url = cardArt(item.id as CardId, base);
  return url ? `<span class="${classes}"><img src="${safe(url)}" alt="" loading="eager"></span>` : `<span class="${classes}" aria-hidden="true"></span>`;
}

const stats = (item: DisplayCardView) =>
  `<span class="dbv-card__stats"><b>✦ ${item.cost}</b>${item.power === undefined ? `<b>Zaklęcie</b>` : `<b>♡ ${item.power}</b>`}</span>`;

const card = (
  item: DisplayCardView,
  action: string,
  selected = false,
): string =>
  `<button class="dbv-card ${selected ? "is-selected" : ""} ${item.gold ? "is-gold" : ""}" type="button" ${action}="${safe(item.id)}" aria-label="${safe(item.name)}. Koszt ${item.cost}. ${safe(item.effect)}"><span class="dbv-card__shine" aria-hidden="true"></span>${renderCardArt(item)}<span class="dbv-card__name">${safe(item.name)}${item.gold ? ` <small class="dbv-gold-tag">Złota</small>` : ""}</span>${stats(item)}<span class="dbv-card__effect">${safe(item.effect)}</span></button>`;

export function renderRewardChoice(input: {
  rewardId?: string;
  rewardName?: string;
  cards: DisplayCardView[];
}): string {
  const prize =
    input.rewardId && input.rewardName
      ? `<div class="dbv-prize">${renderCardArt({ id: input.rewardId, name: input.rewardName, cost: 0, effect: "Nagroda specjalna" })}<span><b>${safe(input.rewardName)}</b><small>Nagroda specjalna · już Twoja</small></span><i aria-hidden="true">✓</i></div>`
      : "";
  const title = input.rewardName
    ? `${safe(input.rewardName)} ma dla Ciebie prezent`
    : "Wybierz kartę na nagrodę";
  return `<section class="dbv-screen dbv-reward" aria-labelledby="dbv-reward-title"><div class="dbv-orbit" aria-hidden="true">✦　✧　✦</div><div class="dbv-panel"><p class="dbv-kicker">Wspaniała wygrana!</p><h1 id="dbv-reward-title">${title}</h1><p class="dbv-copy">Wybierz jedną kartę, którą chcesz zabrać w kolejne przygody. Porównaj koszt, moc i efekt każdej karty.</p>${prize}<h2>Wybierz swoją nagrodę</h2><div class="dbv-choices">${input.cards.map((item) => card(item, "data-reward-card")).join("")}</div><div class="dbv-feedback" data-reward-error role="status" aria-live="polite"></div><button class="dbv-back" data-dream="back" type="button">← Odbierz później</button></div></section>`;
}

export function renderSwapPreview(input: {
  incoming: DisplayCardView;
  outgoing: DisplayCardView[];
  deckSize?: number;
  selectedId?: string;
}): string {
  const outgoing = input.outgoing;
  const current = outgoing.find((item) => item.id === input.selectedId);
  return `<section class="dbv-screen dbv-swap" aria-labelledby="dbv-swap-title"><div class="dbv-panel"><p class="dbv-kicker">Twoja talia · ${input.deckSize ?? 16} kart</p><h1 id="dbv-swap-title">Zamień kartę w talii</h1><p class="dbv-copy">Wybierz jedną kartę z talii, którą chcesz zastąpić nową. Po zamianie talia nadal będzie miała ${input.deckSize ?? 16} kart.</p><div class="dbv-swap__preview"><div><small>Nowa karta</small>${card(input.incoming, "data-swap-in", true)}</div><span aria-hidden="true">⇄</span><div><small>Wybrana do zamiany</small>${current ? card(current, "data-swap-out", true) : `<div class="dbv-swap__empty">Wybierz kartę poniżej</div>`}</div></div><h2>Wybierz kartę z talii</h2><div class="dbv-swap__choices">${outgoing.map((item) => card(item, "data-swap-out", item.id === input.selectedId)).join("")}</div><div class="dbv-feedback" data-swap-error role="status" aria-live="polite"></div><div class="dbv-actions"><button class="dbv-back" data-swap-cancel type="button">Anuluj zamianę</button><button class="dbv-primary" data-swap-confirm type="button" ${current ? "" : "disabled"}>Potwierdź zamianę</button></div></div></section>`;
}

const mapIcon: Record<string, string> = {
  mimi: "✿",
  bubu: "♧",
  piko: "☁",
  yuki: "❄",
  nori: "◉",
  aura: "✧",
  iskierka: "♨",
  luna: "☾",
};

const mapNode = (opponent: MapOpponentView, index: number) => {
  const portrait = opponent.portraitUrl
    ? `<span class="dbv-map__portrait"><img src="${safe(opponent.portraitUrl)}" alt="" loading="eager"></span>`
    : `<span class="dbv-map__sigil" aria-hidden="true">${mapIcon[opponent.id] ?? "✧"}</span>`;
  const state = opponent.defeated
    ? opponent.id === "mimi"
      ? `<span class="dbv-map__state">Pierwsza przygoda</span>`
      : opponent.id === "luna"
        ? `<span class="dbv-map__state">Rewanż · finał</span>`
        : `<span class="dbv-map__state dbv-map__state--won">✓ Pieczęć zdobyta</span>`
    : opponent.open
      ? `<span class="dbv-map__state">Otwarta przygoda</span>`
      : ["bubu", "piko", "yuki"].includes(opponent.id)
        ? `<span class="dbv-map__state dbv-map__state--locked">Pokonaj Mimi</span>`
        : `<span class="dbv-map__state dbv-map__state--locked">Brakuje ${opponent.missingSeals} ${opponent.missingSeals === 1 ? "pieczęci" : "pieczęci"}</span>`;
  const content = `${portrait}<span class="dbv-map__copy"><b>${safe(opponent.name)}</b><small>${safe(opponent.region)}</small><span class="dbv-map__reward">Nagroda: ${safe(opponent.rewardName)}</span>${state}</span>`;
  return opponent.open
    ? `<button class="dbv-map__location dbv-map__location--open ${opponent.defeated ? "is-defeated" : ""}" style="--place:${index}" type="button" data-map-start="${safe(opponent.id)}" aria-label="${opponent.defeated ? "Rewanż z" : "Pojedynek z"} ${safe(opponent.name)}, ${safe(opponent.region)}">${content}<span class="dbv-map__desc">${safe(opponent.description)}</span></button>`
    : `<button class="dbv-map__location dbv-map__location--locked" style="--place:${index}" type="button" data-map-locked="${safe(opponent.id)}" aria-label="${safe(opponent.name)}, zamknięta kraina. Brakuje ${opponent.missingSeals} pieczęci">${content}<span class="dbv-map__desc">${safe(opponent.description)}</span></button>`;
};

export function renderMimiMap(input: {
  opponents: MapOpponentView[];
  seals: number;
}): string {
  const locations = input.opponents.slice(0, 8);
  return `<section class="dbv-screen dbv-map" aria-labelledby="dbv-map-title"><div class="dbv-panel dbv-map__panel"><header class="dbv-map__head"><div><p class="dbv-kicker">Kraina Snów · mapa przygód</p><h1 id="dbv-map-title">Którą drogą pójdziemy?</h1></div><div class="dbv-map__seal" aria-label="${input.seals} pieczęci zdobytych"><span>✦</span><b>${input.seals}</b><small>pieczęci</small></div></header><p class="dbv-copy">Otwieraj krainy, poznawaj nowych przyjaciół i zdobywaj ich wyjątkowe karty.</p><div class="dbv-map__canvas"><svg class="dbv-map__trail" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="M125 48 C220 18 280 78 375 48 S530 20 625 48 S780 75 875 48 M875 48 C915 80 915 120 875 152 M875 152 C780 124 720 177 625 152 S470 125 375 152 S220 180 125 152" fill="none" stroke="#e9cf89" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/><path d="M125 48 C220 18 280 78 375 48 S530 20 625 48 S780 75 875 48 M875 48 C915 80 915 120 875 152 M875 152 C780 124 720 177 625 152 S470 125 375 152 S220 180 125 152" fill="none" stroke="#fff0b5" stroke-width="2" stroke-linecap="round" opacity=".8"/></svg><div class="dbv-map__locations">${locations.map(mapNode).join("")}</div></div><footer class="dbv-map__footer"><span>✧ Każda pieczęć otwiera nowe ścieżki</span><button class="dbv-back" data-dream="back" type="button">← Powrót do menu</button></footer></div></section>`;
}
