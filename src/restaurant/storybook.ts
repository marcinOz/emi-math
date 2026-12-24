import { chapters, type ChapterId } from "./catalog.ts";

export type StoryChapter = Readonly<{
  id: ChapterId;
  title: string;
  story: readonly string[];
  gift: string;
  symbol: string;
}>;

export const storybook: readonly StoryChapter[] = [
  { id: "opening", title: "Wielkie otwarcie", gift: "Szyld restauracji", symbol: "sign", story: ["Panda zawiesiła nad drzwiami kolorowy szyld.", "Zapach świeżych bao zaprosił pierwszych gości.", "Każde pudełko przyniosło nową monetę i uśmiech.", "Po czterech dostawach restauracja była gotowa na przyjaciół."] },
  { id: "friends", title: "Przyjaciele na obiedzie", gift: "Chorągiewki", symbol: "bunting", story: ["Kotek, królik i lis przyszli razem na obiad.", "Emi połączyła zamówienia w dużej partii.", "Przyjaciele podzielili się kolorowymi bao.", "Wszyscy pomogli rozwiesić chorągiewki."] },
  { id: "savings", title: "Pełna skarbonka", gift: "Skarbonka", symbol: "piggy", story: ["Panda przyniosła złotą skarbonkę.", "Za każdą dostawę klienci płacili monetami.", "Emi sprawdziła pudełko i odliczyła resztę.", "Skarbonka zadźwięczała wesoło i ciężko."] },
  { id: "mystery", title: "Tajemniczy smakosz", gift: "Złote bao", symbol: "gold-bao", story: ["Pewnego dnia na ladzie pojawiła się tajemnicza karteczka.", "Smakosz opisał pomysł, ale zostawił Emi wybór.", "Emi przygotowała własną propozycję i sprawdziła budżet.", "Gość odsłonił złote bao dla całej załogi."] },
];

export type StoryProgress = Readonly<{ completedRounds: readonly string[]; chapterRewards: readonly string[] }>;
export const roundKey = (chapter: ChapterId, round: number) => `${chapter}-${round}`;
export const chapterUnlocked = (progress: StoryProgress, chapter: ChapterId) => {
  const index = storybook.findIndex((entry) => entry.id === chapter);
  return index <= 0 || [1, 2, 3, 4].every((round) => progress.completedRounds.includes(roundKey(storybook[index - 1]!.id, round)));
};
export const roundStamped = (progress: StoryProgress, chapter: ChapterId, round: number) => progress.completedRounds.includes(roundKey(chapter, round));
export const chapterComplete = (progress: StoryProgress, chapter: ChapterId) => [1, 2, 3, 4].every((round) => roundStamped(progress, chapter, round));
export const unlockedChapters = (progress: StoryProgress) => chapters.filter((entry) => chapterUnlocked(progress, entry.id));
export const roundOptions = (progress: StoryProgress, chapter: ChapterId) => [1, 2, 3, 4].map((round) => ({ round, stamped: roundStamped(progress, chapter, round), unlocked: round === 1 || roundStamped(progress, chapter, round - 1) }));
