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
import {
  action,
  coin,
  welcome,
  enter,
  geometry,
  prepareSolo,
  serveTogether,
} from "./restaurant-steps.mjs";
const balance = () =>
  page.evaluate(() => {
    const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    return book.slots[book.activeSlot].restaurant.balance;
  });
try {
  await page.goto(origin);
  await enter(page);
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
  assert(files.includes(`${scope}voice/bao-solo.mp3`));
  assert(files.includes(`${scope}voice/bao-welcome.mp3`));
  await geometry(page);
  await welcome(page, () => geometry(page));
  await geometry(page);
  const target = await page.locator(coin(5)).boundingBox();
  const finger = { x: target.x + 25, y: target.y + 25 };
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [finger],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchCancel",
    touchPoints: [],
  });
  await page.locator(action("mute")).tap();
  const count = await page.evaluate(() => window.__spoken.length);
  await page.locator(action("check-price")).tap();
  assert.equal(await page.evaluate(() => window.__spoken.length), count);
  assert.equal(await balance(), 0);
  await page.locator(coin(10)).tap();
  await page.locator(action("check-price")).tap();
  assert.equal(
    await page.locator("#restaurant").getAttribute("data-feedback"),
    "price-high",
  );
  await page.locator("[data-remove-coin]").tap();
  assert.equal(await page.locator(".r-total").innerText(), "0");
  assert.equal(await balance(), 0);
  await page.locator(action("mute")).tap();
  await page.setViewportSize(tall);
  await page.waitForTimeout(300);
  await geometry(page);
  await prepareSolo(page, () => geometry(page));
  assert.equal(await balance(), 7);
  await serveTogether(page, () => geometry(page));
  assert.equal(await balance(), 31);
  await page.locator(action("exit")).tap();
  await page.locator("#gift").waitFor();
  await page.locator("#gift-later").tap();
  await page.locator("#festival").waitFor();
  await ctx.setOffline(true);
  for (const [index, size] of [wide, tall, wide].entries()) {
    if (index === 2) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(size);
    await page.goto("about:blank");
    await page.goto(origin);
    await enter(page);
    await page.waitForFunction(() =>
      window.__spoken.some((src) => src.endsWith("bao-solo.mp3")),
    );
    const audio = await page.evaluate(async () => {
      const response = await fetch("./voice/bao-solo.mp3", {
        headers: { Range: "bytes=60-99" },
      });
      return [response.status, (await response.blob()).size];
    });
    assert.deepEqual(audio, [206, 40]);
    assert.equal(await page.locator(".r-guided").count(), 0);
    await page.locator(action("hint")).tap();
    assert.equal(await page.locator(".r-coins.r-guided").count(), 1);
    await page.locator(coin(1)).tap();
    await page.locator("[data-remove-coin]").tap();
    await prepareSolo(page, () => geometry(page));
    assert.equal(await balance(), 31 + 7 * (index + 1));
    console.log("Offline restaurant", index + 1, "OK");
  }
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await browser.close();
  await host.close();
}
