// Run on macOS with the Polish Zosia voice and ffmpeg installed.
import { execFileSync } from "node:child_process";
import { mkdtempSync, statSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { nightLines, nightCues } from "../../src/dreambound/night-lines.ts";
const dir = mkdtempSync(join(tmpdir(), "dreambound-"));
const input = join(dir, "clip.aiff");
for (const [id, text] of Object.entries({ ...nightLines, ...nightCues })) {
  execFileSync("say", ["-v", "Zosia", "-r", "158", "-o", input, text]);
  if (statSync(input).size <= 4096) throw Error("Empty recording for " + id);
  execFileSync("ffmpeg", [
    "-loglevel",
    "error",
    "-y",
    "-i",
    input,
    "-b:a",
    "64k",
    "public/dreambound/pl/" + id + ".mp3",
  ]);
  unlinkSync(input);
}
rmdirSync(dir);
