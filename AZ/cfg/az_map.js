// A-Z · Mapa de Supervivencia: Miraflores real, generado desde OpenStreetMap (ver az_geo.js)
// Este archivo amuebla las casas ingresables, reparte armas y policías, y dibuja la ciudad por chunks.

import { PAL } from "./az_sprites.js?v=20270102a";
import {
  WORLD_W, WORLD_H, MALECON_SPAWN, BESO_FRANCES, PARQUE_KENNEDY, SEA,
  ROADS, AREAS, CROSSINGS, JUNCTIONS, PARK_TREES, SOLIDS, ENTERABLES, CARS, LAMP_POSTS, PIZZA_TABLES,
  alongLine, cornerOf, enterFrame, freeSpotNear, frameBounds, hash, inPoly, isPizzaStreet, onAsphalt, toWorld
} from "./az_geo.js?v=20270102a";

export const CHUNK_W = 960;
export const CHUNK_H = 680;
const MAX_CHUNKS = 30; // ~2.6 MB cada uno: se descartan los que quedaron lejos

// ---- CASAS, TIENDAS Y COMISARÍAS INGRESABLES ----
function mkHouse({ id, name, x, y, w, h, o, floorStyle, style, doors, interiorWalls = [], furniture = [], shelves = [], loot = [] }) {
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

  // Cada pieza recuerda el marco rotado (o) de su edificio: sus x/y/w/h están en ese marco local
  const own = (list) => list.map((r) => ({ ...r, o }));
  return {
    id, name, x, y, w, h, o, bb: frameBounds(o, x, y, w, h), wt, floorStyle, style,
    roofAlpha: 1, walls: own(walls), doors: own(doorObjs), windows: own(windows),
    breaches: [], wallStress: {},
    furniture: own(furniture), shelves: own(shelfObjs),
    loot: loot.map((l, i) => ({ id: `${id}_l${i}`, taken: false, ...l }))
  };
}

const SHOP_NAMES = ["Bodega", "Bazar", "Minimarket", "Ferretería", "Librería", "Galería"];
const FOOD_NAMES = ["Café", "Pizzería", "Cevichería", "Panadería", "Chifa"];
function houseLook(e) {
  const pick = (l) => l[Math.floor(e.rnd * 997) % l.length];
  const v = Math.floor(e.rnd * 311) % 3;
  switch (e.use) {
    case "church": return { title: "Templo", floorStyle: "church", style: "church" };
    case "police": return { title: "Comisaría", floorStyle: "police", style: "police" };
    case "med": return { title: "Botica", floorStyle: "tile", style: 1 };
    case "market": return { title: "Mercado", floorStyle: "tile", style: 2 };
    case "food": return { title: pick(FOOD_NAMES), floorStyle: "pizza", style: "pizza" };
    case "shop": return { title: pick(SHOP_NAMES), floorStyle: "tile", style: v };
    case "hotel": return { title: "Hostal", floorStyle: "wood", style: v };
    case "flats": return { title: "Edificio", floorStyle: "wood", style: v };
    case "office": return { title: "Oficinas", floorStyle: "tile", style: 1 };
    case "school": return { title: "Academia", floorStyle: "tile", style: 0 };
    case "hall": return { title: "Teatro", floorStyle: "wood", style: 2 };
    default: return { title: pick(["Casa", "Residencia", "Casona", "Pensión"]), floorStyle: pick(["wood", "tile", "wood"]), style: v };
  }
}
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// Botín realista: cada local guarda lo suyo y muchas casas ya fueron saqueadas
const one = (item, qty = 1) => ({ item, qty });
function rollShelfItems(use, title, main, story) {
  const r = Math.random();
  if (use === "police") {
    if (main) return [one("ammo", story ? 12 : randInt(5, 9)), ...(story ? [one("bandage")] : [])];
    return r < 0.3 ? [one("grenade")] : r < 0.65 ? [one("bandage")] : [];
  }
  if (use === "med") return main ? [one("medkit"), one("bandage", 2)] : [one("bandage", randInt(1, 2)), one("tape")];
  if (title === "Ferretería") return [one("metal", randInt(2, 3)), one("tape", randInt(1, 2)), ...(r < 0.6 ? [one("wood", 2)] : [])];
  if (use === "food" || use === "market") return r < 0.55 ? [one("energy")] : r < 0.75 ? [one("tape")] : [];
  if (use === "shop") return r < 0.4 ? [one("tape")] : r < 0.6 ? [one("metal")] : r < 0.7 ? [one("bandage")] : [];
  if (r < 0.45) return [];
  return [one(r < 0.6 ? "bandage" : r < 0.72 ? "energy" : r < 0.84 ? "tape" : r < 0.91 ? "wood" : r < 0.97 ? "metal" : "medkit")];
}

// La huella, el giro y la puerta salen del GeoJSON; cerraduras y botín se sortean en cada partida
export function createMirafloresBuildings() {
  const used = new Map();
  return ENTERABLES.map((e) => {
    const { x, y, w, h, o, use } = e, look = houseLook(e), police = use === "police";
    const side = e.sides[0], vertical = side === "west" || side === "east", dLen = 70;
    const doors = [{ side, pos: Math.round(vertical ? y + h / 2 - dLen / 2 : x + w / 2 - dLen / 2), len: dLen, locked: police ? !e.story : Math.random() < 0.3 }];
    // Casas grandes: salida extra por otra cara que también dé a la calle
    if (e.sides[1] && Math.min(w, h) > 380) {
      const s2 = e.sides[1], v2 = s2 === "west" || s2 === "east";
      doors.push({ side: s2, pos: Math.round(v2 ? y + h / 2 - dLen / 2 : x + w / 2 - dLen / 2), len: dLen, locked: police ? !e.story : Math.random() < 0.6 });
    }

    // Tabiques con vano de 112 px, perpendiculares al recorrido desde la puerta
    const interiorWalls = [], gap = 112;
    const split = (horizontal, at) => {
      const span = horizontal ? w : h, seg = Math.round((span - 36 - gap) / 2);
      if (seg < 50) return;
      if (horizontal) interiorWalls.push({ x: x + 18, y: at - 8, w: seg, h: 16 }, { x: x + 18 + seg + gap, y: at - 8, w: span - 36 - gap - seg, h: 16 });
      else interiorWalls.push({ x: at - 8, y: y + 18, w: 16, h: seg }, { x: at - 8, y: y + 18 + seg + gap, w: 16, h: span - 36 - gap - seg });
    };
    const deep = vertical ? w : h, rooms = Math.max(1, Math.min(3, Math.round(deep / 300)));
    const openPlan = use === "church" || use === "market";
    const crossDoor = doors.some((d) => (d.side === "west" || d.side === "east") !== vertical); // la 2.ª puerta cae al centro: no taparla
    if (!openPlan && deep > 330) {
      for (let i = 1; i < rooms; i++) {
        const at = Math.round((vertical ? x : y) + deep * i / rooms);
        if (crossDoor && Math.abs(at - (vertical ? x + w / 2 : y + h / 2)) < 60) continue;
        split(!vertical, at);
      }
    }

    // Estantes contra las paredes norte y sur, sin tapar puertas
    const shelves = [], sw = Math.min(140, Math.round(w * 0.3));
    const addShelf = (sx, sy, name) => {
      if (doors.some((d) => (d.side === "north" && sy < y + h / 2 || d.side === "south" && sy > y + h / 2) && sx < d.pos + d.len + 16 && sx + sw > d.pos - 16)) return;
      shelves.push({ x: Math.round(sx), y: Math.round(sy), w: sw, h: 26, name, kind: police ? "ammo" : use === "med" ? "med" : ["wood", "metal"][randInt(0, 1)], items: rollShelfItems(use, look.title, !shelves.length, e.story) });
    };
    addShelf(x + 30, y + 24, police ? "Armero policial" : use === "med" ? "Estante de medicinas" : "Estante principal");
    addShelf(x + w - sw - 30, y + h - 50, police ? "Casillero táctico" : "Repisa trasera");
    if (w * h > 190000) addShelf(x + w - sw - 30, y + 24, police ? "Depósito táctico" : "Alacena");

    // Muebles por habitación, sin tapar puertas, estantes ni vanos
    const furniture = [], touches = (r, q, pad) => r.x - pad < q.x + q.w && r.x + r.w + pad > q.x && r.y - pad < q.y + q.h && r.y + r.h + pad > q.y;
    const entries = doors.map((d) => ({
      north: { x: d.pos - 10, y, w: d.len + 20, h: 110 }, south: { x: d.pos - 10, y: y + h - 110, w: d.len + 20, h: 110 },
      west: { x, y: d.pos - 10, w: 110, h: d.len + 20 }, east: { x: x + w - 110, y: d.pos - 10, w: 110, h: d.len + 20 }
    })[d.side]);
    for (let i = 0; i < rooms; i++) {
      const along = (i + 0.5) / rooms, flip = (i + Math.floor(e.rnd * 10)) % 2;
      const fw = Math.round(Math.min(150, w * 0.26)), fh = 32;
      for (const t of [0.24, 0.34, 0.42]) {
        const lat = flip ? t : 1 - t;
        const cx = x + w * (vertical ? along : lat), cy = y + h * (vertical ? lat : along);
        const f = { x: Math.round(cx - fw / 2), y: Math.round(cy - fh / 2), w: fw, h: fh, kind: use === "church" ? "bench" : i % 2 ? "table" : "counter" };
        if (entries.some((r) => touches(f, r, 4)) || shelves.some((r) => touches(f, r, 46)) || interiorWalls.some((r) => touches(f, r, 30))) continue;
        furniture.push(f);
        break;
      }
    }

    const loot = [];
    if (Math.random() < 0.1) {
      const p = toWorld(o, x + w * 0.5 + randInt(-20, 20), y + h * 0.5 + 46);
      loot.push({ x: Math.round(p.x), y: Math.round(p.y), item: ["bandage", "energy", "tape"][randInt(0, 2)] });
    }
    const landmark = use === "church" && Math.hypot(o.cx - PARQUE_KENNEDY.x, o.cy - PARQUE_KENNEDY.y) < 2000;
    const base = landmark ? "Iglesia Virgen Milagrosa" : `${look.title} ${e.street}`, n = (used.get(base) || 0) + 1;
    used.set(base, n);
    const house = mkHouse({ id: `h_${e.id}`, name: n > 1 ? `${base} ${n}` : base, x, y, w, h, o, floorStyle: look.floorStyle, style: look.style, doors, interiorWalls, furniture, shelves, loot });
    return Object.assign(house, { use, story: !!e.story });
  });
}
const insideHouse = (b, dx = 0, dy = -50) => { const p = toWorld(b.o, b.x + b.w / 2 + dx, b.y + b.h / 2 + dy); return { x: Math.round(p.x), y: Math.round(p.y) }; };
// n elementos al azar de una lista (con Math.random: en pareja va con la semilla compartida)
function sample(list, n) {
  const rest = list.slice(), out = [];
  while (out.length < n && rest.length) out.push(rest.splice(randInt(0, rest.length - 1), 1)[0]);
  return out;
}

// ---- POLICÍAS CAÍDOS: cruces concretos, comisarías y algunas tiendas. Pocas balas por cuerpo ----
const POLICE_CORNERS = [
  ["José Larco", "Alfredo Benavides"], ["José Larco", "28 de Julio"], ["Angamos", "Arequipa"], ["Comandante Espinar", "Angamos"],
  ["Ricardo Palma", "Paseo de la República"], ["Alfredo Benavides", "La Paz"], ["José Pardo", "Jorge Chávez"], ["Santa Cruz", "Angamos"], ["2 de Mayo", "Arequipa"]
];
export function createPoliceBodies(buildings = []) {
  const bodies = [];
  const add = (p, ammo) => p && bodies.push({ id: `pol_${bodies.length}`, x: p.x, y: p.y, ammo, dir: bodies.length % 2 ? "right" : "left", looted: false });
  POLICE_CORNERS.forEach(([a, b]) => add(cornerOf(a, b), randInt(3, 6)));
  buildings.filter((b) => b.use === "police" && !b.story).forEach((b) => add(insideHouse(b, 40, 40), randInt(4, 7)));
  sample(buildings.filter((b) => ["market", "shop", "food", "hall"].includes(b.use)), 4).forEach((b) => add(insideHouse(b, 30, 40), randInt(2, 5)));
  return bodies;
}

// ---- ARMAS: una de fuego por comisaría; en casas y locales, a lo mucho algo para golpear ----
export function createWorldWeapons(buildings = []) {
  const pickups = [];
  const add = (weaponId, b, rounds = 0) => b && pickups.push({ id: `wep_${pickups.length}`, weaponId, ...insideHouse(b), indoor: true, rounds, taken: false });
  add("shotgun", buildings.find((b) => b.story), 3);
  const guns = [["revolver", 4], ["smg", 12], ["pistol", 6], ["rifle", 8], ["autoshot", 2], ["burst", 12]];
  buildings.filter((b) => b.use === "police" && !b.story).forEach((b, i) => add(guns[i % guns.length][0], b, guns[i % guns.length][1]));
  sample(buildings.filter((b) => ["house", "school", "hotel"].includes(b.use)), 4).forEach((b) => add("bat", b));
  sample(buildings.filter((b) => b.use === "food" || b.use === "market"), 3).forEach((b) => add("knife", b));
  return pickups;
}

// ---- MATERIALES EN LA CALLE: ramas bajo los árboles y fierros junto a autos chocados ----
export function createWorldItems() {
  const items = [], S = MALECON_SPAWN, bf = BESO_FRANCES;
  const add = (item, p, tut = false) => p && items.push({ id: `it_${items.length}`, item, x: p.x, y: p.y, tut, taken: false });
  // Para el tutorial: alcanza para que dos jugadores armen su garrote
  add("wood", freeSpotNear(S.x + 210, S.y - 170), true);
  add("wood", freeSpotNear(S.x + 300, S.y - 60), true);
  add("tape", freeSpotNear(bf.x + bf.w * 0.3, bf.y + bf.h + 62), true);
  add("tape", freeSpotNear(bf.x + bf.w * 0.75, bf.y + bf.h + 62), true);
  sample(PARK_TREES, 34).forEach((t) => { if (Math.hypot(t.x - S.x, t.y - S.y) > 700) add("wood", freeSpotNear(t.x + 46, t.y + 26, 16)); });
  sample(CARS, 26).forEach((c) => add("metal", freeSpotNear(c.x + 52, c.y + 44, 16)));
  return items;
}

// ---- TEXTURAS REPETIBLES ----
function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
const textures = {};
function texture(g, name) {
  if (textures[name]) return textures[name];
  const c = document.createElement("canvas"), t = c.getContext("2d");
  const size = (w, h, base) => { c.width = w; c.height = h; R(t, 0, 0, w, h, base); };
  if (name === "stone") { // vereda de losetas
    size(304, 240, PAL.stoneSeam);
    for (let y = 0; y < 240; y += 30) for (let x = 0; x < 304; x += 38) {
      const n = hash(x + 5, y + 9);
      R(t, x, y, 36, 28, n > 0.72 ? PAL.stoneHi : n > 0.3 ? "#3c464f" : PAL.stoneMid);
      if (n > 0.84) R(t, x + 6, y + 8, 12, 2, "rgba(255,255,255,0.06)");
      if (n < 0.14) R(t, x + 10, y + 12, 16, 2, "rgba(10,14,18,0.45)");
      if (n > 0.9) R(t, x + 22, y + 18, 8, 6, "rgba(48,66,44,0.42)");
    }
  } else if (name === "road") {
    size(256, 256, PAL.roadBase);
    for (let i = 0; i < 420; i++) R(t, hash(i, 1) * 256, hash(i, 2) * 256, 3, 2, i % 3 ? PAL.roadTile : PAL.roadSpeck);
    for (let i = 0; i < 9; i++) R(t, hash(i, 3) * 220, hash(i, 4) * 250, 14 + hash(i, 5) * 22, 2, PAL.roadCrack);
  } else if (name === "lot") { // interior de manzana: cemento viejo, tierra y maleza
    size(320, 320, "#23282b");
    for (let i = 0; i < 520; i++) {
      const n = hash(i, 11);
      R(t, hash(i, 12) * 320, hash(i, 13) * 320, 4 + n * 12, 3 + n * 5, n > 0.8 ? "#2f3a2c" : n > 0.4 ? "#2a2f32" : "#1d2124");
    }
  } else if (name === "grass") {
    size(260, 264, PAL.grassMid);
    for (let y = 0; y < 264; y += 22) for (let x = 0; x < 260; x += 26) {
      const n = hash(x + 3, y + 7);
      if (n > 0.66) R(t, x + n * 8, y + 4, 10, 5, PAL.grassHi);
      else if (n < 0.3) R(t, x + 6, y + 8, 9, 5, PAL.grassDark);
      if (n > 0.9) R(t, x + 2, y + 2, 4, 3, PAL.grassTip);
    }
  } else if (name === "brick") {
    size(240, 180, PAL.pizzaBrickB);
    for (let y = 0; y < 180; y += 18) for (let x = 0; x < 240; x += 24) { const n = hash(x + 1, y + 2); R(t, x, y, 22, 16, n > 0.7 ? PAL.pizzaBrickHi : n > 0.3 ? PAL.pizzaBrickA : PAL.pizzaBrickB); }
  } else if (name === "sea") {
    size(384, 352, "#0b2540");
    for (let y = 0; y < 352; y += 44) for (let x = 0; x < 384; x += 96) if (hash(x, y + 1) > 0.35) R(t, x + hash(x, y) * 40, y + 8, 48, 3, "rgba(125,211,252,0.2)");
  }
  return (textures[name] = g.createPattern(c, "repeat"));
}
const tracePoly = (g, pts, dx = 0, dy = 0) => { pts.forEach((p, i) => (i ? g.lineTo(p.x + dx, p.y + dy) : g.moveTo(p.x + dx, p.y + dy))); g.closePath(); };
const traceLine = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); };
function offsetLine(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: p.x - (b.y - a.y) / l * d, y: p.y + (b.x - a.x) / l * d };
  });
}

// ---- EDIFICIOS MACIZOS (huella real; fachada solo en las caras que miran al sur) ----
const WALLS = [["#3c4b5f", "#7f93ad"], ["#4b4653", "#8d8699"], ["#55483d", "#a08c74"], ["#3f4c45", "#7f9587"], ["#5b4440", "#a67e74"], ["#47525d", "#8a9aa8"], ["#5a5340", "#a3996f"]];
const ROOFS = [PAL.roofMid, "#23272c", "#1f2a2b", "#2b2529", "#272c24", "#2c2a25"];
const AWNINGS = ["#7a343b", "#2f5d62", "#8a6a2f", "#3b4d7a", "#4d6b3c"];
function drawSolidShadow(g, s) {
  // Un solo relleno con la silueta repetida: sombra pareja hacia el sureste según los pisos
  const len = Math.min(70, 10 + s.levels * 6);
  g.beginPath();
  for (let d = 0; d <= len; d += 7) tracePoly(g, s.pts, d, d * 0.55);
  g.fill();
}
function drawSolid(g, s) {
  const [wall, trim] = WALLS[Math.floor(s.rnd * 7919) % WALLS.length], roof = ROOFS[Math.floor(s.rnd * 1543) % ROOFS.length], fh = s.fh;
  const shop = ["shop", "food", "market", "med"].includes(s.use);
  g.save();
  g.beginPath(); tracePoly(g, s.pts); g.clip();
  R(g, s.bb.x0, s.bb.y0, s.bb.x1 - s.bb.x0 + 1, s.bb.y1 - s.bb.y0 + 1, wall);
  const n = s.pts.length;
  for (let i = 0; i < n; i++) {
    const a = s.pts[i], b = s.pts[(i + 1) % n], len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 2 || (a.x - b.x) / len <= 0.1) continue; // solo caras al sur
    const ux = (a.x - b.x) / len, uy = (a.y - b.y) / len;
    g.save();
    g.transform(ux, uy, 0, 1, b.x, b.y); // x sobre la pared, y vertical (0 = vereda)
    R(g, 0, -fh, len, fh, wall);
    R(g, 0, -fh, len, fh, `rgba(0,0,0,${(0.1 + Math.max(0, uy) * 0.28).toFixed(2)})`);
    const ground = shop || s.levels > 2 ? 26 : 22;
    for (let wy = -fh + 9; wy + 12 < -ground + 2; wy += 19) {
      for (let wx = 9; wx + 15 < len - 5; wx += 25) {
        const lit = hash(s.id * 31 + Math.round(wx), i * 17 + Math.round(wy + 200));
        R(g, wx - 1, wy - 1, 17, 13, "#101724");
        R(g, wx + 1, wy + 1, 13, 9, lit < 0.05 ? PAL.winWarm : lit < 0.3 ? "#1a232c" : PAL.winGlass);
        R(g, wx + 7, wy, 1, 11, "#0f172a");
        R(g, wx - 2, wy + 12, 19, 2, trim);
      }
    }
    R(g, 0, -8, len, 8, "#1b222a");
    if (len > 46 && fh > 26) { // puerta, cochera o vitrina cerrada
      const dx = 10 + hash(s.id, i) * (len - 44);
      if (shop) {
        for (let x = 8; x + 34 < len; x += 44) { R(g, x, -21, 34, 19, PAL.shutterDark); for (let k = -19; k < -3; k += 4) R(g, x + 1, k, 32, 2, PAL.shutterMid); }
        R(g, 2, -27, len - 4, 6, AWNINGS[s.id % AWNINGS.length]);
        for (let x = 6; x < len - 8; x += 16) R(g, x, -27, 8, 6, "rgba(255,255,255,0.14)");
      } else if (hash(i, s.id) > 0.5 && len > 70) { R(g, dx, -22, 32, 20, PAL.shutterDark); for (let k = -20; k < -3; k += 5) R(g, dx + 2, k, 28, 3, PAL.shutterHi); }
      else { R(g, dx, -22, 14, 21, "#0f141a"); R(g, dx + 2, -20, 10, 19, "#4b3528"); }
    }
    R(g, 0, -fh, len, 3, trim);
    g.restore();
  }
  // Azotea: la huella desplazada hacia arriba, recortada por la propia huella
  g.beginPath(); tracePoly(g, s.pts, 0, -fh); g.clip();
  const b = s.bb;
  R(g, b.x0, b.y0 - fh, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, roof);
  const spots = Math.min(7, Math.floor(s.size / 9000) + (s.size > 5000 ? 1 : 0));
  for (let k = 0; k < spots; k++) {
    const px = b.x0 + 16 + hash(s.id, k * 7 + 1) * (b.x1 - b.x0 - 32), py = b.y0 + 16 + hash(s.id, k * 7 + 2) * (b.y1 - b.y0 - fh - 32), t = hash(s.id, k * 7 + 3);
    if (!inPoly(s.pts, px - 14, py + 14 + fh) || !inPoly(s.pts, px + 16, py - 12 + fh) || !inPoly(s.pts, px, py)) continue;
    if (t < 0.42) { // tanque de agua, infaltable en los techos de Lima
      g.fillStyle = "rgba(0,0,0,0.4)"; g.beginPath(); g.arc(px + 4, py + 4, 10, 0, 7); g.fill();
      g.fillStyle = t < 0.3 ? "#1d2b38" : "#4b4438"; g.beginPath(); g.arc(px, py, 10, 0, 7); g.fill();
      g.fillStyle = t < 0.3 ? "#34506a" : "#786d58"; g.beginPath(); g.arc(px - 2, py - 2, 6, 0, 7); g.fill();
    } else if (t < 0.72) { R(g, px - 10, py - 5, 26, 18, "rgba(0,0,0,0.36)"); R(g, px - 13, py - 9, 26, 18, "#3a444e"); R(g, px - 10, py - 6, 11, 12, "#1b222a"); R(g, px + 3, py - 6, 7, 12, "#55616d"); }
    else { R(g, px - 14, py - 8, 32, 24, "rgba(0,0,0,0.36)"); R(g, px - 17, py - 12, 32, 24, "#303840"); R(g, px - 17, py - 12, 32, 3, trim); R(g, px - 4, py, 8, 12, "#12171c"); }
  }
  g.lineJoin = "miter";
  g.beginPath(); tracePoly(g, s.pts, 0, -fh);
  g.strokeStyle = "rgba(0,0,0,0.5)"; g.lineWidth = 15; g.stroke();
  g.strokeStyle = trim; g.globalAlpha = 0.75; g.lineWidth = 7; g.stroke();
  g.restore();
  // Borde norte y laterales: el parapeto recortado queda sobre la huella
  g.beginPath(); tracePoly(g, s.pts); g.strokeStyle = "rgba(6,9,13,0.75)"; g.lineWidth = 2; g.stroke();
}
function drawCar(g, c) {
  g.save();
  g.translate(c.x, c.y); g.rotate(c.a);
  const l = c.L / 2, w = c.W / 2;
  R(g, -l + 4, -w + 6, c.L, c.W, "rgba(0,0,0,0.45)");
  [[-l + 12, -w - 2], [l - 28, -w - 2], [-l + 12, w - 4], [l - 28, w - 4]].forEach(([x, y]) => R(g, x, y, 16, 6, "#07090c"));
  R(g, -l, -w, c.L, c.W, PAL.outline);
  R(g, -l + 2, -w + 2, c.L - 4, c.W - 4, c.color);
  R(g, -l + 2, -w + 2, c.L - 4, 4, "rgba(255,255,255,0.16)");
  R(g, -l + 18, -w + 5, 48, c.W - 10, "#10161c");
  R(g, -l + 28, -w + 6, 26, c.W - 12, c.color);
  R(g, -l + 28, -w + 6, 26, 3, "rgba(255,255,255,0.18)");
  R(g, -l + 57, -w + 8, 6, c.W - 16, "#31495a");
  R(g, l - 6, -w + 5, 4, 8, "#c9b98a"); R(g, l - 6, w - 13, 4, 8, "#c9b98a");
  R(g, -l + 2, -w + 5, 3, 8, "#7c2a2a"); R(g, -l + 2, w - 13, 3, 8, "#7c2a2a");
  if (c.taxi) R(g, -l + 38, -7, 7, 14, "#f5c26b");
  g.restore();
}

// Nombres pintados sobre la pista, cada ~900 px y siempre legibles
const STREET_LABELS = [];
ROADS.forEach((road) => {
  if (!road.name) return;
  const text = (isPizzaStreet(road) ? "Calle de las Pizzas" : road.name.replace(/^Avenida/, "Av.")).toUpperCase();
  const need = text.length * 9.5 + 40;
  alongLine(road.pts, 900, (x, y, a) => {
    if (JUNCTIONS.some((j) => Math.hypot(j.x - x, j.y - y) < j.r + need / 2)) return;
    if (STREET_LABELS.some((l) => l.text === text && Math.hypot(l.x - x, l.y - y) < 420)) return;
    const flip = Math.cos(a) < -0.001;
    STREET_LABELS.push({ x, y, a: flip ? a + Math.PI : a, text, need, ped: road.ped });
  }, 420);
});

// ---- RENDERIZADOR POR CHUNKS (960x680, se construyen al acercarse) ----
export class MirafloresChunkRenderer {
  constructor(buildings) {
    this.buildings = buildings;
    this.chunks = new Map();
  }
  clear() { this.chunks.clear(); }
  invalidateArea(x, y, w, h) {
    for (let cy = Math.floor((y - 16) / CHUNK_H); cy <= Math.floor((y + h + 16) / CHUNK_H); cy++) {
      for (let cx = Math.floor((x - 16) / CHUNK_W); cx <= Math.floor((x + w + 16) / CHUNK_W); cx++) this.chunks.delete(`${cx},${cy}`);
    }
  }
  get(cx, cy) {
    const key = `${cx},${cy}`;
    let ch = this.chunks.get(key);
    if (ch) this.chunks.delete(key); // reinsertar = marcar como usado recién
    else ch = this.buildChunk(cx, cy);
    this.chunks.set(key, ch);
    if (this.chunks.size > MAX_CHUNKS) this.chunks.delete(this.chunks.keys().next().value);
    return ch;
  }
  drawVisible(ctx, camX, camY, viewW, viewH) {
    const lastX = Math.ceil(WORLD_W / CHUNK_W) - 1, lastY = Math.ceil(WORLD_H / CHUNK_H) - 1;
    const minCx = Math.max(0, Math.floor(camX / CHUNK_W)), maxCx = Math.min(lastX, Math.floor((camX + viewW) / CHUNK_W));
    const minCy = Math.max(0, Math.floor(camY / CHUNK_H)), maxCy = Math.min(lastY, Math.floor((camY + viewH) / CHUNK_H));
    for (let cy = minCy; cy <= maxCy; cy++) for (let cx = minCx; cx <= maxCx; cx++) {
      ctx.drawImage(this.get(cx, cy), Math.round(cx * CHUNK_W - camX), Math.round(cy * CHUNK_H - camY));
    }
    // Un chunk vecino por cuadro, para que caminar no dé tirones
    for (let cy = Math.max(0, minCy - 1); cy <= Math.min(lastY, maxCy + 1); cy++) for (let cx = Math.max(0, minCx - 1); cx <= Math.min(lastX, maxCx + 1); cx++) {
      if (!this.chunks.has(`${cx},${cy}`)) { this.get(cx, cy); return; }
    }
  }
  buildChunk(cx, cy) {
    const x0 = cx * CHUNK_W, y0 = cy * CHUNK_H, x1 = x0 + CHUNK_W, y1 = y0 + CHUNK_H;
    const c = document.createElement("canvas");
    c.width = CHUNK_W;
    c.height = CHUNK_H;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.save();
    g.translate(-x0, -y0);
    const hit = (b, pad = 0) => b.x1 + pad > x0 && b.x0 - pad < x1 && b.y1 + pad > y0 && b.y0 - pad < y1;
    const near = (p, pad) => p.x > x0 - pad && p.x < x1 + pad && p.y > y0 - pad && p.y < y1 + pad;
    const roads = ROADS.filter((r) => hit(r.bb, r.half + r.walk + 20));
    const cars = roads.filter((r) => !r.ped), walks = roads.filter((r) => r.ped);
    const areas = AREAS.filter((a) => hit(a.bb, 220));
    const inSeaChunk = x0 < SEA[9].x + 400 && y1 > SEA[0].y - 400;

    // 1. Suelo de las manzanas
    g.fillStyle = texture(g, "lot"); g.fillRect(x0, y0, CHUNK_W, CHUNK_H);

    // 2. Mar y acantilado de la Costa Verde, bajo los parques del malecón
    g.lineJoin = g.lineCap = "round";
    if (inSeaChunk) {
      g.save();
      g.beginPath(); tracePoly(g, SEA); g.clip();
      g.fillStyle = texture(g, "sea"); g.fillRect(x0, y0, CHUNK_W, CHUNK_H);
      [[420, "#14344a"], [330, "#3a3a34"], [230, "#4b4438"], [120, "#5c5140"]].forEach(([w, col]) => {
        g.strokeStyle = col; g.lineWidth = w;
        areas.forEach((a) => { if (a.type === "park") { g.beginPath(); tracePoly(g, a.pts); g.stroke(); } });
        g.beginPath(); tracePoly(g, SEA); g.stroke();
      });
      g.restore();
    }

    // 3. Parques y plazas
    areas.forEach((a) => {
      g.beginPath(); tracePoly(g, a.pts);
      g.strokeStyle = PAL.curbTop; g.lineWidth = 12; g.stroke();
      g.fillStyle = texture(g, a.type === "park" ? "grass" : "stone"); g.fill();
      if (!a.paths.length) return;
      g.save(); g.clip();
      const stroke = (w, style) => { g.strokeStyle = style; g.lineWidth = w; a.paths.forEach((l) => { traceLine(g, l); g.stroke(); }); };
      // Paseo perimetral + senderos
      g.beginPath(); tracePoly(g, a.pts); g.strokeStyle = PAL.curbTop; g.lineWidth = 104; g.stroke();
      stroke(104, PAL.curbTop);
      g.beginPath(); tracePoly(g, a.pts); g.strokeStyle = texture(g, "stone"); g.lineWidth = 96; g.stroke();
      stroke(96, texture(g, "stone"));
      if (a.plaza) {
        const { x, y } = a.plaza, disc = (r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
        disc(156, PAL.curbTop); disc(146, PAL.stoneHi); disc(102, PAL.stoneMid); disc(36, PAL.curbFace); disc(26, PAL.puddleMid);
      }
      // Bancas mirando al sendero principal
      alongLine(a.paths[0], 260, (x, y, ang) => { if (a.plaza && Math.hypot(x - a.plaza.x, y - a.plaza.y) < 220) return; g.save(); g.translate(x, y); g.rotate(ang); R(g, -28, 52, 60, 14, "#5c3b28"); R(g, -26, 54, 56, 4, "#85583a"); g.restore(); });
      g.restore();
    });
    // Baranda donde el parque cae al acantilado
    if (inSeaChunk) {
      g.save(); g.beginPath(); tracePoly(g, SEA); g.clip();
      areas.forEach((a) => {
        if (a.type !== "park") return;
        g.beginPath(); tracePoly(g, a.pts); g.strokeStyle = "#1e293b"; g.lineWidth = 9; g.stroke();
        g.strokeStyle = "#7b8a99"; g.lineWidth = 3; g.stroke();
      });
      g.restore();
    }

    // 4. Veredas, sardineles y pista (por capas: los cruces se funden solos)
    const pass = (list, width, style) => { g.strokeStyle = style; list.forEach((r) => { traceLine(g, r.pts); g.lineWidth = width(r); g.stroke(); }); };
    pass(cars, (r) => (r.half + r.walk) * 2, texture(g, "stone"));
    areas.forEach((a) => { if (a.type === "plaza") { g.beginPath(); tracePoly(g, a.pts); g.fillStyle = texture(g, "stone"); g.fill(); } });
    pass(walks, (r) => r.half * 2 + 10, "#5c6873");
    pass(walks, (r) => r.half * 2, texture(g, "brick"));
    pass(cars, (r) => r.half * 2 + 16, "#5c6873");
    pass(cars, (r) => r.half * 2, "#0d1115");
    pass(cars, (r) => r.half * 2 - 16, texture(g, "road"));
    // Líneas de carril
    g.lineCap = "butt"; g.strokeStyle = PAL.lane; g.lineWidth = 4; g.setLineDash([48, 40]);
    cars.forEach((r) => {
      for (let i = 1; i < r.lanes; i++) { traceLine(g, offsetLine(r.pts, (i - r.lanes / 2) * (r.half * 2 / r.lanes))); g.stroke(); }
    });
    g.setLineDash([]);
    // Cruces limpios y pasos de cebra gastados
    g.fillStyle = texture(g, "road");
    JUNCTIONS.forEach((j) => { if (near(j, 200)) { g.beginPath(); g.arc(j.x, j.y, j.r - 6, 0, Math.PI * 2); g.fill(); } });
    CROSSINGS.forEach((z) => {
      if (!near(z, 200)) return;
      g.save(); g.translate(z.x, z.y); g.rotate(z.a);
      for (let v = -z.half + 14; v < z.half - 20; v += 24) {
        R(g, -20, v, 40, 12, "rgba(134,146,158,0.5)");
        if (hash(Math.round(z.x + v), Math.round(z.y)) > 0.45) R(g, -10 + hash(v + 400 | 0, 3) * 16, v + 3, 14, 5, "rgba(21,26,33,0.5)");
      }
      g.restore();
    });
    // Charcos y grietas
    cars.forEach((r, i) => alongLine(r.pts, 130, (x, y, a, d) => {
      if (!near({ x, y }, 40)) return;
      const n = hash(Math.round(x), Math.round(y));
      if (n < 0.2) {
        const px = x + (n * 5 - 0.5) * r.half, py = y + (0.5 - n * 5) * r.half * 0.5;
        g.fillStyle = PAL.puddleDark; g.beginPath(); g.ellipse(px, py, 26, 11, a, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(110,164,191,0.26)"; g.beginPath(); g.ellipse(px - 3, py - 2, 15, 5, a, 0, Math.PI * 2); g.fill();
      }
    }));

    // 5. Calle de las Pizzas: guirnaldas y mesas con sombrilla
    walks.filter(isPizzaStreet).forEach((r) => alongLine(r.pts, 90, (x, y, a) => {
      if (onAsphalt(x, y, 30)) return;
      g.save(); g.translate(x, y); g.rotate(a);
      R(g, 0, -r.half, 2, r.half * 2, "rgba(255,190,100,0.28)");
      for (let v = -r.half + 6; v < r.half; v += 18) { R(g, -1, v, 5, 5, PAL.lampWarm); R(g, 0, v + 1, 3, 3, PAL.lampCore); }
      g.restore();
    }));
    PIZZA_TABLES.forEach((t) => {
      if (!near(t, 40)) return;
      [[4, 6, 18, "rgba(0,0,0,0.45)"], [0, 0, 16, "#8c2635"], [-3, -3, 11, "#b83a4b"], [0, 0, 3, "#f4e6cf"]].forEach(([dx, dy, r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(t.x + dx, t.y + dy, r, 0, Math.PI * 2); g.fill(); });
    });

    // 6. Claro de la siesta y terraza del Beso Francés
    if (near(MALECON_SPAWN, 460)) this.drawNapSpot(g);

    // 7. Nombres de calles y parques
    g.textAlign = "center"; g.textBaseline = "middle";
    STREET_LABELS.forEach((l) => {
      if (!near(l, l.need)) return;
      g.save(); g.translate(l.x, l.y); g.rotate(l.a);
      g.font = "bold 15px monospace";
      if (!l.ped) { g.fillStyle = PAL.roadBase; g.fillRect(-l.need / 2 + 8, -11, l.need - 16, 22); }
      g.fillStyle = l.ped ? "rgba(255,220,150,0.85)" : "rgba(186,230,253,0.66)";
      g.fillText(l.text, 0, 1);
      g.restore();
    });
    g.fillStyle = "rgba(217,249,157,0.8)"; g.font = "bold 15px monospace";
    areas.forEach((a) => { if (a.type === "park" && a.name && a.breadth >= 330) { const p = a.plaza || { x: a.cx, y: a.cy }; g.fillText(a.name.toUpperCase().replace("FRANCISO", "FRANCISCO").replace(/^OVALO/, "ÓVALO"), p.x, p.y + 70); } });
    g.textAlign = "left"; g.textBaseline = "alphabetic";

    // 8. Edificios macizos y autos
    const solids = SOLIDS.filter((s) => hit(s.bb, 80));
    g.fillStyle = "rgba(4,7,11,0.46)"; solids.forEach((s) => drawSolidShadow(g, s));
    solids.forEach((s) => drawSolid(g, s));
    CARS.forEach((car) => { if (near(car, 70)) drawCar(g, car); });

    // 9. Interiores de edificios (estilo ref_1 & ref_2: tablones, losetas gastadas, alfombra y haces de luz!)
    this.buildings.forEach((b) => {
      if (b.bb.x1 + 40 < x0 || b.bb.x0 - 30 > x0 + CHUNK_W || b.bb.y1 + 44 < y0 || b.bb.y0 - 30 > y0 + CHUNK_H) return;
      g.save();
      enterFrame(g, b.o);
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
      g.restore();
    });

    // 10. Halos de faroles
    LAMP_POSTS.forEach((lp) => {
      if (!near(lp, 130)) return;
      const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 128);
      (lp.warm ? ["rgba(255,166,72,0.34)", "rgba(224,110,56,0.14)"] : ["rgba(116,198,232,0.32)", "rgba(74,136,178,0.12)"]).forEach((col, i) => grd.addColorStop(i * 0.43, col));
      grd.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grd;
      g.fillRect(lp.x - 130, lp.y - 130, 260, 260);
    });

    g.restore();
    return c;
  }
  drawNapSpot(g) {
    const sp = MALECON_SPAWN, bf = BESO_FRANCES;
    // Terraza de madera y mesitas de la crepería Beso Francés junto al claro de Diego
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
    g.beginPath(); g.arc(sp.x, sp.y, 126, 0, Math.PI * 2); g.fill();
    R(g, sp.x - 36, sp.y - 24, 72, 48, "#7f1d1d");
    R(g, sp.x - 32, sp.y - 20, 64, 40, "#b91c1c");
    R(g, sp.x - 32, sp.y - 20, 64, 6, "#fecaca");
    R(g, sp.x - 32, sp.y + 14, 64, 6, "#fecaca");
  }
}

// Ejecuta un dibujo en el marco rotado del edificio (cámara en cx, cy)
export function drawInHouse(g, b, cx, cy, draw) {
  g.save();
  g.translate(-cx, -cy);
  enterFrame(g, b.o);
  draw(g);
  g.restore();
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
