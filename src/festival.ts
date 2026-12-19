export const STORE = "kuchnia-bao:progress";

export const hairs = ["buns", "braid", "waves"] as const;
export const hairColors = ["chestnut", "blonde", "auburn", "espresso"] as const;
export const eyeColors = ["brown", "blue", "green", "hazel"] as const;
export const outfits = ["peach", "mint", "lilac", "honey"] as const;
export const companions = ["panda", "kitten", "pony"] as const;
export const keepsakes = ["hat", "pin", "apron"] as const;

export type Hair = (typeof hairs)[number];
export type HairColor = (typeof hairColors)[number];
export type EyeColor = (typeof eyeColors)[number];
export type Outfit = (typeof outfits)[number];
export type Companion = (typeof companions)[number];
export type Keepsake = (typeof keepsakes)[number];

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
  "94": "pin",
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
} as const;

const orderIds = ["85", "94", "73"] as const;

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
  };
}

export function parseSave(raw: string | null): Save {
  if (!raw) return emptySave();
  try {
    const parsed = JSON.parse(raw) as Partial<Save>;
    const completed = Array.isArray(parsed.completed)
      ? parsed.completed.filter(
          (id): id is string =>
            typeof id === "string" && orderIds.includes(id as (typeof orderIds)[number]),
        )
      : [];
    const uniqueCompleted = [...new Set(completed)];
    const owned = Array.isArray(parsed.keepsakes)
      ? parsed.keepsakes.filter(isKeepsake)
      : [];
    const fromOrders = uniqueCompleted
      .map((id) => giftForOrder[id as keyof typeof giftForOrder])
      .filter((gift): gift is Keepsake => Boolean(gift));
    const keepsakeList = [...new Set([...owned, ...fromOrders])];
    const wearing = Array.isArray(parsed.wearing)
      ? parsed.wearing.filter(
          (item): item is Keepsake => isKeepsake(item) && keepsakeList.includes(item),
        )
      : [];
    const savedLook = parsed.character as
      | (Partial<Character> & Record<string, unknown>)
      | null
      | undefined;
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
    return {
      lastFinished:
        typeof parsed.lastFinished === "string" ? parsed.lastFinished : null,
      completed: uniqueCompleted,
      character,
      keepsakes: keepsakeList,
      wearing: [...new Set(wearing)],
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

export function completeOrder(save: Save, orderId: string): {
  save: Save;
  gift: Keepsake | null;
} {
  const gift =
    orderId in giftForOrder
      ? giftForOrder[orderId as keyof typeof giftForOrder]
      : null;
  const completed = save.completed.includes(orderId)
    ? save.completed
    : [...save.completed, orderId];
  const alreadyOwned = gift !== null && save.keepsakes.includes(gift);
  const firstFinish = !save.completed.includes(orderId);
  const keepsakesNext =
    gift && firstFinish && !alreadyOwned
      ? [...save.keepsakes, gift]
      : save.keepsakes;
  return {
    save: {
      ...save,
      lastFinished: orderId,
      completed,
      keepsakes: keepsakesNext,
    },
    gift: gift && firstFinish && !alreadyOwned ? gift : null,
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

export function awakeLevel(save: Save): 0 | 1 | 2 | 3 {
  const n = save.completed.length;
  if (n >= 3) return 3;
  if (n === 2) return 2;
  if (n === 1) return 1;
  return 0;
}
