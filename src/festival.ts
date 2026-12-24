export const STORE = "kuchnia-bao:progress";

export const hairs = ["buns", "braid", "waves"] as const;
export const hairColors = ["chestnut", "blonde", "auburn", "espresso"] as const;
export const eyeColors = ["brown", "blue", "green", "hazel"] as const;
export const outfits = ["peach", "mint", "lilac", "honey"] as const;
export const companions = ["panda", "kitten", "pony"] as const;
export const orderKeepsakes = ["hat", "pin", "apron"] as const;
export const keepsakes = ["hat", "pin", "apron", "steamer"] as const;
export const kitchenRound = ["85", "93", "73"] as const;
export const kitchenEncore = ["64", "95", "96"] as const;
const retiredOrders = { "94": "93", "76": "96" } as const;
export const kitchenCatalog = [...kitchenRound, ...kitchenEncore] as const;
export const steamerRound = ["16", "12", "20"] as const;
export const restaurantOrders = [
  "restaurant-solo-panda",
  "restaurant-duo-panda",
  "restaurant-duo-kitten",
] as const;

export type Hair = (typeof hairs)[number];
export type HairColor = (typeof hairColors)[number];
export type EyeColor = (typeof eyeColors)[number];
export type Outfit = (typeof outfits)[number];
export type Companion = (typeof companions)[number];
export type Keepsake = (typeof keepsakes)[number];
export type RoundOrder = (typeof kitchenRound)[number];
export type CatalogOrder = (typeof kitchenCatalog)[number];
export type SteamerOrder = (typeof steamerRound)[number];

export type Character = Readonly<{
  hair: Hair;
  hairColor: HairColor;
  eyeColor: EyeColor;
  outfit: Outfit;
  companion: Companion;
}>;

export type Save = {
  lastFinished: string | null;
  completed: string[];
  character: Character | null;
  keepsakes: Keepsake[];
  wearing: Keepsake[];
  restaurant: {
    experience: number;
    balance: number;
    purchases: string[];
    progression: string[];
    difficulty?: 1 | 2 | 3;
    completedRounds?: string[];
    equipped?: string[];
    chapterRewards?: string[];
  };
};

export const defaultCharacter: Character = {
  hair: "buns",
  hairColor: "chestnut",
  eyeColor: "brown",
  outfit: "peach",
  companion: "panda",
};

export const giftForOrder = {
  "85": "hat",
  "93": "pin",
  "73": "apron",
} as const satisfies Record<string, Keepsake>;

export const keepsakeCopy = {
  hat: {
    name: "Czapka kucharska",
    caption: "Kucharz daje Ci czapkę kucharską!",
    recording: "gifthat.mp3",
  },
  pin: {
    name: "Przypinka z bao",
    caption: "Dostajesz przypinkę z bao!",
    recording: "giftpin.mp3",
  },
  apron: {
    name: "Haftowany fartuszek",
    caption: "Dostajesz haftowany fartuszek!",
    recording: "giftapron.mp3",
  },
  steamer: {
    name: "Bambusowy parowarek",
    caption: "Kucharz daje Ci bambusowy parowarek!",
    recording: "giftsteamer.mp3",
  },
} as const;

export const steamerCopy = {
  progress: "Ułóż trzy parowary: 16, 12 i 20 bao.",
  celebration: "Udało Ci się!",
  celebrationDetail: "Kucharz daje Ci bambusowy parowarek!",
} as const;

export const roundCopy = {
  progress: "Ukończ trzy różne zamówienia, a dostaniesz pamiątki kucharza.",
  remaining: (left: number) =>
    left === 1
      ? "Zostało jeszcze jedno zamówienie do pamiątek kucharza."
      : `Zostały jeszcze ${left} zamówienia do pamiątek kucharza.`,
  celebration: "Udało Ci się!",
  celebrationDetail:
    "Kucharz daje Ci czapkę kucharską, przypinkę z bao i haftowany fartuszek!",
  leaveHint:
    "Możesz wrócić na wyspę. Pamiątki kucharza dostaniesz po ukończeniu trzech różnych zamówień.",
} as const;

const saveIds = [
  ...kitchenCatalog,
  ...steamerRound,
  ...restaurantOrders,
] as const;

function canonicalSaveId(id: string): string {
  if (id === "94" || id === "76") return retiredOrders[id];
  return id;
}

function isHair(value: unknown): value is Hair {
  return hairs.includes(value as Hair);
}
function isHairColor(value: unknown): value is HairColor {
  return hairColors.includes(value as HairColor);
}
function isEyeColor(value: unknown): value is EyeColor {
  return eyeColors.includes(value as EyeColor);
}
function isOutfit(value: unknown): value is Outfit {
  return outfits.includes(value as Outfit);
}
function isCompanion(value: unknown): value is Companion {
  return companions.includes(value as Companion);
}
function isKeepsake(value: unknown): value is Keepsake {
  return keepsakes.includes(value as Keepsake);
}

export function emptySave(): Save {
  return {
    lastFinished: null,
    completed: [],
    character: null,
    keepsakes: [],
    wearing: [],
    restaurant: {
      experience: 0,
      balance: 0,
      purchases: [],
      progression: [],
      difficulty: 2,
      completedRounds: [],
      equipped: [],
      chapterRewards: [],
    },
  };
}

export function roundProgress(save: Save): {
  done: (CatalogOrder | (typeof restaurantOrders)[number])[];
  left: number;
  complete: boolean;
} {
  const done = [...kitchenCatalog, ...restaurantOrders].filter((id) =>
    save.completed.includes(id),
  );
  return {
    done,
    left: Math.max(0, kitchenRound.length - done.length),
    complete: done.length >= kitchenRound.length,
  };
}

export function nextRoundOrder(save: Save): CatalogOrder {
  return kitchenCatalog.find((id) => !save.completed.includes(id)) ?? "85";
}

export function visibleKitchenSet(): readonly CatalogOrder[] {
  return kitchenCatalog;
}

function grandfatherKeepsakes(
  parsedKeepsakes: unknown,
  uniqueCompleted: string[],
): Keepsake[] {
  const owned = Array.isArray(parsedKeepsakes)
    ? parsedKeepsakes.filter(isKeepsake)
    : [];
  const catalogDone = [...kitchenCatalog, ...restaurantOrders].filter((id) =>
    uniqueCompleted.includes(id),
  ).length;
  const roundDone =
    catalogDone >= kitchenRound.length ||
    kitchenRound.every((id) => uniqueCompleted.includes(id));
  const steamersDone = steamerRound.every((id) => uniqueCompleted.includes(id));
  if (roundDone || steamersDone) {
    return [
      ...new Set([
        ...owned,
        ...(roundDone ? orderKeepsakes : []),
        ...(steamersDone ? (["steamer"] as const) : []),
      ]),
    ];
  }
  if (Array.isArray(parsedKeepsakes)) return [...new Set(owned)];
  const fromOrders = uniqueCompleted
    .map((id) => giftForOrder[id as keyof typeof giftForOrder])
    .filter((gift): gift is (typeof orderKeepsakes)[number] => Boolean(gift));
  return [...new Set(fromOrders)];
}

export function parseSave(raw: string | null): Save {
  if (!raw) return emptySave();
  try {
    const parsed = JSON.parse(raw) as Partial<Save>;
    const completed = Array.isArray(parsed.completed)
      ? parsed.completed
          .filter((id): id is string => typeof id === "string")
          .map(canonicalSaveId)
          .filter((id) => saveIds.includes(id as (typeof saveIds)[number]))
      : [];
    const uniqueCompleted = [...new Set(completed)];
    const keepsakeList = grandfatherKeepsakes(
      parsed.keepsakes,
      uniqueCompleted,
    );
    const wearing = Array.isArray(parsed.wearing)
      ? parsed.wearing.filter(
          (item): item is Keepsake =>
            isKeepsake(item) && keepsakeList.includes(item),
        )
      : [];
    const savedLook = parsed.character as
      (Partial<Character> & Record<string, unknown>) | null | undefined;
    const character =
      savedLook &&
      isHair(savedLook.hair) &&
      isOutfit(savedLook.outfit) &&
      isCompanion(savedLook.companion)
        ? {
            hair: savedLook.hair,
            hairColor: isHairColor(savedLook.hairColor)
              ? savedLook.hairColor
              : defaultCharacter.hairColor,
            eyeColor: isEyeColor(savedLook.eyeColor)
              ? savedLook.eyeColor
              : defaultCharacter.eyeColor,
            outfit: savedLook.outfit,
            companion: savedLook.companion,
          }
        : null;
    const rawRestaurant = parsed.restaurant;
    const balance =
      Number.isSafeInteger(rawRestaurant?.balance) &&
      (rawRestaurant?.balance ?? -1) >= 0
        ? rawRestaurant!.balance
        : 0;
    const purchases = Array.isArray(rawRestaurant?.purchases)
      ? rawRestaurant.purchases.filter(
          (value): value is string => typeof value === "string",
        )
      : [];
    const progression = Array.isArray(rawRestaurant?.progression)
      ? rawRestaurant.progression.filter(
          (value): value is string =>
            typeof value === "string" &&
            restaurantOrders.includes(
              value as (typeof restaurantOrders)[number],
            ),
        )
      : [];
    return {
      lastFinished:
        typeof parsed.lastFinished === "string"
          ? canonicalSaveId(parsed.lastFinished)
          : null,
      completed: uniqueCompleted,
      character,
      keepsakes: keepsakeList,
      wearing: [...new Set(wearing)],
      restaurant: {
        balance,
        difficulty:
          rawRestaurant?.difficulty === 1 || rawRestaurant?.difficulty === 3
            ? rawRestaurant.difficulty
            : 2,
        completedRounds: Array.isArray(rawRestaurant?.completedRounds)
          ? [
              ...new Set(
                rawRestaurant.completedRounds.filter(
                  (x): x is string => typeof x === "string",
                ),
              ),
            ]
          : [
              ...(progression.includes("restaurant-solo-panda")
                ? ["opening-1"]
                : []),
              ...(progression.includes("restaurant-duo-panda") &&
              progression.includes("restaurant-duo-kitten")
                ? ["friends-1"]
                : []),
            ],
        equipped: Array.isArray(rawRestaurant?.equipped)
          ? [
              ...new Set(
                rawRestaurant.equipped.filter(
                  (x): x is string =>
                    typeof x === "string" && purchases.includes(x),
                ),
              ),
            ]
          : [],
        chapterRewards: Array.isArray(rawRestaurant?.chapterRewards)
          ? [
              ...new Set(
                rawRestaurant.chapterRewards.filter(
                  (x): x is string => typeof x === "string",
                ),
              ),
            ]
          : [],
        experience:
          Number.isSafeInteger(rawRestaurant?.experience) &&
          rawRestaurant!.experience >= 0
            ? Math.min(3, rawRestaurant!.experience)
            : Math.min(3, new Set(progression).size),
        purchases: [...new Set(purchases)],
        progression: [...new Set(progression)],
      },
    };
  } catch {
    return emptySave();
  }
}

export function serializeSave(save: Save): string {
  return JSON.stringify({
    lastFinished: save.lastFinished,
    completed: save.completed,
    character: save.character,
    keepsakes: save.keepsakes,
    wearing: save.wearing,
    restaurant: save.restaurant,
  });
}

export function loadSave(
  storage: Pick<Storage, "getItem"> | null = globalThis.localStorage,
): Save {
  try {
    return parseSave(storage?.getItem(STORE) ?? null);
  } catch {
    return emptySave();
  }
}

export function writeSave(
  save: Save,
  storage: Pick<Storage, "setItem"> | null = globalThis.localStorage,
) {
  try {
    storage?.setItem(STORE, serializeSave(save));
  } catch {
    /* Missing storage never blocks play. */
  }
}

export function rememberCharacter(save: Save, character: Character): Save {
  return { ...save, character };
}

export function completeOrder(
  save: Save,
  orderId: string,
): {
  save: Save;
  gifts: Keepsake[];
} {
  const completed = save.completed.includes(orderId)
    ? save.completed
    : [...save.completed, orderId];
  const next = { ...save, lastFinished: orderId, completed };
  const missing = orderKeepsakes.filter(
    (item) => !save.keepsakes.includes(item),
  );
  const gifts = roundProgress(next).complete ? missing : [];
  return {
    save: {
      ...next,
      keepsakes: gifts.length ? [...save.keepsakes, ...gifts] : save.keepsakes,
    },
    gifts,
  };
}

export function recordSale(
  save: Save,
  orderId: string,
  balance: number,
): { save: Save; gifts: Keepsake[] } {
  if (
    !restaurantOrders.includes(orderId as (typeof restaurantOrders)[number]) ||
    !Number.isSafeInteger(balance) ||
    balance < 0
  )
    return { save, gifts: [] };
  const result = completeOrder(save, orderId);
  return {
    save: {
      ...result.save,
      restaurant: {
        ...save.restaurant,
        balance,
        experience: Math.min(3, save.restaurant.experience + 1),
        progression: [...new Set([...save.restaurant.progression, orderId])],
      },
    },
    gifts: result.gifts,
  };
}

export function steamerProgress(save: Save): {
  done: SteamerOrder[];
  left: number;
  complete: boolean;
} {
  const done = steamerRound.filter((id) => save.completed.includes(id));
  return {
    done,
    left: steamerRound.length - done.length,
    complete: done.length === steamerRound.length,
  };
}

export function nextSteamerOrder(save: Save): SteamerOrder {
  return steamerRound.find((id) => !save.completed.includes(id)) ?? "16";
}

export function completeSteamer(
  save: Save,
  steamerId: string,
): {
  save: Save;
  gifts: Keepsake[];
} {
  const completed = save.completed.includes(steamerId)
    ? save.completed
    : [...save.completed, steamerId];
  const next = { ...save, lastFinished: steamerId, completed };
  const gifts =
    steamerProgress(next).complete && !save.keepsakes.includes("steamer")
      ? (["steamer"] as const)
      : [];
  return {
    save: {
      ...next,
      keepsakes: gifts.length ? [...save.keepsakes, ...gifts] : save.keepsakes,
    },
    gifts: [...gifts],
  };
}

export function toggleWear(save: Save, keepsake: Keepsake): Save {
  if (!save.keepsakes.includes(keepsake)) return save;
  const wearing = save.wearing.includes(keepsake)
    ? save.wearing.filter((item) => item !== keepsake)
    : [...save.wearing, keepsake];
  return { ...save, wearing };
}

export function wearKeepsake(save: Save, keepsake: Keepsake): Save {
  if (!save.keepsakes.includes(keepsake) || save.wearing.includes(keepsake))
    return save;
  return { ...save, wearing: [...save.wearing, keepsake] };
}

export function wearKeepsakes(save: Save, items: readonly Keepsake[]): Save {
  return items.reduce((next, item) => wearKeepsake(next, item), save);
}

export function awakeLevel(save: Save): 0 | 1 | 2 | 3 {
  const n = roundProgress(save).done.length;
  if (n >= 3) return 3;
  if (n === 2) return 2;
  if (n === 1) return 1;
  return 0;
}
