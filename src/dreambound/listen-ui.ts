import "./listen-ui.css";
import { isSpeaking, isMuted } from "./narration";

export function listenIcon(): string {
  return `<span class="db-listen__icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 10v4h4l5 4V6l-5 4H4Z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>`;
}

export function listenIconButton(
  id: string,
  label: string,
  attributes = "",
): string {
  return `<button type="button" class="db-listen db-listen--icon" data-listen="${id}" aria-pressed="${isSpeaking(id)}" ${isMuted() ? "disabled" : ""} aria-label="${label}" ${attributes}>${listenIcon()}</button>`;
}

/** Shared control for a recorded cue. The narration player owns its pressed state. */
export function listenButton(id: string, label = "Posłuchaj"): string {
  return `<button type="button" class="db-listen" data-listen="${id}" aria-pressed="${isSpeaking(id)}" ${isMuted() ? "disabled" : ""} aria-label="${label}">${listenIcon()}<span class="db-listen__label">${label}</span></button>`;
}

export function muteButton(): string {
  return `<button type="button" class="db-listen-mute" data-toggle-mute aria-pressed="${isMuted()}">${isMuted() ? "Włącz dźwięk" : "Wycisz dźwięk"}</button>`;
}
