// ============================================================================
// DAY OF CLASH · DIBUJOS
// Torres, tropas y escenario son modelos 3D propios ya convertidos en imagen (img/*.webp).
// doc_atlas.js dice dónde está cada uno. Aquí se pinta el suelo y se colocan las piezas.
// ============================================================================
import { ATLAS } from "./doc_atlas.js?v=20270102c";
import { SIZE } from "./doc_data.js?v=20270102c";

export const W = 960, H = 548;               // tamaño de diseño del campo
export const HW = 38, HH = 19, UP = 46.5;    // media casilla en pantalla y altura de una unidad
const OX = W / 2, OY = 64;
export const sx = (x, y) => OX + (x - y) * HW, sy = (x, y) => OY + (x + y) * HH;
export const toCell = (px, py) => { const a = (px - OX) / HW, b = (py - OY) / HH; return { x: (a + b) / 2, y: (b - a) / 2 }; };

const images = {}, where = new Map();
for (const [sheet, list] of Object.entries(ATLAS)) for (const id in list) where.set(id, [sheet, list[id]]);
export const loadArt = () => Promise.all(Object.keys(ATLAS).map((n) => new Promise((ok, fail) => {
  const i = new Image();
  i.onload = () => { images[n] = i; ok(); }; i.onerror = () => fail(new Error(n));
  i.src = new URL(`../img/${n}.webp?v=20270102c`, import.meta.url).href;
})));
// Dibuja una pieza con los pies en (x, y)
export function put(g, id, x, y, k = 1, flip = false) {
  const hit = where.get(id);
  if (!hit) return;
  const [sheet, [ix, iy, w, h, ax, ay]] = hit, q = k / 2;
  if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(images[sheet], ix, iy, w, h, -ax * q, y - ay * q, w * q, h * q); g.restore(); }
  else g.drawImage(images[sheet], ix, iy, w, h, x - ax * q, y - ay * q, w * q, h * q);
}
// Ícono centrado en un lienzo propio
export function icon(id, size, fill = 0.92) {
  const c = document.createElement("canvas"), hit = where.get(id);
  c.width = c.height = size;
  const [sheet, [ix, iy, w, h]] = hit, k = size * fill / Math.max(w, h);
  c.getContext("2d").drawImage(images[sheet], ix, iy, w, h, (size - w * k) / 2, (size - h * k) / 2, w * k, h * k);
  return c;
}
const turn = (a, n) => { const k = Math.round(-a / (Math.PI * 2) * n); return ((k % n) + n) % n; };
// aim: ángulo sobre el campo (x hacia la derecha-abajo, y hacia la izquierda-abajo)
export function towerId(kind, level, aim) {
  const n = { cannon: 16, archers: 8, ice: 8 }[kind];
  return `${kind}:${level + 1}:${n ? turn(aim, n) : 0}`;
}
// Dirección en pantalla: de frente o de espaldas, y si va espejado
export const facing = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? ["f", false] : ["b", true]) : (dy >= 0 ? ["f", true] : ["b", false]));
export const unitId = (kind, tier, dir, frame) => `${kind}:${tier}:${dir}${frame}`;

export const BIOMES = {
  prado: { a: "#9bd65c", b: "#90cc52", out: "#7fbd45", tuft: "#6eab39", road: "#e5bd7c", edge: "#a9753f", stone: "#cf9f5d", plot: "#c8b283", plotLo: "#8c7a50", plotHi: "#dccb9f", props: ["oak", "oak", "oak", "pine", "pine", "oak", "bush", "bush", "rock", "oak", "pine", "logs"] },
  desierto: { a: "#f3cf83", b: "#edc676", out: "#e2b763", tuft: "#cf9f4c", road: "#d39a5b", edge: "#945c2c", stone: "#b97e43", plot: "#e9dcc0", plotLo: "#b59b6c", plotHi: "#f8efdb", props: ["cactus", "cactus", "cactus", "mesa", "mesa", "cactus", "bones", "mesa", "cactus", "mesa"] },
  nieve: { a: "#eef6fd", b: "#e3eef9", out: "#d3e3f2", tuft: "#b9d0e6", road: "#b9a592", edge: "#7c6a5c", stone: "#9d8a79", plot: "#a9bad0", plotLo: "#7186a3", plotHi: "#c6d4e6", props: ["snowpine", "snowpine", "snowpine", "snowpine", "ice", "snowpine", "rock", "snowpine", "ice", "logs"] },
  volcan: { a: "#77656f", b: "#6d5c67", out: "#5b4c56", tuft: "#4c3f49", road: "#3d333c", edge: "#1f181e", stone: "#564953", plot: "#9c8a8c", plotLo: "#4d3f47", plotHi: "#b5a5a5", props: ["dead", "dead", "lava", "lava", "dead", "lava", "rock", "lava", "dead", "bones"] }
};
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// Adornos del nivel: los de adentro se ordenan con las tropas; los de afuera se pintan en el suelo
export function scenery(game, seed) {
  const B = BIOMES[game.level.biome], inside = [], outside = [];
  const starts = game.paths.map((p) => p.nodes[0]);
  for (let x = -12; x < 26; x++) for (let y = -12; y < 26; y++) {
    const n = (x + 40) * 97 + (y + 40) * 31 + seed * 517, r = rnd(n), kind = B.props[Math.floor(rnd(n + 5) * B.props.length)];
    const k = `${x},${y}`, cx = x + 0.5 + (rnd(n + 9) - 0.5) * 0.3, cy = y + 0.5 + (rnd(n + 13) - 0.5) * 0.3, s = 0.85 + rnd(n + 3) * 0.3;
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) {
      if (game.road.has(k) || game.build.has(k) || Math.max(Math.abs(x - game.castle.x), Math.abs(y - game.castle.y)) <= 1 || r > 0.5) continue;
      inside.push({ id: kind, x: cx, y: cy, s: s * 0.92 });
    } else {
      const px = sx(cx, cy), py = sy(cx, cy);
      if (px < -40 || px > W + 40 || py < -10 || py > H + 50 || r > 0.66) continue;
      if (starts.some((a) => Math.hypot(a.x - cx, a.y - cy) < 1.9)) continue;
      if ((x === SIZE || y === SIZE) && !["rock", "bush", "logs", "bones"].includes(kind)) continue; // no tapar el borde de abajo
      outside.push({ id: kind, x: cx, y: cy, s });
    }
  }
  outside.sort((a, b) => a.x + a.y - b.x - b.y);
  return { inside, outside };
}

// El suelo no cambia durante la partida: se pinta una sola vez
export function buildGround(game, extra, scale) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), B = BIOMES[game.level.biome];
  c.width = Math.round(W * scale); c.height = Math.round(H * scale);
  const flat = () => g.setTransform(scale, 0, 0, scale, 0, 0);
  const iso = (dy = 0) => g.setTransform(HW * scale, HH * scale, -HW * scale, HH * scale, OX * scale, (OY + dy) * scale); // se dibuja en casillas
  flat(); g.fillStyle = B.out; g.fillRect(0, 0, W, H);
  iso();
  for (let x = -14; x < 28; x++) for (let y = -14; y < 28; y++) if ((x + y) % 2 === 0) { g.globalAlpha = 0.25; g.fillStyle = B.b; g.fillRect(x, y, 1, 1); }
  g.globalAlpha = 1;
  // Borde del campo con un poco de relieve
  iso(7); g.fillStyle = B.edge; g.beginPath(); g.roundRect(-0.12, -0.12, SIZE + 0.24, SIZE + 0.24, 0.5); g.fill();
  iso(); g.fillStyle = B.a; g.beginPath(); g.roundRect(-0.12, -0.12, SIZE + 0.24, SIZE + 0.24, 0.5); g.fill();
  g.save(); g.clip(); g.fillStyle = B.b;
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) if ((x + y) % 2) g.fillRect(x, y, 1, 1);
  g.restore();
  flat();
  for (let i = 0; i < 260; i++) { // matas
    const x = rnd(i) * W, y = rnd(i + 900) * H;
    g.strokeStyle = B.tuft; g.lineWidth = 1.7; g.lineCap = "round"; g.globalAlpha = 0.6;
    g.beginPath(); g.moveTo(x - 3, y - 4); g.lineTo(x, y); g.lineTo(x + 0.5, y - 5.5); g.moveTo(x, y); g.lineTo(x + 4, y - 3.5); g.stroke();
  }
  g.globalAlpha = 1;
  // Camino
  const road = (w, color) => { g.lineWidth = w; g.strokeStyle = color; g.lineJoin = g.lineCap = "round"; for (const p of game.paths) { g.beginPath(); p.nodes.forEach((n, i) => { const o = i ? 0 : 1; g[i ? "lineTo" : "moveTo"](n.x - o * Math.sign(p.nodes[1].x - p.nodes[0].x) * 0.2, n.y - o * Math.sign(p.nodes[1].y - p.nodes[0].y) * 0.2); }); g.stroke(); } };
  iso(3); road(0.98, B.edge); iso(0); road(0.94, B.stone); iso(1.5); road(0.8, B.road);
  flat();
  game.paths.forEach((p, k) => { for (let i = 0; i < p.len * 5; i++) { const q = p.at(rnd(i + k * 50) * p.len), o = (rnd(i + 70) - 0.5) * 0.66, x = q.x + q.dy * o, y = q.y + q.dx * o; g.globalAlpha = 0.55; g.fillStyle = i % 3 ? B.stone : B.plotHi; g.beginPath(); g.ellipse(sx(x, y), sy(x, y) + 1.5, 2 + rnd(i) * 2.6, 1.2 + rnd(i) * 1.2, 0, 0, 7); g.fill(); } });
  g.globalAlpha = 1;
  // Bordes: las plataformas donde se puede construir
  for (const k of game.build) {
    const [x, y] = k.split(",").map(Number), slab = (dy, pad, color) => { iso(dy); g.fillStyle = color; g.beginPath(); g.roundRect(x + pad, y + pad, 1 - pad * 2, 1 - pad * 2, 0.16); g.fill(); };
    slab(3.5, 0.07, B.plotLo); slab(0, 0.07, B.plotHi); slab(0.8, 0.12, B.plot);
  }
  flat();
  for (const o of extra.outside) put(g, o.id, sx(o.x, o.y), sy(o.x, o.y), o.s);
  return c;
}
