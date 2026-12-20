import * as T from "three";
import { characters, vessel } from "./art";
import type { SteamerBoard } from "./steamer-game";
import { BASKET_SLOTS } from "./steamers";

const pitch = (65 * Math.PI) / 180,
  sin = Math.sin(pitch),
  cos = Math.cos(pitch);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export type SteamerTargets = Readonly<{
  loose: HTMLButtonElement[];
  basket: HTMLButtonElement[];
  tiers: HTMLButtonElement[];
}>;

export class SteamerDiorama {
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera();
  private renderer: T.WebGLRenderer;
  private basket = vessel(true);
  private lids = [vessel(true, true), vessel(true, true)];
  private stacks = [vessel(true), vessel(true)];
  private bao: ReturnType<typeof characters> = [];
  private last: SteamerBoard;
  private slots: { x: number; y: number }[] = [];
  private looseAt: { x: number; y: number }[] = [];
  private stackAt: { x: number; y: number }[] = [];
  constructor(
    canvas: HTMLCanvasElement,
    board: SteamerBoard,
    private targets: SteamerTargets,
  ) {
    this.last = board;
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    });
    const sun = new T.DirectionalLight(0xffe6bd, 2.45);
    sun.position.set(-3, 5, -1);
    this.scene.add(
      this.basket,
      ...this.stacks,
      ...this.lids,
      new T.HemisphereLight(0xfff6df, 0xffbf9a, 1.95),
      sun,
    );
    this.camera.position.set(0, 12 * sin, 12 * cos);
    this.camera.lookAt(0, 0, 0);
    canvas.addEventListener("webglcontextrestored", () =>
      this.layout(this.last),
    );
  }
  rebuild(board: SteamerBoard) {
    for (const bun of this.bao) this.scene.remove(bun.root);
    const ids = [
      ...board.loose,
      ...board.basket.filter((id): id is number => id !== null),
      ...board.tiers.flat(),
    ];
    this.bao = characters(
      ids.map((id) => ({ id, kind: "plain" as const })),
      "mango",
    );
    this.scene.add(...this.bao.map((bun) => bun.root));
    this.last = board;
    this.layout(board);
  }
  layout(board: SteamerBoard) {
    const w = innerWidth,
      h = innerHeight;
    const portrait = w / h < 1.13;
    const compact = w <= 760 || h <= 540;
    const footer = document.querySelector("footer");
    const footerH = Math.max(64, footer?.getBoundingClientRect().height ?? 0);
    const bar = Math.ceil(
      h * (portrait && w <= 600 ? 0.05 : compact ? 0.024 : portrait ? 0.05 : 0.053) +
        footerH +
        12,
    );
    const styles = document.documentElement.style;
    styles.setProperty("--unit", `${w * 0.1}px`);
    styles.setProperty("--bar", `${bar}px`);
    const headerBottom =
      document.querySelector("header")?.getBoundingClientRect().bottom ?? 72;
    const speech = document.getElementById("speech");
    const speechVisible =
      speech && getComputedStyle(speech).visibility !== "hidden" && !speech.hidden;
    const speechH = speechVisible
      ? Math.max(speech.getBoundingClientRect().height, 64)
      : 0;
    const top =
      headerBottom +
      speechH +
      12 +
      (portrait ? 36 : 0);
    const cardStage = ["ticket", "predict", "choice", "farewell", "reset"].some(
      (name) => document.body.classList.contains(name),
    );
    const counter = document.getElementById("place-counter");
    const counterH =
      counter && !counter.hidden && getComputedStyle(counter).visibility !== "hidden"
        ? Math.max(counter.getBoundingClientRect().height, 56) + 12
        : 0;
    const banner = ["#guess-chip", "#guess-reveal"]
      .map((selector) => document.querySelector(selector))
      .find(
        (el) =>
          el instanceof HTMLElement &&
          !el.hidden &&
          getComputedStyle(el).visibility !== "hidden",
      );
    const bannerH =
      banner instanceof HTMLElement
        ? Math.max(banner.getBoundingClientRect().height, 36) + 10
        : 0;
    const dock = cardStage
      ? Math.max(bar, Math.round(h * (portrait ? 0.42 : 0.4)))
      : bar + counterH + bannerH;
    const basketHalf = 1.46;
    const vesselW = 5.55;
    const vesselH = basketHalf * 2;
    const gap = 0.38;
    const looseCount = Math.max(board.loose.length, 1);
    const showStack = board.tiers.length > 0;
    const looseCols = portrait || !showStack ? 5 : 3;
    const looseRows = Math.ceil(looseCount / looseCols);
    const stackH = vesselH + (board.tiers.length > 1 ? 0.72 : 0);
    const needW = portrait
      ? Math.max(vesselW, looseCols)
      : (showStack ? vesselW + gap : 0) + vesselW + gap + looseCols;
    const needH = portrait
      ? (showStack ? stackH + gap : 0) + vesselH + gap + looseRows
      : Math.max(vesselH, showStack ? stackH : 0, looseRows);
    const margin = portrait ? 16 : 28;
    const availW = w - 2 * margin;
    const availH = h - top - dock - 16;
    const minU = 64;
    let u = Math.min(availW / needW, availH / needH, portrait ? 78 : 86);
    u = Math.max(minU, u);
    const size = Math.max(56, Math.floor(0.943 * u - 9));
    const fittedW = needW * u;
    const vesselScale = Math.min(1, Math.max(0.62, availW / fittedW));
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt(3100000 / (w * h))),
    );
    this.renderer.setSize(w, h, false);
    Object.assign(this.camera, {
      left: -w / 2 / u,
      right: w / 2 / u,
      top: h / 2 / u,
      bottom: -h / 2 / u,
      near: 0.1,
      far: 32,
    });
    this.camera.updateProjectionMatrix();

    const placeCenter = (
      button: HTMLButtonElement,
      x: number,
      y: number,
      visible: boolean,
      width = size,
      height = size,
    ) => {
      Object.assign(button.style, {
        left: `${w / 2 + x * u}px`,
        top: `${h / 2 + (y - 0.067) * u}px`,
        width: `${width}px`,
        height: `${height}px`,
        visibility: visible ? "visible" : "hidden",
      });
    };

    const midY = (top + (h - dock)) / 2;
    const originY = (midY - h / 2) / u;
    let basketX = 0,
      basketY = originY,
      looseX = 0,
      looseY = originY,
      stackX = 0,
      stackY = originY;
    if (portrait) {
      const totalH =
        (showStack ? stackH + gap : 0) + vesselH + gap + looseRows;
      const topY = (top - h / 2) / u + (showStack ? stackH / 2 : vesselH / 2);
      stackX = 0;
      stackY = Math.min(topY, originY - totalH / 2 + stackH / 2);
      basketX = 0;
      basketY = showStack
        ? stackY + stackH / 2 + gap + basketHalf
        : Math.min(topY, originY - totalH / 2 + vesselH / 2);
      looseX = 0;
      looseY = basketY + basketHalf + gap + 0.5;
      styles.removeProperty("--tray");
      styles.removeProperty("--tray-top");
    } else {
      const totalW =
        (showStack ? vesselW + gap : 0) + vesselW + gap + looseCols;
      const leftX = -totalW / 2;
      stackX = leftX + vesselW / 2;
      basketX = showStack
        ? stackX + vesselW / 2 + gap + vesselW / 2
        : leftX + vesselW / 2;
      looseX = basketX + vesselW / 2 + gap + looseCols / 2;
      stackY = originY;
      basketY = originY;
      looseY = originY - (looseRows - 1) / 2;
      const looseRight = () =>
        w / 2 + (looseX + (looseCols - 1) / 2) * u + size / 2;
      const groupLeft = () =>
        showStack
          ? w / 2 + stackX * u - (vesselW * u * vesselScale) / 2
          : w / 2 + basketX * u - (vesselW * u * vesselScale) / 2;
      const shiftBy = (delta: number) => {
        stackX += delta;
        basketX += delta;
        looseX += delta;
      };
      if (groupLeft() < margin) shiftBy((margin - groupLeft()) / u);
      if (looseRight() > w - margin) shiftBy((w - margin - looseRight()) / u);
      if (looseRight() > w - margin && groupLeft() > margin) {
        shiftBy(
          Math.max(
            (margin - groupLeft()) / u,
            (w - margin - looseRight()) / u,
          ),
        );
      }
      if (showStack && board.loose.length) {
        const napkinUnit = w * 0.1;
        const napkinHalf = 2.08 * napkinUnit;
        const napkinPad = Math.max(18, napkinHalf * 0.1);
        const minNapkinX = margin + napkinHalf + napkinPad;
        const maxNapkinX = w - margin - napkinHalf - napkinPad;
        let napkinX = Math.min(maxNapkinX, Math.max(minNapkinX, w * 0.78));
        const basketRightPx =
          w / 2 + (basketX + (vesselW * vesselScale) / 2) * u;
        const looseWidth = (looseCols - 1) * u + size;
        const napkinInnerLeft = napkinX - napkinHalf + 36;
        const napkinInnerRight = napkinX + napkinHalf - 36;
        let looseLeft = Math.max(
          basketRightPx + 14,
          napkinInnerRight - looseWidth,
        );
        if (looseLeft < napkinInnerLeft) looseLeft = napkinInnerLeft;
        if (looseLeft + looseWidth > w - margin) {
          looseLeft = w - margin - looseWidth;
        }
        if (looseLeft < basketRightPx + 10) {
          looseLeft = basketRightPx + 10;
        }
        looseX = (looseLeft + looseWidth / 2 - w / 2) / u;
        napkinX = Math.min(
          maxNapkinX,
          Math.max(minNapkinX, looseLeft + looseWidth / 2),
        );
        styles.setProperty("--tray", `${napkinX}px`);
        styles.setProperty(
          "--tray-top",
          `${h / 2 + originY * u - 0.18 * napkinUnit}px`,
        );
      } else {
        styles.removeProperty("--tray");
        styles.removeProperty("--tray-top");
      }
    }

    this.slots = BASKET_SLOTS.map((slot) => {
      const x = basketX + (slot % 5) - 2;
      const z = slot < 5 ? -0.545 : 0.545;
      const y = basketY + z * sin;
      const button = this.targets.basket[slot];
      if (button) placeCenter(button, x, y, true);
      return { x, y };
    });
    this.looseAt = board.loose.map((id, index) => {
      const col = index % looseCols;
      const row = Math.floor(index / looseCols);
      const x = looseX + col - (looseCols - 1) / 2;
      const y = looseY + row;
      const button = this.targets.loose[id];
      if (button) placeCenter(button, x, y, true);
      return { x, y };
    });
    for (const button of this.targets.loose) {
      const id = Number(button.dataset["bao"]);
      if (!board.loose.includes(id)) button.style.visibility = "hidden";
    }
    this.stackAt = [0, 1].map((tier) => {
      const x = stackX;
      const y = stackY - (board.tiers.length > 1 ? 0.36 : 0) + tier * 0.72;
      const button = this.targets.tiers[tier];
      if (button) {
        const width = Math.min(
          Math.max(56, vesselW * u * vesselScale * 0.86),
          w - 24,
        );
        const height = 56;
        const cx = Math.min(
          Math.max(w / 2 + x * u, 12 + width / 2),
          w - 12 - width / 2,
        );
        const cy = Math.min(
          Math.max(h / 2 + (y - 0.067) * u, 12 + height / 2),
          h - 12 - height / 2,
        );
        Object.assign(button.style, {
          left: `${cx}px`,
          top: `${cy}px`,
          width: `${width}px`,
          height: `${height}px`,
          visibility: board.tiers[tier] ? "visible" : "hidden",
        });
      }
      return { x, y };
    });

    this.basket.scale.setScalar(vesselScale);
    this.basket.position.set(basketX, 0, basketY / sin);
    this.stacks.forEach((stack, tier) => {
      stack.scale.setScalar(vesselScale);
      const at = this.stackAt[tier];
      const visible = Boolean(board.tiers[tier] && at);
      stack.visible = visible;
      const lid = this.lids[tier];
      if (lid) {
        lid.visible = visible;
        lid.scale.setScalar(vesselScale);
      }
      if (!at) return;
      stack.position.set(at.x, tier * 0.38, at.y / sin);
      if (lid) {
        lid.position.copy(stack.position);
        lid.position.y = 0.42 + tier * 0.38;
      }
    });
    styles.setProperty("--board-top", `${top}px`);
    styles.setProperty("--board-bottom", `${h - dock}px`);
    styles.setProperty("--dock", `${dock}px`);
    document.body.classList.toggle("portrait", portrait);
    this.last = board;
    this.draw(board);
  }
  draw(board: SteamerBoard) {
    this.last = board;
    const sealed = new Set(board.tiers.flat());
    for (const bun of this.bao) {
      const looseIndex = board.loose.indexOf(bun.id);
      const basketIndex = board.basket.findIndex((id) => id === bun.id);
      if (sealed.has(bun.id)) {
        bun.root.visible = false;
        continue;
      }
      bun.root.visible = true;
      const at =
        looseIndex >= 0
          ? this.looseAt[looseIndex]
          : basketIndex >= 0
            ? this.slots[basketIndex]
            : null;
      if (!at) {
        bun.root.visible = false;
        continue;
      }
      bun.root.position.set(at.x, 0, at.y / sin);
    }
    this.renderer.render(this.scene, this.camera);
  }
  press(_id: number | null) {
    if (!reduced.matches) this.draw(this.last);
  }
}
