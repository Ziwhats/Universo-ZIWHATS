// A-Z · Mapa real de Miraflores, Lima (OpenStreetMap GeoJSON) con Chunks

export const CHUNK_W = 960;
export const CHUNK_H = 680;

// Origen fijo: Parque del Amor / Malecón Cisneros = (0, 0) en el juego
export const GEO_ORIGIN = {
  lat: -12.1268,
  lon: -77.0365
};
export const GEO_PX_PER_METER = 18; // Sube o baja este número para ajustar la escala

const METERS_PER_DEG_LAT = 111320;
const METERS_PER_DEG_LON = METERS_PER_DEG_LAT * Math.cos((GEO_ORIGIN.lat * Math.PI) / 180);

export function geoToWorld(lon, lat) {
  return {
    x: (lon - GEO_ORIGIN.lon) * METERS_PER_DEG_LON * GEO_PX_PER_METER,
    y: -(lat - GEO_ORIGIN.lat) * METERS_PER_DEG_LAT * GEO_PX_PER_METER
  };
}

// Objetivo real de la misión: Parque John F. Kennedy
export const GEO_KENNEDY_TARGET = geoToWorld(-77.0305, -12.1218);

// Límites de referencia (solo para compatibilidad si algún script los lee)
export const WORLD_W = 16000;
export const WORLD_H = 16000;

/**
 * Ray-casting: devuelve true si el punto (px, py) está dentro del polígono.
 */
export function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x, yi = pts[i].y;
    const xj = pts[j].x, yj = pts[j].y;
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Carga ./miraflores.geojson y agrupa parques, calles y edificios en chunks ("cx,cy").
 */
export async function loadMirafloresGeoJSON(url = "./miraflores.geojson") {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo cargar ${url} (${res.status})`);
  const data = await res.json();

  const worldChunks = new Map();
  const addToChunk = (cx, cy, item) => {
    const key = `${cx},${cy}`;
    if (!worldChunks.has(key)) worldChunks.set(key, { parks: [], roads: [], buildings: [] });
    worldChunks.get(key)[item._bucket].push(item);
  };

  const indexFeature = (item, minX, minY, maxX, maxY) => {
    const minCx = Math.floor(minX / CHUNK_W);
    const maxCx = Math.floor(maxX / CHUNK_W);
    const minCy = Math.floor(minY / CHUNK_H);
    const maxCy = Math.floor(maxY / CHUNK_H);
    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        addToChunk(cx, cy, item);
      }
    }
  };

  const features = Array.isArray(data.features) ? data.features : [];
  for (const f of features) {
    const props = f.properties || {};
    const geom = f.geometry;
    if (!geom || !geom.coordinates) continue;

    if (geom.type === "Polygon" && (props.leisure === "park" || props.building)) {
      const ring = geom.coordinates[0];
      if (!Array.isArray(ring) || ring.length < 3) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const pts = ring.map(([lon, lat]) => {
        const p = geoToWorld(lon, lat);
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
        return p;
      });
      const isPark = props.leisure === "park";
      const item = {
        _bucket: isPark ? "parks" : "buildings",
        id: f.id || props["@id"] || "",
        name: props.name || "",
        pts,
        minX, minY, maxX, maxY,
        height: Number(props.height) || Number(props["building:levels"]) * 3 || 12
      };
      indexFeature(item, minX, minY, maxX, maxY);
    } else if (geom.type === "LineString" && props.highway) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const pts = geom.coordinates.map(([lon, lat]) => {
        const p = geoToWorld(lon, lat);
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
        return p;
      });
      const item = {
        _bucket: "roads",
        name: props.name || "",
        kind: props.highway,
        pts,
        minX, minY, maxX, maxY
      };
      indexFeature(item, minX, minY, maxX, maxY);
    }
  }

  return worldChunks;
}