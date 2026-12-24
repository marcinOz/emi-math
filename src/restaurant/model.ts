export type Flavor = "mango" | "blueberry" | "matcha";
export type Station = Flavor | "counter" | "steamer" | "packing";
export type Bao = Readonly<{ id: string; flavor: Flavor; cooked: boolean }>;
export type Order = Readonly<{
  id: string;
  customer: "panda" | "kitten" | "rabbit" | "fox";
  wanted: Readonly<Record<Flavor, number>>;
  status: "register" | "preparing" | "change" | "served";
  definitionId?: string;
  special?: "budget" | "distinct" | "equal";
  budget?: number;
  minBuns?: number;
  proposalConfirmed?: boolean;
  changeDue?: number;
  changeCoins?: readonly number[];
  coins: readonly number[];
  box: readonly Bao[];
}>;
export type Feedback =
  | null
  | "price-low"
  | "price-high"
  | "price-ok"
  | "tray-full"
  | "steamer-full"
  | "box-mismatch"
  | "served"
  | "change-needed"
  | "change-wrong"
  | "proposal-wrong";
export type Mismatch = Readonly<{
  flavor: Flavor;
  direction: "too-few" | "too-many";
}>;
export type PreparationSnapshot = Readonly<{
  tray: readonly Bao[];
  steamer: readonly Bao[];
  boxes: Readonly<Record<string, readonly Bao[]>>;
}>;
export type RestaurantState = Readonly<{
  station: Station;
  orders: readonly Order[];
  selectedOrderId: string;
  tray: readonly Bao[];
  steamer: readonly Bao[];
  nextBaoId: number;
  balance: number;
  feedback: Feedback;
  mismatch: Mismatch | null;
  hintLevel: 0 | 1 | 2 | 3;
  history: readonly PreparationSnapshot[];
}>;
export type Action =
  | {
      type: "set-proposal";
      orderId: string;
      wanted: Readonly<Record<Flavor, number>>;
    }
  | { type: "confirm-proposal"; orderId: string }
  | { type: "set-change"; orderId: string; coins: readonly number[] }
  | { type: "check-change"; orderId: string }
  | { type: "visit"; station: Station }
  | { type: "select-order"; orderId: string }
  | { type: "set-price"; orderId: string; coins: readonly number[] }
  | { type: "check-price"; orderId: string }
  | { type: "collect"; flavor: Flavor }
  | { type: "return-to-stand"; baoId: string }
  | { type: "load-steamer"; baoId: string }
  | { type: "unload-steamer"; baoId: string }
  | { type: "cook" }
  | { type: "pack"; baoId: string; orderId: string }
  | { type: "unpack"; baoId: string; orderId: string }
  | { type: "check-order"; orderId: string }
  | { type: "undo" }
  | { type: "hint" }
  | { type: "demo" };
