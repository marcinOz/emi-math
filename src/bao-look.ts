import type { Flavor } from "./missions";

export type BaoLook = Readonly<{
  shadow: string;
  mid: string;
  light: string;
  highlight: string;
  pleat: string;
  bounce: string;
  face: string;
  glaze: string;
  topping: string;
  speck: string;
  leafDark: string;
  leafLight: string;
  leafRim: string;
  leafVein: string;
}>;

export const baoLooks: Record<Flavor, BaoLook> = {
  mango: {
    shadow: "#d4891c",
    mid: "#f0b43a",
    light: "#ffd56a",
    highlight: "#fff1b0",
    pleat: "#e08a12",
    bounce: "#ffe08a",
    face: "#fff4c4",
    glaze: "#ffb347d0",
    topping: "#ff8a2a",
    speck: "#ffe08a",
    leafDark: "#0d6a34",
    leafLight: "#2fbf45",
    leafRim: "#fff6d4",
    leafVein: "#d8f56a",
  },
  berry: {
    shadow: "#7a5aa8",
    mid: "#b394d4",
    light: "#d8c4ee",
    highlight: "#f3e9ff",
    pleat: "#6d4a9a",
    bounce: "#ead8f8",
    face: "#f6eeff",
    glaze: "#8d6ad4cc",
    topping: "#5a3d9a",
    speck: "#d7c4f4",
    leafDark: "#0d6a34",
    leafLight: "#2fbf45",
    leafRim: "#fff6d4",
    leafVein: "#d8f56a",
  },
  matcha: {
    shadow: "#6a9a3e",
    mid: "#a8cc72",
    light: "#d4e8a8",
    highlight: "#f1f8dc",
    pleat: "#5a8a32",
    bounce: "#e4f0bc",
    face: "#f3f8e0",
    glaze: "#7fb356cc",
    topping: "#3f7a2c",
    speck: "#d7efb0",
    leafDark: "#064e28",
    leafLight: "#1a9a3c",
    leafRim: "#fff8dc",
    leafVein: "#c8f06a",
  },
};

export function baoLook(flavor: Flavor): BaoLook {
  return baoLooks[flavor];
}

export function flavorChipName(flavor: Flavor): string {
  if (flavor === "berry") return "Jagody";
  if (flavor === "matcha") return "Matcha";
  return "Mango";
}
