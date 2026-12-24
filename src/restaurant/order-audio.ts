import { playAll } from "../audio.ts";
import type { Prompt } from "../lines.ts";
import { cues, type Cue } from "./cues.ts";
import type { Flavor, Order } from "./model.ts";

const customerCue = { panda: "customerPanda", kitten: "customerKitten", rabbit: "customerRabbit", fox: "customerFox" } as const;
const ticketCue = { mango: "ticketMango", blueberry: "ticketBlueberry", matcha: "ticketMatcha" } as const;
const flavorOrder: readonly Flavor[] = ["mango", "blueberry", "matcha"];

/** Narrates an authored ticket from reusable number+flavor recordings, in its visible order. */
export function speakOrder(order: Order): void {
  const sequence: Cue[] = [customerCue[order.customer]];
  if (order.special && !order.proposalConfirmed) {
    if (order.special === "budget") sequence.push("requestBudget");
    else if (order.special === "distinct") sequence.push("requestDistinct");
    else sequence.push("requestEqual");
    if (order.budget !== undefined) sequence.push(`budget${order.budget}` as Cue);
    if (order.minBuns) sequence.push(`minimum${order.minBuns}` as Cue);
  } else for (const flavor of flavorOrder) {
    const count = order.wanted[flavor];
    if (count > 0) sequence.push(`${ticketCue[flavor]}${count}` as Cue);
  }
  const prompts: Prompt[] = sequence.map((cue) => ({ caption: cues[cue], recording: `bao-${cue}.mp3` }));
  playAll(prompts);
}
