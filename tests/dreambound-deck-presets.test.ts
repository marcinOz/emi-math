import { test } from "node:test";
import { strict as assert } from "node:assert";
import {
  DECK_PRESETS,
  buildPresetDeck,
  type DeckPresetId,
} from "../src/dreambound/deck-presets.ts";
import {
  CARDS,
  STARTER_DECK,
  isValidDeck,
  type CardId,
} from "../src/dreambound/engine.ts";
import { STARTER_PATTERNS } from "../src/dreambound/campaign.ts";

const ALL_PRESETS: readonly DeckPresetId[] = [
  "sparks",
  "shields",
  "magic",
  "fresh",
];
const ALL_CARDS = Object.keys(CARDS) as CardId[];

const MID_CAMPAIGN_OWNED: CardId[] = [
  ...STARTER_PATTERNS,
  "cupcake",
  "kitten",
  "bubu",
  "beehive",
  "piko",
  "swallow",
  "yuki",
  "aura",
  "starlight",
  "rudek",
  "swietlik",
  "cma",
  "salamandra",
  "latarenka",
  "borsuk",
  "kasztanek",
  "kruk",
  "piorko",
];

function assertOwnedOnly(deck: readonly CardId[], owned: readonly CardId[]) {
  const ownedSet = new Set(owned);
  for (const id of deck) {
    assert.ok(ownedSet.has(id), `Card ${id} is not in owned collection`);
  }
}

test("DECK_PRESETS exposes all 4 presets with Polish labels and icons", () => {
  assert.deepEqual(
    DECK_PRESETS.map((p) => p.id),
    ALL_PRESETS,
  );
  for (const preset of DECK_PRESETS) {
    assert.ok(preset.label.length > 0);
    assert.ok(preset.shortHint.length > 0);
    assert.ok(preset.icon.length > 0);
  }
});

test("every preset produces a valid 16-card deck from owned cards across collection sizes", () => {
  const collections: Array<[string, readonly CardId[]]> = [
    ["minimal (12 starter cards)", STARTER_PATTERNS],
    ["mid-campaign", MID_CAMPAIGN_OWNED],
    ["full collection", ALL_CARDS],
  ];

  for (const [label, owned] of collections) {
    for (const preset of ALL_PRESETS) {
      const result = buildPresetDeck(preset, owned, STARTER_DECK);
      assert.equal(
        result.length,
        16,
        `${preset} (${label}) should have 16 cards`,
      );
      assert.equal(
        isValidDeck(result),
        true,
        `${preset} (${label}) must satisfy isValidDeck`,
      );
      assertOwnedOnly(result, owned);

      const repeat = buildPresetDeck(preset, owned, STARTER_DECK);
      assert.deepEqual(repeat, result, `${preset} (${label}) must be deterministic`);
    }
  }
});

test("sparks preset prioritizes spark creators and consumers", () => {
  const deck = buildPresetDeck("sparks", MID_CAMPAIGN_OWNED, STARTER_DECK);
  const sparkSynergy: CardId[] = [
    "swietlik",
    "cma",
    "salamandra",
    "latarenka",
  ];
  for (const id of sparkSynergy) {
    assert.ok(deck.includes(id), `Expected spark deck to include ${id}`);
  }
});

test("shields preset prioritizes shield and protection cards", () => {
  const deck = buildPresetDeck("shields", MID_CAMPAIGN_OWNED, STARTER_DECK);
  const shieldSynergy: CardId[] = [
    "piorko",
    "borsuk",
    "kasztanek",
    "beehive",
  ];
  for (const id of shieldSynergy) {
    assert.ok(deck.includes(id), `Expected shields deck to include ${id}`);
  }
});

test("magic preset maximizes spells and includes spell-synergy creatures", () => {
  const minimal = buildPresetDeck("magic", STARTER_PATTERNS, STARTER_DECK);
  const minimalSpells = minimal.filter((id) => CARDS[id].power === undefined);
  assert.equal(minimalSpells.length, 8);

  const full = buildPresetDeck("magic", ALL_CARDS, STARTER_DECK);
  const fullSpells = full.filter((id) => CARDS[id].power === undefined);
  assert.equal(fullSpells.length, 8);
  assert.ok(full.includes("aura"));
  assert.ok(full.includes("starlight"));
  assert.ok(full.includes("kruk"));
  assert.ok(full.includes("piorko"));
});

test("fresh preset replaces vanilla starter cards with newly owned cards", () => {
  const original = [...STARTER_DECK];
  const deck = buildPresetDeck("fresh", MID_CAMPAIGN_OWNED, original);

  assert.deepEqual(original, STARTER_DECK, "input currentDeck must not be mutated");
  assert.equal(isValidDeck(deck), true);
  assertOwnedOnly(deck, MID_CAMPAIGN_OWNED);

  const newCardsInDeck = deck.filter((id) => !STARTER_PATTERNS.includes(id));
  assert.ok(
    newCardsInDeck.length >= 4,
    `Expected at least 4 newly owned cards swapped in, got ${newCardsInDeck.length}`,
  );
  const vanillaCountBefore = STARTER_DECK.filter(
    (id) => id === "bee" || id === "rabbit" || id === "bear",
  ).length;
  const vanillaCountAfter = deck.filter(
    (id) => id === "bee" || id === "rabbit" || id === "bear",
  ).length;
  assert.ok(
    vanillaCountAfter < vanillaCountBefore,
    "Expected vanilla starter cards to be replaced by new cards",
  );
});

test("buildPresetDeck handles invalid currentDeck and tiny owned lists safely", () => {
  const fromInvalid = buildPresetDeck("fresh", MID_CAMPAIGN_OWNED, []);
  assert.equal(isValidDeck(fromInvalid), true);
  assertOwnedOnly(fromInvalid, MID_CAMPAIGN_OWNED);

  const fromTiny = buildPresetDeck("sparks", ["bee", "apple"], STARTER_DECK);
  assert.equal(isValidDeck(fromTiny), true);
});
