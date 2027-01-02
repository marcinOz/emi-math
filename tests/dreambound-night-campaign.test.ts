import test from "node:test";
import assert from "node:assert/strict";
import {
  createDuel,
  STARTER_DECK,
  type OpponentId,
} from "../src/dreambound/engine.ts";
import {
  NIGHT_REALMS,
  NIGHT_REWARDS,
  NIGHT_PATTERNS,
  DREAM_PATTERNS,
  CHAPTER2_DREAM_PATTERNS,
  newCampaign,
  parseCampaign,
  settleDuel,
  chooseReward,
  isOpen,
  islandCardCount,
  regionOf,
  type Campaign,
} from "../src/dreambound/campaign.ts";
import {
  loadBook,
  writeBook,
  lastWriteSucceeded,
  SLOTS_STORE,
  DREAMBOUND_MIGRATION_BACKUP,
  serializeBook,
  emptyBook,
  type SaveStorage,
} from "../src/saves.ts";
import { emptySave } from "../src/festival.ts";
import { toSlotRecord } from "../src/saves.ts";

function win(c: Campaign, id: OpponentId, duelId: string): Campaign {
  return settleDuel(c, {
    ...createDuel(42, undefined, id),
    duelId,
    phase: "finished",
    winner: "emi",
  });
}
function claim(c: Campaign, choice = 0): Campaign {
  const reward = c.pending[0];
  return reward ? chooseReward(c, reward.id, reward.cards![choice]!) : c;
}
function memory(): SaveStorage {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
  };
}

test("all four shortest night routes unlock only the required branches", () => {
  for (const left of ["wydra", "rosiczka"] as const) {
    for (const right of ["kruk", "labedz"] as const) {
      let c = newCampaign();
      assert.equal(isOpen(c, "rudek"), false);
      c.defeated.push("luna");
      assert.equal(isOpen(c, "rudek"), true);
      assert.equal(isOpen(c, "salamandra"), false);
      for (const id of ["rudek", "salamandra", "lunetka"] as const) {
        assert.equal(isOpen(c, id), true);
        c = claim(win(c, id, `first-${id}`));
      }
      assert.equal(isOpen(c, "borsuk"), false);
      c = claim(win(c, left, `first-${left}`));
      assert.equal(isOpen(c, "borsuk"), true);
      c = claim(win(c, "borsuk", "first-borsuk"));
      assert.equal(isOpen(c, "rys"), false);
      c = claim(win(c, right, `first-${right}`));
      assert.equal(isOpen(c, "rys"), true);
      c = claim(win(c, "rys", "first-rys"));
      assert.equal(isOpen(c, "strazniczka"), true);
      c = claim(win(c, "strazniczka", "first-strazniczka"));
      assert.equal(
        NIGHT_PATTERNS.filter((id) => c.owned.includes(id)).length,
        8,
      );
      assert.equal(
        CHAPTER2_DREAM_PATTERNS.filter((id) => c.owned.includes(id)).length,
        8,
      );
      for (const id of NIGHT_REALMS) {
        if (!c.defeated.includes(id)) c = claim(win(c, id, `first-${id}`));
      }
      assert.equal(
        NIGHT_PATTERNS.filter((id) => c.owned.includes(id)).length,
        10,
      );
      assert.equal(
        CHAPTER2_DREAM_PATTERNS.filter((id) => c.owned.includes(id)).length,
        10,
      );
      for (const id of NIGHT_REALMS) {
        assert.equal(isOpen(c, id), true);
        c = claim(win(c, id, `rematch-${id}`));
        c = win(c, id, `finale-${id}`);
        assert.equal(islandCardCount(c, id), 4);
        assert.equal(c.pending.length, 0);
        const duplicate = win(c, id, `finale-${id}`);
        assert.equal(duplicate, c);
      }
      assert.equal(
        NIGHT_PATTERNS.filter((id) => c.owned.includes(id)).length,
        30,
      );
      assert.equal(
        DREAM_PATTERNS.filter((id) => c.owned.includes(id)).length,
        10,
      );
    }
  }
});

test("every night island has its own reward pool and choice survives reload", () => {
  assert.equal(NIGHT_PATTERNS.length, 30);
  assert.equal(CHAPTER2_DREAM_PATTERNS.length, 10);
  for (const id of NIGHT_REALMS) {
    assert.equal(NIGHT_REWARDS[id].length, 3);
    for (const card of NIGHT_REWARDS[id]) assert.equal(regionOf(card), id);
    for (const choice of [0, 1, 2]) {
      let c = win(newCampaign(), id, "win");
      assert.ok(c.owned.includes(id));
      assert.equal(c.pending[0]!.cards!.length, 3);
      assert.ok(
        c.pending[0]!.cards!.some((card) => CHAPTER2_DREAM_PATTERNS.includes(card)),
      );
      c = parseCampaign(JSON.parse(JSON.stringify(c)));
      c = claim(c, choice);
      assert.equal(islandCardCount(c, id), 2);
      c = claim(win(c, id, "rematch"));
      assert.equal(islandCardCount(c, id), 3);
      c = win(c, id, "finale");
      assert.equal(islandCardCount(c, id), 4);
      assert.equal(c.pending.length, 0);
    }
  }
});

test("v1 migration preserves duel, deck, gold and pending offer with an original backup", () => {
  const storage = memory();
  const book = emptyBook();
  const campaign = newCampaign();
  campaign.defeated = ["mimi", "luna"];
  campaign.owned.push("mimi");
  campaign.golden = ["mimi"];
  campaign.newCards = ["mimi"];
  campaign.pending = [
    {
      id: "old-offer",
      opponent: "mimi",
      seed: 8,
      cards: ["cupcake", "kitten", "butterfly"],
    },
  ];
  book.slots[0] = {
    ...toSlotRecord(emptySave()),
    dreamboundCampaign: campaign,
    dreambound: createDuel(2),
    dreamboundDeck: [...STARTER_DECK],
  };
  book.activeSlot = 0;
  const raw = JSON.parse(serializeBook(book));
  raw.slots[0].dreamboundCampaign.version = 1;
  const original = JSON.stringify(raw);
  storage.setItem(SLOTS_STORE, original);
  const loaded = loadBook(storage);
  assert.equal(loaded.slots[0]!.dreamboundCampaign!.version, 2);
  assert.equal(isOpen(loaded.slots[0]!.dreamboundCampaign!, "rudek"), true);
  writeBook(loaded, storage);
  assert.equal(lastWriteSucceeded(), true);
  assert.equal(storage.getItem(DREAMBOUND_MIGRATION_BACKUP), original);
  const again = loadBook(storage).slots[0]!;
  assert.deepEqual(again.dreambound, loaded.slots[0]!.dreambound);
  assert.deepEqual(again.dreamboundDeck, loaded.slots[0]!.dreamboundDeck);
  assert.deepEqual(again.dreamboundCampaign!.golden, ["mimi"]);
  assert.deepEqual(again.dreamboundCampaign!.pending, campaign.pending);
});

test("unknown versions and failed migration backups never replace original data", () => {
  const storage = memory();
  const book = emptyBook();
  book.slots[0] = {
    ...toSlotRecord(emptySave()),
    dreamboundCampaign: newCampaign(),
  };
  const raw = JSON.parse(serializeBook(book));
  raw.slots[0].dreamboundCampaign.version = 999;
  const future = JSON.stringify(raw);
  storage.setItem(SLOTS_STORE, future);
  writeBook(loadBook(storage), storage);
  assert.equal(lastWriteSucceeded(), false);
  assert.equal(storage.getItem(SLOTS_STORE), future);
  raw.slots[0].dreamboundCampaign.version = 1;
  const old = JSON.stringify(raw);
  storage.setItem(SLOTS_STORE, old);
  const failing: SaveStorage = {
    getItem: storage.getItem,
    setItem: (key, value) => {
      if (key === DREAMBOUND_MIGRATION_BACKUP) throw new Error("quota");
      storage.setItem(key, value);
    },
  };
  writeBook(loadBook(failing), failing);
  assert.equal(lastWriteSucceeded(), false);
  assert.equal(storage.getItem(SLOTS_STORE), old);
});

test("night draws and fragments give only gold from the owned night collection", () => {
  for (const winner of ["shared", "mimi"] as const) {
    let c = claim(win(newCampaign(), "rudek", "first"));
    const owned = [...c.owned];
    for (let i = 0; i < (winner === "mimi" ? 2 : 1); i++)
      c = settleDuel(c, {
        ...createDuel(23, undefined, "rudek"),
        phase: "finished",
        winner,
        duelId: "bonus" + i,
      });
    c = parseCampaign(JSON.parse(JSON.stringify(c)));
    assert.equal(c.pending[0]?.gold, true);
    assert.ok(
      c.pending[0]?.cards?.every(
        (id) =>
          owned.includes(id) &&
          (NIGHT_PATTERNS.includes(id) || CHAPTER2_DREAM_PATTERNS.includes(id)),
      ),
    );
    c = claim(c);
    assert.deepEqual(c.owned, owned);
    assert.equal(c.golden.length, 1);
    assert.equal(islandCardCount(c, "rudek"), 2);
  }
});
