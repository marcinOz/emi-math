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
  makeMysteryProposal,
  finishSavingsChange,
  openBook,
  touchScrollBook,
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
  await page.locator('.r-content [data-action="menu"]').tap();
  await page.locator(".r-storybook").waitFor();
  assert.equal(await page.locator(".r-chapter-card").count(), 4);
  const bookGeometry = await page.locator(".r-workbench").evaluate((panel) => ({
    scrollable: panel.scrollHeight > panel.clientHeight,
    sizes: [...panel.querySelectorAll(".r-storybook button")].map((button) => {
      const rect = button.getBoundingClientRect();
      return [rect.width, rect.height];
    }),
  }));
  assert.ok(bookGeometry.scrollable);
  assert.ok(bookGeometry.sizes.every(([width, height]) => width >= 56 && height >= 56));
  console.log("Book touch scroll, portrait", JSON.stringify(await touchScrollBook(page, cdp)));
  await page.setViewportSize(wide);
  await page.waitForTimeout(300);
  console.log("Book touch scroll, landscape", JSON.stringify(await touchScrollBook(page, cdp)));
  await page.setViewportSize(tall);
  await page.waitForTimeout(300);
  await page.locator(".r-workbench").evaluate((el) => el.scrollTo(0, 0));
  await page.locator('[data-action="shop"]').tap();
  await page.locator(".r-shop-screen").waitFor();
  assert.equal(await page.locator(".r-shop-card").count(), 6);
  const shopSizes = await page.locator(".r-shop-card button").evaluateAll((buttons) => buttons.map((button) => { const rect = button.getBoundingClientRect(); return [rect.width, rect.height]; }));
  assert.ok(shopSizes.every(([width, height]) => width >= 56 && height >= 56));
  await page.locator('[data-preview="rainbow-awning"]').tap();
  await page.locator('.r-preview-panel [data-action="preview-close"]').waitFor();
  await page.locator('.r-preview-panel [data-action="preview-close"]').tap();
  await page.locator('[data-action="shop"]').tap();
  await page.locator('[data-action="close"]').tap();
  await serveTogether(page, () => geometry(page));
  assert.equal(await balance(), 31);
  await makeMysteryProposal(page, () => geometry(page));
  await finishSavingsChange(page, () => geometry(page));
  assert.equal(await balance(), 38);
  await openBook(page);
  await page.locator('[data-action="shop"]').tap();
  const plantPreview = page.locator('[data-preview="plant"]');
  await plantPreview.tap();
  assert.equal(await balance(), 38);
  await page.locator('.r-preview-panel [data-action="preview-close"]').tap();
  assert.equal(await plantPreview.evaluate((el) => document.activeElement === el), true);
  assert.equal(await balance(), 38);
  await plantPreview.tap();
  await page.locator('.r-preview-panel [data-decoration="plant"]').tap();
  assert.equal(await balance(), 28);
  const savedShop = () => page.evaluate(() => {
    const book = JSON.parse(localStorage.getItem("kuchnia-bao:slots"));
    return book.slots[book.activeSlot].restaurant;
  });
  assert.ok((await savedShop()).purchases.includes("plant"));
  assert.ok((await savedShop()).equipped.includes("plant"));
  await plantPreview.tap();
  await page.locator('.r-preview-panel [data-decoration="plant"]').tap();
  assert.ok(!(await savedShop()).equipped.includes("plant"));
  await plantPreview.tap();
  await page.locator('.r-preview-panel [data-decoration="plant"]').tap();
  assert.ok((await savedShop()).equipped.includes("plant"));
  assert.equal(await balance(), 28);
  await page.locator('[data-action="close"]').tap();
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
    await page.locator('.r-head [data-action="menu"]').tap();
    await page.locator('[data-level="2"]').tap();
    await page.locator('[data-round="opening:1"]').tap();
    await page.waitForFunction(() =>
      window.__spoken.some((src) => src.endsWith("bao-customerPanda.mp3")) && window.__spoken.some((src) => src.endsWith("bao-ticketMango2.mp3")),
    );
    const audio = await page.evaluate(async () => {
      const response = await fetch("./voice/bao-customerPanda.mp3", {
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
    assert.equal(await balance(), 28 + 7 * (index + 1));
    console.log("Offline restaurant", index + 1, "OK");
  }
  assert.deepEqual(errors, []);
  console.log("PASS");
} finally {
  await browser.close();
  await host.close();
}
