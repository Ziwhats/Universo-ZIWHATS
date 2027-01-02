// A-Z · Sprites pixel-art de 124x124 con PROPORCIONES HUMANAS REALISTAS (cabeza ~1:5.6 del cuerpo)
// Sombreado pixel-art complejo con luz de contorno fría, articulaciones de codos/rodillas y pliegues de ropa.
// Jugador (corte honguito natural, 8 direcciones, idle/walk/run/tired)
// Zombies tradicionales (8 direcciones, brazos extendidos, tambaleo, dormidos + animación de mordida/golpe)
// 4 Zombies especiales anatómicos (Bruto/Tank con golpe que lanza lejos, Desollado, Astado, Acechador) + ataque

export const SPRITE_SIZE = 160;
const BASE_SCALE = SPRITE_SIZE / 124;
export const DIRS_8 = [
  "right", "down_right", "down", "down_left",
  "left", "up_left", "up", "up_right"
];

export const PAL = {
  outline: "#07090e",
  void: "#070a0f",
  // Paleta fría desaturada (inspirada en Holstin, Desecrated Light y Vlad Bacescu)
  roadDeep: "#0e1217",
  roadBase: "#151a21",
  roadTile: "#1e252e",
  roadSpeck: "#29313b",
  roadCrack: "#090c10",
  lane: "#6c7782",
  laneFade: "#3d464f",
  crosswalk: "#7c8894",
  medianGreen: "#2b382c",
  medianHi: "#40523d",
  stoneDark: "#242b31",
  stoneMid: "#333c44",
  stoneHi: "#4a5660",
  stoneSeam: "#12161a",
  pizzaBrickA: "#3c2a2c",
  pizzaBrickB: "#2d2023",
  pizzaBrickHi: "#543c3e",
  curbTop: "#6a7682",
  curbFace: "#1d2329",
  grassDark: "#1f2a22",
  grassMid: "#2b382b",
  grassHi: "#3d4e38",
  grassTip: "#566a4a",
  // Interiores fríos con madera desaturada y losetas gastadas
  floorTileA: "#2b3238",
  floorTileB: "#22282d",
  floorWoodA: "#3b302a",
  floorWoodB: "#2c231f",
  floorChurch: "#2d2b35",
  floorPizzaA: "#392c2b",
  floorPizzaB: "#2b2121",
  // Edificios desgastados (concreto/ladrillo húmedo)
  roofDeep: "#0f1318",
  roofMid: "#1d232a",
  roofEdge: "#4c5a67",
  wallDeep: "#14181e",
  wallMid: "#262e36",
  wallAlt: "#312c34",
  wallHi: "#5a6875",
  wallCoral: "#6e4042",
  churchStone: "#3a3f47",
  churchHi: "#666e7a",
  churchGold: "#c99b4d",
  shutterDark: "#12161b",
  shutterMid: "#232a32",
  shutterHi: "#414c58",
  winFrame: "#0b0f14",
  winGlass: "#2b4759",
  winWarm: "#d97b38",
  winWarmHi: "#f5c26b",
  puddleDark: "#15212b",
  puddleMid: "#284152",
  puddleHi: "#6ea4bf",
  lampDark: "#0e1217",
  lampMid: "#262e38",
  lampWarm: "#f59d45",
  lampCore: "#fff0bf",
  // Jugador (piel trigueña cálida contrastando contra entorno frío, corte honguito natural)
  skinL: "#d9a679",
  skinM: "#b57c4f",
  skinD: "#784c2b",
  hairD: "#111319",
  hairM: "#212530",
  hairH: "#3a4357",
  hairRim: "#7892ab",
  jacketH: "#5a8294",
  jacketM: "#355363",
  jacketD: "#1b2e3a",
  jacketRim: "#8cb8cc",
  scarfL: "#a9bfc9",
  scarfM: "#58717e",
  scarfD: "#2a3b45",
  shirt: "#d6dee3",
  pantsH: "#434f61",
  pantsM: "#29313f",
  pantsD: "#151a24",
  bootD: "#0c0f15",
  bootM: "#1e242e",
  bootH: "#4d5c6e",
  packD: "#161b22",
  packM: "#2f3942",
  packH: "#566673",
  gunD: "#0d1117",
  gunM: "#37414c",
  gunH: "#a9bac9",
  eye: "#0b0f14",
  eyeGlint: "#e2f1ff",
  // Zombie tradicional (ceniza cadavérica + ropa rasgada fría)
  zSkinL: "#9aa592",
  zSkinM: "#6c7869",
  zSkinD: "#3f4940",
  zClothH: "#4c5463",
  zCloth: "#2d333d",
  zClothD: "#171b22",
  zJeans: "#222833",
  zStain: "#611f28",
  zEye: "#e6f299",
  // Tank / Bruto Musgoso (inspirado en ref_7)
  hulkL: "#99a690",
  hulkM: "#667360",
  hulkD: "#3a4237",
  hulkMoss: "#6e6942",
  hulkBlood: "#782022",
  hulkBloodD: "#3d0e11",
  hulkEye: "#ff4d4d",
  // Coloso Desollado
  flayL: "#b34538",
  flayM: "#782620",
  flayD: "#3d1212",
  flayBone: "#d4ccc0",
  flayBoneD: "#7a7369",
  flayInner: "#290b0f",
  // Acechador Carmesí
  crawlL: "#c9465f",
  crawlM: "#822337",
  crawlD: "#3d101c",
  crawlTeeth: "#e3dcc8",
  // Infectado Astado
  hornL: "#bab29e",
  hornM: "#7e7562",
  hornD: "#453130",
  hornBlood: "#381218",
  hornCloth: "#565e55",
  hornNail: "#8fa2b0",
  // Mutante Demonio (inspirado en ref_8: pálido espectral frío)
  demonL: "#cfd6dc",
  demonM: "#98a4ad",
  demonD: "#5f6b75",
  demonDeep: "#323b42",
  demonBone: "#e6edf2",
  demonEye: "#f1f7fc",
  demonMouth: "#1d1a21"
};

function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

// Un solo lienzo en memoria para dibujar cada cuadro antes de retocar sus píxeles:
// leer píxeles de un lienzo de la tarjeta gráfica detiene todo, y aquí son cientos de cuadros.
const scratch = document.createElement("canvas");
scratch.width = scratch.height = SPRITE_SIZE;
const scratchCtx = scratch.getContext("2d", { willReadFrequently: true });
function makeCanvas() {
  scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
  scratchCtx.clearRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  scratchCtx.imageSmoothingEnabled = false;
  return [scratch, scratchCtx];
}
// Grano fijo por píxel (igual en todos los cuadros)
const GRAIN = new Float64Array(SPRITE_SIZE * SPRITE_SIZE);
for (let y = 0, i = 0; y < SPRITE_SIZE; y++) for (let x = 0; x < SPRITE_SIZE; x++, i++) GRAIN[i] = hash(x * 3, y * 5) - 0.5;

// Post-procesado pixel art 160x160: añade contorno de luz fría (rim light), grano sutil y oclusión inferior!
// Devuelve una copia definitiva del cuadro.
function applySpriteAtmosphere(canvas, rimRGB = [148, 198, 224], rimAlpha = 0.52, grimeAmt = 10) {
  const w = canvas.width, h = canvas.height;
  const img = canvas.getContext("2d").getImageData(0, 0, w, h);
  const d = img.data;
  const alphaAt = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : d[(y * w + x) * 4 + 3];
  for (let y = 1; y < h - 1; y++) {
    const footShade = y > h * 0.72 ? (y - h * 0.72) / (h * 0.28) : 0;
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      const a = d[idx + 3];
      if (a < 20) continue;
      // 1) Rim light fría en bordes superiores/izquierdos dentro de la silueta (sin manchar el outline exterior)
      const isEdgeTopLeft = alphaAt(x - 1, y) < 20 || alphaAt(x, y - 1) < 20 || alphaAt(x - 2, y) < 20;
      const isInnerLit = !isEdgeTopLeft && (alphaAt(x - 2, y) < 20 || alphaAt(x, y - 2) < 20 || alphaAt(x - 1, y - 1) < 20);
      if (isInnerLit || (isEdgeTopLeft && (d[idx] + d[idx + 1] + d[idx + 2]) > 45)) {
        const k = isInnerLit ? rimAlpha * 0.65 : rimAlpha;
        d[idx]     = Math.min(255, Math.round(d[idx]     + (rimRGB[0] - d[idx])     * k));
        d[idx + 1] = Math.min(255, Math.round(d[idx + 1] + (rimRGB[1] - d[idx + 1]) * k));
        d[idx + 2] = Math.min(255, Math.round(d[idx + 2] + (rimRGB[2] - d[idx + 2]) * k));
      } else {
        // 2) Micro-dithering/textura orgánica tipo pixel-art survival
        const n = GRAIN[y * w + x] * grimeAmt;
        const ao = 1 - footShade * 0.24;
        d[idx]     = Math.max(0, Math.min(255, Math.round((d[idx] + n) * ao)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round((d[idx + 1] + n) * ao)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round((d[idx + 2] + n + footShade * 3) * ao)));
      }
    }
  }
  const out = document.createElement("canvas");
  out.width = w; out.height = h;
  out.getContext("2d").putImageData(img, 0, 0);
  return out;
}

function R(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Dibuja segmento grueso con contorno (brazos/piernas anatómicos con inclinación real!)
function limb(g, x1, y1, x2, y2, thickness, color, hiColor = null, shColor = null) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 1.5));
  const half = Math.max(1, Math.round(thickness / 2));

  // Contorno
  g.fillStyle = PAL.outline;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x1 + dx * t);
    const py = Math.round(y1 + dy * t);
    g.fillRect(px - half - 1, py - half - 1, thickness + 2, thickness + 2);
  }
  // Base
  g.fillStyle = color;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = Math.round(x1 + dx * t);
    const py = Math.round(y1 + dy * t);
    g.fillRect(px - half, py - half, thickness, thickness);
  }
  // Sombra
  if (shColor) {
    g.fillStyle = shColor;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round(x1 + dx * t);
      const py = Math.round(y1 + dy * t);
      g.fillRect(px + Math.max(0, half - 2), py - half + 1, Math.min(2, thickness), thickness - 1);
    }
  }
  // Brillo superior/izquierdo
  if (hiColor) {
    g.fillStyle = hiColor;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = Math.round(x1 + dx * t);
      const py = Math.round(y1 + dy * t);
      g.fillRect(px - half, py - half, Math.min(2, thickness), Math.max(1, thickness - 2));
    }
  }
}

// Dibuja cabeza ovalada humana con proporción realista (~15x19)
function drawHumanHead(g, cx, cy, isSide, isUp, isDownDiag, isUpDiag, isZombie = false) {
  const skinL = isZombie ? PAL.zSkinL : PAL.skinL;
  const skinM = isZombie ? PAL.zSkinM : PAL.skinM;
  const skinD = isZombie ? PAL.zSkinD : PAL.skinD;

  // Mandíbula / óvalo craneal realista
  if (isSide) {
    R(g, cx - 7, cy - 10, 14, 2, PAL.outline);
    R(g, cx - 9, cy - 8, 17, 13, PAL.outline);
    R(g, cx - 7, cy + 5, 13, 4, PAL.outline);
    R(g, cx - 8, cy - 7, 15, 12, skinM);
    R(g, cx - 2, cy - 6, 8, 7, skinL);
    R(g, cx - 6, cy + 4, 11, 4, skinD);
    // Nariz fina de perfil
    R(g, cx + 7, cy - 2, 2, 3, skinL);
    R(g, cx + 7, cy + 1, 2, 1, skinD);
    // Oreja
    R(g, cx - 4, cy - 1, 2, 4, skinD);
    if (isZombie) {
      // Cráneo algo hundido + cabello desgreñado
      R(g, cx - 8, cy - 10, 12, 3, PAL.outline);
      R(g, cx - 7, cy - 9, 9, 2, "#242228");
      R(g, cx + 2, cy - 3, 4, 4, PAL.outline);
      R(g, cx + 4, cy - 2, 1, 1, "#f87171");
      // Mandíbula descarnada entreabierta
      R(g, cx + 2, cy + 2, 5, 4, PAL.outline);
      R(g, cx + 3, cy + 3, 3, 2, PAL.zStain);
      R(g, cx + 5, cy + 3, 1, 1, "#e2e8f0");
    } else {
      R(g, cx + 3, cy - 2, 3, 2, PAL.eye);
      R(g, cx + 5, cy - 2, 1, 1, PAL.eyeGlint);
      R(g, cx + 3, cy - 4, 3, 1, PAL.hairD);
    }
    return;
  }

  R(g, cx - 7, cy - 10, 14, 2, PAL.outline);
  R(g, cx - 9, cy - 8, 18, 13, PAL.outline);
  R(g, cx - 7, cy + 5, 14, 3, PAL.outline);
  R(g, cx - 5, cy + 8, 10, 2, PAL.outline);

  if (isUp) {
    R(g, cx - 8, cy - 8, 16, 15, isZombie ? skinD : PAL.hairM);
    R(g, cx - 6, cy + 6, 12, 3, isZombie ? skinD : PAL.hairD);
    if (isZombie) {
      R(g, cx - 7, cy - 9, 13, 4, "#1e1b22");
      R(g, cx - 4, cy - 6, 3, 4, "#2d2830");
    }
    return;
  }

  const fx = isDownDiag ? 2 : (isUpDiag ? 3 : 0);
  R(g, cx - 8, cy - 7, 16, 12, skinM);
  R(g, cx - 6, cy + 4, 12, 3, skinM);
  R(g, cx - 4, cy + 7, 8, 2, skinD);
  R(g, cx - 7, cy - 6, 10, 8, skinL);
  // Sombra sutil bajo pómulos/cuello
  R(g, cx - 6, cy + 6, 12, 1, skinD);
  // Orejas
  R(g, cx - 9, cy - 1, 2, 4, skinD);
  R(g, cx + 7, cy - 1, 2, 4, skinD);

  if (!isUpDiag) {
    if (isZombie) {
      // Mechones ralos sobre la frente
      R(g, cx - 8, cy - 10, 16, 3, "#1b1820");
      R(g, cx - 7, cy - 7, 3, 3, "#25212c");
      R(g, cx + 3, cy - 7, 4, 2, "#25212c");
      // Cuencas profundas + ojeras oscuras + brillo carmesí tenue
      R(g, cx - 6 + fx, cy - 3, 4, 4, PAL.outline);
      R(g, cx + 2 + fx, cy - 3, 4, 4, PAL.outline);
      R(g, cx - 4 + fx, cy - 1, 1, 1, "#f87171");
      R(g, cx + 3 + fx, cy - 1, 1, 1, "#f87171");
      // Pómulos hundidos
      R(g, cx - 7 + fx, cy + 2, 2, 3, skinD);
      R(g, cx + 5 + fx, cy + 2, 2, 3, skinD);
      // Boca rasgada y ensangrentada
      R(g, cx - 4 + fx, cy + 3, 8, 4, PAL.outline);
      R(g, cx - 3 + fx, cy + 4, 6, 2, PAL.zStain);
      R(g, cx - 2 + fx, cy + 4, 1, 1, "#e2e8f0");
      R(g, cx + 1 + fx, cy + 4, 1, 1, "#e2e8f0");
    } else {
      R(g, cx - 5 + fx, cy - 2, 3, 2, PAL.eye);
      R(g, cx + 2 + fx, cy - 2, 3, 2, PAL.eye);
      R(g, cx - 4 + fx, cy - 2, 1, 1, PAL.eyeGlint);
      R(g, cx + 3 + fx, cy - 2, 1, 1, PAL.eyeGlint);
      R(g, cx - 5 + fx, cy - 4, 3, 1, PAL.hairD);
      R(g, cx + 2 + fx, cy - 4, 3, 1, PAL.hairD);
      R(g, cx - 1 + fx, cy + 1, 2, 2, skinD);
      R(g, cx - 2 + fx, cy + 5, 4, 1, skinD);
    }
  }
}

// Cabello corte honguito proporcionado a cráneo humano real
function drawHumanBowlCut(g, cx, cy, isSide, isUp, isUpDiag, isDownDiag) {
  if (isSide) {
    R(g, cx - 8, cy - 12, 16, 3, PAL.outline);
    R(g, cx - 10, cy - 10, 19, 6, PAL.outline);
    R(g, cx - 11, cy - 5, 19, 4, PAL.outline);
    R(g, cx - 7, cy - 11, 14, 2, PAL.hairRim);
    R(g, cx - 9, cy - 9, 17, 6, PAL.hairM);
    R(g, cx - 10, cy - 4, 10, 5, PAL.hairD);
    R(g, cx + 1, cy - 4, 6, 2, PAL.hairD);
    R(g, cx - 6, cy - 9, 9, 2, PAL.hairH);
    return;
  }

  R(g, cx - 8, cy - 12, 16, 3, PAL.outline);
  R(g, cx - 10, cy - 10, 20, 6, PAL.outline);
  R(g, cx - 11, cy - 5, 22, 4, PAL.outline);
  if (isUp || isUpDiag) {
    R(g, cx - 7, cy - 11, 14, 2, PAL.hairRim);
    R(g, cx - 9, cy - 9, 18, 9, PAL.hairM);
    R(g, cx - 10, cy - 3, 20, 5, PAL.hairM);
    R(g, cx - 10, cy + 1, 20, 2, PAL.hairD);
    R(g, cx - 6, cy - 9, 12, 2, PAL.hairH);
  } else {
    const sh = isDownDiag ? 2 : 0;
    R(g, cx - 7, cy - 11, 14, 2, PAL.hairRim);
    R(g, cx - 9, cy - 9, 18, 5, PAL.hairM);
    R(g, cx - 10 + sh, cy - 5, 20 - sh, 3, PAL.hairD);
    R(g, cx - 4 + sh, cy - 7, 1, 3, PAL.hairD);
    R(g, cx + 3 + sh, cy - 7, 1, 3, PAL.hairD);
    R(g, cx - 10, cy - 5, 2, 5, PAL.hairD);
    R(g, cx + 8, cy - 5, 2, 5, PAL.hairD);
    R(g, cx - 6, cy - 9, 10, 2, PAL.hairH);
  }
}

// ---- JUGADOR HUMANO 124x124 ----
function drawPlayerHuman124(g, dir, mode, phase) {
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (mirror) { g.translate(124, 0); g.scale(-1, 1); }

  let bob = 0, lean = 0, strideL = 0, strideR = 0, armSwL = 0, armSwR = 0, scarfTail = 0;
  if (mode === "idle") {
    bob = phase % 2 === 0 ? 0 : 1;
    scarfTail = phase % 2 === 0 ? 0 : 2;
  } else if (mode === "tired") {
    bob = phase % 2 === 0 ? 3 : 5;
    lean = 0.08;
  } else if (mode === "walk") {
    const seq = [-1, 0, 1, 0][phase % 4];
    bob = phase % 2 === 0 ? -1 : 1;
    strideL = seq * 12; strideR = -strideL;
    armSwL = -seq * 8; armSwR = seq * 8;
    scarfTail = seq * 4;
  } else if (mode === "run") {
    const seq = [-1, -0.3, 1, 0.3][phase % 4];
    bob = phase % 2 === 0 ? -4 : 2;
    lean = isSide ? 0.17 : 0.05;
    strideL = seq * 21; strideR = -strideL;
    armSwL = -seq * 14; armSwR = seq * 14;
    scarfTail = -12 - Math.abs(seq) * 6;
  }

  const cx = 62, footY = 117, by = bob;
  g.translate(cx, footY); g.rotate(lean); g.translate(-cx, -footY);

  const hipY = 69 + by;
  const shoulderY = 39 + by;
  const headY = 21 + by;

  // Piernas humanas largas (~48px!) con rodilla articulada y botas
  if (isSide) {
    // Pierna trasera
    const kxR = cx + strideR * 0.45 + (mode === "run" ? 4 : 1);
    const fxR = cx + strideR;
    limb(g, cx - 2, hipY, kxR, hipY + 23, 9, PAL.pantsD);
    limb(g, kxR, hipY + 23, fxR, footY - 6, 8, PAL.pantsD);
    R(g, fxR - 5, footY - 8, 13, 7, PAL.outline);
    R(g, fxR - 4, footY - 7, 11, 5, PAL.bootD);

    // Brazo trasero
    limb(g, cx - 1, shoulderY + 2, cx - 3 + armSwR, shoulderY + 26, 7, PAL.jacketD);

    // Pierna delantera
    const kxL = cx + strideL * 0.48 + (mode === "run" ? 6 : 2);
    const fxL = cx + strideL;
    limb(g, cx + 1, hipY, kxL, hipY + 23, 10, PAL.pantsM, PAL.pantsH, PAL.pantsD);
    limb(g, kxL, hipY + 23, fxL, footY - 6, 8, PAL.pantsM, PAL.pantsH, PAL.pantsD);
    R(g, fxL - 5, footY - 8, 15, 8, PAL.outline);
    R(g, fxL - 4, footY - 7, 13, 6, PAL.bootM);
    R(g, fxL - 4, footY - 3, 13, 2, PAL.bootD);
    R(g, fxL - 2, footY - 7, 8, 1, PAL.bootH);

    // Mochila compacta atrás
    R(g, cx - 19, shoulderY + 2, 13, 27, PAL.outline);
    R(g, cx - 17, shoulderY + 4, 9, 23, PAL.packM);
    R(g, cx - 17, shoulderY + 4, 9, 5, PAL.packH);
    R(g, cx - 17, shoulderY + 21, 9, 6, PAL.packD);

    // Torso humano estilizado de perfil (cintura entallada!)
    R(g, cx - 9, shoulderY - 2, 18, 34, PAL.outline);
    R(g, cx - 7, shoulderY, 14, 30, PAL.jacketM);
    R(g, cx + 2, shoulderY + 1, 5, 28, PAL.jacketH);
    R(g, cx - 7, shoulderY + 1, 5, 28, PAL.jacketD);
    // Cinturón
    R(g, cx - 7, hipY - 3, 14, 3, PAL.outline);

    // Cuello y bufanda ondeando
    R(g, cx - 3, headY + 9, 6, 7, PAL.skinD);
    R(g, cx - 9, shoulderY - 4, 18, 6, PAL.outline);
    R(g, cx - 7, shoulderY - 3, 14, 4, PAL.scarfM);
    R(g, cx - 5, shoulderY - 3, 8, 2, PAL.scarfL);
    const sw = Math.max(8, Math.abs(scarfTail) + 8);
    if (suit === null && !outfit) limb(g, cx - 6, shoulderY, cx - 8 - sw, shoulderY + 8 + (mode === "run" ? -3 : 4), 5, PAL.scarfM, PAL.scarfL, PAL.scarfD);

    // Brazo delantero
    limb(g, cx + 1, shoulderY + 3, cx + 3 + armSwL, shoulderY + 19, 8, PAL.jacketM, PAL.jacketH, PAL.jacketD);
    limb(g, cx + 3 + armSwL, shoulderY + 19, cx + 8 + armSwL * 0.7, shoulderY + 28, 7, PAL.jacketM, PAL.jacketRim, PAL.jacketD);
    R(g, cx + 6 + armSwL * 0.7, shoulderY + 26, 6, 6, PAL.outline);
    R(g, cx + 7 + armSwL * 0.7, shoulderY + 27, 4, 4, PAL.skinM);

    if (suit !== null) { drawSuit(g, cx, shoulderY, hipY, headY, "side"); g.restore(); return; }
    if (outfit) drawOutfit(g, cx, shoulderY, hipY, false, true, armSwL, armSwR);
    // Cabeza humana + corte honguito
    drawHumanHead(g, cx + 1, headY, true, false, false, false, false);
    drawHumanBowlCut(g, cx + 1, headY, true, false, false, false);
    if (outfit) drawMessyHair(g, cx, headY);
  } else {
    // --- FRENTE, ESPALDA O DIAGONAL ---
    const lx = cx - 7, rx = cx + 7;
    const lyOff = Math.round(strideL * 0.35);
    const ryOff = Math.round(strideR * 0.35);
    limb(g, lx, hipY, lx - 1, footY - 6 + lyOff, 10, PAL.pantsM, PAL.pantsH, PAL.pantsD);
    R(g, lx - 6, footY - 8 + lyOff, 11, 8, PAL.outline);
    R(g, lx - 5, footY - 7 + lyOff, 9, 6, PAL.bootM);
    R(g, lx - 5, footY - 3 + lyOff, 9, 2, PAL.bootD);

    limb(g, rx, hipY, rx + 1, footY - 6 + ryOff, 10, PAL.pantsM, PAL.pantsH, PAL.pantsD);
    R(g, rx - 5, footY - 8 + ryOff, 11, 8, PAL.outline);
    R(g, rx - 4, footY - 7 + ryOff, 9, 6, PAL.bootM);
    R(g, rx - 4, footY - 3 + ryOff, 9, 2, PAL.bootD);

    // Brazos proporcionados
    limb(g, cx - 15, shoulderY + 2, cx - 18, shoulderY + 20 + Math.round(armSwL * 0.5), 8, PAL.jacketM, PAL.jacketH, PAL.jacketD);
    limb(g, cx - 18, shoulderY + 20 + Math.round(armSwL * 0.5), cx - 16, shoulderY + 32 + Math.round(armSwL * 0.5), 7, PAL.jacketM, PAL.jacketRim, PAL.jacketD);
    R(g, cx - 19, shoulderY + 31 + Math.round(armSwL * 0.5), 6, 6, PAL.outline);
    R(g, cx - 18, shoulderY + 32 + Math.round(armSwL * 0.5), 4, 4, PAL.skinM);

    limb(g, cx + 15, shoulderY + 2, cx + 18, shoulderY + 20 + Math.round(armSwR * 0.5), 8, PAL.jacketM, PAL.jacketH, PAL.jacketD);
    limb(g, cx + 18, shoulderY + 20 + Math.round(armSwR * 0.5), cx + 16, shoulderY + 32 + Math.round(armSwR * 0.5), 7, PAL.jacketM, PAL.jacketH, PAL.jacketD);
    R(g, cx + 13, shoulderY + 31 + Math.round(armSwR * 0.5), 6, 6, PAL.outline);
    R(g, cx + 14, shoulderY + 32 + Math.round(armSwR * 0.5), 4, 4, PAL.skinM);

    // Torso cónico humano (hombros anchos → cintura entallada)
    R(g, cx - 16, shoulderY - 2, 32, 14, PAL.outline);
    R(g, cx - 13, shoulderY + 11, 26, 12, PAL.outline);
    R(g, cx - 12, shoulderY + 22, 24, 10, PAL.outline);
    R(g, cx - 14, shoulderY, 28, 12, PAL.jacketM);
    R(g, cx - 11, shoulderY + 11, 22, 12, PAL.jacketM);
    R(g, cx - 10, shoulderY + 22, 20, 8, PAL.jacketM);
    R(g, cx - 14, shoulderY, 8, 12, PAL.jacketH);
    R(g, cx - 11, shoulderY + 12, 6, 16, PAL.jacketH);
    R(g, cx + 8, shoulderY, 6, 12, PAL.jacketD);
    R(g, cx + 6, shoulderY + 12, 5, 17, PAL.jacketD);
    R(g, cx - 10, hipY - 3, 20, 3, PAL.outline);

    if (!isUp && !isUpDiag) {
      R(g, cx - 3, shoulderY + 2, 6, 26, PAL.jacketD);
      R(g, cx - 1, shoulderY + 2, 2, 25, PAL.shirt);
    } else {
      // Mochila en espalda
      R(g, cx - 12, shoulderY + 2, 24, 24, PAL.outline);
      R(g, cx - 10, shoulderY + 4, 20, 20, PAL.packM);
      R(g, cx - 10, shoulderY + 4, 20, 5, PAL.packH);
      R(g, cx - 10, shoulderY + 19, 20, 5, PAL.packD);
    }

    // Cuello y bufanda
    R(g, cx - 4, headY + 8, 8, 7, PAL.skinD);
    R(g, cx - 11, shoulderY - 4, 22, 6, PAL.outline);
    R(g, cx - 9, shoulderY - 3, 18, 4, PAL.scarfM);
    R(g, cx - 8, shoulderY - 3, 11, 2, PAL.scarfL);
    if (!isUp && !isUpDiag && suit === null && !outfit) {
      R(g, cx + 2 + Math.round(scarfTail * 0.4), shoulderY + 1, 7, 13, PAL.outline);
      R(g, cx + 3 + Math.round(scarfTail * 0.4), shoulderY + 2, 5, 11, PAL.scarfM);
      R(g, cx + 3 + Math.round(scarfTail * 0.4), shoulderY + 2, 2, 9, PAL.scarfL);
    }

    if (suit !== null) { drawSuit(g, cx, shoulderY, hipY, headY, isUp || isUpDiag ? "back" : isDownDiag ? "diag" : "front"); g.restore(); return; }
    if (outfit) drawOutfit(g, cx, shoulderY, hipY, !isUp && !isUpDiag, false, armSwL, armSwR);
    drawHumanHead(g, cx, headY, false, isUp, isDownDiag, isUpDiag, false);
    drawHumanBowlCut(g, cx, headY, false, isUp, isUpDiag, isDownDiag);
    if (outfit) {
      drawMessyHair(g, cx, headY);
      if (outfit === "jose" && !isUp && !isUpDiag) R(g, cx - 2 + (isDownDiag ? 2 : 0), headY + 1, 4, 2, "#e8efe0");
      if (!isUp && !isUpDiag) {
        [[-8, 4], [-5, 1], [-2, 2], [2, 1], [5, 2], [7, 3]].forEach(([x, h]) => R(g, cx + x, headY - 4, 2, h, PAL.hairM));
        const ex = cx + (isDownDiag ? 2 : 0);
        [-5, 2].forEach((x) => { R(g, ex + x, headY - 1, 3, 2, PAL.eye); R(g, ex + x + 1, headY - 1, 1, 1, PAL.eyeGlint); });
      }
    }
  }
  g.restore();
}

// ---- ZOMBIE TRADICIONAL HUMANO 124x124 (BRAZOS EXTENDIDOS + TAMBALEO + MORDIDA!) ----
function drawZombieHuman124(g, dir, phase, mode = "walk") {
  // mode: "walk" | "attack" | "sleep"
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (mirror) { g.translate(124, 0); g.scale(-1, 1); }

  if (mode === "sleep") {
    // Cuerpo humano tendido / dormido en el asfalto
    limb(g, 24, 102, 54, 104, 10, PAL.zJeans);
    limb(g, 52, 96, 82, 98, 12, PAL.zCloth, PAL.zClothH, PAL.zClothD);
    R(g, 58, 92, 9, 6, PAL.zStain);
    limb(g, 76, 98, 100, 104, 7, PAL.zSkinD);
    R(g, 80, 82, 16, 17, PAL.outline);
    R(g, 82, 84, 12, 13, PAL.zSkinM);
    R(g, 86, 89, 4, 4, PAL.zStain);
    g.restore();
    return;
  }

  const isAtk = mode === "attack";
  const isRun = mode === "run";
  const tilt = isAtk
    ? (phase % 2 === 0 ? 0.28 : 0.14)
    : isRun
      ? (isSide ? 0.26 + (phase % 2 === 0 ? 0.04 : -0.02) : (phase % 2 === 0 ? -0.09 : 0.09))
      : (phase === 0 ? -0.07 : (phase === 2 ? 0.08 : 0));
  const bob = isRun ? (phase % 2 === 0 ? -4 : 3) : (phase % 2 === 0 ? -2 : 2);
  const st = isAtk ? 6 : isRun ? [-18, -4, 18, 4][phase % 4] : (phase === 0 ? -10 : (phase === 2 ? 10 : 0));
  const cx = 60, footY = 117, by = bob;
  g.translate(cx, footY); g.rotate(tilt); g.translate(-cx, -footY);

  const hipY = 69 + by;
  const shoulderY = 40 + by + (isRun ? 3 : 0);
  const headY = 23 + by + (isAtk ? 4 : (isRun ? 5 : 0));

  if (isSide) {
    // Piernas largas arrastradas o zancada agresiva si corre
    limb(g, cx - 2, hipY, cx - 4 - st * 0.55, hipY + 23, 9, PAL.zClothD);
    limb(g, cx - 4 - st * 0.55, hipY + 23, cx - 6 - st * 0.9, footY - 6, 8, PAL.zClothD);
    limb(g, cx + 1, hipY, cx + 2 + st * 0.55, hipY + 23, 9, PAL.zJeans, PAL.zClothH, PAL.zClothD);
    limb(g, cx + 2 + st * 0.55, hipY + 23, cx + 3 + st * 0.9, footY - 6, 8, PAL.zJeans);
    R(g, cx - 9 - st * 0.9, footY - 7, 10, 5, PAL.bootD);
    R(g, cx + 1 + st * 0.9, footY - 7, 11, 5, PAL.bootM);

    // Brazo trasero extendido recto / golpeando / braceando
    const reachB = isAtk ? (phase % 2 === 0 ? 36 : 22) : (isRun ? 24 + (phase % 2 === 0 ? 10 : -8) : 28);
    limb(g, cx + 3, shoulderY + 2, cx + reachB, shoulderY + (isAtk ? -2 : (isRun ? (phase % 2 === 0 ? -6 : 12) : 1)), 7, PAL.zClothD);
    R(g, cx + reachB - 2, shoulderY + (isRun ? (phase % 2 === 0 ? -9 : 8) : -3), 7, 6, PAL.zSkinD);

    // Torso encorvado, joroba, ropa hecha jirones y costillas expuestas
    R(g, cx - 10, shoulderY - 3, 19, 34, PAL.outline);
    R(g, cx - 8, shoulderY - 1, 15, 30, PAL.zCloth);
    R(g, cx - 6, shoulderY + 1, 11, 2, PAL.zClothH);
    R(g, cx - 9, shoulderY + 27, 4, 6, PAL.zClothD);
    R(g, cx - 3, shoulderY + 28, 3, 5, PAL.zCloth);
    R(g, cx + 4, shoulderY + 27, 4, 6, PAL.zClothD);
    R(g, cx + 1, shoulderY + 7, 6, 10, PAL.zStain);
    R(g, cx + 2, shoulderY + 8, 4, 1, "#d8d4c8");
    R(g, cx + 2, shoulderY + 11, 4, 1, "#c8c4b8");
    R(g, cx + 2, shoulderY + 14, 3, 1, "#b8b4a8");
    R(g, cx - 6, shoulderY + 18, 6, 8, PAL.zClothD);

    // Cabeza echada hacia adelante con brillo tenue en ojo
    drawHumanHead(g, cx + (isAtk ? 9 : (isRun ? 7 : 4)), headY, true, false, false, false, true);
    R(g, cx + (isAtk ? 11 : (isRun ? 9 : 6)), headY - 2, 2, 2, PAL.zEye);
    if (isAtk || isRun) {
      const mx = cx + (isAtk ? 13 : 11);
      R(g, mx, headY + 2, 6, 6, PAL.outline);
      R(g, mx + 1, headY + 3, 4, 4, PAL.zStain);
      R(g, mx + 3, headY + 3, 2, 1, "#f1f5f9");
    }

    // Brazo delantero LARGO extendido al frente con garras y goteo oscuro
    const reachF = isAtk ? (phase % 2 === 0 ? 40 : 24) : (isRun ? 32 + (phase % 2 === 0 ? -8 : 8) : 31);
    const fyArm = isAtk ? 10 : (isRun ? (phase % 2 === 0 ? 12 : -2) : 5);
    limb(g, cx + 3, shoulderY + 6, cx + reachF, shoulderY + fyArm, 8, PAL.zCloth, PAL.zClothH, PAL.zClothD);
    R(g, cx + reachF - 2, shoulderY + fyArm - 4, 8, 7, PAL.outline);
    R(g, cx + reachF - 1, shoulderY + fyArm - 3, 6, 5, PAL.zSkinM);
    R(g, cx + reachF + 4, shoulderY + fyArm - 2, 3, 2, PAL.zStain);
    R(g, cx + reachF + 5, shoulderY + fyArm + 1, 2, 3, PAL.zSkinD);
  } else {
    if (isUp || isUpDiag) {
      const armLift = isRun ? (phase % 2 === 0 ? -18 : -10) : -16;
      limb(g, cx - 12, shoulderY + 2, cx - 14, shoulderY + armLift, 7, PAL.zCloth, PAL.zClothH, PAL.zClothD);
      limb(g, cx + 12, shoulderY + 2, cx + 15, shoulderY + armLift - 2, 7, PAL.zCloth, PAL.zClothH, PAL.zClothD);
    }
    const lyOff = Math.round(st * (isRun ? 0.55 : 0.3));
    limb(g, cx - 7, hipY, cx - 8 - (isRun ? 2 : 0), footY - 6 + lyOff, 9, PAL.zJeans, PAL.zClothH, PAL.zClothD);
    limb(g, cx + 7, hipY, cx + 8 + (isRun ? 2 : 0), footY - 6 - lyOff, 9, PAL.zJeans, PAL.zClothH, PAL.zClothD);

    R(g, cx - 14, shoulderY - 2, 28, 32, PAL.outline);
    R(g, cx - 12, shoulderY, 24, 28, PAL.zCloth);
    R(g, cx - 12, shoulderY + 26, 5, 5, PAL.zClothD);
    R(g, cx + 5, shoulderY + 26, 6, 6, PAL.zClothD);
    R(g, cx - 6, shoulderY + 8, 12, 9, PAL.zStain);
    R(g, cx - 4, shoulderY + 9, 8, 1, "#d8d4c8");
    R(g, cx - 3, shoulderY + 12, 6, 1, "#c8c4b8");
    R(g, cx - 2, shoulderY + 15, 4, 1, "#b8b4a8");
    R(g, cx + 3, shoulderY + 18, 6, 7, PAL.zClothD);

    drawHumanHead(g, cx, headY, false, isUp, isDownDiag, isUpDiag, true);
    if (!isUp && !isUpDiag) {
      R(g, cx - 5, headY - 2, 2, 2, PAL.zEye);
      R(g, cx + 3, headY - 2, 2, 2, PAL.zEye);
    }
    if ((isAtk || isRun) && !isUp) {
      R(g, cx - 4, headY + 2, 8, 6, PAL.outline);
      R(g, cx - 3, headY + 3, 6, 4, PAL.zStain);
      R(g, cx - 2, headY + 3, 4, 1, "#f1f5f9");
    }

    if (!isUp && !isUpDiag) {
      const reachY = isAtk ? (phase % 2 === 0 ? 28 : 16) : (isRun ? (phase % 2 === 0 ? 24 : 12) : 20);
      limb(g, cx - 14, shoulderY + 3, cx - 12, shoulderY + reachY, 8, PAL.zCloth, PAL.zClothH, PAL.zClothD);
      R(g, cx - 15, shoulderY + reachY - 2, 7, 7, PAL.zSkinM);
      limb(g, cx + 14, shoulderY + 3, cx + 12, shoulderY + (isRun ? 34 - reachY : reachY - 2), 8, PAL.zCloth, PAL.zClothH, PAL.zClothD);
      R(g, cx + 9, shoulderY + (isRun ? 32 - reachY : reachY - 4), 7, 7, PAL.zSkinL);
    }
  }
  g.restore();
}

// ---- ESPECIAL 1: TANK / BRUTO MUSGOSO (INSPIRADO EN REF_7: CABLES/TENDONES + OJOS CARMESÍ!) ----
function drawTank124(g, left, phase, isAtk) {
  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? (phase % 2 === 0 ? 0.16 : -0.1) : (phase === 0 ? -0.06 : (phase === 2 ? 0.06 : 0));
  const bob = phase % 2 === 0 ? 0 : 4;
  const st = phase === 0 ? -7 : (phase === 2 ? 7 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  // Tendones/cables colgando de la espalda masiva (estilo ref_7!)
  g.strokeStyle = "#161d1c"; g.lineWidth = 2;
  const sway = phase % 2 === 0 ? -3 : 3;
  for (let i = 0; i < 5; i++) {
    const sx = 24 + i * 11;
    g.beginPath(); g.moveTo(sx, 22 + bob); g.quadraticCurveTo(sx - 8 + sway, 68 + bob, sx - 12 - i * 2 + sway, 108); g.stroke();
  }

  // Piernas gruesas cortas humanas (centro de gravedad bajo de coloso)
  limb(g, 42, 78 + bob, 36 - st, 112, 16, PAL.zClothD);
  limb(g, 66, 78 + bob, 72 + st, 112, 16, PAL.zJeans, PAL.zClothH, PAL.zClothD);

  // Espalda masiva, joroba ósea y hombros descomunales
  R(g, 16, 18 + bob, 78, 66, PAL.outline);
  R(g, 28, 10 + bob, 56, 20, PAL.outline);
  R(g, 20, 22 + bob, 70, 58, PAL.hulkM);
  R(g, 30, 14 + bob, 52, 22, PAL.hulkL);
  R(g, 20, 48 + bob, 24, 32, PAL.hulkD);
  // Cresta espinal / protuberancias óseas en la joroba
  for (let s = 0; s < 5; s++) {
    R(g, 32 + s * 10, 9 + bob + (s % 2), 5, 5, PAL.flayBoneD);
    R(g, 33 + s * 10, 9 + bob + (s % 2), 3, 2, PAL.flayBone);
  }
  for (let i = 0; i < 28; i++) {
    R(g, 24 + Math.floor(hash(i, 9) * 56), 24 + Math.floor(hash(i, 21) * 44) + bob, 5, 4, i % 3 === 0 ? PAL.hulkMoss : (i % 3 === 1 ? PAL.hulkD : "#262e29"));
  }
  // Costillas oscuras expuestas en el pecho lateral
  for (let r = 0; r < 3; r++) {
    R(g, 58, 48 + r * 6 + bob, 14, 2, PAL.outline);
    R(g, 60, 49 + r * 6 + bob, 10, 1, PAL.flayBoneD);
  }

  // Brazo trasero enorme
  if (isAtk && phase % 2 === 0) {
    limb(g, 34, 38 + bob, 98, 48 + bob, 20, PAL.hulkM, PAL.hulkL, PAL.hulkD);
    R(g, 92, 38 + bob, 20, 20, PAL.hulkBlood);
  } else {
    limb(g, 26, 40 + bob, 20 + st, 98 + bob, 18, PAL.hulkM, PAL.hulkL, PAL.hulkD);
    R(g, 11 + st, 92 + bob, 18, 18, PAL.hulkBlood);
  }

  // Cráneo pálido hundido entre trapecios con cuencas negras y puntos carmesí!
  R(g, 74, 22 + bob, 24, 26, PAL.outline);
  R(g, 77, 25 + bob, 18, 20, "#adb5a8");
  R(g, 78, 25 + bob, 15, 7, "#cbd2c7");
  R(g, 80, 32 + bob, 5, 5, PAL.outline);
  R(g, 88, 32 + bob, 5, 5, PAL.outline);
  R(g, 82, 34 + bob, 2, 2, PAL.hulkEye);
  R(g, 90, 34 + bob, 2, 2, PAL.hulkEye);
  R(g, 80, 40 + bob, 13, 4, PAL.hulkBloodD);
  for (let t = 0; t < 4; t++) R(g, 81 + t * 3, 41 + bob, 2, 2, "#e3dcc8");

  // Brazo delantero gigantesco con zarcillos y puño ensangrentado
  if (isAtk) {
    const ax = phase % 2 === 0 ? 108 : 88;
    const ay = phase % 2 === 0 ? 60 : 28;
    limb(g, 68, 38 + bob, ax, ay + bob, 22, PAL.hulkL, PAL.hulkMoss, PAL.hulkD);
    R(g, ax - 10, ay - 10 + bob, 22, 22, PAL.hulkBlood);
    R(g, ax - 6, ay - 4 + bob, 14, 10, PAL.hulkBloodD);
  } else {
    limb(g, 70, 38 + bob, 78 - st, 98 + bob, 22, PAL.hulkL, PAL.hulkMoss, PAL.hulkD);
    R(g, 66 - st, 90 + bob, 24, 22, PAL.outline);
    R(g, 68 - st, 92 + bob, 20, 18, PAL.hulkBlood);
    R(g, 70 - st, 102 + bob, 16, 8, PAL.hulkBloodD);
  }
  g.restore();
}

// ---- ESPECIAL 2: COLOSO DESOLLADO (ANATOMÍA ÓSEA + FIBRAS MUSCULARES + CRÁNEO) ----
function drawFlayed124(g, left, phase, isAtk) {
  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? 0.14 : (phase === 0 ? -0.05 : (phase === 2 ? 0.05 : 0));
  const bob = phase % 2 === 0 ? 0 : 2;
  const st = phase === 0 ? -6 : (phase === 2 ? 6 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  limb(g, 48, 72 + bob, 44 - st, 112, 13, PAL.flayD, PAL.flayBoneD);
  limb(g, 72, 72 + bob, 78 + st, 112, 13, PAL.flayM, PAL.flayBone);

  // Torso anatómico muscular con estrías y costillas detalladas
  R(g, 34, 28 + bob, 54, 46, PAL.outline);
  R(g, 37, 31 + bob, 48, 40, PAL.flayM);
  R(g, 39, 31 + bob, 22, 18, PAL.flayL);
  R(g, 46, 41 + bob, 30, 22, PAL.flayInner);
  for (let m = 0; m < 6; m++) R(g, 38 + m * 8, 32 + bob, 2, 10, PAL.flayD);
  for (let r = 0; r < 5; r++) {
    R(g, 43, 41 + r * 5 + bob, 14, 2, PAL.flayBone);
    R(g, 65, 41 + r * 5 + bob, 14, 2, PAL.flayBone);
  }
  // Columna central + taparrabos rasgado
  R(g, 59, 40 + bob, 4, 25, PAL.flayBoneD);
  R(g, 38, 66 + bob, 46, 10, "#2f2c30");
  R(g, 42, 74 + bob, 10, 6, "#1f1c21");
  R(g, 62, 74 + bob, 12, 7, "#242126");
  // Clavículas y cráneo humano con puntos rojos profundos
  R(g, 38, 30 + bob, 16, 4, PAL.flayBone);
  R(g, 68, 30 + bob, 16, 4, PAL.flayBone);
  R(g, 52, 9 + bob, 19, 20, PAL.outline);
  R(g, 54, 11 + bob, 15, 16, PAL.flayBone);
  R(g, 56, 17 + bob, 4, 4, PAL.outline);
  R(g, 63, 17 + bob, 4, 4, PAL.outline);
  R(g, 58, 18 + bob, 1, 1, "#ff4d4d");
  R(g, 65, 18 + bob, 1, 1, "#ff4d4d");
  R(g, 57, 23 + bob, 9, 2, PAL.outline);

  if (isAtk) {
    limb(g, 40, 34 + bob, 98, 46 + bob, 13, PAL.flayL, PAL.flayBone, PAL.flayD);
    R(g, 92, 40 + bob, 15, 11, PAL.flayBone);
    limb(g, 82, 34 + bob, 106, 62 + bob, 12, PAL.flayD, PAL.flayBoneD);
  } else {
    limb(g, 35, 34 + bob, 28 + st, 82 + bob, 12, PAL.flayL, PAL.flayBone, PAL.flayD);
    R(g, 22 + st, 78 + bob, 13, 12, PAL.flayBone);
    limb(g, 87, 34 + bob, 94 - st, 82 + bob, 12, PAL.flayD, PAL.flayBoneD);
    R(g, 88 - st, 78 + bob, 13, 12, PAL.flayBoneD);
  }
  g.restore();
}

// ---- ESPECIAL 3: ACECHADOR CARMESÍ (CUADRÚPEDO ÁGIL + ESPINA DORSAL + MANDÍBULA) ----
function drawCrawler124(g, left, phase, isAtk) {
  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const leap = isAtk ? -14 : (phase % 2 === 0 ? 0 : -5);
  const s = phase % 2 === 0 ? 9 : -9;

  limb(g, 30, 62 + leap, 22 - s, 104 + leap, 9, PAL.crawlD);
  limb(g, 40, 56 + leap, 68, 52 + leap, 22, PAL.crawlM, PAL.crawlL, PAL.crawlD);
  // Espina dorsal ósea afilada
  for (let i = 0; i < 6; i++) {
    R(g, 34 + i * 6, 40 + leap - (i % 2), 4, 8, PAL.flayBoneD);
    R(g, 35 + i * 6, 39 + leap - (i % 2), 2, 4, PAL.flayBone);
  }

  // Cabeza y mandíbula de mordida con ojos pálidos
  R(g, 68, 44 + leap, 30, 26, PAL.outline);
  R(g, 71, 47 + leap, 24, 20, PAL.crawlL);
  R(g, 73, 47 + leap, 14, 5, "#d8a8a8");
  R(g, 80, 52 + leap, 6, 5, PAL.outline);
  R(g, 82, 54 + leap, 2, 2, "#fef08a");
  R(g, 78, 59 + leap, 19, isAtk ? 13 : 8, "#1e0712");
  for (let t = 0; t < 5; t++) R(g, 79 + t * 3.5, 59 + leap, 2, 4, PAL.crawlTeeth);

  limb(g, 62, 62 + leap, isAtk ? 104 : 74 + s, isAtk ? 76 + leap : 106 + leap, 8, PAL.crawlL, PAL.crawlTeeth, PAL.crawlD);
  limb(g, 74, 62 + leap, isAtk ? 108 : 88 - s, isAtk ? 86 + leap : 106 + leap, 7, PAL.crawlM);
  // Saliva/sangre goteando
  R(g, 86, 68 + leap, 2, 6, "rgba(227,220,200,0.75)");
  R(g, 92, 70 + leap, 2, 5, PAL.crawlL);
  g.restore();
}

// ---- ESPECIAL 4: INFECTADO ASTADO (RAMAS, CLAVOS OXIDADOS Y OJOS CIAN) ----
function drawHorned124(g, left, phase, isAtk) {
  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? 0.14 : (phase === 0 ? -0.06 : (phase === 2 ? 0.06 : 0));
  const bob = phase % 2 === 0 ? 0 : 2;
  const st = phase === 0 ? -6 : (phase === 2 ? 6 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  // Cuernos largos ramificados oscuros
  limb(g, 56, 22 + bob, 40, 4 + bob, 5, PAL.hornD, PAL.hornBlood);
  limb(g, 48, 12 + bob, 36, 10 + bob, 3, PAL.hornD);
  limb(g, 64, 22 + bob, 78, 4 + bob, 5, PAL.hornBlood, PAL.hornD);
  limb(g, 72, 13 + bob, 85, 11 + bob, 3, PAL.hornBlood);

  // Piernas largas enraizadas
  limb(g, 52, 68 + bob, 46 - st, 112, 9, PAL.hornD, PAL.hornM);
  R(g, 34 - st, 110 + bob, 26, 6, PAL.hornBlood);
  limb(g, 68, 68 + bob, 74 + st, 112, 9, PAL.hornM, PAL.hornL, PAL.hornD);
  R(g, 62 + st, 110 + bob, 26, 6, PAL.hornD);

  // Torso enjuto con harapos grises colgantes
  R(g, 46, 38 + bob, 28, 34, PAL.outline);
  R(g, 48, 40 + bob, 24, 28, PAL.hornM);
  R(g, 50, 40 + bob, 10, 24, PAL.hornL);
  R(g, 46, 60 + bob, 28, 15, PAL.hornCloth);
  R(g, 48, 72 + bob, 5, 9, "#3a403c");
  R(g, 63, 72 + bob, 6, 8, "#3a403c");

  // Cabeza con ojos cian y clavos de hierro oxidados
  R(g, 52, 20 + bob, 20, 21, PAL.outline);
  R(g, 54, 22 + bob, 16, 17, PAL.hornL);
  R(g, 58, 28 + bob, 3, 3, PAL.outline);
  R(g, 64, 28 + bob, 3, 3, PAL.outline);
  R(g, 59, 29 + bob, 1, 1, "#7dd3fc");
  R(g, 65, 29 + bob, 1, 1, "#7dd3fc");
  R(g, 60, 34 + bob, 8, 5, PAL.hornBlood);
  R(g, 68, 23 + bob, 16, 2, PAL.hornNail);
  R(g, 41, 25 + bob, 14, 2, PAL.hornNail);
  R(g, 68, 30 + bob, 13, 2, PAL.hornNail);
  R(g, 46, 36 + bob, 10, 2, PAL.hornNail);

  // Brazos largos tipo rama/garra
  if (isAtk) {
    limb(g, 64, 42 + bob, 106, 56 + bob, 8, PAL.hornL, PAL.hornBlood);
    limb(g, 54, 42 + bob, 98, 68 + bob, 8, PAL.hornBlood);
  } else {
    limb(g, 44, 42 + bob, 32 + st, 92 + bob, 8, PAL.hornBlood);
    limb(g, 74, 42 + bob, 86 - st, 94 + bob, 8, PAL.hornL, PAL.hornM, PAL.hornD);
  }
  g.restore();
}

// ---- ESPECIAL 5: DEMONIO ERRÁTICO (INSPIRADO EN REF_8: ESPECTRO PÁLIDO + ZARCILOS) ----
function drawDemon124(g, left, phase, isAtk) {
  g.save();
  g.scale(BASE_SCALE, BASE_SCALE);
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const bob = phase % 2 === 0 ? 0 : -3;
  const st = phase === 0 ? -9 : (phase === 2 ? 9 : 0);
  const lunge = isAtk ? 8 : 0;

  // Zarcillos finos y brumosos brotando de los hombros (estilo ref_8!)
  g.strokeStyle = "rgba(70, 86, 102, 0.72)"; g.lineWidth = 1.6;
  const ws = phase % 2 === 0 ? -4 : 4;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(52 + i * 5 + lunge * 0.4, 28 + bob);
    g.quadraticCurveTo(28 + i * 6, 10 + bob + ws, 8 + i * 8, 20 + i * 6 + bob - ws);
    g.stroke();
  }

  // Piernas traseras largas, finas y digitígradas
  limb(g, 32 + lunge * 0.2, 46 + bob, 20 - st * 0.6, 68 + bob, 8, PAL.demonDeep, null, PAL.demonD);
  limb(g, 20 - st * 0.6, 68 + bob, 36 - st * 0.8, 78 + bob, 7, PAL.demonDeep, null, PAL.demonD);
  limb(g, 36 - st * 0.8, 78 + bob, 14 - st, 108, 4, PAL.demonD);
  R(g, 11 - st, 106, 6, 4, PAL.demonDeep);

  limb(g, 38 + lunge * 0.2, 48 + bob, 28 + st * 0.6, 70 + bob, 9, PAL.demonM, PAL.demonL, PAL.demonD);
  limb(g, 28 + st * 0.6, 70 + bob, 46 + st * 0.7, 79 + bob, 8, PAL.demonM, PAL.demonL, PAL.demonD);
  limb(g, 46 + st * 0.7, 79 + bob, 22 + st, 110, 5, PAL.demonL, PAL.demonBone, PAL.demonD);
  R(g, 19 + st, 108, 7, 4, PAL.demonD);

  // Espalda arqueada con costillar pálido prominente
  limb(g, 32 + lunge * 0.2, 42 + bob, 50 + lunge * 0.4, 24 + bob, 18, PAL.demonD, PAL.demonM, PAL.demonDeep);
  limb(g, 50 + lunge * 0.4, 24 + bob, 76 + lunge * 0.6, 32 + bob, 20, PAL.demonM, PAL.demonL, PAL.demonD);
  for (let r = 0; r < 5; r++) {
    const rx = 46 + r * 6 + lunge * 0.4;
    const ry = 24 + (r === 2 ? -2 : Math.abs(r - 2)) + bob;
    R(g, rx, ry - 4, 4, 3, PAL.demonBone);
    R(g, rx - 1, ry + 4, 2, 10, PAL.demonDeep);
    R(g, rx + 1, ry + 4, 2, 9, PAL.demonL);
  }
  limb(g, 72 + lunge * 0.6, 31 + bob, 86 + lunge * 0.8, 28 + bob, 9, PAL.demonM, PAL.demonL, PAL.demonD);

  if (isAtk) {
    limb(g, 68 + lunge * 0.6, 36 + bob, 88 + lunge, 48 + bob, 7, PAL.demonD, null, PAL.demonDeep);
    limb(g, 88 + lunge, 48 + bob, 112 + lunge, 58 + bob, 5, PAL.demonM, PAL.demonL);
    R(g, 110 + lunge, 56 + bob, 6, 3, PAL.demonBone);
    R(g, 112 + lunge, 60 + bob, 6, 2, PAL.demonDeep);
  } else {
    limb(g, 74 + lunge * 0.4, 36 + bob, 66 - st * 0.6, 62 + bob, 7, PAL.demonD, null, PAL.demonDeep);
    limb(g, 66 - st * 0.6, 62 + bob, 90 - st * 0.8, 102, 4, PAL.demonM, null, PAL.demonDeep);
    R(g, 88 - st * 0.8, 100, 4, 10, PAL.demonD);
    R(g, 90 - st * 0.8, 106, 3, 6, PAL.demonDeep);
  }

  // Cabeza pálida espectral con ojos lechosos hundidos
  const hx = 82 + lunge;
  const hy = 12 + bob;
  R(g, hx, hy, 22, 22, PAL.outline);
  R(g, hx + 2, hy + 2, 18, 18, PAL.demonM);
  R(g, hx + 4, hy + 2, 15, 11, PAL.demonL);
  R(g, hx + 7, hy + 3, 10, 5, PAL.demonBone);
  R(g, hx + 11, hy + 10, 9, 5, PAL.demonDeep);
  R(g, hx + 13, hy + 11, 5, 3, PAL.demonEye);
  R(g, hx + 16, hy + 15, 4, 2, PAL.demonD);
  R(g, hx + 11, hy + 18, 9, isAtk ? 5 : 3, PAL.demonMouth);
  R(g, hx + 12, hy + 18, 2, 1, PAL.demonBone);
  R(g, hx + 16, hy + 18, 2, 1, PAL.demonBone);

  if (isAtk) {
    const reach = phase % 2 === 0 ? 114 : 104;
    limb(g, 56 + lunge * 0.4, 34 + bob, 78 + lunge, 42 + bob, 8, PAL.demonM, PAL.demonL, PAL.demonD);
    limb(g, 78 + lunge, 42 + bob, reach, 64 + bob, 5, PAL.demonL, PAL.demonBone, PAL.demonD);
    R(g, reach - 2, 60 + bob, 7, 4, PAL.demonBone);
    R(g, reach + 1, 65 + bob, 7, 2, PAL.demonD);
  } else {
    const elbowX = 48 + st * 0.5;
    const handX = 76 + st * 0.9;
    limb(g, 58 + lunge * 0.4, 35 + bob, elbowX, 62 + bob, 9, PAL.demonM, PAL.demonL, PAL.demonD);
    R(g, elbowX - 4, 60 + bob, 5, 5, PAL.demonBone);
    limb(g, elbowX, 62 + bob, handX, 102, 5, PAL.demonL, PAL.demonBone, PAL.demonD);
    R(g, handX - 2, 99, 5, 11, PAL.demonM);
    R(g, handX - 1, 107, 3, 6, PAL.demonBone);
    R(g, handX + 2, 104, 2, 6, PAL.demonD);
  }
  g.restore();
}

// Ropa y pelo de cada personaje jugable (lo que no se indica usa la paleta base)
export const CHARACTER_PAL = {
  // Chaqueta y pantalón de camuflaje, cadena al cuello
  gabo: {
    jacketH: "#5d6b4c", jacketM: "#3b4632", jacketD: "#1f271b", jacketRim: "#93a47c",
    scarfL: "#3b4632", scarfM: "#2b3425", scarfD: "#1f271b", shirt: "#14171a",
    pantsH: "#6a6a52", pantsM: "#45463a", pantsD: "#262820",
    hairD: "#0b0c0f", hairM: "#181a20", hairH: "#333843", hairRim: "#6d7787",
    bootD: "#6e6e66", bootM: "#b9b9ae", bootH: "#e2e2d8"
  },
  // Polo negro estampado, mangas a rayas
  jose: {
    jacketH: "#41414d", jacketM: "#26262e", jacketD: "#131318", jacketRim: "#7c7c8e",
    scarfL: "#26262e", scarfM: "#1c1c22", scarfD: "#131318", shirt: "#26262e",
    pantsH: "#57534d", pantsM: "#36332f", pantsD: "#1d1b19",
    hairD: "#120d0a", hairM: "#251b15", hairH: "#4a372a", hairRim: "#86705c",
    bootD: "#6e6e66", bootM: "#b9b9ae", bootH: "#e2e2d8"
  }
};
// Trajes de las rondas (mismo orden que en az_lab.js): químico, buzo, astronauta y minero.
// La "piel" del cuerpo es el guante; la cara se dibuja dentro del casco.
const SUIT_PAL = [
  { h: "#ecdc55", m: "#c6a52b", d: "#7a6118", glove: "#2b3a30", gloveD: "#141d18", boot: "#3d5044", bootM: "#25332b", belt: "#1d2822", band: "#dff3c8" },
  { h: "#7fa763", m: "#4d7040", d: "#293f25", glove: "#4a4426", gloveD: "#262312", boot: "#6b6236", bootM: "#3d371d", belt: "#38331c", band: "#7f9a80" },
  { h: "#f4f9ee", m: "#c3d0c2", d: "#7f9087", glove: "#2f8270", gloveD: "#1b4d43", boot: "#64c3a8", bootM: "#2f8270", belt: "#2f8270", band: "#a5512a" },
  { h: "#e0a445", m: "#ab6c22", d: "#623c12", glove: "#2b3a30", gloveD: "#141d18", boot: "#3d5044", bootM: "#25332b", belt: "#1d2822", band: "#dff3c8" }
];
const suitColors = (s) => ({
  jacketH: s.h, jacketM: s.m, jacketD: s.d, jacketRim: s.h, scarfL: s.h, scarfM: s.m, scarfD: s.d, shirt: s.d,
  pantsH: s.h, pantsM: s.m, pantsD: s.d, bootD: s.gloveD, bootM: s.bootM, bootH: s.boot,
  skinL: s.glove, skinM: s.glove, skinD: s.gloveD, packD: "#1a231e", packM: "#35463b", packH: "#62796a"
});
let suit = null; // Índice del traje que se está dibujando
function disc(g, cx, cy, rx, ry, c) {
  for (let y = -Math.floor(ry); y <= ry; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))));
    if (w > 0) R(g, cx - w, cy + y, w * 2, 1, c);
  }
}
function drawSuit(g, cx, shoulderY, hipY, headY, view) {
  const s = SUIT_PAL[suit], O = PAL.outline, face = "#c98f5f", faceD = "#8d5b38";
  const front = view === "front" || view === "diag", f = view === "diag" ? 3 : view === "side" ? 6 : 0;
  // Cinturón y franjas
  if (view === "side") R(g, cx - 7, hipY - 4, 14, 4, s.belt);
  else {
    R(g, cx - 10, hipY - 4, 20, 4, s.belt);
    [-14, 3].forEach((x) => R(g, cx + x + 1, hipY + 21, 9, 2, s.band));
    [-22, 15].forEach((x) => R(g, cx + x, shoulderY + 9, 7, 2, s.band));
  }
  if (front) {
    R(g, cx - 2, hipY - 4, 4, 4, "#a9c49a");
    const px = cx + f * 0.6 + (suit === 1 || suit === 3 ? -4 : 1), py = shoulderY + 6;
    if (suit === 1) { R(g, cx - 8, shoulderY + 3, 17, 19, s.d); R(g, cx - 7, shoulderY + 4, 15, 17, "#6c8a70"); }
    if (suit === 3) { R(g, cx - 9, shoulderY, 3, 27, s.belt); R(g, cx + 6, shoulderY, 3, 27, s.belt); R(g, cx - 9, shoulderY + 19, 18, 2, s.belt); }
    if (suit === 2) { R(g, cx - 10, shoulderY + 18, 20, 2, s.band); R(g, cx - 1, shoulderY + 2, 2, 26, s.h); }
    if (suit === 0) { R(g, cx - 10, shoulderY + 7, 6, 7, s.belt); R(g, cx - 9, shoulderY + 8, 4, 3, "#7df05a"); }
    // Símbolo de radiación
    R(g, px, py, 9, 9, O); R(g, px + 1, py + 1, 7, 7, "#e6d437");
    R(g, px + 2, py + 2, 2, 2, O); R(g, px + 5, py + 2, 2, 2, O); R(g, px + 4, py + 4, 1, 1, O); R(g, px + 3, py + 6, 3, 1, O);
  } else if (view === "back") { // Tanques de aire
    [-7, 1].forEach((x) => { R(g, cx + x, shoulderY + 1, 7, 25, O); R(g, cx + x + 1, shoulderY + 2, 5, 23, "#4f6a58"); R(g, cx + x + 1, shoulderY + 2, 2, 23, "#8aa68f"); });
  }
  // Casco o capucha
  const cy = headY - 1, round = suit === 1, rx = round ? 14 : 12, ry = round ? 14 : 14;
  disc(g, cx, cy, rx + 1, ry + 1, O);
  R(g, cx - 9, cy + 8, 18, 9, O);
  disc(g, cx, cy, rx, ry, s.d); R(g, cx - 8, cy + 9, 16, 7, s.d);
  disc(g, cx - 2, cy - 1, rx - 2, ry - 1, s.m); R(g, cx - 8, cy + 9, 11, 6, s.m);
  disc(g, cx - 5, cy - 6, 4, 5, s.h);
  if (view === "back") {
    R(g, cx - 1, cy - 13, 2, 26, s.d);
    return;
  }
  g.save();
  g.beginPath(); g.rect(cx - 16, cy - 18, 16 + (view === "side" ? 15 : 17), 44); g.clip();
  const x = cx + f;
  const eyes = (y) => { R(g, x - 4, y, 3, 2, O); R(g, x + 2, y, 3, 2, O); R(g, x - 3, y, 1, 1, PAL.eyeGlint); R(g, x + 3, y, 1, 1, PAL.eyeGlint); };
  const filter = (a, b) => { disc(g, a, b, 4, 4, O); disc(g, a, b, 3, 3, "#3b4b40"); R(g, a - 1, b - 1, 2, 2, "#8aa68f"); };
  if (suit === 0) {
    R(g, x - 9, cy - 8, 18, 15, O); R(g, x - 8, cy - 7, 16, 13, "#33443a"); R(g, x - 7, cy - 6, 14, 11, "#244a42");
    R(g, x - 5, cy - 6, 11, 10, face); R(g, x + 3, cy - 4, 3, 8, faceD); R(g, x - 5, cy - 6, 11, 3, "#3d2a1a"); eyes(cy - 1);
    R(g, x - 7, cy - 6, 2, 4, "#bfe9cf");
    R(g, x - 4, cy + 3, 8, 8, O); R(g, x - 3, cy + 4, 6, 6, "#4a5f50"); R(g, x - 3, cy + 6, 6, 1, "#8aa68f"); R(g, x - 3, cy + 8, 6, 1, "#8aa68f");
    filter(x - 6, cy + 8); filter(x + 6, cy + 8);
  } else if (suit === 1) {
    disc(g, x, cy, 11, 11, O); disc(g, x, cy, 10, 10, "#a8934a"); disc(g, x, cy, 8, 8, O); disc(g, x, cy, 7, 7, "#2c5a4b");
    R(g, x - 5, cy - 3, 10, 7, face); R(g, x + 2, cy - 3, 3, 7, faceD); R(g, x - 4, cy - 6, 8, 3, "#3d2a1a"); eyes(cy - 1); R(g, x - 2, cy + 3, 4, 1, faceD);
    R(g, x - 6, cy - 5, 2, 4, "#bfe9cf");
  } else if (suit === 2) {
    disc(g, x - f * 0.4, cy, 10, 12, O); disc(g, x - f * 0.4, cy, 9, 11, "#3f8270");
    R(g, x - 5, cy - 5, 10, 11, face); R(g, x + 2, cy - 4, 3, 10, faceD); R(g, x - 5, cy - 7, 10, 3, "#22302a"); eyes(cy - 1); R(g, x - 2, cy + 4, 4, 1, "#70402a");
    R(g, x - 7, cy - 6, 2, 5, "#d5f5e2"); R(g, cx - 8, cy + 13, 16, 2, s.band);
  } else {
    disc(g, x, cy + 1, 10, 11, O); disc(g, x, cy + 1, 9, 10, "#26332b");
    [-5, 4].forEach((a) => { disc(g, x + a, cy - 3, 4, 4, O); disc(g, x + a, cy - 3, 3, 3, "#58c77c"); R(g, x + a - 2, cy - 5, 2, 2, "#d5f5e2"); });
    R(g, x - 4, cy + 3, 7, 9, O); R(g, x - 3, cy + 4, 5, 7, "#7f9a80"); R(g, x - 3, cy + 6, 5, 1, "#3b4b40"); R(g, x - 3, cy + 8, 5, 1, "#3b4b40");
    filter(x - 7, cy + 7); filter(x + 6, cy + 7);
  }
  g.restore();
}

let outfit = null; // Personaje que se está dibujando: agrega sus detalles propios
// Mechones despeinados sobre el corte base
function drawMessyHair(g, cx, cy) {
  // Copa redondeada con puntas irregulares: [x, alto de la punta]
  const tips = [[-11, -6], [-9, -10], [-7, -12], [-5, -11], [-3, -14], [-1, -13], [1, -15], [3, -12], [5, -13], [7, -10], [9, -8]];
  tips.forEach(([x, top]) => R(g, cx + x - 1, cy + top - 1, 4, -top - 3, PAL.outline));
  tips.forEach(([x, top], i) => {
    R(g, cx + x, cy + top, 2, -top - 4, i % 3 === 1 ? PAL.hairH : PAL.hairM);
    R(g, cx + x, cy + top, 1, 1, PAL.hairRim);
  });
  R(g, cx - 9, cy - 6, 18, 2, PAL.hairD);
}
function drawOutfit(g, cx, shoulderY, hipY, front, side, swL, swR) {
  if (outfit === "gabo") {
    const patch = PAL.jacketD, light = PAL.jacketRim;
    (side ? [[-5, 6, 4], [1, 14, 5], [-3, 21, 4]] : [[-12, 5, 5], [7, 8, 5], [-9, 17, 5], [4, 21, 5]]).forEach(([x, y, w], i) => R(g, cx + x, shoulderY + y, w, 3, i % 2 ? light : patch));
    if (front) { // Cadena con dije
      [[-4, 2], [-3, 5], [-2, 8], [3, 2], [2, 5], [1, 8]].forEach(([x, y]) => R(g, cx + x, shoulderY + y, 1, 2, "#d5dbe0"));
      R(g, cx - 1, shoulderY + 10, 2, 4, "#f1f4f6");
    }
  } else if (outfit === "jose") {
    const band = "#c9c9c2";
    if (side) [22, 26, 30].forEach((y) => R(g, cx + 4 + swL * (0.5 + y / 90), shoulderY + y - 2, 6, 1.5, band));
    else [13, 18, 23].forEach((y) => { R(g, cx - 21, shoulderY + y + Math.round(swL * 0.4), 7, 2, band); R(g, cx + 14, shoulderY + y + Math.round(swR * 0.4), 7, 2, band); });
    if (front) { // Estampado del polo (trazos abstractos)
      R(g, cx - 7, shoulderY + 7, 2, 5, band); R(g, cx - 4, shoulderY + 9, 2, 3, band); R(g, cx - 1, shoulderY + 7, 2, 9, band);
      R(g, cx + 2, shoulderY + 9, 2, 3, band); R(g, cx + 5, shoulderY + 7, 2, 5, band); R(g, cx - 6, shoulderY + 10, 12, 1, band);
    }
  }
  if (front) { // Cinturón con hebilla y, en Jose, la bandita de la nariz
    R(g, cx - 10, hipY - 4, 20, 4, "#1c2620"); R(g, cx - 2, hipY - 4, 4, 4, "#a9c49a");
  }
  if (front) { R(g, cx + 5, hipY + 1, 1, 5, "#aab3ba"); R(g, cx + 6, hipY + 6, 4, 1, "#aab3ba"); } // Cadena del pantalón
}
function buildPlayerSet(colors = {}, who = null, dirs = DIRS_8, suitIdx = null) {
  outfit = who;
  suit = suitIdx;
  const base = { ...PAL };
  Object.assign(PAL, colors);
  const player = {};
  for (const dir of dirs) {
    player[dir] = { idle: [], walk: [], run: [], tired: [] };
    for (let p = 0; p < 2; p++) {
      const [ci, gi] = makeCanvas(); drawPlayerHuman124(gi, dir, "idle", p); player[dir].idle.push(applySpriteAtmosphere(ci, [160, 206, 232], 0.45, 7));
      const [ct, gt] = makeCanvas(); drawPlayerHuman124(gt, dir, "tired", p); player[dir].tired.push(applySpriteAtmosphere(ct, [160, 206, 232], 0.45, 7));
    }
    for (let p = 0; p < 4; p++) {
      const [cw, gw] = makeCanvas(); drawPlayerHuman124(gw, dir, "walk", p); player[dir].walk.push(applySpriteAtmosphere(cw, [160, 206, 232], 0.45, 7));
      const [cr, gr] = makeCanvas(); drawPlayerHuman124(gr, dir, "run", p); player[dir].run.push(applySpriteAtmosphere(cr, [160, 206, 232], 0.45, 7));
    }
  }
  Object.assign(PAL, base);
  outfit = null;
  suit = null;
  return player;
}

function buildClassic() {
  const classic = {};
  const [cs, gs] = makeCanvas(); drawZombieHuman124(gs, "right", 0, "sleep"); classic.sleep = applySpriteAtmosphere(cs, [130, 168, 178], 0.42, 14);
  for (const dir of DIRS_8) {
    classic[dir] = { walk: [], run: [], attack: [] };
    for (let p = 0; p < 4; p++) {
      const [cw, gw] = makeCanvas(); drawZombieHuman124(gw, dir, p, "walk"); classic[dir].walk.push(applySpriteAtmosphere(cw, [130, 168, 178], 0.44, 13));
      const [cr, gr] = makeCanvas(); drawZombieHuman124(gr, dir, p, "run"); classic[dir].run.push(applySpriteAtmosphere(cr, [130, 168, 178], 0.46, 13));
      const [ca, ga] = makeCanvas(); drawZombieHuman124(ga, dir, p, "attack"); classic[dir].attack.push(applySpriteAtmosphere(ca, [156, 178, 184], 0.50, 14));
    }
  }
  return classic;
}
function buildSpec(fn, rimRGB, grime) {
  const b = { left: { walk: [], attack: [] }, right: { walk: [], attack: [] } };
  for (let p = 0; p < 4; p++) {
    const [clw, glw] = makeCanvas(); fn(glw, true, p, false); b.left.walk.push(applySpriteAtmosphere(clw, rimRGB, 0.48, grime));
    const [crw, grw] = makeCanvas(); fn(grw, false, p, false); b.right.walk.push(applySpriteAtmosphere(crw, rimRGB, 0.48, grime));
    const [cla, gla] = makeCanvas(); fn(gla, true, p, true); b.left.attack.push(applySpriteAtmosphere(cla, rimRGB, 0.54, grime));
    const [cra, gra] = makeCanvas(); fn(gra, false, p, true); b.right.attack.push(applySpriteAtmosphere(cra, rimRGB, 0.54, grime));
  }
  return b;
}

// Cada grupo de cuadros se dibuja la primera vez que se usa. `warmUp` los va
// preparando de a uno mientras el jugador está en el menú.
export function buildAllSprites() {
  const suits = [], jobs = [];
  const lazy = (obj, key, build) => {
    let made = null;
    const get = () => made || (made = build());
    Object.defineProperty(obj, key, { get, enumerable: true });
    jobs.push(get);
  };
  const players = {};
  const set = {
    // Traje de cada jugador en las rondas: se dibuja la primera vez que se usa
    suit(i) {
      const k = SUIT_PAL[i] ? i : 0;
      return suits[k] || (suits[k] = buildPlayerSet(suitColors(SUIT_PAL[k]), null, DIRS_8, k));
    },
    players,
    warmUp() {
      const next = () => {
        const job = jobs.shift();
        if (!job) return;
        job();
        setTimeout(next, 120);
      };
      setTimeout(next, 700);
    }
  };
  lazy(players, "gabo", () => buildPlayerSet(CHARACTER_PAL.gabo, "gabo"));
  lazy(players, "jose", () => buildPlayerSet(CHARACTER_PAL.jose, "jose"));
  lazy(set, "classic", buildClassic);
  // Policía del Parque Kennedy
  lazy(set, "cop", () => buildPlayerSet({ ...CHARACTER_PAL.jose, jacketH: "#4a78b0", jacketM: "#274f80", jacketD: "#152d4a", jacketRim: "#8db4e0", scarfL: "#1c3350", scarfM: "#152840", scarfD: "#0f1d30", shirt: "#274f80", pantsH: "#33405a", pantsM: "#1e283c", pantsD: "#121a28" }, "cop", ["down"]));
  lazy(set, "hulk", () => buildSpec(drawTank124, [154, 186, 174], 15));
  lazy(set, "flayed", () => buildSpec(drawFlayed124, [202, 164, 158], 13));
  lazy(set, "crawler", () => buildSpec(drawCrawler124, [212, 148, 162], 12));
  lazy(set, "horned", () => buildSpec(drawHorned124, [156, 198, 214], 15));
  lazy(set, "demon", () => buildSpec(drawDemon124, [210, 232, 246], 9));
  return set;
}
