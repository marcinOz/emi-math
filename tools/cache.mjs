import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { transformWithOxc } from "vite";

const out = process.argv[2];
if (out !== "dist" && out !== "dist-pages")
  throw new Error("Generate the service worker only in dist or dist-pages");

const licenses = [
  "three",
  "@fontsource-variable/nunito",
  "@fontsource/baloo-2",
].map((pkg) => readFileSync(`node_modules/${pkg}/LICENSE`, "utf8"));
writeFileSync(join(out, "licenses.txt"), licenses.join("\n\n"));
const source = "tools/sw.ts";
const { code: worker } = await transformWithOxc(
  readFileSync(source, "utf8"),
  source,
  { sourcemap: false, target: "es2022" },
);
const paths = readdirSync(out, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== "sw.js")
  .map((entry) =>
    relative(out, join(entry.parentPath, entry.name)).replaceAll("\\", "/"),
  )
  .sort();
const hash = createHash("sha256").update(worker);
for (const path of paths)
  hash.update(path).update(readFileSync(join(out, path)));
const version = hash.digest("hex").slice(0, 16);
writeFileSync(
  join(out, "sw.js"),
  `const version='${version}', files=${JSON.stringify(paths)};\n${worker}`,
);
console.log("Cache:", version, paths.length, "files");
