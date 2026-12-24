const $ = (selector) => document.querySelector(selector);
const artNames = [
  "Pszczoła",
  "Kurczak",
  "Królik",
  "Żaba",
  "Smok",
  "Panda",
  "Lis",
  "Niedźwiedź",
  "Smok księżycowy",
  "Smok niebiański",
  "Emi",
  "Mimi",
];
const creature = (name, i, power) => ({
  name,
  i,
  power,
  art: "creature",
  shield: name === "Panda",
});
const makeCards = () => [
  { ...creature("Królik", 2, 3), cost: 2, kind: "stworzenie" },
  { ...creature("Niedźwiedź", 7, 6), cost: 4, kind: "stworzenie" },
  { name: "Jabłko", i: 0, cost: 1, power: 2, kind: "zaklęcie", art: "spell" },
  {
    name: "Śnieżynka",
    i: 1,
    cost: 2,
    power: -2,
    kind: "zaklęcie",
    art: "spell",
  },
  { ...creature("Smok", 4, 2), cost: 2, kind: "stworzenie" },
];
const groups = (slots) =>
  ["Księżyc", "Gwiazda", "Słońce"].map((name, i) => ({
    name,
    icon: ["☾", "✦", "☼"][i],
    slots: slots[i],
  }));
function initialState() {
  return {
    energy: 5,
    hand: makeCards(),
    top: groups([
      [creature("Pszczoła", 0, 1), creature("Królik", 2, 3), null],
      [creature("Panda", 5, 4), null, null],
      [creature("Żaba", 3, 2), null, null],
    ]),
    bottom: groups([
      [creature("Kurczak", 1, 2), null, null],
      [creature("Smok", 4, 3), creature("Pszczoła", 0, 1), null],
      [creature("Lis", 6, 2), null, null],
    ]),
    finished: false,
  };
}
let state = initialState(),
  selected = null,
  history = [],
  pointer = null;
const spritePos = (i) =>
  `${((i % 4) * 100) / 3}% ${(Math.floor(i / 4) * 100) / 2}%`;
const dragonArt = (c) =>
  c.name === "Smok" ? (c.power >= 10 ? 9 : c.power >= 5 ? 8 : 4) : c.i;
const picture = (c) =>
  c.art === "spell"
    ? `background-image:url('spells.webp');background-size:200% 200%;background-position:${(c.i % 2) * 100}% ${Math.floor(c.i / 2) * 100}%`
    : `background-image:url('portraits.webp');background-size:400% 300%;background-position:${spritePos(dragonArt(c))}`;
function legal(side, group, slot) {
  if (selected === null || state.finished) return false;
  const card = state.hand[selected],
    target = state[side][group].slots[slot];
  if (card.cost > state.energy) return false;
  if (card.art === "creature") return side === "bottom" && !target;
  return card.name === "Jabłko"
    ? side === "bottom" && !!target
    : side === "top" && !!target;
}
function renderTrack(el, side) {
  el.innerHTML = state[side]
    .map(
      (g, gi) =>
        `<div class="source"><div class="source-head"><span class="icon">${g.icon}</span><span class="label">${g.name}</span><b class="power">${g.slots.reduce((sum, c) => sum + (c?.power || 0), 0)}</b></div><div class="sockets">${g.slots.map((c, si) => `<button type="button" class="socket ${c ? "filled" : "empty"} ${legal(side, gi, si) ? "legal" : ""}" data-side="${side}" data-group="${gi}" data-slot="${si}" aria-label="${side === "top" ? "Mimi" : "Emi"}, ${g.name}, ${c ? `${c.name}, siła ${c.power}${c.shield ? ", tarcza aktywna" : ""}` : "wolne miejsce"}">${c ? `<span class="socket-art" style="${picture(c)}"></span><span class="socket-power">${c.power}</span>${c.shield ? `<span class="socket-shield" aria-hidden="true">🛡</span>` : ""}` : ""}</button>`).join("")}</div></div>`,
    )
    .join("");
}
function render() {
  renderTrack($("#toptrack"), "top");
  renderTrack($("#bottomtrack"), "bottom");
  $("#hand").innerHTML = state.hand
    .map(
      (c, i) =>
        `<button type="button" class="card ${selected === i ? "selected" : ""}" data-card="${i}" aria-pressed="${selected === i}" aria-label="${c.name}, koszt ${c.cost}, ${c.art === "spell" ? "zmiana siły" : "siła"} ${c.power}" style="--rot:${(i - 2) * 5}deg;--y:${Math.abs(i - 2) * 5}px"><span class="cardinner"><span class="cardportrait" style="${picture(c)}"></span><span class="cost">${c.cost}</span><span class="powerbadge">${c.power > 0 ? "+" : ""}${c.power}</span><span class="ribbon">${c.name}</span></span><span class="tag ${c.art}">${c.kind}</span></button>`,
    )
    .join("");
  $("#energy").textContent = state.energy;
  $("#turn").textContent = "04";
  for (const side of ["top", "bottom"]) {
    const total = state[side]
      .flatMap((g) => g.slots)
      .reduce((s, c) => s + (c?.power || 0), 0);
    $(`#${side}score`).textContent = String(total).padStart(2, "0");
    $(`#${side === "top" ? "mimitotal" : "emitotal"}`).textContent = String(
      total,
    ).padStart(2, "0");
  }
  $("#endturn").disabled = state.finished;
  $("#undo").disabled = !history.length || state.finished;
}
function select(index) {
  if (state.finished) return;
  selected = index;
  const c = state.hand[index];
  $("#status").textContent =
    c.cost > state.energy
      ? `${c.name}: za mało energii`
      : `${c.name}: ${c.art === "creature" ? "wybierz wolne miejsce Emi" : c.name === "Jabłko" ? "wybierz stworzenie Emi" : "wybierz stworzenie Mimi"}`;
  render();
}
function place(side, group, slot) {
  if (!legal(side, group, slot)) {
    toast("Wybierz podświetlone miejsce");
    return;
  }
  history.push(structuredClone(state));
  const c = state.hand[selected],
    target = state[side][group].slots;
  state.energy -= c.cost;
  if (c.art === "creature") target[slot] = { ...c };
  else if (c.name === "Jabłko") target[slot].power += 2;
  else if (target[slot].shield) {
    target[slot].shield = false;
  } else {
    target[slot].power -= 2;
    if (target[slot].power <= 0) target[slot] = null;
  }
  state.hand.splice(selected, 1);
  selected = null;
  $("#status").textContent = `Zagrano: ${c.name}`;
  render();
}
function open(title, html) {
  $("#modaltitle").textContent = title;
  $("#modalbody").innerHTML = html;
  $("#veil").classList.add("open");
}
function toast(s) {
  const t = $("#toast");
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1900);
}
$("#hand").addEventListener("pointerdown", (e) => {
  const card = e.target.closest("[data-card]");
  if (!card || state.finished) return;
  pointer = {
    id: e.pointerId,
    index: Number(card.dataset.card),
    x: e.clientX,
    y: e.clientY,
    moved: false,
  };
});
document.addEventListener("pointermove", (e) => {
  if (!pointer || e.pointerId !== pointer.id) return;
  if (Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) > 8) {
    pointer.moved = true;
    if (selected !== pointer.index) select(pointer.index);
  }
});
document.addEventListener("pointerup", (e) => {
  if (!pointer || e.pointerId !== pointer.id) return;
  const p = pointer;
  pointer = null;
  if (!p.moved) {
    select(p.index);
    return;
  }
  const target = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest("[data-side]");
  if (target)
    place(target.dataset.side, +target.dataset.group, +target.dataset.slot);
});
document.addEventListener("pointercancel", () => {
  pointer = null;
});
for (const side of ["top", "bottom"])
  $(`#${side}track`).addEventListener("click", (e) => {
    const target = e.target.closest("[data-side]");
    if (target)
      place(target.dataset.side, +target.dataset.group, +target.dataset.slot);
  });
$("#undo").onclick = () => {
  if (!history.length || state.finished) return;
  state = history.pop();
  selected = null;
  $("#status").textContent = "Cofnięto ostatni ruch";
  render();
};
function reset() {
  state = initialState();
  history = [];
  selected = null;
  $("#veil").classList.remove("open");
  $("#status").textContent = "Wybierz kartę";
  render();
}
$("#reset").onclick = reset;
$("#endturn").onclick = () => {
  state.finished = true;
  history = [];
  selected = null;
  render();
  open(
    "Koniec pokazu",
    '<p>To koniec przykładowej tury. Porównaj siłę stworzeń na każdym źródle.</p><p>Pełny pojedynek będzie miał dziewięć rund.</p><button class="action" id="restart-demo">Zagraj jeszcze raz</button>',
  );
  $("#restart-demo").onclick = reset;
};
$("#close").onclick = () => $("#veil").classList.remove("open");
$("#veil").onclick = (e) => {
  if (e.target.id === "veil") e.currentTarget.classList.remove("open");
};
$("#gallerybtn").onclick = () =>
  open(
    "Atlas snów",
    `<div class="gallery">${artNames.map((n, i) => `<div class="galleryitem"><div class="galleryportrait" style="background-position:${spritePos(i)}"></div>${n}</div>`).join("")}</div>`,
  );
$("#evolution").onclick = () =>
  open(
    "Smok budzi moc",
    `<div class="evo">${[4, 8, 9].map((i, n) => `<div><div class="galleryportrait" style="background-position:${spritePos(i)}"></div><b>${["Mały smok", "Smok księżycowy", "Smok niebiański"][n]}</b><p>${["siła poniżej 5", "siła 5–9", "siła 10 lub więcej"][n]}</p></div>`).join("")}</div>`,
  );
$("#rules").onclick = () =>
  open(
    "Zasady pokazu",
    "<p>Wybierz kartę i dotknij podświetlonego miejsca. Stworzenia zagrywasz po stronie Emi, jabłkiem wzmacniasz jej stworzenie, a śnieżynką osłabiasz stworzenie Mimi. Kartę możesz też przeciągnąć.</p><p>Smok zmienia wygląd przy sile 5 i 10. Cofnij ruch lub zacznij pokaz od nowa.</p>",
  );
render();
