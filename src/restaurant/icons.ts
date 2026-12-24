import type { Flavor } from "./model.ts";

const ink = "#432D51";
const shell = (body: string, size: number) =>
  `<svg style="width:${size}px;height:${size}px;stroke:none;stroke-width:1" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">${body}</svg>`;
const gleam = `<path d="M17 23c2-7 8-11 15-12" stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
const face = (y = 36) =>
  `<ellipse cx="25" cy="${y}" rx="1.7" ry="2.3" fill="${ink}"/><ellipse cx="39" cy="${y}" rx="1.7" ry="2.3" fill="${ink}"/><path d="M28 42q4 4 8 0" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><ellipse cx="19" cy="41" rx="3" ry="1.8" fill="#ff647c" opacity=".55"/><ellipse cx="45" cy="41" rx="3" ry="1.8" fill="#ff647c" opacity=".55"/>`;
const bao = (color: string, extra = "") =>
  `<ellipse cx="32" cy="51" rx="22" ry="7" fill="${ink}" opacity=".12"/><path d="M11 35c0-14 9-24 21-24s21 10 21 24c0 12-9 20-21 20S11 47 11 35Z" fill="${color}" stroke="${ink}" stroke-width="2.5"/><path d="M17 35c0-10 6-17 15-17s15 7 15 17c0 8-7 14-15 14s-15-6-15-14Z" fill="#fff8ec" opacity=".18"/>${gleam}${face()}${extra}`;
const baoColors: Record<Flavor, string> = { mango: "#f6bd35", blueberry: "#9274db", matcha: "#80bd51" };
const rawBaoColors: Record<Flavor, string> = { mango: "#efd7a7", blueberry: "#cbbddd", matcha: "#c8dcb3" };
const sleepyFace = `<path d="M21 37q4-5 8 0m7 0q4-5 8 0" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/><path d="M29 43q3 2 6 0" fill="none" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
const joyfulFace = `<ellipse cx="25" cy="35" rx="1.8" ry="2.5" fill="${ink}"/><ellipse cx="39" cy="35" rx="1.8" ry="2.5" fill="${ink}"/><path d="M28 41q4 5 8 0" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><ellipse cx="19" cy="41" rx="3.4" ry="2" fill="#f07886" opacity=".7"/><ellipse cx="45" cy="41" rx="3.4" ry="2" fill="#f07886" opacity=".7"/>`;
const flavorTopping = (flavor: Flavor): string => flavor === "mango"
    ? `<path d="M32 14q-1-9 8-11 2 8-8 11Z" fill="#5ebd73" stroke="${ink}" stroke-width="1.5"/>`
    : flavor === "blueberry"
      ? `<circle cx="49" cy="17" r="6" fill="#6750b1" stroke="${ink}" stroke-width="1.5"/><circle cx="54" cy="25" r="5" fill="#8068c9" stroke="${ink}" stroke-width="1.5"/><path d="m47 14 2 2 2-2m1 9 2 2 2-2" fill="none" stroke="#ddd1ff" stroke-width="1.3"/>`
      : `<path d="M38 16q5-10 14-7-2 9-14 7Zm-2 1Q29 8 22 13q5 8 14 6Z" fill="#67bd72" stroke="${ink}" stroke-width="1.5"/><path d="m36 17 10-7m-10 7-8-4" stroke="#d8f4b0" stroke-width="1.2"/>`;
/** Flavor-specific bao artwork; raw buns rest flat and sleepy, cooked buns puff up with a happy face. */
export function baoIcon(flavor: Flavor, cooked: boolean, size: number): string {
  const color = cooked ? baoColors[flavor] : rawBaoColors[flavor];
  const shape = cooked
    ? `<ellipse cx="32" cy="53" rx="23" ry="6" fill="#432d51" opacity=".13"/><path d="M10 38c0-16 9-27 22-27s22 11 22 27c0 12-9 18-22 18S10 50 10 38Z" fill="${color}" stroke="${ink}" stroke-width="2.5"/><path d="M16 37c0-11 7-19 16-19s16 8 16 19c0 8-7 13-16 13s-16-5-16-13Z" fill="#fff8ec" opacity=".13"/><path d="M18 29q4-11 13-12" stroke="#fff8ec" stroke-width="4" stroke-linecap="round" opacity=".82"/>${joyfulFace}`
    : `<ellipse cx="32" cy="52" rx="24" ry="5" fill="#432d51" opacity=".1"/><path d="M8 40q0-12 11-15 2-12 13-12t13 12q11 3 11 15 0 12-24 12T8 40Z" fill="${color}" stroke="${ink}" stroke-width="2.5"/><path d="M13 38q3-10 10-10 2-9 9-9t9 9q7 0 10 10" fill="none" stroke="#fff8ec" stroke-width="2" opacity=".65"/><path d="M16 39q4-3 8 0m16 0q4-3 8 0" fill="none" stroke="#b78c7d" stroke-width="1.3" opacity=".45"/>${sleepyFace}`;

  return shell(`${shape}${flavorTopping(flavor)}`, Math.max(1, Math.round(size)));
}
const icons: Record<string, (s: number) => string> = {
  mango: (s) => shell(bao(baoColors.mango, flavorTopping("mango")), s),
  blueberry: (s) => shell(bao(baoColors.blueberry, flavorTopping("blueberry")), s),
  matcha: (s) => shell(bao(baoColors.matcha, flavorTopping("matcha")), s),
  panda: (s) =>
    shell(
      `<circle cx="32" cy="32" r="25" fill="#fff8ec" stroke="${ink}" stroke-width="2.5"/><ellipse cx="21" cy="29" rx="7" ry="9" fill="${ink}" transform="rotate(-25 21 29)"/><ellipse cx="43" cy="29" rx="7" ry="9" fill="${ink}" transform="rotate(25 43 29)"/><circle cx="23" cy="31" r="2" fill="#fff8ec"/><circle cx="41" cy="31" r="2" fill="#fff8ec"/><ellipse cx="32" cy="38" rx="3" ry="2" fill="${ink}"/><path d="M28 42q4 4 8 0" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><ellipse cx="14" cy="39" rx="4" ry="2" fill="#ff647c" opacity=".55"/><ellipse cx="50" cy="39" rx="4" ry="2" fill="#ff647c" opacity=".55"/><circle cx="17" cy="10" r="6" fill="${ink}"/><circle cx="47" cy="10" r="6" fill="${ink}"/>`,
      s,
    ),
  kitten: (s) =>
    shell(
      `<path d="M12 25 10 8l15 9q7-3 14 0l15-9-2 17c4 5 5 11 3 17-3 9-12 13-22 13s-19-4-22-13c-2-6-1-12 1-17Z" fill="#ffccbd" stroke="${ink}" stroke-width="2.5"/><path d="m15 17 8 4-7 5Zm34 0-8 4 7 5Z" fill="#ff647c"/><ellipse cx="24" cy="34" rx="2" ry="3" fill="${ink}"/><ellipse cx="40" cy="34" rx="2" ry="3" fill="${ink}"/><path d="m29 40 3 2 3-2m-3 2q-2 5-6 2m6-2q2 5 6 2" stroke="${ink}" stroke-width="2" stroke-linecap="round"/><ellipse cx="17" cy="39" rx="3" ry="2" fill="#ff647c"/><ellipse cx="47" cy="39" rx="3" ry="2" fill="#ff647c"/>`,
      s,
    ),
  steamer: (s) =>
    shell(
      `<ellipse cx="32" cy="50" rx="25" ry="7" fill="#b77855" stroke="${ink}" stroke-width="2"/><path d="M8 31h48v13c0 7-10 11-24 11S8 51 8 44Z" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><path d="M8 30c0-8 10-13 24-13s24 5 24 13-10 13-24 13S8 38 8 30Z" fill="#e9a75b" stroke="${ink}" stroke-width="2.5"/><path d="M18 28q2-8 9-8m3-4v-5m10 5q0-5 4-7" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="31" r="2" fill="#fff8ec"/>`,
      s,
    ),
  packing: (s) =>
    shell(
      `<path d="M8 20 32 8l24 12v28L32 60 8 48Z" fill="#fff8ec" stroke="${ink}" stroke-width="2.5"/><path d="M8 20l24 13 24-13M32 33v27" stroke="${ink}" stroke-width="2.5"/><path d="m19 25 13 7 13-7v14L32 46 19 39Z" fill="#ff647c"/><path d="M23 32c0-4 3-7 7-7 4 0 7 3 7 7v7H23Z" fill="#ffcc42"/>`,
      s,
    ),
  counter: (s) =>
    shell(
      `<path d="M9 24h46v31H9Z" fill="#ff647c" stroke="${ink}" stroke-width="2.5"/><path d="M6 22q0-4 5-4h42q5 0 5 4v7H6Z" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><rect x="14" y="34" width="18" height="12" rx="3" fill="#35c9da" stroke="${ink}" stroke-width="2"/><path d="M38 37h10m-10 6h7" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/><circle cx="46" cy="15" r="8" fill="#fff8ec" stroke="${ink}" stroke-width="2"/><path d="M46 10v10m-3-7h4q3 0 0 3h-4" stroke="#ffaa26" stroke-width="2"/>`,
      s,
    ),
  coin: (s) =>
    shell(
      `<circle cx="32" cy="32" r="24" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><circle cx="32" cy="32" r="17" fill="#ffdf70" stroke="#ff9e26" stroke-width="2"/><path d="M38 23q-2-3-6-3-6 0-6 5 0 4 6 5t6 5q0 5-6 5-4 0-7-3m7-21v25" stroke="#c77826" stroke-width="3" stroke-linecap="round"/>${gleam}`,
      s,
    ),
  hand: (s) =>
    shell(
      `<path d="M21 53V34q0-4 4-4t4 4V18q0-4 4-4t4 4v14-7q0-4 4-4t4 4v9-5q0-4 4-4t4 4v14q0 13-13 13H31q-7 0-10-7Z" fill="#ffccbd" stroke="${ink}" stroke-width="2.5"/><path d="M8 19q5-7 11 0m-9-8 2-4m10 9 4-3" stroke="#ff647c" stroke-width="2.5" stroke-linecap="round"/><circle cx="13" cy="25" r="2" fill="#ffcc42"/>`,
      s,
    ),
  hint: (s) =>
    shell(
      `<path d="M32 8a17 17 0 0 0-10 31v6h20v-6A17 17 0 0 0 32 8Z" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><path d="M24 50h16m-13 5h10M32 17v13m-5-7 5 7 5-7" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="m17 14-3-3m33 3 3-3" stroke="#ff647c" stroke-width="3" stroke-linecap="round"/>`,
      s,
    ),
  undo: (s) =>
    shell(
      `<path d="M19 24H8l11-11" stroke="#35c9da" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 24h23a15 15 0 1 1-13 22" stroke="${ink}" stroke-width="5" stroke-linecap="round"/>`,
      s,
    ),
  check: (s) =>
    shell(
      `<circle cx="32" cy="32" r="25" fill="#63d69a" stroke="${ink}" stroke-width="2.5"/><path d="m18 32 9 9 20-21" stroke="#fff8ec" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
      s,
    ),
  home: (s) =>
    shell(
      `<path d="m6 29 26-21 26 21" stroke="${ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 27v27h38V27L32 12Z" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><path d="M27 54V38h11v16" fill="#ff647c" stroke="${ink}" stroke-width="2.5"/><rect x="17" y="34" width="7" height="8" rx="2" fill="#35c9da"/>`,
      s,
    ),
  sound: (s) =>
    shell(
      `<path d="M9 26h10l13-11v34L19 38H9Z" fill="#35c9da" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M39 24q9 8 0 16m5-23q17 15 0 30" stroke="#ff647c" stroke-width="3" stroke-linecap="round"/>`,
      s,
    ),
  mute: (s) =>
    shell(
      `<path d="M9 26h10l13-11v34L19 38H9Z" fill="#35c9da" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="m40 25 14 14m0-14L40 39" stroke="#ff647c" stroke-width="4" stroke-linecap="round"/>`,
      s,
    ),
  close: (s) =>
    shell(
      `<circle cx="32" cy="32" r="25" fill="#ff647c" stroke="${ink}" stroke-width="2.5"/><path d="m22 22 20 20m0-20L22 42" stroke="#fff8ec" stroke-width="5" stroke-linecap="round"/>`,
      s,
    ),
  tray: (s) =>
    shell(
      `<path d="M7 34h50l-5 18H12Z" fill="#35c9da" stroke="${ink}" stroke-width="2.5"/><path d="M11 33q3-13 10-13t10 13m2 0q3-13 10-13t10 13" fill="#ffcc42" stroke="${ink}" stroke-width="2.5"/><path d="M16 43h32" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,
      s,
    ),
  heart: (s) =>
    shell(
      `<path d="M32 53 10 32C-2 18 17 5 29 18l3 4 4-4C48 5 66 18 54 32Z" fill="#ff647c" stroke="${ink}" stroke-width="2.5"/><path d="M18 22q2-5 7-4" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,
      s,
    ),
  plus: (s) =>
    shell(
      `<circle cx="32" cy="32" r="25" fill="#63d69a" stroke="${ink}" stroke-width="2.5"/><path d="M32 18v28M18 32h28" stroke="#fff8ec" stroke-width="6" stroke-linecap="round"/>`,
      s,
    ),
  star: (s) =>
    shell(
      `<path d="m32 5 7 18 19 1-15 12 5 20-16-11-16 11 5-20L6 24l19-1Z" fill="#ffcc42" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="m31 15 3 9" stroke="#fff8ec" stroke-width="3" stroke-linecap="round"/>`,
      s,
    ),
};

/** Return a self contained, decorative inline SVG for the restaurant UI. */
export function icon(name: string, size = 40): string {
  return (
    icons[name]?.(Math.max(1, Math.round(size))) ??
    shell(
      `<circle cx="32" cy="32" r="24" fill="#fff8ec" stroke="${ink}" stroke-width="3"/><path d="M21 22h22v20H21z" stroke="#ff647c" stroke-width="3"/><path d="m22 23 10 9 10-9" stroke="#35c9da" stroke-width="3"/>`,
      Math.max(1, Math.round(size)),
    )
  );
}
