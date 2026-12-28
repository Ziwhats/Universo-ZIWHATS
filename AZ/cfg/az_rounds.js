// A-Z · Mapas Multijugador por Rondas:
//  1) La Mansión (3020x1520) — Mapa expandido con 2 habitaciones nuevas (Comedor y Bodega) = 8 zonas!
//  2) Centro Comercial (2400x1520, 2 pisos!) — Obstáculos/barricadas comprables en reemplazo de puertas y escaleras mecánicas entre Piso 1 y Piso 2.
// Todas las armas comprables cuestan mínimo 150 pts.

import { PAL } from "./az_sprites.js?v=20261228a";

export const ROUNDS_W = 3020;
export const ROUNDS_H = 1520;
export const MALL_W = 2400;
export const MALL_H = 1520;

export const MP_MAPS = {
  mansion: { id: "mansion", name: "La mansión", desc: "8 zonas · Puertas comprables", w: ROUNDS_W, h: ROUNDS_H, floors: 1 },
  mall:    { id: "mall",    name: "Centro comercial", desc: "2 pisos · Barricadas despejables", w: MALL_W, h: MALL_H, floors: 2 }
};

// Patio soleado entre dos zonas cerradas (Laboratorio Oeste | Cocina Este)
export const PATIO_RECT = { x: 780, y: 20, w: 720, h: 480 };

// Catálogo de armas (mínimo 150 pts en armas comprables; pistola y cuchillo inicial = 0; mayor calibre = mayor pierce)
export const WEAPON_CATALOG = {
  knife: {
    id: "knife", name: "Cuchillo táctico", price: 0, melee: true, icon: "🔪",
    range: 64, fireCd: 0.34, dmg: 1.7, kb: 28, noise: 44, pierce: 1, color: "#e2e8f0"
  },
  pistol: {
    id: "pistol", name: "Pistola 9mm", price: 0,
    magSize: 8, maxMags: 6, fireCd: 0.2, reloadTime: 1.05,
    dmg: 1, headMult: 2.3, pellets: 1, spread: 0.02, kb: 9, pierce: 1, color: "#67e8f9"
  },
  smg: {
    id: "smg", name: "Subfusil MP", price: 150,
    magSize: 18, maxMags: 6, fireCd: 0.1, reloadTime: 1.25,
    dmg: 1, headMult: 2.1, pellets: 1, spread: 0.06, kb: 7, pierce: 1, color: "#5eead4"
  },
  shotgun: {
    id: "shotgun", name: "Escopeta Táctica", price: 185,
    magSize: 6, maxMags: 5, fireCd: 0.48, reloadTime: 1.45,
    dmg: 1.25, headMult: 2.0, pellets: 5, spread: 0.24, kb: 48, pierce: 2, color: "#fbbf24"
  },
  burst: {
    id: "burst", name: "Carabina M16", price: 205,
    magSize: 21, maxMags: 6, fireCd: 0.11, reloadTime: 1.4,
    dmg: 1.5, headMult: 2.4, pellets: 1, spread: 0.025, kb: 20, pierce: 2, color: "#38bdf8"
  },
  revolver: {
    id: "revolver", name: "Revólver Pesado", price: 225,
    magSize: 6, maxMags: 8, fireCd: 0.36, reloadTime: 1.35,
    dmg: 2.1, headMult: 2.8, pellets: 1, spread: 0.015, kb: 36, pierce: 2, color: "#fda4af"
  },
  autoshot: {
    id: "autoshot", name: "Escopeta Doble", price: 250,
    magSize: 2, maxMags: 8, fireCd: 0.28, reloadTime: 1.25,
    dmg: 1.65, headMult: 2.2, pellets: 8, spread: 0.28, kb: 62, pierce: 3, color: "#fb923c"
  },
  rifle: {
    id: "rifle", name: "Rifle de Asalto", price: 270,
    magSize: 24, maxMags: 7, fireCd: 0.12, reloadTime: 1.5,
    dmg: 1.45, headMult: 2.3, pellets: 1, spread: 0.03, kb: 26, pierce: 2, color: "#a5b4fc"
  },
  sniper: {
    id: "sniper", name: "Francotirador .50", price: 310,
    magSize: 5, maxMags: 6, fireCd: 0.72, reloadTime: 1.65,
    dmg: 4.8, headMult: 3.4, pellets: 1, spread: 0.004, kb: 56, pierce: 5, color: "#f472b6"
  },
  lmg: {
    id: "lmg", name: "Ametralladora Pesada", price: 340,
    magSize: 36, maxMags: 5, fireCd: 0.085, reloadTime: 2.0,
    dmg: 1.3, headMult: 2.0, pellets: 1, spread: 0.075, kb: 18, pierce: 3, color: "#fde047"
  }
};

function makeRng(seed = 1) {
  let a = (Math.floor(Number(seed) || 1) >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function applyAsymmetricExtras(furniture, ammoCrates, candidates, crateCandidates, seed, floorIdx = 0) {
  const rng = makeRng(seed + floorIdx * 7919);
  // Asimetría real: agrega subconjuntos distintos de obstáculos/cobertura y cajas interactuables
  const pool = [...candidates];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const extraCount = Math.min(pool.length, Math.max(4, Math.floor(pool.length * 0.6)));
  for (let i = 0; i < extraCount; i++) {
    const item = pool[i];
    const jx = Math.round((rng() - 0.5) * 26);
    const jy = Math.round((rng() - 0.5) * 20);
    furniture.push({ x: item.x + jx, y: item.y + jy, w: item.w, h: item.h, kind: item.kind });
  }
  const cPool = [...crateCandidates];
  for (let i = cPool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cPool[i], cPool[j]] = [cPool[j], cPool[i]];
  }
  const addCrates = Math.min(cPool.length, 3);
  for (let i = 0; i < addCrates; i++) ammoCrates.push({ ...cPool[i] });
}
function assignAsymmetricRubble(doors, seed, minRubble = 4) {
  const rng = makeRng(seed * 31 + 17);
  const idxs = doors.map((_, i) => i);
  for (let i = idxs.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
  }
  const target = Math.min(doors.length, Math.max(minRubble, Math.ceil(doors.length * 0.58)));
  for (let k = 0; k < target; k++) {
    const d = doors[idxs[k]];
    d.kind = "rubble";
    d.cost = 0;
    d.digProg = 0;
    d.digDur = 5.0; // 5s solo · 2.5s si otro jugador ayuda!
    if (!d.name.startsWith("Escombros")) d.name = `Escombros · ${d.name.replace(/^(Barricada|Escombros)\s*/i, "")}`;
  }
}

function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Gradación fría + charcos de luz (referencias: ambiente frío, lámparas puntuales, suciedad)
function applyColdInteriorGrade(g, w, h, seed, pools = []) {
  const rng = makeRng(seed * 31 + 7);
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2];
    const l = r * 0.3 + gg * 0.59 + b * 0.11;
    const n = ((i * 2654435761) >>> 24) / 255 - 0.5;
    d[i] = Math.max(0, Math.min(255, (r * 0.58 + l * 0.42) * 0.84 + n * 7));
    d[i + 1] = Math.max(0, Math.min(255, (gg * 0.58 + l * 0.42) * 0.93 + n * 7));
    d[i + 2] = Math.max(0, Math.min(255, (b * 0.58 + l * 0.42) * 1.06 + 4 + n * 7));
  }
  g.putImageData(img, 0, 0);
  g.save();
  // Manchas de humedad y suciedad
  for (let k = 0; k < Math.floor((w * h) / 26000); k++) {
    const sx = rng() * w, sy = rng() * h, sr = 10 + rng() * 34;
    const sg = g.createRadialGradient(sx, sy, 1, sx, sy, sr);
    sg.addColorStop(0, "rgba(8, 12, 16, 0.32)");
    sg.addColorStop(1, "rgba(8, 12, 16, 0)");
    g.fillStyle = sg;
    g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
  }
  // Charcos de luz de techo
  g.globalCompositeOperation = "lighter";
  pools.forEach((p) => {
    const rad = p.r || 150;
    const lg = g.createRadialGradient(p.x, p.y, 6, p.x, p.y, rad);
    const col = p.warm ? "255, 190, 120" : "150, 205, 235";
    lg.addColorStop(0, `rgba(${col}, ${p.warm ? 0.2 : 0.17})`);
    lg.addColorStop(0.55, `rgba(${col}, 0.06)`);
    lg.addColorStop(1, `rgba(${col}, 0)`);
    g.fillStyle = lg;
    g.fillRect(p.x - rad, p.y - rad, rad * 2, rad * 2);
  });
  g.restore();
}

// ============================================================
// MAPA 1: LA MANSIÓN (3020x1520 · 8 HABITACIONES)
// ============================================================
export function createRoundsHouse(seed = 1) {
  const wt = 20;
  // Todas las aberturas de puerta miden 116px de ancho y están centradas lejos de esquinas!
  const walls = [
    // Exterior
    { x: 0, y: 0, w: ROUNDS_W, h: wt },
    { x: 0, y: ROUNDS_H - wt, w: ROUNDS_W, h: wt },
    { x: 0, y: 0, w: wt, h: ROUNDS_H },
    { x: ROUNDS_W - wt, y: 0, w: wt, h: ROUNDS_H },

    // Pared vertical Oeste x = 760 (Laboratorio / Biblioteca | Patio / Sala Central)
    { x: 760, y: 20, w: wt, h: 182 },     // y: 20..202
    // [d_pat_lab: y 202..318 (116px)]
    { x: 760, y: 318, w: wt, h: 634 },    // y: 318..952
    // [d_biblio: y 952..1068 (116px)]
    { x: 760, y: 1068, w: wt, h: 432 },   // y: 1068..1500

    // Pared vertical Centro-Este x = 1500 (Patio / Sala Central | Cocina / Garaje)
    { x: 1500, y: 20, w: wt, h: 182 },    // y: 20..202
    // [d_pat_coc: y 202..318 (116px)]
    { x: 1500, y: 318, w: wt, h: 634 },   // y: 318..952
    // [d_garaje: y 952..1068 (116px)]
    { x: 1500, y: 1068, w: wt, h: 432 },  // y: 1068..1500

    // Pared vertical Extremo Este x = 2240 (Cocina / Garaje | Comedor / Bodega) — ¡2 NUEVAS HABITACIONES!
    { x: 2240, y: 20, w: wt, h: 182 },    // y: 20..202
    // [d_comedor: y 202..318 (116px)]
    { x: 2240, y: 318, w: wt, h: 634 },   // y: 318..952
    // [d_bodega: y 952..1068 (116px)]
    { x: 2240, y: 1068, w: wt, h: 432 },  // y: 1068..1500

    // Pared horizontal y = 500 (Norte | Sur)
    { x: 20, y: 500, w: 312, h: wt },     // x: 20..332
    // [d_lab: x 332..448 (116px)]
    { x: 448, y: 500, w: 312, h: wt },    // x: 448..760
    // Muro acristalado entre Sala Central y el Patio Soleado
    { x: 780, y: 500, w: 720, h: wt },    // x: 780..1500
    { x: 1520, y: 500, w: 312, h: wt },   // x: 1520..1832
    // [d_cocina: x 1832..1948 (116px)]
    { x: 1948, y: 500, w: 292, h: wt },   // x: 1948..2240
    { x: 2260, y: 500, w: 312, h: wt },   // x: 2260..2572
    // [d_com_bod: x 2572..2688 (116px)]
    { x: 2688, y: 500, w: 312, h: wt }    // x: 2688..3000
  ];

  // Puertas comprables (precios escalan hasta 350 pts con syncDoorCosts)
  const doors = [
    { id: "d_biblio",  name: "Biblioteca",  x: 760,  y: 952,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_garaje",  name: "Garaje",      x: 1500, y: 952,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_lab",     name: "Laboratorio", x: 332,  y: 500,  w: 116, h: wt,  cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_cocina",  name: "Cocina",      x: 1832, y: 500,  w: 116, h: wt,  cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_pat_lab", name: "Patio",       x: 760,  y: 202,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_pat_coc", name: "Patio",       x: 1500, y: 202,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_comedor", name: "Comedor",     x: 2240, y: 202,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_bodega",  name: "Bodega",      x: 2240, y: 952,  w: wt,  h: 116, cost: 75, open: false, locked: true, kind: "door", floor: 0 },
    { id: "d_com_bod", name: "Bodega",      x: 2572, y: 500,  w: 116, h: wt,  cost: 75, open: false, locked: true, kind: "door", floor: 0 }
  ];

  // Armas como hologramas flotantes mirando hacia la pantalla
  const wallWeapons = [
    { id: "ww_smg",      weaponId: "smg",      x: 1140, y: 556,  floor: 0 }, // Sala Central
    { id: "ww_burst",    weaponId: "burst",    x: 960,  y: 1440, floor: 0 }, // Sala Central Sur
    { id: "ww_shotgun",  weaponId: "shotgun",  x: 380,  y: 1440, floor: 0 }, // Biblioteca Sur
    { id: "ww_autoshot", weaponId: "autoshot", x: 1890, y: 620,  floor: 0 }, // Garaje Norte
    { id: "ww_revolver", weaponId: "revolver", x: 1890, y: 1440, floor: 0 }, // Garaje Sur
    { id: "ww_rifle",    weaponId: "rifle",    x: 1140, y: 78,   floor: 0 }, // Patio Soleado
    { id: "ww_sniper",   weaponId: "sniper",   x: 2090, y: 78,   floor: 0 }, // Cocina
    { id: "ww_rev_lab",  weaponId: "revolver", x: 200,  y: 78,   floor: 0 }, // Laboratorio
    { id: "ww_smg_com",  weaponId: "smg",      x: 2820, y: 78,   floor: 0 }, // Comedor
    { id: "ww_lmg_bod",  weaponId: "lmg",      x: 2820, y: 1440, floor: 0 }  // Bodega
  ];

  const furniture = [
    // SALA CENTRAL
    { x: 1020, y: 840,  w: 240, h: 48,  kind: "sofa" },
    { x: 1065, y: 926,  w: 150, h: 44,  kind: "table" },
    { x: 845,  y: 1210, w: 72,  h: 56,  kind: "crates" },
    { x: 1365, y: 1210, w: 72,  h: 56,  kind: "crates" },
    { x: 860,  y: 660,  w: 44,  h: 44,  kind: "planter" },
    { x: 1375, y: 660,  w: 44,  h: 44,  kind: "planter" },
    { x: 1085, y: 1265, w: 110, h: 42,  kind: "bench" },

    // BIBLIOTECA
    { x: 135,  y: 720,  w: 165, h: 42,  kind: "bookshelf" },
    { x: 465,  y: 720,  w: 150, h: 42,  kind: "bookshelf" },
    { x: 135,  y: 1140, w: 165, h: 42,  kind: "bookshelf" },
    { x: 465,  y: 1140, w: 150, h: 42,  kind: "bookshelf" },
    { x: 325,  y: 935,  w: 120, h: 58,  kind: "desk" },
    { x: 85,   y: 935,  w: 48,  h: 48,  kind: "crates" },

    // GARAJE
    { x: 1790, y: 780,  w: 220, h: 98,  kind: "car" },
    { x: 1640, y: 1210, w: 68,  h: 68,  kind: "tires" },
    { x: 2050, y: 1210, w: 140, h: 44,  kind: "workbench" },
    { x: 1840, y: 1150, w: 72,  h: 54,  kind: "crates" },
    { x: 2080, y: 760,  w: 62,  h: 62,  kind: "tires" },

    // LABORATORIO
    { x: 110,  y: 155,  w: 76,  h: 48,  kind: "tank" },
    { x: 540,  y: 155,  w: 76,  h: 48,  kind: "tank" },
    { x: 295,  y: 265,  w: 170, h: 44,  kind: "console" },
    { x: 110,  y: 360,  w: 96,  h: 40,  kind: "crates" },

    // COCINA
    { x: 1670, y: 160,  w: 110, h: 44,  kind: "counter" },
    { x: 1840, y: 120,  w: 130, h: 42,  kind: "stove" },
    { x: 2090, y: 150,  w: 76,  h: 64,  kind: "fridge" },
    { x: 1940, y: 295,  w: 150, h: 54,  kind: "table" },

    // PATIO SOLEADO
    { x: 1085, y: 215,  w: 110, h: 110, kind: "fountain" },
    { x: 870,  y: 120,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 1315, y: 120,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 880,  y: 380,  w: 44,  h: 44,  kind: "planter" },
    { x: 1355, y: 380,  w: 44,  h: 44,  kind: "planter" },

    // COMEDOR (Nueva habitación Noreste!)
    { x: 2450, y: 205,  w: 320, h: 66,  kind: "table" },
    { x: 2340, y: 90,   w: 130, h: 38,  kind: "counter" },
    { x: 2820, y: 365,  w: 66,  h: 66,  kind: "planter" },
    { x: 2340, y: 365,  w: 66,  h: 42,  kind: "bench" },

    // BODEGA (Nueva habitación Sureste!)
    { x: 2400, y: 740,  w: 160, h: 44,  kind: "bookshelf" },
    { x: 2740, y: 740,  w: 160, h: 44,  kind: "bookshelf" },
    { x: 2400, y: 1160, w: 160, h: 44,  kind: "bookshelf" },
    { x: 2740, y: 1160, w: 160, h: 44,  kind: "bookshelf" },
    { x: 2560, y: 935,  w: 96,  h: 60,  kind: "crates" },
    { x: 2840, y: 940,  w: 62,  h: 62,  kind: "tires" },

    // OBJETOS EXTRA ININTERACTUABLES (cobertura y ambiente en todas las salas)
    { x: 840,  y: 1090, w: 46,  h: 46,  kind: "barrel" },
    { x: 1390, y: 1090, w: 46,  h: 46,  kind: "barrel" },
    { x: 960,  y: 660,  w: 58,  h: 42,  kind: "cabinet" },
    { x: 1265, y: 660,  w: 58,  h: 42,  kind: "cabinet" },
    { x: 145,  y: 600,  w: 54,  h: 42,  kind: "statue" },
    { x: 580,  y: 1310, w: 72,  h: 48,  kind: "pallet" },
    { x: 1590, y: 610,  w: 52,  h: 52,  kind: "barrel" },
    { x: 2070, y: 1060, w: 48,  h: 48,  kind: "barrel" },
    { x: 1630, y: 980,  w: 72,  h: 44,  kind: "pallet" },
    { x: 400,  y: 150,  w: 96,  h: 42,  kind: "gurney" },
    { x: 640,  y: 350,  w: 56,  h: 46,  kind: "cabinet" },
    { x: 1610, y: 340,  w: 56,  h: 56,  kind: "vending" },
    { x: 2080, y: 380,  w: 64,  h: 42,  kind: "crates" },
    { x: 2640, y: 105,  w: 68,  h: 42,  kind: "cabinet" },
    { x: 2820, y: 200,  w: 62,  h: 48,  kind: "statue" },
    { x: 2340, y: 620,  w: 68,  h: 44,  kind: "pallet" },
    { x: 2780, y: 620,  w: 48,  h: 48,  kind: "barrel" },
    { x: 2420, y: 1290, w: 92,  h: 48,  kind: "pallet" },
    { x: 1110, y: 365,  w: 60,  h: 42,  kind: "statue" }
  ];

  // EXACTAMENTE 2 entradas/ventanas exteriores por habitación (inaccesibles al jugador)
  const windows = [
    // central (Sala Central — abierta desde el inicio)
    { id: "mw_s_cen1", room: "central", x: 960,  y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1008, outY: 1584, inX: 1008, inY: 1440 },
    { id: "mw_s_cen2", room: "central", x: 1250, y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1298, outY: 1584, inX: 1298, inY: 1440 },
    // biblio (Biblioteca)
    { id: "mw_w_bib1", room: "biblio",  x: 0,    y: 780,  w: wt, h: 96, side: "west",  floor: 0, outX: -64,  outY: 828,  inX: 64,   inY: 828  },
    { id: "mw_w_bib2", room: "biblio",  x: 0,    y: 1220, w: wt, h: 96, side: "west",  floor: 0, outX: -64,  outY: 1268, inX: 64,   inY: 1268 },
    // garaje (Garaje)
    { id: "mw_s_gar1", room: "garaje",  x: 1680, y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1728, outY: 1584, inX: 1728, inY: 1440 },
    { id: "mw_s_gar2", room: "garaje",  x: 2020, y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 2068, outY: 1584, inX: 2068, inY: 1440 },
    // lab (Laboratorio)
    { id: "mw_n_lab",  room: "lab",     x: 340,  y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 388,  outY: -64,  inX: 388,  inY: 64   },
    { id: "mw_w_lab",  room: "lab",     x: 0,    y: 250,  w: wt, h: 96, side: "west",  floor: 0, outX: -64,  outY: 298,  inX: 64,   inY: 298  },
    // patio (Patio Soleado)
    { id: "mw_n_pat1", room: "patio",   x: 920,  y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 968,  outY: -64,  inX: 968,  inY: 64   },
    { id: "mw_n_pat2", room: "patio",   x: 1260, y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 1308, outY: -64,  inX: 1308, inY: 64   },
    // cocina (Cocina)
    { id: "mw_n_coc1", room: "cocina",  x: 1640, y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 1688, outY: -64,  inX: 1688, inY: 64   },
    { id: "mw_n_coc2", room: "cocina",  x: 1940, y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 1988, outY: -64,  inX: 1988, inY: 64   },
    // comedor (Comedor)
    { id: "mw_n_com",  room: "comedor", x: 2520, y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 2568, outY: -64,  inX: 2568, inY: 64   },
    { id: "mw_e_com",  room: "comedor", x: 3000, y: 250,  w: wt, h: 96, side: "east",  floor: 0, outX: 3084, outY: 298,  inX: 2940, inY: 298  },
    // bodega (Bodega)
    { id: "mw_e_bod1", room: "bodega",  x: 3000, y: 780,  w: wt, h: 96, side: "east",  floor: 0, outX: 3084, outY: 828,  inX: 2940, inY: 828  },
    { id: "mw_e_bod2", room: "bodega",  x: 3000, y: 1220, w: wt, h: 96, side: "east",  floor: 0, outX: 3084, outY: 1268, inX: 2940, inY: 1268 }
  ];

  // Cajas de munición rebuscables en multijugador (se regeneran cada 45s)
  const ammoCrates = [
    { id: "ac_cen", name: "Caja táctica · Sala",   x: 1140, y: 735,  floor: 0, cd: 0, maxCd: 45 },
    { id: "ac_bib", name: "Estante · Biblioteca",  x: 185,  y: 1325, floor: 0, cd: 0, maxCd: 45 },
    { id: "ac_gar", name: "Caja · Garaje",         x: 2020, y: 635,  floor: 0, cd: 0, maxCd: 45 },
    { id: "ac_lab", name: "Suministros · Lab",     x: 375,  y: 410,  floor: 0, cd: 0, maxCd: 45 },
    { id: "ac_coc", name: "Alacena · Cocina",      x: 1740, y: 280,  floor: 0, cd: 0, maxCd: 45 },
    { id: "ac_bod", name: "Caja militar · Bodega", x: 2630, y: 1340, floor: 0, cd: 0, maxCd: 45 }
  ];

  const decor = [
    { room: "sala",    x: 970,  y: 785,  w: 340, h: 240, kind: "rug", c1: "#4c2230", c2: "#7a3b4c" },
    { room: "biblio",  x: 240,  y: 860,  w: 290, h: 210, kind: "rug", c1: "#2d3b54", c2: "#506a8a" },
    { room: "comedor", x: 2410, y: 165,  w: 400, h: 150, kind: "rug", c1: "#5c2734", c2: "#9d4b5e" },
    { room: "garaje",  x: 1750, y: 740,  w: 300, h: 180, kind: "bay" },
    { room: "bodega",  x: 2500, y: 890,  w: 210, h: 150, kind: "hazard" },
    { room: "lab",     x: 240,  y: 230,  w: 280, h: 115, kind: "hazard" }
  ];

  const spawns = [
    { x: 220, y: 1200, floor: 0 }, { x: 420, y: 1380, floor: 0 },
    { x: 1140, y: 1410, floor: 0 }, { x: 1940, y: 1380, floor: 0 },
    { x: 180, y: 120, floor: 0 }, { x: 1900, y: 200, floor: 0 },
    { x: 940, y: 180, floor: 0 }, { x: 1380, y: 180, floor: 0 },
    { x: 2840, y: 220, floor: 0 }, { x: 2860, y: 1300, floor: 0 },
    { x: 2420, y: 1320, floor: 0 }, { x: 2640, y: 660, floor: 0 }
  ];

  const doorLinks = {
    d_biblio:  ["biblio", "central"],
    d_garaje:  ["garaje", "central"],
    d_lab:     ["lab", "biblio"],
    d_cocina:  ["cocina", "garaje"],
    d_pat_lab: ["lab", "patio"],
    d_pat_coc: ["patio", "cocina"],
    d_comedor: ["cocina", "comedor"],
    d_bodega:  ["garaje", "bodega"],
    d_com_bod: ["comedor", "bodega"]
  };

  // Variación asimétrica de mazmorra: escombros excavables + obstáculos extra + cajas interactuables!
  assignAsymmetricRubble(doors, seed, 5);
  applyAsymmetricExtras(
    furniture,
    ammoCrates,
    [
      { x: 915,  y: 745,  w: 56, h: 40, kind: "crates" },
      { x: 1315, y: 985,  w: 54, h: 44, kind: "barrel" },
      { x: 250,  y: 1280, w: 62, h: 42, kind: "pallet" },
      { x: 560,  y: 830,  w: 52, h: 42, kind: "cabinet" },
      { x: 1710, y: 1090, w: 64, h: 44, kind: "pallet" },
      { x: 2070, y: 890,  w: 50, h: 46, kind: "barrel" },
      { x: 260,  y: 350,  w: 54, h: 40, kind: "gurney" },
      { x: 1780, y: 360,  w: 58, h: 44, kind: "vending" },
      { x: 2540, y: 365,  w: 60, h: 44, kind: "crates" },
      { x: 2680, y: 1060, w: 56, h: 46, kind: "barrel" },
      { x: 970,  y: 250,  w: 46, h: 46, kind: "planter" }
    ],
    [
      { id: "ac_ex_cen2", name: "Botiquín vacío · Sala",   x: 1365, y: 1330, floor: 0, cd: 0, maxCd: 42 },
      { id: "ac_ex_bib2", name: "Cajón · Biblioteca",      x: 565,  y: 1215, floor: 0, cd: 0, maxCd: 42 },
      { id: "ac_ex_gar2", name: "Taquilla · Garaje",       x: 1625, y: 825,  floor: 0, cd: 0, maxCd: 42 },
      { id: "ac_ex_com",  name: "Despensa · Comedor",      x: 2495, y: 115,  floor: 0, cd: 0, maxCd: 42 },
      { id: "ac_ex_pat",  name: "Maletín · Patio",         x: 1235, y: 360,  floor: 0, cd: 0, maxCd: 42 }
    ],
    seed,
    0
  );

  return {
    mapId: "mansion",
    seed,
    name: "La mansión",
    w: ROUNDS_W,
    h: ROUNDS_H,
    wt,
    walls,
    doors,
    windows,
    ammoCrates,
    wallWeapons,
    furniture,
    decor,
    spawns,
    doorLinks,
    escalators: [],
    patioRect: PATIO_RECT
  };
}

export function drawRoundsFurnitureItem(g, f) {
  {
    R(g, f.x + 5, f.y + 7, f.w, f.h, "rgba(0,0,0,0.42)");
    R(g, f.x, f.y, f.w, f.h, PAL.outline);
    switch (f.kind) {
      case "tank":
        R(g, f.x + 3, f.y + 3, f.w - 6, f.h - 6, "#0d3522");
        R(g, f.x + 8, f.y + 8, f.w - 16, f.h - 16, "#22c55e");
        R(g, f.x + 12, f.y + 10, 6, f.h - 20, "#bbf7d0");
        break;
      case "console":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#1e293b");
        R(g, f.x + 8, f.y + 7, 42, 18, "#0ea5e9");
        R(g, f.x + 58, f.y + 7, 48, 18, "#22c55e");
        R(g, f.x + 114, f.y + 7, 44, 18, "#38bdf8");
        break;
      case "bookshelf":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#4b2e21");
        R(g, f.x + 2, f.y + 2, f.w - 4, 8, "#6f4432");
        for (let bx = f.x + 8; bx < f.x + f.w - 10; bx += 11) {
          const cols = ["#dc2626", "#2563eb", "#ca8a04", "#16a34a", "#9333ea"];
          R(g, bx, f.y + 12, 8, f.h - 16, cols[Math.floor(bx) % cols.length]);
        }
        break;
      case "sofa":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#5c2734");
        R(g, f.x + 6, f.y + 4, f.w - 12, 12, "#8c3c4e");
        R(g, f.x + 14, f.y + 18, 68, 22, "#733141");
        R(g, f.x + 86, f.y + 18, 68, 22, "#733141");
        R(g, f.x + 158, f.y + 18, 68, 22, "#733141");
        break;
      case "car":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#28516b");
        R(g, f.x + 6, f.y + 8, f.w - 12, f.h - 16, "#3b7699");
        R(g, f.x + 48, f.y + 12, 118, f.h - 24, "#1e293b");
        R(g, f.x + 56, f.y + 16, 98, f.h - 32, "#334155");
        R(g, f.x + f.w - 6, f.y + 14, 5, 16, "#fef08a");
        R(g, f.x + f.w - 6, f.y + f.h - 30, 5, 16, "#fef08a");
        R(g, f.x + 24, f.y - 4, 28, 8, "#111827");
        R(g, f.x + f.w - 52, f.y - 4, 28, 8, "#111827");
        R(g, f.x + 24, f.y + f.h - 4, 28, 8, "#111827");
        R(g, f.x + f.w - 52, f.y + f.h - 4, 28, 8, "#111827");
        break;
      case "tires":
        g.fillStyle = "#111827";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 2 - 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#374151";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 3.4, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#090b16";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 6, 0, Math.PI * 2); g.fill();
        break;
      case "crates":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#7a5333");
        R(g, f.x + 6, f.y + 6, f.w - 12, f.h - 12, "#9c6b43");
        R(g, f.x + 6, f.y + f.h / 2 - 2, f.w - 12, 4, "#5c3d24");
        break;
      case "planter":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#854d35");
        g.fillStyle = "#16a34a";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 2 - 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#4ade80";
        g.beginPath(); g.arc(f.x + f.w / 2 - 3, f.y + f.h / 2 - 4, f.w / 3.8, 0, Math.PI * 2); g.fill();
        break;
      case "fountain":
        g.fillStyle = "#d6d3d1";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#0ea5e9";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 2 - 10, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#7dd3fc";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, f.w / 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#f0f9ff";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, 10, 0, Math.PI * 2); g.fill();
        break;
      case "parkbench":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#92400e");
        R(g, f.x + 4, f.y + 6, f.w - 8, 6, "#d97706");
        R(g, f.x + 4, f.y + 18, f.w - 8, 6, "#d97706");
        break;
      case "stove":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#334155");
        [24, 62, 98].forEach((ox) => {
          g.fillStyle = "#0f172a";
          g.beginPath(); g.arc(f.x + ox, f.y + 20, 10, 0, Math.PI * 2); g.fill();
        });
        break;
      case "fridge":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#cbd5e1");
        R(g, f.x + 6, f.y + 6, f.w - 12, 10, "#f1f5f9");
        break;
      case "kiosk":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#0f172a");
        R(g, f.x + 6, f.y + 6, f.w - 12, f.h - 12, "#0284c7");
        R(g, f.x + 12, f.y + 10, f.w - 24, 8, "#7dd3fc");
        break;
      case "arcade":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#312e81");
        for (let ax = f.x + 8; ax < f.x + f.w - 14; ax += 26) {
          R(g, ax, f.y + 6, 18, 16, "#22d3ee");
          R(g, ax + 3, f.y + 24, 12, 6, "#f472b6");
        }
        break;
      case "cinema_row":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#450a0a");
        for (let cx = f.x + 6; cx < f.x + f.w - 10; cx += 22) {
          R(g, cx, f.y + 5, 16, f.h - 10, "#991b1b");
          R(g, cx + 2, f.y + 7, 12, 5, "#ef4444");
        }
        break;
      case "display":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#1e293b");
        R(g, f.x + 6, f.y + 6, f.w - 12, f.h - 12, "#475569");
        R(g, f.x + 10, f.y + 9, f.w - 20, 6, "#a5b4fc");
        break;
      case "railing":
        R(g, f.x + 1, f.y + 1, f.w - 2, f.h - 2, "#38bdf8");
        R(g, f.x + 3, f.y + 3, f.w - 6, f.h - 6, "#0c4a6e");
        break;
      case "barrel":
        g.fillStyle = "#451a03";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h) / 2 - 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#b45309";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h) / 2 - 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#78350f";
        g.beginPath(); g.arc(f.x + f.w / 2, f.y + f.h / 2, Math.min(f.w, f.h) / 4, 0, Math.PI * 2); g.fill();
        break;
      case "cabinet":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#334155");
        R(g, f.x + 5, f.y + 5, f.w - 10, 10, "#475569");
        R(g, f.x + 10, f.y + 20, f.w - 20, 4, "#94a3b8");
        R(g, f.x + 10, f.y + 30, f.w - 20, 4, "#94a3b8");
        break;
      case "statue":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#64748b");
        R(g, f.x + 8, f.y + 6, f.w - 16, f.h - 12, "#cbd5e1");
        R(g, f.x + 14, f.y + 10, f.w - 28, f.h - 20, "#f1f5f9");
        break;
      case "pallet":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#713f12");
        for (let py = f.y + 5; py < f.y + f.h - 5; py += 10) R(g, f.x + 4, py, f.w - 8, 6, "#a16207");
        break;
      case "gurney":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#475569");
        R(g, f.x + 6, f.y + 5, f.w - 12, f.h - 10, "#e2e8f0");
        R(g, f.x + 8, f.y + 7, 20, f.h - 14, "#93c5fd");
        break;
      case "vending":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#1e293b");
        R(g, f.x + 6, f.y + 6, f.w - 18, f.h - 16, "#0284c7");
        R(g, f.x + 10, f.y + 10, 8, 8, "#f43f5e");
        R(g, f.x + 22, f.y + 10, 8, 8, "#facc15");
        R(g, f.x + 10, f.y + 22, 8, 8, "#4ade80");
        R(g, f.x + 22, f.y + 22, 8, 8, "#38bdf8");
        R(g, f.x + f.w - 10, f.y + 12, 6, 18, "#94a3b8");
        break;
      case "cash_reg":
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, "#1e293b");
        R(g, f.x + 6, f.y + 6, f.w - 12, f.h - 12, "#475569");
        R(g, f.x + 12, f.y + 9, 20, 12, "#22c55e");
        break;
      default:
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "table" || f.kind === "desk" || f.kind === "bench" ? "#5a3c32" : "#3a4559");
        R(g, f.x + 2, f.y + 2, f.w - 4, 5, "#876558");
    }
    R(g, f.x + 1, f.y + 1, f.w - 2, f.h - 2, "rgba(22, 34, 48, 0.32)");
    R(g, f.x + 1, f.y + 1, f.w - 2, 1, "rgba(170, 210, 230, 0.22)");
  }
}

function drawExteriorWindowFrames(g, windows, floorIdx = 0) {
  if (!windows || !windows.length) return;
  windows.forEach((wn) => {
    if ((wn.floor || 0) !== floorIdx) return;
    // Luz fría de luna entrando desde el exterior
    const cx = wn.x + wn.w / 2, cy = wn.y + wn.h / 2;
    const lg = g.createRadialGradient(cx, cy, 4, cx, cy, 78);
    lg.addColorStop(0, "rgba(125, 211, 252, 0.28)");
    lg.addColorStop(1, "rgba(125, 211, 252, 0)");
    g.fillStyle = lg;
    g.fillRect(cx - 80, cy - 80, 160, 160);
    // Marco oscuro de ventana con tablones / cristal roto
    R(g, wn.x - 1, wn.y - 1, wn.w + 2, wn.h + 2, "#0f172a");
    R(g, wn.x + 2, wn.y + 2, wn.w - 4, wn.h - 4, "#38bdf8");
    R(g, wn.x + 4, wn.y + 4, wn.w - 8, wn.h - 8, "#0c4a6e");
    if (wn.w > wn.h) {
      for (let bx = wn.x + 12; bx < wn.x + wn.w - 8; bx += 22) R(g, bx, wn.y + 2, 4, wn.h - 4, "#78350f");
    } else {
      for (let by = wn.y + 12; by < wn.y + wn.h - 8; by += 22) R(g, wn.x + 2, by, wn.w - 4, 4, "#78350f");
    }
  });
}

export function buildRoundsHouseCanvas(house) {
  const c = document.createElement("canvas");
  c.width = house.w;
  c.height = house.h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;

  const paintRoom = (x, y, w, h, a, b, label, lblCol = "rgba(180, 224, 218, 0.25)") => {
    for (let py = y; py < y + h; py += 36) {
      for (let px = x; px < x + w; px += 36) {
        const odd = (((px - x) / 36 + (py - y) / 36) & 1) === 0;
        R(g, px, py, 36, 36, odd ? a : b);
      }
    }
    g.font = "bold 16px monospace";
    g.fillStyle = lblCol;
    g.textAlign = "center";
    g.fillText(label, x + w / 2, y + 36);
    g.textAlign = "left";
  };

  paintRoom(20,   20,  740, 480, "#19332b", "#142721", "LABORATORIO");
  paintRoom(1520, 20,  720, 480, "#2c3c44", "#212e35", "COCINA");
  paintRoom(2260, 20,  740, 480, "#3b232a", "#2e1a20", "COMEDOR");
  paintRoom(20,   520, 740, 980, "#382624", "#2b1d1b", "BIBLIOTECA");
  paintRoom(780,  520, 720, 980, "#2c2838", "#221e2c", "SALA CENTRAL");
  paintRoom(1520, 520, 720, 980, "#262d38", "#1d222b", "GARAJE");
  paintRoom(2260, 520, 740, 980, "#2d2821", "#231e18", "BODEGA");

  // PATIO SOLEADO
  const P = PATIO_RECT;
  for (let py = P.y; py < P.y + P.h; py += 24) {
    for (let px = P.x; px < P.x + P.w; px += 24) {
      const odd = (((px - P.x) / 24 + (py - P.y) / 24) & 1) === 0;
      R(g, px, py, 24, 24, odd ? "#4ea84f" : "#3f9142");
    }
  }
  R(g, P.x, 224, P.w, 72, "#d8a875");
  R(g, P.x, 232, P.w, 56, "#e6be8a");
  R(g, 1104, P.y, 72, P.h, "#d8a875");
  R(g, 1112, P.y, 56, P.h, "#e6be8a");
  const flowerCols = ["#fb7185", "#fde047", "#fb923c", "#e879f9", "#fef08a"];
  for (let i = 0; i < 48; i++) {
    const fx = P.x + 28 + ((i * 151) % (P.w - 56));
    const fy = P.y + 38 + ((i * 97) % (P.h - 76));
    if (fx > 1070 && fx < 1210) continue;
    if (fy > 205 && fy < 315) continue;
    R(g, fx - 2, fy + 2, 8, 5, "#256d34");
    R(g, fx, fy, 4, 4, flowerCols[i % flowerCols.length]);
    R(g, fx + 1, fy + 1, 2, 2, "#fff");
  }
  g.save();
  g.fillStyle = "rgba(255, 241, 168, 0.16)";
  for (let b = 0; b < 4; b++) {
    const bx = P.x + 60 + b * 175;
    g.beginPath();
    g.moveTo(bx, P.y); g.lineTo(bx + 78, P.y); g.lineTo(bx - 42, P.y + P.h); g.lineTo(bx - 120, P.y + P.h);
    g.closePath(); g.fill();
  }
  g.restore();
  g.font = "bold 16px monospace";
  g.fillStyle = "rgba(255, 250, 210, 0.72)";
  g.textAlign = "center";
  g.fillText("PATIO SOLEADO", P.x + P.w / 2, P.y + 36);
  g.textAlign = "left";

  house.decor.forEach((d) => {
    if (d.kind === "rug") {
      R(g, d.x, d.y, d.w, d.h, d.c1);
      R(g, d.x + 8, d.y + 8, d.w - 16, d.h - 16, d.c2);
      R(g, d.x + 18, d.y + 18, d.w - 36, d.h - 36, d.c1);
    } else if (d.kind === "bay") {
      g.strokeStyle = "rgba(250, 204, 21, 0.35)"; g.lineWidth = 4; g.strokeRect(d.x, d.y, d.w, d.h);
    } else if (d.kind === "hazard") {
      for (let hx = d.x; hx < d.x + d.w; hx += 24) {
        R(g, hx, d.y, 12, 8, "#eab308"); R(g, hx + 12, d.y, 12, 8, "#18181b");
      }
    }
  });

  // Muebles/obstáculos se dibujan dinámicamente en az.js solo dentro del cono de visión (estilo Darkwood)

  house.walls.forEach((w) => {
    R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
    R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, PAL.wallMid);
    R(g, w.x + 2, w.y + 2, w.w - 4, 3, PAL.wallHi);
  });
  drawExteriorWindowFrames(g, house.windows, 0);

  for (let wx = 860; wx <= 1320; wx += 150) {
    R(g, wx, 502, 104, 16, "#fef08a");
    R(g, wx + 4, 504, 96, 12, "#86efac");
  }
  applyColdInteriorGrade(g, c.width, c.height, house.seed || 1, [
    { x: 390, y: 260, r: 190 }, { x: 1880, y: 260, r: 180, warm: true }, { x: 2630, y: 260, r: 190, warm: true },
    { x: 390, y: 1010, r: 230, warm: true }, { x: 1140, y: 1010, r: 240 }, { x: 1880, y: 1010, r: 220 },
    { x: 2630, y: 1010, r: 200, warm: true }, { x: 1140, y: 260, r: 260, warm: true },
  ]);
  return c;
}

// ============================================================
// MAPA 2: CENTRO COMERCIAL (2400x1520 · 2 PISOS · BARRICADAS)
// ============================================================
export function createMallMap(seed = 1) {
  const wt = 20;
  // Escaladores/escaleras mecánicas conectan Piso 1 <-> Piso 2 en los mismos coords!
  const escalators = [
    { id: "esc_w", x: 160,  y: 660, w: 96, h: 160, label: "ESCALERA OESTE" },
    { id: "esc_e", x: 2144, y: 660, w: 96, h: 160, label: "ESCALERA ESTE" }
  ];

  // --- PISO 1: PLANTA BAJA (Plaza, Patio de Comidas, Supermercado, Farmacia) ---
  const f0Walls = [
    { x: 0, y: 0, w: MALL_W, h: wt },
    { x: 0, y: MALL_H - wt, w: MALL_W, h: wt },
    { x: 0, y: 0, w: wt, h: MALL_H },
    { x: MALL_W - wt, y: 0, w: wt, h: MALL_H },
    // Columnas y divisores amplios con corredores bloqueados por BARRICADAS (no puertas!)
    { x: 740,  y: 20,  w: wt, h: 210 }, { x: 740,  y: 390, w: wt, h: 170 },
    { x: 1640, y: 20,  w: wt, h: 210 }, { x: 1640, y: 390, w: wt, h: 170 },
    { x: 740,  y: 960, w: wt, h: 170 }, { x: 740,  y: 1290, w: wt, h: 210 },
    { x: 1640, y: 960, w: wt, h: 170 }, { x: 1640, y: 1290, w: wt, h: 210 },
    // Muros medios hacia tiendas
    { x: 20,   y: 540, w: 290, h: wt }, { x: 470,  y: 540, w: 290, h: wt },
    { x: 1640, y: 540, w: 290, h: wt }, { x: 2090, y: 540, w: 290, h: wt },
    { x: 20,   y: 960, w: 290, h: wt }, { x: 470,  y: 960, w: 290, h: wt },
    { x: 1640, y: 960, w: 290, h: wt }, { x: 2090, y: 960, w: 290, h: wt }
  ];
  const f0Furniture = [
    // Plaza Central
    { x: 1090, y: 690,  w: 220, h: 110, kind: "fountain" },
    { x: 890,  y: 660,  w: 110, h: 52,  kind: "kiosk" },
    { x: 1400, y: 660,  w: 110, h: 52,  kind: "kiosk" },
    { x: 930,  y: 860,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 1375, y: 860,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 860,  y: 580,  w: 44,  h: 44,  kind: "planter" },
    { x: 1496, y: 580,  w: 44,  h: 44,  kind: "planter" },
    // Patio de Comidas (Norte)
    { x: 960,  y: 120,  w: 180, h: 40,  kind: "counter" },
    { x: 1260, y: 120,  w: 180, h: 40,  kind: "counter" },
    { x: 940,  y: 290,  w: 120, h: 50,  kind: "table" },
    { x: 1340, y: 290,  w: 120, h: 50,  kind: "table" },
    { x: 1140, y: 400,  w: 120, h: 50,  kind: "table" },
    // Tienda de Ropa / Supermercado (NO y NE)
    { x: 160,  y: 200,  w: 180, h: 38,  kind: "display" },
    { x: 430,  y: 200,  w: 180, h: 38,  kind: "display" },
    { x: 160,  y: 360,  w: 180, h: 38,  kind: "display" },
    { x: 1780, y: 200,  w: 180, h: 40,  kind: "bookshelf" },
    { x: 2040, y: 200,  w: 180, h: 40,  kind: "bookshelf" },
    { x: 1920, y: 370,  w: 160, h: 44,  kind: "counter" },
    // Farmacia / Depósito (SO y SE)
    { x: 180,  y: 1160, w: 160, h: 40,  kind: "counter" },
    { x: 440,  y: 1160, w: 140, h: 40,  kind: "fridge" },
    { x: 1820, y: 1160, w: 120, h: 54,  kind: "crates" },
    { x: 2060, y: 1200, w: 120, h: 54,  kind: "crates" },
    // Entrada Sur
    { x: 960,  y: 1260, w: 96,  h: 44,  kind: "crates" },
    { x: 1344, y: 1260, w: 96,  h: 44,  kind: "crates" },
    // Objetos extra ininteractuables Piso 1
    { x: 830,  y: 1030, w: 54,  h: 54,  kind: "vending" },
    { x: 1516, y: 1030, w: 54,  h: 54,  kind: "vending" },
    { x: 1080, y: 1370, w: 66,  h: 44,  kind: "parkbench" },
    { x: 1255, y: 1370, w: 66,  h: 44,  kind: "parkbench" },
    { x: 520,  y: 720,  w: 44,  h: 44,  kind: "planter" },
    { x: 1840, y: 720,  w: 44,  h: 44,  kind: "planter" },
    { x: 460,  y: 355,  w: 76,  h: 42,  kind: "cash_reg" },
    { x: 1750, y: 370,  w: 76,  h: 42,  kind: "cash_reg" },
    { x: 130,  y: 1320, w: 52,  h: 52,  kind: "cabinet" },
    { x: 560,  y: 1320, w: 56,  h: 56,  kind: "vending" },
    { x: 1740, y: 1040, w: 72,  h: 46,  kind: "pallet" },
    { x: 2210, y: 1120, w: 48,  h: 48,  kind: "barrel" }
  ];

  // --- PISO 2: MEZZANINE (Galería, Cine, Arcade, Electrónica, Balcón) ---
  const f1Walls = [
    { x: 0, y: 0, w: MALL_W, h: wt },
    { x: 0, y: MALL_H - wt, w: MALL_W, h: wt },
    { x: 0, y: 0, w: wt, h: MALL_H },
    { x: MALL_W - wt, y: 0, w: wt, h: MALL_H },
    // Barandal del atrio central (hueco visual con vista al piso 1, sólido para no caer!)
    { x: 860,  y: 590, w: 680, h: 24 },
    { x: 860,  y: 890, w: 680, h: 24 },
    { x: 860,  y: 590, w: 24,  h: 324 },
    { x: 1516, y: 590, w: 24,  h: 324 },
    // Salas de Cine (Norte) y Arcade/Electrónica (Sur)
    { x: 740,  y: 20,  w: wt, h: 210 }, { x: 740,  y: 390, w: wt, h: 170 },
    { x: 1640, y: 20,  w: wt, h: 210 }, { x: 1640, y: 390, w: wt, h: 170 },
    { x: 20,   y: 960, w: 290, h: wt }, { x: 470,  y: 960, w: 290, h: wt },
    { x: 1640, y: 960, w: 290, h: wt }, { x: 2090, y: 960, w: 290, h: wt }
  ];
  const f1Furniture = [
    // Cine (Norte centro)
    { x: 960,  y: 120,  w: 480, h: 28,  kind: "console" },
    { x: 960,  y: 230,  w: 190, h: 42,  kind: "cinema_row" },
    { x: 1250, y: 230,  w: 190, h: 42,  kind: "cinema_row" },
    { x: 960,  y: 340,  w: 190, h: 42,  kind: "cinema_row" },
    { x: 1250, y: 340,  w: 190, h: 42,  kind: "cinema_row" },
    // Arcade (NO)
    { x: 120,  y: 160,  w: 220, h: 40,  kind: "arcade" },
    { x: 400,  y: 160,  w: 220, h: 40,  kind: "arcade" },
    { x: 120,  y: 340,  w: 220, h: 40,  kind: "arcade" },
    { x: 400,  y: 340,  w: 220, h: 40,  kind: "arcade" },
    // Electrónica (NE)
    { x: 1780, y: 170,  w: 170, h: 42,  kind: "display" },
    { x: 2020, y: 170,  w: 170, h: 42,  kind: "display" },
    { x: 1900, y: 330,  w: 170, h: 42,  kind: "console" },
    // Galería Sur / Barandales extra
    { x: 980,  y: 1180, w: 150, h: 46,  kind: "bench" },
    { x: 1270, y: 1180, w: 150, h: 46,  kind: "bench" },
    { x: 200,  y: 1180, w: 180, h: 46,  kind: "sofa" },
    { x: 1840, y: 1180, w: 180, h: 46,  kind: "display" },
    { x: 450,  y: 720,  w: 44,  h: 44,  kind: "planter" },
    { x: 1900, y: 720,  w: 44,  h: 44,  kind: "planter" },
    // Objetos extra ininteractuables Piso 2
    { x: 830,  y: 455,  w: 54,  h: 54,  kind: "vending" },
    { x: 1516, y: 455,  w: 54,  h: 54,  kind: "vending" },
    { x: 1090, y: 455,  w: 220, h: 38,  kind: "counter" },
    { x: 140,  y: 470,  w: 54,  h: 54,  kind: "vending" },
    { x: 1780, y: 460,  w: 54,  h: 44,  kind: "cabinet" },
    { x: 460,  y: 1290, w: 72,  h: 48,  kind: "statue" },
    { x: 2110, y: 1210, w: 64,  h: 48,  kind: "cabinet" },
    { x: 1165, y: 1030, w: 70,  h: 48,  kind: "statue" },
    { x: 640,  y: 660,  w: 48,  h: 48,  kind: "barrel" },
    { x: 1720, y: 660,  w: 48,  h: 48,  kind: "barrel" }
  ];

  // EXACTAMENTE 2 entradas/ventanas exteriores por zona/habitación (inaccesibles al jugador)
  const windows = [
    // --- Piso 1 ---
    // plaza (abierta desde el inicio)
    { id: "m0_s_plz1", room: "plaza", x: 960,  y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1008, outY: 1584, inX: 1008, inY: 1440 },
    { id: "m0_s_plz2", room: "plaza", x: 1344, y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1392, outY: 1584, inX: 1392, inY: 1440 },
    // food (Patio de comidas)
    { id: "m0_n_food1", room: "food", x: 960,  y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 1008, outY: -64,  inX: 1008, inY: 64   },
    { id: "m0_n_food2", room: "food", x: 1344, y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 1392, outY: -64,  inX: 1392, inY: 64   },
    // shop (Tienda Moda)
    { id: "m0_n_shop",  room: "shop", x: 180,  y: 0,    w: 96, h: wt, side: "north", floor: 0, outX: 228,  outY: -64,  inX: 228,  inY: 64   },
    { id: "m0_w_shop",  room: "shop", x: 0,    y: 260,  w: wt, h: 96, side: "west",  floor: 0, outX: -64,  outY: 308,  inX: 64,   inY: 308  },
    // super (Supermercado)
    { id: "m0_n_sup",   room: "super", x: 2120, y: 0,   w: 96, h: wt, side: "north", floor: 0, outX: 2168, outY: -64,  inX: 2168, inY: 64   },
    { id: "m0_e_sup",   room: "super", x: 2380, y: 260, w: wt, h: 96, side: "east",  floor: 0, outX: 2464, outY: 308,  inX: 2336, inY: 308  },
    // farm (Farmacia)
    { id: "m0_s_farm",  room: "farm", x: 340,  y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 388,  outY: 1584, inX: 388,  inY: 1440 },
    { id: "m0_w_farm",  room: "farm", x: 0,    y: 1200, w: wt, h: 96, side: "west",  floor: 0, outX: -64,  outY: 1248, inX: 64,   inY: 1248 },
    // dep (Depósito)
    { id: "m0_s_dep",   room: "dep",  x: 1760, y: 1500, w: 96, h: wt, side: "south", floor: 0, outX: 1808, outY: 1584, inX: 1808, inY: 1440 },
    { id: "m0_e_dep",   room: "dep",  x: 2380, y: 1200, w: wt, h: 96, side: "east",  floor: 0, outX: 2464, outY: 1248, inX: 2336, inY: 1248 },
    // --- Piso 2 ---
    // gallery2 (Galería Sur / Balcón — abierta al subir a P2)
    { id: "m1_s_lou",   room: "gallery2", x: 340,  y: 1500, w: 96, h: wt, side: "south", floor: 1, outX: 388,  outY: 1584, inX: 388,  inY: 1440 },
    { id: "m1_s_gal",   room: "gallery2", x: 1820, y: 1500, w: 96, h: wt, side: "south", floor: 1, outX: 1868, outY: 1584, inX: 1868, inY: 1440 },
    // cine (Sala de Cine)
    { id: "m1_n_cine1", room: "cine",     x: 960,  y: 0,    w: 96, h: wt, side: "north", floor: 1, outX: 1008, outY: -64,  inX: 1008, inY: 64   },
    { id: "m1_n_cine2", room: "cine",     x: 1344, y: 0,    w: 96, h: wt, side: "north", floor: 1, outX: 1392, outY: -64,  inX: 1392, inY: 64   },
    // arcade (Arcade Neón)
    { id: "m1_n_arc",   room: "arcade",   x: 500,  y: 0,    w: 96, h: wt, side: "north", floor: 1, outX: 548,  outY: -64,  inX: 548,  inY: 64   },
    { id: "m1_w_arc",   room: "arcade",   x: 0,    y: 260,  w: wt, h: 96, side: "west",  floor: 1, outX: -64,  outY: 308,  inX: 64,   inY: 308  },
    // elec (Electrónica)
    { id: "m1_n_elec",  room: "elec",     x: 1760, y: 0,    w: 96, h: wt, side: "north", floor: 1, outX: 1808, outY: -64,  inX: 1808, inY: 64   },
    { id: "m1_e_elec",  room: "elec",     x: 2380, y: 260,  w: wt, h: 96, side: "east",  floor: 1, outX: 2464, outY: 308,  inX: 2336, inY: 308  }
  ];

  // Cajas de munición rebuscables en ambos pisos del Centro Comercial
  const ammoCrates = [
    { id: "mac_plaza", name: "Caja · Plaza Central",   x: 1200, y: 920,  floor: 0, cd: 0, maxCd: 45 },
    { id: "mac_food",  name: "Despensa · Comidas",     x: 1090, y: 205,  floor: 0, cd: 0, maxCd: 45 },
    { id: "mac_shop",  name: "Bodega · Tienda Moda",   x: 615,  y: 420,  floor: 0, cd: 0, maxCd: 45 },
    { id: "mac_farm",  name: "Botica · Farmacia",      x: 365,  y: 1085, floor: 0, cd: 0, maxCd: 45 },
    { id: "mac_dep",   name: "Caja militar · Depósito",x: 1940, y: 1090, floor: 0, cd: 0, maxCd: 45 },
    { id: "mac_arc",   name: "Caja · Arcade Neón",     x: 520,  y: 255,  floor: 1, cd: 0, maxCd: 45 },
    { id: "mac_elec",  name: "Estante · Electrónica",  x: 1950, y: 255,  floor: 1, cd: 0, maxCd: 45 }
  ];

  // Obstáculos/barricadas comprables que REEMPLAZAN puertas!
  const doors = [
    // Piso 1
    { id: "m_food_w",  name: "Barricada Comidas O.", x: 740,  y: 230,  w: wt,  h: 160, cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    { id: "m_food_e",  name: "Barricada Comidas E.", x: 1640, y: 230,  w: wt,  h: 160, cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    { id: "m_shop_w",  name: "Escombros Tienda O.",  x: 310,  y: 540,  w: 160, h: wt,  cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    { id: "m_shop_e",  name: "Escombros Tienda E.",  x: 1930, y: 540,  w: 160, h: wt,  cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    { id: "m_farm_w",  name: "Carritos Farmacia",    x: 310,  y: 960,  w: 160, h: wt,  cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    { id: "m_dep_e",   name: "Cajas Depósito",       x: 1930, y: 960,  w: 160, h: wt,  cost: 75, open: false, locked: true, kind: "barricade", floor: 0 },
    // Piso 2
    { id: "m2_cine_w", name: "Barricada Cine O.",    x: 740,  y: 230,  w: wt,  h: 160, cost: 75, open: false, locked: true, kind: "barricade", floor: 1 },
    { id: "m2_cine_e", name: "Barricada Cine E.",    x: 1640, y: 230,  w: wt,  h: 160, cost: 75, open: false, locked: true, kind: "barricade", floor: 1 }
  ];

  // Hologramas de armas (todos >= 150 pts!) repartidos entre Piso 1 y Piso 2
  const wallWeapons = [
    { id: "mw_smg",      weaponId: "smg",      x: 1200, y: 1030, floor: 0 }, // Plaza Sur
    { id: "mw_burst",    weaponId: "burst",    x: 1200, y: 420,  floor: 0 }, // Patio de Comidas
    { id: "mw_shot",     weaponId: "shotgun",  x: 380,  y: 120,  floor: 0 }, // Tienda NO
    { id: "mw_autoshot", weaponId: "autoshot", x: 1980, y: 120,  floor: 0 }, // Tienda NE
    { id: "mw_rev",      weaponId: "revolver", x: 1980, y: 1380, floor: 0 }, // Depósito SE
    { id: "mw_rif",      weaponId: "rifle",    x: 1200, y: 80,   floor: 1 }, // Cine (Piso 2!)
    { id: "mw_shot2",    weaponId: "shotgun",  x: 320,  y: 80,   floor: 1 }, // Arcade (Piso 2!)
    { id: "mw_sniper",   weaponId: "sniper",   x: 1980, y: 80,   floor: 1 }, // Electrónica (Piso 2!)
    { id: "mw_lmg",      weaponId: "lmg",      x: 1200, y: 1390, floor: 1 }  // Galería Sur (Piso 2!)
  ];

  const spawns = [
    { x: 1200, y: 1420, floor: 0 }, { x: 420, y: 740, floor: 0 },
    { x: 1980, y: 740, floor: 0 },  { x: 1200, y: 210, floor: 0 },
    { x: 380, y: 1380, floor: 0 },  { x: 1980, y: 1380, floor: 0 },
    { x: 1200, y: 1360, floor: 1 }, { x: 420, y: 460, floor: 1 },
    { x: 1980, y: 460, floor: 1 },  { x: 1200, y: 470, floor: 1 }
  ];

  const doorLinks = {
    m_food_w:  ["shop", "food"],
    m_food_e:  ["food", "super"],
    m_shop_w:  ["plaza", "shop"],
    m_shop_e:  ["plaza", "super"],
    m_farm_w:  ["plaza", "farm"],
    m_dep_e:   ["plaza", "dep"],
    m2_cine_w: ["arcade", "cine"],
    m2_cine_e: ["cine", "elec"]
  };

  // Variación asimétrica de mazmorra en ambos pisos del Centro Comercial
  assignAsymmetricRubble(doors, seed + 101, 5);
  applyAsymmetricExtras(
    f0Furniture,
    ammoCrates,
    [
      { x: 1010, y: 985,  w: 58, h: 44, kind: "kiosk" },
      { x: 1410, y: 1120, w: 54, h: 46, kind: "vending" },
      { x: 290,  y: 320,  w: 56, h: 42, kind: "display" },
      { x: 2080, y: 310,  w: 54, h: 44, kind: "crates" },
      { x: 310,  y: 1320, w: 62, h: 44, kind: "pallet" },
      { x: 1920, y: 1290, w: 50, h: 46, kind: "barrel" },
      { x: 1200, y: 270,  w: 52, h: 42, kind: "table" }
    ],
    [
      { id: "mac_ex_p1a", name: "Casillero · Plaza O.",    x: 845,  y: 825,  floor: 0, cd: 0, maxCd: 42 },
      { id: "mac_ex_p1b", name: "Estante · Supermercado",  x: 2150, y: 420,  floor: 0, cd: 0, maxCd: 42 },
      { id: "mac_ex_p1c", name: "Caja · Patio Comidas",    x: 1465, y: 205,  floor: 0, cd: 0, maxCd: 42 },
      { id: "mac_ex_p1d", name: "Depósito · Entrada Sur",  x: 1200, y: 1365, floor: 0, cd: 0, maxCd: 42 }
    ],
    seed,
    0
  );
  applyAsymmetricExtras(
    f1Furniture,
    ammoCrates,
    [
      { x: 290,  y: 260,  w: 56, h: 40, kind: "arcade" },
      { x: 1890, y: 260,  w: 56, h: 40, kind: "display" },
      { x: 1090, y: 390,  w: 56, h: 40, kind: "bench" },
      { x: 640,  y: 1180, w: 56, h: 46, kind: "vending" },
      { x: 1710, y: 1180, w: 54, h: 44, kind: "cabinet" }
    ],
    [
      { id: "mac_ex_p2a", name: "Cabina · Cine",           x: 1200, y: 195,  floor: 1, cd: 0, maxCd: 42 },
      { id: "mac_ex_p2b", name: "Caja · Lounge Oeste",     x: 345,  y: 1320, floor: 1, cd: 0, maxCd: 42 },
      { id: "mac_ex_p2c", name: "Estante · Galería Este",  x: 1980, y: 1320, floor: 1, cd: 0, maxCd: 42 }
    ],
    seed,
    1
  );

  return {
    mapId: "mall",
    seed,
    name: "Centro comercial",
    w: MALL_W,
    h: MALL_H,
    wt,
    floors: [
      { id: 0, label: "PISO 1 · PLAZA", walls: f0Walls, furniture: f0Furniture },
      { id: 1, label: "PISO 2 · GALERÍA", walls: f1Walls, furniture: f1Furniture }
    ],
    walls: f0Walls,
    furniture: f0Furniture,
    doors,
    windows,
    ammoCrates,
    wallWeapons,
    decor: [],
    spawns,
    doorLinks,
    escalators,
    atriumRect: { x: 884, y: 614, w: 632, h: 276 },
    patioRect: null
  };
}

export function buildMallFloorCanvas(mall, floorIdx = 0) {
  const c = document.createElement("canvas");
  c.width = mall.w;
  c.height = mall.h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  const f = mall.floors[floorIdx] || mall.floors[0];

  // Suelo porcelanato estilo centro comercial
  const tileA = floorIdx === 0 ? "#282e3f" : "#2e283b";
  const tileB = floorIdx === 0 ? "#202533" : "#252030";
  for (let py = 0; py < mall.h; py += 40) {
    for (let px = 0; px < mall.w; px += 40) {
      R(g, px, py, 40, 40, (((px / 40 + py / 40) & 1) === 0) ? tileA : tileB);
    }
  }

  // Zonas con etiquetas
  const labelZone = (x, y, w, h, c1, c2, txt) => {
    for (let py = y; py < y + h; py += 36) {
      for (let px = x; px < x + w; px += 36) {
        R(g, px, py, 36, 36, (((px - x) / 36 + (py - y) / 36) & 1) === 0 ? c1 : c2);
      }
    }
    g.font = "bold 16px monospace";
    g.fillStyle = "rgba(226, 232, 240, 0.34)";
    g.textAlign = "center";
    g.fillText(txt, x + w / 2, y + 36);
    g.textAlign = "left";
  };

  if (floorIdx === 0) {
    labelZone(20, 20, 720, 520, "#243045", "#1c2638", "TIENDA MODA");
    labelZone(760, 20, 880, 520, "#3b2c26", "#2f221e", "PATIO DE COMIDAS");
    labelZone(1660, 20, 720, 520, "#243831", "#1b2b25", "SUPERMERCADO");
    labelZone(20, 980, 720, 520, "#1f323d", "#17262f", "FARMACIA");
    labelZone(1660, 980, 720, 520, "#2d2a24", "#23201b", "DEPÓSITO");
    g.font = "bold 20px monospace"; g.fillStyle = "rgba(148, 197, 255, 0.3)"; g.textAlign = "center";
    g.fillText("PLAZA CENTRAL · PISO 1", mall.w / 2, 578);
    g.textAlign = "left";
  } else {
    labelZone(20, 20, 720, 520, "#1d1b42", "#171436", "ARCADE NEÓN");
    labelZone(760, 20, 880, 520, "#301622", "#241019", "SALA DE CINE");
    labelZone(1660, 20, 720, 520, "#1a2e3f", "#142330", "ELECTRÓNICA");
    labelZone(20, 980, 720, 520, "#2a2335", "#201b29", "LOUNGE OESTE");
    labelZone(1660, 980, 720, 520, "#232e35", "#1a2329", "GALERÍA ESTE");
    // Hueco del atrio con vista sombreada al piso 1
    const ar = mall.atriumRect;
    R(g, ar.x, ar.y, ar.w, ar.h, "#0c1220");
    for (let py = ar.y + 8; py < ar.y + ar.h - 8; py += 28) {
      for (let px = ar.x + 8; px < ar.x + ar.w - 8; px += 28) {
        R(g, px, py, 24, 24, "rgba(30, 41, 59, 0.35)");
      }
    }
    g.fillStyle = "rgba(56, 189, 248, 0.24)";
    g.font = "bold 15px monospace"; g.textAlign = "center";
    g.fillText("ATRIO · VISTA AL PISO 1", ar.x + ar.w / 2, ar.y + ar.h / 2 + 5);
    g.textAlign = "left";
  }

  // Escaleras mecánicas brillantes (conectan Piso 1 <-> Piso 2!)
  mall.escalators.forEach((es) => {
    R(g, es.x - 4, es.y - 4, es.w + 8, es.h + 8, "#0f172a");
    R(g, es.x, es.y, es.w, es.h, "#1e293b");
    R(g, es.x, es.y, 10, es.h, "#475569");
    R(g, es.x + es.w - 10, es.y, 10, es.h, "#475569");
    for (let sy = es.y + 10; sy < es.y + es.h - 10; sy += 12) {
      R(g, es.x + 12, sy, es.w - 24, 6, floorIdx === 0 ? "#0ea5e9" : "#f59e0b");
    }
    g.fillStyle = "#f8fafc";
    g.font = "bold 10px monospace"; g.textAlign = "center";
    g.fillText(floorIdx === 0 ? "▲ SUBIR P2" : "▼ BAJAR P1", es.x + es.w / 2, es.y - 10);
    g.textAlign = "left";
  });

  // Muebles/obstáculos se dibujan dinámicamente en az.js solo dentro del cono de visión (estilo Darkwood)

  f.walls.forEach((w) => {
    R(g, w.x, w.y, w.w, w.h, "#0f172a");
    R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, floorIdx === 1 && w.x >= 850 && w.x <= 1540 && w.y >= 580 && w.y <= 920 ? "#0284c7" : "#334155");
    R(g, w.x + 2, w.y + 2, w.w - 4, 3, floorIdx === 1 && w.x >= 850 && w.x <= 1540 && w.y >= 580 && w.y <= 920 ? "#7dd3fc" : "#64748b");
  });
  drawExteriorWindowFrames(g, mall.windows, floorIdx);
  applyColdInteriorGrade(g, c.width, c.height, (mall.seed || 1) + floorIdx * 97, [
    { x: 380, y: 280, r: 210 }, { x: 1200, y: 280, r: 240, warm: floorIdx === 0 }, { x: 2020, y: 280, r: 210 },
    { x: 380, y: 1240, r: 210, warm: floorIdx === 1 }, { x: 2020, y: 1240, r: 210 }, { x: 1200, y: 760, r: 300 },
  ]);

  return c;
}

// Dibuja un HOLOGRAMA flotante del arma mirando hacia la pantalla para que se aprecie!
export function drawHologramWeapon(g, ww, cx, cy, now) {
  const def = WEAPON_CATALOG[ww.weaponId];
  const sx = Math.round(ww.x - cx);
  const sy = Math.round(ww.y - cy);
  const bob = Math.sin(now * 0.004 + ww.x * 0.02) * 4;
  const col = def.color;

  g.save();
  const baseG = g.createRadialGradient(sx, sy + 14, 3, sx, sy + 14, 32);
  baseG.addColorStop(0, `${col}66`);
  baseG.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = baseG;
  g.fillRect(sx - 34, sy - 10, 68, 44);
  g.strokeStyle = col;
  g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(sx, sy + 14, 24, 7, 0, 0, Math.PI * 2); g.stroke();

  g.fillStyle = `${col}1c`;
  g.beginPath();
  g.moveTo(sx - 20, sy + 14); g.lineTo(sx + 20, sy + 14);
  g.lineTo(sx + 32, sy - 28); g.lineTo(sx - 32, sy - 28);
  g.closePath(); g.fill();

  g.translate(sx, sy - 10 + bob);
  const pulse = 0.78 + Math.sin(now * 0.008) * 0.16;
  g.globalAlpha = pulse;
  g.fillStyle = col;
  g.shadowColor = col;
  g.shadowBlur = 10;

  if (ww.weaponId === "smg") {
    R(g, -22, -6, 36, 9, col); R(g, 14, -4, 12, 4, col);
    R(g, -18, 3, 7, 11, col); R(g, -2, 3, 6, 15, col); R(g, -28, -5, 7, 6, col);
  } else if (ww.weaponId === "shotgun") {
    R(g, -30, -2, 16, 8, col); R(g, -14, -5, 42, 6, col);
    R(g, -4, 1, 20, 4, col); R(g, -14, 1, 7, 9, col);
  } else if (ww.weaponId === "autoshot") {
    R(g, -28, -1, 14, 8, col); R(g, -14, -6, 36, 5, col);
    R(g, -14, -1, 36, 4, col); R(g, -14, 3, 7, 9, col); R(g, 4, 2, 14, 4, col);
  } else if (ww.weaponId === "revolver") {
    R(g, -12, -6, 32, 6, col); R(g, -6, -4, 11, 10, col); R(g, -14, 0, 7, 14, col);
  } else if (ww.weaponId === "burst") {
    R(g, -30, -3, 12, 7, col); R(g, -18, -5, 36, 7, col);
    R(g, 18, -3, 14, 3, col); R(g, -10, -10, 14, 5, col); R(g, -6, 2, 6, 12, col); R(g, -16, 2, 6, 9, col);
  } else if (ww.weaponId === "rifle") {
    R(g, -32, -3, 14, 7, col); R(g, -18, -6, 40, 8, col);
    R(g, 22, -4, 14, 4, col); R(g, -6, 2, 7, 14, col);
    R(g, -17, 2, 6, 10, col); R(g, -8, -11, 14, 5, col);
  } else if (ww.weaponId === "sniper") {
    R(g, -34, -2, 14, 7, col); R(g, -20, -4, 40, 6, col);
    R(g, 20, -3, 20, 3, col); R(g, -10, -11, 18, 5, col); R(g, -4, 2, 6, 9, col); R(g, 12, 2, 3, 9, col);
  } else if (ww.weaponId === "lmg") {
    R(g, -32, -3, 12, 9, col); R(g, -20, -6, 40, 10, col);
    R(g, 20, -4, 16, 5, col); R(g, -6, 4, 14, 11, col); R(g, -18, 3, 6, 9, col); R(g, -8, -10, 12, 4, col);
  } else {
    R(g, -12, -6, 26, 7, col); R(g, -11, 1, 8, 12, col);
  }

  g.shadowBlur = 0;
  g.fillStyle = "rgba(255,255,255,0.45)";
  const scanY = -12 + ((now * 0.03) % 26);
  g.fillRect(-30, scanY, 60, 2);
  g.restore();
}

export function drawAmmoCrate(g, cr, cx, cy, now) {
  const sx = Math.round(cr.x - cx);
  const sy = Math.round(cr.y - cy);
  const ready = !(cr.cd > 0);
  g.save();
  R(g, sx - 18, sy - 8, 36, 20, "rgba(0,0,0,0.45)");
  R(g, sx - 17, sy - 11, 34, 22, ready ? "#1f2937" : "#111827");
  R(g, sx - 15, sy - 9, 30, 18, ready ? "#3f6212" : "#374151");
  R(g, sx - 15, sy - 2, 30, 4, ready ? "#facc15" : "#4b5563");
  R(g, sx - 4, sy - 6, 8, 12, ready ? "#fde047" : "#6b7280");
  if (ready) {
    const pulse = 0.28 + Math.sin(now * 0.006 + cr.x * 0.05) * 0.16;
    g.strokeStyle = `rgba(250, 204, 21, ${pulse.toFixed(2)})`;
    g.lineWidth = 2;
    g.strokeRect(sx - 20, sy - 14, 40, 28);
  }
  g.restore();
}

export function drawRubblePile(g, d, dx, dy, now = 0) {
  const prog = Math.max(0, Math.min(1, d.digProg || 0));
  const rem = 1 - prog;
  const cx = dx + d.w / 2;
  const cy = dy + d.h / 2;
  g.save();
  // Base de polvo y grietas
  g.fillStyle = "rgba(30, 26, 22, 0.72)";
  g.fillRect(dx, dy, d.w, d.h);
  // Bloques de escombro que se reducen según el progreso excavado
  const count = Math.max(2, Math.round(9 * rem));
  const isH = d.w >= d.h;
  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const j = Math.sin((i + 1) * 3.7 + d.x * 0.05) * 0.5;
    const bx = isH ? dx + 4 + t * Math.max(4, d.w - 18) : dx + d.w * 0.5 - 8 + j * (d.w * 0.25);
    const by = isH ? dy + d.h * 0.5 - 8 + j * (d.h * 0.25) : dy + 4 + t * Math.max(4, d.h - 18);
    const bw = Math.round((12 + (i % 3) * 4) * (0.65 + 0.35 * rem));
    const bh = Math.round((10 + ((i + 1) % 3) * 3) * (0.65 + 0.35 * rem));
    R(g, bx, by, bw, bh, "#1c1917");
    R(g, bx + 2, by + 2, bw - 4, bh - 4, i % 2 === 0 ? "#57534e" : "#78716c");
    R(g, bx + 2, by + 2, bw - 5, 3, "#a8a29e");
  }
  // Varilla oxidada / polvo sutil
  g.strokeStyle = prog > 0 ? "#facc15" : "#a16207";
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(cx - 12 * rem, cy - 5);
  g.lineTo(cx + 12 * rem, cy + 5);
  g.stroke();
  if (prog > 0.02) {
    // Barra compacta de progreso sobre el escombro
    const bw = 44;
    const bx = Math.round(cx - bw / 2);
    const by = Math.round(cy - 10);
    g.fillStyle = "rgba(9, 13, 26, 0.88)";
    g.fillRect(bx, by, bw, 6);
    g.fillStyle = "#f59e0b";
    g.fillRect(bx + 1, by + 1, Math.round((bw - 2) * prog), 4);
  } else {
    const pulse = 0.55 + Math.sin(now * 0.005 + d.x) * 0.25;
    g.globalAlpha = pulse;
    g.font = "bold 9px monospace";
    g.fillStyle = "#fde68a";
    g.textAlign = "center";
    g.fillText("⛏ 5s", cx, cy + 3);
    g.textAlign = "left";
  }
  g.restore();
}
