import {
  advance,
  checked,
  content,
  digest,
  generateCode,
  type Entry,
} from "./history.ts";
import {
  SLOTS_STORE,
  lastWriteSucceeded,
  writeBook,
  hasAnySave,
  parseBook,
} from "./saves.ts";

const META = "kuchnia-bao:cloud-v1";
const ORIGINAL = META + ":original";
const UNDO = META + ":undo";
type Meta = { code: string; revision: number; fingerprint: string };
function put(key: string, value: string) {
  localStorage.setItem(key, value);
  if (localStorage.getItem(key) !== value) throw Error("Brak miejsca");
}
function meta(): Meta | null {
  return JSON.parse(localStorage.getItem(META) ?? "null");
}
function current() {
  const raw = localStorage.getItem(SLOTS_STORE);
  if (!raw) return null;
  const book = parseBook(raw);
  if (!book) throw Error("Zapis");
  return hasAnySave(book) ? raw : null;
}
async function remote(code: string) {
  return (await import("./cloud.ts")).fetchHistory(code);
}
export function setupBackup() {
  const el = <T extends HTMLElement = HTMLElement>(id: string) =>
    document.querySelector<T>("#backup" + id)!;
  const dialog = el<HTMLDialogElement>("");
  const status = el("-status"),
    message = el("-message"),
    list = el("-list");
  const input = el<HTMLInputElement>("-input"),
    code = el<HTMLInputElement>("-code");
  const enabled = ["emi-math.web.app", "emi-math.firebaseapp.com"].includes(
    location.hostname,
  );
  let busy = false,
    timer = 0;
  let session: string | null = null;
  function showCode() {
    code.value = meta()?.code ?? "";
    el("-current").hidden = !code.value;
    el("-undo").hidden = !localStorage.getItem(UNDO);
    el("-original").hidden = !localStorage.getItem(ORIGINAL);
  }
  function schedule(delay = 15000) {
    if (!timer)
      timer = window.setTimeout(() => {
        timer = 0;
        void sync();
      }, delay);
  }
  function display(entries: Entry[], key: string, revision: number) {
    list.replaceChildren();
    message.textContent = entries.length
      ? "Wybierz wersję do przywrócenia."
      : "Nie znaleziono kopii.";
    for (const entry of entries) {
      const button = document.createElement("button");
      const summary = checked(entry.raw)
        .slots.map((s, i) =>
          s
            ? "Zapis " +
              (i + 1) +
              " · wygrane wyspy: " +
              (s.dreamboundCampaign?.defeated.length ?? 0) +
              " · zamówienia: " +
              s.completed.length
            : "",
        )
        .filter(Boolean);
      button.textContent =
        new Date(entry.time).toLocaleString("pl-PL") +
        " — " +
        summary.join(" / ");
      button.onclick = () =>
        restore(entry.raw, { code: key, revision, fingerprint: "" });
      list.append(button);
    }
  }
  function restore(raw: string, target: Meta | null) {
    if (busy) return;
    try {
      const book = checked(raw);
      if (
        !confirm(
          "Zastąpić wszystkie trzy miejsca wybraną kopią? Obecny stan zostanie zachowany na tym urządzeniu do następnego odzyskania.",
        )
      )
        return;
      const previous = current(),
        old = meta();
      if (previous) put(UNDO, JSON.stringify({ raw: previous, meta: old }));
      if (target) put(META, JSON.stringify({ ...target, fingerprint: "" }));
      writeBook(book);
      if (!lastWriteSucceeded()) {
        if (old) put(META, JSON.stringify(old));
        else localStorage.removeItem(META);
        throw Error("Zapis");
      }
      location.reload();
    } catch {
      message.textContent =
        "Nie udało się bezpiecznie przywrócić zapisu. Sprawdź wolne miejsce.";
    }
  }
  async function sync(force = false) {
    if (busy) {
      schedule();
      return;
    }
    busy = true;
    try {
      const raw = current();
      let state = meta();
      if (!enabled) {
        status.textContent =
          "Kopie online działają na stronie emi-math.web.app.";
        return;
      }
      if (!raw && !state) {
        status.textContent = "Pierwsza kopia powstanie po rozpoczęciu gry.";
        return;
      }
      const fingerprint = raw ? await digest(content(raw)) : "";
      if (meta()?.code !== state?.code) throw Error("Zmieniono kod");
      if (!state) {
        state = { code: generateCode(), revision: 0, fingerprint: "" };
        put(META, JSON.stringify(state));
      }
      if (session && session !== state.code) throw Error("Zmieniono kod");
      session = state.code;
      showCode();
      if (
        !force &&
        state.fingerprint === fingerprint &&
        state.revision &&
        raw
      ) {
        status.textContent = "Ostatnia kopia potwierdzona.";
        return;
      }
      status.textContent = "Sprawdzam kopię…";
      const history = await remote(state.code);
      if (meta()?.code !== state.code) throw Error("Kod");
      const same =
        raw &&
        history.entries[0] &&
        content(history.entries[0].raw) === content(raw);
      if (!raw || (history.revision !== state.revision && !same)) {
        status.textContent =
          "W chmurze jest inny zapis. Wybierz kopię poniżej. Nic nie nadpisano.";
        display(history.entries, state.code, history.revision);
        return;
      }
      const claim = !state.fingerprint;
      const revision = await history.publish(raw, claim);
      if (meta()?.code !== state.code) throw Error("Kod");
      put(META, JSON.stringify({ code: state.code, revision, fingerprint }));
      status.textContent = "Kopia w chmurze jest aktualna.";
      if (dialog.open) {
        display(advance(history.entries, raw), state.code, revision);
      }
    } catch {
      status.textContent =
        "Brak potwierdzenia kopii. Zachowaj dane urządzenia i spróbuj ponownie.";
      if (navigator.onLine && !document.hidden) schedule(300000);
    } finally {
      busy = false;
    }
  }
  el("-open").onclick = () => {
    list.replaceChildren();
    message.textContent = "";
    input.value = "";
    dialog.showModal();
    try {
      showCode();
    } catch {
      status.textContent = "Pamięć urządzenia jest niedostępna.";
    }
    void sync(true);
  };
  el("-close").onclick = () => dialog.close();
  el("-sync").onclick = () => void sync(true);
  el("-copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.value);
      el("-copy").textContent = "Skopiowano";
    } catch {
      code.select();
      message.textContent = "Skopiuj zaznaczony kod.";
    }
  };
  el("-find").onclick = async () => {
    if (!enabled || busy) {
      message.textContent = "Poczekaj na zakończenie synchronizacji.";
      return;
    }
    busy = true;
    list.replaceChildren();
    message.textContent = "Szukam kopii…";
    try {
      const key = input.value.trim();
      const h = await remote(key);
      display(h.entries, key, h.revision);
    } catch {
      message.textContent = "Sprawdź kod i połączenie z internetem.";
    } finally {
      busy = false;
    }
  };
  el("-original").onclick = () =>
    restore(localStorage.getItem(ORIGINAL)!, meta());
  el("-undo").onclick = () => {
    const undo = JSON.parse(localStorage.getItem(UNDO)!);
    restore(undo.raw, undo.meta);
  };
  window.addEventListener("book-saved", () => schedule());
  window.addEventListener("pagehide", () => {
    if (timer && !busy) void sync();
  });
  window.addEventListener("online", () => void sync());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && timer && !busy) void sync();
  });
  try {
    const raw = current();
    if (raw && !meta() && !localStorage.getItem(ORIGINAL)) {
      checked(raw);
      put(ORIGINAL, raw);
    }
    void sync();
  } catch {
    status.textContent = "Nie można zabezpieczyć zapisu lokalnego.";
  }
}
