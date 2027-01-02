import {
  EXPANSION,
  NIGHT_CARDS,
  type ExpansionId,
  type NightId,
  type Ability,
} from "./catalog.ts";
export const NIGHT_IDS = [
  "rudek",
  "salamandra",
  "lunetka",
  "wydra",
  "rosiczka",
  "borsuk",
  "kruk",
  "labedz",
  "rys",
  "strazniczka",
] as const;
export const OPPONENT_IDS = [
  "mimi",
  "bubu",
  "piko",
  "yuki",
  "nori",
  "aura",
  "iskierka",
  "luna",
  ...NIGHT_IDS,
] as const;
export type OpponentId = (typeof OPPONENT_IDS)[number];
export type Difficulty = "easy" | "medium" | "high";
export type Player = "emi" | "mimi";
export type CardId =
  | "bee"
  | "chicken"
  | "rabbit"
  | "frog"
  | "dragon"
  | "panda"
  | "fox"
  | "bear"
  | "apple"
  | "snowflake"
  | "cake"
  | "mirror"
  | "mimi"
  | "cupcake"
  | "kitten"
  | "butterfly"
  | ExpansionId
  | NightId;
export type CreatureId = Exclude<
  CardId,
  "apple" | "snowflake" | "cake" | "mirror" | "piorko"
>;
export interface Creature {
  card: CreatureId;
  power: number;
  shield: boolean;
  moved: boolean;
  scored?: boolean;
  jumpedInto?: boolean;
  spellUsed?: boolean;
  instanceId?: number;
}
export interface Side {
  deck: CardId[];
  hand: CardId[];
  discard: CardId[];
  lanes: Creature[][];
}
export interface Target {
  player: Player;
  lane: number;
  index: number;
}
export type Action =
  | {
      type: "play";
      player: Player;
      cardIndex: number;
      lane: number;
      target?: Target;
      targets?: Target[];
    }
  | {
      type: "move";
      player: Player;
      fromLane: number;
      index: number;
      toLane: number;
    }
  | { type: "retreat"; player: Player; lane: number; index: number }
  | { type: "end"; player: Player }
  | { type: "undo"; player: Player };
export interface Snapshot {
  players: Record<Player, Side>;
  energy: number;
  sparks?: Record<Player, boolean[]>;
  rng?: number;
  nextCreatureId?: number;
}
export interface State {
  version: 1;
  phase: "duel" | "tiebreak" | "finished";
  round: number;
  currentPlayer: Player;
  initiative: Player;
  energy: number;
  mana?: Record<Player, { amount: number; max: number }>;
  scores: Record<Player, number>;
  players: Record<Player, Side>;
  history: Snapshot[];
  winner: Player | "shared" | null;
  rng: number;
  turnsThisRound: number;
  tutorial: boolean;
  duelId?: string;
  opponent?: OpponentId;
  difficulty?: Difficulty;
  sparks?: Record<Player, boolean[]>;
  intent?: Action | null;
  intentCard?: CardId;
  intentPending?: boolean;
  intentCreatureId?: number;
  intentTargetId?: number;
  intentTargetIds?: number[];
  nextCreatureId?: number;
}
export type EventType =
  | "play"
  | "move"
  | "retreat"
  | "undo"
  | "end"
  | "score"
  | "round"
  | "tiebreak"
  | "finish"
  | "removed"
  | "intent-blocked"
  | "power-change"
  | "shield-gain"
  | "shield-break"
  | "spark-create"
  | "spark-consume"
  | "evolve";
export type PowerChangeCause =
  | "apple"
  | "cake"
  | "mirror"
  | "snowflake"
  | "weaken"
  | "boost"
  | "grow"
  | "magic"
  | "spark";
export type ShieldGainCause =
  "shield" | "royal" | "piorko" | "borsuk" | "spark";
export type ShieldBreakCause = "snowflake" | "weaken";
export type RemovalCause = "snowflake" | "weaken";
export type EventCause =
  PowerChangeCause | ShieldGainCause | ShieldBreakCause | RemovalCause;
export interface Event {
  type: string;
  player?: Player;
  card?: CardId;
  lane?: number;
  message?: string;
  creatureId?: number;
  fromLane?: number;
  fromIndex?: number;
  toLane?: number;
  toIndex?: number;
  delta?: number;
  newPower?: number;
  cause?: EventCause;
  stage?: 1 | 2;
}
export type RichEvent = Event;

export const CARDS: Record<CardId, { cost: number; power?: number }> = {
  bee: { cost: 1, power: 1 },
  chicken: { cost: 1, power: 1 },
  rabbit: { cost: 2, power: 3 },
  frog: { cost: 2, power: 2 },
  dragon: { cost: 2, power: 2 },
  panda: { cost: 3, power: 4 },
  fox: { cost: 3, power: 2 },
  bear: { cost: 4, power: 6 },
  apple: { cost: 1 },
  snowflake: { cost: 2 },
  cake: { cost: 2 },
  mirror: { cost: 3 },
  mimi: { cost: 3, power: 3 },
  cupcake: { cost: 1, power: 2 },
  kitten: { cost: 2, power: 2 },
  butterfly: { cost: 3, power: 4 },
  ...EXPANSION,
  ...NIGHT_CARDS,
};
export function ability(id: CardId): Ability {
  if (["lunetka", "wydra", "pliszka", "labedz", "kozica"].includes(id))
    return "move";
  if (Object.hasOwn(EXPANSION, id)) return EXPANSION[id as ExpansionId].ability;
  if (id === "mimi" || id === "fox") return "boost";
  if (id === "kitten" || id === "panda") return "shield";
  if (id === "frog") return "move";
  if (id === "chicken") return "grow";
  return "plain";
}
export const STARTER_DECK: CardId[] = [
  "bee",
  "chicken",
  "rabbit",
  "frog",
  "dragon",
  "panda",
  "fox",
  "bear",
  "apple",
  "snowflake",
  "cake",
  "mirror",
  "bee",
  "rabbit",
  "apple",
  "snowflake",
];

/** A playable collection is exactly sixteen cards with a reliable creature opening. */
export function deckProblems(value: unknown): string[] {
  if (
    !Array.isArray(value) ||
    !value.every((id) => typeof id === "string" && Object.hasOwn(CARDS, id))
  )
    return ["Talia zawiera nieznane karty."];
  const cards = value as CardId[];
  const issues: string[] = [];
  if (cards.length !== 16)
    issues.push(`Talia musi mieć 16 kart (teraz ${cards.length}).`);
  if (
    Object.keys(CARDS).some(
      (id) => cards.filter((card) => card === id).length > 2,
    )
  )
    issues.push("Możesz mieć najwyżej 2 kopie każdej karty.");
  if (cards.filter((id) => CARDS[id].power !== undefined).length < 8)
    issues.push("Dodaj przynajmniej 8 stworzeń.");
  if (
    cards.filter((id) => CARDS[id].power !== undefined && CARDS[id].cost <= 2)
      .length < 4
  )
    issues.push("Dodaj przynajmniej 4 stworzenia za 1 lub 2 many.");
  return issues;
}
export function isValidDeck(value: unknown): value is CardId[] {
  return deckProblems(value).length === 0;
}
const PLAYERS: Player[] = ["emi", "mimi"];
const other = (p: Player): Player => (p === "emi" ? "mimi" : "emi");
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
function random(state: State): number {
  state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
  return state.rng;
}
function shuffle(state: State, cards: CardId[]): CardId[] {
  const out = [...cards];
  for (let i = out.length - 1; i > 0; i--) {
    const j = random(state) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
const emptySide = (): Side => ({
  deck: [],
  hand: [],
  discard: [],
  lanes: [[], [], []],
});
function draw(state: State, player: Player): void {
  const side = state.players[player];
  if (side.hand.length < 7 && side.deck.length)
    side.hand.push(side.deck.shift()!);
}
const CHAPTER_TWO_DECKS: Record<(typeof NIGHT_IDS)[number], readonly CardId[]> =
  {
    rudek: [
      "rudek",
      "rudek",
      "swietlik",
      "swietlik",
      "cma",
      "cma",
      "mimi",
      "mimi",
      "honeycake",
      "honeycake",
      "butterfly",
      "butterfly",
      "breeze",
      "apple",
      "cake",
      "snowflake",
    ],
    salamandra: [
      "salamandra",
      "salamandra",
      "latarenka",
      "latarenka",
      "jezyk",
      "jezyk",
      "swietlik",
      "swietlik",
      "cma",
      "hatchling",
      "iskierka",
      "iskierka",
      "volcano",
      "volcano",
      "cake",
      "cake",
    ],
    lunetka: [
      "lunetka",
      "lunetka",
      "spioszek",
      "spioszek",
      "promyk",
      "promyk",
      "kret",
      "kret",
      "owl",
      "comet",
      "comet",
      "luna",
      "luna",
      "snowflake",
      "mirror",
      "mirror",
    ],
    wydra: [
      "wydra",
      "wydra",
      "pliszka",
      "pliszka",
      "bobr",
      "bobr",
      "dolphin",
      "dolphin",
      "piko",
      "piko",
      "nori",
      "nori",
      "coral",
      "gruszka",
      "frog",
      "cake",
    ],
    rosiczka: [
      "rosiczka",
      "rosiczka",
      "gruszka",
      "gruszka",
      "kret",
      "kret",
      "swietlik",
      "latarenka",
      "bubu",
      "bubu",
      "honeycake",
      "honeycake",
      "nori",
      "acorn",
      "apple",
      "cake",
    ],
    borsuk: [
      "borsuk",
      "borsuk",
      "kasztanek",
      "pancernik",
      "pancernik",
      "piorko",
      "swietlik",
      "kitten",
      "beehive",
      "beehive",
      "aurora",
      "aurora",
      "panda",
      "panda",
      "cake",
      "mirror",
    ],
    kruk: [
      "kruk",
      "kruk",
      "kalamarz",
      "kalamarz",
      "piorko",
      "piorko",
      "aura",
      "starlight",
      "starlight",
      "owl",
      "owl",
      "book",
      "apple",
      "snowflake",
      "cake",
      "mirror",
    ],
    labedz: [
      "labedz",
      "labedz",
      "wazka",
      "wazka",
      "nenufar",
      "nenufar",
      "swietlik",
      "swietlik",
      "latarenka",
      "dolphin",
      "coral",
      "coral",
      "butterfly",
      "mirror",
      "mirror",
      "snowflake",
    ],
    rys: [
      "rys",
      "rys",
      "kozica",
      "kozica",
      "swistak",
      "swistak",
      "swallow",
      "piko",
      "piko",
      "kite",
      "kite",
      "yuki",
      "yuki",
      "icefox",
      "bear",
      "snowflake",
    ],
    strazniczka: [
      "strazniczka",
      "strazniczka",
      "jutrzenka",
      "jutrzenka",
      "senek",
      "senek",
      "luna",
      "luna",
      "lunetka",
      "salamandra",
      "borsuk",
      "labedz",
      "rosiczka",
      "swietlik",
      "cake",
      "snowflake",
    ],
  };

export function opponentDeck(opponent: OpponentId): CardId[] {
  if (Object.hasOwn(CHAPTER_TWO_DECKS, opponent))
    return [...CHAPTER_TWO_DECKS[opponent as (typeof NIGHT_IDS)[number]]];
  if (opponent === "mimi") return [...STARTER_DECK];
  if (opponent === "luna")
    return [...STARTER_DECK.slice(0, 12), "luna", "cloud", "honeybee", "ember"];
  const regional = (Object.keys(EXPANSION) as ExpansionId[]).filter(
    (id) => EXPANSION[id].source === opponent,
  );
  if (!regional.length) return [...STARTER_DECK];
  return [
    ...STARTER_DECK.slice(0, 11),
    ...regional.slice(0, 5),
    ...STARTER_DECK.slice(11 + regional.slice(0, 5).length),
  ];
}
export function createDuel(
  seed: number,
  playerDeck?: CardId[],
  opponent: OpponentId = "mimi",
  difficulty: Difficulty = "high",
): State {
  const state: State = {
    version: 1,
    phase: "duel",
    round: 1,
    currentPlayer: "emi",
    initiative: "emi",
    energy: 2,
    mana: { emi: { amount: 2, max: 2 }, mimi: { amount: 0, max: 2 } },
    scores: { emi: 0, mimi: 0 },
    players: { emi: emptySide(), mimi: emptySide() },
    history: [],
    winner: null,
    rng: Number.isFinite(seed) ? seed >>> 0 : 0,
    turnsThisRound: 0,
    tutorial: false,
    opponent,
    difficulty,
    ...((NIGHT_IDS as readonly string[]).includes(opponent)
      ? { sparks: { emi: [false, false, false], mimi: [false, false, false] } }
      : {}),
    intent: null,
    nextCreatureId: 1,
  };
  for (const p of PLAYERS) {
    const deck = shuffle(
      state,
      p === "emi" && isValidDeck(playerDeck)
        ? playerDeck
        : p === "mimi" && opponent !== "mimi"
          ? opponentDeck(opponent)
          : STARTER_DECK,
    );
    // The opening four cards plus the first turn draw must allow a creature.
    const deployable = (card: CardId) =>
      CARDS[card].power !== undefined && CARDS[card].cost <= 2;
    if (!deck.slice(0, 5).some(deployable)) {
      const index = deck.findIndex(deployable);
      [deck[4], deck[index]] = [deck[index]!, deck[4]!];
    }
    state.players[p].deck = deck;
    for (let i = 0; i < 4; i++) draw(state, p);
  }
  draw(state, "emi");
  prepareIntent(state);
  return state;
}
export function createTutorial(): State {
  const state = createDuel(1);
  state.tutorial = true;
  state.players.emi = {
    deck: [
      "dragon",
      "panda",
      "snowflake",
      "fox",
      "bear",
      "cake",
      "mirror",
      "bee",
      "rabbit",
      "apple",
      "snowflake",
    ],
    hand: ["bee", "apple", "rabbit", "frog", "chicken"],
    discard: [],
    lanes: [[], [], []],
  };
  return state;
}
function allTargets(state: State, p: Player): Target[] {
  return state.players[p].lanes.flatMap((lane, l) =>
    lane.map((_, index) => ({ player: p, lane: l, index })),
  );
}
function cakeTargets(
  targets: Target[],
  start = 0,
  prefix: Target[] = [],
): Target[][] {
  if (prefix.length === 4) return [prefix];
  return targets.flatMap((target, i) =>
    i < start ? [] : cakeTargets(targets, i, [...prefix, target]),
  );
}
/** The active light exists only on the four moonlit islands. */
export function lightLane(state: State): number | null {
  if (
    state.phase !== "duel" ||
    !state.opponent ||
    !["lunetka", "rosiczka", "rys", "strazniczka"].includes(state.opponent)
  )
    return null;
  const step = Math.min(2, Math.floor((state.round - 1) / 3));
  return (state.opponent === "rosiczka" ? [0, 2, 0] : [0, 1, 2])[step]!;
}
export function lanePower(state: State, player: Player, lane: number): number {
  const light = lightLane(state);
  return state.players[player].lanes[lane]!.reduce(
    (sum, c) =>
      sum +
      c.power +
      (c.card === "jezyk" && state.sparks?.[player]?.[lane] ? 1 : 0) +
      (c.card === "spioszek" && light !== null && light !== lane ? 1 : 0) +
      (light === lane ? 1 : 0),
    0,
  );
}
function sparks(state: State, player: Player): boolean[] {
  state.sparks ??= { emi: [false, false, false], mimi: [false, false, false] };
  return state.sparks[player];
}
function ensureCreatureIds(state: State): void {
  let maxId = 0;
  for (const p of PLAYERS)
    for (const lane of state.players[p].lanes)
      for (const c of lane)
        if (c.instanceId !== undefined && c.instanceId > maxId)
          maxId = c.instanceId;
  for (const snap of state.history) {
    for (const p of PLAYERS)
      for (const lane of snap.players[p].lanes)
        for (const c of lane)
          if (c.instanceId !== undefined && c.instanceId > maxId)
            maxId = c.instanceId;
    if (snap.nextCreatureId !== undefined && snap.nextCreatureId - 1 > maxId)
      maxId = snap.nextCreatureId - 1;
  }
  let nextId = Math.max(state.nextCreatureId ?? 1, maxId + 1);
  for (const p of PLAYERS)
    for (const lane of state.players[p].lanes)
      for (const c of lane)
        if (c.instanceId === undefined) c.instanceId = nextId++;
  state.nextCreatureId = nextId;
}
function changePower(
  events: Event[],
  player: Player,
  lane: number,
  c: Creature,
  delta: number,
  cause: PowerChangeCause,
): void {
  if (delta === 0) return;
  const before = c.power;
  c.power += delta;
  events.push({
    type: "power-change",
    player,
    lane,
    creatureId: c.instanceId!,
    delta,
    newPower: Math.max(0, c.power),
    cause,
  });
  if (c.card === "dragon" && delta > 0) {
    if (before < 5 && c.power >= 5)
      events.push({
        type: "evolve",
        player,
        lane,
        creatureId: c.instanceId!,
        stage: 1,
      });
    if (before < 10 && c.power >= 10)
      events.push({
        type: "evolve",
        player,
        lane,
        creatureId: c.instanceId!,
        stage: 2,
      });
  }
}
function gainShield(
  events: Event[],
  player: Player,
  lane: number,
  c: Creature,
  cause: ShieldGainCause,
): void {
  if (c.shield) return;
  c.shield = true;
  events.push({
    type: "shield-gain",
    player,
    lane,
    creatureId: c.instanceId!,
    cause,
  });
}
function createSpark(
  events: Event[],
  state: State,
  player: Player,
  lane: number,
  creatureId?: number,
): void {
  const row = sparks(state, player);
  if (row[lane]) return;
  row[lane] = true;
  events.push({
    type: "spark-create",
    player,
    lane,
    ...(creatureId !== undefined ? { creatureId } : {}),
  });
}
function prepareIntent(state: State): void {
  if (
    state.phase !== "duel" ||
    !state.opponent ||
    !(NIGHT_IDS as readonly string[]).includes(state.opponent)
  ) {
    state.intent = null;
    return;
  }
  ensureCreatureIds(state);
  const preview = clone(state);
  preview.currentPlayer = "mimi";
  preview.energy = manaLimit(preview);
  preview.players.mimi.lanes.flat().forEach((c) => {
    c.moved = false;
    c.spellUsed = false;
  });
  preview.history = [];
  preview.intentPending = false;
  // Rudek teaches a single creature placement before the forest introduces sparks.
  const creatures =
    state.opponent === "rudek"
      ? legalActions(preview, "mimi").filter(
          (a) =>
            a.type === "play" &&
            CARDS[preview.players.mimi.hand[a.cardIndex]!].power !== undefined,
        )
      : [];
  const action = creatures.length
    ? creatures[(preview.rng + preview.round) % creatures.length]
    : chooseAiAction(preview, preview.rng);
  state.intent =
    action &&
    action.type !== "end" &&
    action.type !== "undo" &&
    action.type !== "retreat"
      ? action
      : null;
  if (state.intent?.type === "play")
    state.intentCard = preview.players.mimi.hand[state.intent.cardIndex]!;
  else if (state.intent?.type === "move")
    state.intentCard =
      preview.players.mimi.lanes[state.intent.fromLane]![
        state.intent.index
      ]!.card;
  else delete state.intentCard;
  delete state.intentCreatureId;
  delete state.intentTargetId;
  delete state.intentTargetIds;
  if (state.intent?.type === "play" && state.intent.targets)
    state.intentTargetIds = state.intent.targets.map(
      (t) => preview.players[t.player].lanes[t.lane]![t.index]!.instanceId!,
    );
  if (state.intent?.type === "move")
    state.intentCreatureId =
      preview.players.mimi.lanes[state.intent.fromLane]![
        state.intent.index
      ]!.instanceId!;
  if (
    state.intent?.type === "play" &&
    state.intent.target &&
    state.intent.target.index >= 0
  ) {
    const t = state.intent.target;
    state.intentTargetId =
      preview.players[t.player].lanes[t.lane]![t.index]!.instanceId!;
  }
  state.intentPending = false;
}
function intentIsLegal(state: State): boolean {
  const a = state.intent;
  if (
    !a ||
    !legalActions(state, "mimi").some((candidate) => same(candidate, a))
  )
    return false;
  if (a.type === "play") {
    if (state.players.mimi.hand[a.cardIndex] !== state.intentCard) return false;
    if (
      a.target &&
      a.target.index >= 0 &&
      state.players[a.target.player].lanes[a.target.lane]?.[a.target.index]
        ?.instanceId !== state.intentTargetId
    )
      return false;
    if (
      a.targets &&
      a.targets.some(
        (t, i) =>
          state.players[t.player].lanes[t.lane]?.[t.index]?.instanceId !==
          state.intentTargetIds?.[i],
      )
    )
      return false;
  }
  if (
    a.type === "move" &&
    state.players.mimi.lanes[a.fromLane]?.[a.index]?.instanceId !==
      state.intentCreatureId
  )
    return false;
  return true;
}
export function legalActions(state: State, player: Player): Action[] {
  if (state.phase === "finished" || player !== state.currentPlayer) return [];
  const actions: Action[] = [];
  const side = state.players[player];
  const friends = allTargets(state, player);
  const enemies = allTargets(state, other(player));
  side.hand.forEach((card, cardIndex) => {
    if (CARDS[card].cost > state.energy) return;
    if (CARDS[card].power !== undefined)
      side.lanes.forEach((lane, n) => {
        if (lane.length < 3) {
          const needingFriend = ["promyk", "gruszka", "borsuk"].includes(card);
          const targets = needingFriend
            ? friends.filter((t) => t.lane === n)
            : [];
          if (targets.length)
            targets.forEach((target) =>
              actions.push({
                type: "play",
                player,
                cardIndex,
                lane: n,
                target,
              }),
            );
          else if (card === "wazka" && state.sparks?.[player]?.[n]) {
            const destinations = [n - 1, n + 1].filter(
              (l) => side.lanes[l] && !state.sparks?.[player]?.[l],
            );
            if (destinations.length)
              destinations.forEach((l) =>
                actions.push({
                  type: "play",
                  player,
                  cardIndex,
                  lane: n,
                  target: { player, lane: l, index: -1 },
                }),
              );
            else actions.push({ type: "play", player, cardIndex, lane: n });
          } else actions.push({ type: "play", player, cardIndex, lane: n });
        }
      });
    else if (card === "cake")
      for (const targets of cakeTargets(friends))
        actions.push({
          type: "play",
          player,
          cardIndex,
          lane: targets[0]!.lane,
          targets,
        });
    else
      for (const target of card === "snowflake"
        ? enemies
        : card === "piorko"
          ? friends.filter((t) => !side.lanes[t.lane]![t.index]!.shield)
          : friends)
        actions.push({
          type: "play",
          player,
          cardIndex,
          lane: target.lane,
          target,
        });
  });
  side.lanes.forEach((lane, l) =>
    lane.forEach((creature, index) => {
      actions.push({ type: "retreat", player, lane: l, index });
      if (ability(creature.card) === "move" && !creature.moved)
        for (const toLane of creature.card === "lunetka"
          ? [0, 1, 2]
          : [l - 1, l + 1])
          if (
            toLane !== l &&
            side.lanes[toLane] &&
            side.lanes[toLane]!.length < 3 &&
            (creature.card !== "lunetka" || lightLane(state) === toLane) &&
            (creature.card !== "pliszka" ||
              !!state.sparks?.[player]?.[toLane]) &&
            (creature.card !== "kozica" ||
              (lightLane(state) !== null && lightLane(state) !== toLane))
          )
            actions.push({ type: "move", player, fromLane: l, index, toLane });
    }),
  );
  if (state.history.length) actions.push({ type: "undo", player });
  actions.push({ type: "end", player });
  return actions;
}
function same(a: Action, b: Action): boolean {
  if (a.type !== b.type || a.player !== b.player) return false;
  if (a.type === "play" && b.type === "play") {
    if (a.cardIndex !== b.cardIndex) return false;
    if (a.targets || b.targets) {
      if (!a.targets || !b.targets || a.targets.length !== b.targets.length)
        return false;
      const key = (t: Target) => `${t.player}:${t.lane}:${t.index}`;
      return (
        a.targets.map(key).sort().join("|") ===
        b.targets.map(key).sort().join("|")
      );
    }
    return (
      a.lane === b.lane &&
      ((!a.target && !b.target) ||
        (!!a.target &&
          !!b.target &&
          a.target.player === b.target.player &&
          a.target.lane === b.target.lane &&
          a.target.index === b.target.index))
    );
  }
  if (a.type === "move" && b.type === "move")
    return (
      a.fromLane === b.fromLane && a.index === b.index && a.toLane === b.toLane
    );
  if (a.type === "retreat" && b.type === "retreat")
    return a.lane === b.lane && a.index === b.index;
  return a.type === "end" || a.type === "undo";
}
export function manaLimit(state: State): number {
  return state.phase === "tiebreak" ||
    (state.phase === "finished" && state.players.emi.lanes.length === 1)
    ? 5
    : state.round + 1;
}
/** Remaining mana is retained after a turn; old saves have an unknown inactive amount. */
export function manaStatus(
  state: State,
  player: Player,
): { amount: number; max: number; next: number } {
  const active = player === state.currentPlayer;
  const currentMax = manaLimit(state);
  const stored = state.mana?.[player];
  const max = active
    ? currentMax
    : (stored?.max ??
      (state.phase === "duel" && state.turnsThisRound === 0 && state.round > 1
        ? state.round
        : currentMax));
  const amount = active ? state.energy : (stored?.amount ?? 0);
  const next =
    state.phase !== "duel"
      ? 5
      : !active && state.turnsThisRound === 0
        ? currentMax
        : state.round < 9
          ? state.round + 2
          : 5;
  return { amount, max, next };
}
function rememberMana(state: State, player: Player): void {
  state.mana ??= {
    emi: { amount: 0, max: manaLimit(state) },
    mimi: { amount: 0, max: manaLimit(state) },
  };
  state.mana[player] = { amount: state.energy, max: manaLimit(state) };
}
function startTurn(state: State, player: Player): void {
  state.currentPlayer = player;
  state.history = [];
  state.players[player].lanes.flat().forEach((c) => {
    c.moved = false;
    c.spellUsed = false;
  });
  state.energy = manaLimit(state);
  rememberMana(state, player);
  if (state.phase === "duel") draw(state, player);
  if (player === "emi") prepareIntent(state);
}
function score(state: State, points: number, events: Event[]): void {
  const light = lightLane(state);
  const sparksBefore = {
    emi: [...sparks(state, "emi")],
    mimi: [...sparks(state, "mimi")],
  };
  for (let lane = 0; lane < state.players.emi.lanes.length; lane++) {
    const sums = PLAYERS.map((p) => lanePower(state, p, lane));
    if (sums[0] !== sums[1]) {
      const p = sums[0]! > sums[1]! ? "emi" : "mimi";
      state.scores[p] += points;
      events.push({ type: "score", player: p, lane, message: String(points) });
    }
  }
  for (const p of PLAYERS)
    for (const [lane, creatures] of state.players[p].lanes.entries())
      for (const c of creatures) {
        if (ability(c.card) === "grow")
          changePower(events, p, lane, c, 1, "grow");
        if (c.card === "latarenka" && !c.scored)
          createSpark(events, state, p, lane, c.instanceId!);
        if (c.card === "rosiczka" && lane === light)
          createSpark(events, state, p, lane, c.instanceId!);
        if (c.card === "kret" && light !== null && lane !== light)
          changePower(events, p, lane, c, 1, "grow");
        if (c.card === "senek" && !c.scored) {
          const count = sparksBefore[p].filter(Boolean).length;
          if (count > 0) changePower(events, p, lane, c, count, "spark");
        }
        c.scored = true;
      }
}
function finish(state: State): void {
  state.phase = "finished";
  state.winner =
    state.scores.emi === state.scores.mimi
      ? "shared"
      : state.scores.emi > state.scores.mimi
        ? "emi"
        : "mimi";
}
function tiebreak(state: State): void {
  state.phase = "tiebreak";
  state.turnsThisRound = 0;
  state.initiative = "emi";
  state.sparks = { emi: [false], mimi: [false] };
  state.intent = null;
  state.intentPending = false;
  state.mana = { emi: { amount: 0, max: 5 }, mimi: { amount: 0, max: 5 } };
  for (const p of PLAYERS)
    state.players[p] = {
      deck: [],
      hand: ["bee", "rabbit", "apple", "snowflake", "bear"],
      discard: [],
      lanes: [[]],
    };
  startTurn(state, "emi");
}
export function reduceDuel(
  state: State,
  action: Action,
): { state: State; events: Event[] } {
  const legal = legalActions(state, action.player).find((a) => same(a, action));
  if (!legal) return { state, events: [] };
  action = legal;
  const next = clone(state);
  const events: Event[] = [];
  const p = action.player;
  const side = next.players[p];
  if (p === "mimi" && next.intentPending) {
    const announced = next.intent;
    if (announced && !intentIsLegal(state))
      events.push({ type: "intent-blocked", message: "Plan udaremniony" });
    next.intentPending = false;
    next.intent = null;
  }
  if (action.type === "undo") {
    const snapshot = next.history.pop()!;
    next.players = snapshot.players;
    next.energy = snapshot.energy;
    if (snapshot.sparks) next.sparks = snapshot.sparks;
    if (snapshot.rng !== undefined) next.rng = snapshot.rng;
    if (snapshot.nextCreatureId !== undefined)
      next.nextCreatureId = snapshot.nextCreatureId;
    rememberMana(next, p);
    events.push({ type: "undo", player: p });
  } else if (action.type === "end") {
    ensureCreatureIds(next);
    events.push({ type: "end", player: p });
    rememberMana(next, p);
    next.history = [];
    next.turnsThisRound++;
    if (next.turnsThisRound === 1) {
      startTurn(next, other(next.initiative));
      if (p === "emi" && next.intent) next.intentPending = true;
    } else if (next.phase === "tiebreak") {
      score(next, 1, events);
      finish(next);
    } else {
      if ([3, 6, 9].includes(next.round))
        score(next, next.round === 9 ? 2 : 1, events);
      if (next.round === 9) {
        if (next.scores.emi === next.scores.mimi) {
          tiebreak(next);
          events.push({ type: "tiebreak" });
        } else finish(next);
      } else {
        next.round++;
        next.turnsThisRound = 0;
        next.initiative = "emi";
        startTurn(next, next.initiative);
        events.push({ type: "round", message: String(next.round) });
      }
    }
    if (next.phase === "finished")
      events.push({ type: "finish", message: next.winner ?? "" });
  } else {
    next.history.push({
      players: clone(next.players),
      energy: next.energy,
      sparks: clone(
        next.sparks ?? {
          emi: [false, false, false],
          mimi: [false, false, false],
        },
      ),
      rng: next.rng,
      nextCreatureId: next.nextCreatureId ?? 1,
    });
    ensureCreatureIds(next);
    if (action.type === "retreat") {
      const [c0] = side.lanes[action.lane]!.splice(action.index, 1);
      const c = c0!;
      side.discard.push(c.card);
      events.push({
        type: "retreat",
        player: p,
        card: c.card,
        lane: action.lane,
        creatureId: c.instanceId!,
      });
    } else if (action.type === "move") {
      const [c0] = side.lanes[action.fromLane]!.splice(action.index, 1);
      const c = c0!;
      c.moved = true;
      const destination = side.lanes[action.toLane]!;
      const existingFriends = [...destination];
      const toIndex = destination.length;
      destination.push(c);
      events.push({
        type: "move",
        player: p,
        card: c.card,
        lane: action.toLane,
        creatureId: c.instanceId!,
        fromLane: action.fromLane,
        fromIndex: action.index,
        toLane: action.toLane,
        toIndex,
      });
      if (c.card === "wydra")
        createSpark(events, next, p, action.fromLane, c.instanceId!);
      if (
        c.card === "labedz" &&
        sparks(next, p)[action.fromLane] &&
        !sparks(next, p)[action.toLane]
      ) {
        sparks(next, p)[action.fromLane] = false;
        events.push({
          type: "spark-consume",
          player: p,
          lane: action.fromLane,
          creatureId: c.instanceId!,
        });
        createSpark(events, next, p, action.toLane, c.instanceId!);
      }
      for (const friend of existingFriends)
        if (friend.card === "bobr" && !friend.jumpedInto) {
          friend.jumpedInto = true;
          changePower(events, p, action.toLane, friend, 1, "boost");
        }
    } else {
      const card = side.hand.splice(action.cardIndex, 1)[0]!;
      next.energy -= CARDS[card].cost;
      rememberMana(next, p);
      if (CARDS[card].power !== undefined) {
        const here = side.lanes[action.lane]!;
        const existingAllies = [...here];
        const friend =
          action.target && action.target.index >= 0
            ? here[action.target.index]
            : undefined;
        const c: Creature = {
          card: card as CreatureId,
          power: CARDS[card].power!,
          shield: false,
          moved: false,
          instanceId: next.nextCreatureId!++,
        };
        events.push({
          type: "play",
          player: p,
          card,
          lane: action.lane,
          creatureId: c.instanceId!,
        });
        const cardAbility = ability(card);
        if (cardAbility === "shield" || cardAbility === "royal")
          gainShield(events, p, action.lane, c, cardAbility);
        if (
          cardAbility === "boost" ||
          cardAbility === "boost2" ||
          cardAbility === "royal"
        ) {
          const delta = cardAbility === "boost2" ? 2 : 1;
          for (const ally of existingAllies)
            changePower(events, p, action.lane, ally, delta, "boost");
        }
        if (cardAbility === "weaken") {
          const enemies = next.players[other(p)].lanes[action.lane]!;
          const survivors: Creature[] = [];
          for (const enemy of enemies) {
            if (enemy.shield) {
              enemy.shield = false;
              events.push({
                type: "shield-break",
                player: other(p),
                lane: action.lane,
                creatureId: enemy.instanceId!,
                cause: "weaken",
              });
              if (enemy.card === "kasztanek")
                changePower(events, other(p), action.lane, enemy, 1, "boost");
              survivors.push(enemy);
            } else {
              changePower(events, other(p), action.lane, enemy, -1, "weaken");
              if (enemy.power <= 0) {
                next.players[other(p)].discard.push(enemy.card);
                events.push({
                  type: "removed",
                  player: other(p),
                  card: enemy.card,
                  lane: action.lane,
                  creatureId: enemy.instanceId!,
                  cause: "weaken",
                });
              } else {
                survivors.push(enemy);
              }
            }
          }
          next.players[other(p)].lanes[action.lane] = survivors;
        }
        const wasLosing =
          lanePower(next, p, action.lane) <
          lanePower(next, other(p), action.lane);
        const light = lightLane(next);
        if (card === "rudek" && wasLosing)
          changePower(events, p, action.lane, c, 1, "boost");
        if (card === "swistak" && !existingAllies.length)
          changePower(events, p, action.lane, c, 1, "boost");
        if (card === "promyk" && light === action.lane && friend)
          changePower(events, p, action.lane, friend, 1, "boost");
        if (card === "borsuk" && friend)
          gainShield(events, p, action.lane, friend, "borsuk");
        if (card === "rys" && light === action.lane)
          for (const x of existingAllies)
            changePower(events, p, action.lane, x, 1, "boost");
        if (card === "swietlik")
          createSpark(events, next, p, action.lane, c.instanceId!);
        if (card === "jutrzenka" && light !== null)
          createSpark(events, next, p, light, c.instanceId!);
        if (card === "wazka" && action.target && sparks(next, p)[action.lane])
          createSpark(events, next, p, action.target.lane, c.instanceId!);
        const hasSpark = sparks(next, p)[action.lane];
        if (
          hasSpark &&
          (card === "cma" ||
            card === "salamandra" ||
            card === "pancernik" ||
            (card === "nenufar" && existingAllies.length > 0) ||
            card === "strazniczka" ||
            (card === "gruszka" && friend) ||
            (card === "kalamarz" &&
              side.deck.length > 0 &&
              side.hand.length < 7))
        ) {
          sparks(next, p)[action.lane] = false;
          events.push({
            type: "spark-consume",
            player: p,
            lane: action.lane,
            creatureId: c.instanceId!,
          });
          if (card === "cma" || card === "pancernik")
            changePower(events, p, action.lane, c, 1, "spark");
          if (card === "pancernik")
            gainShield(events, p, action.lane, c, "spark");
          if (card === "gruszka" && friend)
            changePower(events, p, action.lane, friend, 2, "spark");
          if (card === "kalamarz") draw(next, p);
          if (card === "nenufar")
            for (const x of existingAllies)
              changePower(events, p, action.lane, x, 1, "spark");
          if (card === "salamandra") {
            for (const x of existingAllies)
              gainShield(events, p, action.lane, x, "spark");
            gainShield(events, p, action.lane, c, "spark");
          }
          if (card === "strazniczka") {
            for (const x of existingAllies) {
              changePower(events, p, action.lane, x, 1, "spark");
              gainShield(events, p, action.lane, x, "spark");
            }
            changePower(events, p, action.lane, c, 1, "spark");
            gainShield(events, p, action.lane, c, "spark");
          }
        }
        here.push(c);
      } else {
        events.push({ type: "play", player: p, card, lane: action.lane });
        side.discard.push(card);
        if (card === "cake")
          for (const t of action.targets!) {
            const target = next.players[t.player].lanes[t.lane]![t.index]!;
            changePower(events, t.player, t.lane, target, 1, "cake");
          }
        else {
          const t = action.target!;
          const c = next.players[t.player].lanes[t.lane]![t.index]!;
          if (card === "piorko")
            gainShield(events, t.player, t.lane, c, "piorko");
          if (card === "apple")
            changePower(events, t.player, t.lane, c, 2, "apple");
          if (card === "mirror")
            changePower(
              events,
              t.player,
              t.lane,
              c,
              CARDS[c.card].power!,
              "mirror",
            );
          if (card === "snowflake") {
            if (c.shield) {
              c.shield = false;
              events.push({
                type: "shield-break",
                player: t.player,
                lane: t.lane,
                creatureId: c.instanceId!,
                cause: "snowflake",
              });
              if (c.card === "kasztanek")
                changePower(events, t.player, t.lane, c, 1, "boost");
            } else {
              changePower(events, t.player, t.lane, c, -2, "snowflake");
              if (c.power <= 0) {
                next.players[t.player].lanes[t.lane]!.splice(t.index, 1);
                next.players[t.player].discard.push(c.card);
                events.push({
                  type: "removed",
                  player: t.player,
                  card: c.card,
                  lane: t.lane,
                  creatureId: c.instanceId!,
                  cause: "snowflake",
                });
              }
            }
          }
        }
        side.lanes.forEach((lane, l) =>
          lane.forEach((c) => {
            if (c.card === "kruk" && !c.spellUsed) {
              c.spellUsed = true;
              createSpark(events, next, p, l, c.instanceId!);
            }
          }),
        );
        side.lanes.forEach((lane, l) =>
          lane.forEach((c) => {
            if (ability(c.card) === "magic")
              changePower(events, p, l, c, 1, "magic");
          }),
        );
      }
    }
  }
  return { state: next, events };
}
const SPARK_CONSUMERS: readonly CardId[] = [
  "cma",
  "salamandra",
  "pancernik",
  "nenufar",
  "strazniczka",
  "gruszka",
  "kalamarz",
];

function isNightId(
  opponent: OpponentId | undefined,
): opponent is (typeof NIGHT_IDS)[number] {
  return (
    opponent !== undefined &&
    (NIGHT_IDS as readonly string[]).includes(opponent)
  );
}

function moveLeadDelta(
  state: State,
  action: Extract<Action, { type: "move" }>,
): number {
  const side = state.players[action.player];
  const enemy = other(action.player);
  const creature = side.lanes[action.fromLane]![action.index]!;
  const light = lightLane(state);
  const power =
    creature.power +
    (light === action.fromLane ? 1 : 0) +
    (creature.card === "jezyk" &&
    state.sparks?.[action.player]?.[action.fromLane]
      ? 1
      : 0) +
    (creature.card === "spioszek" && light !== null && light !== action.fromLane
      ? 1
      : 0);
  const destinationPower =
    creature.power +
    (light === action.toLane ? 1 : 0) +
    (creature.card === "jezyk" && state.sparks?.[action.player]?.[action.toLane]
      ? 1
      : 0) +
    (creature.card === "spioszek" && light !== null && light !== action.toLane
      ? 1
      : 0);
  const value = (x: number, y: number) => (x > y ? 1 : 0);
  const toSum = lanePower(state, action.player, action.toLane);
  const fromSum = lanePower(state, action.player, action.fromLane);
  const enemyTo = lanePower(state, enemy, action.toLane);
  const enemyFrom = lanePower(state, enemy, action.fromLane);
  return (
    value(toSum + destinationPower, enemyTo) +
    value(fromSum - power, enemyFrom) -
    (value(toSum, enemyTo) + value(fromSum, enemyFrom))
  );
}

function rankNightMove(
  state: State,
  action: Extract<Action, { type: "move" }>,
): number {
  const delta = moveLeadDelta(state, action);
  if (delta < 0) return -100;
  let score = delta * 10;
  if (action.player !== "mimi" || !isNightId(state.opponent)) return score;
  const side = state.players.mimi;
  const fromLane = side.lanes[action.fromLane]!;
  const toLane = side.lanes[action.toLane]!;
  const creature = fromLane[action.index]!;
  const sideSparks = state.sparks?.mimi;
  const light = lightLane(state);

  if (state.opponent === "wydra") {
    if (creature.card === "wydra" && !sideSparks?.[action.fromLane]) {
      const hasFollowup =
        side.hand.some((c) => SPARK_CONSUMERS.includes(c) || c === "pliszka") ||
        side.lanes.flat().some((c) => c.card === "pliszka");
      score += hasFollowup ? 8 : 5;
    }
    if (toLane.some((c) => c.card === "bobr" && !c.jumpedInto)) score += 7;
    if (creature.card === "pliszka" && sideSparks?.[action.toLane]) score += 4;
  } else if (state.opponent === "labedz") {
    if (
      creature.card === "labedz" &&
      sideSparks?.[action.fromLane] &&
      !sideSparks?.[action.toLane]
    ) {
      score += toLane.length > 0 ? 9 : 4;
      if (side.hand.includes("nenufar") && toLane.length === 1) score += 5;
    }
  } else if (state.opponent === "lunetka") {
    if (creature.card === "lunetka" && light === action.toLane) score += 7;
  } else if (state.opponent === "rys") {
    if (
      creature.card === "kozica" &&
      light !== null &&
      action.toLane !== light
    ) {
      if (fromLane.length === 1 && side.hand.includes("swistak")) score += 8;
      else if (
        lanePower(state, "mimi", action.toLane) <=
        lanePower(state, "emi", action.toLane)
      )
        score += 5;
    }
    if (
      ["cloud", "swallow", "piko"].includes(creature.card) &&
      light === action.toLane
    )
      score += 5;
  } else if (state.opponent === "strazniczka" && state.round >= 4) {
    if (
      creature.card === "labedz" &&
      sideSparks?.[action.fromLane] &&
      !sideSparks?.[action.toLane] &&
      toLane.length > 0
    )
      score += 7;
    if (creature.card === "lunetka" && light === action.toLane) score += 6;
  }
  return score;
}

function chooseBestMove(
  state: State,
  actions: Action[],
  seed: number,
): Action | undefined {
  const moves = actions.filter(
    (a): a is Extract<Action, { type: "move" }> => a.type === "move",
  );
  if (!moves.length) return undefined;
  if (state.currentPlayer !== "mimi" || !isNightId(state.opponent)) {
    return moves.find((m) => moveLeadDelta(state, m) > 0);
  }
  let bestScore = 0;
  let bestMoves: Extract<Action, { type: "move" }>[] = [];
  for (const move of moves) {
    const score = rankNightMove(state, move);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore && score > 0) {
      bestMoves.push(move);
    }
  }
  if (!bestMoves.length) return undefined;
  return bestMoves[(seed >>> 0) % bestMoves.length];
}

function rankNightPlay(
  state: State,
  action: Extract<Action, { type: "play" }>,
  card: CardId,
  lane: number,
  mine: number,
  theirs: number,
): number {
  if (action.player !== "mimi" || !isNightId(state.opponent)) return 0;
  const side = state.players.mimi;
  const enemy = state.players.emi;
  const alliesHere = side.lanes[lane]!;
  const enemiesHere = enemy.lanes[lane]!;
  const sideSparks = state.sparks?.mimi;
  const hasSpark = Boolean(sideSparks?.[lane]);
  const light = lightLane(state);
  const isSpell = CARDS[card].power === undefined;
  const targetCreature =
    action.target && action.target.index >= 0
      ? state.players[action.target.player].lanes[action.target.lane]?.[
          action.target.index
        ]
      : undefined;
  const affordableInHand = (cards: readonly CardId[]) =>
    side.hand.some(
      (c, i) =>
        i !== action.cardIndex &&
        cards.includes(c) &&
        CARDS[c].cost <= state.energy,
    );
  const affordableAfter = (cards: readonly CardId[]) =>
    side.hand.some(
      (c, i) =>
        i !== action.cardIndex &&
        cards.includes(c) &&
        CARDS[c].cost <= state.energy - CARDS[card].cost,
    );

  let bonus = 0;
  switch (state.opponent) {
    case "rudek": {
      if (side.lanes.length === 3) {
        const occupied = side.lanes
          .map((l, idx) => ({ idx, count: l.length }))
          .filter((l) => l.count > 0);
        if (occupied.length >= 2) {
          bonus += alliesHere.length > 0 ? 5 : -3;
        } else if (lane < 2) {
          bonus += 2;
        }
      }
      if (card === "rudek" && mine < theirs) bonus += 7;
      if (card === "swietlik" && !hasSpark && affordableAfter(["cma"]))
        bonus += 5;
      if (card === "cma" && hasSpark) bonus += 4;
      if (
        (isSpell || ["fox", "mimi", "honeycake"].includes(card)) &&
        mine <= theirs
      )
        bonus += 3;
      break;
    }
    case "salamandra": {
      const hasConsumerAfter = affordableAfter(["salamandra", "cma"]);
      const hasSwietlikNow = affordableInHand(["swietlik"]);
      if (card === "swietlik" && !hasSpark) {
        if (hasConsumerAfter) bonus += 12;
        else if (side.hand.some((c) => c === "salamandra" || c === "cma"))
          bonus += 6;
        if (alliesHere.some((c) => c.card === "jezyk")) bonus += 5;
      }
      if (card === "latarenka" && !hasSpark) {
        bonus += state.round <= 6 ? 7 : 4;
      }
      if (card === "salamandra") {
        if (hasSpark) bonus += 8 + alliesHere.length * 5;
        else if (hasSwietlikNow && alliesHere.length < 2) bonus -= 10;
      }
      if (card === "cma") {
        if (hasSpark) {
          bonus += 6;
          if (affordableInHand(["salamandra"]) && alliesHere.length > 0)
            bonus -= 4;
        } else if (hasSwietlikNow && alliesHere.length < 2) {
          bonus -= 8;
        }
      }
      if (card === "jezyk" && hasSpark) bonus += 7;
      if (ability(card) === "grow" && state.round <= 6) bonus += 3;
      break;
    }
    case "lunetka": {
      const isShadowCard = card === "spioszek" || card === "kret";
      if (isShadowCard && light !== null) {
        bonus += lane !== light ? 9 : -6;
      } else if (card === "promyk") {
        bonus += light === lane && targetCreature ? 10 : -4;
      } else if (card === "lunetka") {
        bonus += light === lane ? 6 : 1;
      } else if (light !== null && lane === light && !isSpell) {
        bonus += 5;
      }
      if (card === "luna" && light === lane) bonus += 5;
      if (card === "mirror" && targetCreature) {
        const base = CARDS[targetCreature.card].power ?? 0;
        if (base >= 3) bonus += 4;
      }
      break;
    }
    case "wydra": {
      if (card === "wydra") {
        if (!hasSpark) bonus += 6;
        if (lane === 1 && side.lanes.length === 3) bonus += 3;
      }
      if (card === "bobr" && alliesHere.length < 2) {
        bonus += 6;
        const hasAdjacentMover = [lane - 1, lane + 1].some((adj) =>
          side.lanes[adj]?.some((c) => ability(c.card) === "move"),
        );
        if (hasAdjacentMover) bonus += 3;
      }
      if (card === "pliszka") {
        const adjSpark = [lane - 1, lane + 1].some((adj) => sideSparks?.[adj]);
        if (adjSpark) bonus += 5;
      }
      if (card === "gruszka") {
        if (hasSpark && targetCreature) bonus += 8;
        else bonus -= 4;
      }
      if (ability(card) === "move" && card !== "wydra" && card !== "pliszka") {
        const adjBobr = [lane - 1, lane + 1].some((adj) =>
          side.lanes[adj]?.some((c) => c.card === "bobr" && !c.jumpedInto),
        );
        if (adjBobr) bonus += 5;
      }
      if (
        !isSpell &&
        alliesHere.length === 2 &&
        alliesHere.some((c) => c.card === "bobr" && !c.jumpedInto)
      ) {
        bonus -= 4;
      }
      break;
    }
    case "rosiczka": {
      if (card === "rosiczka") {
        bonus += light === lane ? 10 : -5;
      } else if (card === "kret" && light !== null) {
        bonus += lane !== light ? 9 + (lane === 1 ? 3 : 0) : -6;
      } else if (card === "gruszka") {
        if (hasSpark && targetCreature) bonus += 9 + targetCreature.power;
        else if (affordableInHand(["swietlik"]) && alliesHere.length < 2)
          bonus -= 8;
      } else if (
        card === "swietlik" &&
        !hasSpark &&
        alliesHere.length > 0 &&
        alliesHere.length < 2 &&
        affordableAfter(["gruszka"])
      ) {
        bonus += 10;
      } else if (light !== null && lane === light && !isSpell) {
        bonus += 5;
      }
      if (
        ["bubu", "nori", "honeycake", "apple", "cake"].includes(card) &&
        (alliesHere.length > 0 || light === lane)
      ) {
        bonus += 4;
      }
      break;
    }
    case "borsuk": {
      if (card === "borsuk" && targetCreature) {
        bonus += targetCreature.shield
          ? -6
          : 6 +
            targetCreature.power * 2 +
            (targetCreature.card === "kasztanek" ? 5 : 0);
      }
      if (card === "piorko" && targetCreature) {
        bonus +=
          7 +
          targetCreature.power * 2 +
          (targetCreature.card === "kasztanek" ? 5 : 0);
      }
      if (card === "pancernik") {
        if (hasSpark) bonus += 10;
        else if (affordableInHand(["swietlik"]) && alliesHere.length < 2)
          bonus -= 8;
      }
      if (card === "swietlik" && !hasSpark && affordableAfter(["pancernik"])) {
        bonus += 10;
      }
      if (
        card === "kasztanek" &&
        side.hand.some((c) => c === "borsuk" || c === "piorko")
      ) {
        bonus += 6;
      }
      if (ability(card) === "shield" && mine <= theirs) bonus += 4;
      break;
    }
    case "kruk": {
      const boardCreatures = side.lanes.flat();
      const readyKruks = boardCreatures.filter(
        (c) => c.card === "kruk" && !c.spellUsed,
      ).length;
      const magicCount = boardCreatures.filter(
        (c) => ability(c.card) === "magic",
      ).length;
      const hasSpellInHand = side.hand.some(
        (c, i) => i !== action.cardIndex && CARDS[c].power === undefined,
      );
      if (card === "kruk") {
        bonus += 9 + (hasSpellInHand ? 5 : 0);
      } else if (card === "aura" || card === "starlight") {
        bonus += 7 + (hasSpellInHand ? 4 : 0);
      } else if (isSpell) {
        bonus += readyKruks * 6 + magicCount * 4;
        if (
          readyKruks === 0 &&
          magicCount === 0 &&
          affordableInHand(["kruk", "aura", "starlight"])
        ) {
          bonus -= 10;
        }
      } else if (card === "kalamarz") {
        if (hasSpark && side.deck.length > 0 && side.hand.length < 7)
          bonus += 11;
        else if (
          !hasSpark &&
          readyKruks > 0 &&
          side.hand.some(
            (c) =>
              CARDS[c].power === undefined &&
              CARDS[c].cost <= state.energy - CARDS[card].cost,
          )
        )
          bonus -= 6;
      }
      break;
    }
    case "labedz": {
      if (card === "swietlik" && !hasSpark) {
        if (
          side.hand.some((c) => c === "wazka" || c === "nenufar") ||
          side.lanes.flat().some((c) => c.card === "labedz")
        ) {
          bonus += 9 + (alliesHere.length > 0 ? 4 : 0);
        }
      }
      if (card === "wazka") {
        if (hasSpark && action.target && action.target.index === -1) {
          const destAllies = side.lanes[action.target.lane]?.length ?? 0;
          bonus += 10 + (destAllies > 0 ? 4 : 0);
        } else if (affordableInHand(["swietlik"]) && alliesHere.length < 2) {
          bonus -= 6;
        }
      }
      if (card === "nenufar") {
        if (hasSpark && alliesHere.length > 0)
          bonus += 6 + alliesHere.length * 6;
        else bonus -= 5;
      }
      if (card === "labedz" && hasSpark) bonus += 6;
      if (card === "mirror" && targetCreature) {
        const base = CARDS[targetCreature.card].power ?? 0;
        if (base >= 3) bonus += 4 + base * 2;
      }
      break;
    }
    case "rys": {
      if (card === "swistak") {
        bonus += alliesHere.length === 0 ? 10 : -4;
      }
      if (card === "rys") {
        bonus += light === lane ? 6 + alliesHere.length * 6 : -3;
      }
      if (card === "kozica" && light !== null) {
        const adjShadow = [lane - 1, lane + 1].some(
          (adj) => side.lanes[adj] !== undefined && adj !== light,
        );
        if (lane === light || adjShadow) bonus += 5;
      }
      if (card === "yuki" && enemiesHere.length > 0) {
        bonus += 4 + enemiesHere.length * 3;
      }
      if (
        ["cloud", "swallow", "piko"].includes(card) &&
        (lane === light || mine <= theirs)
      ) {
        bonus += 3;
      }
      break;
    }
    case "strazniczka": {
      const phase = state.round <= 3 ? 1 : state.round <= 6 ? 2 : 3;
      const sparkCount = sideSparks?.filter(Boolean).length ?? 0;
      if (phase === 1) {
        if (card === "jutrzenka" && light !== null && !sideSparks?.[light])
          bonus += 10;
        if (card === "rosiczka" && light === lane) bonus += 9;
        if (card === "latarenka" && !hasSpark) bonus += 8;
        if (card === "senek") bonus += 7 + sparkCount * 4;
        if (card === "strazniczka" && !hasSpark) bonus -= 5;
      } else if (phase === 2) {
        if (
          (card === "borsuk" || card === "piorko") &&
          targetCreature &&
          !targetCreature.shield
        ) {
          bonus += 6 + targetCreature.power * 2;
        }
        if (card === "salamandra" && hasSpark)
          bonus += 8 + alliesHere.length * 4;
        if (card === "strazniczka" && hasSpark)
          bonus += 9 + alliesHere.length * 5;
        if (light === lane && !isSpell) bonus += 6;
        if (card === "labedz" && hasSpark) bonus += 6;
      } else {
        if (card === "strazniczka" && hasSpark)
          bonus += 12 + alliesHere.length * 6;
        if (card === "luna") bonus += 8 + alliesHere.length * 4;
        if (card === "cake") bonus += 7;
        if (card === "snowflake" && targetCreature && !targetCreature.shield)
          bonus += 7;
        if (mine <= theirs) bonus += 5;
      }
      break;
    }
  }
  return bonus;
}

export function chooseAiAction(state: State, seed: number): Action | null {
  const actions = legalActions(state, state.currentPlayer);
  if (!actions.length) return null;
  if (
    state.currentPlayer === "mimi" &&
    state.intentPending &&
    state.intent &&
    intentIsLegal(state)
  ) {
    const promised = actions.find((a) => same(a, state.intent!));
    if (promised) return promised;
  }
  const plays = actions.filter((a) => a.type === "play");
  const usefulMove = chooseBestMove(state, actions, seed);
  if (
    state.difficulty === "easy" &&
    plays.length &&
    (!state.opponent || !isNightId(state.opponent))
  )
    return plays[(seed >>> 0) % plays.length]!;
  // Piko favours a productive jump before playing, but never moves merely
  // for its own sake. Each creature can still move only once per turn.
  if (
    state.currentPlayer === "mimi" &&
    ((state.opponent === "piko" && state.difficulty !== "medium") ||
      isNightId(state.opponent)) &&
    usefulMove
  )
    return usefulMove;
  if (!plays.length)
    return usefulMove ?? actions.find((a) => a.type === "end") ?? null;
  const rank = (a: Action): number => {
    if (a.type !== "play") return -999;
    const card = state.players[a.player].hand[a.cardIndex]!;
    const lane = a.lane;
    const mine = lanePower(state, a.player, lane);
    const theirs = lanePower(state, other(a.player), lane);
    const gain =
      card === "piorko"
        ? 1
        : card === "cake"
          ? 4
          : card === "snowflake"
            ? 2
            : card === "apple"
              ? 2
              : card === "mirror"
                ? CARDS[
                    state.players[a.player].lanes[a.target!.lane]![
                      a.target!.index
                    ]!.card
                  ].power!
                : CARDS[card].power!;
    return (
      gain * 4 -
      CARDS[card].cost +
      (card === "swietlik" &&
      !state.sparks?.[a.player]?.[lane] &&
      state.players[a.player].hand.some((c) =>
        ["cma", "salamandra", "pancernik", "nenufar", "strazniczka"].includes(
          c,
        ),
      )
        ? 5
        : 0) +
      (SPARK_CONSUMERS.includes(card) && state.sparks?.[a.player]?.[lane]
        ? 5
        : 0) +
      (["promyk", "rys", "jutrzenka"].includes(card) &&
      lightLane(state) === lane
        ? 3
        : 0) +
      (["boost", "boost2", "royal"].includes(ability(card))
        ? state.players[a.player].lanes[lane]!.length *
          (ability(card) === "boost2" ? 6 : 3)
        : 0) +
      (ability(card) === "weaken"
        ? state.players[other(a.player)].lanes[lane]!.length * 3
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "yuki" &&
      ability(card) === "weaken"
        ? state.players[other(a.player)].lanes[lane]!.length * 3
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "nori" &&
      ["boost", "boost2", "royal"].includes(ability(card))
        ? state.players[a.player].lanes[lane]!.length * 3
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "aura" &&
      CARDS[card].power === undefined
        ? 3
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "luna" &&
      [
        "boost",
        "boost2",
        "royal",
        "weaken",
        "magic",
        "grow",
        "shield",
      ].includes(ability(card))
        ? 2
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "iskierka" &&
      ability(card) === "grow"
        ? 3
        : 0) +
      (a.player === "mimi" &&
      state.opponent === "aura" &&
      ability(card) === "magic"
        ? 3
        : 0) +
      rankNightPlay(state, a, card, lane, mine, theirs) +
      (mine <= theirs ? 3 : 0) +
      (card === "snowflake" &&
      a.target &&
      state.players[a.target.player].lanes[a.target.lane]![a.target.index]!
        .shield
        ? -5
        : 0)
    );
  };
  // Bubu builds a hive by placing creatures beside allies. Filter only
  // creature destinations; spells keep their normal target evaluation.
  let candidates = plays;
  if (state.currentPlayer === "mimi" && state.opponent === "bubu") {
    const lanes = state.players.mimi.lanes;
    const open = lanes
      .map((lane, index) => ({
        index,
        count: lane.length,
        power: lane.reduce((total, creature) => total + creature.power, 0),
      }))
      .filter(({ count }) => count < 3);
    open.sort(
      (a, b) => b.count - a.count || b.power - a.power || a.index - b.index,
    );
    const hive = open[0];
    if (hive && hive.count > 0) {
      candidates = plays.filter((action) => {
        if (action.type !== "play") return true;
        const card = state.players.mimi.hand[action.cardIndex]!;
        return CARDS[card].power === undefined || action.lane === hive.index;
      });
    }
  }
  if (state.difficulty === "easy") {
    const ranked = [...candidates].sort((a, b) => rank(b) - rank(a));
    return ranked[
      (seed >>> 0) % Math.max(1, Math.ceil((ranked.length * 2) / 3))
    ]!;
  }
  if (state.difficulty === "medium") {
    const ranked = [...candidates].sort((a, b) => rank(b) - rank(a));
    return ranked[(seed >>> 0) % Math.ceil(ranked.length / 2)]!;
  }
  const best = Math.max(...candidates.map(rank));
  const tied = candidates.filter((a) => rank(a) === best);
  return tied[(seed >>> 0) % tied.length]!;
}
function validSide(value: unknown, laneCount: number): value is Side {
  if (!value || typeof value !== "object") return false;
  const side = value as Side;
  const validCards = (x: unknown): x is CardId[] =>
    Array.isArray(x) &&
    x.every((c) => typeof c === "string" && Object.hasOwn(CARDS, c));
  if (
    !validCards(side.deck) ||
    !validCards(side.hand) ||
    side.hand.length > 7 ||
    !validCards(side.discard) ||
    !Array.isArray(side.lanes) ||
    side.lanes.length !== laneCount
  )
    return false;
  return side.lanes.every(
    (lane) =>
      Array.isArray(lane) &&
      lane.length <= 3 &&
      lane.every(
        (c) =>
          c &&
          typeof c === "object" &&
          typeof c.card === "string" &&
          Object.hasOwn(CARDS, c.card) &&
          CARDS[c.card as CardId].power !== undefined &&
          Number.isSafeInteger(c.power) &&
          c.power > 0 &&
          typeof c.shield === "boolean" &&
          typeof c.moved === "boolean" &&
          (c.instanceId === undefined ||
            (Number.isSafeInteger(c.instanceId) && c.instanceId >= 1)),
      ),
  );
}
function validPlayers(
  value: unknown,
  laneCount: number,
): value is Record<Player, Side> {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<Player, Side>;
  return validSide(p.emi, laneCount) && validSide(p.mimi, laneCount);
}
export function parseDuel(value: unknown): State | null {
  if (!value || typeof value !== "object") return null;
  const s = value as State;
  if (
    s.version !== 1 ||
    !["duel", "tiebreak", "finished"].includes(s.phase) ||
    !PLAYERS.includes(s.currentPlayer) ||
    !PLAYERS.includes(s.initiative) ||
    !Number.isInteger(s.round) ||
    s.round < 1 ||
    s.round > 9 ||
    !Number.isInteger(s.energy) ||
    s.energy < 0 ||
    s.energy > 10 ||
    !Number.isInteger(s.rng) ||
    s.rng < 0 ||
    s.rng > 0xffffffff ||
    ![0, 1, 2].includes(s.turnsThisRound) ||
    typeof s.tutorial !== "boolean" ||
    (s.duelId !== undefined && (typeof s.duelId !== "string" || !s.duelId)) ||
    (s.opponent !== undefined && !OPPONENT_IDS.includes(s.opponent)) ||
    (s.difficulty !== undefined &&
      !["easy", "medium", "high"].includes(s.difficulty))
  )
    return null;
  if (
    s.mana !== undefined &&
    (!s.mana ||
      typeof s.mana !== "object" ||
      !PLAYERS.every((p) => {
        const m = s.mana?.[p];
        return (
          m &&
          Number.isInteger(m.amount) &&
          Number.isInteger(m.max) &&
          m.max >= 2 &&
          m.max <= 10 &&
          m.amount >= 0 &&
          m.amount <= m.max
        );
      }))
  )
    return null;
  if (
    !s.scores ||
    !PLAYERS.every(
      (p) => Number.isSafeInteger(s.scores[p]) && s.scores[p] >= 0,
    ) ||
    !(
      s.winner === null ||
      s.winner === "shared" ||
      PLAYERS.includes(s.winner)
    ) ||
    (s.phase === "finished") !== (s.winner !== null)
  )
    return null;
  const laneCount =
    s.phase === "tiebreak"
      ? 1
      : s.phase === "finished"
        ? s.players?.emi?.lanes?.length
        : 3;
  if (
    ![1, 3].includes(laneCount) ||
    !validPlayers(s.players, laneCount) ||
    !Array.isArray(s.history) ||
    s.history.length > 100
  )
    return null;
  const validSparks = (value: unknown) => {
    if (!value || typeof value !== "object") return false;
    const record = value as Record<Player, unknown>;
    return PLAYERS.every(
      (p) =>
        Array.isArray(record[p]) &&
        record[p].length === laneCount &&
        record[p].every((v: unknown) => typeof v === "boolean"),
    );
  };
  if (
    (s.sparks !== undefined && !validSparks(s.sparks)) ||
    (s.nextCreatureId !== undefined &&
      (!Number.isSafeInteger(s.nextCreatureId) || s.nextCreatureId < 1)) ||
    (s.intentPending !== undefined && typeof s.intentPending !== "boolean") ||
    (s.intentCard !== undefined && !Object.hasOwn(CARDS, s.intentCard))
  )
    return null;
  if (s.intent != null) {
    const a = s.intent;
    const validTarget = (t: Target) =>
      !!t &&
      PLAYERS.includes(t.player) &&
      Number.isInteger(t.lane) &&
      t.lane >= 0 &&
      t.lane < laneCount &&
      Number.isInteger(t.index) &&
      t.index >= -1 &&
      t.index < 3;
    if (
      a.player !== "mimi" ||
      !["play", "move"].includes(a.type) ||
      (a.type === "play" &&
        (!Number.isInteger(a.cardIndex) ||
          a.cardIndex < 0 ||
          a.cardIndex > 6 ||
          !Number.isInteger(a.lane) ||
          a.lane < 0 ||
          a.lane >= laneCount ||
          (a.target !== undefined && !validTarget(a.target)) ||
          (a.targets !== undefined &&
            (!Array.isArray(a.targets) || !a.targets.every(validTarget))))) ||
      (a.type === "move" &&
        (![a.fromLane, a.toLane].every(
          (l) => Number.isInteger(l) && l >= 0 && l < laneCount,
        ) ||
          !Number.isInteger(a.index) ||
          a.index < 0 ||
          a.index >= 3))
    )
      return null;
  }
  if (
    s.history.some(
      (h) =>
        h &&
        typeof h === "object" &&
        h.sparks !== undefined &&
        !validSparks(h.sparks),
    )
  )
    return null;
  if (
    !s.history.every(
      (h) =>
        h &&
        typeof h === "object" &&
        Number.isInteger(h.energy) &&
        h.energy >= 0 &&
        h.energy <= 10 &&
        (h.nextCreatureId === undefined ||
          (Number.isSafeInteger(h.nextCreatureId) && h.nextCreatureId >= 1)) &&
        validPlayers(h.players, laneCount),
    )
  )
    return null;
  const out = clone(s);
  ensureCreatureIds(out);
  return out;
}
