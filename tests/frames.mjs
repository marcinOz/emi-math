import { welcome, enter, visit, coin, action } from "./restaurant-steps.mjs";
// Local benchmark for an adult tester. No instrumentation ships with the game.
import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--no-sandbox"],
});
try {
  const p = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1024, height: 768 },
  });
  await p.goto(process.env.URL ?? "http://127.0.0.1:4173");
  await enter(p);
  await welcome(p);
  for (const selector of [coin(5), coin(2), action("check-price")])
    await p.locator(selector).tap();
  const route = [
    "mango",
    "blueberry",
    "matcha",
    "steamer",
    "packing",
    "counter",
  ];
  await p.evaluate(() => {
    window.framesMs = [];
    let last;
    requestAnimationFrame(function track(t) {
      if (last) framesMs.push(t - last);
      last = t;
      requestAnimationFrame(track);
    });
  });
  let i = 0;
  const start = Date.now();
  while (Date.now() - start < 60000) {
    await visit(p, route[i++ % route.length]);
    await p.waitForTimeout(720);
  }
  console.log(
    await p.evaluate(() => {
      const elapsed = framesMs.reduce((n, v) => n + v, 0);
      return {
        elapsed,
        fps: (1000 * framesMs.length) / elapsed,
        p95: framesMs.sort((a, b) => a - b)[Math.floor(framesMs.length * 0.95)],
        within34ms: framesMs.filter((ms) => ms <= 34).length / framesMs.length,
      };
    }),
  );
} finally {
  await browser.close();
}
