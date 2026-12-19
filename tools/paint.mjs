// Original backdrop paintings. Draw at double resolution, bake once for the tablet.
import { createCanvas, Path2D, loadImage } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";

let canvas,
  c,
  seed = 701;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function start(w, h) {
  canvas = createCanvas(w * 2, h * 2);
  c = canvas.getContext("2d");
  c.scale(2, 2);
}
function save(file) {
  const data = c.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < data.data.length; i += 4) {
    const v = (rand() + rand() - 1) * 10;
    for (let k = 0; k < 3; k++) data.data[i + k] += v;
  }
  c.putImageData(data, 0, 0);
  writeFileSync("public/" + file + ".webp", canvas.toBuffer("image/webp", 88));
}
function gradient(g, colors) {
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
const lin = (x, y, u, v, ...colors) =>
  gradient(c.createLinearGradient(x, y, u, v), colors);
const rad = (x, y, r, ...colors) =>
  gradient(c.createRadialGradient(x, y, 0, x, y, r), colors);
const rect = (x, y, w, h, col, r = 0) => {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const oval = (x, y, w, h, col, angle = 0) => {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fill();
};
function path(d, col, w) {
  const p = new Path2D(d);
  if (w) {
    c.lineWidth = w;
    c.lineCap = "round";
    c.strokeStyle = col;
    c.stroke(p);
  } else {
    c.fillStyle = col;
    c.fill(p);
  }
}
const at = (x, y, s, a, fn) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  fn();
  c.restore();
};
function leaf(x, y, s, a, g = rand()) {
  at(x, y, s, a, () => {
    path(
      "M0 0 Q-38 -24 -5 -64 Q38 -49 0 0",
      lin(
        -18,
        -10,
        12,
        -50,
        g < 0.5 ? "#185344" : "#317456",
        g < 0.5 ? "#589d49" : "#96c854",
        "#ffed87",
      ),
    );
    path("M0 0 Q-38 -24 -5 -64 Q-1 -12 0 0", "#26524444");
    path("M-1 -1 Q1 -30 -5 -57", "#ffff9d88", 1.8);
    path("M-2 -31 L9 -43 M-2 -22 L-12 -32", "#fffe9f66", 1.2);
  });
}
function flower(x, y, s, a) {
  at(x, y, s, a, () => {
    oval(0, 6, 20, 20, "#632f4544");
    for (let i = 0; i < 5; i++)
      at(0, 0, 1, i * 1.2566, () => {
        oval(
          0,
          -11,
          9,
          12,
          lin(0, -22, 0, -3, "#fff4bb", "#ff8e7a", "#ed4144"),
        );
        path("M0 -4 L0 -14", "#fff6d68a", 1.8);
      });
    oval(0, 0, 7, 7, rad(-3, -4, 11, "white", "#ffdb56", "#ea751c"));
  });
}
function pot(x, y, s, a = 0) {
  at(x, y, s, a, () => {
    oval(0, 14, 65, 12, "#78342150");
    path(
      "M-53 -73 L-39 0 Q0 24 40 0 L53 -73",
      lin(-53, 0, 48, 0, "#ff9b4d", "#ffc86c", "#f87d43", "#d5492d", "#942e29"),
    );
    oval(0, -70, 54, 16, "#ffb466");
    oval(0, -70, 46, 11, "#85412f");
    for (let i = 0; i < 23; i++)
      leaf(rand() * 48 - 24, -74, rand() * 0.8 + 0.74, (rand() - 0.5) * 3.4);
    for (let i = 0; i < 8; i++)
      flower(
        rand() * 102 - 51,
        -86 - rand() * 73,
        rand() * 0.48 + 0.49,
        rand(),
      );
    for (let i = 0; i < 4; i++)
      leaf(rand() * 62 - 31, -70, 0.6, 2 + rand() * 2);
    path("M-41 -22 Q0 -5 41 -22", "#fff4c4cb", 4);
  });
}
function window() {
  const r = 250;
  for (const [n, col] of [
    [42, "#ba5432"],
    [38, "#fdaf61"],
    [32, "#ac4029"],
    [25, "#733632"],
    [21, "#e87238"],
    [15, "#ffb34e"],
    [10, "#ffdc7e"],
    [4, "#ffffb0"],
  ])
    oval(0, 0, r + n, r + n, col);
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.clip();
  rect(
    -r,
    -r,
    2 * r,
    2 * r,
    lin(0, -11, 0, 230, "#53c7ee", "#8ee3ff", "#fff1be", "#ffcd99"),
  );
  for (let i = 0; i < 19; i++) {
    const x = rand() * 460 - 230,
      y = rand() * 184 + 18;
    at(x, y, rand() * 1.1 + 0.38, 0, () => {
      for (let j = -3; j <= 3; j++) {
        const k = rand() * 13 + 10 + Math.cos(j * 0.5) * 11;
        oval(
          j * 17,
          -k / 2,
          k,
          k,
          lin(0, -k * 1.5, 0, k / 2, "#ffffed", "#fff7dfa0", "#fff7df00"),
        );
      }
    });
  }
  for (let i = 0; i < 14; i++) {
    const x = rand() * 550 - 275;
    at(x, 231 + rand() * 69, 0.5 + rand(), 0, () => {
      path(
        "M-57 40 C-25 10 -49 -120 1 -130 Q39 -130 45 40",
        lin(-45, 0, 31, 0, "#bfeec0", "#71bfbf", "#789daa"),
      );
      for (let j = 0; j < 11; j++)
        oval(rand() * 27 - 17, rand() * 40 - 123, 6, 12, "#cfeebc6a");
    });
  }
  for (let i = 0; i < 12; i++) {
    const y = 202 + 24 * Math.sin(i),
      x = -188 + i * 35;
    oval(x, y, 66, 43, lin(0, y - 43, 0, y + 23, "#ffffed", "#ffddc4"));
  }
  path(
    "M-101 32 q12 -4 21 5 q7 -12 19 -11 M-59 51 q9 -1 16 6 q5 -10 15 -11",
    "#387894c0",
    3,
  );
  for (const x of [-153, 153]) {
    rect(
      x - 10,
      -r,
      20,
      2 * r,
      lin(x - 10, 0, x + 10, 0, "#ffef9a", "#ffc256", "#b85a29", "#ffe190"),
    );
    rect(
      x < 0 ? -r : x,
      -47,
      104,
      19,
      lin(0, -47, 0, -28, "#fff3a5", "#ffab45", "#da6427"),
    );
  }
  rect(-r, -r, 2 * r, 2 * r, rad(-47, 152, 206, "#fffedc82", "#ffefb600"));
  c.restore();
}
function utensils(x, y) {
  at(x, y, 1, 0, () => {
    for (let i = 0; i < 4; i++)
      at(0, -40, 1, i * 0.32 - 0.54, () => {
        const col = lin(-20, 0, 24, 0, "#ffd690", "#eda754", "#b44c23");
        rect(-6, -144, 13, 150, col, 5);
        if (i === 2) {
          rect(-20, -205, 40, 75, col, 10);
          for (let j = -1; j <= 1; j++)
            rect(j * 10 - 2, -190, 4, 36, "#944324", 3);
        } else {
          oval(0, -153, 21, 33, col);
          oval(1, -155, 15, 26, lin(-12, -171, 6, -139, "#a24c24", "#ffb566"));
        }
      });
    path(
      "M-57 -88 Q-62 -4 -37 5 Q0 18 39 5 Q56 -3 57 -88",
      lin(-57, 0, 57, 0, "#3a9391", "#9eede0", "#4fb2ae", "#197079", "#125561"),
    );
    rect(
      -60,
      -100,
      120,
      19,
      lin(-60, 0, 60, 0, "#86dbbe", "#ceffed", "#68c4b6", "#148583", "#297168"),
      8,
    );
    path("M-50 -65 Q0 -55 53 -65 M-45 -15 Q0 -5 42 -15", "#fff1b8cc", 3);
    for (let i = -2; i <= 2; i++)
      at(i * 19, -35, 1, 0, () => path("M-8 0 L0 -12 L8 0 L0 11", "#fff1b8cc"));
  });
}
function kettle(x, y, s) {
  at(x, y, s, 0, () => {
    oval(0, 0, 110, 18, "#77362444");
    path("M-57 -85 C-83 -220 123 -209 63 -68", "#7a3423", 15);
    path("M-60 -90 C-81 -224 118 -211 66 -68", "#eaa045", 9);
    path(
      "M-60 -57 Q-107 -54 -117 -111 Q-97 -103 -88 -114 Q-83 -79 -54 -94",
      "#ce3e38",
    );
    oval(-103, -111, 16, 6, "#863430");
    oval(
      0,
      -61,
      84,
      67,
      rad(-34, -101, 129, "#ffb478", "#f75d44", "#c43137", "#881f35"),
    );
    oval(-51, -85, 18, 8, "#fff8d8ab", -0.78);
    oval(0, -116, 51, 12, "#802931");
    oval(0, -124, 51, 13, lin(-50, 0, 50, 0, "#ffcc72", "#ff7d39", "#c33931"));
    oval(0, -143, 16, 14, rad(-7, -151, 21, "#ffffb6", "#ffa841", "#ac3b21"));
    path("M-72 -26 Q0 -4 71 -26", "#ffcf79", 4);
    for (let i = 0; i < 5; i++)
      oval(
        15 + Math.sin(1.256 * i) * 14,
        -63 + Math.cos(1.256 * i) * 14,
        7,
        12,
        "#fff3c7",
        -1.256 * i,
      );
    oval(15, -63, 8, 8, "#ffb338");
  });
}
start(1600, 420);
rect(
  0,
  0,
  1600,
  420,
  lin(0, 0, 0, 420, "#b8502f", "#ffbb78", "#ffcd85", "#db7443"),
);
for (let i = 0; i < 14; i++)
  rect(
    i * 120,
    0,
    117,
    420,
    lin(i * 120, 0, i * 120 + 117, 0, "#fff4b646", "#f3944b15", "#9d302327"),
    7,
  );
rect(0, 304, 1600, 116, lin(0, 304, 0, 418, "#fca859", "#ba4e2a", "#843b2e"));
at(305, 64, 1, 0, window);
for (let i = 0; i < 2; i++) {
  const x = 1086 + i * 100;
  rect(x, 0, 9, 134, "#ad5435");
  rect(
    x - 24,
    111,
    56,
    72,
    lin(x - 23, 0, x + 32, 0, "#ffd48c", "#dd8549", "#973e27"),
    15,
  );
}
rect(
  0,
  309,
  1600,
  39,
  lin(0, 309, 0, 348, "#ffe29c", "#e7924b", "#b25234", "#ffba68"),
);
rect(0, 289, 1600, 23, lin(0, 289, 0, 314, "#f3a862", "#ffdb8d", "#ffad54"));
utensils(1464, 288);
kettle(1315, 293, 0.97);
pot(71, 291, 1.36);
pot(552, 284, 0.86);
pot(1599, 306, 1.12);
for (let i = 0; i < 18; i++) {
  const x = (i - 1) * 99;
  at(x, 0, 1, 0, () => {
    const y = 32 + Math.cos(i * 0.55) * 11;
    const d = `M-52 -5 L-49 ${y} q49 72 98 0 L52 -5`;
    path(d, "#8430334d", 13);
    path(
      d,
      i % 2
        ? lin(0, -6, 0, y + 37, "#fa7460", "#e84a43", "#c6333b", "#ff9775")
        : lin(0, 0, 0, y + 36, "#ffeead", "#ffd88e", "#fff7ca"),
    );
  });
}
rect(0, 0, 1600, 420, rad(288, 194, 280, "#fffcb43b", "#fff78100"));
save("kitchen");

start(1600, 1000);
for (let y = 0; y < 1000; y += 143) {
  rect(
    0,
    y,
    1600,
    146,
    lin(0, y, 0, y + 143, "#f49d58", "#ed9050", "#e8884d", "#e98646"),
  );
  for (let i = 0; i < 164; i++) {
    const u = y + rand() * 142,
      x = rand() * 2000 - 320;
    const h = rand() * 7;
    path(
      `M${x} ${u} q${rand() * 140 + 80} ${-h} ${rand() * 550 + 260} ${h / 2}`,
      rand() > 0.4 ? "#97382b14" : "#ffef971b",
      rand() * 4 + 0.3,
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = rand() * 1600,
      v = y + 28 + rand() * 80;
    for (let j = 0; j < 6; j++)
      path(
        `M${x - 185} ${v + j} q105 0 136 -${j * 2} t105 0 t122 0 q-41 1 -109 ${j * 2} t-110 ${j} T${x - 185} ${v + j}`,
        "#9d361b18",
        1.4,
      );
  }
  rect(0, y, 1600, 7, lin(0, y, 0, y + 7, "#a34e34", "#e2783c", "#ffcc75"));
}
rect(
  0,
  0,
  1600,
  1000,
  rad(300, 50, 1420, "#fff992a8", "#ffd8805c", "#ec6d3100", "#8b372a55"),
);
rect(
  0,
  0,
  1600,
  1000,
  lin(
    0,
    0,
    0,
    1000,
    "#86262870",
    "#a6321f00",
    "#a6321f00",
    "#a6321f00",
    "#86262840",
  ),
);
for (let i = 0; i < 3; i++)
  at(40 + 275 * i, -70, 1, -0.59, () => {
    rect(
      -38,
      0,
      318,
      1440,
      lin(-38, 0, 280, 0, "#ffffb500", "#fff9c341", "#ffffb530", "#ffffb500"),
    );
  });
save("wood");

start(640, 590);
c.save();
c.beginPath();
c.roundRect(20, 20, 600, 550, 20);
c.clip();
rect(0, 0, 640, 590, "#fff4ca");
for (let j = 0; j < 640; j += 48) {
  rect(j, 0, 24, 590, "#e9534f68");
  rect(0, j, 640, 24, "#e9534f68");
  for (let i = 0; i < 48; i += 3) {
    rect(i + j, 0, 1, 590, "#ac4c4420");
    rect(0, i + j, 640, 1, "#ac4c4420");
  }
}
c.setLineDash([7, 6]);
c.lineWidth = 3;
c.strokeStyle = "#b0373599";
c.beginPath();
c.roundRect(29, 29, 582, 532, 15);
c.stroke();
c.restore();
save("cloth");
start(440, 330);
for (let i = 0; i < 25; i++)
  leaf(15 + rand() * 186, 330, rand() * 1.5 + 1, 0.3 + rand());
for (let i = 0; i < 12; i++)
  leaf(0, 160 + rand() * 133, rand() * 1.6 + 0.8, 0.4 + rand() * 1.3);
for (let i = 0; i < 8; i++)
  flower(rand() * 184, 165 + rand() * 160, 0.8 + rand() * 0.85, rand());
save("sprigs");
start(256, 256);
rect(0, 0, 256, 256, lin(0, 0, 0, 256, "#a0f7da", "#1ba794"));
c.drawImage(await loadImage("src/chef.svg"), 8, 7, 240, 242);
writeFileSync("public/icon.png", canvas.toBuffer("image/png"));
