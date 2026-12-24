import { chromium } from "playwright";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const browser = await chromium.launch({ headless: true, channel: "chrome" });
try {
  for (const viewport of [
    { width: 1024, height: 768 },
    { width: 820, height: 1180 },
  ]) {
    const page = await browser.newPage({ viewport, hasTouch: true });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(path.resolve("public/dreambound/index.html")).href,
    );
    await page.locator(".card").first().waitFor();
    assert.equal(await page.locator(".socket").count(), 18);
    assert.equal(await page.locator(".socket.filled").count(), 8);
    assert.equal(await page.locator("#energy").innerText(), "5");
    assert.equal(await page.locator("#turn").innerText(), "04");
    const dragon = page.locator(
      '[data-side="bottom"][data-group="1"][data-slot="0"]',
    );
    assert.match(await dragon.getAttribute("aria-label"), /Smok, siła 3/);
    await page.locator('[data-card="2"]').tap();
    assert.equal(await page.locator(".socket.legal").count(), 4);
    assert.equal(await page.locator('[data-side="top"].legal').count(), 0);
    await dragon.tap();
    assert.match(await dragon.getAttribute("aria-label"), /siła 5/);
    assert.match(
      await dragon.locator(".socket-art").getAttribute("style"),
      /100%/,
    );
    assert.equal(await page.locator("#energy").innerText(), "4");
    await page.locator("#undo").tap();
    assert.match(await dragon.getAttribute("aria-label"), /siła 3/);
    assert.equal(await page.locator("#energy").innerText(), "5");
    const panda = page.locator(
      '[data-side="top"][data-group="1"][data-slot="0"]',
    );
    assert.match(await panda.getAttribute("aria-label"), /tarcza aktywna/);
    await page.locator('[data-card="3"]').tap();
    await panda.tap();
    assert.match(await panda.getAttribute("aria-label"), /siła 4/);
    assert.doesNotMatch(
      await panda.getAttribute("aria-label"),
      /tarcza aktywna/,
    );
    await page.locator("#undo").tap();
    assert.match(await panda.getAttribute("aria-label"), /tarcza aktywna/);
    await page.locator('[data-card="3"]').tap();
    assert.equal(await page.locator('[data-side="bottom"].legal').count(), 0);
    await page
      .locator('[data-side="top"][data-group="0"][data-slot="0"]')
      .tap();
    assert.equal(
      await page
        .locator('[data-side="top"][data-group="0"][data-slot="0"].empty')
        .count(),
      1,
    );
    await page.locator("#reset").tap();
    const card = page.locator('[data-card="0"]');
    const target = page.locator(
      '[data-side="bottom"][data-group="0"][data-slot="1"]',
    );
    const a = await card.boundingBox(),
      b = await target.boundingBox();
    assert.ok(a && b);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: a.x + a.width / 2, y: a.y + a.height / 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }],
    });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    assert.match(await target.getAttribute("aria-label"), /Królik, siła 3/);
    assert.equal(await page.locator("#energy").innerText(), "3");
    await page.screenshot({
      path: `/tmp/dreambound-${viewport.width}.png`,
      fullPage: true,
    });
    await page.locator("#endturn").tap();
    assert.match(
      await page.locator("#modaltitle").innerText(),
      /Koniec pokazu/,
    );
    await page.locator("#restart-demo").tap();
    assert.equal(await page.locator("#energy").innerText(), "5");
    assert.equal(await page.locator(".socket.filled").count(), 8);
    assert.deepEqual(errors, []);
    await page.close();
  }
  console.log("Dreambound: gesty, zasady pokazu i oba układy OK");
} finally {
  await browser.close();
}
