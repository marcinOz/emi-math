import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
// D0 balance model only: all random choices come from the supplied seed.
export const cards = {
  bee: { cost: 1, power: 1 },
  chick: { cost: 1, power: 1 },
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
};
export const deck = [
  "bee",
  "chick",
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
function rng(seed) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}
function shuffle(items, random) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const animal = (c) => cards[c].power !== undefined;
function draw(p) {
  if (p.hand.length < 7 && p.deck.length) p.hand.push(p.deck.pop());
}
export function legalActions(state, player) {
  const p = state.players[player],
    enemy = state.players[1 - player],
    actions = [];
  for (let h = 0; h < p.hand.length; h++) {
    const c = p.hand[h];
    if (cards[c].cost > p.energy) continue;
    if (animal(c)) {
      for (let l = 0; l < 3; l++)
        if (p.lanes[l].length < 3) actions.push({ h, l });
    } else if (c === "snowflake") {
      for (let l = 0; l < 3; l++)
        for (let t = 0; t < enemy.lanes[l].length; t++)
          actions.push({ h, l, t });
    } else if (c === "cake") {
      const targets = p.lanes.flatMap((lane, l) =>
        lane.map((_, t) => ({ l, t })),
      );
      for (const a of targets)
        for (const b of targets)
          if (a.l * 3 + a.t <= b.l * 3 + b.t)
            actions.push({ h, ...a, l2: b.l, t2: b.t });
    } else {
      for (let l = 0; l < 3; l++)
        for (let t = 0; t < p.lanes[l].length; t++) actions.push({ h, l, t });
    }
  }
  return actions;
}
function act(state, player, action) {
  const p = state.players[player],
    e = state.players[1 - player],
    c = p.hand.splice(action.h, 1)[0];
  p.energy -= cards[c].cost;
  if (animal(c)) {
    const unit = { card: c, power: cards[c].power, shield: c === "panda" };
    p.lanes[action.l].push(unit);
    if (c === "fox")
      for (const ally of p.lanes[action.l]) if (ally !== unit) ally.power++;
  } else if (c === "snowflake") {
    const target = e.lanes[action.l][action.t];
    if (target.shield) target.shield = false;
    else {
      target.power -= 2;
      if (target.power <= 0) e.lanes[action.l].splice(action.t, 1);
    }
  } else if (c === "apple") p.lanes[action.l][action.t].power += 2;
  else if (c === "mirror") {
    const target = p.lanes[action.l][action.t];
    target.power += cards[target.card].power;
  } else {
    p.lanes[action.l][action.t].power += 2;
    p.lanes[action.l2][action.t2].power += 2;
  }
}
export function resolveAct(state, round) {
  for (let l = 0; l < 3; l++) {
    const sums = state.players.map((p) =>
      p.lanes[l].reduce((n, u) => n + u.power, 0),
    );
    if (sums[0] !== sums[1])
      state.points[sums[0] > sums[1] ? 0 : 1] += round === 9 ? 2 : 1;
  }
  for (const p of state.players)
    for (const lane of p.lanes)
      for (const unit of lane) if (unit.card === "chick") unit.power++;
}
// Greedy heuristic, with seeded tie breaks, deliberately identical for both players.
function pick(state, player, actions, random) {
  let best = -Infinity,
    picks = [];
  for (const a of actions) {
    const c = state.players[player].hand[a.h];
    let value = animal(c)
      ? cards[c].power
      : c === "cake"
        ? 4
        : c === "mirror"
          ? cards[state.players[player].lanes[a.l][a.t].card].power
          : 2;
    if (c === "fox") value += state.players[player].lanes[a.l].length;
    if (c === "snowflake" && state.players[1 - player].lanes[a.l][a.t].shield)
      value = 0;
    value = value / cards[c].cost + random() * 0.02;
    if (value > best) {
      best = value;
      picks = [a];
    }
  }
  return picks[0];
}
export function simulate(seed, options = {}) {
  const random = rng(seed),
    players = [0, 1].map(() => ({
      deck: shuffle(
        options.deck18 ? [...deck, "cake", "mirror"] : deck,
        random,
      ),
      hand: [],
      lanes: [[], [], []],
      energy: 0,
    }));
  const state = { players, points: [0, 0] };
  const stats = {
    turns: 0,
    deadTurns: 0,
    starvedTurns: 0,
    actions: 0,
    unusedEnergy: 0,
    drawBlocked: 0,
    rounds: Array.from({ length: 9 }, () => ({
      turns: 0,
      choices: 0,
      atMostOne: 0,
    })),
  };
  for (const p of players) for (let i = 0; i < 4; i++) draw(p);
  for (let round = 1; round <= 9; round++) {
    for (const player of [0, 1]) {
      const p = players[player];
      p.energy = options.energy === "flat5" ? 5 : round + 1;
      if (p.hand.length === 7 && p.deck.length) stats.drawBlocked++;
      draw(p);
      if (
        (options.draw2From6 && round >= 6) ||
        (options.draw2From5 && round >= 5)
      ) {
        if (p.hand.length === 7 && p.deck.length) stats.drawBlocked++;
        draw(p);
      }
      stats.turns++;
      const choices = new Set(legalActions(state, player).map((a) => a.h)).size;
      const rs = stats.rounds[round - 1];
      rs.turns++;
      rs.choices += choices;
      if (choices <= 1) rs.atMostOne++;
      let played = 0;
      while (true) {
        const actions = legalActions(state, player);
        if (!actions.length) break;
        act(state, player, pick(state, player, actions, random));
        played++;
        stats.actions++;
      }
      if (!played) {
        stats.deadTurns++;
        if (p.hand.some((c) => cards[c].cost > p.energy)) stats.starvedTurns++;
      }
      stats.unusedEnergy += p.energy;
    }
    if (round % 3 === 0) resolveAct(state, round);
  }
  const tied = state.points[0] === state.points[1];
  let winner =
    state.points[0] === state.points[1]
      ? null
      : state.points[0] > state.points[1]
        ? 0
        : 1;
  // Overtime model: identical fixed hand and 5 energy, one initially empty lane, no draw.
  if (tied) {
    const overtime = {
      players: [0, 1].map(() => ({
        hand: ["bee", "rabbit", "apple", "snowflake", "bear"],
        deck: [],
        lanes: [[], [], []],
        energy: 5,
      })),
      points: [0, 0],
    };
    for (const player of [0, 1]) {
      while (true) {
        const actions = legalActions(overtime, player).filter(
          (a) => a.l === 0 && (a.l2 === undefined || a.l2 === 0),
        );
        if (!actions.length) break;
        act(overtime, player, pick(overtime, player, actions, random));
      }
    }
    const sums = overtime.players.map((p) =>
      p.lanes[0].reduce((n, u) => n + u.power, 0),
    );
    if (sums[0] !== sums[1]) winner = sums[0] > sums[1] ? 0 : 1;
  }
  return { winner, tied, stats, points: state.points };
}
export function batch(n = 2000, options = {}) {
  const result = {
    games: n,
    firstWins: 0,
    secondWins: 0,
    regulationTies: 0,
    finalDraws: 0,
    turns: 0,
    deadTurns: 0,
    starvedTurns: 0,
    actions: 0,
    unusedEnergy: 0,
    drawBlocked: 0,
    rounds: Array.from({ length: 9 }, () => ({
      turns: 0,
      choices: 0,
      atMostOne: 0,
    })),
  };
  for (let seed = 1; seed <= n; seed++) {
    const g = simulate(seed, options);
    if (g.winner === 0) result.firstWins++;
    else if (g.winner === 1) result.secondWins++;
    else result.finalDraws++;
    if (g.tied) result.regulationTies++;
    for (const k of Object.keys(g.stats))
      if (k !== "rounds") result[k] += g.stats[k];
    for (let i = 0; i < 9; i++)
      for (const k of Object.keys(g.stats.rounds[i]))
        result.rounds[i][k] += g.stats.rounds[i][k];
  }
  return result;
}
/** Campaign simulation uses the production reducer and observes both sides' public board. */
export async function campaignBatch(n = 30) {
  const {
    createDuel,
    reduceDuel,
    chooseAiAction,
    legalActions,
    STARTER_DECK,
    OPPONENT_IDS,
  } = await import("../../src/dreambound/engine.ts");
  const variants = {
    starter: STARTER_DECK,
    cooperation: STARTER_DECK.map((id, i) =>
      i === 6 ? "mimi" : i === 7 ? "bubu" : id,
    ),
    movement: STARTER_DECK.map((id, i) =>
      i === 4 ? "piko" : i === 5 ? "cloud" : id,
    ),
    sparks: STARTER_DECK.map((id, i) =>
      i === 0 || i === 12 ? "swietlik" : i === 1 || i === 3 ? "cma" : id,
    ),
  };
  const report = [];
  for (const opponent of OPPONENT_IDS)
    for (const difficulty of ["easy", "medium", "high"])
      for (const [deckName, deck] of Object.entries(variants)) {
        const row = {
          opponent,
          difficulty,
          deck: deckName,
          games: n,
          win: 0,
          loss: 0,
          shared: 0,
          actions: 0,
          turns: 0,
          noPlayTurns: 0,
          sparksConsumed: 0,
          minMargin: Infinity,
          maxMargin: -Infinity,
        };
        for (let seed = 1; seed <= n; seed++) {
          let state = createDuel(seed, deck, opponent, difficulty),
            steps = 0,
            actionsThisTurn = 0;
          while (state.phase !== "finished" && steps++ < 500) {
            const choices = legalActions(state, state.currentPlayer);
            const view =
              state.currentPlayer === "emi"
                ? { ...state, difficulty: "high" }
                : state;
            const action = chooseAiAction(view, (seed * 997 + steps) >>> 0);
            if (!action) throw new Error("No action");
            if (action.type === "end") {
              row.turns++;
              if (!actionsThisTurn) row.noPlayTurns++;
              actionsThisTurn = 0;
            } else if (action.type === "play" || action.type === "move")
              actionsThisTurn++;
            row.actions++;
            const beforeSparks =
              state.sparks?.[state.currentPlayer]?.filter(Boolean).length ?? 0;
            const after = reduceDuel(state, action).state;
            const afterSparks =
              after.sparks?.[state.currentPlayer]?.filter(Boolean).length ?? 0;
            if (action.type === "play" && afterSparks < beforeSparks)
              row.sparksConsumed++;
            state = after;
          }
          if (state.phase !== "finished")
            throw new Error(`Non-terminating ${opponent} ${seed}`);
          row[
            state.winner === "emi"
              ? "win"
              : state.winner === "mimi"
                ? "loss"
                : "shared"
          ]++;
          const margin = state.scores.emi - state.scores.mimi;
          row.minMargin = Math.min(row.minMargin, margin);
          row.maxMargin = Math.max(row.maxMargin, margin);
        }
        report.push(row);
      }
  return report;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
)
  if (process.argv.includes("--campaign"))
    console.log(
      JSON.stringify(
        await campaignBatch(Number(process.argv[3]) || 30),
        null,
        2,
      ),
    );
  else
    console.log(
      JSON.stringify(
        {
          ramp: batch(),
          flat5: batch(2000, { energy: "flat5" }),
          draw2From6: batch(2000, { draw2From6: true }),
          deck18Draw2From5: batch(2000, { deck18: true, draw2From5: true }),
        },
        null,
        2,
      ),
    );
