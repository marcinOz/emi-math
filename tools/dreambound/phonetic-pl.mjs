/** TTS-only respelling. Captions keep the correct Polish spelling. */
const L = "\u0142"; // ł
const forms = [
  [`źród${L}ami`, `źrud${L}ami`],
  [`Źród${L}ami`, `Źrud${L}ami`],
  [`źród${L}ach`, `źrud${L}ach`],
  [`Źród${L}ach`, `Źrud${L}ach`],
  [`źród${L}em`, `źrud${L}em`],
  [`Źród${L}em`, `Źrud${L}em`],
  [`źród${L}a`, `źrud${L}a`],
  [`Źród${L}a`, `Źrud${L}a`],
  [`źród${L}e`, `źrud${L}e`],
  [`Źród${L}e`, `Źrud${L}e`],
  [`źróde${L}`, `źrude${L}`],
  [`Źróde${L}`, `Źrude${L}`],
  [`źród${L}o`, `źrud${L}o`],
  [`Źród${L}o`, `Źrud${L}o`],
];

export function mentionsZrodlo(text) {
  return /[źŹ]r[óu]d/.test(text);
}

export function phoneticPl(text) {
  // Some existing captions wrote the locative with ASCII l instead of ł.
  let spoken = text
    .replaceAll("źródle", `źród${L}e`)
    .replaceAll("Źródle", `Źród${L}e`);
  for (const [from, to] of forms) spoken = spoken.replaceAll(from, to);
  return spoken;
}
