import * as T from "three";
import { characters, vessel } from "./art";
import type { SteamerBoard } from "./steamer-game";
import { BASKET_SLOTS } from "./steamers";
import type { Flavor } from "./missions";

const pitch = (65 * Math.PI) / 180,
  sin = Math.sin(pitch),
  cos = Math.cos(pitch);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
type Point = { x: number; y: number };

export type SteamerFx = Readonly<{
  shake: number | null;
  selected: number | null;
  fill: number;
  ten: boolean;
  cheer: boolean;
  sealing: boolean;
  unpacking: boolean;
}>;

const calm: SteamerFx = {
  shake: null,
  selected: null,
  fill: 0,
  ten: false,
  cheer: false,
  sealing: false,
  unpacking: false,
};

export type SteamerTargets = Readonly<{
  loose: HTMLButtonElement[];
  basket: HTMLButtonElement[];
  tiers: HTMLButtonElement[];
}>;

function looseGrid(count: number, portrait: boolean) {
  if (count <= 6) return { cols: portrait ? 3 : 3, rows: Math.ceil(Math.max(count, 1) / 3) };
  if (count <= 12) return { cols: 4, rows: Math.ceil(count / 4) };
  return { cols: portrait ? 5 : 6, rows: Math.ceil(count / (portrait ? 5 : 6)) };
}

export class SteamerDiorama {
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera();
  private renderer: T.WebGLRenderer;
  private basket = vessel(true);
  private basketLid = vessel(true, true);
  private lids = [vessel(true, true), vessel(true, true)];
  private stacks = [vessel(true), vessel(true)];
  private glow = new T.Mesh(
    new T.RingGeometry(2.55, 2.92, 48),
    new T.MeshBasicMaterial({
      color: 0xffe08a,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  );
  private bao: ReturnType<typeof characters> = [];
  private last: SteamerBoard;
  private slots: Point[] = [];
  private looseAt: Point[] = [];
  private stackAt: Point[] = [];
  private previous = new Map<number, Point>();
  private u = 72;
  private flight = 0;
  private token = 0;
  private pressed: number | null = null;
  private drag: Point | null = null;
  private fx: SteamerFx = calm;
  private clock = 0;
  constructor(
    canvas: HTMLCanvasElement,
    board: SteamerBoard,
    private targets: SteamerTargets,
  ) {
    this.last = board;
    this.glow.rotation.x = -Math.PI / 2;
    this.glow.renderOrder = 1;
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
      this.basketLid,
      this.glow,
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
  rebuild(board: SteamerBoard, flavor: Flavor = "mango") {
    for (const bun of this.bao) this.scene.remove(bun.root);
    const ids = [
      ...board.loose,
      ...board.basket.filter((id): id is number => id !== null),
      ...board.tiers.flat(),
    ];
    this.bao = characters(
      ids.map((id) => ({ id, kind: "plain" as const })),
      flavor,
    );
    this.scene.add(...this.bao.map((bun) => bun.root));
    this.previous.clear();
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
      h *
        (portrait && w <= 600 ? 0.05 : compact ? 0.024 : portrait ? 0.05 : 0.053) +
        footerH +
        12,
    );
    const styles = document.documentElement.style;
    styles.setProperty("--bar", `${bar}px`);
    const visibleBox = (el: Element | null) => {
      if (!(el instanceof HTMLElement) || el.hidden) return null;
      const css = getComputedStyle(el);
      if (css.display === "none" || css.visibility === "hidden") return null;
      const box = el.getBoundingClientRect();
      return box.height > 0 && box.width > 0 ? box : null;
    };
    const headerBottom =
      document.querySelector("header")?.getBoundingClientRect().bottom ?? 72;
    const speechBox = visibleBox(document.getElementById("speech"));
    const top = Math.max(
      headerBottom + 10,
      speechBox ? speechBox.bottom + 10 : headerBottom + 74,
    );
    const cards = [...document.querySelectorAll<HTMLElement>(".card")];
    const previousMax = cards.map((card) => card.style.maxHeight);
    for (const card of cards) card.style.maxHeight = "none";
    let dock = Math.ceil(bar);
    const reserve = (el: Element | null, extra: number) => {
      const box = visibleBox(el);
      if (box) dock = Math.max(dock, Math.ceil(h - box.top + extra));
    };
    reserve(footer, 10);
    reserve(document.getElementById("steps"), 12);
    reserve(document.getElementById("demo"), 10);
    reserve(document.getElementById("place-counter"), 10);
    reserve(document.getElementById("guess-reveal"), 10);
    reserve(document.getElementById("unpack-cue"), 8);
    for (const card of cards) reserve(card, 12);
    cards.forEach((card, i) => {
      card.style.maxHeight = previousMax[i] ?? "";
    });
    const cardStage = ["ticket", "predict", "choice", "farewell", "reset"].some(
      (name) => document.body.classList.contains(name),
    );
    if (cardStage)
      dock = Math.max(dock, Math.round(h * (portrait ? 0.42 : 0.4)));
    dock = Math.min(Math.max(dock, 120), Math.ceil(h * 0.56));

    const basketHalf = 1.46;
    const vesselW = 5.55;
    const vesselH = basketHalf * 2;
    const gap = portrait ? 0.28 : 0.22;
    const showStack = board.tiers.length > 0;
    const looseCount = board.loose.length;
    const grid = looseGrid(Math.max(looseCount, 1), portrait);
    const stackH = vesselH + (board.tiers.length > 1 ? 1.08 : 0);
    const napkinW = Math.max(3.2, ((grid.cols - 1) * 64 + 84) / 64);
    const napkinH = Math.max(2.4, ((grid.rows - 1) * 64 + 84) / 64);
    const needW = portrait
      ? Math.max(vesselW, napkinW)
      : (showStack ? vesselW + gap : 0) + vesselW + (looseCount ? gap + napkinW : 0);
    const needH = portrait
      ? (showStack ? stackH + gap : 0) + vesselH + (looseCount ? gap + napkinH : 0)
      : Math.max(vesselH, showStack ? stackH : 0, looseCount ? napkinH : 0);
    const margin = portrait ? 12 : 10;
    const availW = w - 2 * margin;
    const availH = Math.max(180, h - top - dock - 12);
    const minU = 66;
    let u = Math.min(availW / needW, availH / needH, portrait ? 76 : 84);
    u = Math.max(minU, Math.min(u, portrait ? 76 : 84));
    const size = 56;
    const vesselScale = Math.min(
      1,
      Math.max(0.72, availW / Math.max(needW * u, 1)),
    );
    this.u = u;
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
    const padX = Math.max(28, u * 0.38);
    const padY = Math.max(22, u * 0.32);
    let basketX = 0,
      basketY = originY,
      looseX = 0,
      looseY = originY,
      stackX = 0,
      stackY = originY;
    const shiftY = (deltaPx: number) => {
      const delta = deltaPx / u;
      stackY += delta;
      basketY += delta;
      looseY += delta;
    };
    if (portrait) {
      const speechBottom = speechBox?.bottom ?? top;
      const limitTop = Math.min(
        h - dock,
        document.getElementById("steps")?.getBoundingClientRect().top ?? h,
        document.getElementById("guess-reveal")?.hidden
          ? h
          : (document.getElementById("guess-reveal")?.getBoundingClientRect().top ??
            h),
        document.getElementById("place-counter")?.hidden
          ? h
          : (document.getElementById("place-counter")?.getBoundingClientRect()
              .top ?? h),
        document.getElementById("unpack-cue")?.hidden
          ? h
          : (document.getElementById("unpack-cue")?.getBoundingClientRect().top ??
            h),
      );
      const ceiling = speechBottom + 34;
      const floor = Math.max(ceiling + 180, limitTop - 10);
      const room = Math.max(160, floor - ceiling);
      const stackPx = showStack ? stackH * u * 0.92 + 18 : 0;
      const basketPx = vesselH * u * 0.9 + 10;
      const napkinPx = looseCount
        ? (grid.rows - 1) * u + size + padY * 2
        : 0;
      const gapPx = !showStack && looseCount ? 36 : 12;
      const used =
        stackPx +
        basketPx +
        napkinPx +
        gapPx * ((showStack ? 1 : 0) + (looseCount ? 1 : 0));
      const scaleFit = used > room ? room / used : 1;
      let cursor = ceiling + Math.max(0, (room - used * scaleFit) / 2);
      stackX = 0;
      basketX = 0;
      looseX = 0;
      if (showStack) {
        stackY = (cursor + (stackPx * scaleFit) / 2 - h / 2) / u;
        cursor += stackPx * scaleFit + gapPx;
      } else stackY = originY;
      basketY = (cursor + (basketPx * scaleFit) / 2 - h / 2) / u;
      cursor += basketPx * scaleFit + (looseCount ? gapPx : 0);
      looseY = looseCount
        ? (cursor + (napkinPx * scaleFit) / 2 - h / 2) / u
        : basketY;
    } else {
      const totalW =
        (showStack ? vesselW + gap : 0) +
        vesselW +
        (looseCount ? gap + napkinW : 0);
      const leftX = -totalW / 2;
      stackX = leftX + vesselW / 2;
      basketX = showStack
        ? stackX + vesselW / 2 + gap + vesselW / 2
        : leftX + vesselW / 2;
      looseX = basketX + vesselW / 2 + gap + napkinW / 2;
      stackY = originY;
      basketY = originY;
      looseY = originY;
      const groupLeft = () =>
        w / 2 +
        (showStack ? stackX : basketX) * u -
        (vesselW * u * vesselScale) / 2;
      const groupRight = () =>
        looseCount
          ? w / 2 + looseX * u + ((grid.cols - 1) * u + size) / 2 + padX
          : w / 2 + (basketX + vesselW / 2) * u;
      const shiftBy = (delta: number) => {
        stackX += delta;
        basketX += delta;
        looseX += delta;
      };
      if (groupLeft() < margin) shiftBy((margin - groupLeft()) / u);
      if (groupRight() > w - 16) shiftBy((w - 16 - groupRight()) / u);
      if (groupLeft() < margin) shiftBy((margin - groupLeft()) / u);
      const napkinHalf = looseCount
        ? ((grid.rows - 1) * u + size) / 2 + padY + 0.067 * u
        : 0;
      const speechBottom = speechBox?.bottom ?? 0;
      if (looseCount) {
        const napkinTop = h / 2 + looseY * u - napkinHalf;
        if (napkinTop < speechBottom + 12)
          shiftY(speechBottom + 12 - napkinTop);
        const napkinBottom = h / 2 + looseY * u + napkinHalf;
        if (napkinBottom > h - dock - 8)
          shiftY(h - dock - 8 - napkinBottom);
      }
      if (showStack) {
        const chefBottom =
          document.getElementById("chef")?.getBoundingClientRect().bottom ?? 0;
        const palBottom =
          document.getElementById("kitchen-pal")?.getBoundingClientRect()
            .bottom ?? 0;
        const stackTop = h / 2 + (stackY - stackH / 2) * u;
        const clear = Math.max(chefBottom, palBottom) + 8;
        if (stackTop < clear) shiftY(clear - stackTop);
        const stackBottom = h / 2 + (stackY + stackH / 2) * u;
        if (stackBottom > h - dock - 8) shiftY(h - dock - 8 - stackBottom);
      }
    }

    const napkin = document.querySelector<HTMLElement>(".napkin");
    const placePieces = () => {
      this.slots = BASKET_SLOTS.map((slot) => {
        const x = basketX + (slot % 5) - 2;
        const z = slot < 5 ? -0.545 : 0.545;
        const y = basketY + z * sin;
        const button = this.targets.basket[slot];
        if (button) placeCenter(button, x, y, true);
        return { x, y };
      });
      this.looseAt = board.loose.map((id, index) => {
        const col = index % grid.cols;
        const row = Math.floor(index / grid.cols);
        const x = looseX + col - (grid.cols - 1) / 2;
        const y = looseY + row - (grid.rows - 1) / 2;
        const button = this.targets.loose[id];
        if (button) placeCenter(button, x, y, true);
        return { x, y };
      });
      for (const button of this.targets.loose) {
        const id = Number(button.dataset["bao"]);
        if (!board.loose.includes(id)) button.style.visibility = "hidden";
      }
      this.stackAt = [0, 1].map((tier) => {
        const x = showStack ? stackX : basketX;
        const stacked = board.tiers.length > 1;
        const y = stackY - (stacked ? 0.52 : 0) + tier * (stacked ? 1.04 : 0.76);
        const button = this.targets.tiers[tier];
        if (button) {
          const width = Math.min(
            Math.max(56, vesselW * u * vesselScale * 0.9),
            w - 20,
          );
          const height = stacked
            ? 56
            : Math.max(56, vesselH * u * vesselScale * 0.7);
          const cx = Math.min(
            Math.max(w / 2 + x * u, 8 + width / 2),
            w - 8 - width / 2,
          );
          const cy = h / 2 + (y - 0.04) * u;
          Object.assign(button.style, {
            left: `${cx}px`,
            top: `${cy}px`,
            width: `${width}px`,
            height: `${height}px`,
            visibility: board.tiers[tier] ? "visible" : "hidden",
          });
          const badge = document.querySelector<HTMLElement>(
            `[data-tier-badge="${tier}"]`,
          );
          if (badge) {
            badge.hidden = !board.tiers[tier];
            badge.style.left = `${cx}px`;
            badge.style.top = `${cy - height * 0.28}px`;
          }
        }
        return { x, y };
      });

      this.basket.scale.setScalar(vesselScale);
      this.basket.position.set(basketX, 0, basketY / sin);
      this.basketLid.scale.setScalar(vesselScale);
      this.glow.position.set(basketX, 0.02, basketY / sin);
      this.glow.scale.setScalar(vesselScale);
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
        stack.position.set(at.x, tier * 0.4, at.y / sin);
        if (lid) {
          lid.position.copy(stack.position);
          lid.position.y = 0.42 + tier * 0.4;
        }
      });

      styles.setProperty("--unit", `${u}px`);
      styles.setProperty("--basket", `${w / 2 + basketX * u}px`);
      styles.setProperty(
        "--basket-top",
        `${h / 2 + (basketY - basketHalf) * u}px`,
      );
      styles.setProperty(
        "--basket-bottom",
        `${h / 2 + (basketY + basketHalf + 0.34) * u}px`,
      );
      styles.setProperty("--tray", `${w / 2 + looseX * u}px`);
      styles.setProperty("--tray-top", `${h / 2 + looseY * u}px`);
      if (napkin && looseCount) {
        const boxes = board.loose.map((id) =>
          this.targets.loose[id]?.getBoundingClientRect(),
        );
        const left = Math.min(...boxes.map((box) => box?.left ?? w));
        const right = Math.max(...boxes.map((box) => box?.right ?? 0));
        const topBox = Math.min(...boxes.map((box) => box?.top ?? h));
        const bottom = Math.max(...boxes.map((box) => box?.bottom ?? 0));
        let width = right - left + padX * 2;
        let height = bottom - topBox + padY * 2;
        let cx = (left + right) / 2;
        const cy = (topBox + bottom) / 2;
        if (cx + width / 2 > w - 16) cx = w - 16 - width / 2;
        if (cx - width / 2 < 16) cx = 16 + width / 2;
        napkin.style.left = `${cx}px`;
        napkin.style.top = `${cy}px`;
        napkin.style.width = `${width}px`;
        napkin.style.height = `${height}px`;
      } else if (napkin) {
        napkin.style.left = "";
        napkin.style.top = "";
        napkin.style.width = "";
        napkin.style.height = "";
      }
    };
    placePieces();
    if (portrait && napkin && looseCount) {
      const box = napkin.getBoundingClientRect();
      const floor = Math.min(
        h - dock,
        document.getElementById("steps")?.getBoundingClientRect().top ?? h,
        document.getElementById("guess-reveal")?.hidden
          ? h
          : (document.getElementById("guess-reveal")?.getBoundingClientRect()
              .top ?? h),
        document.getElementById("place-counter")?.hidden
          ? h
          : (document.getElementById("place-counter")?.getBoundingClientRect()
              .top ?? h),
        document.getElementById("unpack-cue")?.hidden
          ? h
          : (document.getElementById("unpack-cue")?.getBoundingClientRect().top ??
            h),
      );
      if (box.bottom > floor - 8) {
        const overflow = box.bottom - (floor - 8);
        const topMost = Math.min(
          showStack
            ? (this.targets.tiers.find(
                (button) => button.style.visibility !== "hidden",
              )?.getBoundingClientRect().top ?? h)
            : h,
          ...this.targets.basket.map(
            (button) => button.getBoundingClientRect().top,
          ),
        );
        const roomUp = Math.max(0, topMost - ((speechBox?.bottom ?? top) + 10));
        const lift = Math.min(overflow, roomUp);
        if (lift > 0) {
          shiftY(-lift);
          placePieces();
        }
      }
    }
    styles.setProperty("--edge", `${h / 2 + (basketY - 1.33) * u}px`);
    styles.setProperty("--board-top", `${top}px`);
    styles.setProperty("--board-bottom", `${h - dock}px`);
    styles.setProperty("--dock", `${dock}px`);
    const stepsNow = visibleBox(document.getElementById("steps"));
    styles.setProperty(
      "--banner-bottom",
      `${stepsNow ? Math.ceil(h - stepsNow.top + 14) : bar + 54}px`,
    );
    document.body.classList.toggle("portrait", portrait);
    document.body.classList.toggle("no-loose", looseCount === 0);
    const badges = document.getElementById("tier-badges");
    if (badges) badges.hidden = board.tiers.length === 0;
    this.last = board;
    this.draw(board);
  }
  private locate(board: SteamerBoard, id: number): Point | null {
    const looseIndex = board.loose.indexOf(id);
    if (looseIndex >= 0) return this.looseAt[looseIndex] ?? null;
    const basketIndex = board.basket.findIndex((item) => item === id);
    if (basketIndex >= 0) return this.slots[basketIndex] ?? null;
    const tier = board.tiers.findIndex((group) => group.includes(id));
    if (tier >= 0) return this.stackAt[tier] ?? null;
    return null;
  }
  private render(board: SteamerBoard, begin?: SteamerBoard, t = 1) {
    const ease = 1 - (1 - t) ** 3;
    const arc = Math.sin(t * Math.PI);
    const sealed = new Set(board.tiers.flat());
    const previousSealed = new Set((begin ?? board).tiers.flat());
    const fill = board.basket.filter((id) => id !== null).length;
    const glowMat = this.glow.material as T.MeshBasicMaterial;
    glowMat.opacity = this.fx.ten || fill >= 8 ? 0.55 : fill >= 1 ? 0.18 : 0;
    const lidClose = this.fx.sealing ? ease : board.tiers.length && fill === 0 ? 0 : 0;
    this.basketLid.visible = this.fx.sealing && t < 1;
    this.basketLid.position.copy(this.basket.position);
    this.basketLid.position.y = 1 + 1.2 * (1 - (this.fx.sealing ? ease : 0));
    this.basketLid.position.z += 0.435 - (1 - (this.fx.sealing ? ease : 0)) * 2;
    this.basketLid.scale.setScalar(
      this.basket.scale.x * (0.68 + 0.32 * (this.fx.sealing ? ease : 0)),
    );
    this.basketLid.rotation.x = ((this.fx.sealing ? ease : 0) - 1) * 1.35;
    this.basket.position.y =
      this.fx.ten && !reduced.matches
        ? Math.abs(Math.sin(this.clock * 6)) * 0.08
        : 0;
    for (const bun of this.bao) {
      const end = this.locate(board, bun.id);
      const start = begin ? this.locate(begin, bun.id) : end;
      const hiding = sealed.has(bun.id) && t >= 1 && !this.fx.unpacking;
      const appearing = previousSealed.has(bun.id) && !sealed.has(bun.id);
      if (!end && !appearing) {
        bun.root.visible = false;
        continue;
      }
      if (hiding) {
        bun.root.visible = false;
        continue;
      }
      bun.root.visible = true;
      const from = start ?? end!;
      const to = end ?? start!;
      const moving = from.x !== to.x || from.y !== to.y;
      const held = bun.id === this.pressed;
      const chosen = bun.id === this.fx.selected;
      const bounce =
        this.fx.cheer && !reduced.matches
          ? Math.abs(Math.sin(this.clock * 4 + bun.id)) * 0.16
          : 0;
      const jump = moving
        ? arc * 1.08
        : chosen
          ? 0.16 + arc * 0.08
          : bounce;
      const shake =
        !reduced.matches && this.fx.shake === bun.id
          ? Math.sin(this.clock * 26) * 0.22
          : 0;
      let x = from.x + (to.x - from.x) * ease;
      let y = from.y + (to.y - from.y) * ease;
      if (this.drag && held) {
        x = (this.drag.x - innerWidth / 2) / this.u;
        y = (this.drag.y - innerHeight / 2) / this.u;
      }
      bun.root.position.set(x, 0, y / sin);
      bun.bun.position.set(0, 0.038 + jump + (held && this.drag ? 1 : 0), 0.055);
      bun.bun.rotation.z = moving ? (to.x - from.x) * arc * 0.055 : shake;
      bun.shadow.scale.setScalar(1 - 0.28 * jump);
      bun.emote(held || chosen || this.fx.cheer || this.fx.ten);
      this.previous.set(bun.id, { x, y });
    }
    void lidClose;
    this.renderer.render(this.scene, this.camera);
  }
  press(id: number | null, p: Point | null = null) {
    this.pressed = id;
    this.drag = p;
    if (this.flight) cancelAnimationFrame(this.flight);
    this.flight = requestAnimationFrame(() => {
      this.flight = 0;
      this.render(this.last);
    });
  }
  draw(board: SteamerBoard, land?: () => void, fx: SteamerFx = calm) {
    const start = this.last;
    this.last = board;
    this.fx = fx;
    this.drag = null;
    this.pressed = null;
    if (this.flight) cancelAnimationFrame(this.flight);
    const seq = ++this.token;
    const moved =
      start.loose.join() !== board.loose.join() ||
      start.basket.join() !== board.basket.join() ||
      start.tiers.flat().join() !== board.tiers.flat().join();
    const duration = reduced.matches
      ? 0
      : fx.sealing || fx.unpacking
        ? 520
        : moved
          ? 395
          : fx.selected !== null
            ? 220
            : 0;
    const now = performance.now();
    const looping =
      !reduced.matches &&
      (fx.cheer || fx.shake !== null || fx.ten || fx.selected !== null);
    const frame = () => {
      if (this.token !== seq) return;
      this.clock = performance.now() / 1000;
      const t = duration ? Math.min(1, (performance.now() - now) / duration) : 1;
      this.render(board, start, t);
      if (t < 1 || looping) this.flight = requestAnimationFrame(frame);
      else {
        this.flight = 0;
        land?.();
      }
    };
    frame();
  }
}
