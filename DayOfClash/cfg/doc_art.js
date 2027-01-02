// ============================================================================
// DAY OF CLASH · DIBUJOS (maqueta: todo está hecho con código)
// Estilo de sticker: figuras de colores planos, línea oscura y borde blanco.
// Para usar arte definitivo basta con reemplazar lo que devuelve `sprite(id)`.
// ============================================================================
import { COLS, ROWS, TILE, PATH, DECOR, POND } from "./doc_data.js?v=20270102b";

const INK = "#2b2547", TAU = Math.PI * 2, RES = 2; // RES: nitidez de los dibujos guardados
const C = {
  grass: "#86cf63", grassHi: "#9adb74", grassLo: "#6fbb55", path: "#f3d79c", pathLo: "#dcb673", pathEdge: "#b98a4e",
  stone: "#cfd6e4", stoneLo: "#a3adc4", wood: "#b9793f", woodLo: "#8f5a30", roof: "#ef5b4c", roofLo: "#c93f3b", cream: "#fff3d9", creamLo: "#ecd3a4",
  gold: "#ffc93c", goldLo: "#e39b1d", ice: "#7fe0f7", iceLo: "#3fb4dd", volt: "#b47bff", voltLo: "#7f4bd6", leaf: "#3fa35a", leafHi: "#5fc06e"
};

// ---- HERRAMIENTAS ----
function mk(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  return [c, c.getContext("2d")];
}
const pen = (g) => ({
  // Forma con relleno y línea
  shape(fill, path, line = 3) {
    g.beginPath(); path(g); g.fillStyle = fill; g.fill();
    if (line) { g.lineWidth = line; g.strokeStyle = INK; g.lineJoin = g.lineCap = "round"; g.stroke(); }
  },
  poly(fill, pts, line = 3) { this.shape(fill, () => { pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }, line); },
  oval(fill, x, y, rx, ry = rx, line = 3, rot = 0) { this.shape(fill, () => g.ellipse(x, y, rx, ry, rot, 0, TAU), line); },
  box(fill, x, y, w, h, r = 4, line = 3) { this.shape(fill, () => g.roundRect(x, y, w, h, r), line); },
  line(pts, w = 3, color = INK) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = color; g.lineJoin = g.lineCap = "round"; g.stroke(); }
});
// Convierte un dibujo en sticker: borde blanco parejo alrededor. El origen (0,0) queda en (w/2, h - foot).
function sticker(w, h, foot, draw, border = 3.5) {
  const pad = border + 2, W = (w + pad * 2) * RES, H = (h + pad * 2) * RES;
  const [art, a] = mk(W, H);
  const ox = W / 2, oy = H - (foot + pad) * RES;
  a.setTransform(RES, 0, 0, RES, ox, oy);
  draw(pen(a), a);
  const [white, b] = mk(W, H);
  b.drawImage(art, 0, 0); b.globalCompositeOperation = "source-in"; b.fillStyle = "#fff"; b.fillRect(0, 0, W, H);
  const [out, g] = mk(W, H);
  for (let i = 0; i < 20; i++) g.drawImage(white, Math.cos(i / 20 * TAU) * border * RES, Math.sin(i / 20 * TAU) * border * RES);
  g.drawImage(art, 0, 0);
  return { c: out, ox: ox / RES, oy: oy / RES, w: W / RES, h: H / RES };
}

// ---- TORRES (base fija + cabeza que apunta) ----
function plinth(p, level) {
  p.oval(C.stoneLo, 0, 3, 24, 13);
  p.oval(C.stone, 0, -2, 24, 13);
  for (let i = 0; i <= level; i++) p.oval(C.gold, (i - level / 2) * 11, 10, 4.2, 4.2, 2.2); // un punto dorado por nivel
}
const towerBase = {
  archer(p, n) {
    plinth(p, n);
    const h = 30 + n * 5;
    p.poly(C.woodLo, [[-15, 0], [-11, -h], [11, -h], [15, 0]]);
    p.poly(C.wood, [[-9, 2], [-6, -h], [6, -h], [9, 2]], 0);
    p.line([[-13, -10], [13, -h + 8]], 3); p.line([[13, -10], [-13, -h + 8]], 3);
    p.box(n === 2 ? C.gold : C.wood, -18, -h - 6, 36, 9, 3);
  },
  cannon(p, n) {
    plinth(p, n);
    p.box(C.stoneLo, -18, -20 - n * 3, 36, 22 + n * 3, 5);
    p.box(C.stone, -18, -20 - n * 3, 36, 11, 5);
    [-15, -4, 7].forEach((x) => p.box(n === 2 ? C.gold : C.stone, x, -28 - n * 3, 8, 10, 2));
  },
  ice(p, n) {
    plinth(p, n);
    p.poly("#e7f8ff", [[-20, 0], [-13, -13 - n * 2], [0, -8], [13, -13 - n * 2], [20, 0], [0, 6]]);
  },
  storm(p, n) {
    plinth(p, n);
    const h = 30 + n * 5;
    p.poly(C.goldLo, [[-13, 1], [-7, -h], [7, -h], [13, 1]]);
    for (let i = 0; i < 3 + n; i++) { const y = -6 - i * (h - 8) / (3 + n), w = 15 - i * 1.6; p.box(C.gold, -w, y - 5, w * 2, 6, 3, 2.5); }
  }
};
const towerHead = {
  archer(p) { // ballesta: arco rojo, cuerda y flecha; apunta a la derecha
    const bow = [[-7, -19], [3, -13], [7, 0], [3, 13], [-7, 19]];
    p.line([[-7, -19], [-12, 0], [-7, 19]], 2, INK);
    p.line(bow, 10); p.line(bow, 4.6, C.roof);
    p.line([[-15, 0], [15, 0]], 8); p.line([[-15, 0], [15, 0]], 3.2, C.cream);
    p.poly(C.stone, [[13, -7], [24, 0], [13, 7]], 2.8);
  },
  cannon(p) {
    p.oval("#5a5f80", -6, 0, 12, 12);
    p.box("#5a5f80", -6, -8.5, 25, 17, 4);
    p.box("#454a68", 15, -10.5, 8, 21, 3);
    p.oval(C.roof, -6, 0, 5, 5, 2.5);
  },
  ice(p) {
    p.poly(C.iceLo, [[0, -24], [12, -6], [6, 14], [-6, 14], [-12, -6]]);
    p.poly(C.ice, [[0, -24], [-12, -6], [-6, 14], [1, 14], [3, -6]], 0);
    p.poly("#dff8ff", [[0, -20], [-8, -6], [-2, -5]], 0);
  },
  storm(p) {
    p.oval(C.voltLo, 0, 0, 13, 13); p.oval(C.volt, -2, -2, 9, 9, 0); p.oval("#f0e2ff", -5, -5, 3.4, 3.4, 0);
  }
};
export const headY = { archer: (n) => -47 - n * 5, cannon: (n) => -31 - n * 3, ice: (n) => -31 - n * 3, storm: (n) => -43 - n * 5 };

// ---- EJÉRCITO RIVAL (mira a la derecha) ----
const eye = (p, x, y, r = 4.4) => { p.oval("#fff", x, y, r, r * 1.12, 2); p.oval(INK, x + r * 0.3, y + 0.4, r * 0.45, r * 0.5, 0); };
const enemyArt = {
  // Cascudo: bolita morada con una olla por casco
  grunt(p) {
    p.oval("#6a3fb5", -6, -3, 6, 4); p.oval("#6a3fb5", 7, -3, 6, 4);
    p.oval("#9b6be8", 0, -16, 15, 14);
    eye(p, 3, -17); eye(p, 11, -17, 3.8);
    p.line([[4, -8.5], [10, -9.5]], 2.5);
    p.shape(C.stoneLo, (g) => { g.moveTo(-16, -21); g.quadraticCurveTo(-14, -38, 0, -38); g.quadraticCurveTo(14, -38, 16, -21); g.closePath(); });
    p.box(C.stone, -19, -24, 38, 6, 3);
    p.oval(C.gold, 0, -39, 3.5, 3.5, 2.5);
  },
  // Zumbón: gota naranja con pañuelo, siempre apurado
  runner(p) {
    p.oval("#c75a12", -8, -3, 7, 3.6, 3, -0.3); p.oval("#c75a12", 8, -4, 7, 3.6, 3, 0.3);
    p.shape("#ff9a3d", (g) => { g.moveTo(-22, -24); g.quadraticCurveTo(-8, -34, 5, -29); g.quadraticCurveTo(18, -22, 12, -10); g.quadraticCurveTo(4, -1, -8, -6); g.quadraticCurveTo(-14, -12, -22, -24); });
    p.poly("#2fb6a6", [[-16, -25], [13, -25], [13, -18], [-12, -17]], 2.5);
    p.poly("#2fb6a6", [[-15, -24], [-28, -30], [-25, -18]], 2.5);
    eye(p, 1, -21, 3.6); eye(p, 9, -21, 3.4);
    p.line([[2, -11], [6, -9], [10, -11]], 2.5);
  },
  // Mazote: bloque verde con garrote
  brute(p) {
    p.box("#3f7f4d", -13, -7, 10, 8, 3); p.box("#3f7f4d", 3, -7, 10, 8, 3);
    p.box("#63b45f", -18, -34, 36, 30, 11);
    p.box(C.woodLo, -18, -14, 36, 7, 2); p.box(C.gold, -4, -15, 8, 9, 2, 2.5);
    eye(p, 2, -25, 3.8); eye(p, 11, -25, 3.6);
    p.line([[-3, -31], [5, -29]], 3.4); p.line([[14, -31], [8, -29]], 3.4);
    p.poly(C.cream, [[3, -17], [5, -22], [8, -17]], 2);
    p.line([[16, -14], [24, -32]], 9); p.line([[16, -14], [24, -32]], 4, C.wood);
    p.oval(C.wood, 26, -36, 8, 9, 3, 0.4); p.oval(C.stone, 30, -39, 2.4, 2.4, 2);
  },
  // Rey Bravo: el jefe
  boss(p) {
    p.poly("#8c2340", [[-14, -32], [-27, 0], [12, 0], [10, -32]]);
    p.box("#4b3a9c", -12, -7, 10, 8, 3); p.box("#4b3a9c", 3, -7, 10, 8, 3);
    p.box("#e5527a", -15, -38, 33, 33, 13);
    p.oval("#f7a0b8", 4, -14, 10, 8, 0);
    eye(p, 3, -28, 4); eye(p, 12, -28, 3.8);
    p.line([[-2, -35], [6, -32]], 3.2); p.line([[16, -35], [10, -32]], 3.2);
    p.shape("#5a2a1c", (g) => { g.moveTo(0, -20); g.quadraticCurveTo(7, -25, 8, -20); g.quadraticCurveTo(10, -25, 17, -20); g.quadraticCurveTo(8, -15, 0, -20); }, 2);
    p.poly(C.gold, [[-13, -38], [-15, -53], [-6, -45], [2, -56], [9, -45], [18, -53], [16, -38]]);
    p.oval(C.roof, 2, -42, 2.8, 2.8, 2);
  }
};

// ---- ESCENARIO ----
const props = {
  tree(p) {
    p.box(C.woodLo, -5, -12, 10, 14, 3);
    p.oval(C.leaf, 0, -28, 20, 19); p.oval(C.leafHi, -5, -33, 12, 10, 0); p.oval("#8fdc8a", -8, -37, 4.5, 3.5, 0);
  },
  rock(p) { p.poly(C.stoneLo, [[-20, 2], [-16, -14], [-2, -21], [14, -14], [20, 2]]); p.poly(C.stone, [[-13, -12], [-2, -18], [7, -13], [-4, -8]], 0); },
  bush(p) { p.oval(C.leaf, -9, -7, 11, 10); p.oval(C.leaf, 10, -6, 10, 9); p.oval(C.leafHi, 0, -11, 12, 11); [[-5, -12], [5, -8], [11, -7]].forEach(([x, y]) => p.oval("#ff7aa8", x, y, 2.8, 2.8, 1.6)); },
  camp(p) { // de aquí sale el ejército
    p.poly("#5b3a86", [[-34, 2], [0, -58], [34, 2]]); p.poly("#7c52b3", [[-34, 2], [0, -58], [-8, 2]], 0);
    p.poly(INK, [[-11, 2], [0, -30], [11, 2]]); p.line([[0, -58], [0, -74]], 3.5); p.poly("#ff9a3d", [[1, -75], [20, -69], [1, -62]], 2.5);
  },
  castle(p) {
    p.box(C.creamLo, -50, -62, 100, 64, 4); p.box(C.cream, -50, -62, 100, 20, 4, 0);
    for (let x = -46; x < 44; x += 19) p.box(C.cream, x, -72, 12, 14, 2);
    [-52, 52].forEach((x) => {
      p.box(C.cream, x - 17, -88, 34, 92, 4); p.box(C.creamLo, x + 5, -84, 9, 86, 2, 0);
      p.poly(C.roof, [[x - 24, -86], [x, -128], [x + 24, -86]]); p.poly(C.roofLo, [[x + 4, -90], [x + 1, -120], [x + 18, -90]], 0);
      p.box("#4a78d6", x - 6, -66, 12, 17, 6);
    });
    p.shape(C.woodLo, (g) => { g.moveTo(-19, 2); g.lineTo(-19, -24); g.arc(0, -24, 19, Math.PI, 0); g.lineTo(19, 2); g.closePath(); });
    [-9, 0, 9].forEach((x) => p.line([[x, 0], [x, -32]], 2.2)); p.oval(C.gold, 12, -16, 2.6, 2.6, 2);
    p.line([[0, -72], [0, -108]], 3.5); p.poly(C.gold, [[1, -109], [28, -100], [1, -90]]);
  }
};

// ---- CATÁLOGO: cada dibujo se arma una vez, la primera vez que se pide ----
const cache = new Map();
export function sprite(id) {
  let s = cache.get(id);
  if (s) return s;
  const [group, name, lv] = id.split(":");
  if (group === "base") s = sticker(56, 78, 18, (p) => towerBase[name](p, Number(lv)));
  else if (group === "head") s = sticker(58, 58, 29, (p) => towerHead[name](p), 2.5);
  else if (group === "foe") s = sticker(74, 64, 5, (p) => enemyArt[name](p), 3);
  else if (group === "hit") { // silueta blanca para el destello al recibir daño
    const o = sprite(`foe:${name}`), [c, g] = mk(o.c.width, o.c.height);
    g.drawImage(o.c, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    s = { ...o, c };
  } else s = name === "castle" ? sticker(156, 134, 6, props.castle, 5) : sticker(74, 82, 7, props[name], 3.5);
  cache.set(id, s);
  return s;
}
export function put(g, id, x, y, sx = 1, sy = sx, rot = 0) {
  const s = sprite(id);
  if (sx === 1 && sy === 1 && !rot) { g.drawImage(s.c, x - s.ox, y - s.oy, s.w, s.h); return; }
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx, sy);
  g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h);
  g.restore();
}
export function shadow(g, x, y, rx, ry = rx * 0.42) {
  g.fillStyle = "rgba(43,37,71,.22)"; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
}
export function drawTower(g, kind, level, x, y, aim = 0, kick = 0, t = 0, pop = 1) {
  shadow(g, x, y + 8, 29 * pop, 15 * pop);
  put(g, `base:${kind}:${level}`, x, y, pop);
  const hy = y + headY[kind](level) * pop, k = (1 + level * 0.08) * pop;
  if (kind === "archer" || kind === "cannon") {
    const left = Math.cos(aim) < 0; // al mirar a la izquierda se voltea para que no quede de cabeza
    put(g, `head:${kind}`, x - Math.cos(aim) * kick * 6, hy - Math.sin(aim) * kick * 6, k, left ? -k : k, aim);
  } else put(g, `head:${kind}`, x, hy + Math.sin(t * 2.4) * 2, k * (1 + kick * 0.18));
}

// Dibujo de una torre para los botones
export function towerIcon(kind, size = 64) {
  const [c, g] = mk(size * 2, size * 2);
  g.scale(size * 2 / 92, size * 2 / 92);
  drawTower(g, kind, 0, 46, 69, -0.35);
  return c;
}

// Ruido fijo para repartir detalles
const rnd = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// El suelo no cambia: se pinta una sola vez, al tamaño real de la pantalla
export function buildGround(scale) {
  const [c, g] = mk(COLS * TILE * scale, ROWS * TILE * scale), W = COLS * TILE, H = ROWS * TILE, p = pen(g);
  g.scale(scale, scale);
  g.fillStyle = C.grass; g.fillRect(0, 0, W, H);
  // Cuadros apenas distintos: ayudan a ver dónde se construye
  g.fillStyle = C.grassHi;
  for (let y = 0; y < ROWS; y++) for (let x = y % 2; x < COLS; x += 2) { g.globalAlpha = 0.42; g.fillRect(x * TILE, y * TILE, TILE, TILE); }
  g.globalAlpha = 1;
  for (let i = 0; i < 90; i++) { // matas de pasto
    const x = rnd(i) * W, y = rnd(i + 300) * H;
    p.line([[x - 4, y - 5], [x, y], [x + 1, y - 7], [x + 2, y], [x + 6, y - 4]], 2, C.grassLo);
  }
  // Laguna
  const px = (POND.x + POND.w / 2) * TILE, py = (POND.y + POND.h / 2) * TILE;
  p.oval("#fff", px, py, 33, 27, 0); p.oval("#4db7e5", px, py, 28, 22); p.oval("#8bdcf5", px - 5, py - 5, 14, 7, 0);
  // Camino
  const road = (w, color) => { g.beginPath(); PATH.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"]((x + 0.5) * TILE, (y + 0.5) * TILE)); g.lineWidth = w; g.strokeStyle = color; g.lineJoin = g.lineCap = "round"; g.stroke(); };
  road(64, "#fff"); road(57, INK); road(51, C.pathLo);
  g.save(); g.translate(0, -2); road(44, C.path); g.restore();
  for (let i = 0; i < 46; i++) { // piedritas y huellas
    const k = 1 + Math.floor(rnd(i + 50) * (PATH.length - 1)), a = PATH[k - 1], b = PATH[k], t = rnd(i + 90), o = (rnd(i + 140) - 0.5) * 30;
    const x = (a[0] + (b[0] - a[0]) * t + 0.5) * TILE + (a[0] === b[0] ? o : 0), y = (a[1] + (b[1] - a[1]) * t + 0.5) * TILE + (a[1] === b[1] ? o : 0);
    p.oval(i % 3 ? C.pathLo : "#fbe8bd", x, y, 3.5 + rnd(i) * 3, 2.4 + rnd(i) * 2, 0);
  }
  for (let i = 0; i < 26; i++) { // flores
    const tx = Math.floor(rnd(i + 400) * COLS), ty = Math.floor(rnd(i + 500) * ROWS), x = tx * TILE + 10 + rnd(i) * 8, y = ty * TILE + 12 + rnd(i + 7) * 8;
    if (g.getImageData(x * scale, y * scale, 1, 1).data[0] > 170) continue; // no sobre el camino
    for (let k = 0; k < 5; k++) p.oval(["#fff", "#ffd84d", "#ff8fb4"][i % 3], x + Math.cos(k * TAU / 5) * 3, y + Math.sin(k * TAU / 5) * 3, 2.1, 2.1, 0);
    p.oval("#e39b1d", x, y, 1.8, 1.8, 0);
  }
  return c;
}
export const DECOR_SPRITES = DECOR.map(([kind, x, y]) => ({ id: `prop:${kind}`, x: (x + 0.5) * TILE, y: (y + 0.9) * TILE }));
