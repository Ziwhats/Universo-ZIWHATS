// A-Z · Sistema ligero de iluminación 2D estilo Darkwood (2D Visibility Polygon)
// - Raycasting dirigido SOLO a vértices/esquinas de paredes cercanas (sin barrido de 1°).
// - Culling por distancia antes de calcular intersecciones.
// - Las paredes sólidas (isOccluder !== false) bloquean la luz; ventanas, puertas abiertas/rotas y brechas dejan pasar los rayos.
// - Recorte con globalCompositeOperation = "destination-out" en canvas auxiliar (offscreen). Cero ctx.filter blur!

const EPS = 0.00045;

function subtractIntervals(start, end, cuts) {
  let spans = [[start, end]];
  for (let i = 0; i < cuts.length; i++) {
    const [cs, ce] = cuts[i];
    const next = [];
    for (let j = 0; j < spans.length; j++) {
      const [s, e] = spans[j];
      if (ce <= s + 1 || cs >= e - 1) {
        next.push([s, e]);
      } else {
        if (cs > s + 1) next.push([s, cs]);
        if (ce < e - 1) next.push([ce, e]);
      }
    }
    spans = next;
    if (!spans.length) break;
  }
  return spans;
}

function rectIntersectsRange(r, minX, minY, maxX, maxY) {
  return r.x <= maxX && r.x + r.w >= minX && r.y <= maxY && r.y + r.h >= minY;
}

/**
 * Recolecta y recorta por distancia los segmentos oclusores visibles alrededor de (ox, oy).
 * Las ventanas, puertas abiertas/rotas y brechas se restan del tramo de pared para que pase la luz.
 */
export function buildCulledOccluders(ox, oy, maxRange, walls = [], openings = []) {
  const minX = ox - maxRange;
  const minY = oy - maxRange;
  const maxX = ox + maxRange;
  const maxY = oy + maxRange;
  const segs = [];

  // Filtrar aberturas (ventanas, puertas abiertas/rotas, brechas) una sola vez
  const nearbyOpen = [];
  for (let i = 0; i < openings.length; i++) {
    const op = openings[i];
    if (!op) continue;
    if (rectIntersectsRange(op, minX - 24, minY - 24, maxX + 24, maxY + 24)) {
      nearbyOpen.push(op);
    }
  }

  for (let i = 0; i < walls.length; i++) {
    const wl = walls[i];
    if (!wl || wl.isOccluder === false) continue;
    if (!rectIntersectsRange(wl, minX, minY, maxX, maxY)) continue;

    const isH = wl.w >= wl.h;
    if (isH) {
      const cy = wl.y + wl.h * 0.5;
      const cuts = [];
      for (let j = 0; j < nearbyOpen.length; j++) {
        const op = nearbyOpen[j];
        if (op.y <= wl.y + wl.h + 4 && op.y + op.h >= wl.y - 4 && op.x + op.w > wl.x && op.x < wl.x + wl.w) {
          cuts.push([Math.max(wl.x, op.x), Math.min(wl.x + wl.w, op.x + op.w)]);
        }
      }
      const spans = cuts.length ? subtractIntervals(wl.x, wl.x + wl.w, cuts) : [[wl.x, wl.x + wl.w]];
      for (let s = 0; s < spans.length; s++) {
        const [ax, bx] = spans[s];
        if (bx - ax < 2) continue;
        segs.push({ ax, ay: cy, bx, by: cy, isOccluder: true });
      }
    } else {
      const cx = wl.x + wl.w * 0.5;
      const cuts = [];
      for (let j = 0; j < nearbyOpen.length; j++) {
        const op = nearbyOpen[j];
        if (op.x <= wl.x + wl.w + 4 && op.x + op.w >= wl.x - 4 && op.y + op.h > wl.y && op.y < wl.y + wl.h) {
          cuts.push([Math.max(wl.y, op.y), Math.min(wl.y + wl.h, op.y + op.h)]);
        }
      }
      const spans = cuts.length ? subtractIntervals(wl.y, wl.y + wl.h, cuts) : [[wl.y, wl.y + wl.h]];
      for (let s = 0; s < spans.length; s++) {
        const [ay, by] = spans[s];
        if (by - ay < 2) continue;
        segs.push({ ax: cx, ay, bx: cx, by, isOccluder: true });
      }
    }
  }

  return segs;
}

function intersectRaySeg(ox, oy, rdx, rdy, seg) {
  const sdx = seg.bx - seg.ax;
  const sdy = seg.by - seg.ay;
  const denom = rdx * sdy - rdy * sdx;
  if (denom > -1e-8 && denom < 1e-8) return Infinity;
  const qpx = seg.ax - ox;
  const qpy = seg.ay - oy;
  const t = (qpx * sdy - qpy * sdx) / denom;
  if (t < 0) return Infinity;
  const u = (qpx * rdy - qpy * rdx) / denom;
  if (u < -1e-4 || u > 1.0001) return Infinity;
  return t;
}

/**
 * Calcula el polígono de visibilidad 2D lanzando rayos únicamente hacia
 * las esquinas/vértices de las paredes cercanas + las 4 esquinas del rango máximo.
 */
export function computeVisibilityPolygon(ox, oy, maxRange, occluders) {
  const minX = ox - maxRange;
  const minY = oy - maxRange;
  const maxX = ox + maxRange;
  const maxY = oy + maxRange;

  // Cerrar con caja delimitadora para que los rayos terminen en maxRange
  const segs = occluders.slice();
  segs.push(
    { ax: minX, ay: minY, bx: maxX, by: minY },
    { ax: maxX, ay: minY, bx: maxX, by: maxY },
    { ax: maxX, ay: maxY, bx: minX, by: maxY },
    { ax: minX, ay: maxY, bx: minX, by: minY }
  );

  // Recolectar ángulos únicos hacia los vértices (con offsets ±EPS para esquinas nítidas)
  const angles = [];
  const seen = new Set();
  const pushVertex = (vx, vy) => {
    const key = `${Math.round(vx)}_${Math.round(vy)}`;
    if (seen.has(key)) return;
    seen.add(key);
    const a = Math.atan2(vy - oy, vx - ox);
    angles.push(a - EPS, a, a + EPS);
  };

  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    pushVertex(s.ax, s.ay);
    pushVertex(s.bx, s.by);
  }

  const hits = new Array(angles.length);
  for (let i = 0; i < angles.length; i++) {
    const a = angles[i];
    const rdx = Math.cos(a);
    const rdy = Math.sin(a);
    let bestT = maxRange * 1.45;
    for (let j = 0; j < segs.length; j++) {
      const t = intersectRaySeg(ox, oy, rdx, rdy, segs[j]);
      if (t < bestT) bestT = t;
    }
    hits[i] = { x: ox + rdx * bestT, y: oy + rdy * bestT, a };
  }

  hits.sort((p, q) => p.a - q.a);
  return hits;
}

/**
 * Prueba rápida de línea de visión entre dos puntos contra los oclusores cacheados.
 */
export function hasLightLineOfSight(ox, oy, tx, ty, occluders) {
  const dx = tx - ox;
  const dy = ty - oy;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return true;
  const rdx = dx / dist;
  const rdy = dy / dist;
  const maxT = dist - 2;
  for (let i = 0; i < occluders.length; i++) {
    const t = intersectRaySeg(ox, oy, rdx, rdy, occluders[i]);
    if (t > 1 && t < maxT) return false;
  }
  return true;
}

/**
 * Renderiza la capa de oscuridad estilo Darkwood en offscreen canvases SIN usar ctx.filter blur:
 *  - maskCtx recorta el aura 360° + cono largo al polígono de visibilidad 2D (source-in).
 *  - fogCtx pinta la oscuridad y recorta maskCanvas con globalCompositeOperation = "destination-out".
 */
// La oscuridad es difusa: se calcula a media resolución (4 veces menos píxeles) y se estira al final
export const LIGHT_SCALE = 0.5;
let vignette = null; // no cambia: se guarda el degradado
export function renderDarkwoodLighting(ctx, fogCanvas, fogCtx, maskCanvas, maskCtx, params) {
  const {
    viewW, viewH, camX, camY,
    ox, oy, aimAngle, coneRange, coneHalfAngle, feetR,
    poly, darkStyle, fogWisps, wispScale,
    coneStrength, showCone, patioRect, patioAlpha
  } = params;

  const sx = ox - camX;
  const sy = oy - camY;

  // 1) Construir máscara suave: PRIMERO sumar aura 360° + capas del cono (source-over),
  //    y DESPUÉS recortar todo de una sola vez contra el polígono de visibilidad 2D (destination-in)!
  maskCtx.setTransform(LIGHT_SCALE, 0, 0, LIGHT_SCALE, 0, 0);
  fogCtx.setTransform(LIGHT_SCALE, 0, 0, LIGHT_SCALE, 0, 0);
  maskCtx.clearRect(0, 0, viewW, viewH);
  maskCtx.globalCompositeOperation = "source-over";

  // Aura cercana de 360° (borde suave sin filter blur!)
  const auraG = maskCtx.createRadialGradient(sx, sy, Math.max(8, feetR * 0.18), sx, sy, feetR);
  auraG.addColorStop(0, "rgba(0,0,0,0.98)");
  auraG.addColorStop(0.55, "rgba(0,0,0,0.78)");
  auraG.addColorStop(1, "rgba(0,0,0,0)");
  maskCtx.fillStyle = auraG;
  maskCtx.beginPath();
  maskCtx.arc(sx, sy, feetR, 0, Math.PI * 2);
  maskCtx.fill();

  // Cono largo direccional apuntando hacia el cursor (capas suaves para penumbra realista)
  if (showCone) {
    const layers = [
      { s: coneHalfAngle + 0.15, p: 0.28, r: 1.04 },
      { s: coneHalfAngle + 0.06, p: 0.58, r: 1.02 },
      { s: coneHalfAngle,        p: 1.00, r: 1.00 }
    ];
    for (let i = 0; i < layers.length; i++) {
      const lp = layers[i];
      const rp = coneRange * lp.r;
      const pEff = Math.min(1, lp.p * coneStrength);
      const cg = maskCtx.createRadialGradient(sx, sy, 10, sx, sy, rp);
      cg.addColorStop(0, `rgba(0,0,0,${pEff.toFixed(2)})`);
      cg.addColorStop(0.60, `rgba(0,0,0,${(pEff * 0.90).toFixed(2)})`);
      cg.addColorStop(0.86, `rgba(0,0,0,${(pEff * 0.40).toFixed(2)})`);
      cg.addColorStop(1, "rgba(0,0,0,0)");
      maskCtx.fillStyle = cg;
      maskCtx.beginPath();
      maskCtx.moveTo(sx, sy);
      maskCtx.arc(sx, sy, rp, aimAngle - lp.s, aimAngle + lp.s);
      maskCtx.closePath();
      maskCtx.fill();
    }
  }

  // Recorte exacto con el polígono de visibilidad 2D (paredes bloquean; ventanas/puertas abiertas dejan pasar!)
  if (poly && poly.length >= 3) {
    maskCtx.globalCompositeOperation = "destination-in";
    maskCtx.fillStyle = "#000000";
    maskCtx.beginPath();
    maskCtx.moveTo(poly[0].x - camX, poly[0].y - camY);
    for (let i = 1; i < poly.length; i++) {
      maskCtx.lineTo(poly[i].x - camX, poly[i].y - camY);
    }
    maskCtx.closePath();
    maskCtx.fill();
  }
  maskCtx.globalCompositeOperation = "source-over";

  // 2) Pintar capa de oscuridad en fogCanvas y recortar el polígono con destination-out
  fogCtx.clearRect(0, 0, viewW, viewH);
  fogCtx.globalCompositeOperation = "source-over";
  fogCtx.fillStyle = darkStyle;
  fogCtx.fillRect(0, 0, viewW, viewH);

  if (fogWisps && wispScale > 0.02) {
    for (let i = 0; i < fogWisps.length; i++) {
      const fw = fogWisps[i];
      const cxW = fw.x + fw.w * 0.5;
      const rg = fogCtx.createRadialGradient(cxW, fw.y, 4, cxW, fw.y, fw.w * 0.55);
      rg.addColorStop(0, `rgba(56,82,108,${(0.20 * wispScale).toFixed(2)})`);
      rg.addColorStop(0.55, `rgba(42,62,86,${(0.08 * wispScale).toFixed(2)})`);
      rg.addColorStop(1, "rgba(42,62,86,0)");
      fogCtx.fillStyle = rg;
      fogCtx.fillRect(cxW - fw.w * 0.6, fw.y - fw.h, fw.w * 1.2, fw.h * 2);
    }
  }

  fogCtx.globalCompositeOperation = "destination-out";
  if (patioRect && patioAlpha > 0) {
    fogCtx.fillStyle = `rgba(0,0,0,${patioAlpha.toFixed(2)})`;
    fogCtx.fillRect(patioRect.x - camX, patioRect.y - camY, patioRect.w, patioRect.h);
  }
  fogCtx.drawImage(maskCanvas, 0, 0, viewW, viewH);
  fogCtx.globalCompositeOperation = "source-over";
  // Viñeta fría de los bordes, en la misma capa
  if (!vignette) {
    vignette = fogCtx.createRadialGradient(viewW / 2, viewH / 2, Math.min(viewW, viewH) * 0.42, viewW / 2, viewH / 2, Math.max(viewW, viewH) * 0.72);
    vignette.addColorStop(0, "rgba(6, 12, 20, 0)");
    vignette.addColorStop(1, "rgba(6, 12, 20, 0.38)");
  }
  fogCtx.fillStyle = vignette;
  fogCtx.fillRect(0, 0, viewW, viewH);

  // 3) Tinte frío de linterna, solo sobre el área que alcanza la luz
  ctx.save();
  const tr = Math.max(feetR, coneRange || feetR);
  const tint = ctx.createRadialGradient(sx, sy, 10, sx, sy, tr);
  tint.addColorStop(0, "rgba(190, 226, 245, 0.22)");
  tint.addColorStop(1, "rgba(120, 170, 210, 0)");
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = tint;
  const tx = Math.max(0, sx - tr), ty = Math.max(0, sy - tr);
  ctx.fillRect(tx, ty, Math.min(viewW, sx + tr) - tx, Math.min(viewH, sy + tr) - ty);
  ctx.globalCompositeOperation = "source-over";
  // 4) Oscuridad encima
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(fogCanvas, 0, 0, viewW, viewH);
  ctx.restore();
}
