import { EXPANSION } from "./catalog.ts";
import { hasCardVoice } from "./voice-registry.ts";
import {
  CARDS,
  STARTER_DECK,
  createDuel,
  createTutorial,
  deckProblems,
  isValidDeck,
  type CardId,
  type State,
  OPPONENT_IDS,
  type OpponentId,
} from "./engine.ts";
import { effects } from "./guidance.ts";
import { speak, stopVoice, setMuted, isMuted } from "./narration.ts";
import { mountBoard } from "./board.ts";
import "./play.css";
import {
  renderRewardChoice,
  renderMimiMap,
  renderSwapPreview,
  type DisplayCardView,
} from "./reward-ui.ts";
import {
  newCampaign,
  chooseReward,
  isOpen,
  missingSeals,
  sealCount,
  regionOf,
  type Campaign,
} from "./campaign.ts";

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
  ...(Object.fromEntries(
    Object.entries(EXPANSION).map(([id, card]) => [id, card.name]),
  ) as Record<keyof typeof EXPANSION, string>),
  mirror: "Lustro",
  mimi: "Mimi",
  cupcake: "Babeczka",
  kitten: "Kotek",
  butterfly: "Motyl",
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
  ...(Object.fromEntries(Object.keys(EXPANSION).map((id) => [id, 0])) as Record<
    keyof typeof EXPANSION,
    number
  >),
  mirror: 3,
  mimi: 0,
  cupcake: 0,
  kitten: 0,
  butterfly: 0,
};
const image = (id: CardId, index = art[id]) =>
  Object.hasOwn(EXPANSION, id) ||
  ["mimi", "cupcake", "kitten", "butterfly"].includes(id)
    ? `<span class="dream-art" style="background-image:url('${import.meta.env.BASE_URL}dreambound/${id}.svg');background-size:cover;background-position:center"></span>`
    : `<span class="dream-art ${CARDS[id].power === undefined ? "dream-art--spell" : ""}" style="background-position:${CARDS[id].power === undefined ? `${(index % 2) * 100}% ${Math.floor(index / 2) * 100}%` : `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%`}"></span>`;

export function createDreamboundPlay(
  root: HTMLElement,
  saved: State | null,
  savedDeck: CardId[] | null,
  savedCampaign: Campaign | null,
  saveCampaign: (campaign: Campaign) => boolean,
  saveDeck: (deck: CardId[]) => boolean,
  save: (state: State) => Campaign | null,
  exit: () => void,
): () => void {
  const asset = (name: string) =>
    `url("${import.meta.env.BASE_URL}dreambound/${name}")`;
  root.style.setProperty("--dream-sky", asset("sky.webp"));
  root.style.setProperty("--dream-portraits", asset("portraits.webp"));
  root.style.setProperty("--dream-spells", asset("spells.webp"));
  let current = saved;
  let campaign = savedCampaign ?? newCampaign();
  let deck = isValidDeck(savedDeck) ? [...savedDeck] : [...STARTER_DECK];
  let draft = [...deck];
  const duelId = () =>
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  let selectedOpponent: OpponentId = "mimi";
  let deckError = false;
  let training = false;
  let unsaved = false;
  const persistDuel = (state: State) => {
    const result = save(state);
    unsaved = result === null;
    if (result) campaign = result;
  };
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
      : createDuel(
          Math.floor(Math.random() * 0x100000000),
          deck,
          selectedOpponent,
        );
    if (!training) {
      next.duelId = duelId();
      current = next;
      persistDuel(next);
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
          persistDuel(next);
        }
      },
      menu,
      campaign.golden,
    );
  };
  const shell = (title: string, content: string) =>
    `<section class="dream-menu"><div class="dream-menu__stars" aria-hidden="true">✦　 ·　 ✧　 ·　 ✦</div><div class="dream-menu__card dream-menu__card--wide"><p class="dream-menu__eyebrow">✧ Kraina snów ✧</p><h1>${title}</h1>${content}</div></section>`;
  function menu() {
    clear();
    if (disposed) return;
    if (unsaved && current) persistDuel(current);
    root.innerHTML = shell(
      "Dreambound",
      `${unsaved ? `<p role="alert">Nie udało się zapisać pojedynku. Sprawdź miejsce na zapis i spróbuj ponownie.</p><button data-dream="retry">Spróbuj zapisać ponownie</button>` : ""}<p class="dream-menu__subtitle">Magiczny pojedynek w Krainie Snów</p><p>Fragmenty: ${campaign.fragment}/2 · Dwa fragmenty dają wybór karty.</p><div class="dream-menu__portraits" aria-hidden="true"><i></i><span>✦</span><i></i></div><div class="dream-menu__actions dream-menu__actions--main"><button data-dream="resume" ${!current || current.phase === "finished" ? "hidden" : ""}>✦ Kontynuuj pojedynek</button>${campaign.pending.length ? `<button data-dream="reward">🎁 Odbierz prezent</button>` : ""}<button data-dream="duels">⚔ Pojedynki</button><button data-dream="atlas">✧ Atlas kart${campaign.newCards.length ? ` · nowe: ${campaign.newCards.length}` : ""}</button><button data-dream="deck">▤ Moja talia</button><button data-dream="tutorial">☼ Nauka gry</button><button class="dream-menu__back" data-dream="back">← Wróć na wyspę</button></div>`,
    );
    root
      .querySelector<HTMLButtonElement>('[data-dream="retry"]')
      ?.addEventListener("click", menu);
    root.querySelector<HTMLButtonElement>('[data-dream="resume"]')!.onclick =
      () => {
        if (current) {
          training = false;
          if (!current.duelId) {
            current = {
              ...current,
              duelId: duelId(),
              opponent: current.opponent ?? "mimi",
            };
            persistDuel(current);
          }
          board(current);
        }
      };
    root
      .querySelector<HTMLButtonElement>('[data-dream="reward"]')
      ?.addEventListener("click", reward);
    root.querySelector<HTMLButtonElement>('[data-dream="duels"]')!.onclick =
      map;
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
  function viewCard(id: CardId, gold = false): DisplayCardView {
    const expansion =
      Object.hasOwn(EXPANSION, id) ||
      ["mimi", "cupcake", "kitten", "butterfly"].includes(id);
    return {
      id,
      name: names[id],
      cost: CARDS[id].cost,
      ...(CARDS[id].power === undefined ? {} : { power: CARDS[id].power }),
      effect: effects[id],
      gold,
      ...(expansion
        ? { artUrl: `${import.meta.env.BASE_URL}dreambound/${id}.svg` }
        : { sprite: art[id], spell: CARDS[id].power === undefined }),
    };
  }
  function reward() {
    const pending = campaign.pending[0];
    if (!pending) return menu();
    clear();
    root.innerHTML = renderRewardChoice({
      ...(pending.signature && pending.opponent
        ? { rewardId: pending.opponent, rewardName: names[pending.opponent] }
        : {}),
      cards: (pending.cards ?? []).map((id) =>
        viewCard(id, Boolean(pending.gold)),
      ),
    });
    root.querySelectorAll<HTMLButtonElement>("[data-reward-card]").forEach(
      (button) =>
        (button.onclick = () => {
          const id = button.dataset["rewardCard"] as CardId;
          root.querySelector<HTMLElement>("[data-reward-error]")!.innerHTML =
            `<p><strong>${names[id]}</strong> · ${effects[id]}</p><button data-reward-confirm>Wybierz tę kartę</button>`;
          root.querySelector<HTMLButtonElement>(
            "[data-reward-confirm]",
          )!.onclick = () => {
            const next = chooseReward(campaign, pending.id, id);
            if (next !== campaign && saveCampaign(next)) {
              campaign = next;
              rewardCollected(
                id,
                pending.signature ? pending.opponent : null,
                Boolean(pending.gold),
              );
            } else
              root.querySelector<HTMLElement>(
                "[data-reward-error]",
              )!.textContent =
                "Nie udało się zapisać prezentu. Spróbuj ponownie.";
          };
        }),
    );
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      menu;
  }
  function rewardCollected(
    id: CardId,
    opponent: OpponentId | null,
    gold: boolean,
  ) {
    clear();
    const candidates = [
      ...new Set([
        ...(!gold || !deck.includes(id) ? [id] : []),
        ...(opponent && campaign.owned.includes(opponent) ? [opponent] : []),
      ]),
    ];
    root.innerHTML = shell(
      "Prezent jest Twój!",
      `<p>Karta jest w kolekcji. Możesz teraz zamienić jedną kartę w talii.</p><div class="dream-menu__actions">${candidates.map((card) => `<button data-swap-incoming="${card}">Zamień w talii: ${names[card]}</button>`).join("")}<button data-dream="back">← Wróć do menu</button></div>`,
    );
    root
      .querySelectorAll<HTMLButtonElement>("[data-swap-incoming]")
      .forEach(
        (button) =>
          (button.onclick = () =>
            swap(button.dataset["swapIncoming"] as CardId)),
      );
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      menu;
  }
  function swap(incoming: CardId, selected?: CardId, error = "") {
    clear();
    const outgoing = [...new Set(deck)].filter((id) => {
      if (id === incoming) return false;
      const candidate = [...deck];
      candidate[candidate.indexOf(id)] = incoming;
      return isValidDeck(candidate);
    });
    root.innerHTML = renderSwapPreview({
      incoming: viewCard(incoming, campaign.golden.includes(incoming)),
      outgoing: outgoing.map((id) =>
        viewCard(id, campaign.golden.includes(id)),
      ),
      deckSize: deck.length,
      ...(selected ? { selectedId: selected } : {}),
    });
    root.querySelector<HTMLElement>("[data-swap-error]")!.textContent = error;
    root
      .querySelectorAll<HTMLButtonElement>("[data-swap-out]")
      .forEach(
        (button) =>
          (button.onclick = () =>
            swap(incoming, button.dataset["swapOut"] as CardId)),
      );
    root.querySelector<HTMLButtonElement>("[data-swap-cancel]")!.onclick = menu;
    root.querySelector<HTMLButtonElement>("[data-swap-confirm]")!.onclick =
      () => {
        if (!selected || !campaign.owned.includes(incoming)) return;
        const next = [...deck];
        next[next.indexOf(selected)] = incoming;
        const problems = deckProblems(next);
        if (problems.length)
          return swap(incoming, selected, problems.join(" "));
        if (!saveDeck(next))
          return swap(
            incoming,
            selected,
            "Nie udało się zapisać talii. Spróbuj ponownie.",
          );
        deck = next;
        menu();
      };
  }
  function map() {
    clear();
    const regions = [
      "Słodkie Wzgórza",
      "Miodowy Las",
      "Podniebne Wyspy",
      "Kryształowa Zima",
      "Perłowa Laguna",
      "Biblioteka Gwiazd",
      "Dolina Smoków",
      "Księżycowy Pałac",
    ];
    const styles = [
      "Współpraca",
      "Siła",
      "Ruch",
      "Osłabianie",
      "Wzmacnianie sąsiadów",
      "Zaklęcia",
      "Rosnące stworzenia",
      "Połączone strategie",
    ];
    root.innerHTML = renderMimiMap({
      seals: sealCount(campaign),
      opponents: OPPONENT_IDS.map((id, i) => ({
        id,
        name: names[id],
        region: regions[i]!,
        open: isOpen(campaign, id),
        defeated: campaign.defeated.includes(id),
        missingSeals: missingSeals(campaign, id),
        rewardName: names[id],
        description: styles[i]!,
        portraitUrl: `${import.meta.env.BASE_URL}dreambound/${id}.svg`,
      })),
    });
    root.querySelectorAll<HTMLButtonElement>("[data-map-start]").forEach(
      (button) =>
        (button.onclick = () => {
          const id = button.dataset["mapStart"] as OpponentId;
          if (isOpen(campaign, id)) {
            selectedOpponent = id;
            duels();
          }
        }),
    );
    root.querySelectorAll<HTMLButtonElement>("[data-map-locked]").forEach(
      (button) =>
        (button.onclick = () => {
          const id = button.dataset["mapLocked"] as OpponentId;
          const text =
            id === "bubu" || id === "piko" || id === "yuki"
              ? "Najpierw pokonaj Mimi."
              : id === "luna"
                ? `Zdobądź jeszcze ${missingSeals(campaign, id)} pieczęci w sześciu krainach.`
                : `Pokonaj jeszcze ${missingSeals(campaign, id)} z Bubu, Piko i Yuki.`;
          let notice = root.querySelector<HTMLElement>("[data-map-message]");
          if (!notice) {
            notice = document.createElement("p");
            notice.dataset["mapMessage"] = "";
            notice.setAttribute("role", "status");
            root.querySelector(".dbv-map__head")!.after(notice);
          }
          notice.textContent = text;
        }),
    );
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      menu;
  }
  function duels() {
    clear();
    const styles: Record<OpponentId, string> = {
      mimi: "Współpraca",
      bubu: "Siła",
      piko: "Ruch",
      yuki: "Osłabianie",
      nori: "Wzmacnianie sąsiadów",
      aura: "Zaklęcia",
      iskierka: "Rosnące stworzenia",
      luna: "Połączone strategie",
    };
    const remaining = ids.filter(
      (id) =>
        (id === selectedOpponent || regionOf(id) === selectedOpponent) &&
        !campaign.owned.includes(id),
    );
    root.innerHTML = shell(
      "Pojedynki",
      `<div class="dream-opponent"><div class="dream-opponent__portrait" aria-hidden="true" style="background-image:url('${import.meta.env.BASE_URL}dreambound/${selectedOpponent}.svg');background-size:cover;background-position:center"></div><div><h2>${names[selectedOpponent]}</h2><p>${styles[selectedOpponent]} · 9 rund</p><p>Do zdobycia w tej krainie: ${remaining.length ? remaining.map((id) => names[id]).join(", ") : "wszystkie wzory zdobyte"}</p><p>Twoja talia: ${deck.length} kart</p></div></div><div class="dream-menu__actions">${unsaved ? "<p>Najpierw ponów zapis poprzedniego pojedynku w menu.</p>" : ""}<button data-dream="fight" ${unsaved ? "disabled" : ""}>⚔ Rozpocznij pojedynek</button><button data-dream="edit">▤ Zmień talię</button><div class="dream-menu__confirm" hidden><p>Rozpocząć nowy pojedynek? Obecny pojedynek zostanie zastąpiony.</p><button data-dream="confirm">Tak, nowy pojedynek</button><button data-dream="cancel">Zachowaj obecny</button></div><button class="dream-menu__back" data-dream="back">← Powrót</button></div>`,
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
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick = map;
  }
  function collection(edit: boolean, fromDuels = false) {
    const scrollTop = root.scrollTop;
    clear();
    const counts = (id: CardId) =>
      (edit ? draft : deck).filter((c) => c === id).length;
    const visible = ids.filter(
      (id) =>
        (!edit || campaign.owned.includes(id)) &&
        (type === "all" ||
          (type === "creature") === (CARDS[id].power !== undefined)) &&
        (mana === "all" || CARDS[id].cost === Number(mana)),
    );
    const problems = deckProblems(draft);
    root.innerHTML = shell(
      edit ? "Moja talia" : "Atlas kart",
      `${deckError ? `<p role="alert">Nie udało się zapisać talii. Sprawdź miejsce na zapis i spróbuj ponownie.</p>` : ""}<p class="dream-menu__subtitle">${edit ? `Ułóż 16 kart · ${draft.length}/16` : `Wzory: ${campaign.owned.length}/48 · Złote: ${campaign.golden.length}/48`}</p><div class="dream-filters"><label>Rodzaj <select data-filter="type"><option value="all">Wszystkie</option><option value="creature">Stworzenia</option><option value="spell">Zaklęcia</option></select></label><label>Mana <select data-filter="mana"><option value="all">Każda</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label></div>${edit ? `<div class="dream-chart" aria-label="Liczba kart według kosztu many">${[1, 2, 3, 4].map((n) => `<span>${n} ✦ <b>${draft.filter((id) => CARDS[id].cost === n).length}</b></span>`).join("")}</div>` : ""}<div class="dream-collection-layout ${edit ? "dream-collection-layout--edit" : ""}"><div class="dream-collection">${visible.map((id) => (!campaign.owned.includes(id) ? `<button class="dream-collection__card dream-locked" data-inspect-locked="${id}" aria-label="Nieodkryta karta, źródło: ${Object.hasOwn(EXPANSION, id) ? names[EXPANSION[id as keyof typeof EXPANSION].source] : names.mimi}">${image(id)}<strong>Nieodkryta</strong><small>Kraina: ${Object.hasOwn(EXPANSION, id) ? names[EXPANSION[id as keyof typeof EXPANSION].source] : names.mimi}</small></button>` : `<article class="dream-collection__card ${campaign.golden.includes(id) ? "dream-golden" : ""}"><button class="dream-collection__inspect" data-inspect="${id}" aria-label="Obejrzyj kartę ${names[id]}">${image(id)}<strong>${names[id]}${campaign.newCards.includes(id) ? " · Nowa" : ""}${campaign.golden.includes(id) ? " ✨ Złota" : ""}</strong><small>✦ ${CARDS[id].cost} ${CARDS[id].power !== undefined ? `· Moc ${CARDS[id].power}` : "· Zaklęcie"}</small><small>W talii: ${counts(id)}/2</small></button>${edit ? `<div class="dream-collection__controls"><button data-remove="${id}" ${counts(id) === 0 ? "disabled" : ""} aria-label="Usuń ${names[id]}">−</button><button data-add="${id}" ${counts(id) >= 2 || draft.length >= 16 ? "disabled" : ""} aria-label="Dodaj ${names[id]}">+</button></div>` : ""}</article>`)).join("")}</div>${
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
    root.querySelectorAll<HTMLButtonElement>("[data-inspect-locked]").forEach(
      (button) =>
        (button.onclick = () => {
          const id = button.dataset["inspectLocked"] as CardId;
          const source =
            id === "mimi"
              ? "mimi"
              : (regionOf(id) ??
                (OPPONENT_IDS.includes(id as OpponentId)
                  ? (id as OpponentId)
                  : "mimi"));
          const modal = root.querySelector<HTMLElement>(".dream-inspect")!;
          modal.hidden = false;
          modal.innerHTML = `<div class="dream-inspect__panel" role="dialog" aria-modal="true"><button class="dream-inspect__close" aria-label="Zamknij">×</button><h2>Nieodkryta karta</h2><p>${OPPONENT_IDS.includes(id as OpponentId) ? `Pokonaj ${names[source]}, aby zdobyć tę kartę.` : `Szukaj tej karty w nagrodach krainy ${names[source]}.`}</p></div>`;
          modal.querySelector<HTMLButtonElement>(
            ".dream-inspect__close",
          )!.onclick = () => {
            modal.hidden = true;
          };
        }),
    );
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
            if (saveDeck(draft)) {
              deck = [...draft];
              deckError = false;
              fromDuels ? duels() : menu();
            } else {
              deckError = true;
              collection(true, fromDuels);
            }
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
    if (campaign.newCards.includes(id)) {
      const next = {
        ...campaign,
        newCards: campaign.newCards.filter((card) => card !== id),
      };
      if (saveCampaign(next)) campaign = next;
    }
    const modal = root.querySelector<HTMLElement>(".dream-inspect")!;
    modal.hidden = false;
    modal.innerHTML = `<div class="dream-inspect__panel" role="dialog" aria-modal="true" aria-label="${names[id]}"><button class="dream-inspect__close" aria-label="Zamknij">×</button>${image(id)}<h2>${names[id]}</h2><p>✦ ${CARDS[id].cost} many ${CARDS[id].power !== undefined ? `· ${CARDS[id].power} mocy` : "· Zaklęcie"}</p><p>${effects[id]}</p>${id === "dragon" ? `<div class="dream-dragon-forms">${[4, 8, 9].map((n, i) => `<div>${image(id, n)}<small>${["0–4", "5–9", "10+"][i]} mocy</small></div>`).join("")}</div>` : ""}${!hasCardVoice(id) ? "" : `<button class="dream-inspect__listen">🔊 Posłuchaj</button>`}<button class="dream-inspect__mute">${isMuted() ? "Włącz dźwięk" : "Wycisz dźwięk"}</button></div>`;
    const close = () => {
      stopVoice();
      modal.hidden = true;
    };
    modal.querySelector<HTMLButtonElement>(".dream-inspect__close")!.onclick =
      close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    modal
      .querySelector<HTMLButtonElement>(".dream-inspect__listen")
      ?.addEventListener("click", () => speak(id));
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
