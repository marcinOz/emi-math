import { cardArt as cardArtUrl, opponentArt, spellAtlasSize } from "./art.ts";
import { DREAM_CARDS, EXPANSION, NIGHT_CARDS } from "./catalog.ts";
import { listenButton } from "./listen-ui.ts";
import { hasCardVoice } from "./voice-registry.ts";
import "./board.css";
import "./score-recap.css";
import "./reward-ui.css";
import "./observatory-art.css";
import "./duel-layout.css";
import "./fullscreen.css";
import "./game-menu.css";
import "./card-reveal.css";
import "./vfx/vfx.css";
import "./board-stage.css";
import "./rival-banter.css";
import {
  CARDS,
  ability,
  cardStats,
  chooseAiAction,
  legalActions, lanePower, lightLane,
  reduceDuel,
  type Action,
  type CardId,
  type Creature,
  type Event,
  type Player,
  type State,
  type Target,
} from "./engine";
import { topHud, middleHud, helpStrip, manaHud } from "./hud";
import { animateCreaturePlay } from "./creature-play-animation";
import { revealPlayedCard } from "./card-reveal";
import { playSfx } from "./sfx.ts";
import { createVfxRunner } from "./vfx/runner.ts";
import { toVfxRect } from "./vfx/types.ts";
import { mountRivalBanter } from "./rival-banter.ts";
import { mountIslandAmbient } from "./vfx/ambient.ts";
import {
  buildPlayVfxPlan,
  buildPostCommitSteps,
  createFrostShieldRegistry,
  snapshotBoardGeometry,
} from "./vfx/effects-frost-shield.ts";
import { buildBoardActionVfxSteps } from "./vfx/effects-abilities.ts";
import { buildScoreVfxSteps, playLightLaneShift } from "./vfx/effects-scoring.ts";
import { effects, hint, suggestedCard } from "./guidance";
import { createTutorialGuide } from "./tutorial";
import {
  speak as rawSpeak,
  speakSequence,
  stopVoice,
  setMuted,
  isMuted,
} from "./narration";

const catalog = { ...EXPANSION, ...NIGHT_CARDS, ...DREAM_CARDS };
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
  ...Object.fromEntries(Object.entries(catalog).map(([id, card]) => [id, card.name])) as Record<keyof typeof catalog, string>,
  mirror: "Lustro",
  mimi: "Mimi", cupcake: "Babeczka", kitten: "Kotek", butterfly: "Motyl",
};
const artIndex: Record<CardId, number> = {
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
  ...Object.fromEntries(Object.keys(catalog).map(id => [id, 0])) as Record<keyof typeof catalog, number>,
  mirror: 3,
  mimi: 0, cupcake: 0, kitten: 0, butterfly: 0,
};
const tokenNames: Record<string, string> = {
  odbicie: "Lustrzane Odbicie",
  kropelka: "Kropelka",
  "mini-apple": "Mini-Jabłuszko",
  zyczko: "Życzko",
};
const tokenEffects: Record<string, string> = {
  odbicie: "Słodkie lustrzane odbicie o mocy 1.",
  kropelka: "Mała kropelka o mocy 1.",
  "mini-apple": "Daje +1 mocy jednemu twojemu stworzeniu.",
  zyczko: "Wybierz: +2 mocy jednemu stworzeniu albo dobierz 2 karty.",
};
const displayName = (id: string) =>
  (names as Record<string, string>)[id] ?? tokenNames[id] ?? id;
const laneNames = ["Księżyc", "Gwiazda", "Słońce"];
const laneIcons = ["☾", "✦", "☼"];
const spritePos = (i: number) =>
  `${((i % 4) * 100) / 3}% ${Math.floor(i / 4) * 50}%`;
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export function mountBoard(
  root: HTMLElement,
  initial: State,
  save: (state: State) => void,
  exit: () => void,
  golden: readonly CardId[] = [],
  sparkLesson = false,
): () => void {
  let state = initial;
  const opponentName = () => names[state.opponent ?? "mimi"];
  const speak = rawSpeak;
  const effect = (id: string) =>
    (
      (effects as Record<string, string>)[id] ??
      tokenEffects[id] ??
      "Karta z pojedynku."
    ).replaceAll("Mimi", opponentName());
  let selected: number | null = null;
  let pendingChoice: 0 | 1 | null = null;
  let cakeTargets: Target[] = [];
  let modalKind = "";
  let pointer: {
    id: number;
    index: number;
    x: number;
    y: number;
    moved: boolean;
    mode?: "preview" | "drag";
    ghost?: HTMLElement;
  } | null = null;
  let suppressCardClick = false;
  let aimLine: HTMLElement | null = null;
  let aiTimer: ReturnType<typeof setTimeout> | null = null;
  let toastTimer: ReturnType<typeof setTimeout> | null = null;
  let audioMuted = isMuted();
  let animationBusy = false;
  let cancelPlayAnimation: (() => void) | null = null;
  let disposed = false;
  let status = "Wybierz kartę";
  let scoreRound = 0;
  let previousScores = { emi: 0, mimi: 0 };
  let scoreExplanation = "";
  let scoreDetails = "";
  let scoreComparisons: string[] = [];
  let scoringPending = false;
  let scoreCues: string[] = [];
  let scoreValues: { emi: number; mimi: number; points: number }[] = [];
  let modalOpen = false;
  let tiebreakAcknowledged = false;
  const asset = (n: string) => `${import.meta.env.BASE_URL}dreambound/${n}`;
  const app = document.createElement("section");
  app.className = "db-board-app";
  app.dataset["opponent"] = state.opponent ?? "mimi";
  app.style.setProperty("--dream-gold-crest", `url("${asset("gold-crest.webp")}")`);
  app.style.setProperty("--db-sky", `url("${asset("sky.webp")}")`);
  app.style.setProperty("--db-portraits", `url("${asset("portraits.webp")}")`);
  app.style.setProperty("--island-table", `url("${asset("board-" + (state.opponent ?? "mimi") + ".webp")}")`);
  const stars = document.createElement("div");
  stars.className = "db-stars";
  const main = document.createElement("main");
  main.className = "db-app";
  const toast = document.createElement("div");
  toast.className = "db-toast";
  toast.dataset["testid"] = "toast";
  toast.setAttribute("role", "status");
  const veil = document.createElement("div");
  veil.className = "db-veil";
  veil.dataset["testid"] = "modal";
  app.append(stars, main, toast, veil);
  root.replaceChildren(app);
  const vfx = createVfxRunner(app, {
    registry: createFrostShieldRegistry(),
    playSfx,
  });
  const banter = mountRivalBanter(app, () => state.opponent ?? "mimi");
  const ambient = mountIslandAmbient(vfx.canvasStage, state.opponent ?? "mimi", app);
  const guide = state.tutorial
    ? createTutorialGuide(
        app,
        () => state,
        () => {
          render();
          scheduleAI();
        },
      )
    : null;
  const creatureArt = (c: Creature) =>
    c.card === "dragon"
      ? c.power >= 10
        ? 9
        : c.power >= 5
          ? 8
          : 4
      : (artIndex[c.card] ?? 0);
  const cardArt = (id: string, spell: boolean, position: string) => {
    const url = cardArtUrl(id, import.meta.env.BASE_URL);
    return url ? `background-image:url('${url}');background-size:cover;background-position:center` : `background-image:url('${asset(spell ? "spells.webp" : "portraits.webp")}');background-size:${spell ? spellAtlasSize(id === "apple" || id === "snowflake" ? 0 : 2) : "400% 300%"};background-position:${position}`;
  };
  const cardKind = (id: string) =>
    cardStats(id).power === undefined ? "zaklęcie" : "stworzenie";
  const currentLegal = () =>
    state.currentPlayer === "emi" ? legalActions(state, "emi") : [];
  const commitAction = (
    action: Action,
    options?: {
      readonly animated?: boolean;
      readonly postCommitEvents?: readonly Event[];
      readonly deferScore?: boolean;
    },
  ) => {
    const before = state;
    const result = reduceDuel(state, action);
    if (result.state === state || !result.events.length) return false;
    state = result.state;
    guide?.transition(before, state, action);
    if (action.type === "undo") {
      vfx.cancelAll();
      guide?.syncUndo(state);
    }
    selected = null;
    pendingChoice = null;
    cakeTargets = [];
    if (action.type === "move") {
      if (!options?.animated) playSfx("jump");
    } else if (action.type === "retreat") {
      if (!options?.animated) playSfx("vanish");
    } else if (action.type === "play" && !options?.animated) {
      playSfx("card-play");
    }
    status =
      result.events
        .map((e) =>
          e.type === "score"
            ? "Punktowanie źródła"
            : e.message ||
              (e.card ? `${displayName(e.card)} — ` : "") +
                ({
                  play: "zagrano",
                  move: "Skok na inne źródło",
                  retreat: "Stworzenie wycofane",
                  undo: "Cofnięto ruch",
                  end: "Tura zakończona",
                  score: "Punktowanie źródła",
                  round: "Nowa runda",
                  tiebreak: "Dogrywka!",
                  finish: "Pojedynek zakończony",
                  removed: "Stworzenie zniknęło",
                }[e.type] || ""),
        )
        .filter(Boolean)
        .join(" · ") || status;
    if (
      action.type === "end" &&
      before.turnsThisRound === 1 &&
      before.phase === "duel" &&
      [3, 6, 9].includes(before.round)
    ) {
      scoreRound = before.round;
      previousScores = { ...before.scores };
      const points = before.round === 9 ? 2 : 1;
      const details = before.players.emi.lanes.map((_, i) => {
        const a = lanePower(before, "emi", i);
        const b = lanePower(before, "mimi", i);
        return `${laneNames[i]}: Emi ${a}, ${opponentName()} ${b} — ${a === b ? "remis, bez punktów" : `${a > b ? "Emi" : opponentName()} +${points} pkt`}`;
      });
      scoreValues = before.players.emi.lanes.map((_, i) => ({
        emi: lanePower(before, "emi", i),
        mimi: lanePower(before, "mimi", i),
        points,
      }));
      scoreCues = before.players.emi.lanes.map((_, i) => {
        const a = lanePower(before, "emi", i);
        const b = lanePower(before, "mimi", i);
        return a === b ? "scoreNone" : a > b ? "scoreEmi" : "scoreMimi";
      });
      scoreComparisons = details.map((detail) => detail.split(" — ")[0]!);
      scoreExplanation = `Po rundzie ${before.round} porównano moc każdego źródła: ${points} pkt za wygraną, zero za remis.`;
      scoreDetails = details
        .map((detail) => `<li>${escape(detail)}</li>`)
        .join("");
    }
    scoringPending =
      action.type === "end" &&
      before.turnsThisRound === 1 &&
      before.phase === "duel" &&
      [3, 6, 9].includes(before.round);
    save(state);
    modalOpen = false;
    modalKind = "";
    veil.classList.remove("open", "db-score-recap");
    veil.innerHTML = "";
    main.removeAttribute("inert");
    render();
    if (!disposed) banter.react(result.events, scoringPending);
    if (options?.postCommitEvents?.length && !disposed) {
      const fresh = snapshotBoardGeometry(state, main);
      const steps = buildPostCommitSteps(options.postCommitEvents, fresh.rects);
      if (steps.length > 0) {
        vfx.play(steps, { rects: fresh.rects, elements: fresh.elements });
      }
    }
    if (result.events.some(e => e.type === "intent-blocked")) {
      showToast("Plan udaremniony! Rywal zmienia ruch.");
      speak("intent-blocked");
    }
    if (sparkLesson && action.type === "play" && state.players.emi.hand.length === 0) {
      const success = state.players.emi.lanes.some(lane => lane.some(c => c.card === "cma" && c.power === 2));
      modal(success ? "Iskra zadziałała!" : "Spróbuj innej kolejności",
        success ? "Świetlik dał iskrę, a Ćma ją zużyła. Razem mają 3 mocy za 2 many."
                : "Teraz masz 2 mocy. Połóż najpierw Świetlika, potem Ćmę na tym samym źródle.",
        '<button class="db-action" data-lesson-retry>Jeszcze raz</button><button class="db-action" data-lesson-done>Wróć do Rudka</button>', false);
      app.querySelector("[data-lesson-done]")?.addEventListener("click", exit);
      app.querySelector("[data-lesson-retry]")?.addEventListener("click", () => {
        state = initial;
        closeModal();
        render();
      });
      return true;
    }
    const scored =
      action.type === "end" &&
      before.turnsThisRound === 1 &&
      before.phase === "duel" &&
      [3, 6, 9].includes(before.round);
    const afterScoring = () => {
      if (state.phase === "tiebreak" && before.phase !== "tiebreak")
        showTiebreak();
      else if (state.phase === "finished") {
        stopVoice();
        showResult();
      }
    };
    if (scored && !options?.deferScore) showScore(afterScoring);
    else if (!options?.deferScore) afterScoring();
    if (!options?.deferScore) scheduleAI();
    return true;
  };
  const apply = (action: Action) => {
    if (animationBusy || disposed) return;
    if (sparkLesson && action.type === "end") {
      showToast("Wypróbuj obie karty na tym samym źródle.");
      return;
    }
    if (action.type !== "play") {
      const scoringEnd =
        action.type === "end" &&
        state.turnsThisRound === 1 &&
        state.phase === "duel" &&
        [3, 6, 9].includes(state.round);
      if (action.type === "move" || action.type === "retreat" || scoringEnd) {
        const preview = reduceDuel(state, action);
        if (preview.state === state || !preview.events.length) return;
        animationBusy = true;
        closeModal();
        main.setAttribute("inert", "");
        app.setAttribute("aria-busy", "true");
        const before = snapshotBoardGeometry(state, main);
        const lightBefore = lightLane(state);
        void (async () => {
          try {
            if (action.type === "move" || action.type === "retreat") {
              const steps = buildBoardActionVfxSteps({
                action,
                events: preview.events,
                state,
                rects: before.rects,
                elements: before.elements,
              });
              if (steps.length > 0) {
                const playback = vfx.play(steps, {
                  rects: before.rects,
                  elements: before.elements,
                });
                cancelPlayAnimation = playback.cancel;
                await playback.finished;
              }
              if (disposed) return;
              commitAction(action, { animated: true });
            } else {
              commitAction(action, { animated: true, deferScore: true });
              const after = snapshotBoardGeometry(state, main);
              const steps = buildScoreVfxSteps({
                events: preview.events,
                rects: after.rects,
              });
              if (steps.length > 0) {
                const playback = vfx.play(steps, {
                  rects: after.rects,
                  elements: after.elements,
                });
                cancelPlayAnimation = playback.cancel;
                await playback.finished;
              }
              const lightAfter = lightLane(state);
              if (lightBefore !== lightAfter) {
                await playLightLaneShift(
                  main,
                  lightBefore,
                  lightAfter,
                  window.matchMedia("(prefers-reduced-motion: reduce)").matches,
                );
              }
              if (disposed) return;
              const afterScoring = () => {
                if (state.phase === "tiebreak") showTiebreak();
                else if (state.phase === "finished") {
                  stopVoice();
                  showResult();
                }
              };
              showScore(afterScoring);
            }
          } finally {
            cancelPlayAnimation = null;
            if (!disposed) {
              animationBusy = false;
              app.removeAttribute("aria-busy");
              main.removeAttribute("inert");
              scheduleAI();
            }
          }
        })();
        return;
      }
      commitAction(action);
      return;
    }
    const card = state.players[action.player].hand[action.cardIndex];
    const result = reduceDuel(state, action);
    if (!card || result.state === state || !result.events.length) return;
    let source = main.querySelector<HTMLElement>(action.player === "emi"
      ? `[data-card="${action.cardIndex}"]`
      : ".db-fanbacks");
    if (action.player === "mimi" && (!source || !source.getBoundingClientRect().width))
      source = main.querySelector<HTMLElement>(".db-player:not(.bottom) .db-avatar");
    const slot = (target: Target) => main.querySelector<HTMLElement>(
      `[data-testid="slot-${target.player}-${target.lane}-${target.index}"]`,
    );
    const isCreature = cardStats(card).power !== undefined;
    const artwork = cardArt(card, !isCreature,
      !isCreature
        ? `${((artIndex[card] ?? 0) % 2) * 100}% ${Math.floor((artIndex[card] ?? 0) / 2) * 100}%`
        : spritePos(artIndex[card] ?? 0));
    const sourceBox = source?.getBoundingClientRect();
    const originRect =
      sourceBox && sourceBox.width > 0 && sourceBox.height > 0
        ? toVfxRect(sourceBox)
        : null;
    const snapshot = snapshotBoardGeometry(state, main, {
      action,
      events: result.events,
    });
    const plan = buildPlayVfxPlan({
      action,
      card,
      events: result.events,
      originRect,
      rects: snapshot.rects,
    });
    if (!isCreature && !originRect && plan.preCommitSteps.length === 0) {
      commitAction(action);
      return;
    }
    animationBusy = true;
    main.setAttribute("inert", "");
    app.setAttribute("aria-busy", "true");
    let cancelled = false;
    let activeCancel: (() => void) | null = null;
    cancelPlayAnimation = () => {
      cancelled = true;
      activeCancel?.();
      vfx.cancelAll();
    };
    void (async () => {
      try {
        const reveal = action.player === "mimi" || !isCreature
          ? revealPlayedCard(app, source, displayName(card), artwork, !isCreature)
          : { finished: Promise.resolve(true), cancel: () => {} };
        activeCancel = reveal.cancel;
        const revealed = await reveal.finished;
        if (!revealed || cancelled || disposed) return false;

        if (isCreature) {
          playSfx("card-play");
          const target = slot({
            player: action.player,
            lane: action.lane,
            index: state.players[action.player].lanes[action.lane]?.length ?? 0,
          });
          const flight = animateCreaturePlay({
            root: app,
            source,
            target,
            card: { artStyle: artwork, power: cardStats(card).power! },
          });
          activeCancel = flight.cancel;
          const landed = await flight.finished;
          if (!landed || cancelled || disposed) return false;
        }

        if (plan.preCommitSteps.length > 0) {
          const playback = vfx.play(plan.preCommitSteps, {
            rects: snapshot.rects,
            elements: snapshot.elements,
          });
          activeCancel = playback.cancel;
          await playback.finished;
          if (cancelled || disposed) return false;
        }
        return true;
      } finally {
        activeCancel = null;
      }
    })().then((completed) => {
      cancelPlayAnimation = null;
      if (disposed) return;
      animationBusy = false;
      app.removeAttribute("aria-busy");
      main.removeAttribute("inert");
      if (completed) {
        commitAction(action, {
          animated: true,
          postCommitEvents: plan.postCommitEvents,
        });
      }
    });
  };
  const targetFor = (p: Player, lane: number, index: number): Target => ({
    player: p,
    lane,
    index,
  });
  const modal = (title: string, body: string, footer = "", showClose = true) => {
    if (aiTimer) clearTimeout(aiTimer);
    modalOpen = true;
    veil.innerHTML = `<section class="db-modal" role="dialog" aria-modal="true" aria-labelledby="db-modal-title"><h2 id="db-modal-title">${title}</h2><div>${body}</div><div class="db-modalfoot">${footer}${showClose ? '<button class="db-iconbutton" data-close-modal>Wróć do gry</button>' : ""}</div></section>`;
    veil.classList.add("open");
    (veil.querySelector<HTMLElement>("[data-close-modal]") || veil.querySelector<HTMLElement>("button"))?.focus();
  };
  const closeModal = () => {
    if (modalKind === "result") return;
    const wasGameMenu = modalKind === "game-menu";
    veil.classList.remove("open", "db-score-recap");
    main.removeAttribute("inert");
    modalKind = "";
    modalOpen = false;
    if (wasGameMenu) main.querySelector<HTMLElement>('[data-testid="exit"]')?.focus();
    scheduleAI();
  };
  const showRules = () => {
    modalKind = "rules";
    modal(
      "Jak grać?",
      `${state.opponent && Object.hasOwn(NIGHT_CARDS, state.opponent) ? "<p><b>Plan rywala.</b> Strzałka wskazuje pierwsze zagranie. Dotknij zapowiedzi, by ją odsłuchać. Możesz przeszkodzić rywalowi albo zdobyć inne źródła.</p>" : ""}${state.sparks ? "<p><b>Iskra ⚡</b> Przy każdym źródle możesz zachować jedną iskrę. Zagraj tu Świetlika, potem Ćmę, a zyskasz łącznie 3 mocy.</p>" : ""}${lightLane(state) !== null ? "<p><b>Światło ☀</b> Każde stworzenie w świetle daje o 1 więcej mocy. Po punktowaniu światło zmienia źródło. " + (state.opponent === "rosiczka" ? "Księżyc → Słońce → Księżyc." : "Księżyc → Gwiazda → Słońce.") + "</p>" : ""}<p><b>Cel i rundy.</b> Gracie 9 rund. W każdej rundzie Emi wykonuje turę jako pierwsza, a potem turę wykonuje ${opponentName()}. Wygrywa osoba z większą liczbą punktów.</p><p><b>Twoja tura.</b> Dobierasz kartę (maksymalnie 7 w ręce). Mana odnawia się od 2 w pierwszej rundzie do 10 w dziewiątej. Niewykorzystana mana przepada. Wybierz kartę i dotknij podświetlonego celu albo przeciągnij ją na niego. Możesz zagrać kilka kart, jeśli starczy many; potem zakończ turę.</p><p><b>Źródła i punkty.</b> Na każdym źródle mieszczą się trzy stworzenia, a ich moc się sumuje. Po rundach 3 i 6 większa moc na źródle daje 1 punkt, po rundzie 9 daje 2 punkty. Remis źródła nie daje punktów. Stworzenia i punkty zostają na kolejne rundy.</p><p><b>Ruchy.</b> Każde skaczące stworzenie może raz na turę zmienić źródło, jeśli ma wolne miejsce i spełnia warunek swojej karty. Dotknij stworzenia bez wybranej karty, by je obejrzeć lub wycofać. Przed końcem tury możesz cofnąć ostatnią akcję.</p><p><b>Dogrywka.</b> Przy remisie punktów po rundzie 9 każda osoba ma jedną dodatkową turę: na jednym Księżycu, z 5 punktami many i tym samym zestawem kart. Emi zaczyna, potem turę wykonuje ${opponentName()}. Większa moc wygrywa; przy remisie mocy zwyciężacie wspólnie.</p>`,
    );
  };
  const showGameMenu = () => {
    modalKind = "game-menu";
    const roundSummary = state.phase === "tiebreak"
      ? "Dogrywka · Księżyc"
      : `Runda ${Math.min(state.round, 9)} z 9`;
    modal(
      "Menu pojedynku",
      `<div class="db-menu-summary"><span>${roundSummary}</span><span>Emi <b>${state.scores.emi}</b> : <b>${state.scores.mimi}</b> ${escape(opponentName())}</span></div><div class="db-game-menu-actions"><button class="db-action" data-close-modal>Wróć do gry</button><button class="db-iconbutton" data-testid="rules" type="button">Jak grać?</button><button class="db-iconbutton" data-testid="audio" data-menu-audio type="button">${audioMuted ? "🔇 Dźwięk wyciszony — włącz" : "🔊 Dźwięk włączony — wycisz"}</button><button class="db-iconbutton db-fullscreen" data-testid="fullscreen" data-menu-fullscreen type="button">⛶ Pełny ekran</button>${listenButton("rounds", "Posłuchaj o rundach")}<button class="db-iconbutton db-menu-exit" data-menu-exit type="button">Wróć do menu głównego</button></div>`,
      "",
      false,
    );
    syncFullscreen();
  };
  const showToast = (msg: string) => {
    toast.textContent = msg;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
  };
  const hideCardPreview = () => app.querySelector(".db-card-enlarged")?.remove();
  const showCardPreview = (el: HTMLElement) => {
    hideCardPreview();
    if (selected !== null || modalOpen) return;
    const enlarged = el.cloneNode(true) as HTMLElement;
    enlarged.className = `db-card-enlarged${el.classList.contains("db-golden") ? " db-golden" : ""}`;
    enlarged.removeAttribute("id");
    enlarged.removeAttribute("data-testid");
    enlarged.removeAttribute("data-card");
    enlarged.querySelectorAll("[data-testid], [data-card]").forEach((node) => {
      node.removeAttribute("data-testid");
      node.removeAttribute("data-card");
    });
    enlarged.setAttribute("aria-hidden", "true");
    const rect = el.getBoundingClientRect();
    enlarged.style.left = `${Math.max(8, Math.min(window.innerWidth - 228, rect.left + rect.width / 2 - 110))}px`;
    enlarged.style.top = `${Math.max(8, rect.top - 320)}px`;
    app.append(enlarged);
  };
  type WebkitFullscreenDocument = Document & {
    webkitFullscreenElement?: Element | null;
    webkitFullscreenEnabled?: boolean;
    webkitExitFullscreen?: () => Promise<void> | void;
  };
  type WebkitFullscreenElement = HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  const fullscreenDocument = document as WebkitFullscreenDocument;
  const fullscreenApp = root as WebkitFullscreenElement;
  const standardFullscreen = !!document.fullscreenEnabled && typeof root.requestFullscreen === "function" && typeof document.exitFullscreen === "function";
  const fullscreenElement = () => standardFullscreen ? document.fullscreenElement : fullscreenDocument.webkitFullscreenElement;
  const fullscreenSupported = () => standardFullscreen
    ? !!document.fullscreenEnabled
    : fullscreenDocument.webkitFullscreenEnabled !== false && typeof fullscreenApp.webkitRequestFullscreen === "function" && typeof fullscreenDocument.webkitExitFullscreen === "function";
  const changeFullscreen = () => {
    if (fullscreenElement() === root) {
      return standardFullscreen ? document.exitFullscreen() : fullscreenDocument.webkitExitFullscreen!();
    }
    return standardFullscreen ? root.requestFullscreen() : fullscreenApp.webkitRequestFullscreen!();
  };
  const syncFullscreen = () => {
    const button = app.querySelector<HTMLButtonElement>('[data-testid="fullscreen"]');
    if (!button) return;
    const active = fullscreenElement() === root;
    const supported = fullscreenSupported();
    button.disabled = !supported && !active;
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", active ? "Wyłącz pełny ekran" : "Włącz pełny ekran");
    button.title = button.disabled ? "Pełny ekran nie jest dostępny" : active ? "Wyłącz pełny ekran" : "Włącz pełny ekran";
    button.textContent = active ? "⛶ Wyłącz pełny ekran" : "⛶ Pełny ekran";
  };
  document.addEventListener("fullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenchange", syncFullscreen);
  function render(): void {
    app.dataset["turn"] = state.currentPlayer;
    const me = state.players.emi;
    const legalNow = currentLegal();
    const selectedPlays =
      selected === null
        ? []
        : legalNow.filter(
            (action) =>
              action.type === "play" &&
              action.cardIndex === selected &&
              (pendingChoice === null || action.choice === pendingChoice),
          );
    const hasPlayableCard =
      state.currentPlayer === "emi" &&
      state.phase !== "finished" &&
      legalNow.some((action) => action.type === "play");
    const canUndo = legalNow.some((a) => a.type === "undo");
    const plan = state.phase === "duel" && state.currentPlayer === "emi" ? state.intent : null;
    const destination = plan?.type === "move" ? plan.toLane : plan?.type === "play" ? plan.lane : null;
    const plannedCard = state.intentCard;
    const announcement = destination !== null && plannedCard
      ? `<button class="db-intent" data-intent type="button" aria-label="Posłuchaj planu rywala. ${displayName(plannedCard)}, ${laneNames[destination]}">🔊 ${plan?.type === "move" ? "Skok · " : ""}${displayName(plannedCard)} → ${laneNames[destination]}</button>` : "";
    const renderSide = (p: Player) => {
      const side = state.players[p];
      return `<div class="db-track" data-testid="track-${p}">${side.lanes
        .map((lane, l) => {
          const sum = lanePower(state,p,l);
          const otherSum = lanePower(state,p === "emi" ? "mimi" : "emi",l);
          const lit = lightLane(state) === l;
          const spark = state.sparks?.[p]?.[l];
          const target = p === "mimi" && l === destination;
          const lead =
            sum === otherSum ? "remis" : sum > otherSum ? "przewaga" : "za";
          return `<div class="db-source db-source--lane-${l}${lit ? " db-lit" : ""}${target ? " db-planned" : ""}${state.opponent === "bubu" && p === "mimi" && lane.length >= 2 ? " db-source--honey" : ""}" ${state.opponent === "bubu" && p === "mimi" && lane.length >= 2 ? `role="group" aria-label="${laneNames[l] || "Źródło"}: grupa Bubu, ${lane.length} stworzenia"` : ""} data-testid="lane-${p}-${l}"><div class="db-sourcehead"><button type="button" class="db-lane-emblem" data-listen-lane="${l}" aria-label="Słuchaj o źródle ${laneNames[l] || ""}" title="Słuchaj o źródle ${laneNames[l] || ""}"><span class="icon">${spark ? '<i class="db-spark" role="img" aria-label="Iskra">⚡</i>' : ""}${target ? '<i class="db-plan-pin" aria-label="Cel rywala">➤</i>' : ""}${laneIcons[l] || "✧"}</span><span class="label">${laneNames[l] || "Źródło"}</span></button><b class="power db-power--${lead}" aria-label="Moc na źródle: ${sum}">${lit ? "☀ " : ""}${sum}</b><span class="db-lanelead ${lead}" aria-label="${lead === "remis" ? `Remis między Emi i ${opponentName()}` : lead === "przewaga" ? `Przewaga ${p === "emi" ? "Emi" : names[state.opponent ?? "mimi"]}` : `Mniejsza moc ${p === "emi" ? "Emi" : names[state.opponent ?? "mimi"]}`}">${lead === "remis" ? "=" : lead === "przewaga" ? "↑" : "↓"}</span></div><div class="db-sockets">${Array.from(
            { length: 3 },
            (_, i) => {
              const c = lane[i];
              const legal = selectedPlays.some(
                (a) =>
                  a.type === "play" &&
                  ((a.target?.player === p &&
                    a.target.lane === l &&
                    a.target.index === i) ||
                    a.targets?.some(
                      (target) =>
                        target.player === p &&
                        target.lane === l &&
                        target.index === i,
                    ) ||
                    ((!a.target || a.target.index === -1) &&
                      !a.targets &&
                      p === "emi" &&
                      a.lane === l &&
                      i >= lane.length)),
              );
              const art = c ? creatureArt(c) : 0;
              const label = c
                ? `${displayName(c.card)}, siła ${c.power}${c.shield ? ", tarcza aktywna" : ""}${c.moved ? ", ruch wykorzystany" : ""}`
                : "wolne miejsce";
              return `<button type="button" class="db-socket ${c ? "filled" : ""} ${c?.shield ? "has-shield" : ""} ${c && p === "emi" && golden.includes(c.card) ? "db-golden" : ""} ${legal ? "legal" : ""}" data-side="${p}" data-lane="${l}" data-index="${i}" ${c?.instanceId !== undefined ? `data-creature-id="${c.instanceId}"` : ""} data-testid="slot-${p}-${l}-${i}" aria-label="${p === "emi" ? "Emi" : names[state.opponent ?? "mimi"]}, ${laneNames[l] || "Źródło"}, ${label}" >${c ? `<span class="db-socketart" style="${cardArt(c.card, false, spritePos(art))}"></span><span class="db-socketpower">${c.power}</span>${c.shield ? '<span class="db-shield-bubble" aria-hidden="true"></span>' : ""}` : ""}</button>`;
            },
          ).join("")}</div></div>`;
        })
        .join("")}</div>`;
    };
    const active = state.currentPlayer === "emi" ? "Twoja tura" : `Ruch ${opponentName()}`;
    const menuOrbIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.5" opacity=".55"/><path d="M7.5 9h9M7.5 12h9M7.5 15h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    const undoIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 7 4 12l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12h9a5 5 0 1 1 0 10h-2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
    const hintIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.5 18h5M10 21h4M12 3a6 6 0 0 0-3.5 10.8c.6.5 1 1.2 1 2v.2h5v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    hideCardPreview();
    main.innerHTML = `
      <div class="db-title"><div class="db-eyebrow">${state.phase === "tiebreak" ? "Jedno źródło rozstrzygnie remis" : "Przyjaźń ponad zwycięstwo"}</div><h1>Bitwa pod gwiazdami</h1><div class="db-subtitle" data-testid="${state.phase === "finished" ? "winner" : "player"}">${state.phase === "finished" ? winnerText() : active}</div></div>
      <section class="db-board" aria-label="Plansza pojedynku">
        <div class="db-player">
          <div class="db-round-crest">${topHud(state)}${middleHud(state)}</div>
          <div class="db-hero-plaque"><div class="db-identity"><div class="db-avatar"><div class="db-portrait" style="background-image:url('${opponentArt(state.opponent ?? "mimi", import.meta.env.BASE_URL)}');background-size:cover;background-position:center"></div></div><div><div class="db-name">${names[state.opponent ?? "mimi"]}</div><div class="db-role">Rywal</div></div></div><div class="db-score"><strong data-testid="score-mimi">${String(state.scores.mimi).padStart(2, "0")}</strong><span>Pkt</span></div></div>
          <div class="db-opponent-corner"><div class="db-opponent-extra"><div class="db-mimi-deck" aria-label="Karty przeciwnika"><span class="db-fanbacks">${Array.from({ length: Math.min(3, state.players.mimi.hand.length) }, (_, i) => `<i class="db-card-back" style="--rot:${(i - 1) * 8}deg"></i>`).join("")}</span><span class="db-deck-stack"></span><b class="db-deck-count">${state.players.mimi.deck.length}</b></div>${manaHud(state, "mimi")}</div><button class="db-menu-orb${audioMuted ? " is-muted" : ""}" data-testid="exit" type="button" aria-label="Menu pojedynku" title="Menu pojedynku">${menuOrbIcon}<span class="db-menu-orb__label">Menu</span></button></div>
          ${renderSide("mimi")}
        </div>
        <div class="db-horizon">
          <div class="db-horizon-center">${announcement}${guide?.paused() && selected === null ? "" : helpStrip(guide?.paused() ? "" : sparkLesson ? "Zagraj Świetlika, a potem Ćmę na tym samym źródle." : hint(state, selected).replaceAll("Mimi", opponentName()), "")}</div>
          <div class="db-actionrow"><button class="db-action${state.currentPlayer === "emi" && state.phase !== "finished" && !hasPlayableCard ? " db-action--ready" : ""}" data-testid="end-turn" ${state.currentPlayer !== "emi" || state.phase === "finished" ? "disabled" : ""}>${state.phase === "finished" ? "Koniec" : state.currentPlayer !== "emi" ? `Ruch ${opponentName()}` : "Zakończ turę"}</button><span class="db-status" data-testid="status" aria-live="polite">${escape(status)}</span></div>
        </div>
        <div class="db-player bottom">
          ${renderSide("emi")}
          <div class="db-quicktools"><button class="db-tool-orb" data-testid="undo" type="button" ${!canUndo ? "disabled" : ""} aria-label="Cofnij ruch" title="Cofnij ruch">${undoIcon}</button><button class="db-tool-orb" data-testid="help-hint" type="button" ${guide?.paused() ? "hidden" : ""} ${state.currentPlayer !== "emi" || state.phase === "finished" ? "disabled" : ""} aria-label="Pokaż podpowiedź do ruchu" title="Podpowiedź">${hintIcon}</button><div class="db-mydeck" aria-label="Karty w talii Emi"><span class="db-deck-stack"></span><b class="db-deck-count">${me.deck.length}</b></div></div>
          <div class="db-hero-plaque"><div class="db-identity"><div class="db-avatar"><div class="db-portrait" style="background-position:${spritePos(10)}"></div></div><div><div class="db-name">Emi</div><div class="db-role">Wędrowniczka</div></div></div><div class="db-score"><strong data-testid="score-emi">${String(state.scores.emi).padStart(2, "0")}</strong><span>Pkt</span></div></div>
          <div class="db-emi-mana-wrap">${manaHud(state, "emi", selected === null ? undefined : cardStats(me.hand[selected]!).cost)}</div>
        </div>
      </section>
      <div class="db-hand-area"><div class="db-hands" data-testid="hand" aria-label="Twoje karty" style="--count:${me.hand.length}">${me.hand
        .map((id, i) => {
          const c = cardStats(id);
          const power =
            c.power ??
            (id === "apple"
              ? "+2"
              : id === "snowflake"
                ? "−2"
                : id === "cake"
                  ? "+4"
                  : id === "piorko" ? "🛡" : "↗");
          const art = artIndex[id] ?? 0;
          const unaffordable = c.cost > state.energy && state.phase !== "tiebreak";
          const playable = state.currentPlayer === "emi" && state.phase !== "finished" && legalNow.some((a) => a.type === "play" && a.cardIndex === i);
          const suggested = selected === null && suggestedCard(state) === id;
          const spread = me.hand.length > 5 ? 1.6 : 2.6;
          const drop = me.hand.length > 5 ? 1.5 : 2.5;
          const offset = i - (me.hand.length - 1) / 2;
          return `<button type="button" class="db-card ${c.power === undefined ? "db-card--spell" : ""} ${golden.includes(id) ? "db-golden" : ""} ${selected === i ? "selected" : ""} ${playable ? "is-playable" : ""} ${unaffordable ? "is-unaffordable" : ""} ${suggested ? "is-suggested" : ""}" data-card="${i}" data-testid="card-${i}" aria-pressed="${selected === i}" aria-label="${displayName(id)}, koszt many ${c.cost}, ${c.power === undefined ? `zaklęcie, efekt ${power}` : `moc ${power}`}. ${escape(effect(id))}" style="--rot:${offset * spread}deg;--y:${Math.abs(offset) * drop}px;"><span class="db-cardinner"><span class="db-cardportrait" style="${cardArt(id, c.power === undefined, c.power === undefined ? `${(art % 2) * 100}% ${Math.floor(art / 2) * 100}%` : spritePos(art))}"></span><span class="db-cost"><span class="db-stat-icon" aria-hidden="true">◆</span><strong>${c.cost}</strong></span><span class="db-badge ${c.power === undefined ? "db-badge--spell" : ""}"><span class="db-stat-icon" aria-hidden="true">${c.power === undefined ? "✦" : "✹"}</span><strong>${power}</strong></span><span class="db-ribbon">${displayName(id)}</span></span><span class="db-tag">${cardKind(id)}</span><span class="db-card-description">${escape(effect(id))}</span></button>`;
        })
        .join("")}</div></div>`;
    bind();
    syncFullscreen();
    if (scoringPending) app.querySelector(".db-tutorial")?.remove();
    else guide?.render();
    banter.sync();
  }
  function showScore(done: () => void): void {
    const recap = () => {
      if (aiTimer) clearTimeout(aiTimer);
      modalOpen = true;
      modalKind = "score-recap";
      const marker = main.querySelector<HTMLElement>(`[data-score-round="${scoreRound}"]`);
      marker?.classList.add("db-recap-origin");
      const rect = marker?.getBoundingClientRect();
      if (rect) {
        veil.style.setProperty("--recap-origin-x", `${rect.left + rect.width / 2}px`);
        veil.style.setProperty("--recap-origin-y", `${rect.top + rect.height / 2}px`);
      }
      const opponent = escape(opponentName());
      const crystals = (count: number) => `<span class="db-recap-crystals" aria-hidden="true">${Array.from({ length: count }, () => '<i class="db-recap-crystal"></i>').join("")}</span>`;
      const rows = scoreValues.map((value, i) => {
        const winner = value.emi === value.mimi ? "tie" : value.emi > value.mimi ? "emi" : "mimi";
        const award = winner === "tie" ? "Taka sama moc — bez punktów" : `${winner === "emi" ? "Emi" : opponent} ma większą moc i zdobywa +${value.points} ${value.points === 1 ? "punkt" : "punkty"}!`;
        return `<article class="db-recap-source ${winner}" data-testid="score-recap-source"><h3>${laneIcons[i]} ${laneNames[i]}</h3><div class="db-recap-comparison"><div class="db-recap-player"><span class="db-recap-portrait emi" aria-hidden="true"></span><b>Emi</b><strong>${value.emi}</strong></div><span class="db-recap-versus">kontra</span><div class="db-recap-player"><span class="db-recap-portrait mimi" aria-hidden="true" style="background-image:url('${opponentArt(state.opponent ?? "mimi", import.meta.env.BASE_URL)}');background-size:cover;background-position:center"></span><b>${opponent}</b><strong>${value.mimi}</strong></div></div><div class="db-recap-award" aria-label="${award}">${winner === "tie" ? '<span aria-hidden="true">= &nbsp;0</span><small>Remis</small>' : `<span class="db-recap-award-name" aria-hidden="true">${winner === "emi" ? "Emi" : opponent}</span><span class="db-recap-award-points" aria-hidden="true">+${value.points}</span>${crystals(value.points)}`}</div></article>`;
      }).join("");
      const emiEarned = state.scores.emi - previousScores.emi;
      const mimiEarned = state.scores.mimi - previousScores.mimi;
      const equation = (name: string, previous: number, earned: number, total: number) => `<div class="db-recap-equation" aria-label="${name}: ${previous} plus ${earned} równa się ${total} punktów"><b>${name}</b><div class="db-recap-math" aria-hidden="true"><span class="db-recap-number"><strong>${previous}</strong>${crystals(previous)}</span><span class="db-recap-operator">+</span><span class="db-recap-number gained"><strong>${earned}</strong>${crystals(earned)}</span><span class="db-recap-operator">=</span><span class="db-recap-number total"><strong>${total}</strong>${crystals(total)}</span></div></div>`;
      const final = state.phase === "finished";
      if (final) {
        stopVoice();
        if (state.opponent && Object.hasOwn(NIGHT_CARDS, state.opponent))
          speak(state.winner === "emi" ? "night-win" : state.winner === "shared" ? "night-shared" : "night-loss");
        if (state.tutorial && !guide?.isSkipped())
          speak(`lesson-${state.winner === "shared" ? "shared" : state.winner === "emi" ? "win" : "loss"}`);
      }
      veil.innerHTML = `<section class="db-recap-card" role="dialog" aria-modal="true" aria-labelledby="db-recap-title" data-testid="score-recap"><header class="db-recap-heading"><h2 id="db-recap-title">${final ? escape(winnerText()) : `Punkty po rundzie ${scoreRound}`}</h2>${final ? `<p>Punkty po rundzie ${scoreRound}</p>` : ""}<p>Większa moc na źródle daje ${scoreRound === 9 ? "2 punkty" : "1 punkt"}. Przy remisie nikt nie dostaje punktów.</p></header><div class="db-recap-sources">${rows}</div><div class="db-recap-result"><p>Razem punktów</p><div class="db-recap-equations">${equation("Emi", previousScores.emi, emiEarned, state.scores.emi)}${equation(opponent, previousScores.mimi, mimiEarned, state.scores.mimi)}</div></div><button type="button" class="db-recap-continue" data-testid="score-recap-continue" ${final ? "data-result-exit" : ""}>Dalej</button></section>`;
      veil.classList.add("open", "db-score-recap");
      app.querySelector<HTMLElement>(".db-app")?.setAttribute("inert", "");
      const button = veil.querySelector<HTMLButtonElement>('[data-testid="score-recap-continue"]')!;
      button.focus();
      const trapFocus = (event: KeyboardEvent) => {
        if (event.key === "Tab") {
          event.preventDefault();
          button.focus();
        }
      };
      veil.addEventListener("keydown", trapFocus);
      button.addEventListener("click", () => {
        veil.removeEventListener("keydown", trapFocus);
        if (final) {
          exit();
          return;
        }
        marker?.classList.remove("db-recap-origin");
        veil.classList.remove("open", "db-score-recap");
        app.querySelector<HTMLElement>(".db-app")?.removeAttribute("inert");
        modalKind = "";
        modalOpen = false;
        scoringPending = false;
        render();
        done();
        if (!modalOpen) app.querySelector<HTMLElement>('[data-testid="end-turn"]')?.focus();
        scheduleAI();
      });
    };
    if (!state.tutorial || guide?.isSkipped()) {
      recap();
      return;
    }
    let index = 0;
    const show = () => {
      if (index < scoreComparisons.length) {
        speak(index === 0 ? "lesson-scoring" : index === 1 ? "star" : "sun");
        const value = scoreValues[index]!;
        modal(
          "Porównujemy źródła",
          `<div class="db-score-lesson"><div class="db-score-symbol">${laneIcons[index]} <span>${laneNames[index]}</span></div><p>Porównaj moce. Punkty zobaczymy za chwilę.</p><div class="db-score-versus"><div><span class="db-score-portrait emi"></span><b>Emi</b><strong>${value.emi}</strong></div><em>kontra</em><div><span class="db-score-portrait mimi" style="background-image:url('${opponentArt(state.opponent ?? "mimi", import.meta.env.BASE_URL)}');background-size:cover;background-position:center"></span><b>${opponentName()}</b><strong>${value.mimi}</strong></div></div></div>`,
          '<button class="db-action" data-score-next>Dalej</button>',
        );
      } else {
        if (scoreValues[0]?.points !== 2)
          speakSequence(...scoreCues.map((cue) => "lesson-" + cue));
        recap();
        return;
      }
      modalKind = "tutorial-score";
      app.querySelector("[data-close-modal]")?.remove();
      app.querySelector("[data-score-next]")?.addEventListener("click", () => {
        index++;
        show();
      });
      app
        .querySelector("[data-score-finish]")
        ?.addEventListener("click", () => {
          closeModal();
          scoringPending = false;
          render();
          done();
          scheduleAI();
        });
    };
    show();
  }
  function showTiebreak(): void {
    if (state.tutorial && !guide?.isSkipped())
      speakSequence("lesson-tie", "lesson-tieRules");
    modalKind = "tiebreak";
    modal(
      `Remis ${state.scores.emi} : ${state.scores.mimi} · Dogrywka`,
      `<p>Po dziewięciu rundach punkty są równe. ${escape(scoreExplanation)}</p>${scoreDetails ? `<ul>${scoreDetails}</ul>` : ""}<p>Teraz gracie tylko o Księżyc. Każda z was ma 5 punktów many i taki sam zestaw kart. Emi zaczyna, potem turę wykonuje ${opponentName()}; każda z was ma tylko jedną dodatkową turę. Większa moc wygrywa; jeśli moce będą równe, zwyciężacie wspólnie.</p>`,
    );
  }
  function selectCard(index: number): void {
    if (state.currentPlayer !== "emi" || state.phase === "finished") return;
    const card = state.players.emi.hand[index];
    if (!card) return;
    if (guide && !guide.allows("card", card)) return;
    guide?.performed("card");
    if (selected === index) {
      const spell = cardStats(card).power === undefined;
      const art = artIndex[card] ?? 0;
      const position = spell
        ? `${(art % 2) * 100}% ${Math.floor(art / 2) * 100}%`
        : spritePos(art);
      if (Object.hasOwn(CARDS, card)) speak(card);
      modal(
        `${displayName(card)} · koszt ${cardStats(card).cost}`,
        `<div class="db-inspect-card ${golden.includes(card) ? "db-golden" : ""}"><span class="db-inspect-art" style="${cardArt(card, spell, position)}"></span><p>${effect(card)}</p></div>`,
        Object.hasOwn(CARDS, card) && hasCardVoice(card) ? listenButton(card) : "",
      );
      return;
    }
    selected = index;
    pendingChoice = null;
    if (!guide?.paused() && Object.hasOwn(CARDS, card)) speak(card);
    cakeTargets = [];
    const legal = legalActions(state, "emi").filter(
      (a) => a.type === "play" && a.cardIndex === index,
    );
    if (!legal.length) status = `${displayName(card)}: za mało many albo brak celu`;
    else
      status =
        card === "cake"
          ? "Tort: wybierz cztery punkty wśród swoich stworzeń"
          : cardStats(card).power !== undefined
            ? legal.some(a => a.type === "play" && a.target && a.target.index >= 0) ? "Dotknij sojusznika albo pustego źródła" : "Wybierz wolne miejsce Emi"
            : card === "snowflake"
              ? `Wybierz stworzenie ${opponentName()}`
              : `${displayName(card)}: wybierz swoje stworzenie`;
    render();
    if (legal.some((a) => a.type === "play" && a.choice !== undefined))
      showChoiceModal(index);
  }
  function showChoiceModal(cardIndex: number): void {
    const plays = currentLegal().filter(
      (a): a is Extract<Action, { type: "play" }> =>
        a.type === "play" && a.cardIndex === cardIndex,
    );
    const canBuff = plays.some((a) => a.choice === 0);
    const canDraw = plays.some((a) => a.choice === 1);
    modalKind = "choose";
    modal(
      "Wybierz życzenie",
      `${canBuff ? '<button class="db-action" data-choose="0" type="button">+2 mocy</button>' : ""}${canDraw ? '<button class="db-action" data-choose="1" type="button">Dobierz 2 karty</button>' : ""}`,
    );
    veil.querySelectorAll<HTMLElement>("[data-choose]").forEach((button) => {
      button.onclick = () => {
        const choice = Number(button.dataset["choose"]) as 0 | 1;
        if (choice === 1) {
          const action = plays.find((a) => a.choice === 1);
          closeModal();
          if (action) apply(action);
          return;
        }
        pendingChoice = 0;
        closeModal();
        status = "Dotknij swoje stworzenie, które ma dostać +2 mocy";
        render();
      };
    });
  }
  function winnerText(): string {
    return state.winner === "shared"
      ? "Wspólne zwycięstwo!"
      : state.winner === "emi"
        ? "Emi wygrywa pojedynek!"
        : `${opponentName()} wygrywa pojedynek!`;
  }
  function showResult(): void {
    modalKind = "result";
    app.querySelector<HTMLElement>(".db-app")?.setAttribute("inert", "");
    if (state.opponent && Object.hasOwn(NIGHT_CARDS, state.opponent))
      speak(state.winner === "emi" ? "night-win" : state.winner === "shared" ? "night-shared" : "night-loss");
    if (state.tutorial && !guide?.isSkipped())
      speak(
        `lesson-${state.winner === "shared" ? "shared" : state.winner === "emi" ? "win" : "loss"}`,
      );
    const tie = state.players.emi.lanes.length === 1;
    const text =
      state.winner === "shared"
        ? "Wasze moce zrównały się. Świętujcie wspólne zwycięstwo!"
        : state.winner === "emi"
          ? tie
            ? "Emi miała większą moc na Księżycu w dogrywce."
            : "Emi zdobyła więcej punktów na źródłach."
          : tie
            ? `${opponentName()} miała większą moc na Księżycu w dogrywce.`
            : `${opponentName()} zdobyła więcej punktów na źródłach.`;
    modal(
      winnerText(),
      `<p>${text}</p>${tie ? "" : `<p>${escape(scoreExplanation)}</p>${scoreDetails ? `<ul>${scoreDetails}</ul>` : ""}<p>Wynik: Emi ${state.scores.emi} · ${names[state.opponent ?? "mimi"]} ${state.scores.mimi}</p>`}`,
      `<button class="db-action" data-result-exit>Dalej</button>`,
      false,
    );
    app
      .querySelector<HTMLElement>("[data-result-exit]")
      ?.addEventListener("click", exit);
  }
  function pickSlot(p: Player, lane: number, index: number): void {
    if (state.currentPlayer !== "emi" || state.phase === "finished") return;
    if (guide && !guide.allows("slot", lane, index)) return;
    if (guide && p !== "emi" && guide.paused()) return;
    if (selected === null) {
      const c = state.players[p].lanes[lane]?.[index];
      if (c) {
        if (Object.hasOwn(CARDS, c.card)) speak(c.card);
        modalKind = `creature:${lane}:${index}`;
        modal(
          `${displayName(c.card)} · siła ${c.power}`,
          `<p>${p === "emi" ? "Emi" : names[state.opponent ?? "mimi"]} na źródle ${laneNames[lane] || "Snu"}. ${effect(c.card)} ${c.shield ? "Tarcza jest aktywna." : ""} ${ability(c.card) === "move" && !c.moved ? "Sprawdź dostępne skoki." : ""}</p>`,
          (Object.hasOwn(CARDS, c.card) && hasCardVoice(c.card)
            ? listenButton(c.card)
            : "") +
            (p === "emi"
              ? `<button class="db-action secondary" data-modal-retreat>Wycofaj stworzenie</button>${ability(c.card) === "move" && !c.moved ? '<button class="db-action" data-modal-move>Przesuń stworzenie</button>' : ""}`
              : ""),
        );
        return;
      }
    }
    const cardIndex = selected as number;
    const id = state.players.emi.hand[cardIndex];
    if (!id) return;
    if (id === "wazka" && p === "emi" && index >= state.players.emi.lanes[lane]!.length) {
      const choices = currentLegal().filter((a): a is Extract<Action, {type:"play"}> =>
        a.type === "play" && a.cardIndex === cardIndex && a.lane === lane && a.target?.index === -1);
      if (choices.length) {
        modal("Dokąd skopiować iskrę?", choices.map((a,i) =>
          `<button class="db-action" data-copy="${i}">${laneNames[a.target!.lane]}</button>`).join(""));
        app.querySelectorAll<HTMLElement>("[data-copy]").forEach((el,i) => {
          el.onclick = () => { closeModal(); apply(choices[i]!); };
        });
        return;
      }
    }
    if (id === "cake") {
      const t = targetFor(p, lane, index);
      if (p !== "emi" || !state.players.emi.lanes[lane]?.[index]) {
        showToast("Tort wzmacnia tylko stworzenia Emi");
        return;
      }
      cakeTargets.push(t);
      status = `Tort: ${cakeTargets.length} z 4 punktów rozdzielono`;
      if (cakeTargets.length === 4) {
        const count = (items: Target[], t: Target) =>
          items.filter(
            (x) =>
              x.player === t.player && x.lane === t.lane && x.index === t.index,
          ).length;
        const action = legalActions(state, "emi").find(
          (a) =>
            a.type === "play" &&
            a.cardIndex === cardIndex &&
            a.targets?.length === 4 &&
            cakeTargets.every(
              (t) => count(a.targets || [], t) === count(cakeTargets, t),
            ),
        );
        if (action) apply(action);
        else showToast("Ten podział tortu nie jest dostępny");
      } else render();
      return;
    }
    const choicePlays = legalActions(state, "emi").filter(
      (a) =>
        a.type === "play" &&
        a.cardIndex === cardIndex &&
        a.choice !== undefined,
    );
    if (choicePlays.length && pendingChoice === null) {
      showChoiceModal(cardIndex);
      return;
    }
    const action = legalActions(state, "emi").find(
      (a) =>
        a.type === "play" &&
        a.cardIndex === cardIndex &&
        (pendingChoice === null || a.choice === pendingChoice) &&
        ((a.target?.player === p &&
          a.target.lane === lane &&
          a.target.index === index) ||
          (!a.target &&
            !a.targets &&
            p === "emi" &&
            a.lane === lane &&
            index >= (state.players.emi.lanes[lane]?.length ?? 0))),
    );
    if (action) {
      guide?.performed("slot");
      apply(action);
      return;
    }
    if (p === "emi" && state.players.emi.lanes[lane]?.[index]) {
      const c = state.players.emi.lanes[lane][index]!;
      modalKind = `creature:${lane}:${index}`;
      modal(
        `${displayName(c.card)} · siła ${c.power}`,
        `<p>${effect(c.card)} Źródło ${laneNames[lane] || "Snu"} · ${c.shield ? "tarcza aktywna" : "bez tarczy"}${ability(c.card) === "move" && !c.moved ? " · stworzenie może jeszcze przeskoczyć" : ""}</p>`,
        `<button class="db-action secondary" data-modal-retreat>Wycofaj stworzenie</button>${ability(c.card) === "move" && !c.moved ? '<button class="db-action" data-modal-move>Przesuń stworzenie</button>' : ""}`,
      );
    } else showToast("Wybierz podświetlone miejsce");
  }
  function showLegalHint(): void {
    if (state.currentPlayer !== "emi" || state.phase === "finished") return;
    selected = null;
    pendingChoice = null;
    cakeTargets = [];
    render();
    const action = currentLegal().find(
      (candidate) => candidate.type === "play",
    );
    if (!action || action.type !== "play") {
      app
        .querySelector('[data-testid="end-turn"]')
        ?.classList.add("db-legal-hint");
      showToast("Nie ma dostępnej karty. Zakończ turę.");
      return;
    }
    const card = state.players.emi.hand[action.cardIndex];
    app
      .querySelector(`[data-card="${action.cardIndex}"]`)
      ?.classList.add("db-legal-hint");
    const target = action.target || action.targets?.[0];
    const side = target?.player || "emi";
    const lane = target?.lane ?? action.lane;
    const index = target?.index ?? state.players.emi.lanes[lane]?.length ?? 0;
    app
      .querySelector(`[data-testid="slot-${side}-${lane}-${index}"]`)
      ?.classList.add("db-legal-hint");
    if (card) {
      showToast(`Spróbuj: ${displayName(card)} i podświetlone miejsce.`);
      if (Object.hasOwn(CARDS, card)) speak(card);
    }
  }
  function bind(): void {
    app.querySelector("[data-intent]")?.addEventListener("click", () => {
      const plan = state.intent;
      if (plan?.type === "play" || plan?.type === "move") {
        const lane = plan.type === "play" ? plan.lane : plan.toLane;
        const id = state.intentCard;
        speakSequence("intent-" + plan.type, "intent-" + lane, ...(id ? [id] : []));
      }
    });
    app.querySelector<HTMLButtonElement>('[data-testid="fullscreen"]')?.addEventListener("click", () => {
      try {
        void Promise.resolve(changeFullscreen()).catch(() => {
          syncFullscreen();
          showToast("Nie udało się zmienić trybu pełnego ekranu.");
        });
      } catch {
        syncFullscreen();
        showToast("Nie udało się zmienić trybu pełnego ekranu.");
      }
    });
    app.onclick = (event) => {
      const target = event.target as HTMLElement;
      if (
        selected === null ||
        guide?.paused() ||
        target.closest("button, .db-tutorial, .db-veil, .db-card")
      )
        return;
      selected = null;
      cakeTargets = [];
      status = "Wybierz kartę";
      render();
    };
    app
      .querySelector<HTMLElement>("[data-listen-preview]")
      ?.addEventListener("click", (event) => {
        event.stopPropagation();
        speak(
          (event.currentTarget as HTMLElement).dataset["listenPreview"] || "",
        );
      });
    app.querySelectorAll<HTMLElement>("[data-listen-lane]").forEach((el) => {
      el.addEventListener("click", (event) => {
        event.stopPropagation();
        const l = Number(el.dataset["listenLane"]);
        speakSequence(...(lightLane(state) === l ? ["night-light"] : []),
          ...(state.sparks?.emi?.[l] ? ["night-spark"] : []), ["moon","star","sun"][l] ?? "moon");
      });
    });
    app
      .querySelector<HTMLElement>("[data-listen-rounds]")
      ?.addEventListener("click", () => speak("rounds"));
    app.querySelectorAll<HTMLElement>("[data-card]").forEach((el) => {
      let holdTimer: ReturnType<typeof setTimeout> | undefined;
      const hidePreview = hideCardPreview;
      const showPreview = () => showCardPreview(el);
      el.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") showPreview(); });
      el.addEventListener("pointerleave", hidePreview);
      el.addEventListener("focus", () => { if (el.matches(":focus-visible")) showPreview(); });
      el.addEventListener("blur", hidePreview);
      el.addEventListener("pointerup", () => { clearTimeout(holdTimer); hidePreview(); });
      el.addEventListener("pointercancel", () => { clearTimeout(holdTimer); hidePreview(); });
      el.addEventListener("pointermove", (event) => {
        if (pointer && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 8) {
          clearTimeout(holdTimer);
          hidePreview();
        }
      });
      el.addEventListener("pointerdown", (e) => {
        const ev = e as PointerEvent;
        if (ev.pointerType === "touch") holdTimer = setTimeout(showPreview, 450);
        pointer = {
          id: ev.pointerId,
          index: Number(el.dataset["card"]),
          x: ev.clientX,
          y: ev.clientY,
          moved: false,
        };
      });
      el.addEventListener("click", () => {
        if (suppressCardClick) { suppressCardClick = false; return; }
        selectCard(Number(el.dataset["card"]));
      });
    });
    app
      .querySelectorAll<HTMLElement>("[data-side]")
      .forEach((el) =>
        el.addEventListener("click", () =>
          pickSlot(
            el.dataset["side"] as Player,
            Number(el.dataset["lane"]),
            Number(el.dataset["index"]),
          ),
        ),
      );
    app
      .querySelector<HTMLElement>('[data-testid="end-turn"]')
      ?.addEventListener("click", () => {
        if (guide && !guide.allows("end")) return;
        guide?.performed("end");
        apply({ type: "end", player: "emi" });
      });
    app
      .querySelector<HTMLElement>('[data-testid="undo"]')
      ?.addEventListener("click", () => apply({ type: "undo", player: "emi" }));
    app
      .querySelector<HTMLElement>('[data-testid="exit"]')
      ?.addEventListener("click", showGameMenu);
    app
      .querySelector<HTMLElement>('[data-testid="audio"]')
      ?.addEventListener("click", () => {
        audioMuted = !audioMuted;
        setMuted(audioMuted);
        render();
      });
    app
      .querySelector<HTMLElement>('[data-testid="help-hint"]')
      ?.addEventListener("click", showLegalHint);
  }
  const onVeilClick = (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.closest("[data-menu-exit]")) {
      stopVoice();
      exit();
      return;
    }
    if (t.closest('[data-testid="rules"]')) {
      showRules();
      return;
    }
    if (t.closest("[data-menu-audio]")) {
      audioMuted = !audioMuted;
      setMuted(audioMuted);
      main.querySelector<HTMLElement>('[data-testid="exit"]')?.classList.toggle("is-muted", audioMuted);
      showGameMenu();
      return;
    }
    if (t.closest("[data-menu-fullscreen]")) {
      try {
        void Promise.resolve(changeFullscreen()).then(syncFullscreen).catch(() => {
          syncFullscreen();
          showToast("Nie udało się zmienić trybu pełnego ekranu.");
        });
      } catch {
        syncFullscreen();
        showToast("Nie udało się zmienić trybu pełnego ekranu.");
      }
      return;
    }
    if (
      (t === veil &&
        modalKind !== "result" &&
        modalKind !== "tiebreak" &&
        modalKind !== "tutorial-score" &&
        modalKind !== "score-recap") ||
      t.closest("[data-close-modal]")
    ) {
      if (modalKind === "tiebreak") tiebreakAcknowledged = true;
      closeModal();
      return;
    }
    const listen = t.closest<HTMLElement>("[data-listen]");
    if (listen) {
      speak(listen.dataset["listen"] || "");
      return;
    }
    if (t.closest("[data-modal-retreat]")) {
      const m = modalKind.match(/creature:(\d+):(\d+)/);
      if (m)
        apply({
          type: "retreat",
          player: "emi",
          lane: Number(m[1]),
          index: Number(m[2]),
        });
      return;
    }
    if (t.closest("[data-modal-move]")) {
      const m = modalKind.match(/creature:(\d+):(\d+)/);
      if (m) {
        const from = Number(m[1]),
          idx = Number(m[2]);
        closeModal();
        modal(
          "Przesuń stworzenie",
          `<p>Wybierz dostępne źródło.</p>${currentLegal()
            .flatMap(a => a.type === "move" && a.fromLane === from && a.index === idx ? [a.toLane] : [])
            .map(
              (l) =>
                `<button class="db-action" data-to-lane="${l}">${laneNames[l] || "Źródło"}</button>`,
            )
            .join("")}`,
        );
        veil.querySelectorAll<HTMLElement>("[data-to-lane]").forEach(
          (b) =>
            (b.onclick = () =>
              apply({
                type: "move",
                player: "emi",
                fromLane: from,
                index: idx,
                toLane: Number(b.dataset["toLane"]),
              })),
        );
      }
      return;
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab" && modalOpen && modalKind === "game-menu") {
      const buttons = [...app.querySelectorAll<HTMLButtonElement>('.db-veil.open button:not([disabled])')];
      if (buttons.length && (event.shiftKey ? document.activeElement === buttons[0] : document.activeElement === buttons.at(-1))) {
        event.preventDefault();
        (event.shiftKey ? buttons.at(-1) : buttons[0])?.focus();
      }
    }
    if (event.key === "Escape" && modalOpen && modalKind === "game-menu") {
      event.preventDefault();
      closeModal();
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    if (!pointer.mode && Math.hypot(dx, dy) > 8)
      pointer.mode = Math.abs(dx) > Math.abs(dy) ? "preview" : "drag";
    if (pointer.mode === "preview" && dy < -24 && Math.abs(dy) > Math.abs(dx) * .5)
      pointer.mode = "drag";
    if (pointer.mode === "preview") {
      pointer.moved = true;
      const card = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-card]");
      if (card && app.contains(card)) showCardPreview(card);
      return;
    }
    if (pointer.mode === "drag") {
      pointer.moved = true;
      hideCardPreview();
      if (selected !== pointer.index) selectCard(pointer.index);
      if (!pointer.ghost) {
        const card = app.querySelector<HTMLElement>(
          `[data-card=\"${pointer.index}\"]`,
        );
        if (card) {
          pointer.ghost = card.cloneNode(true) as HTMLElement;
          pointer.ghost.classList.add("db-drag-ghost");
          pointer.ghost.setAttribute("aria-hidden", "true");
          app.append(pointer.ghost);
        }
      }
      if (pointer.ghost) {
        pointer.ghost.style.left = `${e.clientX}px`;
        pointer.ghost.style.top = `${e.clientY}px`;
      }
      const cardId = state.players.emi.hand[pointer.index];
      const source = app.querySelector<HTMLElement>(`[data-card="${pointer.index}"]`);
      if (cardId && cardStats(cardId).power === undefined && source) {
        if (!aimLine?.isConnected) {
          aimLine = document.createElement("div");
          aimLine.className = "db-spell-aim";
          aimLine.setAttribute("aria-hidden", "true");
          app.append(aimLine);
        }
        const rect = source.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const length = Math.hypot(e.clientX - x, e.clientY - y);
        Object.assign(aimLine.style, { left: `${x}px`, top: `${y}px`, width: `${length}px`,
          transform: `rotate(${Math.atan2(e.clientY - y, e.clientX - x)}rad)` });
      }
    }
  };
  const onUp = (e: PointerEvent) => {
    if (!pointer || e.pointerId !== pointer.id) return;
    const p = pointer;
    aimLine?.remove();
    aimLine = null;
    p.ghost?.remove();
    hideCardPreview();
    pointer = null;
    if (!p.moved) return;
    suppressCardClick = true;
    setTimeout(() => { suppressCardClick = false; }, 0);
    if (p.mode === "preview") return;
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest<HTMLElement>("[data-side]");
    if (target && target.classList.contains("legal"))
      pickSlot(
        target.dataset["side"] as Player,
        Number(target.dataset["lane"]),
        Number(target.dataset["index"]),
      );
    else {
      selected = null;
      cakeTargets = [];
      status = "Wybierz kartę";
      render();
    }
  };
  const onCancel = () => {
    aimLine?.remove();
    aimLine = null;
    const wasDragging = pointer?.mode === "drag";
    pointer?.ghost?.remove();
    hideCardPreview();
    pointer = null;
    if (wasDragging) {
      selected = null;
      cakeTargets = [];
      status = "Wybierz kartę";
      render();
    }
  };
  const scheduleAI = () => {
    if (aiTimer) clearTimeout(aiTimer);
    if (
      animationBusy ||
      modalOpen ||
      (guide?.paused() ?? false) ||
      (state.phase === "tiebreak" && !tiebreakAcknowledged) ||
      state.currentPlayer !== "mimi" ||
      state.phase === "finished"
    )
      return;
    aiTimer = setTimeout(() => {
      if (
        animationBusy ||
        modalOpen ||
        state.currentPlayer !== "mimi" ||
        state.phase === "finished"
      )
        return;
      const action = guide?.aiAction(state) || chooseAiAction(state, state.rng);
      if (action) apply(action);
    }, 620);
  };
  veil.addEventListener("click", onVeilClick);
  document.addEventListener("pointermove", onMove);
  document.addEventListener("pointerup", onUp);
  document.addEventListener("pointercancel", onCancel);
  document.addEventListener("keydown", onKeyDown);
  render();
  if (state.phase === "tiebreak") showTiebreak();
  else if (state.phase !== "finished") banter.cue("start");
  scheduleAI();
  if (state.phase === "finished") showResult();
  return () => {
    document.removeEventListener("fullscreenchange", syncFullscreen);
    document.removeEventListener("webkitfullscreenchange", syncFullscreen);
    if (aiTimer) clearTimeout(aiTimer);
    if (toastTimer) clearTimeout(toastTimer);
    disposed = true;
    cancelPlayAnimation?.();
    banter.dispose();
    ambient.dispose();
    vfx.dispose();
    stopVoice();
    veil.removeEventListener("click", onVeilClick);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", onCancel);
    document.removeEventListener("keydown", onKeyDown);
    root.replaceChildren();
  };
}
