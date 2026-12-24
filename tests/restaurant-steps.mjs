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
  assert.equal(await page.locator(".r-content [data-station]").count(), 0, "Station changes must happen on the map");
  // The cooking view closes itself after a moment, so the close button can
  // vanish between the check and the tap; retry until the map is back.
  const target = page.locator(station(id));
  for (let i = 0; i < 20 && !(await target.isVisible()); i++) {
    const close = page.locator(action("close"));
    if (await close.isVisible()) await close.tap({ timeout: 4000 }).catch(() => {});
    else await page.waitForTimeout(100);
  }
  return target.tap();
}
export async function prepareSolo(page, checkpoint = async () => {}) {
  const tutorial = (await page.locator(".r-hand-icon").count()) > 0;
  const tap = async (target) => {
    if (tutorial && target.startsWith("[data-action"))
      await checkGuide(page, target);
    await page.locator(target).first().tap();
  };
  const walk = async (id) => {
    if (tutorial && !(await page.locator(station(id)).isVisible())) {
      await checkGuide(page, action("close"));
      await page.locator(action("close")).tap();
    }
    if (tutorial) await checkGuide(page, station(id));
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
  await page.locator(".r-workbench").waitFor({ state: "hidden" });
  await checkpoint("cooked");
  await walk("packing");
  for (let i = 0; i < 3; i++) await tap(action("pack"));
  await checkpoint("packing");
  await walk("counter");
  await checkpoint("delivery");
  await tap(action("check-order"));
  await page.locator('[data-check-change], .r-content [data-action="menu"]').first().waitFor();
  await checkpoint("served");
}

export async function serveTogether(page, checkpoint = async () => {}) {
  const tap = async (target, n = 1) => {
    for (let i = 0; i < n; i++) await page.locator(target).first().tap();
  };
  const ticket = (customer) => page.locator(".r-order").filter({ hasText: customer === "panda" ? "Panda" : "Kotek" }).first();
  await openBook(page);
  await page.locator('[data-action="free"]').tap();
  await page.locator('[data-round="friends:1"]').waitFor();
  await tap('[data-level="3"]');
  await tap('[data-round="friends:1"]');
  for (const guest of ["panda", "kitten"]) {
    await ticket(guest).tap();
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
  await ticket("panda").tap();
  const pack = (flavor, n) => tap(`${action("pack")}:has(.${flavor})`, n);
  await pack("mango", 3);
  await pack("blueberry", 2);
  await ticket("kitten").tap();
  await pack("mango", 2);
  await pack("blueberry", 1);
  await pack("matcha", 1);
  await checkpoint("boxes");
  await visit(page, "counter");
  await tap(action("check-order"));
  await ticket("panda").tap();
  await tap(action("check-order"));
  await page.locator('.r-content [data-action="menu"]').waitFor();
}

export async function openBook(page) {
  const completedMenu = page.locator('.r-content [data-action="menu"]');
  if (await completedMenu.isVisible()) await completedMenu.tap();
  else await page.locator('.r-head [data-action="menu"]').tap();
  await page.locator(".r-storybook").waitFor();
}

export async function openSavings(page, difficulty = 2) {
  await openBook(page);
  await page.locator(`[data-level="${difficulty}"]`).tap();
  await page.locator('[data-round="savings:1"]').tap();
}

export async function openMystery(page, difficulty = 1) {
  await openBook(page);
  await page.locator(`[data-level="${difficulty}"]`).tap();
  await page.locator('[data-round="mystery:1"]').tap();
  await visit(page, "counter");
  await page.locator("[data-confirm-proposal]").waitFor();
}

export async function makeMysteryProposal(page, checkpoint = async () => {}) {
  await openMystery(page, 1);
  await page.waitForTimeout(2300);
  const counts = page.locator(".r-proposal-row output");
  assert.deepEqual(await counts.allTextContents(), ["0", "0", "0"]);
  await checkpoint("mystery-empty");
  await page.locator('[data-proposal-flavor="mango"][data-proposal-delta="1"]').tap();
  await page.locator("[data-confirm-proposal]").tap();
  await page.locator('[data-edit-proposal]').waitFor();
  await checkpoint("mystery-proposed");
}

export async function finishSavingsChange(page, checkpoint = async () => {}) {
  await openSavings(page, 2);
  await prepareSolo(page, checkpoint);
  await page.locator("[data-check-change]").waitFor();
  await page.waitForTimeout(2300);
  await checkpoint("change-open");
  await page.locator('[data-change-coin="1"]').tap();
  await page.locator('[data-change-coin="2"]').tap();
  await page.locator("[data-check-change]").tap();
  await page.locator('.r-content [data-action="menu"]').waitFor();
  await checkpoint("change-paid");
}

// Drags a finger inside the open chapter book with real touch events and checks
// that the panel scrolls, that a drag starting on a round does not start it,
// and that the lowest chapter and the footer buttons can be reached and tapped.
export async function touchScrollBook(page, cdp) {
  const panel = page.locator(".r-workbench");
  const read = () =>
    panel.evaluate((el) => ({
      top: el.scrollTop,
      max: el.scrollHeight - el.clientHeight,
    }));
  async function drag(from, dy) {
    const steps = 12;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
    for (let i = 1; i <= steps; i++) {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: from.x, y: from.y + (dy * i) / steps }],
      });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(350);
  }
  await panel.evaluate((el) => el.scrollTo(0, 0));
  await page.waitForTimeout(100);
  const box = await panel.boundingBox();
  const start = await read();
  assert.equal(start.top, 0);
  assert.ok(start.max > 40, "The chapter book should be taller than its panel");
  // Start the drag on a round button in the lower half of the panel.
  const chip = await page.locator(".r-storybook [data-round]").evaluateAll(
    (buttons, rect) =>
      buttons
        .map((button) => button.getBoundingClientRect())
        .filter((r) => r.top > rect.y + rect.height / 2 && r.bottom < rect.y + rect.height - 8)
        .map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }))[0],
    box,
  );
  const from = chip ?? { x: box.x + box.width / 2, y: box.y + box.height * 0.8 };
  await drag(from, -box.height * 0.55);
  const down = await read();
  assert.ok(down.top > Math.min(40, start.max - 1), `Finger drag should scroll the book (scrollTop ${down.top})`);
  assert.ok(await page.locator(".r-storybook").isVisible(), "A scroll drag must not start a round");
  await drag({ x: box.x + box.width / 2, y: box.y + box.height * 0.3 }, box.height * 0.55);
  const up = await read();
  assert.ok(up.top < down.top, "Dragging down should scroll the book back up");
  for (let i = 0; i < 8 && (await read()).top < (await read()).max - 1; i++)
    await drag({ x: box.x + box.width / 2, y: box.y + box.height * 0.8 }, -box.height * 0.6);
  const bottom = await read();
  assert.ok(bottom.top >= bottom.max - 1, "Finger drags should reach the end of the book");
  const reach = await page.evaluate(() => {
    const frame = document.querySelector(".r-workbench").getBoundingClientRect();
    return [...document.querySelectorAll('.r-book-footer button, [data-chapter="mystery"] [data-round]')].every((button) => {
      const r = button.getBoundingClientRect();
      return r.top >= frame.top && r.bottom <= frame.bottom && r.left >= frame.left && r.right <= frame.right;
    });
  });
  assert.ok(reach, "The last chapter and footer buttons should be fully visible after scrolling");
  const free = page.locator('.r-book-footer [data-action="free"]');
  const before = await free.getAttribute("aria-pressed");
  await free.tap();
  assert.notEqual(await page.locator('.r-book-footer [data-action="free"]').getAttribute("aria-pressed"), before);
  await page.locator('.r-book-footer [data-action="free"]').tap();
  assert.equal(await page.locator('.r-book-footer [data-action="free"]').getAttribute("aria-pressed"), before);
  return { start: start.top, down: down.top, up: up.top, bottom: bottom.top, max: bottom.max };
}
