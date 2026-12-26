// A-Z · Mapa DOBLE de Miraflores, Lima (5760x4080) con renderizado por chunks (60 FPS en móvil/tablet!)
// Incluye:
//  - AV. AREQUIPA (gran bulevar doble con berma central arbolada y pistas a ambos lados)
//  - PARQUE KENNEDY (gran zona verde con árboles, senderos, rotonda central, bancas y veredas)
//  - CALLE DE LAS PIZZAS (Pasaje San Ramón con adoquines cálidos, mesas con sombrillas y pizzerías)
//  - Casas y locales grandes e ingresables en ambos extremos del mapa (10 edificios!)

import { PAL } from "./az_sprites.js";

export const WORLD_W = 5760;
export const WORLD_H = 4080;
export const CHUNK_W = 960;
export const CHUNK_H = 680;

// ---- AVENIDAS Y CALLES ----
export const AV_AREQUIPA = { x: 560, w: 380, medianX: 730, medianW: 40, name: "Av. Arequipa" };
export const H_ROADS = [
  { y: 660, h: 190, name: "Av. Óscar R. Benavides" },
  { y: 3180, h: 190, name: "Calle Shell" }
];
export const V_ROADS = [
  { x: 1180, w: 170, name: "Av. Diagonal" },
  { x: 4220, w: 190, name: "Av. José Larco" },
  { x: 5000, w: 170, name: "Calle Tarata" }
];

// ---- PARQUE KENNEDY (ENORME ZONA VERDE CENTRAL) ----
export const PARQUE_KENNEDY = {
  x: 1460,
  y: 980,
  w: 2640,
  h: 2060
};

// ---- CALLE DE LAS PIZZAS (PASAJE SAN RAMÓN) ----
export const CALLE_PIZZAS = {
  x: 4460,
  y: 1200,
  w: 490,
  h: 1620,
  name: "Calle de las Pizzas"
};

export function createMirafloresBuildings() {
  const mkHouse = ({ id, name, x, y, w, h, floorStyle, style, doors, furniture = [], loot = [] }) => {
    const wt = 18;
    const walls = [];
    const bySide = { north: [], south: [], west: [], east: [] };
    doors.forEach((d) => bySide[d.side].push(d));

    const addH = (py, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let c = x;
      for (const d of sorted) {
        if (d.pos > c) walls.push({ x: c, y: py, w: d.pos - c, h: wt });
        c = d.pos + d.len;
      }
      if (c < x + w) walls.push({ x: c, y: py, w: x + w - c, h: wt });
    };
    const addV = (px, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let c = y;
      for (const d of sorted) {
        if (d.pos > c) walls.push({ x: px, y: c, w: wt, h: d.pos - c });
        c = d.pos + d.len;
      }
      if (c < y + h) walls.push({ x: px, y: c, w: wt, h: y + h - c });
    };
    addH(y, bySide.north);
    addH(y + h - wt, bySide.south);
    addV(x, bySide.west);
    addV(x + w - wt, bySide.east);

    const doorObjs = doors.map((d, i) => {
      const isH = d.side === "north" || d.side === "south";
      return {
        id: `${id}_d${i}`, buildingId: id, side: d.side,
        x: isH ? d.pos : (d.side === "west" ? x : x + w - wt),
        y: isH ? (d.side === "north" ? y : y + h - wt) : d.pos,
        w: isH ? d.len : wt, h: isH ? wt : d.len,
        locked: !!d.locked, broken: false, open: !!d.open, hp: 2
      };
    });

    return {
      id, name, x, y, w, h, wt, floorStyle, style,
      roofAlpha: 1, walls, doors: doorObjs, furniture,
      loot: loot.map((l, i) => ({ id: `${id}_l${i}`, taken: false, ...l }))
    };
  };

  return [
    // EXTREMO OESTE (Al otro lado de Av. Arequipa!)
    mkHouse({
      id: "bodega_aqp", name: "Bodega Arequipa",
      x: 90, y: 1020, w: 400, h: 460, floorStyle: "wood", style: 0,
      doors: [{ side: "east", pos: 1220, len: 64, locked: false }],
      furniture: [
        { x: 160, y: 1120, w: 120, h: 30, kind: "counter" },
        { x: 160, y: 1320, w: 110, h: 34, kind: "table" }
      ],
      loot: [{ x: 220, y: 1190, item: "bandage" }, { x: 210, y: 1390, item: "energy" }]
    }),
    mkHouse({
      id: "residencia_pardo", name: "Residencia Pardo",
      x: 90, y: 1740, w: 400, h: 520, floorStyle: "tile", style: 2,
      doors: [{ side: "east", pos: 1960, len: 64, locked: true }],
      furniture: [
        { x: 150, y: 1860, w: 120, h: 32, kind: "table" },
        { x: 150, y: 2080, w: 140, h: 32, kind: "counter" }
      ],
      loot: [{ x: 240, y: 1930, item: "medkit" }, { x: 210, y: 2150, item: "bandage" }]
    }),
    mkHouse({
      id: "taller_ovalo", name: "Taller Óvalo",
      x: 90, y: 2520, w: 400, h: 460, floorStyle: "tile", style: 1,
      doors: [{ side: "east", pos: 2710, len: 64, locked: false }],
      furniture: [{ x: 170, y: 2660, w: 140, h: 36, kind: "counter" }],
      loot: [{ x: 250, y: 2740, item: "energy" }, { x: 210, y: 2860, item: "bandage" }]
    }),

    // NORTE DE PARQUE KENNEDY (Iglesia Virgen Milagrosa y Municipalidad)
    mkHouse({
      id: "iglesia", name: "Iglesia Virgen Milagrosa",
      x: 1640, y: 160, w: 560, h: 420, floorStyle: "church", style: "church",
      doors: [
        { side: "south", pos: 1888, len: 68, locked: false },
        { side: "east", pos: 336, len: 58, locked: true }
      ],
      furniture: [
        { x: 1720, y: 340, w: 130, h: 24, kind: "bench" },
        { x: 1990, y: 340, w: 130, h: 24, kind: "bench" },
        { x: 1720, y: 420, w: 130, h: 24, kind: "bench" },
        { x: 1990, y: 420, w: 130, h: 24, kind: "bench" },
        { x: 1850, y: 210, w: 140, h: 36, kind: "counter" }
      ],
      loot: [{ x: 1920, y: 280, item: "medkit" }, { x: 1750, y: 240, item: "bandage" }]
    }),
    mkHouse({
      id: "muni", name: "Municipalidad de Miraflores",
      x: 2560, y: 160, w: 620, h: 420, floorStyle: "tile", style: 1,
      doors: [
        { side: "south", pos: 2838, len: 68, locked: true },
        { side: "west", pos: 340, len: 58, locked: false }
      ],
      furniture: [
        { x: 2740, y: 240, w: 260, h: 30, kind: "counter" },
        { x: 2650, y: 370, w: 110, h: 34, kind: "table" },
        { x: 2980, y: 370, w: 110, h: 34, kind: "table" }
      ],
      loot: [{ x: 2870, y: 310, item: "energy" }, { x: 3040, y: 260, item: "bandage" }]
    }),

    // CALLE DE LAS PIZZAS (Pizzerías a los costados del pasaje San Ramón!)
    mkHouse({
      id: "pizzeria_sr", name: "Pizzería San Ramón",
      x: 4480, y: 1280, w: 450, h: 360, floorStyle: "pizza", style: "pizza",
      doors: [{ side: "south", pos: 4675, len: 62, locked: false }],
      furniture: [
        { x: 4560, y: 1360, w: 150, h: 30, kind: "counter" },
        { x: 4770, y: 1470, w: 96, h: 36, kind: "table" }
      ],
      loot: [{ x: 4630, y: 1430, item: "energy" }, { x: 4820, y: 1545, item: "bandage" }]
    }),
    mkHouse({
      id: "trattoria", name: "Trattoria Bellini",
      x: 4480, y: 2380, w: 450, h: 360, floorStyle: "pizza", style: "pizza",
      doors: [{ side: "north", pos: 4675, len: 62, locked: true }],
      furniture: [
        { x: 4560, y: 2560, w: 140, h: 32, kind: "counter" },
        { x: 4760, y: 2480, w: 100, h: 36, kind: "table" }
      ],
      loot: [{ x: 4640, y: 2640, item: "medkit" }, { x: 4810, y: 2560, item: "bandage" }]
    }),

    // EXTREMO ESTE (Al otro lado de Calle Tarata)
    mkHouse({
      id: "cafe_larco", name: "Café Larco",
      x: 5230, y: 1520, w: 440, h: 520, floorStyle: "wood", style: 2,
      doors: [{ side: "west", pos: 1750, len: 62, locked: false }],
      furniture: [
        { x: 5470, y: 1620, w: 130, h: 34, kind: "counter" },
        { x: 5300, y: 1760, w: 84, h: 42, kind: "table" }
      ],
      loot: [{ x: 5520, y: 1700, item: "energy" }, { x: 5350, y: 1920, item: "bandage" }]
    }),

    // EXTREMO SUR (Farmacia Shell y Edificio Berlín)
    mkHouse({
      id: "farmacia", name: "Farmacia Shell",
      x: 1660, y: 3470, w: 560, h: 420, floorStyle: "tile", style: 1,
      doors: [{ side: "north", pos: 1906, len: 64, locked: true }],
      furniture: [
        { x: 1740, y: 3620, w: 120, h: 28, kind: "counter" },
        { x: 2020, y: 3620, w: 120, h: 28, kind: "counter" },
        { x: 1850, y: 3760, w: 170, h: 30, kind: "counter" }
      ],
      loot: [{ x: 1940, y: 3700, item: "medkit" }, { x: 1800, y: 3720, item: "bandage" }]
    }),
    mkHouse({
      id: "berlin", name: "Edificio Berlín",
      x: 2640, y: 3470, w: 560, h: 420, floorStyle: "wood", style: 0,
      doors: [{ side: "north", pos: 2886, len: 64, locked: false }],
      furniture: [
        { x: 2740, y: 3590, w: 120, h: 36, kind: "table" },
        { x: 3000, y: 3590, w: 120, h: 36, kind: "table" },
        { x: 2860, y: 3750, w: 140, h: 30, kind: "counter" }
      ],
      loot: [{ x: 2800, y: 3690, item: "energy" }, { x: 3060, y: 3700, item: "bandage" }]
    })
  ];
}

// ---- ÁRBOLES DEL PARQUE KENNEDY + BERMA CENTRAL DE AV. AREQUIPA ----
export const PARK_TREES = [];
// Bordes e interior verde del Parque Kennedy
for (let tx = 1560; tx <= 3980; tx += 220) {
  if (Math.abs(tx - 2780) < 220) continue; // Dejar libre camino norte/sur central
  PARK_TREES.push({ x: tx, y: 1090 });
  PARK_TREES.push({ x: tx, y: 2930 });
}
for (let ty = 1320; ty <= 2700; ty += 260) {
  if (Math.abs(ty - 2010) < 220) continue;
  PARK_TREES.push({ x: 1580, y: ty });
  PARK_TREES.push({ x: 3980, y: ty });
  PARK_TREES.push({ x: 2140, y: ty });
  PARK_TREES.push({ x: 3420, y: ty });
}
// Árboles en la berma central de Av. Arequipa!
for (let ty = 220; ty <= 3860; ty += 280) {
  if (Math.abs(ty - 755) < 180 || Math.abs(ty - 3275) < 180) continue;
  PARK_TREES.push({ x: AV_AREQUIPA.medianX + AV_AREQUIPA.medianW / 2, y: ty });
}

// ---- FAROLES CÁLIDOS Y FRÍOS ----
export const LAMP_POSTS = [
  // Av. Arequipa
  { x: 544, y: 644, warm: true }, { x: 956, y: 866, warm: true },
  { x: 544, y: 3164, warm: true }, { x: 956, y: 3386, warm: true },
  // Calle de las Pizzas (luces cálidas de pasaje!)
  { x: 4540, y: 1760, warm: true }, { x: 4860, y: 1760, warm: true },
  { x: 4540, y: 2020, warm: true }, { x: 4860, y: 2020, warm: true },
  { x: 4540, y: 2260, warm: true }, { x: 4860, y: 2260, warm: true },
  // Parque Kennedy
  { x: 2420, y: 1680, warm: true }, { x: 3140, y: 1680, warm: true },
  { x: 2420, y: 2340, warm: true }, { x: 3140, y: 2340, warm: true },
  { x: 2780, y: 2010, warm: false },
  // Esquinas Av. Larco / Diagonal
  { x: 1164, y: 644, warm: true }, { x: 4204, y: 644, warm: true },
  { x: 4426, y: 3164, warm: true }, { x: 1366, y: 3164, warm: true }
];

// Mesas al aire libre de Calle de las Pizzas (solo decoración visual / sin bloquear todo el pasaje)
export const PIZZA_TABLES = [
  { x: 4580, y: 1840 }, { x: 4800, y: 1840 },
  { x: 4580, y: 2000 }, { x: 4800, y: 2000 },
  { x: 4580, y: 2160 }, { x: 4800, y: 2160 }
];

// ---- RENDERIZADOR LAZY POR CHUNKS (960x680) ----
function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export class MirafloresChunkRenderer {
  constructor(buildings) {
    this.buildings = buildings;
    this.chunks = new Map();
  }
  clear() {
    this.chunks.clear();
  }
  drawVisible(ctx, camX, camY, viewW, viewH) {
    const minCx = Math.max(0, Math.floor(camX / CHUNK_W));
    const maxCx = Math.min(Math.ceil(WORLD_W / CHUNK_W) - 1, Math.floor((camX + viewW) / CHUNK_W));
    const minCy = Math.max(0, Math.floor(camY / CHUNK_H));
    const maxCy = Math.min(Math.ceil(WORLD_H / CHUNK_H) - 1, Math.floor((camY + viewH) / CHUNK_H));

    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = `${cx},${cy}`;
        let ch = this.chunks.get(key);
        if (!ch) {
          ch = this.buildChunk(cx, cy);
          this.chunks.set(key, ch);
        }
        ctx.drawImage(ch, Math.round(cx * CHUNK_W - camX), Math.round(cy * CHUNK_H - camY));
      }
    }
  }
  buildChunk(cx, cy) {
    const x0 = cx * CHUNK_W;
    const y0 = cy * CHUNK_H;
    const c = document.createElement("canvas");
    c.width = CHUNK_W;
    c.height = CHUNK_H;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.save();
    g.translate(-x0, -y0);

    // 1. Base losas teal-slate
    R(g, x0, y0, CHUNK_W, CHUNK_H, PAL.stoneDark);
    const sx = Math.floor(x0 / 38) * 38;
    const sy = Math.floor(y0 / 30) * 30;
    for (let y = sy; y < y0 + CHUNK_H; y += 30) {
      for (let x = sx; x < x0 + CHUNK_W; x += 38) {
        const n = hash(x, y);
        R(g, x, y, 36, 28, n > 0.66 ? PAL.stoneHi : (n > 0.28 ? PAL.stoneMid : PAL.stoneDark));
        R(g, x, y + 28, 38, 2, PAL.stoneSeam);
        R(g, x + 36, y, 2, 30, PAL.stoneSeam);
      }
    }

    // 2. AV. AREQUIPA (gran bulevar con berma central)
    const aq = AV_AREQUIPA;
    if (x0 < aq.x + aq.w && x0 + CHUNK_W > aq.x) {
      R(g, aq.x, y0, aq.w, CHUNK_H, PAL.roadBase);
      R(g, aq.x, y0, 6, CHUNK_H, PAL.curbFace);
      R(g, aq.x + aq.w - 6, y0, 6, CHUNK_H, PAL.curbFace);
      // Carriles a ambos lados
      const startY = Math.floor(y0 / 88) * 88;
      for (let y = startY; y < y0 + CHUNK_H; y += 88) {
        R(g, aq.x + 82, y, 4, 48, PAL.lane);
        R(g, aq.x + aq.w - 86, y, 4, 48, PAL.lane);
      }
      // Berma central verde
      R(g, aq.medianX - 4, y0, aq.medianW + 8, CHUNK_H, PAL.curbTop);
      R(g, aq.medianX, y0, aq.medianW, CHUNK_H, PAL.medianGreen);
      for (let y = startY; y < y0 + CHUNK_H; y += 26) {
        R(g, aq.medianX + 6, y, aq.medianW - 12, 8, PAL.medianHi);
      }
    }

    // 3. Otras avenidas y calles
    H_ROADS.forEach((hr) => {
      if (y0 < hr.y + hr.h && y0 + CHUNK_H > hr.y) {
        R(g, x0, hr.y, CHUNK_W, hr.h, PAL.roadBase);
        R(g, x0, hr.y, CHUNK_W, 5, PAL.curbFace);
        R(g, x0, hr.y + hr.h - 5, CHUNK_W, 5, PAL.curbFace);
        const startX = Math.floor(x0 / 88) * 88;
        for (let x = startX; x < x0 + CHUNK_W; x += 88) R(g, x, hr.y + hr.h / 2 - 2, 48, 4, PAL.lane);
      }
    });
    V_ROADS.forEach((vr) => {
      if (x0 < vr.x + vr.w && x0 + CHUNK_W > vr.x) {
        R(g, vr.x, y0, vr.w, CHUNK_H, PAL.roadBase);
        R(g, vr.x, y0, 5, CHUNK_H, PAL.curbFace);
        R(g, vr.x + vr.w - 5, y0, 5, CHUNK_H, PAL.curbFace);
        const startY = Math.floor(y0 / 88) * 88;
        for (let y = startY; y < y0 + CHUNK_H; y += 88) R(g, vr.x + vr.w / 2 - 2, y, 4, 48, PAL.lane);
      }
    });

    // 4. PARQUE KENNEDY (enorme zona verde central + senderos + rotonda)
    const pk = PARQUE_KENNEDY;
    if (x0 < pk.x + pk.w && x0 + CHUNK_W > pk.x && y0 < pk.y + pk.h && y0 + CHUNK_H > pk.y) {
      R(g, pk.x, pk.y, pk.w, pk.h, PAL.grassMid);
      // Borde de vereda perimetral del parque
      const bW = 54;
      R(g, pk.x, pk.y, pk.w, bW, PAL.stoneMid);
      R(g, pk.x, pk.y + pk.h - bW, pk.w, bW, PAL.stoneMid);
      R(g, pk.x, pk.y, bW, pk.h, PAL.stoneMid);
      R(g, pk.x + pk.w - bW, pk.y, bW, pk.h, PAL.stoneMid);
      // Textura de césped frío exuberante
      const gsX = Math.max(pk.x + bW, Math.floor(x0 / 28) * 28);
      const gsY = Math.max(pk.y + bW, Math.floor(y0 / 28) * 28);
      for (let y = gsY; y < Math.min(pk.y + pk.h - bW, y0 + CHUNK_H); y += 22) {
        for (let x = gsX; x < Math.min(pk.x + pk.w - bW, x0 + CHUNK_W); x += 26) {
          const n = hash(x, y);
          if (n > 0.72) R(g, x, y, 10, 5, PAL.grassHi);
          else if (n < 0.24) R(g, x, y, 8, 4, PAL.grassDark);
          if (n > 0.92) R(g, x + 2, y - 2, 4, 3, PAL.grassTip);
        }
      }
      // Senderos principales en cruz
      const rcx = pk.x + pk.w / 2;
      const rcy = pk.y + pk.h / 2;
      R(g, rcx - 80, pk.y, 160, pk.h, PAL.stoneMid);
      R(g, pk.x, rcy - 76, pk.w, 152, PAL.stoneMid);
      R(g, rcx - 84, pk.y, 4, pk.h, PAL.curbTop);
      R(g, rcx + 80, pk.y, 4, pk.h, PAL.curbTop);
      R(g, pk.x, rcy - 80, pk.w, 4, PAL.curbTop);
      R(g, pk.x, rcy + 76, pk.w, 4, PAL.curbTop);
      // Rotonda central
      g.fillStyle = PAL.curbTop; g.beginPath(); g.arc(rcx, rcy, 156, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.stoneHi; g.beginPath(); g.arc(rcx, rcy, 146, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.stoneMid; g.beginPath(); g.arc(rcx, rcy, 102, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.curbFace; g.beginPath(); g.arc(rcx, rcy, 36, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.puddleMid; g.beginPath(); g.arc(rcx, rcy, 26, 0, Math.PI * 2); g.fill();
      g.fillStyle = PAL.puddleHi; g.beginPath(); g.arc(rcx - 8, rcy - 8, 8, 0, Math.PI * 2); g.fill();
    }

    // 5. CALLE DE LAS PIZZAS (Pasaje peatonal de adoquines cálidos + mesas con sombrillas!)
    const cp = CALLE_PIZZAS;
    if (x0 < cp.x + cp.w && x0 + CHUNK_W > cp.x && y0 < cp.y + cp.h && y0 + CHUNK_H > cp.y) {
      for (let y = Math.max(cp.y, Math.floor(y0 / 18) * 18); y < Math.min(cp.y + cp.h, y0 + CHUNK_H); y += 18) {
        for (let x = Math.max(cp.x, Math.floor(x0 / 24) * 24); x < Math.min(cp.x + cp.w, x0 + CHUNK_W); x += 24) {
          const n = hash(x, y);
          R(g, x, y, 22, 16, n > 0.7 ? PAL.pizzaBrickHi : (n > 0.3 ? PAL.pizzaBrickA : PAL.pizzaBrickB));
        }
      }
      // Guirnaldas cálidas de luces sobre el pasaje
      for (let y = cp.y + 520; y < cp.y + 1140; y += 90) {
        if (y < y0 - 20 || y > y0 + CHUNK_H + 20) continue;
        R(g, cp.x + 14, y, cp.w - 28, 2, "rgba(255, 190, 100, 0.28)");
        for (let bx = cp.x + 40; bx < cp.x + cp.w - 30; bx += 54) {
          R(g, bx, y - 1, 5, 5, PAL.lampWarm);
          R(g, bx + 1, y, 3, 3, PAL.lampCore);
        }
      }
    }

    // 6. Mesas con sombrillas en Calle de las Pizzas
    PIZZA_TABLES.forEach((pt) => {
      if (pt.x < x0 - 40 || pt.x > x0 + CHUNK_W + 40 || pt.y < y0 - 40 || pt.y > y0 + CHUNK_H + 40) return;
      g.fillStyle = "rgba(0,0,0,0.45)"; g.beginPath(); g.arc(pt.x + 4, pt.y + 6, 22, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#8c2635"; g.beginPath(); g.arc(pt.x, pt.y, 20, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#b83a4b"; g.beginPath(); g.arc(pt.x - 3, pt.y - 3, 14, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f4e6cf"; g.beginPath(); g.arc(pt.x, pt.y, 4, 0, Math.PI * 2); g.fill();
    });

    // 7. Etiquetas de avenidas / hitos
    g.font = "bold 14px monospace";
    g.fillStyle = "rgba(186, 230, 253, 0.58)";
    if (x0 < 920 && x0 + CHUNK_W > 560) g.fillText("AV. AREQUIPA", 698, Math.max(y0 + 30, Math.min(y0 + CHUNK_H - 20, 2040)));
    if (x0 < 2900 && x0 + CHUNK_W > 2660 && y0 < 1080 && y0 + CHUNK_H > 980) g.fillText("PARQUE KENNEDY", 2715, 1020);
    if (x0 < 4820 && x0 + CHUNK_W > 4560 && y0 < 1740 && y0 + CHUNK_H > 1650) {
      g.fillStyle = "rgba(255, 220, 150, 0.85)";
      g.fillText("CALLE DE LAS PIZZAS", 4615, 1695);
    }

    // 8. Interiores de edificios (pisos, muebles, paredes)
    this.buildings.forEach((b) => {
      if (b.x + b.w < x0 || b.x > x0 + CHUNK_W || b.y + b.h < y0 || b.y > y0 + CHUNK_H) return;
      for (let y = b.y; y < b.y + b.h; y += 28) {
        for (let x = b.x; x < b.x + b.w; x += 28) {
          const odd = ((Math.floor((x - b.x) / 28) + Math.floor((y - b.y) / 28)) % 2) === 0;
          let col = odd ? PAL.floorTileA : PAL.floorTileB;
          if (b.floorStyle === "wood") col = odd ? PAL.floorWoodA : PAL.floorWoodB;
          if (b.floorStyle === "church") col = odd ? PAL.floorChurch : "#292536";
          if (b.floorStyle === "pizza") col = odd ? PAL.floorPizzaA : PAL.floorPizzaB;
          R(g, x, y, 28, 28, col);
        }
      }
      if (b.floorStyle === "church") {
        R(g, b.x + b.w / 2 - 28, b.y + 44, 56, b.h - 60, "#5c1f2e");
        R(g, b.x + b.w / 2 - 20, b.y + 44, 40, b.h - 60, "#75283a");
      }
      b.furniture.forEach((f) => {
        R(g, f.x, f.y + 4, f.w, f.h, "rgba(0,0,0,0.45)");
        R(g, f.x, f.y, f.w, f.h, PAL.outline);
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "counter" ? "#4b3838" : (f.kind === "bench" ? "#573b2e" : "#3a4559"));
        R(g, f.x + 2, f.y + 2, f.w - 4, 4, "#755a56");
      });
      b.walls.forEach((w) => {
        R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
        R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, b.style === "church" ? PAL.churchStone : (b.style === "pizza" ? PAL.pizzaBrickHi : PAL.wallMid));
        R(g, w.x + 2, w.y + 2, w.w - 4, 3, PAL.wallHi);
      });
    });

    // 9. Pozos cálidos/fríos de faroles
    LAMP_POSTS.forEach((lp) => {
      if (lp.x < x0 - 110 || lp.x > x0 + CHUNK_W + 110 || lp.y < y0 - 110 || lp.y > y0 + CHUNK_H + 110) return;
      const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 102);
      if (lp.warm) {
        grd.addColorStop(0, "rgba(255, 160, 68, 0.28)");
        grd.addColorStop(0.55, "rgba(242, 94, 82, 0.11)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        grd.addColorStop(0, "rgba(103, 232, 249, 0.24)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
      }
      g.fillStyle = grd;
      g.fillRect(lp.x - 104, lp.y - 104, 208, 208);
    });

    g.restore();
    return c;
  }
}

export function drawBuildingRoof(g, b, cx, cy, alpha) {
  if (alpha <= 0.02) return;
  const rx = Math.round(b.x - cx);
  const ry = Math.round(b.y - cy);
  g.save();
  g.globalAlpha = alpha;
  R(g, rx, ry, b.w, b.h - 46, PAL.roofDeep);
  R(g, rx + 8, ry + 8, b.w - 16, b.h - 62, b.style === "church" ? "#262838" : (b.style === "pizza" ? "#3b232e" : PAL.roofMid));
  R(g, rx, ry, b.w, 5, b.style === "church" ? PAL.churchHi : (b.style === "pizza" ? PAL.wallCoral : PAL.roofEdge));
  R(g, rx, ry + b.h - 51, b.w, 5, b.style === "church" ? PAL.churchHi : PAL.roofEdge);
  R(g, rx, ry, 5, b.h - 46, PAL.roofEdge);
  R(g, rx + b.w - 5, ry, 5, b.h - 46, PAL.roofEdge);
  if (b.style === "church") {
    R(g, rx + b.w / 2 - 5, ry + 70, 10, 110, PAL.churchGold);
    R(g, rx + b.w / 2 - 34, ry + 100, 68, 10, PAL.churchGold);
  }
  g.fillStyle = "rgba(220, 240, 244, 0.78)";
  g.font = "bold 12px monospace";
  g.textAlign = "center";
  g.fillText(b.name.toUpperCase(), rx + b.w / 2, ry + b.h - 68);
  g.textAlign = "left";

  const fy = ry + b.h - 46;
  R(g, rx, fy, b.w, 28, b.style === "church" ? PAL.churchStone : (b.style === "pizza" ? PAL.pizzaBrickA : PAL.wallMid));
  R(g, rx, fy, b.w, 3, PAL.wallHi);
  for (let wx = rx + 26; wx + 32 < rx + b.w - 22; wx += 74) {
    if (b.doors.some((d) => d.side === "south" && wx + 30 > d.x - cx - 10 && wx < d.x - cx + d.w + 10)) continue;
    R(g, wx, fy + 6, 28, 16, PAL.winFrame);
    R(g, wx + 2, fy + 8, 24, 12, b.style === "pizza" || b.style === "church" ? PAL.winWarm : PAL.winGlass);
  }
  g.restore();
}
