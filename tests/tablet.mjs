// Run against an unpacked Firebase package or the Pages site at its actual base path.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { preview } from "vite";
import { chromium } from "playwright";
const pages = process.argv[2] === "--pages";
const base = pages ? "/emi-math/" : "/";
const root = resolve(pages ? "." : process.argv[2] || ".");
const port = pages ? 4308 : 4307;
function firebaseHeaders() {
  const { hosting } = JSON.parse(readFileSync(`${root}/firebase.json`));
  assert.equal(hosting.public, "dist");
  assert(!hosting.site && !hosting.target);
  return Object.fromEntries(
    hosting.headers[0].headers.map(({ key, value }) => [key, value]),
  );
}
const host = await preview({
  configFile: false,
  root,
  base,
  appType: "mpa",
  build: { outDir: pages ? resolve(process.argv[3] || "dist-pages") : "dist" },
  preview: {
    host: "127.0.0.1",
    port,
    strictPort: true,
    headers: pages ? {} : firebaseHeaders(),
  },
});
const origin = `http://127.0.0.1:${port}${base}`;
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
});
const wide = { width: 1024, height: 768 },
  tall = { width: 768, height: 1024 };
const errors = [];
const ctx = await browser.newContext({
  hasTouch: true,
  isMobile: true,
  viewport: wide,
});
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
await page.addInitScript(() => {
  const spoken = [];
  window.__spoken = spoken;
  const play = HTMLAudioElement.prototype.play;
  HTMLAudioElement.prototype.play = function () {
    spoken.push(this.src);
    return play.call(this);
  };
});
const cdp = await ctx.newCDPSession(page);
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (req) => {
  if (!req.url().startsWith(origin)) errors.push(req.url());
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const box = async (id) =>
  page
    .locator(
      typeof id === "number"
        ? `[data-slot="${id}"]`
        : id.startsWith("[") || id.startsWith("button")
          ? id
          : "#" + id,
    )
    .boundingBox();
async function point(id, x = 0.5, y = 0.5) {
  const b = await box(id);
  return {
    x: Math.round(b.x + b.width * x),
    y: Math.round(b.y + b.height * y),
  };
}
async function tap(id, x = 0.5, y = 0.5) {
  const p = await point(id, x, y);
  await page.touchscreen.tap(p.x, p.y);
}
async function equation(str) {
  assert.equal(await page.locator("#equation").getAttribute("aria-label"), str);
}
async function geometry() {
  const metrics = await page.evaluate(() => {
    const rects = Array.from(document.querySelectorAll("button"))
      .filter(
        (el) =>
          el.checkVisibility({ checkVisibilityCSS: true }) && !el.disabled,
      )
      .map((el) => el.getBoundingClientRect())
      .filter((b) => b.width > 0 && b.height > 0);
    const gaps = [];
    for (let i = 0; i < rects.length; i++)
      for (const b of rects.slice(i + 1)) {
        const a = rects[i];
        gaps.push(
          Math.max(
            b.left - a.right,
            a.left - b.right,
            b.top - a.bottom,
            a.top - b.bottom,
          ),
        );
      }
    return {
      width: innerWidth,
      height: innerHeight,
      min: Math.min(...rects.flatMap((b) => [b.width, b.height])),
      gap: Math.min(...gaps),
      inside: rects.every(
        (b) =>
          b.left >= 0 &&
          b.top >= 0 &&
          b.right <= innerWidth &&
          b.bottom <= innerHeight,
      ),
    };
  });
  console.log("geometry", metrics);
  assert(metrics.min >= 56 && metrics.gap >= 8 && metrics.inside);
}
async function touch(type, p) {
  await cdp.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: p ? [p] : [],
  });
}
async function totals() {
  assert.equal(await page.locator('.spot[data-vacant="false"]').count(), 13);
  assert.equal(
    await page.locator('.spot[aria-label$="z listkiem"]').count(),
    5,
  );
}
async function spoken() {
  return page.evaluate(() => window.__spoken ?? []);
}
async function waitSpoken(file, timeout = 20000) {
  await page.waitForFunction(
    (name) => (window.__spoken ?? []).some((src) => src.includes(name)),
    file,
    { timeout },
  );
}
async function lastSpoken() {
  const clips = await spoken();
  return clips.at(-1) ?? "";
}
async function enterKitchen() {
  await page.locator("#begin").waitFor();
  await tap("begin");
  await page.locator("#predict").waitFor();
  await tap("predict [data-answer='unknown']");
  await page.locator(".spot").first().waitFor();
}
async function pickOrder(id) {
  await tap(`button[data-order="${id}"]`);
  await page.locator("#ticket").waitFor();
}
async function sampleBao() {
  return page.evaluate(() => {
    const canvas = document.querySelector("#scene");
    const slot = document.querySelector('[data-slot="0"]');
    if (!(canvas instanceof HTMLCanvasElement) || !slot) return null;
    const copy = document.createElement("canvas");
    copy.width = canvas.width;
    copy.height = canvas.height;
    const ctx = copy.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(canvas, 0, 0);
    const box = slot.getBoundingClientRect();
    const x = Math.round(
      ((box.left + box.width / 2) * canvas.width) / innerWidth,
    );
    const y = Math.round(
      ((box.top + box.height / 2) * canvas.height) / innerHeight,
    );
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    return [pixel[0], pixel[1], pixel[2], document.body.dataset.flavor];
  });
}
async function enterFestival() {
  if (await page.locator("#title").isVisible()) {
    if (await page.locator("#title-continue").isVisible())
      await tap("title-continue");
    else await tap("title-new");
  }
  const atelier = page.locator("#atelier");
  if (await atelier.isVisible()) {
    await page.locator("#atelier-done").waitFor();
    await tap("atelier-done");
  }
  await page.locator("#land-kitchen").waitFor();
  await tap("land-kitchen");
  await page.locator("#kitchen-pick").waitFor();
  await tap("pick-orders");
  await page.locator("#ticket").waitFor();
}
async function load() {
  await page.goto(origin);
  await page.evaluate(() => document.fonts.ready);
  await enterFestival();
  await enterKitchen();
  const start = await page.locator("#equation").getAttribute("aria-label");
  assert.match(start ?? "", /^(8 \+ 5|9 \+ 3|7 \+ 3|6 \+ 4|9 \+ 5|9 \+ 6)$/);
}
async function solve() {
  const start = await page.locator("#equation").getAttribute("aria-label");
  const [initial, delivery] = start.split(" + ").map(Number);
  const need = 10 - initial;
  for (let i = 0; i < need; i++) {
    await tap(10 + i);
    await tap(initial + i);
  }
  await tap("check");
  const leafSlots = [];
  for (let slot = initial; slot < 10; slot++) leafSlots.push(slot);
  for (let slot = 10 + need; slot < 10 + delivery; slot++) leafSlots.push(slot);
  for (const i of leafSlots) await tap(i);
  assert.equal(await page.locator('[data-marked="true"]').count(), delivery);
  await page.locator("body.celebrate").waitFor();
  await waitSpoken("voice/doneunknown.mp3");
  assert.match(
    await page.locator("#line").innerText(),
    /Razem odkryliśmy poprawną odpowiedź/,
  );
  await tap("check");
  await Promise.race([
    page.locator("#gift").waitFor(),
    page.locator("#choice").waitFor(),
  ]);
  if (await page.locator("#gift").isVisible()) {
    assert.match(
      await page.locator("#gift-title").textContent(),
      /Udało Ci się/,
    );
    await tap("gift-later");
    await page.locator("#land-kitchen").waitFor();
    return;
  }
  await page.locator("#choice").waitFor();
}
try {
  await page.goto(origin);
  await page.locator("#title").waitFor();
  await tap("title-new");
  await page.locator("#atelier").waitFor();
  await page.locator("button[data-hair-color='blonde']").waitFor();
  await tap("button[data-hair='braid']");
  await waitSpoken("voice/hair.mp3");
  assert.match(await lastSpoken(), /voice\/hair\.mp3/);
  await tap("button[data-hair-color='blonde']");
  await waitSpoken("voice/haircolor.mp3");
  assert.match(await lastSpoken(), /voice\/haircolor\.mp3/);
  assert.doesNotMatch(await lastSpoken(), /voice\/hair\.mp3/);
  assert.match(
    await page.locator("#atelier-speech").innerText(),
    /kolor włosów/i,
  );
  await tap("button[data-eye-color='blue']");
  await waitSpoken("voice/eyecolor.mp3");
  assert.match(await lastSpoken(), /voice\/eyecolor\.mp3/);
  assert.doesNotMatch(await lastSpoken(), /voice\/hair\.mp3/);
  assert.match(
    await page.locator("#atelier-speech").innerText(),
    /kolor oczu/i,
  );
  await tap("button[data-outfit='mint']");
  await waitSpoken("voice/outfit.mp3");
  assert.match(await lastSpoken(), /voice\/outfit\.mp3/);
  await tap("button[data-companion='kitten']");
  await waitSpoken("voice/friend.mp3");
  assert.match(await lastSpoken(), /voice\/friend\.mp3/);
  await tap("atelier-done");
  await page.locator("#land-kitchen").waitFor();
  await waitSpoken("voice/island.mp3");
  assert.match(await lastSpoken(), /voice\/island\.mp3/);
  await page.waitForTimeout(500);
  assert.match(await lastSpoken(), /voice\/island\.mp3/);
  assert.match(
    await page.locator("#festival-speech").innerText(),
    /Festiwalu na Wyspach Pary/,
  );
  const islandPlays = (await spoken()).filter((src) =>
    src.includes("voice/island.mp3"),
  ).length;
  await tap("festival-speech");
  await page.waitForFunction(
    (count) =>
      (window.__spoken ?? []).filter((src) => src.includes("voice/island.mp3"))
        .length > count,
    islandPlays,
  );
  await tap("land-kitchen");
  await page.locator("#kitchen-pick").waitFor();
  await waitSpoken("voice/kitchenland.mp3");
  await waitSpoken("voice/kitchenpick.mp3", 25000);
  assert.match(
    await page.locator("#kitchen-pick-copy").innerText(),
    /parowara/,
  );
  await tap("pick-orders");
  await page.locator("#ticket").waitFor();
  await waitSpoken("voice/ticket85.mp3", 35000);
  assert.match(await lastSpoken(), /voice\/ticket85\.mp3/);
  await tap("ticket-speech");
  await page.waitForFunction(
    () =>
      (window.__spoken ?? []).filter((src) =>
        src.includes("voice/ticket85.mp3"),
      ).length >= 2,
    null,
    { timeout: 20000 },
  );
  await tap("begin");
  await page.locator("#predict").waitFor();
  await waitSpoken("voice/predict.mp3");
  await waitSpoken("voice/predictchoices.mp3", 20000);
  console.log(
    "voice lines: creator, island intro, kitchen intro, making-to-10",
  );
  await page.goto(origin);
  await enterFestival();
  await page.locator("#ticket").waitFor();
  const { scope, files } = await page.evaluate(async () => {
    const { scope } = await navigator.serviceWorker.ready;
    const [name] = await caches.keys();
    return {
      scope,
      files: (await (await caches.open(name)).keys()).map((r) => r.url),
    };
  });
  assert.equal(scope, origin);
  assert(files.length >= 20 && files.every((path) => path.startsWith(scope)));
  const nonGameFiles = files
    .map((url) => new URL(url).pathname.slice(base.length))
    .filter(
      (path) =>
        /^(src|public|tests|tools|docs|node_modules)\//.test(path) ||
        /(?:^|\/)(package(?:-lock)?|tsconfig[^/]*|firebase)\.json$|\.(?:ts|map|zip)$/.test(
          path,
        ),
    );
  assert.deepEqual(
    nonGameFiles,
    [],
    "Offline storage must only hold game assets",
  );
  assert(files.includes(`${scope}manifest.webmanifest`));
  assert(files.includes(`${scope}voice/found85.mp3`));
  console.log("worker cached", files.length, "assets in", scope);
  await geometry();
  await tap("speech");
  await page.waitForSelector(".talk");
  await tap("mute");
  await page.waitForSelector(".talk", { state: "detached" });
  await enterKitchen();
  assert.equal(
    await page.locator("#round-progress button[data-order]").count(),
    6,
  );
  for (const id of ["85", "93", "73", "64", "95", "96"]) {
    assert.equal(
      await page.locator(`button[data-order="${id}"]`).isVisible(),
      true,
    );
  }
  await pickOrder("64");
  await enterKitchen();
  await equation("6 + 4");
  await pickOrder("95");
  await enterKitchen();
  await equation("9 + 5");
  await pickOrder("96");
  await enterKitchen();
  await equation("9 + 6");
  const matcha = await sampleBao();
  assert.equal(matcha?.[3], "matcha");
  assert.equal((matcha?.[1] ?? 0) > (matcha?.[0] ?? 0), true);
  await pickOrder("93");
  await enterKitchen();
  await equation("9 + 3");
  const berry = await sampleBao();
  assert.equal(berry?.[3], "berry");
  assert.equal((berry?.[2] ?? 0) > (berry?.[1] ?? 0), true);
  await pickOrder("85");
  await enterKitchen();
  await equation("8 + 5");
  const mango = await sampleBao();
  assert.equal(mango?.[3], "mango");
  assert.equal((mango?.[0] ?? 0) > (mango?.[2] ?? 0), true);
  assert.equal((mango?.[1] ?? 0) > (mango?.[2] ?? 0), true);
  for (const size of [wide, tall]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(310);
    await geometry();
    for (let j = 0; j < 5; j++) {
      const from = 10 + j;
      const to = j % 2 ? 8 : 9;
      await tap(from, j % 2 ? 0.19 : 0.81, 0.5);
      await tap(to, 0.5, j % 2 ? 0.82 : 0.18);
      await equation("9 + 4");
      await tap(to, 0.5, 0.28);
      await tap(from, 0.73, 0.5);
      await equation("8 + 5");
    }
    console.log("20/20 deliberate touch contacts;", size);
    await touch("touchStart", await point(11));
    await touch("touchMove", await point(8));
    await touch("touchCancel");
    await equation("8 + 5");
    await page.touchscreen.tap(10, Math.round(size.height / 2));
    await equation("8 + 5");
    await tap("check");
    assert.equal(await page.locator('[data-hint="true"]').count(), 2);
    await tap("help");
    await touch("touchStart", await point(13));
    await touch("touchMove", await point(9));
    await touch("touchEnd");
    await equation("9 + 4");
    await tap("check");
    await equation("9 + 4");
    await tap("undo");
    await equation("8 + 5");
  }
  await tap(10);
  await page.setViewportSize(wide);
  await page.waitForTimeout(250);
  await tap(8);
  await equation("9 + 4");
  await tap("reset");
  await page.locator("#restart").waitFor();
  await tap("restart-yes");
  await page.locator("#land-kitchen").waitFor();
  await tap("land-kitchen");
  await page.locator("#kitchen-pick").waitFor();
  await tap("pick-orders");
  await page.locator("#ticket").waitFor();
  await enterKitchen();
  await equation("8 + 5");
  for (const [width, height] of [
    [800, 600],
    [600, 800],
    [1280, 800],
    [800, 1280],
    [1024, 600],
    [600, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(220);
    await geometry();
  }
  await ctx.setOffline(true);
  for (const [index, size] of [wide, tall, wide].entries()) {
    if (index === 2) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(size);
    await page.goto("about:blank");
    await load();
    await tap("speech");
    await page.waitForSelector(".talk");
    const audio = await page.evaluate(async () => {
      const response = await fetch("./voice/predict.mp3", {
        headers: { Range: "bytes=60-99" },
      });
      return [response.status, (await response.blob()).size];
    });
    assert.deepEqual(audio, [206, 40]);
    await solve();
    console.log(
      `offline ${index + 1}: reload, narration, range, full mission, lid OK`,
    );
    if (await page.locator("#choice").isVisible()) {
      await tap("again");
      await page.locator("#ticket").waitFor();
    } else {
      await tap("land-kitchen");
      await page.locator("#kitchen-pick").waitFor();
      await tap("pick-orders");
      await page.locator("#ticket").waitFor();
      await enterKitchen();
    }
  }
  await page.goto(origin);
  if (await page.locator("#title").isVisible()) {
    if (await page.locator("#title-continue").isVisible())
      await tap("title-continue");
    else await tap("title-new");
  }
  if (await page.locator("#atelier").isVisible()) await tap("atelier-done");
  await page.locator("#land-kitchen").waitFor();
  await tap("land-kitchen");
  await page.locator("#kitchen-pick").waitFor();
  await geometry();
  await tap("pick-steamers");
  await page.locator("#ticket").waitFor();
  await waitSpoken("voice/ticket16.mp3", 25000);
  await tap("begin");
  await page.locator("#predict").waitFor();
  await tap("predict [data-answer='unknown']");
  await page.locator(".loose-bao").first().waitFor();
  assert.equal(await page.locator("#steps").isVisible(), true);
  assert.match(await page.locator("#steps").innerText(), /Włóż 10 bao do koszyka/);
  const packingLayout = await page.evaluate(() => {
    const napkin = document.querySelector(".napkin").getBoundingClientRect();
    const speech = document.querySelector("#speech").getBoundingClientRect();
    const chef = document.querySelector("#chef").getBoundingClientRect();
    const boxes = [...document.querySelectorAll("button.loose-bao")]
      .filter((el) => getComputedStyle(el).visibility !== "hidden")
      .map((el) => el.getBoundingClientRect());
    return { napkin, speech, chef, boxes, width: innerWidth, height: innerHeight };
  });
  assert.equal(packingLayout.boxes.length, 16);
  assert(packingLayout.napkin.left >= 8 && packingLayout.napkin.right <= 1024 - 8);
  assert(packingLayout.napkin.top >= packingLayout.speech.bottom + 4);
  assert(
    packingLayout.boxes.every(
      (box) =>
        box.left >= packingLayout.napkin.left + 8 &&
        box.right <= packingLayout.napkin.right - 8 &&
        box.top >= packingLayout.napkin.top + 4 &&
        box.bottom <= packingLayout.napkin.bottom - 4 &&
        box.left >= 8 &&
        box.right <= 1024 - 8 &&
        box.bottom <= 768,
    ),
  );
  await geometry();
  for (let i = 0; i < 10; i++) {
    await tap(`button.loose-bao[data-bao="${i}"]`);
    await tap(`button.basket-slot[data-basket="${i}"]`);
  }
  assert.match(await page.locator("#check").innerText(), /Zamknij piętro/);
  await tap("check");
  await page.waitForFunction(
    () => document.querySelector("#equation")?.getAttribute("aria-label") === "10 + 6 = 16",
  );
  assert.equal(await page.locator("#tens-count").innerText(), "1");
  assert.equal(await page.locator("#ones-count").innerText(), "6");
  assert.equal(
    await page.locator("#place-counter p").first().locator("span").innerText(),
    "pełne piętro",
  );
  assert.equal(
    await page.locator("#guess-reveal").innerText(),
    "Razem jest 16 — świetnie sprawdzone!",
  );
  assert.equal(await page.locator("#unpack-cue").isVisible(), true);
  const packedLoose = await page.evaluate(() => {
    const napkin = document.querySelector(".napkin").getBoundingClientRect();
    const basketRight = Math.max(
      ...[...document.querySelectorAll("button.basket-slot")].map(
        (el) => el.getBoundingClientRect().right,
      ),
    );
    const chef = document.querySelector("#chef").getBoundingClientRect();
    const boxes = [10, 11, 12, 13, 14, 15].map((id) => {
      const box = document
        .querySelector(`button.loose-bao[data-bao="${id}"]`)
        .getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
      };
    });
    const tiers = [...document.querySelectorAll("button.tier-spot")]
      .filter((el) => getComputedStyle(el).visibility !== "hidden")
      .map((el) => el.getBoundingClientRect());
    return { napkin, basketRight, boxes, chef, tiers };
  });
  assert.equal(packedLoose.boxes.length, 6);
  assert(
    packedLoose.boxes.every(
      (box) =>
        box.left >= packedLoose.basketRight + 8 &&
        box.left >= packedLoose.napkin.left + 8 &&
        box.right <= packedLoose.napkin.right - 8 &&
        box.right <= 1024 - 16 &&
        box.top >= packedLoose.napkin.top + 4 &&
        box.bottom <= packedLoose.napkin.bottom - 4 &&
        box.top >= packedLoose.chef.bottom - 8 &&
        box.top >= 0 &&
        box.bottom <= 768,
    ),
  );
  assert(
    packedLoose.tiers.every(
      (box) =>
        box.left >= 8 &&
        box.right <= 1024 - 8 &&
        box.top >= packedLoose.chef.bottom - 12 &&
        box.bottom <= 768 - 8,
    ),
  );
  assert(packedLoose.napkin.left >= 8 && packedLoose.napkin.right <= 1024 - 8);
  const packedCue = await page.evaluate(() => {
    const cue = document.querySelector("#unpack-cue").getBoundingClientRect();
    const reveal = document.querySelector("#guess-reveal").getBoundingClientRect();
    return { cue, reveal };
  });
  assert(packedCue.cue.bottom <= packedCue.reveal.top + 1);
  await geometry();
  await page.setViewportSize(tall);
  await page.waitForTimeout(250);
  const packedPortrait = await page.evaluate(() => {
    const napkin = document.querySelector(".napkin").getBoundingClientRect();
    const speech = document.querySelector("#speech").getBoundingClientRect();
    const cue = document.querySelector("#unpack-cue").getBoundingClientRect();
    const reveal = document.querySelector("#guess-reveal").getBoundingClientRect();
    const boxes = [10, 11, 12, 13, 14, 15].map((id) =>
      document
        .querySelector(`button.loose-bao[data-bao="${id}"]`)
        .getBoundingClientRect(),
    );
    const tiers = [...document.querySelectorAll("button.tier-spot")]
      .filter((el) => getComputedStyle(el).visibility !== "hidden")
      .map((el) => el.getBoundingClientRect());
    return { napkin, speech, cue, reveal, boxes, tiers };
  });
  assert(packedPortrait.napkin.top >= packedPortrait.speech.bottom + 4);
  assert(packedPortrait.napkin.bottom <= packedPortrait.cue.top + 1);
  assert(packedPortrait.cue.bottom <= packedPortrait.reveal.top + 1);
  assert(
    packedPortrait.boxes.every(
      (box) =>
        box.left >= packedPortrait.napkin.left + 4 &&
        box.right <= packedPortrait.napkin.right - 4 &&
        box.top >= packedPortrait.napkin.top + 4 &&
        box.bottom <= packedPortrait.napkin.bottom - 4 &&
        box.left >= 8 &&
        box.right <= 768 - 8,
    ),
  );
  assert(
    packedPortrait.tiers.every(
      (box) =>
        box.left >= 8 &&
        box.right <= 768 - 8 &&
        box.top >= packedPortrait.speech.bottom - 4 &&
        box.bottom <= 1024 - 8,
    ),
  );
  await geometry();
  await page.setViewportSize(wide);
  await page.waitForTimeout(250);
  await tap("button.tier-spot[data-tier='0']");
  await waitSpoken("voice/same16.mp3", 20000);
  assert.equal(await page.locator("#ones-count").innerText(), "16");
  const unpacked = await page.evaluate(() => {
    const basket = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((slot) => {
      const el = document.querySelector(`button.basket-slot[data-basket="${slot}"]`);
      return el?.getAttribute("data-vacant");
    });
    const loose = [10, 11, 12, 13, 14, 15].map((id) => {
      const box = document
        .querySelector(`button.loose-bao[data-bao="${id}"]`)
        .getBoundingClientRect();
      return { left: box.left, right: box.right, top: box.top, bottom: box.bottom };
    });
    return { basket, loose };
  });
  assert.deepEqual(unpacked.basket, Array(10).fill("false"));
  assert(
    unpacked.loose.every(
      (box) =>
        box.left >= 16 &&
        box.right <= 1024 - 16 &&
        box.top >= 0 &&
        box.bottom <= 768,
    ),
  );
  await geometry();
  await page.setViewportSize(tall);
  await page.waitForTimeout(250);
  await geometry();
  console.log("B3 steamers: picker, pack 16, unpack conservation");
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await browser.close();
  await host.close();
}
