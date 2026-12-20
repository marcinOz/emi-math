import {
  companions,
  eyeColors,
  hairColors,
  hairs,
  keepsakeCopy,
  keepsakes,
  outfits,
  type Character,
  type Companion,
  type EyeColor,
  type Hair,
  type HairColor,
  type Keepsake,
  type Outfit,
  type Save,
} from "./festival";
import {
  characterArt,
  companionArt,
  hairChoiceArt,
  keepsakeArt,
  outfitChoiceArt,
  tintFigures,
} from "./look";

const hairLabel: Record<Hair, string> = {
  buns: "Koczki",
  braid: "Warkocz",
  waves: "Fale",
};
const outfitLabel: Record<Outfit, string> = {
  peach: "Brzoskwinia",
  mint: "Mięta",
  lilac: "Lawenda",
  honey: "Miód",
};
const friendLabel: Record<Companion, string> = {
  panda: "Panda",
  kitten: "Kotek",
  pony: "Kucyk",
};
const hairColorLabel: Record<HairColor, string> = {
  chestnut: "Kasztan",
  blonde: "Blond",
  auburn: "Rudy",
  espresso: "Czerń",
};
const eyeColorLabel: Record<EyeColor, string> = {
  brown: "Brązowe",
  blue: "Niebieskie",
  green: "Zielone",
  hazel: "Bursztynowe",
};
const hairColorSwatch: Record<HairColor, string> = {
  chestnut: "#7a4324",
  blonde: "#e2c06a",
  auburn: "#c45a28",
  espresso: "#2c211c",
};
const eyeColorSwatch: Record<EyeColor, string> = {
  brown: "#6b3d22",
  blue: "#4f93d6",
  green: "#3f9a62",
  hazel: "#c08a3a",
};

function guestSvg(kind: "bunny" | "bird" | "hedgehog") {
  if (kind === "bunny")
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="26" ry="8" fill="#6a3a2840"/><ellipse cx="44" cy="34" rx="10" ry="24" fill="#fff6ea" stroke="#c9844a" stroke-width="3"/><ellipse cx="76" cy="34" rx="10" ry="24" fill="#fff6ea" stroke="#c9844a" stroke-width="3"/><circle cx="60" cy="70" r="30" fill="#fffaf2" stroke="#c9844a" stroke-width="3"/><circle cx="50" cy="68" r="4" fill="#3a2420"/><circle cx="70" cy="68" r="4" fill="#3a2420"/><ellipse cx="60" cy="80" rx="6" ry="4" fill="#f2b3c0"/></svg>`;
  if (kind === "bird")
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="22" ry="7" fill="#6a3a2840"/><ellipse cx="62" cy="68" rx="28" ry="22" fill="#f0c36a" stroke="#c9844a" stroke-width="3"/><circle cx="78" cy="56" r="14" fill="#ffe7b0" stroke="#c9844a" stroke-width="3"/><circle cx="82" cy="54" r="3" fill="#3a2420"/><path d="M90 58 l12 4 -12 4z" fill="#e38aa0"/><path d="M40 70 q-16 4 -18 16" fill="#f0a15a"/></svg>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="108" rx="28" ry="8" fill="#6a3a2840"/><ellipse cx="62" cy="72" rx="32" ry="24" fill="#c9844a" stroke="#8a4d32" stroke-width="3"/><path d="M34 70 l-8 -16 14 8 6 -18 10 16 10 -18 8 16 12 -10 -4 18" fill="#8a4d32"/><circle cx="78" cy="70" r="4" fill="#3a2420"/><ellipse cx="86" cy="78" rx="5" ry="4" fill="#f2b3c0"/></svg>`;
}

export function paintHero(
  target: HTMLElement,
  look: Character,
  wearing: readonly Keepsake[],
) {
  target.innerHTML = `${characterArt(look, wearing)}<span class="pal">${companionArt(look.companion)}</span>`;
  void tintFigures(target, look);
}

export function fillAtelierChoices(
  look: Character,
  onHair: (hair: Hair) => void,
  onHairColor: (hairColor: HairColor) => void,
  onEyeColor: (eyeColor: EyeColor) => void,
  onOutfit: (outfit: Outfit) => void,
  onFriend: (companion: Companion) => void,
) {
  const hairRow = document.querySelector("#hair-row")!;
  const hairColorRow = document.querySelector("#hair-color-row")!;
  const eyeColorRow = document.querySelector("#eye-color-row")!;
  const outfitRow = document.querySelector("#outfit-row")!;
  const friendRow = document.querySelector("#friend-row")!;
  hairRow.replaceChildren(
    ...hairs.map((hair) => {
      const button = document.createElement("button");
      button.className = "choice-tile";
      button.dataset["hair"] = hair;
      button.setAttribute("aria-label", hairLabel[hair]);
      button.setAttribute("aria-pressed", String(look.hair === hair));
      button.innerHTML = `<span class="choice-art">${hairChoiceArt(hair)}</span>`;
      button.addEventListener("click", () => onHair(hair));
      return button;
    }),
  );
  void tintFigures(hairRow as HTMLElement, look);
  hairColorRow.replaceChildren(
    ...hairColors.map((hairColor) => {
      const button = document.createElement("button");
      button.className = "swatch";
      button.dataset["hairColor"] = hairColor;
      button.style.setProperty("--swatch", hairColorSwatch[hairColor]);
      button.setAttribute("aria-label", hairColorLabel[hairColor]);
      button.setAttribute("aria-pressed", String(look.hairColor === hairColor));
      button.innerHTML = `<span class="swatch-dot"></span>`;
      button.addEventListener("click", () => onHairColor(hairColor));
      return button;
    }),
  );
  eyeColorRow.replaceChildren(
    ...eyeColors.map((eyeColor) => {
      const button = document.createElement("button");
      button.className = "swatch";
      button.dataset["eyeColor"] = eyeColor;
      button.style.setProperty("--swatch", eyeColorSwatch[eyeColor]);
      button.setAttribute("aria-label", eyeColorLabel[eyeColor]);
      button.setAttribute("aria-pressed", String(look.eyeColor === eyeColor));
      button.innerHTML = `<span class="swatch-dot"></span>`;
      button.addEventListener("click", () => onEyeColor(eyeColor));
      return button;
    }),
  );
  outfitRow.replaceChildren(
    ...outfits.map((outfit) => {
      const button = document.createElement("button");
      button.className = "choice-tile";
      button.dataset["outfit"] = outfit;
      button.setAttribute("aria-label", outfitLabel[outfit]);
      button.setAttribute("aria-pressed", String(look.outfit === outfit));
      button.innerHTML = `<span class="choice-art">${outfitChoiceArt(outfit)}</span>`;
      button.addEventListener("click", () => onOutfit(outfit));
      return button;
    }),
  );
  friendRow.replaceChildren(
    ...companions.map((companion) => {
      const button = document.createElement("button");
      button.className = "choice-tile";
      button.dataset["companion"] = companion;
      button.setAttribute("aria-label", friendLabel[companion]);
      button.setAttribute("aria-pressed", String(look.companion === companion));
      button.innerHTML = `<span class="choice-art">${companionArt(companion)}</span>`;
      button.addEventListener("click", () => onFriend(companion));
      return button;
    }),
  );
}

export function fillKeepsakes(
  save: Save,
  onToggle: (keepsake: Keepsake) => void,
) {
  const row = document.querySelector("#keep-row")!;
  if (!save.keepsakes.length) {
    row.innerHTML = `<p>Pamiątki pojawią się, gdy ukończysz trzy różne zamówienia albo trzy parowary piętrowe.</p>`;
    return;
  }
  row.replaceChildren(
    ...keepsakes
      .filter((item) => save.keepsakes.includes(item))
      .map((item) => {
        const button = document.createElement("button");
        button.className = "keep-tile";
        button.dataset["keep"] = item;
        button.setAttribute("aria-label", keepsakeCopy[item].name);
        button.setAttribute("aria-pressed", String(save.wearing.includes(item)));
        button.innerHTML = `<span class="keep-art">${keepsakeArt(item)}</span>`;
        button.addEventListener("click", () => onToggle(item));
        return button;
      }),
  );
}

export function paintGuests() {
  const kinds = ["bunny", "bird", "hedgehog"] as const;
  document.querySelectorAll<HTMLElement>(".guest").forEach((guest, i) => {
    const kind = kinds[i];
    if (kind) guest.innerHTML = guestSvg(kind);
  });
}

export function showGiftArt(kinds: readonly Keepsake[]) {
  const row = document.querySelector("#gift-keep")!;
  row.innerHTML = kinds
    .map(
      (kind) =>
        `<figure class="gift-keep-card"><span class="keep-art gift-keep-art">${keepsakeArt(kind)}</span><figcaption>${keepsakeCopy[kind].name}</figcaption></figure>`,
    )
    .join("");
}
