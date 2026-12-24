import type { ShopState } from "./shop.ts";
import { decorations, isEquipped, isOwned, type DecorationId } from "./shop.ts";
import plant from "./art-v2/plant.svg?url";
import lamp from "./art-v2/lamp.svg?url";
import tray from "./art-v2/tray.svg?url";
import tree from "./art-v2/tree.svg?url";
import seat from "./art-v2/seat.svg?url";
import awning from "./art-v2/awning.svg?url";

const art: Readonly<Record<DecorationId, string>> = { plant, "bao-lamp": lamp, "strawberry-tray": tray, "flowering-tree": tree, "panda-seat": seat, "rainbow-awning": awning };
export function renderShopPanel(state: ShopState, preview: DecorationId | null): string {
  const previewItem = preview ? decorations.find((item) => item.id === preview) : undefined;
  return `<section class="r-shop-screen" aria-label="Sklep Emi"><header class="r-shop-header"><button class="r-shop-back" data-action="shop" aria-label="Wróć do książeczki">←</button><div><span class="r-eyebrow">Małe zmiany, wielka radość</span><h2>Sklep Emi</h2><p>Podglądaj za darmo. Kup raz i zmieniaj ozdoby bez opłat.</p></div><div class="r-wallet"><span aria-hidden="true">✦</span><strong>${state.balance}</strong><small>monet</small></div></header>
  ${previewItem ? `<aside class="r-preview-banner"><img src="${art[previewItem.id]}" alt=""/><div><span class="r-eyebrow">Podgląd · bez opłaty</span><h3>${previewItem.name}</h3><p>${previewItem.description}</p></div><button class="r-preview-close" data-action="preview-close" aria-label="Zamknij podgląd">×</button></aside>` : ""}
  <div class="r-shop-grid">${decorations.map((item, index) => {
    const owned = isOwned(state, item.id);
    const equipped = isEquipped(state, item.id);
    const canAfford = state.balance >= item.price;
    const isPreview = preview === item.id;
    const buttonText = owned ? equipped ? "Założona" : "Załóż" : canAfford ? `Kup · ${item.price}` : `Brakuje ${item.price - state.balance}`;
    return `<article class="r-shop-card ${owned ? "is-owned" : ""} ${equipped ? "is-equipped" : ""} ${isPreview ? "is-preview" : ""}" style="--card-order:${index}"><button class="r-shop-preview" data-preview="${item.id}" aria-label="Obejrzyj ${item.name}" aria-pressed="${isPreview}"><span class="r-shop-art"><img src="${art[item.id]}" alt="" width="76" height="72"/></span><span class="r-shop-preview-label">${isPreview ? "Podglądasz" : "Obejrzyj"}</span></button><div class="r-shop-copy"><h3>${item.name}</h3><p>${item.description}</p><div class="r-shop-card-foot"><span class="r-shop-price ${canAfford || owned ? "" : "is-short"}">${owned ? "Twoja ozdoba" : `<span aria-hidden="true">✦</span> ${item.price}`}</span><button class="r-shop-buy" data-decoration="${item.id}" ${!owned && !canAfford ? "disabled" : ""} aria-label="${owned ? equipped ? `Zdejmij ${item.name}` : `Załóż ${item.name}` : `Kup ${item.name} za ${item.price} monet`}">${buttonText}</button></div></div></article>`;
  }).join("")}</div><p class="r-shop-note">Kupione ozdoby można zakładać i zdejmować w dowolnym momencie.</p></section>`;
}


/** Full-screen item preview mounted at the bottom of the restaurant root. */
export function renderPreview(state: ShopState, id: DecorationId): string {
  const item = decorations.find((candidate) => candidate.id === id);
  if (!item) return "";
  const owned = isOwned(state, id);
  const equipped = isEquipped(state, id);
  const canAfford = state.balance >= item.price;
  const action = owned ? equipped ? "remove" : "equip" : "buy";
  const label = owned ? equipped ? "Zdejmij ozdobę" : "Załóż ozdobę" : canAfford ? `Kup za ${item.price} monet` : "Za mało monet";
  return `<section class="r-preview-dialog" role="dialog" aria-modal="true" aria-labelledby="r-preview-title" aria-describedby="r-preview-description"><div class="r-preview-glow" aria-hidden="true"></div><button class="r-preview-back" data-action="preview-close">← <span>Wróć</span></button><div class="r-preview-content"><div class="r-preview-art"><img src="${art[id]}" alt="${item.name}"/></div><div class="r-preview-details"><span class="r-eyebrow">Sklep Emi · podgląd ozdoby</span><h2 id="r-preview-title">${item.name}</h2><p id="r-preview-description">${item.description}</p><div class="r-preview-meta"><span class="r-preview-price">${owned ? "Już w Twojej kolekcji" : `Cena <strong>✦ ${item.price}</strong>`}</span><span class="r-preview-balance">Masz <strong>${state.balance}</strong> monet</span></div>${!owned && !canAfford ? `<p class="r-preview-short">Brakuje Ci ${item.price - state.balance} monet.</p>` : ""}<button class="r-preview-buy ${action === "remove" ? "is-remove" : ""}" data-decoration="${id}" data-shop-action="${action}" ${!owned && !canAfford ? "disabled" : ""}>${action === "remove" ? "Zdejmij ozdobę" : label}</button></div></div></section>`;
}
