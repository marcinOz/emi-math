import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
mkdirSync("test-results", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 1280, height: 800 },
  hasTouch: true,
});
p.on("console", (m) => console.log(m.text()));
p.on("pageerror", console.error);
await p.goto(process.env.URL ?? "http://127.0.0.1:5173");
if (await p.locator("#title").isVisible()) {
  if (await p.locator("#title-continue").isVisible())
    await p.locator("#title-continue").tap();
  else await p.locator("#title-new").tap();
}
if (await p.locator("#atelier").isVisible()) await p.locator("#atelier-done").tap();
await p.locator("#land-kitchen").waitFor({ timeout: 6000 });
await p.locator("#land-kitchen").tap();
await p.locator("#ticket").waitFor({ timeout: 6000 });
await p.evaluate(() => document.fonts.ready);
async function shot(name) {
  await p.waitForTimeout(600);
  await p.screenshot({ path: `test-results/${name}.png` });
}
await shot("ticket");
await p.locator("#begin").tap();
await p.locator("#predict").waitFor();
await p.locator("#predict [data-answer='unknown']").tap();
await p.locator(".spot").first().waitFor();
await shot("start");
await p.setViewportSize({ width: 768, height: 1024 });
await shot("portrait");
await p.locator('[data-slot="10"]').tap();
await shot("picked");
await p.locator('[data-slot="8"]').tap();
await shot("nine");
await p.locator('[data-slot="13"]').tap();
await p.locator('[data-slot="9"]').tap();
await shot("ten");
await p.locator("#check").tap();
await shot("solved");
for (const i of [8, 9, 10, 11, 13]) await p.locator(`[data-slot="${i}"]`).tap();
await shot("celebrate");
await p.setViewportSize({ width: 1024, height: 768 });
await shot("solved-wide");
await p.locator("#check").tap();
await p.locator("#choice").waitFor();
await shot("choice");
await b.close();
