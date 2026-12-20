import { defaultCharacter, type Character, type Save } from "./festival";
import {
  SLOT_INDEXES,
  formatPlayedAt,
  slotLabel,
  slotOccupied,
  slotProgressSummary,
  type SaveBook,
  type SlotIndex,
} from "./saves";
import { paintHero } from "./festival-ui";

export function paintTitleHero(
  target: HTMLElement,
  save: Save | null,
  fallback: Character = defaultCharacter,
) {
  const look = save?.character ?? fallback;
  paintHero(target, look, save?.wearing ?? []);
}

export function fillSaveSlots(
  book: SaveBook,
  onOpen: (slot: SlotIndex) => void,
  onErase: (slot: SlotIndex) => void,
) {
  const row = document.querySelector("#save-slots")!;
  row.replaceChildren(
    ...SLOT_INDEXES.map((slot) => {
      const record = book.slots[slot];
      const occupied = slotOccupied(book, slot);
      const card = document.createElement("article");
      card.className = "save-card";
      card.dataset["slot"] = String(slot);
      card.dataset["occupied"] = String(occupied);
      const open = document.createElement("button");
      open.className = "save-open";
      open.dataset["slotOpen"] = String(slot);
      if (!occupied || !record) {
        open.setAttribute("aria-label", `${slotLabel(slot)}: Nowa przygoda`);
        open.innerHTML = `
          <span class="save-slot-name">${slotLabel(slot)}</span>
          <span class="save-empty-art" aria-hidden="true"><span class="save-empty-plus">+</span></span>
          <span class="save-copy">
            <strong>Nowa przygoda</strong>
            <span class="save-meta">Wolne miejsce na nową historię</span>
          </span>
        `;
      } else {
        const look = record.character ?? defaultCharacter;
        open.setAttribute(
          "aria-label",
          `${slotLabel(slot)}: ${slotProgressSummary(record)}`,
        );
        open.innerHTML = `
          <span class="save-slot-name">${slotLabel(slot)}</span>
          <span class="save-preview" data-preview="${slot}"></span>
          <span class="save-copy">
            <strong>${record.character ? "Twoja przygoda" : "Dokończ wygląd"}</strong>
            <span class="save-meta">${slotProgressSummary(record)}</span>
            <span class="save-when">${formatPlayedAt(record.lastPlayed)}</span>
          </span>
        `;
        const preview = open.querySelector<HTMLElement>(".save-preview");
        if (preview) paintHero(preview, look, record.wearing);
      }
      open.addEventListener("click", () => onOpen(slot));
      card.append(open);
      if (occupied) {
        const erase = document.createElement("button");
        erase.className = "save-erase";
        erase.dataset["slotErase"] = String(slot);
        erase.setAttribute("aria-label", `Usuń ${slotLabel(slot)}`);
        erase.textContent = "Usuń";
        erase.addEventListener("click", (event) => {
          event.stopPropagation();
          onErase(slot);
        });
        card.append(erase);
      }
      return card;
    }),
  );
}
