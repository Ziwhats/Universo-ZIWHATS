// A-Z · Geografía de Miraflores: proyecta longitud/latitud a píxeles y arma la ciudad (calles, parques,
// edificios sólidos, casas ingresables, autos, árboles y faroles) a partir de az_geo_data.js.
// Todo lo de este archivo es determinístico: los dos jugadores de una pareja ven la misma ciudad.

import { GEO } from "./az_geo_data.js?v=20261231g";

// ---- PROYECCIÓN (norte arriba). Cambia PX_PER_M para agrandar o achicar todo el mapa ----
export const PX_PER_M = 16;
const MID_LAT = (GEO.bounds.north + GEO.bounds.south) / 2 * Math.PI / 180;
const PX_PER_LON = 111320 * Math.cos(MID_LAT) * PX_PER_M;
const PX_PER_LAT = 110620 * PX_PER_M;
export const WORLD_W = Math.round((GEO.bounds.east - GEO.bounds.west) * PX_PER_LON);
export const WORLD_H = Math.round((GEO.bounds.north - GEO.bounds.south) * PX_PER_LAT);
export function lonLatToWorld(lon, lat) {
  return { x: (lon - GEO.bounds.west) * PX_PER_LON, y: (GEO.bounds.north - lat) * PX_PER_LAT };
}
export function worldToLonLat(x, y) {
  return { lon: GEO.bounds.west + x / PX_PER_LON, lat: GEO.bounds.north - y / PX_PER_LAT };
}
function decode(a) {
  const kx = PX_PER_LON / GEO.q, ky = PX_PER_LAT / GEO.q, pts = [];
  let x = 0, y = 0;
  for (let i = 0; i < a.length; i += 2) { x += a[i]; y += a[i + 1]; pts.push({ x: x * kx, y: y * ky }); }
  return pts;
}

// ---- UTILIDADES ----
export function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function boundsOf(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  return { x0, y0, x1, y1 };
}
function signedArea(pts) {
  let a = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p.x * q.y - q.x * p.y; });
  return a / 2;
}
export function inPoly(pts, x, y) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
function segDist2(ax, ay, bx, by, x, y) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0;
  const ex = ax + dx * t - x, ey = ay + dy * t - y;
  return ex * ex + ey * ey;
}
// Recorre una línea cada `step` píxeles: cb(x, y, ángulo, distancia)
export function alongLine(pts, step, cb, start = step / 2) {
  let next = start, run = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
    while (next <= run + len && len > 0) {
      const t = (next - run) / len;
      cb(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, ang, next);
      next += step;
    }
    run += len;
  }
}

// ---- MARCOS ROTADOS (edificios alineados a su calle real) ----
export function makeFrame(cx, cy, a) { return { cx, cy, a, c: Math.cos(a), s: Math.sin(a) }; }
export function toLocal(o, x, y) {
  const dx = x - o.cx, dy = y - o.cy;
  return { x: o.cx + dx * o.c + dy * o.s, y: o.cy - dx * o.s + dy * o.c };
}
export function toWorld(o, x, y) {
  const dx = x - o.cx, dy = y - o.cy;
  return { x: o.cx + dx * o.c - dy * o.s, y: o.cy + dx * o.s + dy * o.c };
}
// Centro en el mundo de una puerta, estante, pared... (con o sin marco)
export function rectCenter(r) {
  const x = r.x + r.w / 2, y = r.y + r.h / 2;
  return r.o ? toWorld(r.o, x, y) : { x, y };
}
export function frameBounds(o, x, y, w, h) {
  return boundsOf([toWorld(o, x, y), toWorld(o, x + w, y), toWorld(o, x + w, y + h), toWorld(o, x, y + h)]);
}
export function enterFrame(g, o) { g.translate(o.cx, o.cy); g.rotate(o.a); g.translate(-o.cx, -o.cy); }

// ---- REJILLA ESPACIAL: con 3000 edificios solo se consulta lo que está cerca ----
const CELL = 256;
const NX = Math.ceil(WORLD_W / CELL) + 1, NY = Math.ceil(WORLD_H / CELL) + 1;
export class Grid {
  constructor() { this.cells = new Map(); this.stamp = 0; }
  add(item, b, pad = 0) {
    for (let cy = Math.max(0, Math.floor((b.y0 - pad) / CELL)); cy <= Math.min(NY - 1, Math.floor((b.y1 + pad) / CELL)); cy++) {
      for (let cx = Math.max(0, Math.floor((b.x0 - pad) / CELL)); cx <= Math.min(NX - 1, Math.floor((b.x1 + pad) / CELL)); cx++) {
        const k = cy * NX + cx, l = this.cells.get(k);
        if (l) l.push(item); else this.cells.set(k, [item]);
      }
    }
  }
  at(x, y) { return this.cells.get(Math.floor(y / CELL) * NX + Math.floor(x / CELL)) || EMPTY; }
  // Elementos únicos dentro de un rectángulo
  query(x0, y0, x1, y1) {
    const out = [], seen = new Set();
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(NY - 1, Math.floor(y1 / CELL)); cy++) {
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(NX - 1, Math.floor(x1 / CELL)); cx++) {
        for (const it of this.cells.get(cy * NX + cx) || EMPTY) if (!seen.has(it)) { seen.add(it); out.push(it); }
      }
    }
    return out;
  }
}
const EMPTY = [];

// ---- CALLES ----
const LANE_M = 3.2;
const DEFAULT_LANES = { primary: 3, secondary: 2, tertiary: 2, residential: 2, living_street: 1, pedestrian: 1 };
export const ROADS = GEO.roads.map(([name, type, lanes, line]) => {
  const n = lanes || DEFAULT_LANES[type] || 2;
  const ped = type === "pedestrian" || type === "living_street";
  const meters = ped ? 5.4 : n * LANE_M + (n === 1 ? 2.2 : 1.4); // carriles + estacionamiento / cuneta
  const pts = decode(line);
  return { name, type, lanes: n, ped, pts, half: meters * PX_PER_M / 2, walk: ped ? 0 : 2.5 * PX_PER_M, bb: boundsOf(pts) };
});
const roadGrid = new Grid();
ROADS.forEach((road) => {
  for (let i = 1; i < road.pts.length; i++) {
    const a = road.pts[i - 1], b = road.pts[i];
    roadGrid.add({ road, a, b }, boundsOf([a, b]), 220);
  }
});
// Calle más cercana: { road, d } con d = distancia al eje (hasta ~220 px)
export function nearestRoad(x, y, filter = null) {
  let best = null, bd = 220 * 220;
  for (const s of roadGrid.at(x, y)) {
    if (filter && !filter(s.road)) continue;
    const d = segDist2(s.a.x, s.a.y, s.b.x, s.b.y, x, y);
    if (d < bd) { bd = d; best = s; }
  }
  return best ? { road: best.road, d: Math.sqrt(bd), a: best.a, b: best.b } : null;
}
export function onAsphalt(x, y, pad = 0) {
  for (const s of roadGrid.at(x, y)) {
    const r = s.road.half + pad;
    if (!s.road.ped && segDist2(s.a.x, s.a.y, s.b.x, s.b.y, x, y) < r * r) return true;
  }
  return false;
}

// Cruces: nodos compartidos por calles de distinto nombre (pasos de cebra)
export const CROSSINGS = [];
export const JUNCTIONS = [];
{
  const nodes = new Map();
  ROADS.forEach((road) => road.pts.forEach((p, i) => {
    const k = `${Math.round(p.x)}_${Math.round(p.y)}`;
    if (!nodes.has(k)) nodes.set(k, { p, arms: [], names: new Set() });
    const n = nodes.get(k);
    n.names.add(road.name || road);
    if (i > 0) n.arms.push({ road, to: road.pts[i - 1] });
    if (i < road.pts.length - 1) n.arms.push({ road, to: road.pts[i + 1] });
  }));
  nodes.forEach(({ p, arms, names }) => {
    const cars = arms.filter((a) => !a.road.ped);
    if (names.size < 2 || cars.length < 3) return;
    JUNCTIONS.push({ x: p.x, y: p.y, r: Math.max(...cars.map((a) => a.road.half)), names: [...names].filter((n) => typeof n === "string") });
    cars.forEach(({ road, to }) => {
      const len = Math.hypot(to.x - p.x, to.y - p.y);
      const off = Math.max(...cars.filter((a) => a.road.name !== road.name).map((a) => a.road.half), 30) + 26;
      if (len < off + 40) return;
      const ux = (to.x - p.x) / len, uy = (to.y - p.y) / len;
      CROSSINGS.push({ x: p.x + ux * off, y: p.y + uy * off, a: Math.atan2(uy, ux), half: road.half });
    });
  });
}

// ---- PARQUES, ÓVALOS Y PLAZAS ----
export const AREAS = GEO.areas.map(([type, name, poly]) => {
  const pts = decode(poly), bb = boundsOf(pts);
  return { type, name, pts, bb, size: Math.abs(signedArea(pts)), cx: (bb.x0 + bb.x1) / 2, cy: (bb.y0 + bb.y1) / 2, paths: [] };
});
export const PARKS = AREAS.filter((a) => a.type === "park");
const areaAt = (list, x, y) => list.find((a) => x > a.bb.x0 && x < a.bb.x1 && y > a.bb.y0 && y < a.bb.y1 && inPoly(a.pts, x, y)) || null;
export const parkAt = (x, y) => areaAt(PARKS, x, y);

// Senderos: eje principal del parque y cruces perpendiculares
function parkAxis(pts) {
  let mx = 0, my = 0, xx = 0, yy = 0, xy = 0;
  pts.forEach((p) => { mx += p.x / pts.length; my += p.y / pts.length; });
  pts.forEach((p) => { xx += (p.x - mx) ** 2; yy += (p.y - my) ** 2; xy += (p.x - mx) * (p.y - my); });
  return { mx, my, a: 0.5 * Math.atan2(2 * xy, xx - yy) };
}
PARKS.forEach((pk) => {
  const { mx, my, a } = parkAxis(pk.pts);
  const c = Math.cos(a), s = Math.sin(a);
  const u = pk.pts.map((p) => (p.x - mx) * c + (p.y - my) * s), v = pk.pts.map((p) => -(p.x - mx) * s + (p.y - my) * c);
  const u0 = Math.min(...u), u1 = Math.max(...u), v0 = Math.min(...v), v1 = Math.max(...v);
  pk.axis = a; pk.breadth = pk.size / Math.max(1, u1 - u0);
  if (pk.breadth < 330) return; // bermas y triángulos pequeños: solo césped
  const at = (pu, pv) => ({ x: mx + pu * c - pv * s, y: my + pu * s + pv * c });
  pk.paths.push([at(u0, 0), at(u1, 0)]);
  const n = Math.max(1, Math.round((u1 - u0) / 820));
  for (let i = 1; i <= n; i++) { const pu = u0 + (u1 - u0) * i / (n + 1); pk.paths.push([at(pu, v0), at(pu, v1)]); }
  if (pk.size > 9e5 && inPoly(pk.pts, mx, my)) pk.plaza = { x: mx, y: my };
});
const nearPath = (pk, x, y, d) => pk.paths.some(([a, b]) => segDist2(a.x, a.y, b.x, b.y, x, y) < d * d) || (pk.plaza && Math.hypot(x - pk.plaza.x, y - pk.plaza.y) < 190);

// ---- HISTORIA: claro de la siesta en el Parque Raimondi (Malecón Cisneros) y Parque Kennedy ----
export const MALECON_SPAWN = (() => { const p = lonLatToWorld(-77.0380, -12.1246); return { x: Math.round(p.x), y: Math.round(p.y) }; })();
export const BESO_FRANCES = { x: MALECON_SPAWN.x - 288, y: MALECON_SPAWN.y - 74, w: 158, h: 72, name: "Beso Francés" };
const KENNEDY_PARKS = PARKS.filter((p) => /Kennedy|7 de Junio/.test(p.name));
export const PARQUE_KENNEDY = (() => { const k = PARKS.find((p) => /Kennedy/.test(p.name)) || PARKS[0]; return { x: k.cx, y: k.cy }; })();
export const inKennedy = (x, y) => !!areaAt(KENNEDY_PARKS, x, y);

// ---- ACANTILADO Y MAR: el GeoJSON no trae la costa, así que se traza bajo los parques del malecón ----
export const SEA = [
  [-77.0450, -12.1229], [-77.0413, -12.1229], [-77.0406, -12.1231], [-77.0400, -12.1235], [-77.0388, -12.1242],
  [-77.0378, -12.1252], [-77.0370, -12.1260], [-77.0366, -12.1268], [-77.0357, -12.1278], [-77.0352, -12.1288],
  [-77.0345, -12.1310], [-77.0450, -12.1310]
].map(([lon, lat]) => lonLatToWorld(lon, lat));
const seaBB = boundsOf(SEA);
export function inSea(x, y) {
  if (x > seaBB.x1 || y < seaBB.y0 || !inPoly(SEA, x, y) || parkAt(x, y)) return false;
  const n = nearestRoad(x, y);
  return !(n && n.d < n.road.half + n.road.walk);
}

// ---- EDIFICIOS ----
const streetShort = (n) => n.replace(/^(Calle|Avenida|Jirón|Pasaje|Malecón|Boulevar|Plaza)\s+/i, "");
function orientedBox(pts) {
  let best = null;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    let a = Math.atan2(q.y - p.y, q.x - p.x) % (Math.PI / 2);
    if (a > Math.PI / 4) a -= Math.PI / 2; else if (a <= -Math.PI / 4) a += Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    pts.forEach((r) => { const u = r.x * c + r.y * s, v = -r.x * s + r.y * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); });
    const w = u1 - u0, h = v1 - v0;
    if (!best || w * h < best.w * best.h) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2; best = { w, h, a, cx: cu * c - cv * s, cy: cu * s + cv * c }; }
  });
  return best;
}
const DEFAULT_LEVELS = { house: 2, flats: 7, hotel: 6, office: 6, market: 3, school: 3, hall: 3, church: 4, police: 2, med: 3, food: 2, shop: 3 };
function makeSolid(pts, extra) {
  if (signedArea(pts) < 0) pts = pts.slice().reverse(); // sentido horario en pantalla
  return { pts, bb: boundsOf(pts), ...extra };
}
let solids = GEO.buildings.map(([use, levels, poly], i) => {
  const pts = decode(poly);
  if (pts.length < 3) return null;
  const s = makeSolid(pts, { use, id: i });
  s.size = Math.abs(signedArea(s.pts));
  const r = hash(i + 11, Math.round(s.bb.x0));
  s.rnd = r;
  s.levels = levels || Math.max(1, Math.round((DEFAULT_LEVELS[use] || 2) * (0.6 + r * 0.8)));
  s.fh = Math.round(Math.min(92, 22 + s.levels * 8, (s.bb.y1 - s.bb.y0) * 0.42)); // alto de fachada en pantalla
  return s;
}).filter((s) => s && s.size > 900);

const solidGrid = new Grid();
function polyHits(s, x, y, r) {
  const b = s.bb;
  if (x + r < b.x0 || x - r > b.x1 || y + r < b.y0 || y - r > b.y1) return false;
  const p = s.pts, r2 = r * r;
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i], q = p[j];
    if (segDist2(a.x, a.y, q.x, q.y, x, y) < r2) return true;
    if ((a.y > y) !== (q.y > y) && x < (q.x - a.x) * (y - a.y) / (q.y - a.y) + a.x) c = !c;
  }
  return c;
}
// ¿Hay un edificio macizo, auto o acantilado? sight = solo lo que tapa la vista y las balas
export function solidAt(x, y, r, sight = false) {
  for (const s of solidGrid.at(x, y)) if (!(sight && s.low) && polyHits(s, x, y, r)) return true;
  return !sight && inSea(x, y);
}

// Casas ingresables: edificios reales casi rectangulares, con puerta despejada hacia su calle
export const ENTERABLES = [];
{
  const first = new Grid();
  solids.forEach((s) => first.add(s, s.bb, 40));
  const hitsOther = (x, y, r, self, ignore) => first.at(x, y).some((s) => s !== self && !ignore.has(s) && polyHits(s, x, y, r));
  const cands = solids.map((s) => ({ s, box: orientedBox(s.pts) })).filter(({ s, box }) =>
    Math.min(box.w, box.h) > 262 && Math.max(box.w, box.h) < 1060 && s.size / (box.w * box.h) > (s.use === "church" ? 0.6 : 0.86));
  const weight = (c) => ({ church: 9, police: 9, market: 7, med: 7, school: 6, food: 5, hotel: 4, shop: 4, office: 3, hall: 5, flats: 2 }[c.s.use] || 1) + hash(c.s.id, 5);
  cands.sort((p, q) => weight(q) - weight(p));
  const perCell = new Map();
  const taken = new Set();
  for (const { s, box } of cands) {
    if (taken.has(s)) continue;
    const cellKey = `${Math.floor(box.cx / 1100)}_${Math.floor(box.cy / 1100)}`;
    if ((perCell.get(cellKey) || 0) >= 2) continue;
    const w = Math.round(box.w - 6), h = Math.round(box.h - 6);
    const x = Math.round(box.cx - w / 2), y = Math.round(box.cy - h / 2);
    if (box.cx - w < 120 || box.cy - h < 120 || box.cx + w > WORLD_W - 120 || box.cy + h > WORLD_H - 120) continue;
    const o = makeFrame(box.cx, box.cy, box.a);
    // Huellas duplicadas dentro de la misma casa se absorben; si un vecino la invade, queda maciza
    const bb = frameBounds(o, x, y, w, h);
    const inside = new Set();
    let bad = false;
    first.query(bb.x0, bb.y0, bb.x1, bb.y1).forEach((n) => {
      if (n === s) return;
      const loc = n.pts.map((p) => toLocal(o, p.x, p.y)).filter((p) => p.x > x + 14 && p.x < x + w - 14 && p.y > y + 14 && p.y < y + h - 14);
      if (loc.length === n.pts.length) inside.add(n); else if (loc.length) bad = true;
      if (taken.has(n) && loc.length) bad = true;
    });
    if (bad) continue;
    const sides = [["north", x + w / 2, y, 0, -1], ["south", x + w / 2, y + h, 0, 1], ["west", x, y + h / 2, -1, 0], ["east", x + w, y + h / 2, 1, 0]].map(([side, px, py, nx, ny]) => {
      // Salida: recta desde la puerta hasta la pista más cercana, sin nada que la tape
      const road = (() => { const q = toWorld(o, px + nx * 40, py + ny * 40); return nearestRoad(q.x, q.y); })();
      if (!road) return null;
      for (let d = 22; d < 230; d += 14) {
        const q = toWorld(o, px + nx * d, py + ny * d);
        if (hitsOther(q.x, q.y, 19, s, inside) || inSea(q.x, q.y)) return null;
        const n = nearestRoad(q.x, q.y);
        if (n && n.d < n.road.half + 8) return { side, d };
      }
      return null;
    }).filter(Boolean).sort((p, q) => p.d - q.d);
    if (!sides.length) continue;
    const door = { north: [x + w / 2, y - 60], south: [x + w / 2, y + h + 60], west: [x - 60, y + h / 2], east: [x + w + 60, y + h / 2] }[sides[0].side];
    const dw = toWorld(o, ...door), road = nearestRoad(dw.x, dw.y, (r) => r.name);
    ENTERABLES.push({ id: s.id, use: s.use, x, y, w, h, o, bb, sides: sides.map((d) => d.side), rnd: s.rnd, street: road && road.road.name ? streetShort(road.road.name) : "Miraflores" });
    perCell.set(cellKey, (perCell.get(cellKey) || 0) + 1);
    taken.add(s); inside.forEach((n) => taken.add(n));
  }
  solids = solids.filter((s) => !taken.has(s));
  // Comisarías: las reales más la casa ingresable más cercana a cada zona clave
  // La primera es la de la historia: a unas cuadras del Kennedy, hacia Larco
  const spots = [[PARQUE_KENNEDY.x + 400, PARQUE_KENNEDY.y + 6400], [WORLD_W * 0.2, WORLD_H * 0.15], [WORLD_W * 0.45, WORLD_H * 0.25], [WORLD_W * 0.8, WORLD_H * 0.15], [WORLD_W * 0.7, WORLD_H * 0.82], [WORLD_W * 0.2, WORLD_H * 0.42]];
  spots.forEach(([sx, sy]) => {
    const near = ENTERABLES.filter((e) => e.use !== "church" && e.use !== "police" && Math.min(e.w, e.h) > 290).sort((p, q) => Math.hypot(p.o.cx - sx, p.o.cy - sy) - Math.hypot(q.o.cx - sx, q.o.cy - sy))[0];
    if (near) { near.use = "police"; near.story = sx === spots[0][0]; }
  });
}
export const STATIONS = ENTERABLES.filter((e) => e.use === "police").map((e) => ({ x: e.o.cx, y: e.o.cy, story: !!e.story, street: e.street }));
export const SOLIDS = solids;
SOLIDS.forEach((s) => solidGrid.add(s, s.bb, 40));
const houseGrid = new Grid();
ENTERABLES.forEach((e, i) => houseGrid.add(i, e.bb, 60));
export const houseIndexesAt = (x, y) => houseGrid.at(x, y);
export const houseIndexesIn = (x0, y0, x1, y1) => houseGrid.query(x0, y0, x1, y1);
const nearHouse = (x, y, pad) => houseGrid.at(x, y).some((i) => { const e = ENTERABLES[i], p = toLocal(e.o, x, y); return p.x > e.x - pad && p.x < e.x + e.w + pad && p.y > e.y - pad && p.y < e.y + e.h + pad; });
export const isFree = (x, y, r = 20) => x > 120 && y > 120 && x < WORLD_W - 120 && y < WORLD_H - 120 && !solidAt(x, y, r) && !nearHouse(x, y, r);

// Kiosco: bloquea el paso pero no la vista
solidGrid.add(makeSolid([[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => ({ x: BESO_FRANCES.x + u * BESO_FRANCES.w, y: BESO_FRANCES.y + v * BESO_FRANCES.h })), { low: true }), { x0: BESO_FRANCES.x, y0: BESO_FRANCES.y, x1: BESO_FRANCES.x + BESO_FRANCES.w, y1: BESO_FRANCES.y + BESO_FRANCES.h }, 40);

// ---- AUTOS ABANDONADOS ----
const CAR_COLORS = ["#4a5560", "#5b3a3a", "#2f4450", "#6a6a62", "#3b4a3c", "#22282e", "#70592f"];
export const CARS = [];
ROADS.forEach((road, ri) => {
  if (road.ped) return;
  alongLine(road.pts, 300, (x, y, a, d) => {
    const r = hash(ri * 97 + 3, Math.round(d)), r2 = hash(Math.round(d), ri + 41);
    if (r > 0.42) return;
    const crashed = r < 0.07, side = r2 < 0.5 ? -1 : 1;
    const off = crashed ? (r2 - 0.5) * road.half : side * (road.half - 27);
    const px = x - Math.sin(a) * off, py = y + Math.cos(a) * off;
    const ang = a + (crashed ? (r2 - 0.5) * 2.2 : (r2 - 0.5) * 0.1);
    if (!isFree(px, py, 52) || nearHouse(px, py, 96) || JUNCTIONS.some((j) => Math.hypot(j.x - px, j.y - py) < j.r + 90)) return;
    if (CARS.some((c) => Math.hypot(c.x - px, c.y - py) < 120)) return;
    const taxi = r2 > 0.9, L = 94, W = 44, c = Math.cos(ang), s = Math.sin(ang);
    const car = { x: px, y: py, a: ang, L, W, color: taxi ? "#a8842c" : CAR_COLORS[Math.floor(r2 * 97) % CAR_COLORS.length], taxi };
    CARS.push(car);
    const sol = makeSolid([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => ({ x: px + u * L / 2 * c - v * W / 2 * s, y: py + u * L / 2 * s + v * W / 2 * c })), { low: true });
    solidGrid.add(sol, sol.bb, 40);
  });
});

// ---- ÁRBOLES Y FAROLES ----
export const PARK_TREES = [];
function pushTree(x, y, big) {
  // 40 variantes de copa: el motor guarda la forma de cada semilla
  PARK_TREES.push({ x: Math.round(x), y: Math.round(y), big, seed: 1000 + Math.floor(hash(Math.round(x), Math.round(y)) * 40) });
}
PARKS.forEach((pk) => {
  const big = pk.breadth > 900, step = big ? 215 : 190;
  if (pk.breadth < 330) {
    const { mx, my, a } = parkAxis(pk.pts), c = Math.cos(a), s = Math.sin(a);
    for (let u = -9000; u <= 9000; u += 210) { const x = mx + u * c, y = my + u * s; if (inPoly(pk.pts, x, y) && inPoly(pk.pts, x + 50 * c, y + 50 * s) && inPoly(pk.pts, x - 50 * c, y - 50 * s)) pushTree(x, y, false); }
    return;
  }
  for (let y = pk.bb.y0; y < pk.bb.y1; y += step) for (let x = pk.bb.x0; x < pk.bb.x1; x += step) {
    const px = x + hash(Math.round(x), Math.round(y)) * 110, py = y + hash(Math.round(y), Math.round(x)) * 110;
    if (!inPoly(pk.pts, px, py) || nearPath(pk, px, py, 74) || onAsphalt(px, py, 30)) continue;
    if (Math.hypot(px - MALECON_SPAWN.x, py - MALECON_SPAWN.y) < 195) continue;
    if (px > BESO_FRANCES.x - 76 && px < BESO_FRANCES.x + 240 && py > BESO_FRANCES.y - 70 && py < BESO_FRANCES.y + 190) continue;
    if (isFree(px, py, 14)) pushTree(px, py, big);
  }
});
export const LAMP_POSTS = [];
ROADS.forEach((road, ri) => {
  alongLine(road.pts, road.ped ? 300 : 470, (x, y, a, d) => {
    const side = Math.round(d / 470) % 2 ? 1 : -1, off = side * (road.ped ? road.half - 12 : road.half + 9);
    const px = Math.round(x - Math.sin(a) * off), py = Math.round(y + Math.cos(a) * off);
    if (isFree(px, py, 6) && !onAsphalt(px, py, 2)) LAMP_POSTS.push({ x: px, y: py, warm: hash(ri, Math.round(d)) > 0.28 });
  });
  if (road.ped) return;
  alongLine(road.pts, 330, (x, y, a, d) => {
    if (hash(Math.round(d), ri + 7) > 0.46) return;
    const off = (Math.round(d / 330) % 2 ? 1 : -1) * (road.half + 24);
    const px = x - Math.sin(a) * off, py = y + Math.cos(a) * off;
    if (isFree(px, py, 12) && !onAsphalt(px, py, 12) && !parkAt(px, py)) pushTree(px, py, false);
  }, 200);
});

// Calle San Ramón es la Calle de las Pizzas: mesas a ambos lados del pasaje
export const isPizzaStreet = (road) => /San Ram[oó]n/.test(road.name);
export const PIZZA_TABLES = [];
ROADS.filter(isPizzaStreet).forEach((road) => alongLine(road.pts, 150, (x, y, a) => [-1, 1].forEach((s) => {
  const t = { x: x - Math.sin(a) * s * 30, y: y + Math.cos(a) * s * 30 };
  if (!onAsphalt(t.x, t.y, 40)) PIZZA_TABLES.push(t);
})));

// ---- CONSULTAS PARA EL JUEGO ----
export function zoneNameAt(x, y) {
  const pk = parkAt(x, y);
  if (pk && pk.name) return pk.name.replace("Franciso", "Francisco").replace("John F. ", "").replace(/^Ovalo/, "Óvalo");
  const n = nearestRoad(x, y, (r) => r.name);
  if (!n) return "Miraflores · Lima";
  return isPizzaStreet(n.road) ? "Calle de las Pizzas" : n.road.name.replace(/^Avenida/, "Av.");
}
// Vereda de un cruce concreto, por el nombre de sus dos calles
export function cornerOf(a, b) {
  const j = JUNCTIONS.find((n) => n.names.some((m) => m.includes(a)) && n.names.some((m) => m !== a && m.includes(b)));
  return j ? freeSpotNear(j.x + j.r + 26, j.y + j.r + 26, 26) : null;
}
// Punto al azar en una vereda o pista. Usa Math.random a propósito: en pareja va con la semilla compartida
const roadLens = ROADS.map((r) => r.pts.slice(1).reduce((t, p, i) => t + Math.hypot(p.x - r.pts[i].x, p.y - r.pts[i].y), 0));
const roadTotal = roadLens.reduce((a, b) => a + b, 0);
export function randomStreetPoint(r = 20) {
  for (let tries = 0; tries < 60; tries++) {
    let pick = Math.random() * roadTotal, i = 0;
    while (i < ROADS.length - 1 && pick > roadLens[i]) pick -= roadLens[i++];
    const road = ROADS[i], off = (Math.random() - 0.5) * 2 * (road.half + road.walk);
    let p = null;
    alongLine(road.pts, 1e9, (x, y, a) => { p = { x: Math.round(x - Math.sin(a) * off), y: Math.round(y + Math.cos(a) * off) }; }, Math.max(1, pick));
    if (p && isFree(p.x, p.y, r)) return p;
  }
  return null;
}
// Punto libre más cercano a (x, y)
export function freeSpotNear(x, y, r = 24) {
  for (let d = 0; d < 900; d += 24) for (let k = 0; k < 12; k++) {
    const px = Math.round(x + Math.cos(k * 0.5236) * d), py = Math.round(y + Math.sin(k * 0.5236) * d);
    if (isFree(px, py, r)) return { x: px, y: py };
  }
  return { x, y };
}
// Bordes que tapan la luz. En las caras al sur la sombra empieza en el techo, para que se vea la fachada
export function collectSolidOccluders(ox, oy, range, out) {
  for (const s of solidGrid.query(ox - range, oy - range, ox + range, oy + range)) {
    const b = s.bb;
    if (s.low || b.x0 > ox + range || b.x1 < ox - range || b.y0 > oy + range || b.y1 < oy - range) continue;
    const p = s.pts;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], q = p[(i + 1) % p.length], dx = q.x - a.x, dy = q.y - a.y, len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len; // normal hacia afuera
      const south = ny > 0.1, facing = (ox - a.x) * nx + (oy - a.y) * ny > 0;
      if (!facing && (south || ny < -0.5)) continue;
      const up = south ? s.fh - 4 : 0;
      out.push({ ax: a.x, ay: a.y - up, bx: q.x, by: q.y - up, isOccluder: true });
    }
  }
}
