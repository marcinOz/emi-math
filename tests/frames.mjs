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
  await p.waitForSelector(".spot");
  const coords = await p.evaluate(() =>
    [10, 8, 11, 9, "undo", "undo"].map((id) => {
      const { x, y, width, height } = document
        .querySelector(
          typeof id === "number" ? `[data-slot="${id}"]` : "#" + id,
        )
        .getBoundingClientRect();
      return [x + width / 2, y + height / 2];
    }),
  );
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
    await p.touchscreen.tap(...coords[i++ % coords.length]);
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
