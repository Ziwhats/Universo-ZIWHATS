// A-Z · Mapa de Miraflores, Lima (Parque Kennedy y alrededores)
// Casas / locales el TRIPLE de grandes e INGRESABLES con techo removible, puertas interactivas [E] o rompibles a disparos,
// mobiliario interior y botín (vendas, botiquines, energizantes) para tu mochila.

import { PAL } from "./az_sprites.js";

export const WORLD_W = 2880;
export const WORLD_H = 2040;

// ---- AVENIDAS Y CALLES DE MIRAFLORES ----
export const H_ROADS = [
  { y: 520, h: 170, name: "Av. Óscar R. Benavides" },
  { y: 1340, h: 170, name: "Calle Shell" }
];
export const V_ROADS = [
  { x: 660, w: 170, name: "Av. Diagonal" },
  { x: 2050, w: 170, name: "Av. José Larco" }
];

// ---- PARQUE KENNEDY (CENTRO DEL MAPA) ----
export const PARQUE_KENNEDY = {
  x: 880,
  y: 740,
  w: 1120,
  h: 550
};

// ---- EDIFICIOS GRANDES INGRESABLES (3x más grandes!) ----
// Cada edificio define sus paredes exteriores con huecos para puertas (`doors`),
// piso interior, muebles sólidos (`furniture`) y posiciones de loot (`loot`).
export function createMirafloresBuildings() {
  const mkHouse = ({ id, name, x, y, w, h, floorStyle, style, doors, furniture = [], loot = [] }) => {
    const wt = 18; // grosor de pared
    const walls = [];
    // Agrupar puertas por lado ("north", "south", "west", "east")
    const bySide = { north: [], south: [], west: [], east: [] };
    doors.forEach((d) => bySide[d.side].push(d));

    // Pared norte / sur con huecos para puertas
    const addHoriz = (py, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let cursor = x;
      for (const d of sorted) {
        if (d.pos > cursor) walls.push({ x: cursor, y: py, w: d.pos - cursor, h: wt });
        cursor = d.pos + d.len;
      }
      if (cursor < x + w) walls.push({ x: cursor, y: py, w: x + w - cursor, h: wt });
    };
    const addVert = (px, list) => {
      const sorted = [...list].sort((a, b) => a.pos - b.pos);
      let cursor = y;
      for (const d of sorted) {
        if (d.pos > cursor) walls.push({ x: px, y: cursor, w: wt, h: d.pos - cursor });
        cursor = d.pos + d.len;
      }
      if (cursor < y + h) walls.push({ x: px, y: cursor, w: wt, h: y + h - cursor });
    };

    addHoriz(y, bySide.north);
    addHoriz(y + h - wt, bySide.south);
    addVert(x, bySide.west);
    addVert(x + w - wt, bySide.east);

    const doorObjs = doors.map((d, idx) => {
      const isH = d.side === "north" || d.side === "south";
      const dx = isH ? d.pos : (d.side === "west" ? x : x + w - wt);
      const dy = isH ? (d.side === "north" ? y : y + h - wt) : d.pos;
      return {
        id: `${id}_d${idx}`,
        buildingId: id,
        side: d.side,
        x: dx,
        y: dy,
        w: isH ? d.len : wt,
        h: isH ? wt : d.len,
        locked: !!d.locked,
        broken: false,
        open: !!d.open,
        hp: 2
      };
    });

    return {
      id, name, x, y, w, h, wt, floorStyle, style,
      roofAlpha: 1,
      walls,
      doors: doorObjs,
      furniture,
      loot: loot.map((l, i) => ({ id: `${id}_l${i}`, taken: false, ...l }))
    };
  };

  return [
    // 1. IGLESIA VIRGEN MILAGROSA (Noroeste frente al Parque Kennedy)
    mkHouse({
      id: "iglesia",
      name: "Iglesia Virgen Milagrosa",
      x: 920, y: 110, w: 500, h: 350,
      floorStyle: "church", style: "church",
      doors: [
        { side: "south", pos: 1138, len: 64, locked: false },
        { side: "east", pos: 262, len: 54, locked: true }
      ],
      furniture: [
        // Bancas de iglesia
        { x: 990, y: 270, w: 120, h: 24, kind: "bench" },
        { x: 1230, y: 270, w: 120, h: 24, kind: "bench" },
        { x: 990, y: 340, w: 120, h: 24, kind: "bench" },
        { x: 1230, y: 340, w: 120, h: 24, kind: "bench" },
        // Altar
        { x: 1110, y: 150, w: 120, h: 36, kind: "counter" }
      ],
      loot: [
        { x: 1170, y: 214, item: "medkit" },
        { x: 1020, y: 170, item: "bandage" }
      ]
    }),

    // 2. MUNICIPALIDAD DE MIRAFLORES (Noreste)
    mkHouse({
      id: "muni",
      name: "Municipalidad de Miraflores",
      x: 1510, y: 120, w: 470, h: 340,
      floorStyle: "tile", style: 1,
      doors: [
        { side: "south", pos: 1712, len: 62, locked: true },
        { side: "west", pos: 280, len: 56, locked: false }
      ],
      furniture: [
        { x: 1620, y: 190, w: 220, h: 28, kind: "counter" },
        { x: 1560, y: 300, w: 92, h: 34, kind: "table" },
        { x: 1840, y: 300, w: 92, h: 34, kind: "table" }
      ],
      loot: [
        { x: 1730, y: 165, item: "energy" },
        { x: 1890, y: 260, item: "bandage" }
      ]
    }),

    // 3. CAFÉ LARCO (Este, Av. José Larco)
    mkHouse({
      id: "cafe_larco",
      name: "Café Larco",
      x: 2280, y: 740, w: 460, h: 460,
      floorStyle: "wood", style: 2,
      doors: [
        { side: "west", pos: 940, len: 58, locked: false },
        { side: "south", pos: 2478, len: 58, locked: true }
      ],
      furniture: [
        { x: 2560, y: 800, w: 120, h: 32, kind: "counter" },
        { x: 2350, y: 840, w: 68, h: 42, kind: "table" },
        { x: 2350, y: 1030, w: 68, h: 42, kind: "table" },
        { x: 2550, y: 1020, w: 110, h: 32, kind: "table" }
      ],
      loot: [
        { x: 2620, y: 864, item: "energy" },
        { x: 2430, y: 1130, item: "bandage" }
      ]
    }),

    // 4. GALERÍA DIAGONAL (Oeste, Av. Diagonal)
    mkHouse({
      id: "galeria",
      name: "Galería Diagonal",
      x: 130, y: 740, w: 470, h: 460,
      floorStyle: "tile", style: 0,
      doors: [
        { side: "east", pos: 938, len: 58, locked: false },
        { side: "north", pos: 334, len: 58, locked: true }
      ],
      furniture: [
        { x: 200, y: 820, w: 120, h: 28, kind: "counter" },
        { x: 200, y: 1050, w: 120, h: 28, kind: "counter" },
        { x: 400, y: 920, w: 80, h: 40, kind: "table" }
      ],
      loot: [
        { x: 260, y: 900, item: "medkit" },
        { x: 250, y: 1125, item: "bandage" }
      ]
    }),

    // 5. FARMACIA SHELL (Sur frente al parque)
    mkHouse({
      id: "farmacia",
      name: "Farmacia Shell",
      x: 920, y: 1560, w: 500, h: 340,
      floorStyle: "tile", style: 1,
      doors: [
        { side: "north", pos: 1138, len: 60, locked: true }
      ],
      furniture: [
        { x: 980, y: 1680, w: 110, h: 26, kind: "counter" },
        { x: 1240, y: 1680, w: 110, h: 26, kind: "counter" },
        { x: 1090, y: 1800, w: 160, h: 28, kind: "counter" }
      ],
      loot: [
        { x: 1170, y: 1748, item: "medkit" },
        { x: 1030, y: 1760, item: "bandage" },
        { x: 1300, y: 1848, item: "bandage" }
      ]
    }),

    // 6. EDIFICIO BERLÍN (Sureste)
    mkHouse({
      id: "berlin",
      name: "Edificio Berlín",
      x: 1510, y: 1560, w: 470, h: 340,
      floorStyle: "wood", style: 2,
      doors: [
        { side: "north", pos: 1712, len: 58, locked: false }
      ],
      furniture: [
        { x: 1560, y: 1650, w: 110, h: 36, kind: "table" },
        { x: 1810, y: 1650, w: 110, h: 36, kind: "table" },
        { x: 1680, y: 1790, w: 130, h: 32, kind: "counter" }
      ],
      loot: [
        { x: 1600, y: 1740, item: "energy" },
        { x: 1860, y: 1760, item: "bandage" }
      ]
    })
  ];
}

// Faroles cálidos y fríos alrededor del parque y esquinas
export const LAMP_POSTS = [
  { x: 644, y: 504, warm: true }, { x: 846, y: 706, warm: true },
  { x: 2034, y: 504, warm: true }, { x: 2236, y: 706, warm: true },
  { x: 644, y: 1324, warm: true }, { x: 846, y: 1526, warm: true },
  { x: 2034, y: 1324, warm: true }, { x: 2236, y: 1526, warm: true },
  // Parque Kennedy interior
  { x: 1160, y: 840, warm: true }, { x: 1720, y: 840, warm: true },
  { x: 1160, y: 1190, warm: true }, { x: 1720, y: 1190, warm: true },
  { x: 1440, y: 1015, warm: false }
];

export const PARK_TREES = [
  { x: 960, y: 820 }, { x: 1040, y: 1210 }, { x: 1310, y: 810 }, { x: 1580, y: 810 },
  { x: 1890, y: 830 }, { x: 1860, y: 1200 }, { x: 1600, y: 1210 }, { x: 1290, y: 1210 }
];

export const PUDDLES = [
  { x: 710, y: 610, w: 66, h: 18 },
  { x: 1380, y: 590, w: 72, h: 18 },
  { x: 2100, y: 980, w: 60, h: 16 },
  { x: 715, y: 1020, w: 62, h: 16 },
  { x: 1480, y: 1420, w: 70, h: 18 },
  { x: 2100, y: 1410, w: 58, h: 16 }
];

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

function drawPuddle(g, p) {
  const ry = Math.max(4, Math.floor(p.h / 2)), rx = Math.floor(p.w / 2);
  const pcx = p.x + rx, pcy = p.y + ry;
  for (let dy = -ry; dy <= ry; dy += 2) {
    const t = dy / ry;
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (span <= 2) continue;
    const jit = Math.round((hash(pcx, pcy + dy) - 0.5) * 6);
    R(g, pcx - span + jit, pcy + dy, span * 2, 2, PAL.puddleDark);
    if (Math.abs(dy) <= ry - 2 && span > 6) R(g, pcx - span + 4 + jit, pcy + dy, (span - 4) * 2, 2, PAL.puddleMid);
  }
  R(g, pcx - Math.floor(rx * 0.4), pcy - Math.floor(ry * 0.4), Math.floor(rx * 0.65), 2, PAL.puddleHi);
}

// Construye la capa base (calles, Parque Kennedy, pisos interiores, paredes y muebles)
export function buildMirafloresBaseCanvas(buildings) {
  const c = document.createElement("canvas");
  c.width = WORLD_W;
  c.height = WORLD_H;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;

  // 1. Veredas y losas teal-slate
  R(g, 0, 0, WORLD_W, WORLD_H, PAL.stoneDark);
  for (let y = 0; y < WORLD_H; y += 30) {
    for (let x = 0; x < WORLD_W; x += 38) {
      const n = hash(x, y);
      R(g, x, y, 36, 28, n > 0.66 ? PAL.stoneHi : (n > 0.28 ? PAL.stoneMid : PAL.stoneDark));
      R(g, x, y + 28, 38, 2, PAL.stoneSeam);
      R(g, x + 36, y, 2, 30, PAL.stoneSeam);
    }
  }

  // 2. Avenidas principales
  H_ROADS.forEach((hr) => {
    R(g, 0, hr.y, WORLD_W, hr.h, PAL.roadBase);
    R(g, 0, hr.y, WORLD_W, 5, PAL.curbFace);
    R(g, 0, hr.y + hr.h - 5, WORLD_W, 5, PAL.curbFace);
    for (let x = 18; x < WORLD_W; x += 88) R(g, x, hr.y + hr.h / 2 - 2, 48, 4, PAL.lane);
  });
  V_ROADS.forEach((vr) => {
    R(g, vr.x, 0, vr.w, WORLD_H, PAL.roadBase);
    R(g, vr.x, 0, 5, WORLD_H, PAL.curbFace);
    R(g, vr.x + vr.w - 5, 0, 5, WORLD_H, PAL.curbFace);
    for (let y = 18; y < WORLD_H; y += 88) R(g, vr.x + vr.w / 2 - 2, y, 4, 48, PAL.lane);
  });

  // Cruces peatonales fríos
  H_ROADS.forEach((hr) => {
    V_ROADS.forEach((vr) => {
      for (let i = 0; i < 6; i++) {
        R(g, vr.x + 12 + i * 26, hr.y - 2, 13, 22, PAL.crosswalk);
        R(g, vr.x + 12 + i * 26, hr.y + hr.h - 20, 13, 22, PAL.crosswalk);
        R(g, vr.x - 2, hr.y + 12 + i * 26, 22, 13, PAL.crosswalk);
        R(g, vr.x + vr.w - 20, hr.y + 12 + i * 26, 22, 13, PAL.crosswalk);
      }
    });
  });

  // 3. PARQUE KENNEDY (jardines fríos, senderos en cruz, rotonda central y bancas)
  const pk = PARQUE_KENNEDY;
  R(g, pk.x, pk.y, pk.w, pk.h, PAL.stoneMid);
  R(g, pk.x, pk.y, pk.w, 6, PAL.curbTop);
  R(g, pk.x, pk.y + pk.h - 6, pk.w, 6, PAL.curbTop);
  R(g, pk.x, pk.y, 6, pk.h, PAL.curbTop);
  R(g, pk.x + pk.w - 6, pk.y, 6, pk.h, PAL.curbTop);

  // 4 cuadrantes de césped frío miraflorino
  const grassRects = [
    { x: pk.x + 36, y: pk.y + 36, w: 460, h: 196 },
    { x: pk.x + 624, y: pk.y + 36, w: 460, h: 196 },
    { x: pk.x + 36, y: pk.y + 318, w: 460, h: 196 },
    { x: pk.x + 624, y: pk.y + 318, w: 460, h: 196 }
  ];
  grassRects.forEach((gr) => {
    R(g, gr.x - 4, gr.y - 4, gr.w + 8, gr.h + 8, PAL.curbFace);
    R(g, gr.x, gr.y, gr.w, gr.h, PAL.grassMid);
    for (let gy = gr.y + 4; gy < gr.y + gr.h - 4; gy += 16) {
      for (let gx = gr.x + 4; gx < gr.x + gr.w - 4; gx += 18) {
        const n = hash(gx, gy);
        if (n > 0.72) R(g, gx, gy, 8, 4, PAL.grassHi);
        else if (n < 0.25) R(g, gx, gy, 6, 4, PAL.grassDark);
      }
    }
  });

  // Rotonda central de Parque Kennedy (anfiteatro pixel art)
  const rcx = pk.x + pk.w / 2, rcy = pk.y + pk.h / 2;
  g.fillStyle = PAL.curbTop;
  g.beginPath(); g.arc(rcx, rcy, 96, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.stoneHi;
  g.beginPath(); g.arc(rcx, rcy, 88, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.stoneMid;
  g.beginPath(); g.arc(rcx, rcy, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.curbFace;
  g.beginPath(); g.arc(rcx, rcy, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = PAL.puddleMid;
  g.beginPath(); g.arc(rcx, rcy, 16, 0, Math.PI * 2); g.fill();

  // Bancas de madera del parque
  [[1100, 960], [1740, 960], [1100, 1068], [1740, 1068], [1400, 810], [1400, 1210]].forEach(([bx, by]) => {
    R(g, bx, by, 58, 14, PAL.outline);
    R(g, bx + 2, by + 2, 54, 10, "#5c3c2e");
    R(g, bx + 2, by + 2, 54, 3, "#7a5140");
  });

  // Letreros sutiles de calles de Miraflores
  g.font = "bold 11px monospace";
  g.fillStyle = "rgba(186, 230, 253, 0.55)";
  g.fillText("AV. DIAGONAL", 688, 505);
  g.fillText("AV. LARCO", 2090, 505);
  g.fillText("PARQUE KENNEDY", 1388, 765);
  g.fillText("CALLE SHELL", 1410, 1364);

  // Charcos
  PUDDLES.forEach((p) => drawPuddle(g, p));

  // 4. INTERIORES DE LAS CASAS / LOCALES GRANDES (pisos, paredes, muebles)
  buildings.forEach((b) => {
    // Piso interior
    for (let y = b.y; y < b.y + b.h; y += 28) {
      for (let x = b.x; x < b.x + b.w; x += 28) {
        const odd = ((Math.floor((x - b.x) / 28) + Math.floor((y - b.y) / 28)) % 2) === 0;
        let col = odd ? PAL.floorTileA : PAL.floorTileB;
        if (b.floorStyle === "wood") col = odd ? PAL.floorWoodA : PAL.floorWoodB;
        if (b.floorStyle === "church") col = odd ? PAL.floorChurch : "#292536";
        R(g, x, y, 28, 28, col);
      }
    }
    // Alfombra central de iglesia / municipalidad
    if (b.floorStyle === "church") {
      R(g, b.x + b.w / 2 - 26, b.y + 42, 52, b.h - 60, "#5c1f2e");
      R(g, b.x + b.w / 2 - 20, b.y + 42, 40, b.h - 60, "#75283a");
    }

    // Muebles interiores
    b.furniture.forEach((f) => {
      R(g, f.x, f.y + 4, f.w, f.h, "rgba(0,0,0,0.45)");
      R(g, f.x, f.y, f.w, f.h, PAL.outline);
      R(g, f.x + 2, f.y + 2, f.w - 4, f.h - 4, f.kind === "counter" ? "#4b3838" : (f.kind === "bench" ? "#573b2e" : "#3a4559"));
      R(g, f.x + 2, f.y + 2, f.w - 4, 4, f.kind === "counter" ? "#6d5353" : "#6c5952");
    });

    // Paredes sólidas
    b.walls.forEach((w) => {
      R(g, w.x, w.y, w.w, w.h, PAL.wallDeep);
      R(g, w.x + 2, w.y + 2, w.w - 4, w.h - 4, b.style === "church" ? PAL.churchStone : PAL.wallMid);
      R(g, w.x + 2, w.y + 2, w.w - 4, 3, PAL.wallHi);
    });
  });

  // 5. Luz ambiental cálida en faroles
  LAMP_POSTS.forEach((lp) => {
    const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 88);
    if (lp.warm) {
      grd.addColorStop(0, "rgba(255, 157, 66, 0.25)");
      grd.addColorStop(0.55, "rgba(242, 94, 82, 0.1)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      grd.addColorStop(0, "rgba(103, 232, 249, 0.24)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
    }
    g.fillStyle = grd;
    g.fillRect(lp.x - 90, lp.y - 90, 180, 180);
  });

  return c;
}

// Dibuja el techo exterior de una casa (se desvanece suavemente al entrar!)
export function drawBuildingRoof(g, b, cx, cy, alpha) {
  if (alpha <= 0.02) return;
  const rx = Math.round(b.x - cx);
  const ry = Math.round(b.y - cy);
  g.save();
  g.globalAlpha = alpha;
  // Techo oscuro con cornice fría
  R(g, rx, ry, b.w, b.h - 46, PAL.roofDeep);
  R(g, rx + 8, ry + 8, b.w - 16, b.h - 62, b.style === "church" ? "#262838" : PAL.roofMid);
  R(g, rx, ry, b.w, 5, b.style === "church" ? PAL.churchHi : PAL.roofEdge);
  R(g, rx, ry + b.h - 51, b.w, 5, b.style === "church" ? PAL.churchHi : PAL.roofEdge);
  R(g, rx, ry, 5, b.h - 46, b.style === "church" ? PAL.churchHi : PAL.roofEdge);
  R(g, rx + b.w - 5, ry, 5, b.h - 46, b.style === "church" ? PAL.churchHi : PAL.roofEdge);

  if (b.style === "church") {
    // Cruz / vitral sutil en el techo de la Iglesia Virgen Milagrosa
    R(g, rx + b.w / 2 - 4, ry + 64, 8, 92, PAL.churchGold);
    R(g, rx + b.w / 2 - 28, ry + 90, 56, 8, PAL.churchGold);
  } else {
    // Claraboyas / equipos de azotea
    R(g, rx + 42, ry + 36, 48, 30, PAL.roofDeep);
    R(g, rx + 46, ry + 40, 40, 22, PAL.wallMid);
    R(g, rx + b.w - 94, ry + 36, 44, 30, PAL.roofDeep);
    R(g, rx + b.w - 90, ry + 40, 36, 22, PAL.shutterMid);
  }

  // Etiqueta elegante en azotea
  g.fillStyle = "rgba(214, 236, 240, 0.72)";
  g.font = "bold 12px monospace";
  g.textAlign = "center";
  g.fillText(b.name.toUpperCase(), rx + b.w / 2, ry + b.h - 68);
  g.textAlign = "left";

  // Fachada sur visible (encima de la puerta sur!)
  const fy = ry + b.h - 46;
  R(g, rx, fy, b.w, 28, b.style === "church" ? PAL.churchStone : PAL.wallMid);
  R(g, rx, fy, b.w, 3, PAL.wallHi);
  for (let wx = rx + 26; wx + 32 < rx + b.w - 22; wx += 74) {
    // Dejar libre la zona de puerta sur si la hay
    const hitsDoor = b.doors.some((d) => d.side === "south" && wx + 30 > d.x - cx - 10 && wx < d.x - cx + d.w + 10);
    if (hitsDoor) continue;
    R(g, wx, fy + 6, 28, 16, PAL.winFrame);
    R(g, wx + 2, fy + 8, 24, 12, b.style === "church" ? PAL.winWarm : PAL.winGlass);
  }
  g.restore();
}
