import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";

const canvas = createCanvas(512, 512);
const c = canvas.getContext("2d");
c.clearRect(0, 0, 512, 512);

function bun(x, y, r) {
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.15, x, y, r);
  g.addColorStop(0, "#fff8ea");
  g.addColorStop(0.55, "#f3d7b0");
  g.addColorStop(1, "#d7a56a");
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#c4844a";
  c.lineWidth = 4;
  c.stroke();
}

c.save();
c.translate(256, 286);
c.scale(1, 0.92);
const body = c.createLinearGradient(0, -120, 0, 130);
body.addColorStop(0, "#ffe29a");
body.addColorStop(0.45, "#f0b14a");
body.addColorStop(1, "#c56a22");
c.fillStyle = body;
c.beginPath();
c.roundRect(-150, -70, 300, 190, 46);
c.fill();
c.strokeStyle = "#8a3d16";
c.lineWidth = 8;
c.stroke();
c.restore();

c.fillStyle = "#f7c45a";
c.beginPath();
c.ellipse(256, 168, 158, 52, 0, 0, Math.PI * 2);
c.fill();
c.strokeStyle = "#8a3d16";
c.lineWidth = 8;
c.stroke();

c.fillStyle = "#fff1b8";
c.beginPath();
c.ellipse(256, 156, 118, 34, 0, 0, Math.PI * 2);
c.fill();

bun(214, 168, 34);
bun(292, 170, 34);
bun(256, 148, 36);

c.fillStyle = "#9a3d1c";
c.beginPath();
c.roundRect(232, 108, 48, 22, 10);
c.fill();

writeFileSync("public/art/keep-steamer.webp", canvas.toBuffer("image/webp", 90));
writeFileSync("art/keep-steamer.webp", canvas.toBuffer("image/webp", 90));
console.log("wrote keep-steamer.webp");
