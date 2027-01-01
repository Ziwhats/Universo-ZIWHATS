// A-Z · Convierte un GeoJSON de OpenStreetMap (overpass-turbo) en cfg/az_geo_data.js
// Uso (Node 18+), desde la carpeta AZ:
//   node tools/geojson_a_mapa.mjs ruta/miraflores.geojson cfg/az_geo_data.js
// Guarda longitud y latitud reales (enteros de 1e-6 grados, ~11 cm). La proyección a píxeles ocurre en az_map.js.
import { readFileSync, writeFileSync } from "node:fs";

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error("Uso: node tools/geojson_a_mapa.mjs <entrada.geojson> <salida.js>"); process.exit(1); }

// Recorte jugable: zona donde el GeoJSON tiene edificios (fuera solo quedan calles sueltas)
const BOUNDS = { west: -77.0424, east: -77.0254, north: -12.1131, south: -12.1297 };
const Q = 1e6;
const qx = (lon) => Math.round((lon - BOUNDS.west) * Q);
const qy = (lat) => Math.round((BOUNDS.north - lat) * Q);
const maxX = qx(BOUNDS.east), maxY = qy(BOUNDS.south);

// [x0, y0, dx1, dy1, ...] sin puntos repetidos
function encode(coords, closed) {
  const pts = [];
  coords.forEach(([lon, lat]) => {
    const p = [qx(lon), qy(lat)], l = pts[pts.length - 1];
    if (!l || l[0] !== p[0] || l[1] !== p[1]) pts.push(p);
  });
  if (closed && pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1]) pts.pop();
  const res = [];
  pts.forEach((p, i) => res.push(i ? p[0] - pts[i - 1][0] : p[0], i ? p[1] - pts[i - 1][1] : p[1]));
  return res;
}
function outside(coords) {
  const xs = coords.map((c) => qx(c[0])), ys = coords.map((c) => qy(c[1]));
  return Math.max(...xs) < 0 || Math.min(...xs) > maxX || Math.max(...ys) < 0 || Math.min(...ys) > maxY;
}
function kind(p) {
  const a = p.amenity, s = p.shop;
  if (a === "place_of_worship" || p.building === "church") return "church";
  if (a === "police") return "police";
  if (["pharmacy", "clinic", "hospital", "dentist", "doctors"].includes(a) || p.building === "hospital") return "med";
  if (["restaurant", "cafe", "fast_food", "bar", "nightclub"].includes(a) || s === "bakery") return "food";
  if (["supermarket", "mall", "department_store"].includes(s) || a === "marketplace") return "market";
  if (["hotel", "hostel", "guest_house", "apartment"].includes(p.tourism) || p.building === "hotel") return "hotel";
  if (["school", "college", "university", "kindergarten", "library"].includes(a) || ["school", "college", "university"].includes(p.building)) return "school";
  if (["theatre", "casino", "conference_centre"].includes(a)) return "hall";
  if (a === "bank" || p.office || p.building === "office") return "office";
  if (s || ["commercial", "retail", "kiosk"].includes(p.building)) return "shop";
  if (p.building === "apartments") return "flats";
  return "house";
}

const data = JSON.parse(readFileSync(src, "utf8"));
const roads = [], areas = [], buildings = [];
for (const f of data.features) {
  const p = f.properties || {}, g = f.geometry;
  const ring = g.type === "Polygon" ? g.coordinates[0] : g.type === "LineString" ? g.coordinates : null;
  if (!ring || outside(ring)) continue;
  if (g.type === "LineString") {
    if (p.highway) roads.push([p.name || "", p.highway, parseInt(p.lanes, 10) || 0, encode(ring, false)]);
  } else if (p.leisure === "park") areas.push(["park", p.name || "", encode(ring, true)]);
  else if (p.highway) areas.push(["plaza", p.name || "", encode(ring, true)]);
  else if (p.building && p.building !== "roof") {
    const levels = parseInt(p["building:levels"], 10) || Math.round(parseFloat(p.height) / 3) || 0;
    buildings.push([kind(p), levels, encode(ring, true)]);
  }
}
const row = (r) => "  " + JSON.stringify(r);
writeFileSync(out, `// A-Z · Datos geográficos de Miraflores. GENERADO por tools/geojson_a_mapa.mjs: no editar a mano.
// Mapa © colaboradores de OpenStreetMap, licencia ODbL (https://www.openstreetmap.org/copyright). Datos: ${data.timestamp || "s/f"}
// Coordenadas: [x0, y0, dx, dy, ...] en 1e-6 grados desde la esquina noroeste (bounds.west, bounds.north).
export const GEO = {
bounds: ${JSON.stringify(BOUNDS)}, q: ${Q},
// [nombre, tipo, carriles, línea]
roads: [
${roads.map(row).join(",\n")}
],
// [tipo, nombre, polígono]
areas: [
${areas.map(row).join(",\n")}
],
// [uso, pisos (0 = sin dato), polígono]
buildings: [
${buildings.map(row).join(",\n")}
]
};
`);
console.log(`${roads.length} calles, ${areas.length} parques/plazas, ${buildings.length} edificios -> ${out}`);
