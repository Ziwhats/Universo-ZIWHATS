// A-Z · Mapas Multijugador por Rondas:
//  1) La Mansión (3020x1520) — Mapa expandido con 2 habitaciones nuevas (Comedor y Bodega) = 8 zonas!
//  2) Centro Comercial (2400x1520, 2 pisos!) — Obstáculos/barricadas comprables en reemplazo de puertas y escaleras mecánicas entre Piso 1 y Piso 2.
// Todas las armas comprables cuestan mínimo 150 pts.

import { PAL } from "./az_sprites.js";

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

// Catálogo de armas (mínimo 150 pts en armas comprables; pistola inicial = 0)
export const WEAPON_CATALOG = {
  pistol: {
    id: "pistol", name: "Pistola 9mm", price: 0,
    magSize: 8, maxMags: 6, fireCd: 0.2, reloadTime: 1.05,
    dmg: 1, headMult: 2.3, pellets: 1, spread: 0.02, kb: 9, color: "#67e8f9"
  },
  smg: {
    id: "smg", name: "Subfusil MP", price: 150,
    magSize: 18, maxMags: 6, fireCd: 0.1, reloadTime: 1.25,
    dmg: 1, headMult: 2.1, pellets: 1, spread: 0.06, kb: 7, color: "#5eead4"
  },
  shotgun: {
    id: "shotgun", name: "Escopeta Táctica", price: 185,
    magSize: 6, maxMags: 5, fireCd: 0.48, reloadTime: 1.45,
    dmg: 1.25, headMult: 2.0, pellets: 5, spread: 0.24, kb: 48, color: "#fbbf24"
  },
  revolver: {
    id: "revolver", name: "Revólver Pesado", price: 225,
    magSize: 6, maxMags: 8, fireCd: 0.36, reloadTime: 1.35,
    dmg: 2.1, headMult: 2.8, pellets: 1, spread: 0.015, kb: 36, color: "#fda4af"
  },
  rifle: {
    id: "rifle", name: "Rifle de Asalto", price: 270,
    magSize: 24, maxMags: 7, fireCd: 0.12, reloadTime: 1.5,
    dmg: 1.45, headMult: 2.3, pellets: 1, spread: 0.03, kb: 26, color: "#a5b4fc"
  }
};

function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ============================================================
// MAPA 1: LA MANSIÓN (3020x1520 · 8 HABITACIONES)
// ============================================================
export function createRoundsHouse() {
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
    { id: "ww_shotgun",  weaponId: "shotgun",  x: 380,  y: 1440, floor: 0 }, // Biblioteca Sur
    { id: "ww_revolver", weaponId: "revolver", x: 1890, y: 1440, floor: 0 }, // Garaje Sur
    { id: "ww_rifle",    weaponId: "rifle",    x: 1140, y: 78,   floor: 0 }, // Patio Soleado
    { id: "ww_shot_coc", weaponId: "shotgun",  x: 2090, y: 78,   floor: 0 }, // Cocina
    { id: "ww_rev_lab",  weaponId: "revolver", x: 200,  y: 78,   floor: 0 }, // Laboratorio
    { id: "ww_smg_com",  weaponId: "smg",      x: 2820, y: 78,   floor: 0 }, // Comedor (nueva)
    { id: "ww_rif_bod",  weaponId: "rifle",    x: 2820, y: 1440, floor: 0 }  // Bodega (nueva)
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
    { x: 2840, y: 940,  w: 62,  h: 62,  kind: "tires" }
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

  return {
    mapId: "mansion",
    name: "La mansión",
    w: ROUNDS_W,
    h: ROUNDS_H,
    wt,
    walls,
    doors,
    wallWeapons,
    furniture,
    decor,
    spawns,
    doorLinks,
    escalators: [],
    patioRect: PATIO_RECT
  };
}

function drawFurnitureSet(g, list) {
  list.forEach((f) => {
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
      default:
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "table" || f.kind === "desk" || f.kind === "bench" ? "#5a3c32" : "#3a4559");
        R(g, f.x + 2, f.y + 2, f.w - 4, 5, "#876558");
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

  drawFurnitureSet(g, house.furniture);

  house.walls.forEach((w) => {
    R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
    R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, PAL.wallMid);
    R(g, w.x + 2, w.y + 2, w.w - 4, 3, PAL.wallHi);
  });

  for (let wx = 860; wx <= 1320; wx += 150) {
    R(g, wx, 502, 104, 16, "#fef08a");
    R(g, wx + 4, 504, 96, 12, "#86efac");
  }
  return c;
}

// ============================================================
// MAPA 2: CENTRO COMERCIAL (2400x1520 · 2 PISOS · BARRICADAS)
// ============================================================
export function createMallMap() {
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
    { x: 1344, y: 1260, w: 96,  h: 44,  kind: "crates" }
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
    { x: 1900, y: 720,  w: 44,  h: 44,  kind: "planter" }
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
    { id: "mw_smg",   weaponId: "smg",      x: 1200, y: 1030, floor: 0 }, // Plaza Sur
    { id: "mw_shot",  weaponId: "shotgun",  x: 380,  y: 120,  floor: 0 }, // Tienda NO
    { id: "mw_rev",   weaponId: "revolver", x: 1980, y: 1380, floor: 0 }, // Depósito SE
    { id: "mw_rif",   weaponId: "rifle",    x: 1200, y: 80,   floor: 1 }, // Cine (Piso 2!)
    { id: "mw_shot2", weaponId: "shotgun",  x: 320,  y: 80,   floor: 1 }, // Arcade (Piso 2!)
    { id: "mw_rev2",  weaponId: "revolver", x: 1980, y: 80,   floor: 1 }  // Electrónica (Piso 2!)
  ];

  const spawns = [
    { x: 1200, y: 1420, floor: 0 }, { x: 420, y: 740, floor: 0 },
    { x: 1980, y: 740, floor: 0 },  { x: 1200, y: 210, floor: 0 },
    { x: 380, y: 1380, floor: 0 },  { x: 1980, y: 1380, floor: 0 },
    { x: 1200, y: 1360, floor: 1 }, { x: 420, y: 460, floor: 1 },
    { x: 1980, y: 460, floor: 1 },  { x: 1200, y: 470, floor: 1 }
  ];

  return {
    mapId: "mall",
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
    wallWeapons,
    decor: [],
    spawns,
    doorLinks: {},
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

  drawFurnitureSet(g, f.furniture);

  f.walls.forEach((w) => {
    R(g, w.x, w.y, w.w, w.h, "#0f172a");
    R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, floorIdx === 1 && w.x >= 850 && w.x <= 1540 && w.y >= 580 && w.y <= 920 ? "#0284c7" : "#334155");
    R(g, w.x + 2, w.y + 2, w.w - 4, 3, floorIdx === 1 && w.x >= 850 && w.x <= 1540 && w.y >= 580 && w.y <= 920 ? "#7dd3fc" : "#64748b");
  });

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
  } else if (ww.weaponId === "revolver") {
    R(g, -12, -6, 32, 6, col); R(g, -6, -4, 11, 10, col); R(g, -14, 0, 7, 14, col);
  } else if (ww.weaponId === "rifle") {
    R(g, -32, -3, 14, 7, col); R(g, -18, -6, 40, 8, col);
    R(g, 22, -4, 14, 4, col); R(g, -6, 2, 7, 14, col);
    R(g, -17, 2, 6, 10, col); R(g, -8, -11, 14, 5, col);
  } else {
    R(g, -12, -6, 26, 7, col); R(g, -11, 1, 8, 12, col);
  }

  g.shadowBlur = 0;
  g.fillStyle = "rgba(255,255,255,0.45)";
  const scanY = -12 + ((now * 0.03) % 26);
  g.fillRect(-30, scanY, 60, 2);
  g.restore();
}
