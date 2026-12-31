import { listenButton, muteButton } from "./listen-ui.ts";
import { hasCardVoice } from "./voice-registry.ts";
import { cardArt, spellAtlasSize } from "./art.ts";
import type { CardId } from "./engine.ts";
import { FIRST_REALMS, SECOND_REALMS } from "./campaign.ts";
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
  return url
    ? `<span class="${classes}"><img src="${safe(url)}" alt="" loading="eager"></span>`
    : `<span class="${classes}" aria-hidden="true"></span>`;
}

const stats = (item: DisplayCardView, compact: boolean) =>
  `<span class="dbv-card__stats"><b>${compact ? "◆" : "◆ Mana"} ${item.cost}</b>${item.power === undefined ? `<b class="dbv-spell-label">Zaklęcie</b>` : `<b>${compact ? "★" : "★ Moc"} ${item.power}</b>`}</span>`;

const card = (
  item: DisplayCardView,
  action: string,
  selected = false,
  interactive = true,
  extra = "",
): string => {
  const tag = interactive ? "button" : "div";
  const attrs = interactive ? `type="button" ${action}="${safe(item.id)}"` : "";
  return `<${tag} class="dbv-card ${item.power === undefined ? "dbv-card--spell" : ""} ${selected ? "is-selected" : ""} ${item.gold ? "is-gold" : ""} ${extra}" ${attrs} aria-label="${safe(item.name)}${item.gold ? ", złota karta" : ""}. Koszt many ${item.cost}. ${item.power === undefined ? "Zaklęcie" : `Moc ${item.power}`}. ${safe(item.effect)}"><span class="dbv-card__shine" aria-hidden="true"></span>${renderCardArt(item)}<span class="dbv-card__name">${safe(item.name)}${item.gold ? ` <small class="dbv-gold-tag">Złota</small>` : ""}</span>${stats(item, action.startsWith("data-swap-"))}<span class="dbv-card__effect">${safe(item.effect)}</span></${tag}>`;
};

export function renderRewardChoice(input: {
  rewardId?: string;
  rewardName?: string;
  cards: DisplayCardView[];
  revealed: ReadonlySet<number>;
  flipping?: ReadonlySet<number>;
  detailId?: string;
  error?: string;
  entering?: boolean;
  fragmentCount?: number;
  fragmentGain?: number;
  won?: boolean;
  storyComplete?: boolean;
}): string {
  const prize =
    input.rewardId && input.rewardName
      ? `<div class="dbv-prize">${renderCardArt({ id: input.rewardId, name: input.rewardName, cost: 0, effect: "Nagroda specjalna" })}<span><b>${safe(input.rewardName)}</b><small>Karta rywala jest już Twoja</small></span><i aria-hidden="true">✓</i></div>`
      : "";
  const allRevealed = input.cards.every((_, index) =>
    input.revealed.has(index),
  );
  const detail = allRevealed
    ? input.cards.find((item) => item.id === input.detailId)
    : undefined;
  const title = input.won === false
    ? "Nagroda za pojedynek"
    : input.won === true || input.rewardName
      ? "Zwycięstwo w pojedynku!"
      : "Prezent dla Ciebie";
  const progress = input.fragmentCount !== undefined
    ? `<div class="dbv-fragments"><span class="dbv-fragments__marks" aria-hidden="true">${[0, 1].map((i) => `<i class="${i < input.fragmentCount! ? "is-filled" : ""}">✦</i>`).join("")}</span><span><b>Fragmenty · ${input.fragmentCount}/2</b><small>${input.fragmentGain ? `+${input.fragmentGain} fragment za pojedynek. ` : ""}${input.fragmentGain && input.fragmentCount === 0 && input.cards.length ? "Dwa fragmenty wymieniono na wybór karty." : "Dwa fragmenty pozwalają wybrać kartę."}</small></span></div>`
    : "";
  const listening = (item: DisplayCardView) => hasCardVoice(item.id as CardId) ? listenButton(item.id, `Posłuchaj · ${item.name}`) : "";
  const choices = input.cards
    .map((item, index) =>
      input.revealed.has(index)
        ? `<div class="dbv-choice" style="--reveal-order:${index}">${card(
            item,
            "data-reward-card",
            false,
            allRevealed,
            `is-revealed ${input.flipping?.has(index) ? "is-flipping" : ""}`,
          )}${listening(item)}</div>`
        : `<button class="dbv-reveal-card" type="button" data-reward-reveal="${index}" aria-label="Odkryj kartę ${index + 1}"><img class="dbv-reveal-card__back" src="${safe(base)}dreambound/reward-back.webp" alt=""></button>`,
    )
    .join("");
  const detailView = !input.cards.length
    ? `<div class="dbv-reward__controls"><button class="dbv-primary" data-dream="back" type="button">Wróć do menu</button></div>`
    : detail
    ? `<div class="dbv-reward-detail"><h2>Wybrana karta</h2><div class="dbv-reward-detail__card">${card(detail, "", true, false)}</div>${listening(detail)}<p>Chcesz zabrać tę kartę do kolekcji?</p><div class="dbv-reward__controls"><button class="dbv-back" data-reward-detail-back type="button">← Wróć do porównania</button><button class="dbv-primary" data-reward-confirm type="button">Odbierz tę kartę</button></div></div>`
    : `<h2>${allRevealed ? "Porównaj karty" : "Odkryj karty"}</h2><p class="dbv-copy">${allRevealed ? "Dotknij karty, żeby przyjrzeć się jej z bliska." : "Dotknij karty, żeby ją odwrócić."}</p><div class="dbv-choices">${choices}</div><div class="dbv-reward__controls">${allRevealed ? "" : `<button class="dbv-primary" data-reward-reveal-all type="button">Odkryj wszystkie</button>`}<button class="dbv-back" data-dream="back" type="button">← Odbierz później</button></div>`;
  return `<section class="dbv-screen dbv-reward ${input.entering ? "is-entering" : ""}" aria-labelledby="dbv-reward-title"><div class="dbv-panel"><div class="dbv-reward__header"><div class="dbv-reward__treasure" aria-hidden="true"><span class="dbv-reward__halo"></span><img class="dbv-reward__chest" src="${safe(base)}dreambound/reward-chest.webp" alt=""><span class="dbv-reward__spark">✦</span><span class="dbv-reward__spark">✧</span><span class="dbv-reward__spark">✦</span></div><div><p class="dbv-kicker">Kraina Snów · nagroda</p><h1 id="dbv-reward-title">${title}</h1></div></div>${input.revealed.size ? `<div class="dbv-audio-tools">${muteButton()}</div>` : ""}${input.storyComplete ? `<p class="dbv-copy">Latarnia Snów świeci! Możesz wrócić na wszystkie wyspy i odkryć pozostałe karty.</p>` : ""}${detail ? "" : progress + prize}${detailView}<div class="dbv-feedback" data-reward-error role="status" aria-live="polite">${safe(input.error ?? "")}</div></div></section>`;
}

export function renderRewardNotice(input: {
  message: string;
  completion: boolean;
  hasPending: boolean;
  fragmentCount?: number;
  fragmentGain?: number;
}): string {
  const title = input.completion ? "Kolekcja ukończona!" : "Twój prezent";
  const fragments = input.fragmentCount !== undefined
    ? `<div class="dbv-result__fragments">
        <div class="dbv-result__crystals" aria-hidden="true">${[0, 1].map((index) =>
          `<svg class="dbv-result__crystal ${index < input.fragmentCount! ? "is-filled" : ""}" viewBox="0 0 42 58" focusable="false">
            <path class="dbv-crystal__body" d="M21 2 38 18 32 42 21 56 10 42 4 18Z"/>
            <path class="dbv-crystal__facet" d="M21 2 13 19 21 56 29 19Z"/>
            <path class="dbv-crystal__lines" d="M4 18 13 19 29 19 38 18 M13 19 10 42 21 56 32 42 29 19"/>
          </svg>`
        ).join("")}</div>
        <span><b>Fragmenty · ${input.fragmentCount}/2</b><small>${input.fragmentGain ? `Zdobyto: +${input.fragmentGain}. ` : ""}Dwa fragmenty pozwalają wybrać kartę.</small></span>
      </div>`
    : "";
  return `<section class="dbv-screen dbv-reward dbv-result" aria-labelledby="dbv-result-title">
    <div class="dbv-panel dbv-result__panel">
      <div class="dbv-result__emblem ${input.completion ? "is-complete" : ""}" aria-hidden="true">
        <span class="dbv-result__ring"></span><span class="dbv-result__symbol">${input.completion ? "✦" : "✧"}</span>
        <span class="dbv-result__star">✦</span><span class="dbv-result__star">✧</span><span class="dbv-result__star">✦</span>
      </div>
      <p class="dbv-kicker">Kraina Snów · wynik pojedynku</p>
      <h1 id="dbv-result-title">${title}</h1>
      <p class="dbv-result__message" role="status">${safe(input.message)}</p>
      ${fragments}
      <div class="dbv-reward__controls">
        ${input.hasPending ? `<button class="dbv-primary" data-dream="reward" type="button">Odbierz oczekujący prezent</button>` : ""}
        <button class="${input.hasPending ? "dbv-back" : "dbv-primary"}" data-dream="back" type="button">Wróć do menu</button>
      </div>
    </div>
  </section>`;
}

export function renderSwapPreview(input: {
  incoming: DisplayCardView;
  outgoing: DisplayCardView[];
  deckSize?: number;
  selectedId?: string;
}): string {
  const outgoing = input.outgoing;
  const current = outgoing.find((item) => item.id === input.selectedId);
  return `<section class="dbv-screen dbv-swap" aria-labelledby="dbv-swap-title"><div class="dbv-panel"><p class="dbv-kicker">Twoja talia · ${input.deckSize ?? 16} kart</p><h1 id="dbv-swap-title">Zamień kartę w talii</h1><div class="dbv-audio-tools">${muteButton()}</div><p class="dbv-copy">Wybierz jedną kartę z talii, którą chcesz zastąpić nową. Po zamianie talia nadal będzie miała ${input.deckSize ?? 16} kart.</p><div class="dbv-swap__preview"><div><small>Nowa karta</small>${card(input.incoming, "data-swap-in", true)}${hasCardVoice(input.incoming.id as CardId) ? listenButton(input.incoming.id, `Posłuchaj · ${input.incoming.name}`) : ""}</div><span aria-hidden="true">⇄</span><div><small>Wybrana do zamiany</small>${current ? card(current, "data-swap-out", true) : `<div class="dbv-swap__empty">Wybierz kartę poniżej</div>`}</div></div><h2>Wybierz kartę z talii</h2><div class="dbv-swap__choices">${outgoing.map((item) => card(item, "data-swap-out", item.id === input.selectedId)).join("")}</div><div class="dbv-feedback" data-swap-error role="status" aria-live="polite"></div><div class="dbv-actions"><button class="dbv-back" data-swap-cancel type="button">Anuluj zamianę</button><button class="dbv-primary" data-swap-confirm type="button" ${current ? "" : "disabled"}>Potwierdź zamianę</button></div></div></section>`;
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

const widePoints = [
  [12.5, 50],
  [37.5, 17],
  [37.5, 50],
  [37.5, 83],
  [62.5, 17],
  [62.5, 50],
  [62.5, 83],
  [87.5, 50],
];
const tallPoints = [
  [50, 12.5],
  [16.7, 37.5],
  [50, 37.5],
  [83.3, 37.5],
  [16.7, 62.5],
  [50, 62.5],
  [83.3, 62.5],
  [50, 87.5],
];
const placeOrder = ["mimi", ...FIRST_REALMS, ...SECOND_REALMS, "luna"];
function constellation(points: number[][], tall: boolean): string {
  const hubs = tall
    ? [
        [50, 25],
        [50, 45],
        [50, 55],
        [50, 75],
      ]
    : [
        [25, 50],
        [45, 50],
        [55, 50],
        [75, 50],
      ];
  const line = (a: number[], b: number[]) =>
    `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  return [
    line(points[0]!, hubs[0]!),
    ...points.slice(1, 4).map((p) => line(hubs[0]!, p)),
    ...points.slice(1, 4).map((p) => line(p, hubs[1]!)),
    line(hubs[1]!, hubs[2]!),
    ...points.slice(4, 7).map((p) => line(hubs[2]!, p)),
    ...points.slice(4, 7).map((p) => line(p, hubs[3]!)),
    line(hubs[3]!, points[7]!),
  ].join(" ");
}
const mapNode = (
  opponent: MapOpponentView,
  _index: number,
  baseUrl: string,
) => {
  const index = placeOrder.indexOf(opponent.id as (typeof placeOrder)[number]);
  const [x, y] = widePoints[index] ?? widePoints[0]!;
  const [tx, ty] = tallPoints[index] ?? tallPoints[0]!;
  const portrait = opponent.portraitUrl
    ? `<span class="dbv-map__portrait"><img src="${safe(opponent.portraitUrl)}" alt=""></span>`
    : `<span class="dbv-map__portrait dbv-map__sigil" aria-hidden="true">${mapIcon[opponent.id] ?? "✧"}</span>`;
  const condition = FIRST_REALMS.includes(
    opponent.id as (typeof FIRST_REALMS)[number],
  )
    ? "Najpierw pokonaj Mimi"
    : opponent.id === "luna"
      ? "Zbierz 4 pieczęcie z 6"
      : "Pokonaj dwoje z pierwszej trójki: Bubu, Piko, Yuki";
  const state = opponent.defeated
    ? "Wygrana"
    : opponent.open
      ? "✦ Otwarta"
      : "🔒 Zamknięta";
  const action = opponent.open ? "data-map-start" : "data-map-locked";
  const label = opponent.open
    ? `${opponent.defeated ? "Wygrana. Rewanż z" : "Pojedynek z"} ${opponent.name}, ${opponent.region}`
    : `${opponent.name}, zamknięta kraina. ${condition}`;
  return `<div class="dbv-map__place ${opponent.open ? "is-open" : "is-locked"} ${opponent.defeated ? "is-defeated" : ""}" style="--x:${x}%;--y:${y}%;--tx:${tx}%;--ty:${ty}%"><button class="dbv-map__location" type="button" ${action}="${safe(opponent.id)}" aria-label="${safe(label)}"><img class="dbv-map__island" src="${safe(baseUrl)}dreambound/island-${safe(opponent.id)}.webp" alt="" draggable="false"><span class="dbv-map__label">${portrait}${opponent.defeated ? `<img class="dbv-map__victory" src="${safe(baseUrl)}dreambound/victory-medal.webp" alt="" aria-hidden="true">` : ""}<span class="dbv-map__copy"><b>${safe(opponent.name)}</b><small>${safe(opponent.region)}</small><span class="dbv-map__state">${safe(state)}</span></span></span></button></div>`;
};

export function renderMimiMap(input: {
  nightUnlocked?: boolean;
  opponents: MapOpponentView[];
  seals: number;
  baseUrl?: string;
}): string {
  const locations = input.opponents.slice(0, 8);
  const open = (id: string) => locations.find((item) => item.id === id)?.open;
  const hint = open("luna")
    ? "Wszystkie krainy otwarte"
    : SECOND_REALMS.some(open)
      ? "Zbierz cztery pieczęcie"
      : FIRST_REALMS.some(open)
        ? "Zdobądź dwie pieczęcie"
        : "Zacznij od Mimi";
  return `<section class="dbv-screen dbv-map" aria-labelledby="dbv-map-title" style="--map-sky:url('${safe(input.baseUrl ?? "/")}dreambound/map-sky.webp')"><div class="dbv-map__panel"><header class="dbv-map__head"><div><p class="dbv-kicker">Kraina Snów · mapa przygód</p><h1 id="dbv-map-title">Którą drogą pójdziemy?</h1></div><button class="dbv-map__chapter-button" data-map-chapter="two" type="button">${input.nightUnlocked ? "Rozdział II →" : "🔒 Rozdział II"}</button><div class="dbv-map__seal" aria-label="${input.seals} z 6 pieczęci zdobytych"><span>✦</span><b>${input.seals}<small> / 6</small></b><small>pieczęci</small></div></header><div class="dbv-map__canvas"><svg class="dbv-map__trail dbv-map__trail--wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${constellation(widePoints, false)}"/></svg><svg class="dbv-map__trail dbv-map__trail--tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${constellation(tallPoints, true)}"/></svg>${locations.map((item, index) => mapNode(item, index, input.baseUrl ?? "/")).join("")}</div><footer class="dbv-map__footer"><span class="dbv-map__message" data-map-message role="status" aria-live="polite">✧ ${hint}</span><button class="dbv-back" data-dream="back" type="button">← Powrót do menu</button></footer></div></section>`;
}

/** A separate layout keeps the two branching paths legible on wide and tall screens. */
export function renderNightMap(input: {
  opponents: (MapOpponentView & { cards: number; condition: string })[];
  wins: number;
  unlocked: boolean;
  baseUrl?: string;
}): string {
  const baseUrl = input.baseUrl ?? "/";
  const wide = [[7, 50], [19, 50], [31, 50], [43, 26], [43, 74], [55, 50], [67, 26], [67, 74], [79, 50], [92, 50]];
  const tall = [[50, 6], [50, 18], [50, 30], [25, 43], [75, 43], [50, 56], [25, 69], [75, 69], [50, 81], [50, 94]];
  const edges = [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7], [6, 8], [7, 8], [8, 9]];
  const lines = (points: number[][]) => edges.map(([a, b]) => `M${points[a!]![0]} ${points[a!]![1]} L${points[b!]![0]} ${points[b!]![1]}`).join(" ");
  const nodes = input.opponents.map((opponent, i) => {
    const [x, y] = wide[i] ?? [0, 0];
    const [tx, ty] = tall[i] ?? [0, 0];
    const complete = opponent.cards === 3;
    const state = opponent.defeated ? `${complete ? "👑" : "🏮"} ${opponent.cards}/3 kart` : opponent.open ? "✦ Otwarta · 0/3 kart" : "🔒 Zamknięta";
    const label = opponent.open
      ? `${opponent.defeated ? "Rewanż z" : "Pojedynek z"} ${opponent.name}, ${opponent.region}. ${opponent.cards} z 3 kart.`
      : `${opponent.name}, zamknięta wyspa. ${opponent.condition}`;
    return `<div class="dbv-map__place ${opponent.open ? "is-open" : "is-locked"} ${opponent.defeated ? "is-defeated" : ""}" style="--x:${x}%;--y:${y}%;--tx:${tx}%;--ty:${ty}%"><button class="dbv-map__location" type="button" ${opponent.open ? "data-map-start" : "data-map-locked"}="${safe(opponent.id)}" aria-label="${safe(label)}"><img class="dbv-map__island" src="${safe(baseUrl)}dreambound/island-${safe(opponent.id)}.webp" alt="" draggable="false"><span class="dbv-map__label"><span class="dbv-map__portrait"><img src="${safe(opponent.portraitUrl ?? "")}" alt=""></span><span class="dbv-map__copy"><b>${safe(opponent.name)}</b><small>${safe(opponent.region)}</small><span class="dbv-map__state">${safe(state)}</span></span></span></button></div>`;
  }).join("");
  const body = input.unlocked
    ? `<div class="dbv-map__canvas dbv-map__canvas--night"><svg class="dbv-map__trail dbv-map__trail--wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${lines(wide)}"/></svg><svg class="dbv-map__trail dbv-map__trail--tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${lines(tall)}"/></svg>${nodes}</div>`
    : `<div class="dbv-night-locked"><span aria-hidden="true">☾</span><h2>Kraina Zapomnianych Snów</h2><p>Pokonaj Lunę w pierwszym rozdziale, aby otworzyć nową przygodę.</p></div>`;
  return `<section class="dbv-screen dbv-map dbv-map--night" aria-labelledby="dbv-map-title" style="--map-sky:url('${safe(baseUrl)}dreambound/map-night.webp')"><div class="dbv-map__panel"><header class="dbv-map__head"><div><p class="dbv-kicker">Rozdział II · mapa przygód</p><h1 id="dbv-map-title">Kraina Zapomnianych Snów</h1></div><div class="dbv-map__seal" aria-label="${input.wins} z 10 latarni zapalonych"><span>🏮</span><b>${input.wins}<small> / 10</small></b><small>latarni</small></div></header>${body}<footer class="dbv-map__footer"><span class="dbv-map__message" data-map-message role="status" aria-live="polite">✧ Wybierz swoją drogę. Na rozwidleniu wystarczy jedna wygrana.</span><button class="dbv-back" data-map-chapter="one" type="button">← Rozdział I</button><button class="dbv-back" data-dream="back" type="button">Menu</button></footer></div></section>`;
}
