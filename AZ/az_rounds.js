// A-Z · Casa de Contención (2280x1520) · Modo Multijugador por Rondas
// Puertas anchas (116px) centradas lejos de esquinas para que el Coloso pase sin atascarse.
// Incluye PATIO SOLEADO entre dos zonas cerradas (Laboratorio y Cocina) con luz del sol y colores vivos.
// Armas montadas como hologramas flotantes mirando hacia la pantalla (SIN mostrar daño por bala).

import { PAL } from "./az_sprites.js";

export const ROUNDS_W = 2280;
export const ROUNDS_H = 1520;

// Patio soleado entre dos zonas cerradas (Laboratorio Oeste | Cocina Este)
export const PATIO_RECT = { x: 780, y: 20, w: 720, h: 480 };

// Catálogo de armas (sin mostrar daño por bala en UI)
export const WEAPON_CATALOG = {
  pistol: {
    id: "pistol", name: "Pistola 9mm", price: 0,
    magSize: 8, maxMags: 6, fireCd: 0.2, reloadTime: 1.05,
    dmg: 1, headMult: 2.3, pellets: 1, spread: 0.02, kb: 9, color: "#67e8f9"
  },
  smg: {
    id: "smg", name: "Subfusil MP", price: 40,
    magSize: 18, maxMags: 6, fireCd: 0.1, reloadTime: 1.25,
    dmg: 1, headMult: 2.1, pellets: 1, spread: 0.06, kb: 7, color: "#5eead4"
  },
  shotgun: {
    id: "shotgun", name: "Escopeta Táctica", price: 75,
    magSize: 6, maxMags: 5, fireCd: 0.48, reloadTime: 1.45,
    dmg: 1.25, headMult: 2.0, pellets: 5, spread: 0.24, kb: 48, color: "#fbbf24"
  },
  revolver: {
    id: "revolver", name: "Revólver Pesado", price: 95,
    magSize: 6, maxMags: 8, fireCd: 0.36, reloadTime: 1.35,
    dmg: 2.1, headMult: 2.8, pellets: 1, spread: 0.015, kb: 36, color: "#fda4af"
  },
  rifle: {
    id: "rifle", name: "Rifle de Asalto", price: 120,
    magSize: 24, maxMags: 7, fireCd: 0.12, reloadTime: 1.5,
    dmg: 1.45, headMult: 2.3, pellets: 1, spread: 0.03, kb: 26, color: "#a5b4fc"
  }
};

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

    // Pared vertical Este x = 1500 (Patio / Sala Central | Cocina / Garaje)
    { x: 1500, y: 20, w: wt, h: 182 },    // y: 20..202
    // [d_pat_coc: y 202..318 (116px)]
    { x: 1500, y: 318, w: wt, h: 634 },   // y: 318..952
    // [d_garaje: y 952..1068 (116px)]
    { x: 1500, y: 1068, w: wt, h: 432 },  // y: 1068..1500

    // Pared horizontal y = 500 (Norte | Sur)
    { x: 20, y: 500, w: 312, h: wt },     // x: 20..332
    // [d_lab: x 332..448 (116px)]
    { x: 448, y: 500, w: 312, h: wt },    // x: 448..760
    // Muro acristalado entre Sala Central y el Patio Soleado (se ve la luz del sol!)
    { x: 780, y: 500, w: 720, h: wt },    // x: 780..1500
    { x: 1520, y: 500, w: 312, h: wt },   // x: 1520..1832
    // [d_cocina: x 1832..1948 (116px)]
    { x: 1948, y: 500, w: 312, h: wt }    // x: 1948..2260
  ];

  // Puertas comprables por puntos: cada puerta cuesta más que la anterior hasta llegar a 350 pts!
  const doors = [
    { id: "d_biblio",  name: "Biblioteca",  x: 760,  y: 952,  w: wt,  h: 116, cost: 75,  open: false, locked: true },
    { id: "d_garaje",  name: "Garaje",      x: 1500, y: 952,  w: wt,  h: 116, cost: 75,  open: false, locked: true },
    { id: "d_lab",     name: "Laboratorio", x: 332,  y: 500,  w: 116, h: wt,  cost: 75,  open: false, locked: true },
    { id: "d_cocina",  name: "Cocina",      x: 1832, y: 500,  w: 116, h: wt,  cost: 75,  open: false, locked: true },
    { id: "d_pat_lab", name: "Patio",       x: 760,  y: 202,  w: wt,  h: 116, cost: 75,  open: false, locked: true },
    { id: "d_pat_coc", name: "Patio",       x: 1500, y: 202,  w: wt,  h: 116, cost: 75,  open: false, locked: true }
  ];

  // Armas como hologramas flotantes mirando hacia la pantalla
  const wallWeapons = [
    { id: "ww_smg",      weaponId: "smg",      x: 1140, y: 556 },  // Sala Central (frente a los ventanales del Patio)
    { id: "ww_shotgun",  weaponId: "shotgun",  x: 380,  y: 1440 }, // Biblioteca Sur
    { id: "ww_revolver", weaponId: "revolver", x: 1890, y: 1440 }, // Garaje Sur
    { id: "ww_rifle",    weaponId: "rifle",    x: 1140, y: 78 },   // ¡Patio Soleado!
    { id: "ww_shot_coc", weaponId: "shotgun",  x: 2090, y: 78 },   // Cocina
    { id: "ww_rev_lab",  weaponId: "revolver", x: 200,  y: 78 }    // Laboratorio
  ];

  // Obstáculos sólidos y mobiliario (con paso amplio alrededor de TODAS las puertas)
  const furniture = [
    // SALA CENTRAL (780..1500, 520..1500)
    { x: 1020, y: 840,  w: 240, h: 48,  kind: "sofa" },
    { x: 1065, y: 926,  w: 150, h: 44,  kind: "table" },
    { x: 845,  y: 1210, w: 72,  h: 56,  kind: "crates" },
    { x: 1365, y: 1210, w: 72,  h: 56,  kind: "crates" },
    { x: 860,  y: 660,  w: 44,  h: 44,  kind: "planter" },
    { x: 1375, y: 660,  w: 44,  h: 44,  kind: "planter" },
    { x: 1085, y: 1265, w: 110, h: 42,  kind: "bench" },

    // BIBLIOTECA (20..760, 520..1500)
    { x: 135,  y: 720,  w: 165, h: 42,  kind: "bookshelf" },
    { x: 465,  y: 720,  w: 150, h: 42,  kind: "bookshelf" },
    { x: 135,  y: 1140, w: 165, h: 42,  kind: "bookshelf" },
    { x: 465,  y: 1140, w: 150, h: 42,  kind: "bookshelf" },
    { x: 325,  y: 935,  w: 120, h: 58,  kind: "desk" },
    { x: 85,   y: 935,  w: 48,  h: 48,  kind: "crates" },

    // GARAJE (1520..2260, 520..1500)
    { x: 1790, y: 780,  w: 220, h: 98,  kind: "car" },
    { x: 1640, y: 1210, w: 68,  h: 68,  kind: "tires" },
    { x: 2050, y: 1210, w: 140, h: 44,  kind: "workbench" },
    { x: 1840, y: 1150, w: 72,  h: 54,  kind: "crates" },
    { x: 2080, y: 760,  w: 62,  h: 62,  kind: "tires" },

    // LABORATORIO (20..760, 20..500)
    { x: 110,  y: 155,  w: 76,  h: 48,  kind: "tank" },
    { x: 540,  y: 155,  w: 76,  h: 48,  kind: "tank" },
    { x: 295,  y: 265,  w: 170, h: 44,  kind: "console" },
    { x: 110,  y: 360,  w: 96,  h: 40,  kind: "crates" },

    // COCINA (1520..2260, 20..500)
    { x: 1670, y: 160,  w: 110, h: 44,  kind: "counter" },
    { x: 1840, y: 120,  w: 130, h: 42,  kind: "stove" },
    { x: 2090, y: 150,  w: 76,  h: 64,  kind: "fridge" },
    { x: 1940, y: 295,  w: 150, h: 54,  kind: "table" },

    // PATIO SOLEADO (780..1500, 20..500)
    { x: 1085, y: 215,  w: 110, h: 110, kind: "fountain" },
    { x: 870,  y: 120,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 1315, y: 120,  w: 96,  h: 34,  kind: "parkbench" },
    { x: 880,  y: 380,  w: 44,  h: 44,  kind: "planter" },
    { x: 1355, y: 380,  w: 44,  h: 44,  kind: "planter" }
  ];

  // Decoraciones no-sólidas (alfombras, manchas, flores, líneas de estacionamiento)
  const decor = [
    { room: "sala",   x: 970,  y: 785,  w: 340, h: 240, kind: "rug",   c1: "#4c2230", c2: "#7a3b4c" },
    { room: "biblio", x: 240,  y: 860,  w: 290, h: 210, kind: "rug",   c1: "#2d3b54", c2: "#506a8a" },
    { room: "garaje", x: 1750, y: 740,  w: 300, h: 180, kind: "bay" },
    { room: "lab",    x: 240,  y: 230,  w: 280, h: 115, kind: "hazard" }
  ];

  return { walls, doors, wallWeapons, furniture, decor };
}

function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function buildRoundsHouseCanvas(house) {
  const c = document.createElement("canvas");
  c.width = ROUNDS_W;
  c.height = ROUNDS_H;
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
  paintRoom(1520, 20,  740, 480, "#2c3c44", "#212e35", "COCINA");
  paintRoom(20,   520, 740, 980, "#382624", "#2b1d1b", "BIBLIOTECA");
  paintRoom(780,  520, 720, 980, "#2c2838", "#221e2c", "SALA CENTRAL");
  paintRoom(1520, 520, 740, 980, "#262d38", "#1d222b", "GARAJE");

  // ---- PATIO SOLEADO (COLORIDO, LUZ DEL SOL, CÉSPED VIVO Y FLORES!) ----
  const P = PATIO_RECT;
  for (let py = P.y; py < P.y + P.h; py += 24) {
    for (let px = P.x; px < P.x + P.w; px += 24) {
      const odd = (((px - P.x) / 24 + (py - P.y) / 24) & 1) === 0;
      R(g, px, py, 24, 24, odd ? "#4ea84f" : "#3f9142");
    }
  }
  // Caminos de terracota en cruz hacia la fuente y puertas
  R(g, P.x, 224, P.w, 72, "#d8a875");
  R(g, P.x, 232, P.w, 56, "#e6be8a");
  R(g, 1104, P.y, 72, P.h, "#d8a875");
  R(g, 1112, P.y, 56, P.h, "#e6be8a");
  for (let lx = P.x + 8; lx < P.x + P.w; lx += 32) R(g, lx, 226, 2, 68, "#bd8c59");
  for (let ly = P.y + 8; ly < P.y + P.h; ly += 32) R(g, 1106, ly, 68, 2, "#bd8c59");

  // Macizos de flores alegres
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
  // Rayos diagonales cálidos del sol sobre el patio
  g.save();
  g.fillStyle = "rgba(255, 241, 168, 0.16)";
  for (let b = 0; b < 4; b++) {
    const bx = P.x + 60 + b * 175;
    g.beginPath();
    g.moveTo(bx, P.y);
    g.lineTo(bx + 78, P.y);
    g.lineTo(bx - 42, P.y + P.h);
    g.lineTo(bx - 120, P.y + P.h);
    g.closePath();
    g.fill();
  }
  g.restore();
  g.font = "bold 16px monospace";
  g.fillStyle = "rgba(255, 250, 210, 0.72)";
  g.textAlign = "center";
  g.fillText("PATIO SOLEADO", P.x + P.w / 2, P.y + 36);
  g.textAlign = "left";

  // Decoraciones no-sólidas
  house.decor.forEach((d) => {
    if (d.kind === "rug") {
      R(g, d.x, d.y, d.w, d.h, d.c1);
      R(g, d.x + 8, d.y + 8, d.w - 16, d.h - 16, d.c2);
      R(g, d.x + 18, d.y + 18, d.w - 36, d.h - 36, d.c1);
    } else if (d.kind === "bay") {
      g.strokeStyle = "rgba(250, 204, 21, 0.35)";
      g.lineWidth = 4;
      g.strokeRect(d.x, d.y, d.w, d.h);
    } else if (d.kind === "hazard") {
      for (let hx = d.x; hx < d.x + d.w; hx += 24) {
        R(g, hx, d.y, 12, 8, "#eab308");
        R(g, hx + 12, d.y, 12, 8, "#18181b");
      }
    }
  });

  // Pequeños detalles de ambiente (libros caídos, charcos de aceite, cables)
  for (let i = 0; i < 14; i++) {
    R(g, 80 + ((i * 93) % 620), 600 + ((i * 127) % 800), 10, 7, i % 2 === 0 ? "#8b2d3c" : "#3a5a8a");
  }
  R(g, 1840, 910, 88, 36, "rgba(10, 12, 18, 0.52)"); // mancha aceite garaje
  R(g, 1080, 1080, 42, 18, "rgba(110, 24, 34, 0.36)"); // rastro en sala

  // Muebles y obstáculos con mucho detalle
  house.furniture.forEach((f) => {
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
        // Faros
        R(g, f.x + f.w - 6, f.y + 14, 5, 16, "#fef08a");
        R(g, f.x + f.w - 6, f.y + f.h - 30, 5, 16, "#fef08a");
        // Llantas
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
      default:
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "table" || f.kind === "desk" || f.kind === "bench" ? "#5a3c32" : "#3a4559");
        R(g, f.x + 2, f.y + 2, f.w - 4, 5, "#876558");
    }
  });

  // Paredes
  house.walls.forEach((w) => {
    R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
    R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, PAL.wallMid);
    R(g, w.x + 2, w.y + 2, w.w - 4, 3, PAL.wallHi);
  });

  // Ventanales iluminados en el muro sur del Patio Soleado (dejan ver el sol desde Sala Central!)
  for (let wx = 860; wx <= 1320; wx += 150) {
    R(g, wx, 502, 104, 16, "#fef08a");
    R(g, wx + 4, 504, 96, 12, "#86efac");
  }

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
  // Base proyectora en el piso/pared
  const baseG = g.createRadialGradient(sx, sy + 14, 3, sx, sy + 14, 32);
  baseG.addColorStop(0, `${col}66`);
  baseG.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = baseG;
  g.fillRect(sx - 34, sy - 10, 68, 44);
  g.strokeStyle = col;
  g.lineWidth = 1.5;
  g.beginPath(); g.ellipse(sx, sy + 14, 24, 7, 0, 0, Math.PI * 2); g.stroke();

  // Haz de luz hacia arriba
  g.fillStyle = `${col}1c`;
  g.beginPath();
  g.moveTo(sx - 20, sy + 14);
  g.lineTo(sx + 20, sy + 14);
  g.lineTo(sx + 32, sy - 28);
  g.lineTo(sx - 32, sy - 28);
  g.closePath();
  g.fill();

  // Silueta grande y detallada del arma mirando hacia la pantalla!
  g.translate(sx, sy - 10 + bob);
  const pulse = 0.78 + Math.sin(now * 0.008) * 0.16;
  g.globalAlpha = pulse;
  g.fillStyle = col;
  g.shadowColor = col;
  g.shadowBlur = 10;

  if (ww.weaponId === "smg") {
    R(g, -22, -6, 36, 9, col);      // cuerpo
    R(g, 14, -4, 12, 4, col);       // cañón
    R(g, -18, 3, 7, 11, col);       // empuñadura
    R(g, -2, 3, 6, 15, col);        // cargador recto
    R(g, -28, -5, 7, 6, col);       // culata
  } else if (ww.weaponId === "shotgun") {
    R(g, -30, -2, 16, 8, col);      // culata
    R(g, -14, -5, 42, 6, col);      // cañón largo
    R(g, -4, 1, 20, 4, col);        // guardamanos bomba
    R(g, -14, 1, 7, 9, col);        // agarre
  } else if (ww.weaponId === "revolver") {
    R(g, -12, -6, 32, 6, col);      // cañón grueso
    R(g, -6, -4, 11, 10, col);      // tambor
    R(g, -14, 0, 7, 14, col);       // cacha curva
  } else if (ww.weaponId === "rifle") {
    R(g, -32, -3, 14, 7, col);      // culata
    R(g, -18, -6, 40, 8, col);      // receptor
    R(g, 22, -4, 14, 4, col);       // cañón largo
    R(g, -6, 2, 7, 14, col);        // cargador curvo
    R(g, -17, 2, 6, 10, col);       // agarre
    R(g, -8, -11, 14, 5, col);      // mira superior
  } else {
    R(g, -12, -6, 26, 7, col);
    R(g, -11, 1, 8, 12, col);
  }

  // Líneas de escaneo holográfico
  g.shadowBlur = 0;
  g.fillStyle = "rgba(255,255,255,0.45)";
  const scanY = -12 + ((now * 0.03) % 26);
  g.fillRect(-30, scanY, 60, 2);

  g.restore();
}
