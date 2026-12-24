export type DecorationId = "plant" | "bao-lamp" | "strawberry-tray" | "flowering-tree" | "panda-seat" | "rainbow-awning";
export type Decoration = Readonly<{ id: DecorationId; name: string; price: number; symbol: string; description: string }>;
export const decorations: readonly Decoration[] = [
  { id: "plant", name: "Zielona roślinka", price: 10, symbol: "plant", description: "Mała doniczka obok lady." },
  { id: "bao-lamp", name: "Lampka bao", price: 15, symbol: "lamp", description: "Ciepłe światło w kształcie bao." },
  { id: "strawberry-tray", name: "Truskawkowa tacka", price: 20, symbol: "tray", description: "Różowa tacka z owocowym wzorem." },
  { id: "flowering-tree", name: "Kwitnące drzewko", price: 30, symbol: "tree", description: "Pastelowe kwiaty przy wejściu." },
  { id: "panda-seat", name: "Fotel pandy", price: 40, symbol: "seat", description: "Miękki fotel dla gości." },
  { id: "rainbow-awning", name: "Tęczowa markiza", price: 60, symbol: "awning", description: "Podgląd gratis; kupiona ozdoba pojawi się nad wejściem." },
];
export type ShopState = Readonly<{ balance: number; purchases: readonly string[]; equipped: readonly string[] }>;
export const isOwned = (state: ShopState, id: DecorationId) => state.purchases.includes(id);
export const isEquipped = (state: ShopState, id: DecorationId) => state.equipped.includes(id);
export const canBuy = (state: ShopState, item: Decoration) => !isOwned(state, item.id) && state.balance >= item.price;
export function buyDecoration(state: ShopState, id: DecorationId): ShopState {
  const item = decorations.find((candidate) => candidate.id === id);
  if (!item || !canBuy(state, item)) return state;
  return { ...state, balance: state.balance - item.price, purchases: [...state.purchases, id], equipped: [...state.equipped, id] };
}
export function toggleDecoration(state: ShopState, id: DecorationId): ShopState {
  if (!isOwned(state, id)) return state;
  return { ...state, equipped: isEquipped(state, id) ? state.equipped.filter((value) => value !== id) : [...state.equipped, id] };
}
