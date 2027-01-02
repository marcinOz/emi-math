import {
  DECK_PRESETS,
  buildPresetDeck,
  type DeckPresetId,
} from "./deck-presets.ts";
import { FIRST_REALMS } from "./campaign.ts";
import { resultNoticeText, resultReward } from "./reward-flow.ts";
import { cardArt, opponentArt, spellAtlasSize } from "./art.ts";
import { DREAM_CARDS, EXPANSION, NIGHT_CARDS } from "./catalog.ts";
import { listenButton, muteButton } from "./listen-ui.ts";
import { hasCardVoice } from "./voice-registry.ts";
import {
  CARDS,
  STARTER_DECK,
  createDuel,
  createTutorial,
  deckProblems,
  isValidDeck,
  type CardId,
  type Difficulty,
  type State,
  OPPONENT_IDS,
  NIGHT_IDS,
  type OpponentId,
} from "./engine.ts";
import { effects } from "./guidance.ts";
import { speak, stopVoice, setMuted, isMuted } from "./narration.ts";
import { mountBoard } from "./board.ts";
import "./play.css";
import "./button-icons.css";
import {
  renderRewardChoice,
  renderRewardNotice,
  renderMimiMap,
  renderNightMap,
  type DisplayCardView,
} from "./reward-ui.ts";
import {
  newCampaign,
  chooseReward,
  isOpen,
  missingSeals,
  sealCount,
  regionOf,
  islandCardCount,
  nightUnlockHint,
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
    Object.entries({...EXPANSION, ...NIGHT_CARDS, ...DREAM_CARDS}).map(([id, card]) => [id, card.name]),
  ) as Record<keyof typeof EXPANSION | keyof typeof NIGHT_CARDS | keyof typeof DREAM_CARDS, string>),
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
  ...(Object.fromEntries([...Object.keys(EXPANSION), ...Object.keys(NIGHT_CARDS), ...Object.keys(DREAM_CARDS)].map((id) => [id, 0])) as Record<
    keyof typeof EXPANSION | keyof typeof NIGHT_CARDS | keyof typeof DREAM_CARDS,
    number
  >),
  mirror: 3,
  mimi: 0,
  cupcake: 0,
  kitten: 0,
  butterfly: 0,
};
const image = (id: CardId, index = art[id]) => {
  const url = cardArt(id, import.meta.env.BASE_URL);
  return url
    ? `<span class="dream-art" style="background-image:url('${url}');background-size:cover;background-position:center"></span>`
    : `<span class="dream-art ${CARDS[id].power === undefined ? "dream-art--spell" : ""}" style="${CARDS[id].power === undefined ? `background-size:${spellAtlasSize(index)};` : ""}background-position:${CARDS[id].power === undefined ? `${(index % 2) * 100}% ${Math.floor(index / 2) * 100}%` : `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%`}"></span>`;
};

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
  const bindListen = () => {
    root.querySelectorAll<HTMLButtonElement>("[data-toggle-mute]").forEach((button) => {
      button.onclick = () => {
        setMuted(!isMuted());
        button.setAttribute("aria-pressed", String(isMuted()));
        button.textContent = isMuted() ? "Włącz dźwięk" : "Wycisz dźwięk";
        root.querySelectorAll<HTMLButtonElement>("[data-listen]").forEach((listen) => {
          listen.disabled = isMuted();
        });
      };
    });
    root.querySelectorAll<HTMLButtonElement>("[data-listen]").forEach((button) => {
      button.onclick = () => speak(button.dataset["listen"] ?? "");
    });
  };
  const asset = (name: string) =>
    `url("${import.meta.env.BASE_URL}dreambound/${name}")`;
  root.style.setProperty("--dream-sky", asset("sky.webp"));
  root.style.setProperty("--dream-portraits", asset("portraits.webp"));
  root.style.setProperty("--dream-spells", asset("spells.webp"));
  root.style.setProperty("--dream-gold-crest", asset("gold-crest.webp"));
  let current = saved;
  let campaign = savedCampaign ?? newCampaign();
  let deck = isValidDeck(savedDeck) ? [...savedDeck] : [...STARTER_DECK];
  let draft = [...deck];
  const duelId = () =>
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  let selectedOpponent: OpponentId = "mimi";
  let deckError = false;
  let activePreset: DeckPresetId | null = null;
  let presetDiff: { added: CardId[]; removed: CardId[] } | null = null;
  let difficulty: Difficulty = "easy";
  try {
    const saved = localStorage.getItem("dreambound:difficulty");
    if (saved === "easy" || saved === "medium" || saved === "high") difficulty = saved;
  } catch { /* The choice remains available for this session. */ }
  let training = false;
  let sparkLesson = false;
  let unsaved = false;
  const persistDuel = (state: State) => {
    const result = save(state);
    unsaved = result === null;
    if (result) campaign = result;
  };
  let beforeResult: Campaign | null = null;
  let resultContext: ReturnType<typeof resultReward> | null = null;
  let resultWon: boolean | undefined;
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
    sparkLesson = false;
    beforeResult = null;
    resultContext = null;
    const next = tutorial
      ? createTutorial()
      : createDuel(
          Math.floor(Math.random() * 0x100000000),
          deck,
          selectedOpponent,
          difficulty,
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
          if (next.phase === "finished" && !beforeResult) beforeResult = campaign;
          persistDuel(next);
        }
      },
      () => {
        if (training) return sparkLesson ? duels() : menu();
        if (current?.phase !== "finished") return menu();
        if (unsaved) persistDuel(current);
        if (unsaved || !beforeResult) return menu();
        resultContext = resultReward(beforeResult, campaign, current);
        resultWon = current.winner === "emi" ? true : undefined;
        beforeResult = null;
        if (!resultContext.settled) return menu();
        if (resultContext.firstInQueue) return reward();
        return resultNotice();
      },
      campaign.golden,
      training && sparkLesson,
    );
  };
  const shell = (title: string, content: string, variant = "") =>
    `<section class="dream-menu ${variant}"><div class="dream-menu__stars" aria-hidden="true">✦　 ·　 ✧　 ·　 ✦</div><div class="dream-menu__card dream-menu__card--wide"><p class="dream-menu__eyebrow">✧ Kraina snów ✧</p><h1>${title}</h1>${content}</div></section>`;
  const tacticIcons: Record<string, string> = {
    bubu: "🍯",
    piko: "↗",
    yuki: "❄",
    nori: "✚",
    aura: "✦",
    iskierka: "🌱",
    luna: "☾",
  };
  const tactics: Record<string, string> = {
    bubu: "Bubu lubi gromadzić stworzenia przy jednym źródle. Możesz powalczyć o pozostałe źródła.",
    piko: "Piko lubi przemieszczać stworzenia tam, gdzie pomogą zdobyć przewagę. Obserwuj sąsiednie źródła.",
    yuki: "Yuki lubi osłabiać przeciwne stworzenia. Tarcza może zatrzymać osłabienie.",
    nori: "Nori lubi wzmacniać swoich przyjaciół. Zwróć uwagę na stworzenia przy tym samym źródle.",
    aura: "Aura lubi zaklęcia i magię. Obserwuj, jak zmienia się moc stworzeń.",
    iskierka:
      "Iskierka lubi stworzenia, które rosną po punktowaniu. Sprawdzaj ich moc po każdej ocenie źródeł.",
    luna: "Luna lubi łączyć różne umiejętności. Przyjrzyj się kartom i planuj kilka ruchów naprzód.",
    rudek: "Rudek zapowie swój ruch. Zastanów się, jak zdobyć przewagę na pozostałych źródłach.",
    salamandra: "Świetlik zostawia iskrę, którą Ćma może wykorzystać. Kolejność kart ma znaczenie.",
    lunetka: "Światło przesuwa się po każdym punktowaniu. Stworzenia w świetle dostają wtedy dodatkową moc.",
    wydra: "Wydra skacze między źródłami i zostawia po sobie iskrę.",
    rosiczka: "Rosiczka wykorzystuje światło i iskry. Obserwuj źródła po punktowaniu.",
    borsuk: "Borsuk chroni sojuszników tarczami. Zaplanowane zaklęcie możesz uprzedzić osłoną.",
    kruk: "Kruk łączy zaklęcia z iskrą. Uważaj na jego zapowiedź.",
    labedz: "Łabędź przenosi iskrę podczas skoku. Możesz wykorzystać opuszczone źródło.",
    rys: "Ryś wzmacnia przyjaciół w świetle. Rozważ również walkę o inne źródła.",
    strazniczka: "Strażniczka łączy iskry, tarcze i światło. Przyjrzyj się jej zamiarom.",
  };
  function menu() {
    clear();
    if (disposed) return;
    if (unsaved && current) persistDuel(current);
    root.innerHTML = `<section class="dream-menu dream-menu--home" aria-labelledby="dream-home-title">
      <div class="dream-home">
        <header class="dream-home__hero">
          <div class="dream-home__portrait dream-home__portrait--mimi" aria-hidden="true"></div>
          <div class="dream-home__title"><p class="dream-menu__eyebrow">✦ Kraina Snów ✦</p><h1 id="dream-home-title">Dreambound</h1><p class="dream-menu__subtitle">Magiczny pojedynek w Krainie Snów</p></div>
          <div class="dream-home__portrait dream-home__portrait--luna" aria-hidden="true"></div>
        </header>
        <div class="dream-home__progress"><span aria-hidden="true">✧</span> Fragmenty <strong>${campaign.fragment}/2</strong><small>Dwa fragmenty dają wybór karty.</small></div>
        ${unsaved ? `<div class="dream-home__error"><p role="alert">Nie udało się zapisać pojedynku. Sprawdź miejsce na zapis i spróbuj ponownie.</p><button data-dream="retry">Spróbuj zapisać ponownie</button></div>` : ""}
        <nav class="dream-home__nav" aria-label="Menu Dreambound">
          <button class="dream-home__primary" data-dream="resume" ${!current || current.phase === "finished" ? "hidden" : ""}><span aria-hidden="true">✦</span> Kontynuuj pojedynek</button>
          ${campaign.pending.length ? '<button class="dream-home__primary" data-dream="reward"><span aria-hidden="true">🎁</span> Odbierz prezent</button>' : ""}
          <button class="dream-home__primary" data-dream="duels"><span aria-hidden="true">⚔</span><span>Pojedynki<small>Wybierz przeciwnika na mapie</small></span><b aria-hidden="true">›</b></button>
          <div class="dream-home__links">
            <button data-dream="atlas"><span aria-hidden="true">✧</span> Atlas kart${campaign.newCards.length ? `<small>Nowe: ${campaign.newCards.length}</small>` : ""}</button>
            <button data-dream="deck"><span aria-hidden="true">▤</span> Moja talia</button>
            <button data-dream="tutorial"><span aria-hidden="true">☼</span> Nauka gry</button>
          </div>
          <button class="dream-home__back" data-dream="back">← Wróć na wyspę</button>
        </nav>
      </div>
    </section>`;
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
      ?.addEventListener("click", () => reward());
    root.querySelector<HTMLButtonElement>('[data-dream="duels"]')!.onclick =
      map;
    root.querySelector<HTMLButtonElement>('[data-dream="atlas"]')!.onclick =
      () => collection(false);
    root.querySelector<HTMLButtonElement>('[data-dream="deck"]')!.onclick =
      () => {
        draft = [...deck];
        activePreset = null;
        presetDiff = null;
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
    const url = cardArt(id, import.meta.env.BASE_URL);
    return {
      id,
      name: names[id],
      cost: CARDS[id].cost,
      ...(CARDS[id].power === undefined ? {} : { power: CARDS[id].power }),
      effect: effects[id],
      gold,
      ...(url
        ? { artUrl: url }
        : { sprite: art[id], spell: CARDS[id].power === undefined }),
    };
  }
  // The head offer is fixed by the campaign. Keep its reveal state while navigating.
  let rewardView: {
    key: string;
    revealed: Set<number>;
    detailId?: CardId;
    error?: string;
  } | null = null;
  function resultNotice() {
    clear();
    const context = resultContext;
    if (!context) return menu();
    if (!current) return menu();
    const { message, completion } = resultNoticeText(context, current);
    root.innerHTML = renderRewardNotice({ message: [message, context.automaticCards.length ? `Do kolekcji trafia ${context.automaticCards.map(id => names[id]).join(", ")}.` : completion].filter(Boolean).join(" "), completion: context.exhausted && !context.offer && context.fragmentCount !== 1, hasPending: campaign.pending.length > 0, ...(context.fragmentGain ? { fragmentCount: context.fragmentCount, fragmentGain: context.fragmentGain } : {}) });
    root.querySelector<HTMLButtonElement>('[data-dream="reward"]')?.addEventListener("click", () => reward());
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick = menu;
  }
  function reward(
    flipping: ReadonlySet<number> = new Set(),
    focusSelector?: string,
  ) {
    const pending = campaign.pending[0];
    if (!pending) return menu();
    const cards = pending.cards ?? [];
    const key = JSON.stringify([pending.id, cards, Boolean(pending.gold)]);
    if (!rewardView || rewardView.key !== key)
      rewardView = { key, revealed: new Set() };
    const view = rewardView;
    clear();
    root.innerHTML = renderRewardChoice({
      ...(pending.signature && pending.opponent
        ? { rewardId: pending.opponent, rewardName: names[pending.opponent] }
        : {}),
      cards: cards.map((id) => viewCard(id, Boolean(pending.gold))),
      storyComplete: pending.opponent === "strazniczka" && Boolean(pending.signature),
      ...(resultContext && pending.id === current?.duelId ? {
        entering: view.revealed.size === 0 && !view.detailId,
        fragmentCount: resultContext.fragmentCount,
        fragmentGain: resultContext.fragmentGain,
        ...(resultWon ? { won: true } : {}),
      } : {}),
      revealed: view.revealed,
      flipping,
      ...(view.detailId ? { detailId: view.detailId } : {}),
      ...(view.error ? { error: view.error } : {}),
    });
    bindListen();
    root
      .querySelectorAll<HTMLButtonElement>("[data-reward-reveal]")
      .forEach((button) => {
        button.onclick = () => {
          const index = Number(button.dataset["rewardReveal"]);
          if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= cards.length ||
            view.revealed.has(index)
          )
            return;
          view.revealed.add(index);
          const nextIndex = cards.findIndex((_, i) => !view.revealed.has(i));
          reward(
            new Set([index]),
            nextIndex >= 0
              ? `[data-reward-reveal="${nextIndex}"]`
              : `[data-reward-card="${cards[index]}"]`,
          );
        };
      });
    root
      .querySelector<HTMLButtonElement>("[data-reward-reveal-all]")
      ?.addEventListener("click", () => {
        const fresh = new Set(
          cards
            .map((_, index) => index)
            .filter((index) => !view.revealed.has(index)),
        );
        fresh.forEach((index) => view.revealed.add(index));
        reward(fresh, "[data-reward-card]");
      });
    root
      .querySelectorAll<HTMLButtonElement>("[data-reward-card]")
      .forEach((button) => {
        button.onclick = () => {
          const id = button.dataset["rewardCard"] as CardId;
          if (view.revealed.size !== cards.length || !cards.includes(id))
            return;
          view.detailId = id;
          delete view.error;
          reward(new Set(), "[data-reward-detail-back]");
        };
      });
    root
      .querySelector<HTMLButtonElement>("[data-reward-detail-back]")
      ?.addEventListener("click", () => {
        const id = view.detailId;
        delete view.detailId;
        delete view.error;
        reward(
          new Set(),
          id ? `[data-reward-card="${id}"]` : "[data-reward-card]",
        );
      });
    root
      .querySelector<HTMLButtonElement>("[data-reward-confirm]")
      ?.addEventListener("click", () => {
        const id = view.detailId;
        if (!id || rewardView !== view || campaign.pending[0] !== pending)
          return;
        const next = chooseReward(campaign, pending.id, id);
        if (next !== campaign && saveCampaign(next)) {
          campaign = next;
          rewardView = null;
          draft = [...deck];
          activePreset = null;
          presetDiff = null;
          type = "all";
          mana = "all";
          deckError = false;
          collection(true);
        } else {
          view.error = "Nie udało się zapisać prezentu. Spróbuj ponownie.";
          reward(new Set(), "[data-reward-confirm]");
        }
      });
    root
      .querySelector<HTMLButtonElement>('[data-dream="back"]')
      ?.addEventListener("click", menu);
    if (focusSelector) root.querySelector<HTMLElement>(focusSelector)?.focus();
  }
  let mapChapter: "one" | "two" = "one";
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
    const nightRegions = ["Zatoka Rudka", "Las Świetlików", "Wędrujący Księżyc", "Most Wydry", "Zatopiony Sad", "Twierdza Borsuka", "Pracownia Kruka", "Jezioro Odbić", "Przełęcz Rysia", "Latarnia Snów"];
    root.innerHTML = mapChapter === "two" ? renderNightMap({
      unlocked: campaign.defeated.includes("luna"),
      wins: NIGHT_IDS.filter(id => campaign.defeated.includes(id)).length,
      baseUrl: import.meta.env.BASE_URL,
      opponents: NIGHT_IDS.map((id, i) => ({
        id, name: names[id], region: nightRegions[i]!, open: isOpen(campaign, id),
        defeated: campaign.defeated.includes(id), missingSeals: missingSeals(campaign, id),
        rewardName: names[id], description: "", portraitUrl: opponentArt(id, import.meta.env.BASE_URL),
        cards: islandCardCount(campaign, id), condition: nightUnlockHint(campaign, id),
      })),
    }) : renderMimiMap({
      nightUnlocked: campaign.defeated.includes("luna"),
      seals: sealCount(campaign),
      baseUrl: import.meta.env.BASE_URL,
      opponents: OPPONENT_IDS.filter(id => !NIGHT_IDS.includes(id as (typeof NIGHT_IDS)[number])).map((id, i) => ({
        id,
        name: names[id],
        region: regions[i]!,
        open: isOpen(campaign, id),
        defeated: campaign.defeated.includes(id),
        missingSeals: missingSeals(campaign, id),
        rewardName: names[id],
        description: styles[i]!,
        portraitUrl: opponentArt(id, import.meta.env.BASE_URL),
      })),
    });
    root.querySelectorAll<HTMLButtonElement>("[data-map-chapter]").forEach(button => {
      button.onclick = () => { mapChapter = button.dataset["mapChapter"] === "two" ? "two" : "one"; map(); };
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
          const text = NIGHT_IDS.includes(id as (typeof NIGHT_IDS)[number])
            ? nightUnlockHint(campaign, id as (typeof NIGHT_IDS)[number])
            : FIRST_REALMS.includes(id)
            ? "Najpierw pokonaj Mimi."
            : id === "luna"
              ? `Zbierz 4 pieczęcie z 6. Masz już ${sealCount(campaign)}.`
              : missingSeals(campaign, id) === 1
                ? "Wygraj jeszcze jeden pojedynek z kimś nowym z pierwszej trójki."
                : "Pokonaj dwoje z tej trójki: Bubu, Piko, Yuki.";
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
    const styles: Partial<Record<OpponentId, string>> = {
      mimi: "Współpraca",
      bubu: "Grupowanie stworzeń",
      piko: "Ruch",
      yuki: "Osłabianie",
      nori: "Wzmacnianie sąsiadów",
      aura: "Zaklęcia",
      iskierka: "Rosnące stworzenia",
      luna: "Połączone strategie",
      rudek: "Przewidywanie ruchu", salamandra: "Łączenie iskier", lunetka: "Wędrujące światło",
      wydra: "Skoki i iskry", rosiczka: "Światło i iskry", borsuk: "Tarcze i iskry",
      kruk: "Zaklęcia i iskry", labedz: "Przenoszenie iskier", rys: "Światło i skoki", strazniczka: "Wszystkie strategie",
    };
    const remaining = ids.filter(
      (id) =>
        (id === selectedOpponent || regionOf(id) === selectedOpponent) &&
        !campaign.owned.includes(id),
    );
    root.innerHTML = shell(
      "Pojedynki",
      `<div class="dream-opponent"><div class="dream-opponent__portrait" aria-hidden="true" style="background-image:url('${opponentArt(selectedOpponent, import.meta.env.BASE_URL)}');background-size:cover;background-position:center"></div><div><h2>${names[selectedOpponent]}</h2><p>${styles[selectedOpponent]} · 9 rund</p><p>Do zdobycia w tej krainie: ${remaining.length ? remaining.map((id) => names[id]).join(", ") : "wszystkie wzory zdobyte"}</p><p>Twoja talia: ${deck.length} kart</p>${!["lunetka", "rosiczka", "rys", "strazniczka"].includes(selectedOpponent) && deck.some(id => ["lunetka", "spioszek", "promyk", "rosiczka", "kret", "rys", "kozica", "jutrzenka"].includes(id)) ? `<p>Na tej wyspie efekty wymagające światła lub cienia są nieaktywne. Karty nadal można zagrać.</p>` : ""}</div></div>${selectedOpponent === "rudek" ? `<aside class="dream-bubu-tip"><span class="dream-bubu-tip__icon" aria-hidden="true">✨</span><div><strong>Wypróbuj iskrę</strong><p>Świetlik zostawia iskrę przy źródle. Zagraj tam Ćmę, a zużyje iskrę i dostanie +1 mocy. W ćwiczeniu pożyczysz obie karty.</p><button type="button" data-dream="spark-lesson">Ćwicz ze Świetlikiem i Ćmą</button></div></aside>` : ""}<fieldset class="dream-difficulty"><legend>Poziom trudności</legend><p>Dotyczy nowych pojedynków.</p><div>${([["easy", "Łatwy"], ["medium", "Średni"], ["high", "Wysoki"]] as const).map(([value, label]) => `<button type="button" data-difficulty="${value}" aria-pressed="${difficulty === value}">${label}</button>`).join("")}</div></fieldset><div class="dream-preview-audio">${listenButton("rounds", "Posłuchaj o rundach")}${muteButton()}</div>${selectedOpponent !== "mimi" ? `<aside class="dream-bubu-tip"><span class="dream-bubu-tip__icon" aria-hidden="true">${tacticIcons[selectedOpponent] ?? "✦"}</span><div><strong>Taktyka ${names[selectedOpponent]}</strong><p>${tactics[selectedOpponent] ?? "Zaplanuj swoje ruchy i obserwuj źródła."}</p></div></aside>` : ""}<div class="dream-menu__actions">${unsaved ? "<p>Najpierw ponów zapis poprzedniego pojedynku w menu.</p>" : ""}<button data-dream="fight" ${unsaved ? "disabled" : ""}>⚔ Rozpocznij pojedynek</button><button data-dream="edit">▤ Zmień talię</button><div class="dream-menu__confirm" hidden><p>Rozpocząć nowy pojedynek? Obecny pojedynek zostanie zastąpiony.</p><button data-dream="confirm">Tak, nowy pojedynek</button><button data-dream="cancel">Zachowaj obecny</button></div><button class="dream-menu__back" data-dream="back">← Powrót</button></div>`,
      "dream-menu--opponent",
    );
    root.querySelectorAll<HTMLButtonElement>("[data-difficulty]").forEach((button) => {
      button.onclick = () => {
        difficulty = button.dataset["difficulty"] as Difficulty;
        try { localStorage.setItem("dreambound:difficulty", difficulty); } catch { /* Session only. */ }
        root.querySelectorAll<HTMLButtonElement>("[data-difficulty]").forEach((option) => {
          option.setAttribute("aria-pressed", String(option === button));
        });
      };
    });
    bindListen();
    root.querySelector<HTMLButtonElement>('[data-dream="spark-lesson"]')?.addEventListener("click", () => {
      clear();
      training = true;
      sparkLesson = true;
      const lesson = createDuel(Math.floor(Math.random() * 0x100000000), deck, "rudek", difficulty);
      lesson.intent = null;
      lesson.players.emi.hand = ["swietlik", "cma"];
      board(lesson);
    });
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
        activePreset = null;
        presetDiff = null;
        collection(true, true);
      };
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick = map;
  }
  function diffDecks(
    before: readonly CardId[],
    after: readonly CardId[],
  ): { added: CardId[]; removed: CardId[] } {
    const countMap = (list: readonly CardId[]) => {
      const m = new Map<CardId, number>();
      for (const id of list) m.set(id, (m.get(id) ?? 0) + 1);
      return m;
    };
    const b = countMap(before);
    const a = countMap(after);
    const added: CardId[] = [];
    const removed: CardId[] = [];
    for (const id of ids) {
      const delta = (a.get(id) ?? 0) - (b.get(id) ?? 0);
      for (let i = 0; i < delta; i++) added.push(id);
      for (let i = 0; i > delta; i--) removed.push(id);
    }
    return { added, removed };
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
    const activeMeta = activePreset
      ? DECK_PRESETS.find((preset) => preset.id === activePreset) ?? null
      : null;
    const presetBar = edit
      ? `<section class="dream-presets" aria-label="Magiczne talie">
          <div class="dream-presets__head">
            <h2>Magiczne talie</h2>
            <p>Dotknij stylu, aby zobaczyć podgląd przed zapisaniem.</p>
          </div>
          <div class="dream-presets__grid">
            ${DECK_PRESETS.map(
              (preset) =>
                `<button type="button" class="dream-preset dream-preset--${preset.id}" data-preset="${preset.id}" aria-pressed="${activePreset === preset.id}">
                  <span class="dream-preset__icon" aria-hidden="true">${preset.icon}</span>
                  <span class="dream-preset__text">
                    <strong>${preset.label}</strong>
                    <small>${preset.shortHint}</small>
                  </span>
                </button>`,
            ).join("")}
          </div>
          ${
            activeMeta
              ? `<div class="dream-presets__preview" role="status">
                  <p><strong>Podgląd: ${activeMeta.label}</strong> · ${
                    presetDiff && presetDiff.added.length
                      ? `Nowe (${presetDiff.added.length}): ${presetDiff.added.map((id) => names[id]).join(", ")}.`
                      : "Talia już pasuje do tego stylu."
                  } Kliknij „Zapisz talię”, aby zachować.</p>
                  <button type="button" class="dream-presets__undo" data-preset-undo>Cofnij podgląd</button>
                </div>`
              : ""
          }
        </section>`
      : "";
    const addedSet = new Set(presetDiff?.added ?? []);
    root.innerHTML = shell(
      edit ? "Moja talia" : "Atlas kart",
      `${deckError ? `<p role="alert">Nie udało się zapisać talii. Sprawdź miejsce na zapis i spróbuj ponownie.</p>` : ""}<p class="dream-menu__subtitle">${edit ? `Ułóż 16 kart · ${draft.length}/16` : `Wzory: ${campaign.owned.length}/${ids.length} · Złote: ${campaign.golden.length}/${ids.length}`}</p>${presetBar}<div class="dream-filters"><label>Rodzaj <select data-filter="type"><option value="all">Wszystkie</option><option value="creature">Stworzenia</option><option value="spell">Zaklęcia</option></select></label><label>Mana <select data-filter="mana"><option value="all">Każda</option>${[1, 2, 3, 4].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label></div>${edit ? `<div class="dream-chart" aria-label="Liczba kart według kosztu many">${[1, 2, 3, 4].map((n) => `<span>${n} ✦ <b>${draft.filter((id) => CARDS[id].cost === n).length}</b></span>`).join("")}</div>` : ""}<div class="dream-collection-layout ${edit ? "dream-collection-layout--edit" : ""}"><div class="dream-collection">${visible.map((id) => (!campaign.owned.includes(id) ? `<button class="dream-collection__card dream-locked" data-inspect-locked="${id}" aria-label="Nieodkryta karta, źródło: ${regionOf(id) ? names[regionOf(id)!] : names.mimi}">${image(id)}<strong>Nieodkryta</strong><small>Kraina: ${regionOf(id) ? names[regionOf(id)!] : names.mimi}</small></button>` : `<article class="dream-collection__card ${campaign.golden.includes(id) ? "dream-golden" : ""}${edit && activePreset && addedSet.has(id) ? " dream-collection__card--preview-new" : ""}"><button class="dream-collection__inspect" data-inspect="${id}" aria-label="Obejrzyj kartę ${names[id]}">${image(id)}<strong>${names[id]}${campaign.newCards.includes(id) ? " · Nowa" : ""}${campaign.golden.includes(id) ? " ✨ Złota" : ""}</strong><small class="${CARDS[id].power === undefined ? "dream-spell-stat" : ""}">◆ Mana ${CARDS[id].cost} ${CARDS[id].power !== undefined ? `· ★ Moc ${CARDS[id].power}` : "· Zaklęcie"}</small><small>W talii: ${counts(id)}/2</small></button>${edit ? `<div class="dream-collection__controls"><button data-remove="${id}" ${counts(id) === 0 ? "disabled" : ""} aria-label="Usuń ${names[id]}">−</button><button data-add="${id}" ${counts(id) >= 2 || draft.length >= 16 ? "disabled" : ""} aria-label="Dodaj ${names[id]}">+</button></div>` : ""}</article>`)).join("")}</div>${
        edit
          ? `<aside class="dream-deck-list"><h2>Twoja talia</h2><p>${draft.length} / 16 kart</p>${ids
              .filter((id) => counts(id))
              .map(
                (id) =>
                  `<div${activePreset && addedSet.has(id) ? ' class="dream-deck-list__added"' : ""}><span>${names[id]}</span><b>✦ ${CARDS[id].cost} · ${counts(id)}×</b></div>`,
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
          activePreset = null;
          presetDiff = null;
          collection(edit, fromDuels);
        }),
    );
    root.querySelectorAll<HTMLButtonElement>("[data-remove]").forEach(
      (button) =>
        (button.onclick = () => {
          draft.splice(draft.indexOf(button.dataset["remove"] as CardId), 1);
          activePreset = null;
          presetDiff = null;
          collection(edit, fromDuels);
        }),
    );
    if (edit) {
      root.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach(
        (button) => {
          button.onclick = () => {
            const presetId = button.dataset["preset"] as DeckPresetId;
            const next = buildPresetDeck(presetId, campaign.owned, draft);
            activePreset = presetId;
            presetDiff = diffDecks(deck, next);
            draft = next;
            deckError = false;
            collection(true, fromDuels);
          };
        },
      );
      root
        .querySelector<HTMLButtonElement>("[data-preset-undo]")
        ?.addEventListener("click", () => {
          draft = [...deck];
          activePreset = null;
          presetDiff = null;
          collection(true, fromDuels);
        });
      root.querySelector<HTMLButtonElement>('[data-dream="save"]')!.onclick =
        () => {
          if (isValidDeck(draft)) {
            if (saveDeck(draft)) {
              deck = [...draft];
              activePreset = null;
              presetDiff = null;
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
          activePreset = null;
          presetDiff = null;
          collection(true, fromDuels);
        };
    }
    root.querySelector<HTMLButtonElement>('[data-dream="back"]')!.onclick =
      () => {
        activePreset = null;
        presetDiff = null;
        fromDuels ? duels() : menu();
      };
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
    modal.innerHTML = `<div class="dream-inspect__panel ${campaign.golden.includes(id) ? "dream-golden" : ""}" role="dialog" aria-modal="true" aria-label="${names[id]}"><button class="dream-inspect__close" aria-label="Zamknij">×</button><div class="dream-inspect__artframe">${image(id)}</div><h2>${names[id]}</h2><p>◆ Mana ${CARDS[id].cost} ${CARDS[id].power !== undefined ? `· ★ Moc ${CARDS[id].power}` : "· Zaklęcie"}</p><p>${effects[id] ?? (NIGHT_CARDS as Partial<Record<CardId, {effect: string}>>)[id]?.effect ?? ""}</p>${id === "dragon" ? `<div class="dream-dragon-forms">${[4, 8, 9].map((n, i) => `<div>${image(id, n)}<small>${["0–4", "5–9", "10+"][i]} mocy</small></div>`).join("")}</div>` : ""}<div class="dream-inspect__audio">${!hasCardVoice(id) ? "" : listenButton(id, "Posłuchaj")}<button class="dream-inspect__mute" data-toggle-mute aria-pressed="${isMuted()}">${isMuted() ? "Włącz dźwięk" : "Wycisz dźwięk"}</button></div></div>`;
    const close = () => {
      stopVoice();
      modal.hidden = true;
    };
    modal.querySelector<HTMLButtonElement>(".dream-inspect__close")!.onclick =
      close;
    modal.onclick = (e) => {
      if (e.target === modal) close();
    };
    bindListen();
  }
  menu();
  return () => {
    disposed = true;
    clear();
    const fullscreenDocument = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    try {
      if (document.fullscreenElement === root) void document.exitFullscreen().catch(() => undefined);
      else if (fullscreenDocument.webkitFullscreenElement === root)
        void Promise.resolve(fullscreenDocument.webkitExitFullscreen?.()).catch(() => undefined);
    } catch { /* The browser may already be leaving fullscreen. */ }
    root.replaceChildren();
  };
}
