// Run against a preview build or the live Pages URL passed as the first argument.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const url = process.argv[2] ?? "http://127.0.0.1:5182/";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    hasTouch: true, isMobile: true, viewport: { width: 1024, height: 768 },
  });
  await page.goto(url + "#dreambound");
  await page.locator('[data-dream="duels"]').tap();
  await page.locator("[data-map-start]").first().tap();
  await page.locator('[data-dream="fight"]').tap();
  const table = page.locator(".db-board");
  const art = await table.evaluate(el => getComputedStyle(el).backgroundImage.match(/url\("(.*?)"\)/)?.[1]);
  assert(art?.includes("board-mimi"), "The first opponent should use the candy hills");
  assert((await page.request.get(art)).ok(), "The island painting should load");
  const menuButton = page.getByTestId("exit");
  await menuButton.tap();
  const toggle = page.getByTestId("fullscreen");
  await toggle.tap();
  await page.waitForFunction(() => document.fullscreenElement?.id === "dreambound" && document.querySelector(".db-fullscreen")?.getAttribute("aria-pressed") === "true");
  assert.equal(await toggle.getAttribute("aria-pressed"), "true");
  await page.locator(".db-veil.open [data-close-modal]").tap();
  await page.getByTestId("card-0").tap();
  assert.equal(await page.evaluate(() => document.fullscreenElement?.id), "dreambound", "Selection should preserve fullscreen");
  await page.evaluate(() => document.exitFullscreen());
  await page.waitForFunction(() => !document.fullscreenElement);
  await page.setViewportSize({ width: 768, height: 1024 });
  for (const id of ["energy", "end-turn", "card-0", "exit"]) {
    const rect = await page.getByTestId(id).boundingBox();
    assert(rect && rect.x >= 0 && rect.x + rect.width <= 769 && rect.y >= 0 && rect.y + rect.height <= 1025, id);
  }
  assert.equal(await page.getByTestId("card-0").getAttribute("aria-pressed"), "true");
  await menuButton.tap();
  assert.equal(await page.getByTestId("fullscreen").getAttribute("aria-pressed"), "false");
  await page.getByTestId("fullscreen").tap();
  await page.waitForFunction(() => document.fullscreenElement?.id === "dreambound" && document.querySelector(".db-fullscreen")?.getAttribute("aria-pressed") === "true");
  await page.locator("[data-menu-exit]").tap();
  await page.locator('[data-dream="resume"]').waitFor();
  assert.equal(await page.evaluate(() => document.fullscreenElement?.id), "dreambound", "Menu should preserve fullscreen");
  await page.locator('[data-dream="resume"]').tap();
  await menuButton.tap();
  assert.equal(await page.getByTestId("fullscreen").getAttribute("aria-pressed"), "true");
  await page.getByTestId("fullscreen").tap();
  await page.waitForFunction(() => !document.fullscreenElement);
  console.log("The island painting, fullscreen controls, rotation and card selection passed.");
} finally {
  await browser.close();
}
