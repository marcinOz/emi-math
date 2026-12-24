import { caps, type ChapterId, type Difficulty } from "./catalog.ts";
import { baoIcon } from "./icons.ts";
import { chapterComplete, chapterUnlocked, roundStamped, storybook, type StoryProgress } from "./storybook.ts";
import sign from "./art-v2/sign.svg?url";
import bunting from "./art-v2/bunting.svg?url";
import piggy from "./art-v2/piggy-bank.svg?url";
import goldBao from "./art-v2/gold-bao.svg?url";

const art: Readonly<Record<ChapterId, string>> = { opening: sign, friends: bunting, savings: piggy, mystery: goldBao };
export function renderStorybookPanel(progress: StoryProgress & { balance: number }, difficulty: Difficulty, free: boolean): string {
  return `<section class="r-storybook" aria-label="Książeczka restauracji"><header class="r-book-header"><div><span class="r-eyebrow">Książeczka restauracji</span><h2>Opowieść Emi</h2><p>Każdy rozdział ma cztery krótkie przystanki. Ukończ rundę, aby dostać pieczątkę.</p></div><div class="r-book-sparkle" aria-hidden="true">✦</div></header>
  <section class="r-difficulty" aria-labelledby="r-difficulty-title"><div class="r-difficulty-heading"><div><span class="r-eyebrow">Ustawienia zamówień</span><h3 id="r-difficulty-title">Wybierz trudność</h3></div><p>Wybierasz, ile monet może kosztować jedno zamówienie. Możesz to zmienić w każdej chwili.</p></div><div class="r-level-picker" role="group" aria-label="Poziom trudności">${([1, 2, 3] as const).map((level) => { const names: Record<Difficulty, string> = { 1: "Łatwy", 2: "Średni", 3: "Trudny" }; return `<button class="r-level-chip" data-level="${level}" aria-pressed="${difficulty === level}"><span class="r-level-bao" aria-hidden="true">${Array.from({ length: level }, () => baoIcon("mango", true, 23)).join("")}</span><span class="r-level-name">${names[level]}</span><span class="r-level-cap">Do ${caps[level]} monet</span>${difficulty === level ? `<span class="r-level-check" aria-label="Aktywny">✓</span>` : ""}</button>`; }).join("")}</div></section>
  <div class="r-chapter-grid">${storybook.map((entry, index) => {
    const unlocked = chapterUnlocked(progress, entry.id);
    const completed = chapterComplete(progress, entry.id);
    return `<article class="r-chapter-card ${unlocked ? "is-open" : "is-locked"} ${completed ? "is-complete" : ""}" data-chapter="${entry.id}"><div class="r-chapter-art"><img src="${art[entry.id]}" alt="" width="64" height="64"/><span class="r-chapter-stamp" aria-label="${completed ? "Rozdział ukończony" : `${entry.story.filter((_, n) => roundStamped(progress, entry.id, n + 1)).length} z 4 pieczątek`}">${completed ? "✓" : `${entry.story.filter((_, n) => roundStamped(progress, entry.id, n + 1)).length}/4`}</span></div><div class="r-chapter-copy"><span class="r-eyebrow">Rozdział ${index + 1}${unlocked ? "" : " · zablokowany"}</span><h3>${entry.title}</h3><p>${entry.story[0]}</p><div class="r-chapter-gift"><span aria-hidden="true">✧</span> Pamiątka: ${entry.gift}</div><div class="r-round-grid" aria-label="Rundy rozdziału ${entry.title}">${([1, 2, 3, 4] as const).map((round) => {
      const available = unlocked || free;
      const stamped = roundStamped(progress, entry.id, round);
      return `<button class="r-round-chip ${stamped ? "is-stamped" : ""}" data-round="${entry.id}:${round}" ${available ? "" : "disabled"} aria-label="${entry.title}, runda ${round}${stamped ? ", ukończona" : ""}"><span>${round}</span><small>${stamped ? "Pieczątka" : "Start"}</small></button>`;
    }).join("")}</div></div></article>`;
  }).join("")}</div>
  <footer class="r-book-footer"><button class="r-free-play ${free ? "is-on" : ""}" data-action="free" aria-pressed="${free}"><span aria-hidden="true">☁</span><span><b>${free ? "Zabawa swobodna włączona" : "Zabawa swobodna"}</b><small>Wszystkie rozdziały i mechaniki są dostępne od razu.</small></span><i aria-hidden="true">${free ? "✓" : "→"}</i></button><button class="r-shop-launch" data-action="shop"><span aria-hidden="true">✦</span><span><b>Sklep Emi</b><small>${progress.balance} monet w skarbonce</small></span><i aria-hidden="true">→</i></button></footer></section>`;
}
