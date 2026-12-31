import { checkStoredBook, hasAnySave, parseBook } from "./saves.ts";

export type Entry = { raw: string; time: number };
export function checked(raw: string) {
  checkStoredBook(raw);
  const book = parseBook(raw);
  if (!book || !hasAnySave(book)) throw Error("Brak zapisu");
  return book;
}
export function content(raw: string) {
  const book = checked(raw);
  return JSON.stringify(book.slots, (key, v) =>
    key === "lastPlayed" ? undefined : v,
  );
}
export function advance(entries: Entry[], raw: string, time = Date.now()) {
  const value = content(raw);
  if (entries[0] && content(entries[0].raw) === value) return entries;
  return [{ raw, time }, ...entries.slice(0, 2)];
}
const encoder = new TextEncoder();
const hex = (bytes: ArrayBuffer) =>
  Array.from(new Uint8Array(bytes), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
export async function digest(text: string) {
  return hex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}
export function generateCode() {
  return hex(crypto.getRandomValues(new Uint8Array(16)).buffer)
    .toUpperCase()
    .match(/.{4}/g)!
    .join("-");
}
export async function vault(input: string) {
  const code = input.replace(/[-\s]/g, "").toUpperCase();
  if (!/^[A-F0-9]{32}$/.test(code)) throw Error("Kod");
  const proof = await digest("proof:" + code);
  const id = await digest(proof);
  const key = await crypto.subtle.importKey(
    "raw",
    await crypto.subtle.digest("SHA-256", encoder.encode("key:" + code)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const algorithm = (iv: Uint8Array<ArrayBuffer>, revision: number) => ({
    name: "AES-GCM",
    iv,
    additionalData: encoder.encode(String(revision)),
  });
  return {
    proof,
    id,
    async seal(entries: Entry[], revision: number) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const body = await crypto.subtle.encrypt(
        algorithm(iv, revision),
        key,
        encoder.encode(JSON.stringify(entries)),
      );
      const bytes = new Uint8Array(12 + body.byteLength);
      bytes.set(iv);
      bytes.set(new Uint8Array(body), 12);
      return bytes;
    },
    async open(bytes: Uint8Array, revision: number): Promise<Entry[]> {
      const data = await crypto.subtle.decrypt(
        algorithm(bytes.slice(0, 12), revision),
        key,
        bytes.slice(12),
      );
      const entries = JSON.parse(new TextDecoder().decode(data));
      if (!Array.isArray(entries) || !entries.length || entries.length > 3)
        throw Error("Historia");
      for (const entry of entries) {
        if (!Number.isFinite(entry.time)) throw Error("Data");
        checked(entry.raw);
      }
      return entries;
    },
  };
}
