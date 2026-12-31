import { listenIconButton } from "./listen-ui.ts";
import { EXPANSION, NIGHT_CARDS } from "./catalog";
import { manaStatus, type State } from "./engine";

const esc = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

const phaseLabel = (state: State) =>
  state.phase === "tiebreak"
    ? "DOGRYWKA"
    : state.phase === "finished"
      ? "WYNIK MECZU"
      : state.tutorial
        ? "PRÓBA ĆWICZEBNA"
        : "POJEDYNEK";

export function topHud(state: State): string {
  const round = `${Math.min(state.round, 9)} / 9`;
  return `<span class="db-pill db-phase-pill" data-testid="phase">${phaseLabel(state)}</span><span class="db-pill db-round-pill" data-testid="round"><small>RUNDA</small><b>${round}</b>${state.phase === "tiebreak" ? '<small class="db-overtime">+1 DOGRYWKA</small>' : ""}</span>`;
}

const opponentName = (state: State) => state.opponent && state.opponent !== "mimi" ? { ...EXPANSION, ...NIGHT_CARDS }[state.opponent].name : "Mimi";

export function middleHud(state: State): string {
  const active =
    state.phase === "finished"
      ? "Pojedynek zakończony"
      : state.currentPlayer === "emi"
        ? "Ruch Emi"
        : `Ruch ${opponentName(state)}`;
  const marks = Array.from({ length: 9 }, (_, i) => {
    const round = i + 1;
    const reached = state.phase === "finished" || state.phase === "tiebreak" || state.round > round;
    const current = state.phase === "duel" && state.round === round;
    const scoring = [3, 6, 9].includes(round);
    return `<span data-score-round="${round}" class="db-scoremark ${reached ? "reached" : ""} ${current ? "current" : ""} ${scoring ? "scoring" : ""}" ${scoring ? `title="Punktowanie po rundzie ${round}"` : ""}><b>${round}</b>${scoring ? `<small>+${round === 9 ? 2 : 1}</small>` : ""}</span>`;
  }).join("");
  return `<section class="db-roundhud" aria-label="Postęp pojedynku"><div class="db-turnbadge"><span class="db-turnglyph">${state.currentPlayer === "emi" ? "✦" : "☾"}</span><span><small>TERAZ</small><b>${active}</b></span></div><div class="db-scoretimeline"><div class="db-timeline-heading"><div class="db-timeline-title">Droga do punktów</div>${listenIconButton("rounds", "Słuchaj o rundach", "data-listen-rounds")}</div><div class="db-timelinerail">${marks}</div></div><div class="db-hudscore"><span><small>EMI</small><b>${state.scores.emi}</b></span><i>—</i><span><small>${esc(opponentName(state).toUpperCase())}</small><b>${state.scores.mimi}</b></span></div></section>`;
}

export function manaHud(state: State, player: "emi" | "mimi", previewCost?: number): string {
  const { amount, max, next } = manaStatus(state, player);
  const selectedCost = previewCost === undefined ? 0 : Math.min(previewCost, amount);
  const crystals = Array.from({ length: max }, (_, i) =>
    `<i class="db-crystal ${i < amount ? "lit" : ""} ${i >= amount - selectedCost && i < amount ? "selected-cost" : ""}"${i >= amount - selectedCost && i < amount ? ' style="outline:2px solid #ffd66b;outline-offset:2px"' : ""} aria-hidden="true"></i>`,
  ).join("");
  const nextTurn = state.phase === "duel" && (state.round < 9 || (state.currentPlayer !== player && state.turnsThisRound === 0))
    ? `Następna tura: ${next} many`
    : "";
  const detail = previewCost !== undefined
    ? previewCost > amount
      ? `Wybrana karta: ${previewCost} many · brakuje ${previewCost - amount}`
      : `Wybrana karta: −${previewCost} · zostanie ${amount - previewCost} many`
    : state.phase === "tiebreak" ? "Dogrywka • 5" : state.phase === "finished" ? "Pojedynek zakończony" : state.currentPlayer === player ? "Teraz" : "";
  const description = [detail, nextTurn].filter(Boolean).join(" · ");
  return `<div class="db-side-mana ${player}" data-testid="${player === "emi" ? "energy" : "mimi-energy"}" aria-label="Mana ${player === "emi" ? "Emi" : esc(opponentName(state))}: ${amount} z ${max}"><div class="db-mana-copy"><b>Mana ${player === "emi" ? "Emi" : esc(opponentName(state))}</b><strong>${amount}<i>/</i>${max}</strong></div><span class="db-crystals" aria-hidden="true">${crystals}</span><small>${description}</small></div>`;
}

export function helpStrip(hint: string, preview: string): string {
  const redundantHint =
    preview &&
    /^Dotknij podświetlonego miejsca albo przeciągnij na nie kartę\.?$/i.test(
      hint.trim(),
    );
  const visibleHint = redundantHint ? "" : hint;
  return `<div class="db-feedback db-helpstrip ${preview ? "has-preview" : ""} ${visibleHint ? "has-hint" : ""}" aria-live="polite" data-testid="feedback">${visibleHint ? `<span class="db-hint-icon" aria-hidden="true">✧</span><span class="db-hint-text">${esc(visibleHint)}</span>` : ""}${preview ? `<div class="db-cardpreview">${preview}</div>` : ""}</div>`;
}
