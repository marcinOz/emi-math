import {
  newCampaign,
  parseCampaign,
  settleDuel,
  type Campaign,
} from "./dreambound/campaign.ts";
import {
  parseDuel,
  isValidDeck,
  CARDS,
  OPPONENT_IDS,
  type CardId,
  type State as DuelState,
} from "./dreambound/engine.ts";
import { emptySave, parseSave, serializeSave, type Save } from "./festival.ts";

export const LEGACY_STORE = "kuchnia-bao:progress";
export const SLOTS_STORE = "kuchnia-bao:slots";
export const DREAMBOUND_MIGRATION_BACKUP =
  "kuchnia-bao:slots:before-dreambound-v2";
export const SLOT_COUNT = 3;
export const SLOT_INDEXES = [0, 1, 2] as const;

export type SlotIndex = (typeof SLOT_INDEXES)[number];

export type SlotRecord = Save & {
  lastPlayed: string;
  dreambound?: DuelState;
  dreamboundDeck?: CardId[];
  dreamboundCampaign?: Campaign;
};

export type SaveBook = {
  version: 2;
  activeSlot: SlotIndex | null;
  lastPlayedSlot: SlotIndex | null;
  slots: [SlotRecord | null, SlotRecord | null, SlotRecord | null];
};

export type SaveStorage = Pick<Storage, "getItem" | "setItem">;

const memoryFallback = new Map<string, string>();

const fallbackStorage: SaveStorage = {
  getItem: (key) => memoryFallback.get(key) ?? null,
  setItem: (key, value) => {
    memoryFallback.set(key, value);
  },
};

function resolveStorage(
  storage: SaveStorage | null | undefined = undefined,
): SaveStorage | null {
  if (storage) return storage;
  try {
    return globalThis.localStorage ?? fallbackStorage;
  } catch {
    return fallbackStorage;
  }
}

export function emptyBook(): SaveBook {
  return {
    version: 2,
    activeSlot: null,
    lastPlayedSlot: null,
    slots: [null, null, null],
  };
}

export function isSlotIndex(value: unknown): value is SlotIndex {
  return value === 0 || value === 1 || value === 2;
}

export function slotLabel(slot: SlotIndex): string {
  return `Zapis ${slot + 1}`;
}

export function isOccupied(save: Save | null | undefined): boolean {
  if (!save) return false;
  return Boolean(
    save.character ||
    save.completed.length ||
    save.keepsakes.length ||
    save.lastFinished ||
    save.restaurant.balance ||
    save.restaurant.purchases.length ||
    save.restaurant.progression.length,
  );
}

export function slotOccupied(book: SaveBook, slot: SlotIndex): boolean {
  return book.slots[slot] !== null;
}

export function occupiedSlots(book: SaveBook): SlotIndex[] {
  return SLOT_INDEXES.filter((slot) => slotOccupied(book, slot));
}

export function hasAnySave(book: SaveBook): boolean {
  return occupiedSlots(book).length > 0;
}

export function showcaseSlot(book: SaveBook): SlotIndex | null {
  const recent = continueSlot(book);
  if (recent !== null && book.slots[recent]?.character) return recent;
  return (
    SLOT_INDEXES.find((slot) => Boolean(book.slots[slot]?.character)) ?? recent
  );
}

export function firstEmptySlot(book: SaveBook): SlotIndex | null {
  return SLOT_INDEXES.find((slot) => !slotOccupied(book, slot)) ?? null;
}

export function mostRecentSlot(book: SaveBook): SlotIndex | null {
  let best: SlotIndex | null = null;
  let bestTime = -Infinity;
  for (const slot of SLOT_INDEXES) {
    const record = book.slots[slot];
    if (!record) continue;
    const time = Date.parse(record.lastPlayed);
    const stamp = Number.isFinite(time) ? time : 0;
    if (
      best === null ||
      stamp > bestTime ||
      (stamp === bestTime && slot === book.lastPlayedSlot)
    ) {
      best = slot;
      bestTime = stamp;
    }
  }
  return best;
}

function cloneSlots(slots: SaveBook["slots"]): SaveBook["slots"] {
  return [slots[0], slots[1], slots[2]];
}

function stampNow(now = new Date()): string {
  return now.toISOString();
}

export function toSlotRecord(save: Save, lastPlayed = stampNow()): SlotRecord {
  return {
    lastFinished: save.lastFinished,
    completed: [...save.completed],
    character: save.character,
    keepsakes: [...save.keepsakes],
    wearing: [...save.wearing],
    restaurant: {
      ...save.restaurant,
      purchases: [...save.restaurant.purchases],
      progression: [...save.restaurant.progression],
      completedRounds: [...(save.restaurant.completedRounds ?? [])],
      equipped: [...(save.restaurant.equipped ?? [])],
      chapterRewards: [...(save.restaurant.chapterRewards ?? [])],
    },
    lastPlayed,
  };
}

export function fromSlotRecord(record: SlotRecord | null): Save {
  if (!record) return emptySave();
  return {
    lastFinished: record.lastFinished,
    completed: [...record.completed],
    character: record.character,
    keepsakes: [...record.keepsakes],
    wearing: [...record.wearing],
    restaurant: {
      ...record.restaurant,
      purchases: [...record.restaurant.purchases],
      progression: [...record.restaurant.progression],
      completedRounds: [...(record.restaurant.completedRounds ?? [])],
      equipped: [...(record.restaurant.equipped ?? [])],
      chapterRewards: [...(record.restaurant.chapterRewards ?? [])],
    },
  };
}

function parseSlot(value: unknown): SlotRecord | null {
  if (!value || typeof value !== "object") return null;
  const parsed = parseSave(JSON.stringify(value));
  const lastPlayed =
    "lastPlayed" in value && typeof value.lastPlayed === "string"
      ? value.lastPlayed
      : stampNow();
  const record = toSlotRecord(parsed, lastPlayed);
  const duel = "dreambound" in value ? parseDuel(value.dreambound) : null;
  if (duel) {
    // Older duels omit twist/freeze fields; parseDuel keeps them optional.
    record.dreambound = duel;
  }
  if ("dreamboundDeck" in value && isValidDeck(value.dreamboundDeck))
    record.dreamboundDeck = [...value.dreamboundDeck];
  record.dreamboundCampaign = parseCampaign(
    "dreamboundCampaign" in value ? value.dreamboundCampaign : null,
  );
  if (
    record.dreamboundDeck &&
    !record.dreamboundDeck.every((id) =>
      record.dreamboundCampaign!.owned.includes(id),
    )
  )
    delete record.dreamboundDeck;
  return record;
}

export function parseBook(raw: string | null): SaveBook | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SaveBook> & {
      slots?: unknown;
    };
    if (
      parsed.version !== 2 ||
      !Array.isArray(parsed.slots) ||
      parsed.slots.length !== SLOT_COUNT
    )
      return null;
    const slots = SLOT_INDEXES.map((slot) =>
      parseSlot(parsed.slots?.[slot]),
    ) as [SlotRecord | null, SlotRecord | null, SlotRecord | null];
    const book: SaveBook = {
      version: 2,
      activeSlot: isSlotIndex(parsed.activeSlot) ? parsed.activeSlot : null,
      lastPlayedSlot: isSlotIndex(parsed.lastPlayedSlot)
        ? parsed.lastPlayedSlot
        : null,
      slots,
    };
    if (book.activeSlot !== null && !slotOccupied(book, book.activeSlot))
      book.activeSlot = mostRecentSlot(book);
    if (
      book.lastPlayedSlot !== null &&
      !slotOccupied(book, book.lastPlayedSlot)
    )
      book.lastPlayedSlot = mostRecentSlot(book);
    if (book.lastPlayedSlot === null)
      book.lastPlayedSlot = mostRecentSlot(book);
    return book;
  } catch {
    return null;
  }
}

export function serializeBook(book: SaveBook): string {
  return JSON.stringify({
    version: 2,
    activeSlot: book.activeSlot,
    lastPlayedSlot: book.lastPlayedSlot,
    slots: book.slots.map((slot) =>
      slot
        ? {
            lastFinished: slot.lastFinished,
            completed: slot.completed,
            character: slot.character,
            keepsakes: slot.keepsakes,
            wearing: slot.wearing,
            restaurant: slot.restaurant,
            lastPlayed: slot.lastPlayed,
            ...(slot.dreambound ? { dreambound: slot.dreambound } : {}),
            ...(slot.dreamboundCampaign
              ? { dreamboundCampaign: slot.dreamboundCampaign }
              : {}),
            ...(slot.dreamboundDeck
              ? { dreamboundDeck: slot.dreamboundDeck }
              : {}),
          }
        : null,
    ),
  });
}

function migrateLegacy(storage: SaveStorage, now = new Date()): SaveBook {
  const book = emptyBook();
  const legacy = parseSave(storage.getItem(LEGACY_STORE));
  if (!isOccupied(legacy)) return book;
  book.slots[0] = toSlotRecord(legacy, stampNow(now));
  book.activeSlot = 0;
  book.lastPlayedSlot = 0;
  return book;
}

function writeLegacyMirror(storage: SaveStorage, save: Save) {
  storage.setItem(LEGACY_STORE, serializeSave(save));
}

/**
 * Refuse to replace an unreadable or newer save. Keep the original serialized
 * book before upgrading a v1 campaign, including the active duel and pending
 * rewards. A failed backup or validation leaves the original untouched.
 */
export function checkStoredBook(raw: string): { migrate: boolean } {
  const book = JSON.parse(raw) as SaveBook;
  if (
    book.version !== 2 ||
    !Array.isArray(book.slots) ||
    book.slots.length !== SLOT_COUNT
  )
    throw new Error("Nieobsługiwana wersja zapisu.");
  let migrate = false;
  for (const slot of book.slots) {
    if (!slot) continue;
    if (slot.dreambound && !parseDuel(slot.dreambound))
      throw new Error("Nie można odczytać zapisanego pojedynku.");
    if (slot.dreamboundDeck && !isValidDeck(slot.dreamboundDeck))
      throw new Error("Nie można odczytać zapisanej talii.");
    const campaign = slot.dreamboundCampaign as unknown as
      | {
          version?: unknown;
          owned?: unknown[];
          golden?: unknown[];
          newCards?: unknown[];
          defeated?: unknown[];
          pending?: { cards?: unknown[]; opponent?: unknown }[];
        }
      | undefined;
    if (!campaign) continue;
    if (campaign.version !== 1 && campaign.version !== 2)
      throw new Error("Nieobsługiwana wersja kampanii.");
    migrate ||= campaign.version === 1;
    const validCard = (id: unknown) =>
      typeof id === "string" && Object.hasOwn(CARDS, id);
    const validOpponent = (id: unknown) =>
      OPPONENT_IDS.includes(id as (typeof OPPONENT_IDS)[number]);
    for (const list of [campaign.owned, campaign.golden, campaign.newCards]) {
      if (
        list !== undefined &&
        (!Array.isArray(list) || !list.every(validCard))
      )
        throw new Error("Nieznane karty w zapisie.");
    }
    if (
      campaign.defeated &&
      (!Array.isArray(campaign.defeated) ||
        !campaign.defeated.every(validOpponent))
    )
      throw new Error("Nieznani rywale w zapisie.");
    if (
      campaign.pending &&
      (!Array.isArray(campaign.pending) ||
        campaign.pending.some(
          (reward) =>
            !reward ||
            (reward.cards !== undefined &&
              (!Array.isArray(reward.cards) ||
                !reward.cards.every(validCard))) ||
            (reward.opponent != null && !validOpponent(reward.opponent)),
        ))
    )
      throw new Error("Nieznana nagroda w zapisie.");
  }
  return { migrate };
}

let lastWriteOk = true;
export function lastWriteSucceeded(): boolean {
  return lastWriteOk;
}

export function writeBook(
  book: SaveBook,
  storage: SaveStorage | null | undefined = undefined,
) {
  const store = resolveStorage(storage);
  if (!store) {
    lastWriteOk = false;
    return;
  }
  try {
    const previous = store.getItem(SLOTS_STORE);
    if (previous !== null) {
      const { migrate } = checkStoredBook(previous);
      if (migrate && store.getItem(DREAMBOUND_MIGRATION_BACKUP) === null) {
        store.setItem(DREAMBOUND_MIGRATION_BACKUP, previous);
        if (store.getItem(DREAMBOUND_MIGRATION_BACKUP) !== previous)
          throw new Error("Nie udało się zachować kopii zapisu.");
      }
    }
    const serialized = serializeBook(book);
    if (!parseBook(serialized)) throw new Error("Nieprawidłowy zapis.");
    checkStoredBook(serialized);
    store.setItem(SLOTS_STORE, serialized);
    if (store.getItem(SLOTS_STORE) !== serialized)
      throw new Error("Nie udało się potwierdzić zapisu.");
    lastWriteOk = store !== fallbackStorage;
    if (lastWriteOk && !storage && typeof window !== "undefined")
      window.dispatchEvent(new Event("book-saved"));
    const active =
      (book.activeSlot !== null ? book.slots[book.activeSlot] : null) ??
      (book.lastPlayedSlot !== null ? book.slots[book.lastPlayedSlot] : null);
    // The slot book is authoritative. A failed compatibility mirror must not
    // report the verified slot write as failed.
    try {
      writeLegacyMirror(store, fromSlotRecord(active));
    } catch {
      /* The next successful write can refresh the mirror. */
    }
  } catch {
    lastWriteOk = false;
    /* Missing storage never blocks play. */
  }
}

export function loadBook(
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): SaveBook {
  const store = resolveStorage(storage);
  if (!store) return emptyBook();
  try {
    const raw = store.getItem(SLOTS_STORE);
    const existing = parseBook(raw);
    if (existing) return existing;
    // Preserve an unreadable book for recovery.
    if (raw !== null) return emptyBook();
    const migrated = migrateLegacy(store, now);
    writeBook(migrated, store);
    return migrated;
  } catch {
    return emptyBook();
  }
}

export function activeSave(book: SaveBook): Save {
  const slot = book.activeSlot ?? book.lastPlayedSlot ?? mostRecentSlot(book);
  return slot === null ? emptySave() : fromSlotRecord(book.slots[slot]);
}

export function persistActive(
  book: SaveBook,
  save: Save,
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): SaveBook {
  const slot =
    book.activeSlot ?? firstEmptySlot(book) ?? book.lastPlayedSlot ?? 0;
  return writeSlot(book, slot, save, storage, now);
}

export function writeSlot(
  book: SaveBook,
  slot: SlotIndex,
  save: Save,
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): SaveBook {
  const slots = cloneSlots(book.slots);
  slots[slot] = toSlotRecord(save, stampNow(now));
  if (book.slots[slot]?.dreambound)
    slots[slot].dreambound = book.slots[slot].dreambound;
  if (book.slots[slot]?.dreamboundCampaign)
    slots[slot].dreamboundCampaign = book.slots[slot].dreamboundCampaign;
  if (book.slots[slot]?.dreamboundDeck)
    slots[slot].dreamboundDeck = [...book.slots[slot].dreamboundDeck];
  const next: SaveBook = {
    version: 2,
    activeSlot: slot,
    lastPlayedSlot: slot,
    slots,
  };
  writeBook(next, storage);
  return next;
}

export function activateSlot(
  book: SaveBook,
  slot: SlotIndex,
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): SaveBook {
  const current = book.slots[slot];
  const slots = cloneSlots(book.slots);
  if (current) slots[slot] = { ...current, lastPlayed: stampNow(now) };
  const next: SaveBook = {
    version: 2,
    activeSlot: slot,
    lastPlayedSlot: current ? slot : book.lastPlayedSlot,
    slots,
  };
  writeBook(next, storage);
  return next;
}

export function claimEmptySlot(
  book: SaveBook,
  slot: SlotIndex,
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): SaveBook | null {
  if (slotOccupied(book, slot)) return null;
  return writeSlot(book, slot, emptySave(), storage, now);
}

export function beginNewAdventure(
  book: SaveBook,
  storage: SaveStorage | null | undefined = undefined,
  now = new Date(),
): { book: SaveBook; slot: SlotIndex } | { book: SaveBook; full: true } {
  const slot = firstEmptySlot(book);
  if (slot === null) return { book, full: true };
  return { book: writeSlot(book, slot, emptySave(), storage, now), slot };
}

export function eraseSlot(
  book: SaveBook,
  slot: SlotIndex,
  storage: SaveStorage | null | undefined = undefined,
): SaveBook {
  const slots = cloneSlots(book.slots);
  slots[slot] = null;
  const remaining = mostRecentSlot({ ...book, slots });
  const next: SaveBook = {
    version: 2,
    activeSlot: book.activeSlot === slot ? remaining : book.activeSlot,
    lastPlayedSlot:
      book.lastPlayedSlot === slot ? remaining : book.lastPlayedSlot,
    slots,
  };
  if (next.activeSlot !== null && !slotOccupied(next, next.activeSlot))
    next.activeSlot = remaining;
  writeBook(next, storage);
  return next;
}

export function continueSlot(book: SaveBook): SlotIndex | null {
  if (book.lastPlayedSlot !== null && slotOccupied(book, book.lastPlayedSlot))
    return book.lastPlayedSlot;
  return mostRecentSlot(book);
}

function polishCount(
  n: number,
  one: string,
  few: string,
  many: string,
): string {
  if (n === 1) return `${n} ${one}`;
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
    return `${n} ${few}`;
  return `${n} ${many}`;
}

export function slotProgressSummary(save: Save): string {
  const orders = save.completed.length;
  const keeps = save.keepsakes.length;
  if (!orders && !keeps) return "Przygoda dopiero się zaczyna";
  const orderText = polishCount(orders, "zamówienie", "zamówienia", "zamówień");
  const keepText = polishCount(keeps, "pamiątka", "pamiątki", "pamiątek");
  return `${orderText} · ${keepText}`;
}

export function formatPlayedAt(iso: string, now = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Niedawno";
  const time = date.toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);
  const startThat = new Date(date);
  startThat.setHours(0, 0, 0, 0);
  const diffDays = Math.round(
    (startToday.getTime() - startThat.getTime()) / 86_400_000,
  );
  if (diffDays === 0) return `Dziś, ${time}`;
  if (diffDays === 1) return `Wczoraj, ${time}`;
  const day = date.toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
  });
  return `${day}, ${time}`;
}

export function eraseWarning(slot: SlotIndex, save: Save): string {
  const who = save.character
    ? "postać, przyjaciel, pamiątki i ukończone zamówienia"
    : "cały postęp tej przygody";
  return `Usunąć ${slotLabel(slot)}? ${save.character ? "Znikną" : "Zniknie"} ${who}. Tego nie da się cofnąć.`;
}

/** Store a duel with the active adventure; older slot and legacy data remain valid. */
export function writeActiveDuel(
  book: SaveBook,
  save: Save,
  duel: DuelState,
  storage?: SaveStorage,
): SaveBook {
  const slot =
    book.activeSlot ??
    book.lastPlayedSlot ??
    mostRecentSlot(book) ??
    firstEmptySlot(book) ??
    0;
  const slots = cloneSlots(book.slots);
  slots[slot] = {
    ...toSlotRecord(save),
    dreambound: duel,
    dreamboundCampaign: settleDuel(
      book.slots[slot]?.dreamboundCampaign ?? newCampaign(),
      duel,
    ),
    ...(book.slots[slot]?.dreamboundDeck
      ? { dreamboundDeck: [...book.slots[slot].dreamboundDeck!] }
      : {}),
  };
  const next: SaveBook = {
    version: 2,
    activeSlot: slot,
    lastPlayedSlot: slot,
    slots,
  };
  writeBook(next, storage);
  return lastWriteSucceeded() ? next : book;
}

export function writeActiveDeck(
  book: SaveBook,
  save: Save,
  deck: CardId[],
  storage?: SaveStorage,
): SaveBook {
  if (!isValidDeck(deck)) return book;
  const active =
    book.activeSlot ??
    book.lastPlayedSlot ??
    mostRecentSlot(book) ??
    firstEmptySlot(book) ??
    0;
  const owned =
    book.slots[active]?.dreamboundCampaign?.owned ?? newCampaign().owned;
  if (!deck.every((id) => owned.includes(id))) return book;
  const slot =
    book.activeSlot ??
    book.lastPlayedSlot ??
    mostRecentSlot(book) ??
    firstEmptySlot(book) ??
    0;
  const slots = cloneSlots(book.slots);
  slots[slot] = {
    ...toSlotRecord(save),
    ...(book.slots[slot]?.dreambound
      ? { dreambound: book.slots[slot].dreambound }
      : {}),
    dreamboundDeck: [...deck],
    dreamboundCampaign: book.slots[slot]?.dreamboundCampaign ?? newCampaign(),
  };
  const next: SaveBook = {
    version: 2,
    activeSlot: slot,
    lastPlayedSlot: slot,
    slots,
  };
  writeBook(next, storage);
  return lastWriteSucceeded() ? next : book;
}

export function writeActiveCampaign(
  book: SaveBook,
  save: Save,
  campaign: Campaign,
  storage?: SaveStorage,
): SaveBook {
  const slot =
    book.activeSlot ??
    book.lastPlayedSlot ??
    mostRecentSlot(book) ??
    firstEmptySlot(book) ??
    0;
  const slots = cloneSlots(book.slots);
  slots[slot] = {
    ...toSlotRecord(save),
    ...(book.slots[slot]?.dreambound
      ? { dreambound: book.slots[slot]!.dreambound }
      : {}),
    ...(book.slots[slot]?.dreamboundDeck
      ? { dreamboundDeck: [...book.slots[slot]!.dreamboundDeck!] }
      : {}),
    dreamboundCampaign: campaign,
  };
  const next: SaveBook = {
    version: 2,
    activeSlot: slot,
    lastPlayedSlot: slot,
    slots,
  };
  writeBook(next, storage);
  return lastWriteSucceeded() ? next : book;
}
