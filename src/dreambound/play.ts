import {
  CARDS,
  STARTER_DECK,
  createDuel,
  createTutorial,
  deckProblems,
  isValidDeck,
  type CardId,
  type State,
} from "./engine.ts";
import { effects } from "./guidance.ts";
import { speak, stopVoice, setMuted, isMuted } from "./narration.ts";
import { mountBoard } from "./board.ts";
import "./play.css";

const names: Record<CardId, string> = {
  bee: "Pszczoła",
  chicken: "Kurczak",
  rabbit: "Królik",
  frog: "Żaba",
  dragon: "Smok",
  panda: "Panda",
  fox: "Lis",
  bear: "Niedźwiedź",
  apple: "Jabłko",
  snowflake: "Śnieżynka",
  cake: "Tort",
  mirror: "Lustro",
};
const ids = Object.keys(CARDS) as CardId[];
const art: Record<CardId, number> = {
  bee: 0,
  chicken: 1,
  rabbit: 2,
  frog: 3,
  dragon: 4,
  panda: 5,
  fox: 6,
  bear: 7,
  apple: 0,
  snowflake: 1,
  cake: 2,
  mirror: 3,
};
const image = (id: CardId, index = art[id]) =>
  `<span class="dream-art ${CARDS[id].power === undefined ? "dream-art--spell" : ""}" style="background-position:${CARDS[id].power === undefined ? `${(index % 2) * 100}% ${Math.floor(index / 2) * 100}%` : `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%`}"></span>`;

export function createDreamboundPlay(
  root: HTMLElement,
  saved: State | null,
  savedDeck: CardId[] | null,
  saveDeck: (deck: CardId[]) => void,
  save: (state: State) => void,
  exit: () => void,
): () => void {
  const asset = (name: string) =>
    `url("${import.meta.env.BASE_URL}dreambound/${name}")`;
  root.style.setProperty("--dream-sky", asset("sky.webp"));
  root.style.setProperty("--dream-portraits", asset("portraits.webp"));
  root.style.setProperty("--dream-spells", asset("spells.webp"));
  let current = saved;
  let deck = isValidDeck(savedDeck) ? [...savedDeck] : [...STARTER_DECK];
  let draft = [...deck];
  let training = false;
  let unmount: (() => void) | null = null;
  let disposed = false;
  let type = "all",
    mana = "all";
  const clear = () => {
    stopVoice();
    unmount?.();
    unmount = null;
  };
  const start = (tutorial: boolean) => {
    clear();
    training = tutorial;
    const next = tutorial
      ? createTutorial()
      : createDuel(Math.floor(Math.random() * 0x100000000), deck);
    if (!training) {
      current = next;
      save(next);
    }
    board(next);
  };
  const board = (state: State) => {
    clear();
    root.replaceChildren();
    unmount = mountBoard(
      root,
      state,
      (next) => {
        if (!training) {
          current = next;
          save(next);
        }
      },
      menu,
      start,
    );
  };
  const shell = (title: string, content: string) =>
    `<section class="dream-menu"><div class="dream-menu__stars" aria-hidden="true">✦　 ·　 ✧　 ·　 ✦</div><div class="dream-menu__card dream-menu__card--wide"><p class="dream-menu__eyebrow">✧ Kraina snów ✧</p><h1>${title}</h1>${content}</div></section>`;
  function menu() {
    clear();
    if (disposed) return;
    root.innerHTML = shell(
      "Dreambound",
      `<p class="dream-menu__subtitle">Magiczny pojedynek w Krainie Snów</p><div class="dream-menu__portraits" aria-hidden="true"><i></i><span>✦</span><i></i></div><div class="dream-menu__actions dream-menu__actions--main"><button data-dream="resume" ${!current || current.phase === "finished" ? "hidden" : ""}>✦ Kontynuuj pojedynek</button><button data-dream="duels">⚔ Pojedynki</button><button data-dream="atlas">✧ Atlas kart</button><button data-dream="deck">▤ Moja talia</button><button data-dream="tutorial">☼ Nauka gry</button><button class="dream-menu__back" data-dream="back">← Wróć na wyspę</button></div>`,
    );
    root.querySelector<HTMLButtonElement>('[data-dream="resume"]')!.onclick =
      () => {
        if (current) {
          training = false;
          board(current);
        }
      };
    root.querySelector<HTMLButtonElement>('[data-dream="duels"]')!.onclick =
      duels;
    root.querySelector<HTMLButtonElement>('[data-dream="atlas"]')!.onclick =
      () => collection(false);
    root.querySelector<HTMLButtonElement>('[data-dream="deck"]')!.onclick =
      () => {
        draft = [...deck];
        collection(true);
      };
    root.querySelector<HTMLButtonElement>('[data-dream="tutorial"]')!.onclick =
      () => start(true);
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      () => {
        clear();
        exit();
      };
  }
  function duels() {
    clear();
    root.innerHTML = shell(
      "Pojedynki",
      `<div class="dream-opponent"><div class="dream-opponent__portrait" aria-hidden="true"></div><div><h2>Mimi</h2><p>Przyjazny pojedynek · 9 rund</p><p>Twoja talia: ${deck.length} kart</p></div></div><div class="dream-menu__actions"><button data-dream="fight">⚔ Rozpocznij pojedynek</button><button data-dream="edit">▤ Zmień talię</button><div class="dream-menu__confirm" hidden><p>Rozpocząć nowy pojedynek? Obecny pojedynek zostanie zastąpiony.</p><button data-dream="confirm">Tak, nowy pojedynek</button><button data-dream="cancel">Zachowaj obecny</button></div><button class="dream-menu__back" data-dream="back">← Powrót</button></div>`,
    );
    root.querySelector<HTMLButtonElement>('[data-dream="fight"]')!.onclick =
      () => {
        if (current && current.phase !== "finished")
          root.querySelector<HTMLElement>(".dream-menu__confirm")!.hidden =
            false;
        else start(false);
      };
    root.querySelector<HTMLButtonElement>('[data-dream="confirm"]')!.onclick =
      () => start(false);
    root.querySelector<HTMLButtonElement>('[data-dream="cancel"]')!.onclick =
      () => {
        root.querySelector<HTMLElement>(".dream-menu__confirm")!.hidden = true;
      };
    root.querySelector<HTMLButtonElement>('[data-dream="edit"]')!.onclick =
      () => {
        draft = [...deck];
        collection(true, true);
      };
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      menu;
  }
  function collection(edit: boolean, fromDuels = false) {
    const scrollTop = root.scrollTop;
    clear();
    const counts = (id: CardId) =>
      (edit ? draft : deck).filter((c) => c === id).length;
    const visible = ids.filter(
      (id) =>
        (type === "all" ||
          (type === "creature") === (CARDS[id].power !== undefined)) &&
        (mana === "all" || CARDS[id].cost === Number(mana)),
    );
    const problems = deckProblems(draft);
    root.innerHTML = shell(
      edit ? "Moja talia" : "Atlas kart",
      `<p class="dream-menu__subtitle">${edit ? `Ułóż 16 kart · ${draft.length}/16` : "Poznaj wszystkich przyjaciół i ich magię"}</p><div class="dream-filters"><label>Rodzaj <select data-filter="type"><option value="all">Wszystkie</option><option value="creature">Stworzenia</option><option value="spell">Zaklęcia</option></select></label><label>Mana <select data-filter="mana"><option value="all">Każda</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label></div>${edit ? `<div class="dream-chart" aria-label="Liczba kart według kosztu many">${[1, 2, 3, 4].map((n) => `<span>${n} ✦ <b>${draft.filter((id) => CARDS[id].cost === n).length}</b></span>`).join("")}</div>` : ""}<div class="dream-collection-layout ${edit ? "dream-collection-layout--edit" : ""}"><div class="dream-collection">${visible.map((id) => `<article class="dream-collection__card"><button class="dream-collection__inspect" data-inspect="${id}" aria-label="Obejrzyj kartę ${names[id]}">${image(id)}<strong>${names[id]}</strong><small>✦ ${CARDS[id].cost} ${CARDS[id].power !== undefined ? `· Moc ${CARDS[id].power}` : "· Zaklęcie"}</small><small>W talii: ${counts(id)}/2</small></button>${edit ? `<div class="dream-collection__controls"><button data-remove="${id}" ${counts(id) === 0 ? "disabled" : ""} aria-label="Usuń ${names[id]}">−</button><button data-add="${id}" ${counts(id) >= 2 || draft.length >= 16 ? "disabled" : ""} aria-label="Dodaj ${names[id]}">+</button></div>` : ""}</article>`).join("")}</div>${
        edit
          ? `<aside class="dream-deck-list"><h2>Twoja talia</h2><p>${draft.length} / 16 kart</p>${ids
              .filter((id) => counts(id))
              .map(
                (id) =>
                  `<div><span>${names[id]}</span><b>✦ ${CARDS[id].cost} · ${counts(id)}×</b></div>`,
              )
              .join("")}</aside>`
          : ""
      }</div>${edit ? `<div class="dream-validation" role="status">${problems.length ? problems.map((p) => `<p>${p}</p>`).join("") : "<p>✦ Talia jest gotowa do gry!</p>"}</div>` : ""}<div class="dream-menu__actions dream-collection__actions">${edit ? `<button data-dream="save" ${problems.length ? "disabled" : ""}>Zapisz talię</button><button data-dream="reset">Przywróć talię początkową</button>` : ""}<button class="dream-menu__back" data-dream="back">← ${edit ? "Anuluj" : "Powrót"}</button></div><div class="dream-inspect" hidden></div>`,
    );
    root.scrollTop = scrollTop;
    const typeSelect = root.querySelector<HTMLSelectElement>(
        '[data-filter="type"]',
      )!,
      manaSelect = root.querySelector<HTMLSelectElement>(
        '[data-filter="mana"]',
      )!;
    typeSelect.value = type;
    manaSelect.value = mana;
    typeSelect.onchange = () => {
      type = typeSelect.value;
      collection(edit, fromDuels);
    };
    manaSelect.onchange = () => {
      mana = manaSelect.value;
      collection(edit, fromDuels);
    };
    root
      .querySelectorAll<HTMLButtonElement>("[data-inspect]")
      .forEach(
        (button) =>
          (button.onclick = () => inspect(button.dataset["inspect"] as CardId)),
      );
    root.querySelectorAll<HTMLButtonElement>("[data-add]").forEach(
      (button) =>
        (button.onclick = () => {
          draft.push(button.dataset["add"] as CardId);
          collection(edit, fromDuels);
        }),
    );
    root.querySelectorAll<HTMLButtonElement>("[data-remove]").forEach(
      (button) =>
        (button.onclick = () => {
          draft.splice(draft.indexOf(button.dataset["remove"] as CardId), 1);
          collection(edit, fromDuels);
        }),
    );
    if (edit) {
      root.querySelector<HTMLButtonElement>('[data-dream="save"]')!.onclick =
        () => {
          if (isValidDeck(draft)) {
            deck = [...draft];
            saveDeck(deck);
            fromDuels ? duels() : menu();
          }
        };
      root.querySelector<HTMLButtonElement>('[data-dream="reset"]')!.onclick =
        () => {
          draft = [...STARTER_DECK];
          collection(true, fromDuels);
        };
    }
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      () => (fromDuels ? duels() : menu());
  }
  function inspect(id: CardId) {
    const modal = root.querySelector<HTMLElement>(".dream-inspect")!;
    modal.hidden = false;
    modal.innerHTML = `<div class="dream-inspect__panel" role="dialog" aria-modal="true" aria-label="${names[id]}"><button class="dream-inspect__close" aria-label="Zamknij">×</button>${image(id)}<h2>${names[id]}</h2><p>✦ ${CARDS[id].cost} many ${CARDS[id].power !== undefined ? `· ${CARDS[id].power} mocy` : "· Zaklęcie"}</p><p>${effects[id]}</p>${id === "dragon" ? `<div class="dream-dragon-forms">${[4, 8, 9].map((n, i) => `<div>${image(id, n)}<small>${["0–4", "5–9", "10+"][i]} mocy</small></div>`).join("")}</div>` : ""}<button class="dream-inspect__listen">🔊 Posłuchaj</button><button class="dream-inspect__mute">${isMuted() ? "Włącz dźwięk" : "Wycisz dźwięk"}</button></div>`;
    const close = () => {
      stopVoice();
      modal.hidden = true;
    };
    modal.querySelector<HTMLButtonElement>(".dream-inspect__close")!.onclick =
      close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    modal.querySelector<HTMLButtonElement>(".dream-inspect__listen")!.onclick =
      () => speak(id);
    modal.querySelector<HTMLButtonElement>(".dream-inspect__mute")!.onclick = (
      e,
    ) => {
      setMuted(!isMuted());
      (e.currentTarget as HTMLButtonElement).textContent = isMuted()
        ? "Włącz dźwięk"
        : "Wycisz dźwięk";
    };
  }
  menu();
  return () => {
    disposed = true;
    clear();
    root.replaceChildren();
  };
}
