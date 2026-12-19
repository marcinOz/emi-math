import * as T from "three";
import { characters, vessel } from "./art";
import type { Board } from "./game";
import { BASKET } from "./missions";

const pitch = (65 * Math.PI) / 180,
  sin = Math.sin(pitch),
  cos = Math.cos(pitch);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
type Point = { x: number; y: number };
export type SceneFx = Readonly<{
  shake: number | null;
  cheer: boolean;
  present: boolean;
}>;
const calm: SceneFx = { shake: null, cheer: false, present: false };
export class Diorama {
  private scene = new T.Scene();
  private camera = new T.OrthographicCamera();
  private renderer: T.WebGLRenderer;
  private basket = vessel(true);
  private tray = vessel(false);
  private lid = vessel(true, true);
  private bao: ReturnType<typeof characters>;
  private u = 0;
  private flight = 0;
  private last: Board;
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
  rebuild(board: Board) {
    for (const bun of this.bao) this.scene.remove(bun.root);
    this.bao = characters(board.slots.filter((piece) => piece !== null));
    this.scene.add(...this.bao.map((b) => b.root));
    this.previous.clear();
    this.last = board;
    this.layout(board);
  }
  layout(board: Board) {
    const w = innerWidth,
      h = innerHeight;
    const portrait = w / h < 1.13;
    const u = (this.u = portrait
      ? Math.min(w / 6.05, h / 9.5)
      : Math.min(w / 9.99, h / 6.35));
    const basketX = portrait ? 0 : -1.93,
      trayX = portrait ? 0 : 2.975;
    const basketY = portrait ? (-0.105 * h) / u : (0.04 * h) / u;
    const trayY = portrait ? (0.198 * h) / u : basketY;
    const styles = document.documentElement.style;
    styles.setProperty("--unit", `${u}px`);
    styles.setProperty("--basket", `${w / 2 + basketX * u}px`);
    styles.setProperty("--tray", `${w / 2 + trayX * u}px`);
    styles.setProperty("--tray-top", `${h / 2 + trayY * u}px`);
    styles.setProperty("--edge", `${h / 2 + (basketY - 1.33) * u}px`);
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
    this.basket.position.set(basketX, this.fx.present ? 0.42 : 0, basketY / sin);
    this.tray.position.set(trayX, 0, trayY / sin);
    this.slots = this.buttons.map((b, i) => {
      const trayIndex = i - BASKET;
      const x =
        i < BASKET
          ? basketX + (i % 5) - 2
          : trayX + (trayIndex < 3 ? trayIndex - 1 : trayIndex - 3.5);
      const z =
        i < BASKET ? (i < 5 ? -0.545 : 0.545) : trayIndex < 3 ? -0.52 : 0.52;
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
      this.fx.shake !== null;
    const rect = new T.Box2();
    this.lid.visible = h > 0.001;
    this.lid.position.copy(this.basket.position);
    this.lid.position.y = 1 + 1.2 * (1 - h);
    this.lid.position.z += 0.435 - (1 - h) * 2;
    this.lid.scale.setScalar(0.68 + 0.32 * h);
    this.lid.rotation.x = (h - 1) * 1.35;
    this.basket.position.y = this.fx.present ? 0.42 : 0;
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
        ? Math.abs(Math.sin(this.cheerClock * 4 + id)) * 0.16
        : 0;
      const jump = moving
        ? arc * 0.99
        : chosen
          ? 0.13 + arc * 0.08
          : bounce;
      const shake =
        !reduced.matches && this.fx.shake === id
          ? Math.sin(this.cheerClock * 28) * 0.18
          : 0;
      const squeeze = reduced.matches
        ? 0
        : held
          ? 0.14
          : moving && t > 0.8
            ? Math.sin((t - 0.8) * Math.PI * 5) * 0.09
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
      bun.rotation.z = moving
        ? (end.x - start.x) * arc * 0.055
        : shake;
      shadow.scale.setScalar(1 - 0.28 * jump);
      const active =
        held ||
        chosen ||
        this.fx.cheer ||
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
      !reduced.matches && (fx.cheer || fx.shake !== null || fx.present);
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
