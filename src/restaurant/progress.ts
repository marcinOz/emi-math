import type { ChapterId } from "./catalog.ts";

export function finishRound(
  completed: readonly string[],
  rewards: readonly string[],
  chapter: ChapterId,
  round: number,
) {
  const completedRounds = [...new Set([...completed, `${chapter}-${round}`])];
  const chapterRewards = [...new Set(rewards)];
  if (
    [1, 2, 3, 4].every((n) => completedRounds.includes(`${chapter}-${n}`)) &&
    !chapterRewards.includes(chapter)
  )
    chapterRewards.push(chapter);
  return { completedRounds, chapterRewards };
}
