import assert from "node:assert/strict";
export const action = (name) => `[data-action="${name}"]`;
export const station = (name) => `.r-nav [data-station="${name}"]`;
export const coin = (n) => `[data-coin="${n}"]`;

export async function enter(page) {
  await page.locator("#title").waitFor();
  if (await page.locator("#title-continue").isVisible()) {
    await page.locator("#title-continue").tap();
  } else {
    await page.locator("#title-new").tap();
    await page.locator("#atelier-done").tap();
  }
  await page.locator("#land-kitchen").tap();
  await page.locator("#restaurant canvas").waitFor();
  await page.evaluate(() => document.fonts.ready);
}
async function checkGuide(page, selector) {
  const guide = page.locator("#restaurant .r-guided");
  assert.equal(await guide.count(), 1, selector);
  assert.ok(
    await guide.evaluate(
      (el, sel) =>
        el.matches(sel) &&
        !!el.querySelector(".r-hand-icon") &&
        el.getBoundingClientRect().width > 0,
      selector,
    ),
    selector,
  );
}
export async function welcome(page, checkpoint = async () => {}) {
  const guest = page.locator('[data-customer="panda"]');
  await checkGuide(page, '[data-customer="panda"]');
  await checkpoint("welcome");
  await guest.tap();
  await checkGuide(page, station("counter"));
  await checkpoint("invited");
  await page.locator(station("counter")).tap();
  await page.locator(coin(5)).waitFor();
  await checkGuide(page, ".r-coins");
}
export async function geometry(page) {
  const issues = await page.evaluate(() => {
    const buttons = [...document.querySelectorAll("#restaurant button")].filter(
      (b) => b.offsetWidth && b.offsetHeight,
    );
    const issues = [];
    for (const [i, b] of buttons.entries()) {
      const r = b.getBoundingClientRect();
      const label = b.getAttribute("aria-label") || b.textContent.trim();
      if (
        r.width < 55.9 ||
        r.height < 55.9 ||
        r.x < -1 ||
        r.y < -1 ||
        r.right > innerWidth + 1 ||
        r.bottom > innerHeight + 1
      )
        issues.push([label, r.toJSON()]);
      for (const other of buttons.slice(i + 1)) {
        const s = other.getBoundingClientRect();
        if (
          Math.max(
            s.left - r.right,
            r.left - s.right,
            s.top - r.bottom,
            r.top - s.bottom,
          ) < 7.9
        )
          issues.push([
            label,
            other.getAttribute("aria-label") || other.textContent.trim(),
            "gap",
          ]);
      }
    }
    return issues;
  });
  assert.deepEqual(issues, []);
}
export async function visit(page, id) {
  const shortcut = page.locator(`.r-content [data-station="${id}"]`);
  if (await shortcut.isVisible()) return shortcut.tap();
  if (!(await page.locator(station(id)).isVisible()))
    await page.locator(action("close")).tap();
  return page.locator(station(id)).tap();
}
export async function prepareSolo(page, checkpoint = async () => {}) {
  const tutorial = (await page.locator(".r-hand-icon").count()) > 0;
  const tap = async (target) => {
    if (tutorial && target.startsWith("[data-action"))
      await checkGuide(page, target);
    await page.locator(target).first().tap();
  };
  const walk = async (id) => {
    if (tutorial) await checkGuide(page, `[data-station="${id}"]`);
    await visit(page, id);
  };
  await tap(coin(5));
  await tap(coin(2));
  await tap(action("check-price"));
  await walk("mango");
  await tap(action("collect"));
  await tap(action("collect"));
  await walk("blueberry");
  await tap(action("collect"));
  await checkpoint("tray");
  await walk("steamer");
  await checkpoint("loading");
  for (let i = 0; i < 3; i++) await tap(action("load"));
  await tap(action("cook"));
  await checkpoint("cooked");
  await walk("packing");
  for (let i = 0; i < 3; i++) await tap(action("pack"));
  await checkpoint("packing");
  await walk("counter");
  await checkpoint("delivery");
  await tap(action("check-order"));
  await page.locator(action("duo")).waitFor();
  await checkpoint("served");
}

export async function serveTogether(page, checkpoint = async () => {}) {
  const tap = async (target, n = 1) => {
    for (let i = 0; i < n; i++) await page.locator(target).first().tap();
  };
  const ticket = (customer) => `[data-order-id="restaurant-duo-${customer}"]`;
  await tap(action("duo"));
  for (const guest of ["panda", "kitten"]) {
    await tap(ticket(guest));
    await tap(coin(10));
    await tap(coin(2));
    await tap(action("check-price"));
  }
  await visit(page, "mango");
  await tap(action("collect"), 5);
  await visit(page, "blueberry");
  await tap(action("collect"));
  await visit(page, "steamer");
  await tap(action("load"), 6);
  await visit(page, "blueberry");
  await tap(action("collect"), 2);
  await visit(page, "matcha");
  await tap(action("collect"));
  await visit(page, "steamer");
  await tap(action("load"), 3);
  await tap(action("cook"));
  await checkpoint("batch");
  await visit(page, "packing");
  await tap(ticket("panda"));
  const pack = (flavor, n) => tap(`${action("pack")}:has(.${flavor})`, n);
  await pack("mango", 3);
  await pack("blueberry", 2);
  await tap(ticket("kitten"));
  await pack("mango", 2);
  await pack("blueberry", 1);
  await pack("matcha", 1);
  await checkpoint("boxes");
  await visit(page, "counter");
  await tap(action("check-order"));
  await tap(ticket("panda"));
  await tap(action("check-order"));
  await page.locator(action("duo")).waitFor();
}
