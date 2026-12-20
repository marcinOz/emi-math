import * as T from "three";
import { characters, vessel } from "./art";
import type { Board } from "./game";
import { BASKET, TRAY, traySlotOffset, type Flavor } from "./missions";

const pitch = (65 * Math.PI) / 180,
  sin = Math.sin(pitch),
  cos = Math.cos(pitch);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
type Point = { x: number; y: number };
export type SceneFx = Readonly<{
  shake: number | null;
  cheer: boolean;
  present: boolean;
  fill: number;
  ten: boolean;
  pop: number | null;
}>;
const calm: SceneFx = {
  shake: null,
  cheer: false,
  present: false,
  fill: 0,
  ten: false,
  pop: null,
};
export class Diorama {
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera();
  private renderer: T.WebGLRenderer;
  private basket = vessel(true);
  private tray = vessel(false);
  private lid = vessel(true, true);
  private bao: ReturnType<typeof characters>;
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
  private u = 0;
  private flight = 0;
  private last: Board;
  private delivery = 5;
  private pressed: number | null = null;
  private drag: Point | null = null;
  private token = 0;
  private slots: Point[] = [];
  private fx: SceneFx = calm;
  private cheerClock = 0;
  private previous = new Map<
    number,
    { x: number; y: number; active: boolean }
  >();
  constructor(
    canvas: HTMLCanvasElement,
    board: Board,
    private buttons: HTMLButtonElement[],
  ) {
    this.last = board;
    this.bao = characters(board.slots.filter((piece) => piece !== null));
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
      this.tray,
      this.basket,
      this.glow,
      this.lid,
      ...this.bao.map((b) => b.root),
      new T.HemisphereLight(0xfff6df, 0xffbf9a, 1.95),
      sun,
    );
    this.camera.position.set(0, 12 * sin, 12 * cos);
    this.camera.lookAt(0, 0, 0);
    canvas.addEventListener("webglcontextrestored", () =>
      this.layout(this.last),
    );
  }
  rebuild(board: Board, flavor: Flavor = "mango", delivery = 5) {
    for (const bun of this.bao) this.scene.remove(bun.root);
    this.bao = characters(
      board.slots.filter((piece) => piece !== null),
      flavor,
    );
    this.scene.add(...this.bao.map((b) => b.root));
    this.previous.clear();
    this.last = board;
    this.delivery = delivery;
    this.layout(board);
  }
  layout(board: Board) {
    const w = innerWidth,
      h = innerHeight;
    const portrait = w / h < 1.13;
    const basketHalf = 1.46,
      trayHalf = 1.42,
      badge = 0.34,
      gap = portrait && w <= 600 ? 0.06 : 0.4;
    const compact = w <= 760 || h <= 540;
    const footer = document.querySelector("footer");
    const footerH = Math.max(64, footer?.getBoundingClientRect().height ?? 0);
    const footBottom =
      h *
      (portrait && w <= 600 ? 0.05 : compact ? 0.024 : portrait ? 0.05 : 0.053);
    const bar = Math.ceil(footBottom + footerH + 12);
    const styles = document.documentElement.style;
    styles.setProperty("--bar", `${bar}px`);
    const visibleBox = (el: Element | null) => {
      if (!(el instanceof HTMLElement) || el.hidden) return null;
      const css = getComputedStyle(el);
      if (css.display === "none" || css.visibility === "hidden") return null;
      const box = el.getBoundingClientRect();
      return box.height > 0 && box.width > 0 ? box : null;
    };
    const cards = [...document.querySelectorAll<HTMLElement>(".card")];
    const previousMax = cards.map((card) => card.style.maxHeight);
    for (const card of cards) card.style.maxHeight = "none";
    let dock = Math.ceil(bar);
    const reserve = (el: Element | null, extra: number) => {
      const box = visibleBox(el);
      if (box) dock = Math.max(dock, Math.ceil(h - box.top + extra));
    };
    reserve(footer, 10);
    const steps = document.getElementById("steps");
    reserve(steps, 10);
    reserve(document.getElementById("demo"), 10);
    for (const card of cards) reserve(card, 12);
    cards.forEach((card, i) => {
      card.style.maxHeight = previousMax[i] ?? "";
    });
    dock = Math.min(Math.max(dock, 120), Math.ceil(h * 0.56));
    const stepsBox = steps?.getBoundingClientRect();
    const stepsVisible =
      !!steps &&
      getComputedStyle(steps).visibility !== "hidden" &&
      !!stepsBox &&
      stepsBox.height > 0;
    const banner = 124;
    if (stepsVisible && stepsBox) {
      dock = Math.max(dock, Math.ceil(h - stepsBox.top + 20 + banner));
      styles.setProperty(
        "--banner-bottom",
        `${Math.ceil(h - stepsBox.top + 20)}px`,
      );
    } else {
      styles.setProperty("--banner-bottom", `${bar + 54}px`);
    }
    const minU = portrait ? 69 : 72;
    let u = Math.max(
      minU,
      portrait ? Math.min(w / 6.05, h / 10.35) : Math.min(w / 9.99, h / 6.7),
    );
    let basketX = portrait ? 0 : -1.93,
      trayX = portrait ? 0 : 2.975;
    const trayCount = this.delivery >= TRAY ? TRAY : 5;
    const slotXs = () =>
      this.buttons.flatMap((_, i) => {
        if (i >= BASKET + trayCount) return [];
        const trayIndex = i - BASKET;
        return [
          i < BASKET
            ? basketX + (i % 5) - 2
            : trayX + traySlotOffset(trayIndex, this.delivery).x,
        ];
      });
    const fitWidth = () => {
      const size = Math.max(56, Math.floor(0.943 * u - 9));
      const margin = 6;
      const xs = slotXs();
      const right = w / 2 + Math.max(...xs) * u + size / 2;
      if (right > w - margin) {
        const shift = (right - (w - margin)) / u;
        if (portrait) trayX -= shift;
        else {
          basketX -= shift;
          trayX -= shift;
        }
      }
      const left = w / 2 + Math.min(...slotXs()) * u - size / 2;
      if (left < margin) {
        const shift = (margin - left) / u;
        basketX += shift;
        trayX += shift;
      }
    };
    fitWidth();
    let basketY = 0,
      trayY = 0;
    const placeBoard = () => {
      basketY = portrait ? (-0.118 * h) / u : (0.02 * h) / u;
      if (portrait) {
        const basketBottom = basketY + basketHalf + badge;
        const minTray = basketBottom + gap + trayHalf;
        const maxTray = (h - dock - h / 2) / u - trayHalf;
        trayY = Math.min((0.155 * h) / u, maxTray);
        if (trayY < minTray) trayY = minTray;
      } else trayY = basketY;
    };
    const applyTrayVars = () => {
      styles.setProperty("--unit", `${u}px`);
      styles.setProperty("--tray", `${w / 2 + trayX * u}px`);
      styles.setProperty("--tray-top", `${h / 2 + trayY * u}px`);
    };
    const boardBounds = () => {
      applyTrayVars();
      const napkinBottom =
        document.querySelector(".napkin")?.getBoundingClientRect().bottom ?? 0;
      return {
        top: h / 2 + Math.min(basketY - basketHalf, trayY - trayHalf) * u,
        bottom: Math.max(
          h / 2 + Math.max(basketY + basketHalf + badge, trayY + trayHalf) * u,
          napkinBottom,
        ),
      };
    };
    const progress = document.querySelector("#round-progress");
    const progressVisible =
      progress instanceof HTMLElement &&
      getComputedStyle(progress).visibility !== "hidden";
    const headerBottom = Math.max(
      document.querySelector("header")?.getBoundingClientRect().bottom ?? 72,
      progressVisible ? progress.getBoundingClientRect().bottom : 0,
    );
    const speechBox = document.body.classList.contains("kitchen-intro")
      ? null
      : visibleBox(document.getElementById("speech"));
    const speechReserve = speechBox ? Math.max(speechBox.height, 64) + 24 : 10;
    const minTopPx = Math.max(
      headerBottom + 10,
      speechBox ? speechBox.bottom + 10 : headerBottom + speechReserve,
    );
    const hardMinTop = headerBottom + 10;
    const maxBottomPx = h - dock;
    const liftBoard = (limitTop: number) => {
      const { top, bottom } = boardBounds();
      const overflow = bottom - maxBottomPx;
      const room = Math.max(0, top - limitTop);
      if (overflow > 0.5 && room > 0.5) {
        const lift = Math.min(overflow, room) / u;
        basketY -= lift;
        trayY -= lift;
        return true;
      }
      return false;
    };
    placeBoard();
    liftBoard(minTopPx);
    for (let i = 0; i < 28; i++) {
      const { top, bottom } = boardBounds();
      if (bottom <= maxBottomPx + 0.5 && top >= minTopPx - 0.5) break;
      if (bottom > maxBottomPx + 0.5) {
        if (liftBoard(minTopPx)) continue;
        if (u > minU + 0.05) {
          u = Math.max(minU, u * 0.96);
          fitWidth();
          placeBoard();
          liftBoard(minTopPx);
          continue;
        }
        if (!speechBox && liftBoard(hardMinTop)) continue;
        break;
      }
      if (top < minTopPx) {
        const drop = Math.min(
          minTopPx - top,
          Math.max(0, maxBottomPx - bottom),
        );
        if (drop > 0.5) {
          basketY += drop / u;
          trayY += drop / u;
          continue;
        }
        if (u > minU + 0.05) {
          u = Math.max(minU, u * 0.96);
          fitWidth();
          placeBoard();
          liftBoard(minTopPx);
          continue;
        }
        break;
      }
    }
    this.u = u;
    const boardTop = Math.min(basketY - basketHalf, trayY - trayHalf);
    applyTrayVars();
    const napkinBottom =
      document.querySelector(".napkin")?.getBoundingClientRect().bottom ?? 0;
    const boardBottom = Math.max(
      basketY + basketHalf + badge,
      trayY + trayHalf,
      (napkinBottom - h / 2) / u,
    );
    styles.setProperty("--unit", `${u}px`);
    styles.setProperty("--basket", `${w / 2 + basketX * u}px`);
    styles.setProperty(
      "--basket-top",
      `${h / 2 + (basketY - basketHalf) * u}px`,
    );
    styles.setProperty(
      "--basket-bottom",
      `${h / 2 + (basketY + basketHalf + badge) * u}px`,
    );
    styles.setProperty("--tray", `${w / 2 + trayX * u}px`);
    styles.setProperty("--tray-top", `${h / 2 + trayY * u}px`);
    styles.setProperty("--edge", `${h / 2 + (basketY - 1.33) * u}px`);
    styles.setProperty("--board-top", `${h / 2 + boardTop * u}px`);
    styles.setProperty("--board-bottom", `${h / 2 + boardBottom * u}px`);
    styles.setProperty("--dock", `${dock}px`);
    styles.setProperty("--bar", `${bar}px`);
    document.body.classList.toggle("portrait", portrait);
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
    this.basket.position.set(
      basketX,
      this.fx.present ? 0.42 : 0,
      basketY / sin,
    );
    this.glow.position.set(basketX, 0.02, basketY / sin);
    this.tray.position.set(trayX, 0, trayY / sin);
    this.slots = this.buttons.map((b, i) => {
      const trayIndex = i - BASKET;
      const tray = traySlotOffset(trayIndex, this.delivery);
      const x = i < BASKET ? basketX + (i % 5) - 2 : trayX + tray.x;
      const z = i < BASKET ? (i < 5 ? -0.545 : 0.545) : tray.z;
      const y = (i < BASKET ? basketY : trayY) + z * sin;
      const size = Math.max(56, Math.floor(0.943 * u - 9));
      Object.assign(b.style, {
        left: `${w / 2 + x * u}px`,
        top: `${h / 2 + (y - 0.067) * u}px`,
        width: `${size}px`,
        height: `${size}px`,
      });
      return { x, y };
    });
    this.previous.clear();
    this.pressed = null;
    this.drag = null;
    this.draw(board);
  }
  private render(board: Board, begin?: Board, t = 1) {
    const ease = 1 - (1 - t) ** 3;
    const arc = Math.sin(t * Math.PI);
    const oldHeight = Number((begin ?? board).phase === "closed");
    const h = oldHeight + (Number(board.phase === "closed") - oldHeight) * ease;
    const cheering = this.fx.cheer && !reduced.matches;
    const full =
      this.previous.size === 0 ||
      this.lid.visible ||
      h > 0.001 ||
      cheering ||
      this.fx.present ||
      this.fx.shake !== null ||
      this.fx.ten ||
      this.fx.pop !== null ||
      this.fx.fill >= 8;
    const rect = new T.Box2();
    const glowMat = this.glow.material as T.MeshBasicMaterial;
    glowMat.opacity = 0;
    this.basket.position.y =
      (this.fx.present ? 0.42 : 0) +
      (this.fx.ten && !reduced.matches
        ? Math.abs(Math.sin(this.cheerClock * 6)) * 0.08
        : 0);
    this.glow.position.y = this.basket.position.y + 0.02;
    this.lid.visible = h > 0.001;
    this.lid.position.copy(this.basket.position);
    this.lid.position.y = 1 + 1.2 * (1 - h);
    this.lid.position.z += 0.435 - (1 - h) * 2;
    this.lid.scale.setScalar(0.68 + 0.32 * h);
    this.lid.rotation.x = (h - 1) * 1.35;
    for (const { id, root, bun, shadow, emote } of this.bao) {
      const loc = board.slots.findIndex((piece) => piece?.id === id);
      root.visible = loc >= BASKET || h < 1;
      const end = this.slots[loc],
        start = begin
          ? this.slots[begin.slots.findIndex((piece) => piece?.id === id)]
          : end;
      if (!start || !end)
        throw new Error(`Bao ${id} is missing from the board`);
      const moving = start !== end;
      const held = id === this.pressed;
      const chosen = board.selected?.id === id;
      const bounce = cheering
        ? Math.abs(Math.sin(this.cheerClock * 4 + id)) * 0.18
        : 0;
      const popped = this.fx.pop === id && !reduced.matches;
      const jump = moving
        ? arc * 1.08
        : chosen
          ? 0.16 + arc * 0.1
          : popped
            ? 0.12 + Math.abs(Math.sin(this.cheerClock * 10)) * 0.08
            : bounce;
      const shake =
        !reduced.matches && this.fx.shake === id
          ? Math.sin(this.cheerClock * 26) * 0.22
          : 0;
      const squeeze = reduced.matches
        ? 0
        : held
          ? 0.18
          : moving && t > 0.72
            ? Math.sin((t - 0.72) * Math.PI * 5) * 0.14
            : popped
              ? 0.1
              : 0;
      let x = start.x + (end.x - start.x) * ease,
        y = start.y + (end.y - start.y) * ease;
      if (this.drag && held) {
        x = (this.drag.x - innerWidth / 2) / this.u;
        y = (this.drag.y - innerHeight / 2) / this.u;
      }
      root.position.set(x, this.fx.present && loc < BASKET ? 0.42 : 0, y / sin);
      bun.position.set(0, 0.038 + jump + (held && this.drag ? 1 : 0), 0.055);
      bun.scale.set(1 + squeeze * 0.54, 1 - squeeze, 1 - squeeze * 0.44);
      bun.rotation.z = moving ? (end.x - start.x) * arc * 0.055 : shake;
      shadow.scale.setScalar(1 - 0.28 * jump);
      const active =
        held ||
        chosen ||
        this.fx.cheer ||
        this.fx.ten ||
        popped ||
        (board.phase !== "packing" && board.found.includes(id));
      emote(active);
      const prev = this.previous.get(id);
      if (
        prev &&
        (active || prev.active || moving || prev.x !== x || prev.y !== y)
      ) {
        rect.expandByPoint(new T.Vector2(prev.x, prev.y));
        rect.expandByPoint(new T.Vector2(x, y));
      }
      this.previous.set(id, { x, y, active });
    }
    // With a fixed orthographic camera only the area swept by moving buns
    // needs repainting. Retain the rest of the framebuffer including shadows.
    if (!full) {
      if (rect.isEmpty()) return;
      rect.expandByScalar(0.8);
      rect.min.y -= 0.43;
      const u = this.u;
      this.renderer.setScissor(
        Math.floor(innerWidth / 2 + rect.min.x * u),
        Math.floor(innerHeight / 2 - rect.max.y * u),
        Math.ceil((rect.max.x - rect.min.x) * u) + 2,
        Math.ceil((rect.max.y - rect.min.y) * u) + 2,
      );
      this.renderer.setScissorTest(true);
      rect.expandByScalar(0.8);
      for (const { root } of this.bao) {
        root.visible = rect.containsPoint(
          new T.Vector2(root.position.x, root.position.z * sin),
        );
      }
    }
    this.renderer.render(this.scene, this.camera);
    if (!full) this.renderer.setScissorTest(false);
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
  draw(board: Board, land?: () => void, fx: SceneFx = calm) {
    const start = this.last;
    this.last = board;
    this.fx = fx;
    this.drag = null;
    this.pressed = null;
    if (this.flight) cancelAnimationFrame(this.flight);
    const seq = ++this.token;
    const duration = reduced.matches
      ? 0
      : start.slots !== board.slots
        ? 395
        : (start.phase === "closed") !== (board.phase === "closed")
          ? 420
          : start.selected !== board.selected
            ? 235
            : 0;
    const now = performance.now();
    const looping =
      !reduced.matches &&
      (fx.cheer ||
        fx.shake !== null ||
        fx.present ||
        fx.ten ||
        fx.pop !== null);
    const frame = () => {
      if (this.token !== seq) return;
      this.cheerClock = performance.now() / 1000;
      const t = duration
        ? Math.min(1, (performance.now() - now) / duration)
        : 1;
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
