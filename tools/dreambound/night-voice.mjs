// Generate Dreambound Polish clips with Piper pl_PL-gosia-medium and FFmpeg.
// Usage:
//   node --experimental-strip-types tools/dreambound/night-voice.mjs /path/to/pl_PL-gosia-medium.onnx
//   node --experimental-strip-types tools/dreambound/night-voice.mjs /path/to/pl_PL-gosia-medium.onnx --missing
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { extraLines, newLines } from "../../src/dreambound/card-lines.ts";
import { lessons } from "../../src/dreambound/lessons.ts";
import {
  nightCues,
  nightLines,
  twistLines,
} from "../../src/dreambound/night-lines.ts";
import { mentionsZrodlo, phoneticPl } from "./phonetic-pl.mjs";

const model = process.argv[2] || process.env.PIPER_MODEL;
if (!model) {
  throw new Error(
    "Pass the Piper model path: pl_PL-gosia-medium.onnx (with matching .onnx.json)",
  );
}

const missingOnly = process.argv.includes("--missing");
const spoken = {
  ...newLines,
  ...extraLines,
  ...nightLines,
  ...nightCues,
  ...twistLines,
  ...Object.fromEntries(
    Object.entries(lessons).map(([id, line]) => ["lesson-" + id, line]),
  ),
  frog: "Żaba. Dwa kryształki, dwa punkty mocy. Raz na turę może skoczyć na wolne miejsce przy sąsiednim źródle.",
  fox: "Lis. Trzy kryształki, dwa punkty mocy. Gdy wchodzi, dodaje po jednym punkcie mocy twoim pozostałym przyjaciołom przy tym źródle.",
  rounds:
    "Mecz trwa dziewięć rund. Po trzeciej i szóstej zdobywasz po punkcie za każde wygrane źródło. Po dziewiątej po dwa!",
};

const payload = {};
for (const [id, text] of Object.entries(spoken)) {
  const dest = "public/dreambound/pl/" + id + ".mp3";
  const needed =
    Object.hasOwn(extraLines, id) ||
    Object.hasOwn(twistLines, id) ||
    mentionsZrodlo(text) ||
    !existsSync(dest);
  if (!needed) continue;
  if (
    missingOnly &&
    existsSync(dest) &&
    !mentionsZrodlo(text) &&
    !Object.hasOwn(extraLines, id) &&
    !Object.hasOwn(twistLines, id)
  )
    continue;
  payload[id] = phoneticPl(text);
}

const dir = mkdtempSync(join(tmpdir(), "dreambound-voice-"));
const jsonPath = join(dir, "lines.json");
writeFileSync(jsonPath, JSON.stringify(payload));
execFileSync(
  "python3",
  ["tools/dreambound/piper-speak.py", model, jsonPath, "public/dreambound/pl"],
  { stdio: "inherit" },
);
rmSync(dir, { recursive: true, force: true });
console.log("Wrote", Object.keys(payload).length, "clips");
