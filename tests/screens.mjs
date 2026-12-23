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
await p.goto(process.env.URL ?? "http://127.0.0.1:4173");
import {
  welcome,
  enter,
  prepareSolo,
  serveTogether,
} from "./restaurant-steps.mjs";
p.setDefaultTimeout(4500);
await enter(p);
async function shot(name) {
  await p.waitForTimeout(600);
  await p.screenshot({ path: `test-results/${name}.png` });
}
await welcome(p, shot);
await shot("register");
await p.setViewportSize({ width: 768, height: 1024 });
await shot("portrait");
await p.setViewportSize({ width: 1024, height: 768 });
await prepareSolo(p, shot);
await serveTogether(p, shot);
await b.close();
