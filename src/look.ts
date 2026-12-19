import type { Character, Companion, Hair, Keepsake, Outfit } from "./festival";

const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.webp`;

function img(name: string, className: string) {
  return `<img class="${className}" src="${art(name)}" alt="" draggable="false" />`;
}

export function companionArt(kind: Companion) {
  return img(`pal-${kind}`, "pal-art");
}

export function characterArt(
  look: Character,
  wearing: readonly Keepsake[] = [],
) {
  const layers = wearing
    .map((item) => img(`keep-${item}`, `wear wear-${item}`))
    .join("");
  return `<span class="emi-figure" data-hair="${look.hair}">${img(
    `emi-${look.hair}-${look.outfit}`,
    "emi-art",
  )}${layers}</span>`;
}

export function hairChoiceArt(hair: Hair) {
  return img(`hair-${hair}`, "choice-img");
}

export function outfitChoiceArt(outfit: Outfit) {
  return img(`outfit-${outfit}`, "choice-img");
}

export function keepsakeArt(kind: Keepsake) {
  return img(`keep-${kind}`, "keep-img");
}
