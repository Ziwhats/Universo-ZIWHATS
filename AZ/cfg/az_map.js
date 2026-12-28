// A-Z · Mapa DOBLE de Miraflores, Lima (5760x4080) con renderizado por chunks (60 FPS en móvil/tablet!)
// Incluye:
//  - AV. AREQUIPA (gran bulevar doble con berma central arbolada y pistas a ambos lados)
//  - PARQUE KENNEDY (gran zona verde con árboles, senderos, rotonda central, bancas y veredas)
//  - CALLE DE LAS PIZZAS (Pasaje San Ramón con adoquines cálidos, mesas con sombrillas y pizzerías)
//  - Casas y locales grandes e ingresables en ambos extremos del mapa (10 edificios!)

import { PAL } from "./az_sprites.js?v=20261228a";

export const WORLD_W = 8640;
export const WORLD_H = 6120;
export const CHUNK_W = 960;
export const CHUNK_H = 680;

// ---- AVENIDAS Y CALLES ----
export const AV_AREQUIPA = { x: 560, w: 380, medianX: 730, medianW: 40, name: "Av. Arequipa" };
export const H_ROADS = [
  { y: 660, h: 190, name: "Av. Óscar R. Benavides" },
  { y: 3180, h: 190, name: "Calle Shell" },
  { y: 4460, h: 190, name: "Av. 28 de Julio" },
  { y: 5380, h: 170, name: "Malecón Balta" }
];
export const V_ROADS = [
  { x: 1180, w: 170, name: "Av. Diagonal" },
  { x: 4220, w: 190, name: "Av. José Larco" },
  { x: 5000, w: 170, name: "Calle Tarata" },
  { x: 6260, w: 190, name: "Av. Paseo de la República" },
  { x: 7340, w: 170, name: "Av. Reducto" }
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

// ---- MALECÓN CISNEROS (PARQUE COSTERO ARBOLADO · INICIO DE DIEGO) ----
export const MALECON_CISNEROS = {
  x: 1460,
  y: 4680,
  w: 2640,
  h: 680,
  name: "Malecón Cisneros"
};
export const MALECON_SPAWN = { x: 2780, y: 5040 };
// Hito icónico junto al spawn de Diego: Crepería Beso Francés (Malecón Cisneros, Miraflores)
export const BESO_FRANCES = {
  x: 2492,
  y: 4966,
  w: 158,
  h: 72,
  name: "Beso Francés"
};

export function createMirafloresBuildings() {
  const mkHouse = ({ id, name, x, y, w, h, floorStyle, style, doors, interiorWalls = [], furniture = [], shelves = [], loot = [] }) => {
    const wt = 18;
    const walls = [];
    const bySide = { north: [], south: [], west: [], east: [] };
    doors.forEach((d) => bySide[d.side].push(d));

    const addH = (py, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let c = x;
      for (const d of sorted) {
        if (d.pos > c) walls.push({ x: c, y: py, w: d.pos - c, h: wt, isOccluder: true });
        c = d.pos + d.len;
      }
      if (c < x + w) walls.push({ x: c, y: py, w: x + w - c, h: wt, isOccluder: true });
    };
    const addV = (px, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let c = y;
      for (const d of sorted) {
        if (d.pos > c) walls.push({ x: px, y: c, w: wt, h: d.pos - c, isOccluder: true });
        c = d.pos + d.len;
      }
      if (c < y + h) walls.push({ x: px, y: c, w: wt, h: y + h - c, isOccluder: true });
    };
    addH(y, bySide.north);
    addH(y + h - wt, bySide.south);
    addV(x, bySide.west);
    addV(x + w - wt, bySide.east);
    interiorWalls.forEach((iw) => walls.push({ x: iw.x, y: iw.y, w: iw.w, h: iw.h, isOccluder: true }));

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

    const shelfObjs = shelves.map((s, i) => ({
      id: `${id}_s${i}`,
      buildingId: id,
      name: s.name || "Estante",
      kind: s.kind || "wood",
      x: s.x, y: s.y, w: s.w, h: s.h,
      searched: false,
      items: (s.items || []).map((it) => ({ item: it.item, qty: it.qty || 1 })),
      foundAny: (s.items || []).length > 0
    }));

    // Auto-generar ventanas exteriores en tramos largos de pared (lejos de puertas y esquinas)
    const windows = [];
    const winLen = 64;
    const minWallForWin = 128;
    walls.forEach((wl) => {
      const isH = wl.h <= wt + 1 && wl.w >= minWallForWin;
      const isV = wl.w <= wt + 1 && wl.h >= minWallForWin;
      if (!isH && !isV) return;
      if (isH) {
        const side = Math.abs(wl.y - y) <= 2 ? "north" : (Math.abs(wl.y - (y + h - wt)) <= 2 ? "south" : null);
        if (!side) return;
        const count = wl.w >= 480 ? 3 : (wl.w >= 300 ? 2 : 1);
        for (let k = 0; k < count; k++) {
          const cxWin = wl.x + ((k + 1) / (count + 1)) * wl.w;
          windows.push({
            side, x: Math.round(cxWin - winLen / 2), y: wl.y, w: winLen, h: wl.h,
            nx: 0, ny: side === "north" ? -1 : 1
          });
        }
      } else {
        const side = Math.abs(wl.x - x) <= 2 ? "west" : (Math.abs(wl.x - (x + w - wt)) <= 2 ? "east" : null);
        if (!side) return;
        const count = wl.h >= 480 ? 3 : (wl.h >= 300 ? 2 : 1);
        for (let k = 0; k < count; k++) {
          const cyWin = wl.y + ((k + 1) / (count + 1)) * wl.h;
          windows.push({
            side, x: wl.x, y: Math.round(cyWin - winLen / 2), w: wl.w, h: winLen,
            nx: side === "west" ? -1 : 1, ny: 0
          });
        }
      }
    });

    return {
      id, name, x, y, w, h, wt, floorStyle, style,
      roofAlpha: 1, walls, doors: doorObjs, windows,
      breaches: [], wallStress: {},
      furniture, shelves: shelfObjs,
      loot: loot.map((l, i) => ({ id: `${id}_l${i}`, taken: false, ...l }))
    };
  };

  const baseList = [
    // EXTREMO OESTE (Al otro lado de Av. Arequipa — estructuras ampliadas!)
    mkHouse({
      id: "bodega_aqp", name: "Bodega Arequipa",
      x: 50, y: 940, w: 455, h: 590, floorStyle: "wood", style: 0,
      doors: [{ side: "east", pos: 1200, len: 68, locked: false }],
      interiorWalls: [
        { x: 68, y: 1280, w: 175, h: 16 },
        { x: 350, y: 1280, w: 137, h: 16 }
      ],
      furniture: [
        { x: 140, y: 1090, w: 140, h: 32, kind: "counter" },
        { x: 150, y: 1360, w: 130, h: 34, kind: "table" }
      ],
      shelves: [
        { x: 96, y: 964, w: 125, h: 26, name: "Estante de abarrotes", kind: "wood", items: [{ item: "energy", qty: 1 }, { item: "bandage", qty: 1 }] },
        { x: 310, y: 1482, w: 135, h: 26, name: "Repisa del fondo", kind: "metal", items: [{ item: "bandage", qty: 2 }] }
      ],
      loot: [{ x: 220, y: 1180, item: "bandage" }, { x: 230, y: 1440, item: "energy" }]
    }),
    mkHouse({
      id: "residencia_pardo", name: "Residencia Pardo",
      x: 50, y: 1680, w: 455, h: 630, floorStyle: "tile", style: 2,
      doors: [{ side: "east", pos: 1960, len: 68, locked: true }],
      interiorWalls: [
        { x: 68, y: 2010, w: 185, h: 16 },
        { x: 358, y: 2010, w: 129, h: 16 }
      ],
      furniture: [
        { x: 140, y: 1840, w: 140, h: 34, kind: "table" },
        { x: 140, y: 2120, w: 160, h: 32, kind: "counter" }
      ],
      shelves: [
        { x: 110, y: 1704, w: 130, h: 26, name: "Librero de sala", kind: "wood", items: [{ item: "bandage", qty: 1 }] },
        { x: 295, y: 2262, w: 135, h: 26, name: "Alacena familiar", kind: "wood", items: [{ item: "medkit", qty: 1 }, { item: "energy", qty: 1 }] }
      ],
      loot: [{ x: 250, y: 1920, item: "medkit" }, { x: 210, y: 2200, item: "bandage" }]
    }),
    mkHouse({
      id: "taller_ovalo", name: "Taller Óvalo",
      x: 50, y: 2480, w: 455, h: 590, floorStyle: "tile", style: 1,
      doors: [{ side: "east", pos: 2740, len: 68, locked: false }],
      interiorWalls: [
        { x: 68, y: 2790, w: 170, h: 16 },
        { x: 344, y: 2790, w: 143, h: 16 }
      ],
      furniture: [
        { x: 150, y: 2640, w: 160, h: 36, kind: "counter" },
        { x: 150, y: 2900, w: 140, h: 34, kind: "table" }
      ],
      shelves: [
        { x: 110, y: 2504, w: 135, h: 26, name: "Estante de herramientas", kind: "metal", items: [{ item: "energy", qty: 2 }] },
        { x: 280, y: 3022, w: 140, h: 26, name: "Repisa de repuestos", kind: "metal", items: [{ item: "bandage", qty: 1 }] }
      ],
      loot: [{ x: 260, y: 2720, item: "energy" }, { x: 220, y: 2970, item: "bandage" }]
    }),

    // NORTE DE PARQUE KENNEDY (Iglesia Virgen Milagrosa y Municipalidad — mucho más grandes!)
    mkHouse({
      id: "iglesia", name: "Iglesia Virgen Milagrosa",
      x: 1460, y: 70, w: 760, h: 540, floorStyle: "church", style: "church",
      doors: [
        { side: "south", pos: 1806, len: 72, locked: false },
        { side: "east", pos: 310, len: 62, locked: true }
      ],
      interiorWalls: [
        { x: 1478, y: 290, w: 220, h: 16 },
        { x: 1982, y: 290, w: 220, h: 16 }
      ],
      furniture: [
        { x: 1580, y: 360, w: 150, h: 26, kind: "bench" },
        { x: 1950, y: 360, w: 150, h: 26, kind: "bench" },
        { x: 1580, y: 455, w: 150, h: 26, kind: "bench" },
        { x: 1950, y: 455, w: 150, h: 26, kind: "bench" },
        { x: 1755, y: 155, w: 170, h: 38, kind: "counter" }
      ],
      shelves: [
        { x: 1495, y: 94, w: 125, h: 26, name: "Estante de sacristía", kind: "wood", items: [{ item: "medkit", qty: 1 }] },
        { x: 2050, y: 94, w: 125, h: 26, name: "Armario de ofrendas", kind: "wood", items: [{ item: "bandage", qty: 2 }] }
      ],
      loot: [{ x: 1840, y: 240, item: "medkit" }, { x: 1620, y: 200, item: "bandage" }]
    }),
    mkHouse({
      id: "muni", name: "Municipalidad de Miraflores",
      x: 2400, y: 70, w: 800, h: 540, floorStyle: "tile", style: 1,
      doors: [
        { side: "south", pos: 2766, len: 72, locked: true },
        { side: "west", pos: 310, len: 62, locked: false }
      ],
      interiorWalls: [
        { x: 2650, y: 88, w: 16, h: 210 },
        { x: 2934, y: 88, w: 16, h: 210 }
      ],
      furniture: [
        { x: 2680, y: 220, w: 240, h: 32, kind: "counter" },
        { x: 2490, y: 390, w: 130, h: 36, kind: "table" },
        { x: 2970, y: 390, w: 130, h: 36, kind: "table" }
      ],
      shelves: [
        { x: 2436, y: 94, w: 130, h: 26, name: "Archivo municipal", kind: "metal", items: [{ item: "energy", qty: 1 }] },
        { x: 3020, y: 94, w: 130, h: 26, name: "Estante de auxilio", kind: "med", items: [{ item: "medkit", qty: 1 }, { item: "bandage", qty: 1 }] }
      ],
      loot: [{ x: 2800, y: 340, item: "energy" }, { x: 3040, y: 250, item: "bandage" }]
    }),

    // CALLE DE LAS PIZZAS (Pizzerías ampliadas!)
    mkHouse({
      id: "pizzeria_sr", name: "Pizzería San Ramón",
      x: 4470, y: 1230, w: 470, h: 490, floorStyle: "pizza", style: "pizza",
      doors: [{ side: "south", pos: 4672, len: 68, locked: false }],
      interiorWalls: [
        { x: 4488, y: 1470, w: 160, h: 16 },
        { x: 4756, y: 1470, w: 166, h: 16 }
      ],
      furniture: [
        { x: 4545, y: 1350, w: 170, h: 32, kind: "counter" },
        { x: 4740, y: 1560, w: 120, h: 36, kind: "table" }
      ],
      shelves: [
        { x: 4505, y: 1254, w: 130, h: 26, name: "Despensa de cocina", kind: "wood", items: [{ item: "energy", qty: 2 }] },
        { x: 4770, y: 1254, w: 130, h: 26, name: "Estante de bebidas", kind: "metal", items: [{ item: "energy", qty: 1 }, { item: "bandage", qty: 1 }] }
      ],
      loot: [{ x: 4640, y: 1420, item: "energy" }, { x: 4820, y: 1635, item: "bandage" }]
    }),
    mkHouse({
      id: "trattoria", name: "Trattoria Bellini",
      x: 4470, y: 2290, w: 470, h: 490, floorStyle: "pizza", style: "pizza",
      doors: [{ side: "north", pos: 4672, len: 68, locked: true }],
      interiorWalls: [
        { x: 4488, y: 2530, w: 160, h: 16 },
        { x: 4756, y: 2530, w: 166, h: 16 }
      ],
      furniture: [
        { x: 4550, y: 2600, w: 160, h: 32, kind: "counter" },
        { x: 4740, y: 2410, w: 120, h: 36, kind: "table" }
      ],
      shelves: [
        { x: 4505, y: 2732, w: 135, h: 26, name: "Bodega trasera", kind: "wood", items: [{ item: "medkit", qty: 1 }] },
        { x: 4760, y: 2732, w: 135, h: 26, name: "Estante de suministros", kind: "metal", items: [{ item: "bandage", qty: 1 }, { item: "energy", qty: 1 }] }
      ],
      loot: [{ x: 4650, y: 2660, item: "medkit" }, { x: 4810, y: 2475, item: "bandage" }]
    }),

    // EXTREMO ESTE (Al otro lado de Calle Tarata — Café Larco ampliado!)
    mkHouse({
      id: "cafe_larco", name: "Café Larco",
      x: 5230, y: 1380, w: 720, h: 700, floorStyle: "wood", style: 2,
      doors: [{ side: "west", pos: 1700, len: 68, locked: false }],
      interiorWalls: [
        { x: 5560, y: 1398, w: 16, h: 260 },
        { x: 5560, y: 1785, w: 16, h: 277 }
      ],
      furniture: [
        { x: 5690, y: 1550, w: 160, h: 34, kind: "counter" },
        { x: 5340, y: 1560, w: 120, h: 42, kind: "table" },
        { x: 5340, y: 1850, w: 120, h: 42, kind: "table" }
      ],
      shelves: [
        { x: 5270, y: 1404, w: 140, h: 26, name: "Estante de café", kind: "wood", items: [{ item: "energy", qty: 2 }] },
        { x: 5720, y: 2032, w: 150, h: 26, name: "Alacena dulce", kind: "wood", items: [{ item: "bandage", qty: 1 }] }
      ],
      loot: [{ x: 5720, y: 1680, item: "energy" }, { x: 5400, y: 1960, item: "bandage" }]
    }),

    // EXTREMO SUR (Farmacia Shell y Edificio Berlín — ampliados!)
    mkHouse({
      id: "farmacia", name: "Farmacia Shell",
      x: 1520, y: 3450, w: 760, h: 590, floorStyle: "tile", style: 1,
      doors: [{ side: "north", pos: 1866, len: 72, locked: true }],
      interiorWalls: [
        { x: 1790, y: 3740, w: 16, h: 282 },
        { x: 2020, y: 3740, w: 16, h: 282 }
      ],
      furniture: [
        { x: 1600, y: 3610, w: 140, h: 30, kind: "counter" },
        { x: 2050, y: 3610, w: 140, h: 30, kind: "counter" },
        { x: 1825, y: 3820, w: 175, h: 30, kind: "counter" }
      ],
      shelves: [
        { x: 1555, y: 3992, w: 140, h: 26, name: "Estante de medicinas", kind: "med", items: [{ item: "medkit", qty: 1 }, { item: "bandage", qty: 2 }] },
        { x: 2095, y: 3992, w: 140, h: 26, name: "Vitrina de botiquines", kind: "med", items: [{ item: "medkit", qty: 2 }] },
        { x: 1555, y: 3474, w: 140, h: 26, name: "Góndola de vendas", kind: "med", items: [{ item: "bandage", qty: 2 }, { item: "energy", qty: 1 }] }
      ],
      loot: [{ x: 1910, y: 3700, item: "medkit" }, { x: 1710, y: 3710, item: "bandage" }]
    }),
    mkHouse({
      id: "berlin", name: "Edificio Berlín",
      x: 2440, y: 3450, w: 760, h: 590, floorStyle: "wood", style: 0,
      doors: [{ side: "north", pos: 2786, len: 72, locked: false }],
      interiorWalls: [
        { x: 2458, y: 3755, w: 230, h: 16 },
        { x: 2952, y: 3755, w: 230, h: 16 }
      ],
      furniture: [
        { x: 2560, y: 3580, w: 140, h: 38, kind: "table" },
        { x: 2960, y: 3580, w: 140, h: 38, kind: "table" },
        { x: 2750, y: 3850, w: 150, h: 32, kind: "counter" }
      ],
      shelves: [
        { x: 2480, y: 3992, w: 140, h: 26, name: "Estante del vestíbulo", kind: "wood", items: [{ item: "energy", qty: 1 }, { item: "bandage", qty: 1 }] },
        { x: 3010, y: 3992, w: 140, h: 26, name: "Repisa del conserje", kind: "metal", items: [{ item: "medkit", qty: 1 }] }
      ],
      loot: [{ x: 2680, y: 3690, item: "energy" }, { x: 3030, y: 3690, item: "bandage" }]
    })
  ];

  // COMISARÍAS GARANTIZADAS (MUCHO MÁS GRANDES con armeros de munición 9mm y salas interiores!)
  baseList.push(mkHouse({
    id: "comisaria_miraflores", name: "Comisaría Miraflores",
    x: 3340, y: 70, w: 760, h: 540, floorStyle: "police", style: "police",
    doors: [
      { side: "south", pos: 3686, len: 72, locked: false },
      { side: "west", pos: 310, len: 62, locked: false }
    ],
    interiorWalls: [
      { x: 3630, y: 88, w: 16, h: 220 },
      { x: 3810, y: 88, w: 16, h: 220 }
    ],
    furniture: [
      { x: 3440, y: 340, w: 150, h: 32, kind: "counter" },
      { x: 3860, y: 370, w: 140, h: 32, kind: "table" }
    ],
    shelves: [
      { x: 3380, y: 94, w: 140, h: 26, name: "Armero policial", kind: "ammo", items: [{ item: "ammo", qty: 16 }, { item: "bandage", qty: 1 }] },
      { x: 3880, y: 94, w: 140, h: 26, name: "Casillero de patrulla", kind: "ammo", items: [{ item: "ammo", qty: 12 }, { item: "energy", qty: 1 }] },
      { x: 3910, y: 558, w: 140, h: 26, name: "Botiquín policial", kind: "med", items: [{ item: "medkit", qty: 1 }] }
    ],
    loot: []
  }));
  baseList.push(mkHouse({
    id: "comisaria_shell", name: "Comisaría Shell",
    x: 3340, y: 3450, w: 760, h: 590, floorStyle: "police", style: "police",
    doors: [{ side: "north", pos: 3686, len: 72, locked: false }],
    interiorWalls: [
      { x: 3358, y: 3760, w: 240, h: 16 },
      { x: 3842, y: 3760, w: 240, h: 16 }
    ],
    furniture: [
      { x: 3470, y: 3610, w: 160, h: 32, kind: "counter" },
      { x: 3830, y: 3610, w: 140, h: 32, kind: "table" }
    ],
    shelves: [
      { x: 3390, y: 3992, w: 145, h: 26, name: "Armero principal", kind: "ammo", items: [{ item: "ammo", qty: 18 }] },
      { x: 3890, y: 3992, w: 145, h: 26, name: "Depósito táctico", kind: "ammo", items: [{ item: "ammo", qty: 12 }, { item: "bandage", qty: 1 }] }
    ],
    loot: []
  }));

  // GENERADOR PROCEDURAL DE CASAS, TIENDAS Y COMISARÍAS EN EL MAPA AMPLIADO
  const procNames = [
    "Casa Angamos", "Bodega Pardo", "Panadería Tarata", "Hostal Balboa",
    "Residencia Grau", "Librería Bolognesi", "Botica Larco", "Taller Reducto",
    "Café Benavides", "Casa 28 de Julio", "Minimarket Shell", "Galería Óvalo",
    "Ferretería Sur", "Residencia Alcanfores", "Bodega La Paz", "Casa Malecón",
    "Estudio Esperanza", "Pensión Dos de Mayo", "Bazar Mendiburu", "Casa Colón"
  ];
  const rectOverlap = (a, b, pad = 0) =>
    a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;
  const isBlockedForBuilding = (cand, neighborPad = 60) => {
    if (cand.x < 100 || cand.y < 100 || cand.x + cand.w > WORLD_W - 100 || cand.y + cand.h > WORLD_H - 100) return true;
    // AV_AREQUIPA no tiene .y/.h; usar rectángulo de alto completo para evitar casas sobre la pista!
    if (rectOverlap(cand, { x: AV_AREQUIPA.x, y: 0, w: AV_AREQUIPA.w, h: WORLD_H }, 44)) return true;
    if (rectOverlap(cand, PARQUE_KENNEDY, 56)) return true;
    if (rectOverlap(cand, MALECON_CISNEROS, 60)) return true;
    if (rectOverlap(cand, CALLE_PIZZAS, 42)) return true;
    for (let i = 0; i < H_ROADS.length; i++) {
      const hr = H_ROADS[i];
      if (rectOverlap(cand, { x: 0, y: hr.y, w: WORLD_W, h: hr.h }, 42)) return true;
    }
    for (let i = 0; i < V_ROADS.length; i++) {
      const vr = V_ROADS[i];
      if (rectOverlap(cand, { x: vr.x, y: 0, w: vr.w, h: WORLD_H }, 42)) return true;
    }
    for (let i = 0; i < baseList.length; i++) {
      if (rectOverlap(cand, baseList[i], neighborPad)) return true;
    }
    return false;
  };
  const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const rollShelfItems = (isPolice) => {
    if (isPolice) {
      return Math.random() < 0.72
        ? [{ item: "ammo", qty: randInt(10, 18) }, ...(Math.random() < 0.4 ? [{ item: "bandage", qty: 1 }] : [])]
        : [{ item: "medkit", qty: 1 }, { item: "ammo", qty: randInt(6, 10) }];
    }
    const pool = [];
    const r = Math.random();
    if (r < 0.45) pool.push({ item: "bandage", qty: randInt(1, 2) });
    else if (r < 0.76) pool.push({ item: "energy", qty: 1 });
    else pool.push({ item: "medkit", qty: 1 });
    if (Math.random() < 0.45) {
      const second = Math.random() < 0.55 ? "bandage" : "energy";
      if (!pool.some((it) => it.item === second)) pool.push({ item: second, qty: 1 });
    }
    return pool;
  };

  let procPoliceCount = 0;
  let procCount = 0;
  for (let tries = 0; tries < 1800 && procCount < 24; tries++) {
    const wantPolice = procPoliceCount < 2 && procCount >= 4 && (tries % 17 === 0);
    const w = wantPolice ? randInt(660, 760) : randInt(520, 660);
    const h = wantPolice ? randInt(500, 560) : randInt(440, 540);
    let x, y, blockedSide = null;
    const makeNeighbor = !wantPolice && procCount >= 2 && Math.random() < 0.48;
    if (makeNeighbor) {
      const procOnly = baseList.filter((b) => b.id.startsWith("proc_b_"));
      const anchor = procOnly[randInt(0, procOnly.length - 1)];
      const side = randInt(0, 1); // 0 = derecha, 1 = izquierda (casas juntas en cuadra!)
      const gap = randInt(16, 28);
      x = side === 0 ? (anchor.x + anchor.w + gap) : (anchor.x - w - gap);
      y = anchor.y;
      blockedSide = side === 0 ? "west" : "east";
      if (isBlockedForBuilding({ x, y, w, h }, 10)) continue;
    } else {
      x = randInt(90, WORLD_W - w - 90);
      y = randInt(90, WORLD_H - h - 90);
      if (isBlockedForBuilding({ x, y, w, h }, 56)) continue;
    }

    const sides = ["north", "south", "west", "east"].filter((s) => s !== blockedSide);
    const dSide = sides[randInt(0, sides.length - 1)];
    const dLen = 70;
    const dPos = (dSide === "north" || dSide === "south")
      ? Math.round(x + w / 2 - dLen / 2)
      : Math.round(y + h / 2 - dLen / 2);
    const locked = wantPolice ? false : Math.random() < 0.30;

    // Muro interior con vano amplio (108px) para sombras estilo Darkwood dentro de cada casa!
    const interiorWalls = [];
    if (dSide === "north" || dSide === "south") {
      const wy = Math.round(y + h * 0.5);
      const gapW = 112;
      const leftW = Math.round((w - 36 - gapW) / 2);
      if (leftW > 60) {
        interiorWalls.push({ x: x + 18, y: wy - 8, w: leftW, h: 16 });
        interiorWalls.push({ x: x + 18 + leftW + gapW, y: wy - 8, w: leftW, h: 16 });
      }
    } else {
      const wx = Math.round(x + w * 0.5);
      const gapH = 112;
      const topH = Math.round((h - 36 - gapH) / 2);
      if (topH > 60) {
        interiorWalls.push({ x: wx - 8, y: y + 18, w: 16, h: topH });
        interiorWalls.push({ x: wx - 8, y: y + 18 + topH + gapH, w: 16, h: topH });
      }
    }

    const furn = [
      { x: x + Math.round(w * 0.14), y: y + Math.round(h * 0.24), w: Math.round(w * 0.24), h: 32, kind: "counter" },
      { x: x + Math.round(w * 0.62), y: y + Math.round(h * 0.68), w: Math.round(w * 0.24), h: 34, kind: "table" }
    ];
    const shelves = [];
    // Estante 1 (pared norte si no tiene puerta norte; si no, pared sur)
    if (dSide !== "north") {
      shelves.push({
        x: x + 32, y: y + 24, w: Math.min(140, Math.round(w * 0.28)), h: 26,
        name: wantPolice ? "Armero policial" : "Estante principal",
        kind: wantPolice ? "ammo" : (Math.random() < 0.5 ? "wood" : "metal"),
        items: rollShelfItems(wantPolice)
      });
    }
    if (dSide !== "south") {
      shelves.push({
        x: x + w - Math.min(140, Math.round(w * 0.28)) - 32, y: y + h - 48, w: Math.min(140, Math.round(w * 0.28)), h: 26,
        name: wantPolice ? "Casillero táctico" : "Repisa trasera",
        kind: wantPolice ? "ammo" : (Math.random() < 0.25 ? "med" : "wood"),
        items: rollShelfItems(wantPolice)
      });
    }
    if (shelves.length === 0) {
      shelves.push({
        x: x + 32, y: y + h - 48, w: 130, h: 26,
        name: wantPolice ? "Armero policial" : "Estante interior",
        kind: wantPolice ? "ammo" : "wood",
        items: rollShelfItems(wantPolice)
      });
    }

    const name = wantPolice
      ? `Comisaría Sector ${procPoliceCount + 3}`
      : `${procNames[procCount % procNames.length]}${procCount >= procNames.length ? " II" : ""}`;
    baseList.push(mkHouse({
      id: wantPolice ? `proc_pol_${procPoliceCount}` : `proc_b_${procCount}`,
      name,
      x, y, w, h,
      floorStyle: wantPolice ? "police" : ["wood", "tile", "pizza"][randInt(0, 2)],
      style: wantPolice ? "police" : randInt(0, 2),
      doors: [{ side: dSide, pos: dPos, len: dLen, locked }],
      interiorWalls,
      furniture: furn,
      shelves,
      loot: []
    }));
    if (wantPolice) procPoliceCount++;
    procCount++;
  }

  return baseList;
}

// ---- CADÁVERES DE POLICÍAS CON MUNICIÓN 9mm ----
export function createPoliceBodies(buildings = []) {
  const bodies = [];
  const hitRect = (r, x, y, pad = 22) =>
    x + pad > r.x && x - pad < r.x + r.w && y + pad > r.y && y - pad < r.y + r.h;
  const dirs = ["left", "right"];

  // Policías garantizados en zonas clave (Av. Arequipa, cerca de Parque Kennedy y frente a Comisarías!)
  const fixedSpots = [
    { x: 2890, y: 2110, ammo: 8 },  // Cerca del spawn en Parque Kennedy para que sea fácil de descubrir
    { x: 2680, y: 1580, ammo: 10 },
    { x: 3720, y: 635, ammo: 12 },  // Frente a Comisaría Miraflores
    { x: 3720, y: 3425, ammo: 12 }, // Frente a Comisaría Shell
    { x: 760, y: 1800, ammo: 9 },   // Av. Arequipa
    { x: 760, y: 2850, ammo: 10 },
    { x: 4700, y: 1960, ammo: 8 },  // Calle de las Pizzas
    { x: 2150, y: 3260, ammo: 10 }, // Calle Shell
    { x: 2890, y: 4540, ammo: 10 }  // Av. 28 de Julio (ruta Malecón -> Parque Kennedy)
  ];
  fixedSpots.forEach((sp, idx) => {
    bodies.push({ id: `pol_fix_${idx}`, x: sp.x, y: sp.y, ammo: sp.ammo, dir: dirs[idx % 2], looted: false });
  });

  // Policías adicionales desperdigados por el mapa ampliado
  let tries = 0;
  while (bodies.length < 24 && tries < 600) {
    tries++;
    const x = 160 + Math.random() * (WORLD_W - 320);
    const y = 160 + Math.random() * (WORLD_H - 320);
    if (Math.hypot(x - 2780, y - 2220) < 160) continue;
    if (Math.hypot(x - MALECON_SPAWN.x, y - MALECON_SPAWN.y) < 340) continue;
    if (buildings.some((b) => hitRect(b, x, y, 28))) continue;
    if (bodies.some((p) => Math.hypot(p.x - x, p.y - y) < 320)) continue;
    bodies.push({
      id: `pol_rand_${bodies.length}`,
      x: Math.round(x), y: Math.round(y),
      ammo: 6 + Math.floor(Math.random() * 7),
      dir: dirs[Math.floor(Math.random() * 2)],
      looted: false
    });
  }
  return bodies;
}

// ---- ARMAS REPARTIDAS POR EL MAPA DE MIRAFLORES ----
export function createWorldWeapons(buildings = []) {
  const pickups = [];
  const hitRect = (r, x, y, pad = 20) =>
    x + pad > r.x && x - pad < r.x + r.w && y + pad > r.y && y - pad < r.y + r.h;

  // Armas garantizadas en puntos icónicos (fáciles de descubrir!)
  const fixed = [
    { weaponId: "pistol",   x: 2780, y: 4580, indoor: false }, // Primera pistola saliendo del Malecón Cisneros!
    { weaponId: "bat",      x: 2680, y: 2150, indoor: false }, // Bate de béisbol en Parque Kennedy
    { weaponId: "shotgun",  x: 3720, y: 310,  indoor: true  }, // Escopeta dentro de Comisaría Miraflores
    { weaponId: "revolver", x: 3720, y: 3720, indoor: true  }, // Revólver dentro de Comisaría Shell
    { weaponId: "smg",      x: 4700, y: 1860, indoor: false }, // Subfusil en Calle de las Pizzas
    { weaponId: "rifle",    x: 2870, y: 340,  indoor: true  }, // Rifle táctico en Municipalidad
    { weaponId: "shotgun",  x: 310,  y: 1220, indoor: true  }, // Escopeta en Bodega Arequipa
    { weaponId: "bat",      x: 2940, y: 3690, indoor: true  }, // Bate en Edificio Berlín
    { weaponId: "smg",      x: 760,  y: 2350, indoor: false }, // Subfusil en Av. Arequipa
    { weaponId: "burst",    x: 3320, y: 2080, indoor: false }, // Carabina M16 en Parque Kennedy
    { weaponId: "autoshot", x: 2210, y: 2880, indoor: false }, // Escopeta Doble al sur del Parque
    { weaponId: "sniper",   x: 4120, y: 1460, indoor: false }, // Francotirador cerca de Calle de las Pizzas
    { weaponId: "lmg",      x: 1420, y: 980,  indoor: false }  // Ametralladora Pesada en Av. Arequipa Norte
  ];
  fixed.forEach((f, i) => pickups.push({ id: `wep_fix_${i}`, ...f, taken: false }));

  // Armas extra procedurales en el mapa ampliado y comisarías
  const pool = ["bat", "shotgun", "smg", "burst", "revolver", "autoshot", "rifle", "sniper", "lmg"];
  const procStations = buildings.filter((b) => b.id.startsWith("proc_pol_"));
  procStations.forEach((b, i) => {
    pickups.push({
      id: `wep_pol_${i}`,
      weaponId: i % 2 === 0 ? "shotgun" : "rifle",
      x: Math.round(b.x + b.w / 2),
      y: Math.round(b.y + b.h / 2 + 30),
      indoor: true,
      taken: false
    });
  });

  let tries = 0;
  while (pickups.length < 19 && tries < 500) {
    tries++;
    const x = 220 + Math.random() * (WORLD_W - 440);
    const y = 220 + Math.random() * (WORLD_H - 440);
    if (Math.hypot(x - 2780, y - 2220) < 280) continue;
    if (Math.hypot(x - MALECON_SPAWN.x, y - MALECON_SPAWN.y) < 380) continue;
    if (buildings.some((b) => hitRect(b, x, y, 24))) continue;
    if (pickups.some((p) => Math.hypot(p.x - x, p.y - y) < 420)) continue;
    pickups.push({
      id: `wep_rand_${pickups.length}`,
      weaponId: pool[Math.floor(Math.random() * pool.length)],
      x: Math.round(x), y: Math.round(y),
      indoor: false,
      taken: false
    });
  }
  return pickups;
}

// ---- ÁRBOLES DEL PARQUE KENNEDY + MALECÓN CISNEROS (VISTA CENITAL MIRAFLORES) + BERMA CENTRAL ----
function treeSeedFromPos(x, y) {
  let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function pushTree(x, y, big = false) {
  PARK_TREES.push({ x: Math.round(x), y: Math.round(y), big, seed: treeSeedFromPos(x, y) });
}
export const PARK_TREES = [];
// Bordes e interior verde del Parque Kennedy
for (let tx = 1560; tx <= 3980; tx += 220) {
  if (Math.abs(tx - 2780) < 220) continue; // Dejar libre camino norte/sur central
  pushTree(tx, 1090, false);
  pushTree(tx, 2930, false);
}
for (let ty = 1320; ty <= 2700; ty += 260) {
  if (Math.abs(ty - 2010) < 220) continue;
  pushTree(1580, ty, false);
  pushTree(3980, ty, false);
  pushTree(2140, ty, false);
  pushTree(3420, ty, false);
}
// Malecón Cisneros: árboles GRANDES estilo vista cenital orgánica (troncos ocluyen la luz!)
const cis = MALECON_CISNEROS;
const bf = BESO_FRANCES;
for (let tx = cis.x + 110; tx <= cis.x + cis.w - 110; tx += 195) {
  for (let ty = cis.y + 96; ty <= cis.y + cis.h - 140; ty += 165) {
    // Dejar libre el claro central de la siesta, el sendero norte hacia Parque Kennedy y Beso Francés
    if (Math.abs(tx - MALECON_SPAWN.x) < 120) continue;
    if (Math.hypot(tx - MALECON_SPAWN.x, ty - MALECON_SPAWN.y) < 195) continue;
    const jx = Math.round(Math.sin(tx * 0.13 + ty * 0.07) * 38);
    const jy = Math.round(Math.cos(tx * 0.09 - ty * 0.11) * 28);
    const px = tx + jx, py = ty + jy;
    if (px > bf.x - 76 && px < bf.x + bf.w + 80 && py > bf.y - 68 && py < bf.y + bf.h + 108) continue;
    pushTree(px, py, true);
  }
}
// Árboles en la berma central de Av. Arequipa!
for (let ty = 220; ty <= 3860; ty += 280) {
  if (Math.abs(ty - 755) < 180 || Math.abs(ty - 3275) < 180) continue;
  pushTree(AV_AREQUIPA.medianX + AV_AREQUIPA.medianW / 2, ty, false);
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
  // Malecón Cisneros (paseo costero)
  { x: 1820, y: 5295, warm: true }, { x: 2340, y: 5295, warm: true },
  { x: 2780, y: 5295, warm: true }, { x: 3220, y: 5295, warm: true },
  { x: 3740, y: 5295, warm: true }, { x: 2660, y: 4725, warm: true },
  { x: 2900, y: 4725, warm: true },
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
  invalidateArea(x, y, w, h) {
    const minCx = Math.max(0, Math.floor((x - 16) / CHUNK_W));
    const maxCx = Math.min(Math.ceil(WORLD_W / CHUNK_W) - 1, Math.floor((x + w + 16) / CHUNK_W));
    const minCy = Math.max(0, Math.floor((y - 16) / CHUNK_H));
    const maxCy = Math.min(Math.ceil(WORLD_H / CHUNK_H) - 1, Math.floor((y + h + 16) / CHUNK_H));
    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        this.chunks.delete(`${cx},${cy}`);
      }
    }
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

    // 1. Base vereda de concreto frío desgastado con juntas oscuras y musgo tenue (ref_3, ref_4, ref_6)
    R(g, x0, y0, CHUNK_W, CHUNK_H, PAL.stoneSeam);
    const sx = Math.floor(x0 / 38) * 38;
    const sy = Math.floor(y0 / 30) * 30;
    for (let y = sy; y < y0 + CHUNK_H; y += 30) {
      for (let x = sx; x < x0 + CHUNK_W; x += 38) {
        const n = hash(x, y);
        const col = n > 0.72 ? PAL.stoneHi : (n > 0.30 ? PAL.stoneMid : PAL.stoneDark);
        R(g, x, y, 36, 28, col);
        // Micro-grano / desgaste / fisuras de vereda
        if (n > 0.84) R(g, x + 6, y + 8, 12, 2, "rgba(255,255,255,0.06)");
        if (n < 0.14) R(g, x + 10, y + 12, 16, 2, "rgba(10,14,18,0.45)");
        if (n > 0.90) R(g, x + 22, y + 20, 8, 6, "rgba(48,66,44,0.42)"); // Musgo húmedo
        R(g, x, y + 28, 38, 2, PAL.stoneSeam);
        R(g, x + 36, y, 2, 30, PAL.stoneSeam);
      }
    }

    // 2. AV. AREQUIPA (asfalto gris-pizarra desgastado, grietas, cruces peatonales y charcos reflectantes!)
    const aq = AV_AREQUIPA;
    if (x0 < aq.x + aq.w && x0 + CHUNK_W > aq.x) {
      R(g, aq.x - 10, y0, 10, CHUNK_H, "#5c6873");
      R(g, aq.x + aq.w, y0, 10, CHUNK_H, "#4b5660");
      R(g, aq.x, y0, aq.w, CHUNK_H, PAL.roadBase);
      R(g, aq.x, y0, 6, CHUNK_H, "#353f48");
      R(g, aq.x + 6, y0, 10, CHUNK_H, "rgba(0,0,0,0.34)");
      R(g, aq.x + aq.w - 6, y0, 6, CHUNK_H, "#353f48");
      R(g, aq.x + aq.w - 16, y0, 10, CHUNK_H, "rgba(0,0,0,0.30)");
      // Grietas y textura asfáltica
      const startY = Math.floor(y0 / 88) * 88;
      for (let y = startY; y < y0 + CHUNK_H; y += 88) {
        R(g, aq.x + 82, y, 4, 48, PAL.lane);
        R(g, aq.x + aq.w - 86, y, 4, 48, PAL.lane);
        const hA = hash(aq.x, y);
        if (hA > 0.55) {
          R(g, aq.x + 34 + Math.round(hA * 80), y + 18, 28, 2, PAL.roadCrack);
          R(g, aq.x + 48 + Math.round(hA * 80), y + 20, 12, 2, PAL.roadCrack);
        }
        // Charcos húmedos reflejando cielo frío (ref_3, ref_5)
        if (hA < 0.24) {
          const px = aq.x + 42 + Math.round(hA * 180);
          const py = y + 36;
          g.fillStyle = PAL.puddleDark; g.beginPath(); g.ellipse(px, py, 26, 11, 0.1, 0, Math.PI * 2); g.fill();
          g.fillStyle = "rgba(110,164,191,0.28)"; g.beginPath(); g.ellipse(px - 3, py - 2, 16, 5, 0.1, 0, Math.PI * 2); g.fill();
        }
      }
      // Berma central verde apagada con sombra de sardinel
      R(g, aq.medianX - 6, y0, aq.medianW + 12, CHUNK_H, "rgba(0,0,0,0.36)");
      R(g, aq.medianX - 4, y0, aq.medianW + 8, CHUNK_H, "#6b7885");
      R(g, aq.medianX, y0, aq.medianW, CHUNK_H, PAL.medianGreen);
      for (let y = startY; y < y0 + CHUNK_H; y += 26) {
        R(g, aq.medianX + 6, y, aq.medianW - 12, 8, PAL.medianHi);
      }
    }

    // 3. Otras avenidas y calles con textura desgastada, pasos de cebra y charcos reflectantes
    H_ROADS.forEach((hr) => {
      if (y0 < hr.y + hr.h && y0 + CHUNK_H > hr.y) {
        R(g, x0, hr.y - 8, CHUNK_W, 8, "#5c6873");
        R(g, x0, hr.y + hr.h, CHUNK_W, 8, "#4b5660");
        R(g, x0, hr.y, CHUNK_W, hr.h, PAL.roadBase);
        R(g, x0, hr.y, CHUNK_W, 5, "#353f48");
        R(g, x0, hr.y + 5, CHUNK_W, 9, "rgba(0,0,0,0.34)");
        R(g, x0, hr.y + hr.h - 5, CHUNK_W, 5, "#353f48");
        R(g, x0, hr.y + hr.h - 14, CHUNK_W, 9, "rgba(0,0,0,0.28)");
        const startX = Math.floor(x0 / 88) * 88;
        for (let x = startX; x < x0 + CHUNK_W; x += 88) {
          R(g, x, hr.y + hr.h / 2 - 2, 48, 4, PAL.lane);
          const hn = hash(x, hr.y);
          if (hn < 0.22) {
            const px = x + 36, py = hr.y + 38 + Math.round(hn * 480);
            if (py < hr.y + hr.h - 20) {
              g.fillStyle = PAL.puddleDark; g.beginPath(); g.ellipse(px, py, 24, 10, -0.1, 0, Math.PI * 2); g.fill();
              g.fillStyle = "rgba(110,164,191,0.28)"; g.beginPath(); g.ellipse(px - 2, py - 2, 14, 4, -0.1, 0, Math.PI * 2); g.fill();
            }
          }
          if (hn > 0.78) R(g, x + 16, hr.y + 24 + Math.round((hn - 0.78) * 400), 34, 2, PAL.roadCrack);
        }
        // Pasos peatonales desgastados en intersecciones clave (ref_3!)
        [2780, 1180, 4220].forEach((cxZ) => {
          if (cxZ < x0 - 80 || cxZ > x0 + CHUNK_W + 80) return;
          for (let syZ = hr.y + 18; syZ < hr.y + hr.h - 24; syZ += 26) {
            R(g, cxZ - 32, syZ, 64, 12, "rgba(124,136,148,0.52)");
            if (hash(cxZ, syZ) > 0.45) R(g, cxZ - 14, syZ + 4, 18, 4, "rgba(21,26,33,0.45)");
          }
        });
      }
    });
    V_ROADS.forEach((vr) => {
      if (x0 < vr.x + vr.w && x0 + CHUNK_W > vr.x) {
        R(g, vr.x - 8, y0, 8, CHUNK_H, "#5c6873");
        R(g, vr.x + vr.w, y0, 8, CHUNK_H, "#4b5660");
        R(g, vr.x, y0, vr.w, CHUNK_H, PAL.roadBase);
        R(g, vr.x, y0, 5, CHUNK_H, "#353f48");
        R(g, vr.x + 5, y0, 8, CHUNK_H, "rgba(0,0,0,0.32)");
        R(g, vr.x + vr.w - 5, y0, 5, CHUNK_H, "#353f48");
        R(g, vr.x + vr.w - 13, y0, 8, CHUNK_H, "rgba(0,0,0,0.26)");
        const startY = Math.floor(y0 / 88) * 88;
        for (let y = startY; y < y0 + CHUNK_H; y += 88) {
          R(g, vr.x + vr.w / 2 - 2, y, 4, 48, PAL.lane);
          const hn = hash(vr.x, y);
          if (hn < 0.20) {
            g.fillStyle = PAL.puddleDark; g.beginPath(); g.ellipse(vr.x + 44 + hn * 300, y + 26, 20, 9, 0.2, 0, Math.PI * 2); g.fill();
            g.fillStyle = "rgba(110,164,191,0.26)"; g.beginPath(); g.ellipse(vr.x + 42 + hn * 300, y + 24, 12, 4, 0.2, 0, Math.PI * 2); g.fill();
          }
        }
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

    // 4b. MALECÓN CISNEROS (parque grande arbolado sobre el acantilado + manta de siesta + sendero al norte)
    const mc = MALECON_CISNEROS;
    if (x0 < mc.x + mc.w && x0 + CHUNK_W > mc.x && y0 < mc.y + mc.h && y0 + CHUNK_H > mc.y) {
      R(g, mc.x, mc.y, mc.w, mc.h, PAL.grassMid);
      // Textura de césped tupido tipo bosque costero
      const gsX = Math.max(mc.x + 12, Math.floor(x0 / 28) * 28);
      const gsY = Math.max(mc.y + 12, Math.floor(y0 / 28) * 28);
      for (let y = gsY; y < Math.min(mc.y + mc.h - 90, y0 + CHUNK_H); y += 22) {
        for (let x = gsX; x < Math.min(mc.x + mc.w - 12, x0 + CHUNK_W); x += 26) {
          const n = hash(x, y);
          if (n > 0.72) R(g, x, y, 10, 5, PAL.grassHi);
          else if (n < 0.28) R(g, x, y, 9, 5, PAL.grassDark);
          if (n > 0.93) R(g, x + 2, y - 2, 4, 3, PAL.grassTip);
        }
      }
      // Sendero norte-sur hacia Parque Kennedy (alineado con MALECON_SPAWN.x)
      R(g, MALECON_SPAWN.x - 68, mc.y, 136, mc.h - 90, PAL.stoneMid);
      R(g, MALECON_SPAWN.x - 72, mc.y, 4, mc.h - 90, PAL.curbTop);
      R(g, MALECON_SPAWN.x + 68, mc.y, 4, mc.h - 90, PAL.curbTop);
      // Paseo peatonal costero del malecón (lado sur)
      R(g, mc.x, mc.y + mc.h - 92, mc.w, 92, PAL.stoneHi);
      R(g, mc.x, mc.y + mc.h - 96, mc.w, 5, PAL.curbTop);
      // Baranda del malecón al borde del acantilado
      R(g, mc.x, mc.y + mc.h - 14, mc.w, 6, "#334155");
      for (let rx = Math.max(mc.x, Math.floor(x0 / 48) * 48); rx < Math.min(mc.x + mc.w, x0 + CHUNK_W); rx += 48) {
        R(g, rx, mc.y + mc.h - 20, 4, 14, "#1e293b");
      }
      // Bancas del parque costero
      [1960, 2420, 3140, 3600].forEach((bx) => {
        R(g, bx - 30, mc.y + mc.h - 70, 60, 14, "#5c3b28");
        R(g, bx - 28, mc.y + mc.h - 68, 56, 4, "#85583a");
      });
      // Terraza de madera y mesitas de la crepería Beso Francés junto al claro de Diego
      const bf = BESO_FRANCES;
      // Borde de vereda y sombra ambiental de la terraza
      R(g, bf.x - 16, bf.y - 12, bf.w + 38, bf.h + 74, "rgba(0,0,0,0.34)");
      R(g, bf.x - 18, bf.y - 14, bf.w + 36, bf.h + 68, "#7b8a99");
      R(g, bf.x - 14, bf.y - 10, bf.w + 28, bf.h + 60, "#5c3f2a");
      for (let py = bf.y - 6; py < bf.y + bf.h + 46; py += 12) {
        R(g, bf.x - 12, py, bf.w + 24, 10, ((py / 12) & 1) === 0 ? "#7a5438" : "#6c4930");
        R(g, bf.x - 12, py + 10, bf.w + 24, 2, "#462f1f");
      }
      // Mesitas bistró frente al quiosco Beso Francés
      [bf.x + 28, bf.x + bf.w - 28].forEach((tx) => {
        const ty = bf.y + bf.h + 26;
        g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(tx + 3, ty + 4, 15, 11, 0, 0, Math.PI * 2); g.fill();
        // Sillas
        R(g, tx - 21, ty - 5, 7, 10, "#1e3a5f");
        R(g, tx + 14, ty - 5, 7, 10, "#1e3a5f");
        // Mesa con mantel a cuadros crema/rojo
        g.fillStyle = "#fef3c7"; g.beginPath(); g.arc(tx, ty, 12, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#dc2626"; g.beginPath(); g.arc(tx, ty, 9, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fef3c7"; g.fillRect(tx - 6, ty - 2, 12, 4); g.fillRect(tx - 2, ty - 6, 4, 12);
        R(g, tx - 3, ty - 2, 3, 3, "#fde68a"); // Taza de café/crepe
      });
      // Claro soleado y manta donde Diego tomaba la siesta
      g.fillStyle = "rgba(196, 232, 126, 0.22)";
      g.beginPath(); g.arc(MALECON_SPAWN.x, MALECON_SPAWN.y, 126, 0, Math.PI * 2); g.fill();
      R(g, MALECON_SPAWN.x - 36, MALECON_SPAWN.y - 24, 72, 48, "#7f1d1d");
      R(g, MALECON_SPAWN.x - 32, MALECON_SPAWN.y - 20, 64, 40, "#b91c1c");
      R(g, MALECON_SPAWN.x - 32, MALECON_SPAWN.y - 20, 64, 6, "#fecaca");
      R(g, MALECON_SPAWN.x - 32, MALECON_SPAWN.y + 14, 64, 6, "#fecaca");
      // Etiqueta
      g.font = "bold 14px monospace";
      g.fillStyle = "rgba(217, 249, 157, 0.9)";
      g.fillText("MALECÓN CISNEROS", MALECON_SPAWN.x - 74, mc.y + 28);
    }

    // 4c. Acantilado y mar Pacífico al sur de Malecón Balta (y >= 5550)
    if (y0 + CHUNK_H > 5550) {
      const seaY = Math.max(5550, y0);
      R(g, x0, seaY, CHUNK_W, y0 + CHUNK_H - seaY, "#0b2540");
      R(g, x0, 5550, CHUNK_W, 18, "#334155");
      R(g, x0, 5568, CHUNK_W, 12, "#1e3a5f");
      for (let wy = Math.max(5590, Math.floor(y0 / 44) * 44); wy < y0 + CHUNK_H; wy += 44) {
        for (let wx = x0; wx < x0 + CHUNK_W; wx += 96) {
          if (hash(wx, wy) > 0.35) R(g, wx + 8, wy, 48, 3, "rgba(125, 211, 252, 0.24)");
        }
      }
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

    // 8. Interiores de edificios (estilo ref_1 & ref_2: tablones, losetas gastadas, alfombra y haces de luz!)
    this.buildings.forEach((b) => {
      if (b.x + b.w + 26 < x0 || b.x - 20 > x0 + CHUNK_W || b.y + b.h + 30 < y0 || b.y - 20 > y0 + CHUNK_H) return;
      // Vereda/borde de concreto frío desgastado alrededor de cada edificio
      const ap = 16;
      R(g, b.x - ap, b.y - ap, b.w + ap * 2, b.h + ap * 2, "#3c454d");
      R(g, b.x - ap, b.y - ap, b.w + ap * 2, 3, "#6d7a86");
      R(g, b.x - ap, b.y + b.h + ap - 3, b.w + ap * 2, 3, "#21272d");
      R(g, b.x - ap, b.y - ap, 3, b.h + ap * 2, "#5d6a75");
      R(g, b.x + b.w + ap - 3, b.y - ap, 3, b.h + ap * 2, "#21272d");
      // Sombra ambiental proyectada hacia el sur-este sobre la vereda
      const aoGrad = g.createLinearGradient(0, b.y + b.h, 0, b.y + b.h + 26);
      aoGrad.addColorStop(0, "rgba(4, 7, 11, 0.62)");
      aoGrad.addColorStop(1, "rgba(4, 7, 11, 0)");
      g.fillStyle = aoGrad;
      g.fillRect(b.x - 2, b.y + b.h, b.w + 16, 26);
      g.fillStyle = "rgba(4, 7, 11, 0.40)";
      g.fillRect(b.x + b.w, b.y + 8, 15, b.h - 8);
      // Pisos interiores con grano real (tablones madera / losetas húmedas con desgaste!)
      if (b.floorStyle === "wood") {
        for (let y = b.y; y < b.y + b.h; y += 14) {
          const ph = Math.min(14, b.y + b.h - y);
          R(g, b.x, y, b.w, ph, ((y - b.y) / 14) % 2 === 0 ? PAL.floorWoodA : PAL.floorWoodB);
          R(g, b.x, y + ph - 1, b.w, 1, "rgba(10,8,7,0.52)");
          for (let x = b.x + Math.round(hash(b.x, y) * 32); x < b.x + b.w; x += 68) {
            const hn = hash(x, y);
            R(g, x, y, 1, ph, "rgba(10,8,7,0.48)");
            if (hn > 0.62) R(g, x + 8, y + 4, 24, 1, "rgba(255,220,190,0.06)");
            if (hn < 0.18) R(g, x + 16, y + 5, 10, 4, "rgba(16,12,10,0.34)");
          }
        }
      } else {
        for (let y = b.y; y < b.y + b.h; y += 28) {
          for (let x = b.x; x < b.x + b.w; x += 28) {
            const odd = ((Math.floor((x - b.x) / 28) + Math.floor((y - b.y) / 28)) % 2) === 0;
            const n = hash(x, y);
            let col = odd ? PAL.floorTileA : PAL.floorTileB;
            if (b.floorStyle === "church") col = odd ? PAL.floorChurch : "#23212b";
            if (b.floorStyle === "pizza") col = odd ? PAL.floorPizzaA : PAL.floorPizzaB;
            if (b.floorStyle === "police") col = odd ? "#25303b" : "#1c252e";
            const tw = Math.min(28, b.x + b.w - x), th = Math.min(28, b.y + b.h - y);
            R(g, x, y, tw, th, col);
            R(g, x, y + th - 1, tw, 1, "rgba(8,10,14,0.42)");
            R(g, x + tw - 1, y, 1, th, "rgba(8,10,14,0.42)");
            if (n < 0.16) R(g, x + 5, y + 6, 12, 8, "rgba(12,16,14,0.30)"); // Mugre/humedad (ref_1)
            if (n > 0.88) R(g, x + 4, y + 4, 8, 2, "rgba(180,210,230,0.08)");
          }
        }
      }
      // Alfombra desgastada central en casas/vestíbulos (ref_2)
      if ((b.floorStyle === "wood" || b.floorStyle === "tile") && b.w >= 460 && b.h >= 360) {
        const rxC = b.x + Math.round(b.w * 0.5) - 68;
        const ryC = b.y + Math.round(b.h * 0.34);
        R(g, rxC, ryC, 136, 86, "#3b2429");
        R(g, rxC + 5, ryC + 5, 126, 76, "#543238");
        R(g, rxC + 12, ryC + 12, 112, 62, "#2f2a33");
        g.strokeStyle = "rgba(176,146,118,0.35)"; g.lineWidth = 2;
        g.strokeRect(rxC + 16, ryC + 16, 104, 54);
      }
      // Haces de luz fría desde ventanas hacia el piso interior (estilo ref_2!)
      if (b.windows) {
        g.save();
        b.windows.forEach((wn) => {
          if (wn.side === "west" || wn.side === "east") {
            const dir = wn.side === "west" ? 1 : -1;
            const wx0 = wn.side === "west" ? wn.x + wn.w : wn.x;
            const shaft = g.createLinearGradient(wx0, wn.y, wx0 + dir * 130, wn.y + 40);
            shaft.addColorStop(0, "rgba(136,196,232,0.16)");
            shaft.addColorStop(1, "rgba(136,196,232,0)");
            g.fillStyle = shaft;
            g.beginPath();
            g.moveTo(wx0, wn.y + 4); g.lineTo(wx0, wn.y + wn.h - 4);
            g.lineTo(wx0 + dir * 128, wn.y + wn.h + 44); g.lineTo(wx0 + dir * 128, wn.y + 44);
            g.closePath(); g.fill();
          } else if (wn.side === "north") {
            const shaft = g.createLinearGradient(wn.x, wn.y + wn.h, wn.x + 28, wn.y + wn.h + 120);
            shaft.addColorStop(0, "rgba(136,196,232,0.14)");
            shaft.addColorStop(1, "rgba(136,196,232,0)");
            g.fillStyle = shaft;
            g.beginPath();
            g.moveTo(wn.x + 4, wn.y + wn.h); g.lineTo(wn.x + wn.w - 4, wn.y + wn.h);
            g.lineTo(wn.x + wn.w + 34, wn.y + wn.h + 110); g.lineTo(wn.x + 34, wn.y + wn.h + 110);
            g.closePath(); g.fill();
          }
        });
        g.restore();
      }
      // Pozo suave de luz interior (ámbar cálido en pizzerías/iglesia/casas, fluorescente frío en policía!)
      const lx = b.x + Math.round(b.w * 0.5), ly = b.y + Math.round(b.h * 0.42);
      const ig = g.createRadialGradient(lx, ly, 10, lx, ly, Math.min(b.w, b.h) * 0.44);
      if (b.style === "police") {
        ig.addColorStop(0, "rgba(130, 198, 240, 0.16)"); ig.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        ig.addColorStop(0, "rgba(245, 166, 78, 0.14)"); ig.addColorStop(1, "rgba(0,0,0,0)");
      }
      g.fillStyle = ig; g.fillRect(b.x, b.y, b.w, b.h);

      // Sombra ambiental interior junto a los muros perimetrales
      R(g, b.x + b.wt, b.y + b.wt, b.w - b.wt * 2, 12, "rgba(0,0,0,0.34)");
      R(g, b.x + b.wt, b.y + b.wt, 12, b.h - b.wt * 2, "rgba(0,0,0,0.26)");
      if (b.floorStyle === "church") {
        R(g, b.x + b.w / 2 - 28, b.y + 44, 56, b.h - 60, "#4a1f28");
        R(g, b.x + b.w / 2 - 20, b.y + 44, 40, b.h - 60, "#632833");
      }
      b.furniture.forEach((f) => {
        R(g, f.x + 2, f.y + 5, f.w, f.h, "rgba(0,0,0,0.52)");
        R(g, f.x, f.y, f.w, f.h, PAL.outline);
        R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "counter" ? "#453632" : (f.kind === "bench" ? "#4d382c" : "#353e47"));
        R(g, f.x + 2, f.y + 2, f.w - 4, 4, "#6c5951");
      });
      b.walls.forEach((w) => {
        const isSouthExt = Math.abs(w.y - (b.y + b.h - b.wt)) <= 2 && w.h <= b.wt + 2;
        if (isSouthExt) {
          R(g, w.x, w.y, w.w, w.h, "#181f26");
          R(g, w.x, w.y + w.h - 3, w.w, 3, "rgba(0,0,0,0.5)");
          return;
        }
        R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
        R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, b.style === "police" ? "#2e4157" : (b.style === "church" ? PAL.churchStone : (b.style === "pizza" ? PAL.pizzaBrickHi : PAL.wallMid)));
        R(g, w.x + 2, w.y + 2, w.w - 4, 3, b.style === "police" ? "#6c9ac4" : PAL.wallHi);
      });
      if (b.windows) {
        b.windows.forEach((wn) => {
          if (wn.side === "south") return;
          R(g, wn.x, wn.y, wn.w, wn.h, "#0b0f14");
          R(g, wn.x + 3, wn.y + 3, wn.w - 6, wn.h - 6, "#365f7a");
          R(g, wn.x + 5, wn.y + 5, wn.w - 10, wn.h - 10, "#9bc7e0");
          if (wn.w > wn.h) R(g, wn.x + Math.floor(wn.w / 2) - 1, wn.y + 2, 2, wn.h - 4, "#0b0f14");
          else R(g, wn.x + 2, wn.y + Math.floor(wn.h / 2) - 1, wn.w - 4, 2, "#0b0f14");
        });
      }
      if (b.breaches) {
        b.breaches.forEach((br) => {
          for (let i = 0; i < 16; i++) {
            const rx = br.x - 10 + ((i * 29) % (br.w + 20));
            const ry = br.y - 10 + ((i * 19) % (br.h + 20));
            R(g, rx, ry, 6 + (i % 6), 5 + (i % 4), i % 2 === 0 ? "#434c54" : "#2b3138");
          }
        });
      }
    });

    // 9. Pozos volumétricos cálidos/fríos de faroles + reflejos en piso húmedo (ref_1 & ref_5)
    LAMP_POSTS.forEach((lp) => {
      if (lp.x < x0 - 130 || lp.x > x0 + CHUNK_W + 130 || lp.y < y0 - 130 || lp.y > y0 + CHUNK_H + 130) return;
      const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 128);
      if (lp.warm) {
        grd.addColorStop(0, "rgba(255, 166, 72, 0.34)");
        grd.addColorStop(0.42, "rgba(224, 110, 56, 0.14)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        grd.addColorStop(0, "rgba(116, 198, 232, 0.32)");
        grd.addColorStop(0.45, "rgba(74, 136, 178, 0.12)");
        grd.addColorStop(1, "rgba(0,0,0,0)");
      }
      g.fillStyle = grd;
      g.fillRect(lp.x - 130, lp.y - 130, 260, 260);
    });

    g.restore();
    return c;
  }
}

// Fachada sur vertical Y-sorted (base en b.y + b.h): deja abiertas las puertas y brechas!
export function drawBuildingSouthFacade(g, b, cx, cy) {
  const fh = 46;
  const baseY = Math.round(b.y + b.h - cy);
  const topY = baseY - fh;
  const wallBody = b.style === "police" ? "#263f66" : (b.style === "church" ? PAL.churchStone : (b.style === "pizza" ? "#7a343b" : "#3c4b5f"));
  const wallDark = b.style === "police" ? "#172742" : (b.style === "church" ? "#292536" : (b.style === "pizza" ? "#542228" : "#253040"));
  const wallTrim = b.style === "police" ? "#60a5fa" : (b.style === "church" ? PAL.churchHi : (b.style === "pizza" ? PAL.wallCoral : "#7f93ad"));
  const plinthCol = b.style === "police" ? "#111b2c" : "#1f2937";
  const winGlow = b.style === "police" ? "#60a5fa" : (b.style === "pizza" || b.style === "church" ? PAL.winWarm : "#7ec4e0");

  g.save();
  // Segmentos sólidos de la pared sur (no pinta encima de puertas ni brechas!)
  b.walls.forEach((wl) => {
    if (!(Math.abs(wl.y - (b.y + b.h - b.wt)) <= 2 && wl.h <= b.wt + 2)) return;
    const sx = Math.round(wl.x - cx);
    const sw = Math.round(wl.w);
    // Sombra de contacto en la vereda
    R(g, sx, baseY, sw, 4, "rgba(0,0,0,0.42)");
    // Cuerpo de la fachada
    R(g, sx, topY, sw, fh, wallDark);
    R(g, sx + 1, topY + 4, Math.max(0, sw - 2), fh - 11, wallBody);
    // Zócalo inferior
    R(g, sx, baseY - 8, sw, 8, plinthCol);
    R(g, sx, baseY - 8, sw, 2, "rgba(255,255,255,0.12)");
    // Cornisa superior iluminada
    R(g, sx, topY, sw, 5, wallTrim);
    R(g, sx, topY + 5, sw, 2, "rgba(0,0,0,0.38)");
    // Pilastras / juntas verticales discretas para textura urbana
    for (let px = sx + 34; px < sx + sw - 18; px += 68) {
      R(g, px, topY + 6, 4, fh - 14, "rgba(0,0,0,0.16)");
      R(g, px + 4, topY + 6, 1, fh - 14, "rgba(255,255,255,0.06)");
    }
    // Ventanas alineadas sobre el tramo sólido (sin chocar con placa, bordes ni puertas!)
    for (let wx = sx + 22; wx + 32 < sx + sw - 18; wx += 74) {
      R(g, wx - 2, topY + 17, 32, 18, "#101724");
      R(g, wx, topY + 19, 28, 14, PAL.winFrame);
      R(g, wx + 2, topY + 21, 24, 10, winGlow);
      R(g, wx + 13, topY + 20, 2, 12, "#0f172a"); // Travesaño vertical
      R(g, wx + 2, topY + 26, 24, 2, "rgba(15,23,42,0.72)"); // Travesaño horizontal
      R(g, wx + 4, topY + 22, 7, 3, "rgba(255,255,255,0.34)"); // Brillo cristal
      R(g, wx - 3, topY + 34, 34, 3, wallTrim); // Alféizar inferior
    }
  });

  // Dinteles y marcos laterales en puertas sur (el vano queda libre!)
  b.doors.forEach((d) => {
    if (d.side !== "south") return;
    const dx = Math.round(d.x - cx);
    R(g, dx - 4, topY, d.w + 8, 10, wallTrim);
    R(g, dx - 4, topY + 10, d.w + 8, 3, "rgba(0,0,0,0.45)");
    R(g, dx - 4, topY + 10, 4, fh - 10, wallDark);
    R(g, dx + d.w, topY + 10, 4, fh - 10, wallDark);
  });

  // Placa de nombre sobre el friso superior de la fachada (siempre debajo de la losa del techo!)
  if (b.roofAlpha > 0.35 && b.w >= 260) {
    const midX = Math.round(b.x + b.w / 2 - cx);
    const label = b.name.toUpperCase();
    g.font = "bold 9.5px monospace";
    const tw = Math.min(b.w - 40, Math.round(g.measureText(label).width + 16));
    g.globalAlpha = Math.min(1, b.roofAlpha);
    R(g, midX - tw / 2, topY + 2, tw, 13, "#0f172a");
    g.strokeStyle = wallTrim;
    g.lineWidth = 1.2;
    g.strokeRect(midX - tw / 2 + 0.5, topY + 2.5, tw - 1, 12);
    g.fillStyle = "#f1f5f9";
    g.textAlign = "center";
    g.fillText(label, midX, topY + 12);
    g.textAlign = "left";
  }
  g.restore();
}

export function drawBuildingRoof(g, b, cx, cy, alpha) {
  if (alpha <= 0.02) return;
  const rx = Math.round(b.x - cx);
  const ry = Math.round(b.y - cy);
  const rh = b.h - 46;
  const edgeCol = b.style === "police" ? "#3b82f6" : (b.style === "church" ? PAL.churchHi : (b.style === "pizza" ? PAL.wallCoral : "#6e8299"));
  g.save();
  g.globalAlpha = alpha;
  // Losa de techo (no pisa la fachada sur Y-sorted!)
  R(g, rx, ry, b.w, rh, PAL.roofDeep);
  R(g, rx + 8, ry + 8, b.w - 16, rh - 16, b.style === "police" ? "#1e2e4a" : (b.style === "church" ? "#262838" : (b.style === "pizza" ? "#3b232e" : PAL.roofMid)));
  // Parapeto perimetral con relieve
  R(g, rx, ry, b.w, 6, edgeCol);
  R(g, rx, ry + rh - 5, b.w, 5, edgeCol);
  R(g, rx, ry, 5, rh, edgeCol);
  R(g, rx + b.w - 5, ry, 5, rh, edgeCol);
  // Detalles discretos de azotea (ductos / tragaluz determinísticos por posición)
  if (b.w >= 380 && rh >= 260) {
    const hVal = hash(b.x, b.y);
    const vx = rx + 36 + Math.round(hVal * 40);
    const vy = ry + 34 + Math.round(hVal * 26);
    R(g, vx, vy + 4, 44, 30, "rgba(0,0,0,0.34)");
    R(g, vx, vy, 44, 30, "#243041");
    R(g, vx + 3, vy + 3, 38, 24, "#3b4c63");
    R(g, vx + 8, vy + 7, 14, 16, "#1e293b");
    R(g, vx + 26, vy + 7, 10, 16, "#475569");
  }
  if (b.style === "church") {
    R(g, rx + b.w / 2 - 5, ry + 70, 10, 110, PAL.churchGold);
    R(g, rx + b.w / 2 - 34, ry + 100, 68, 10, PAL.churchGold);
  } else if (b.style === "police") {
    const midX = rx + Math.round(b.w / 2);
    R(g, midX - 36, ry + 68, 34, 14, "#2563eb");
    R(g, midX + 2, ry + 68, 34, 14, "#dc2626");
    R(g, midX - 28, ry + 72, 18, 6, "#93c5fd");
    R(g, midX + 10, ry + 72, 18, 6, "#fca5a5");
  }
  g.fillStyle = b.style === "police" ? "rgba(191, 219, 254, 0.90)" : "rgba(220, 240, 244, 0.72)";
  g.font = "bold 13px monospace";
  g.textAlign = "center";
  g.fillText(b.name.toUpperCase(), rx + b.w / 2, ry + Math.round(rh * 0.56));
  g.textAlign = "left";
  g.restore();
}

// Quiosco icónico "Beso Francés" junto al spawn de Malecón Cisneros (Y-sorted en bf.y + bf.h)
export function drawBesoFrancesKiosk(g, cx, cy) {
  const bf = BESO_FRANCES;
  const kx = Math.round(bf.x - cx);
  const ky = Math.round(bf.y - cy);
  g.save();
  // Sombra proyectada sobre la terraza de madera
  R(g, kx + 4, ky + bf.h - 2, bf.w, 12, "rgba(0,0,0,0.42)");
  // Cuerpo principal crema-pizarra parisino
  R(g, kx, ky - 22, bf.w, bf.h + 22, "#1f2937");
  R(g, kx + 3, ky - 18, bf.w - 6, bf.h + 15, "#e7dfd1");
  // Zócalo azul noche
  R(g, kx + 3, ky + bf.h - 19, bf.w - 6, 16, "#1e3a5f");
  R(g, kx + 3, ky + bf.h - 20, bf.w - 6, 2, "#f59e0b");
  // Ventanilla cálida de despacho de crepes
  R(g, kx + 18, ky + 14, bf.w - 36, 30, "#2c1c12");
  R(g, kx + 21, ky + 17, bf.w - 42, 24, "#fde68a");
  R(g, kx + 24, ky + 20, bf.w - 48, 12, "#fffbeb");
  R(g, kx + 14, ky + 44, bf.w - 28, 6, "#854d0e"); // Mostrador de madera
  // Pizarra lateral de menú
  R(g, kx + bf.w + 4, ky + bf.h - 22, 18, 22, "#3f2718");
  R(g, kx + bf.w + 6, ky + bf.h - 20, 14, 16, "#0f172a");
  R(g, kx + bf.w + 8, ky + bf.h - 17, 10, 2, "#fef08a");
  R(g, kx + bf.w + 8, ky + bf.h - 12, 8, 2, "#e2e8f0");
  // Toldo rayado azul marino y crema estilo Beso Francés
  const awnY = ky - 14;
  const awnH = 26;
  const stripeW = 13;
  for (let i = 0; i < Math.ceil((bf.w + 12) / stripeW); i++) {
    const sx = kx - 6 + i * stripeW;
    const sw = Math.min(stripeW, kx + bf.w + 6 - sx);
    const col = i % 2 === 0 ? "#1d4ed8" : "#fef9ec";
    R(g, sx, awnY, sw, awnH, col);
    R(g, sx, awnY + awnH, sw, 5, i % 2 === 0 ? "#1e3a8a" : "#e7e5e4"); // Festón inferior
  }
  R(g, kx - 6, awnY + awnH + 5, bf.w + 12, 4, "rgba(0,0,0,0.28)");
  // Techo superior + letrero "BESO FRANCÉS"
  R(g, kx - 2, ky - 34, bf.w + 4, 22, "#0f172a");
  g.strokeStyle = "#f59e0b";
  g.lineWidth = 1.5;
  g.strokeRect(kx - 1.5, ky - 33.5, bf.w + 3, 21);
  g.fillStyle = "#fef3c7";
  g.font = "bold 12px monospace";
  g.textAlign = "center";
  g.fillText("BESO FRANCÉS", kx + bf.w / 2, ky - 19);
  g.textAlign = "left";
  g.restore();
}

