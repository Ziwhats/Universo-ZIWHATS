// A-Z · Sprites pixel-art de 124x124 con PROPORCIONES HUMANAS REALISTAS (cabeza ~1:5.6 del cuerpo)
// Sombreado pixel-art complejo con luz de contorno fría, articulaciones de codos/rodillas y pliegues de ropa.
// Jugador (corte honguito natural, 8 direcciones, idle/walk/run/tired)
// Zombies tradicionales (8 direcciones, brazos extendidos, tambaleo, dormidos + animación de mordida/golpe)
// 4 Zombies especiales anatómicos (Bruto/Tank con golpe que lanza lejos, Desollado, Astado, Acechador) + ataque

export const SPRITE_SIZE = 124;
export const DIRS_8 = [
  "right", "down_right", "down", "down_left",
  "left", "up_left", "up", "up_right"
];

export const PAL = {
  outline: "#090b16",
  void: "#0c0e1d",
  // Paleta Miraflores frío/índigo/teal + ámbar/coral
  roadDeep: "#13162a",
  roadBase: "#1c2438",
  roadTile: "#25334a",
  roadSpeck: "#2f4159",
  roadCrack: "#0d0f1d",
  lane: "#51808a",
  laneFade: "#33525c",
  crosswalk: "#4f7e87",
  medianGreen: "#234744",
  medianHi: "#35665d",
  stoneDark: "#1f3a45",
  stoneMid: "#2c5461",
  stoneHi: "#40717c",
  stoneSeam: "#121b28",
  pizzaBrickA: "#452834",
  pizzaBrickB: "#36202b",
  pizzaBrickHi: "#613946",
  curbTop: "#5c8f99",
  curbFace: "#1b2938",
  grassDark: "#183333",
  grassMid: "#244a46",
  grassHi: "#33665c",
  grassTip: "#468070",
  // Interiores
  floorTileA: "#2a3347",
  floorTileB: "#21293a",
  floorWoodA: "#3d2c29",
  floorWoodB: "#2f2221",
  floorChurch: "#342d42",
  floorPizzaA: "#3e2b2e",
  floorPizzaB: "#2d1f22",
  // Edificios
  roofDeep: "#111222",
  roofMid: "#1c1f34",
  roofEdge: "#39616f",
  wallDeep: "#16162a",
  wallMid: "#242642",
  wallAlt: "#2d2342",
  wallHi: "#43707d",
  wallCoral: "#7a3b4c",
  churchStone: "#3a3f54",
  churchHi: "#616c85",
  churchGold: "#e0aa52",
  shutterDark: "#141526",
  shutterMid: "#252945",
  shutterHi: "#3c4766",
  winFrame: "#0d0e1c",
  winGlass: "#1e3a4a",
  winWarm: "#e07b42",
  winWarmHi: "#ffd166",
  puddleDark: "#1a3142",
  puddleMid: "#2d596d",
  puddleHi: "#72b6c2",
  lampDark: "#101222",
  lampMid: "#282b47",
  lampWarm: "#ff9e42",
  lampCore: "#fff2bd",
  // Jugador (proporción humana, piel trigueña cálida, corte honguito natural)
  skinL: "#dba777",
  skinM: "#b87e4e",
  skinD: "#7f4f2b",
  hairD: "#131521",
  hairM: "#23283d",
  hairH: "#3d4a6b",
  hairRim: "#5c7496",
  jacketH: "#5f9eb2",
  jacketM: "#346275",
  jacketD: "#1d3a49",
  jacketRim: "#85c7d4",
  scarfL: "#a7cfd8",
  scarfM: "#588292",
  scarfD: "#2c4552",
  shirt: "#dde8ee",
  pantsH: "#42536e",
  pantsM: "#273047",
  pantsD: "#161c2e",
  bootD: "#0e121e",
  bootM: "#21293f",
  bootH: "#4c6180",
  packD: "#161d2e",
  packM: "#2d3f57",
  packH: "#4f6f8f",
  gunD: "#0e1320",
  gunM: "#36455c",
  gunH: "#a6bdd1",
  eye: "#0d111c",
  eyeGlint: "#e0f7ff",
  // Zombie tradicional
  zSkinL: "#98b093",
  zSkinM: "#6b826d",
  zSkinD: "#425444",
  zClothH: "#434c6b",
  zCloth: "#2c3147",
  zClothD: "#191c2b",
  zJeans: "#212638",
  zStain: "#6e1c2b",
  zEye: "#e8f5a2",
  // Tank / Bruto Musgoso
  hulkL: "#afc299",
  hulkM: "#7e9470",
  hulkD: "#495942",
  hulkMoss: "#8c7a3e",
  hulkBlood: "#96201a",
  hulkBloodD: "#4d0f10",
  hulkEye: "#fde047",
  // Coloso Desollado
  flayL: "#cc4835",
  flayM: "#91291d",
  flayD: "#4a1410",
  flayBone: "#cfc5b6",
  flayBoneD: "#7d7366",
  flayInner: "#3b0d14",
  // Acechador Carmesí
  crawlL: "#e65373",
  crawlM: "#a82a4a",
  crawlD: "#52142d",
  crawlTeeth: "#eee5c8",
  // Infectado Astado
  hornL: "#d4c9a1",
  hornM: "#9e8b67",
  hornD: "#5c262a",
  hornBlood: "#4a0e18",
  hornCloth: "#6f7564",
  hornNail: "#9eb3bd",
  // Mutante Demonio (Sons of the Forest reference: arched pale taupe mutant)
  demonL: "#d6c3b6",
  demonM: "#aa9487",
  demonD: "#6e5c54",
  demonDeep: "#423430",
  demonBone: "#eaded4",
  demonEye: "#edeae2",
  demonMouth: "#36181a"
};

function hash(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeCanvas(w = SPRITE_SIZE, h = SPRITE_SIZE) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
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
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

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
    limb(g, cx - 6, shoulderY, cx - 8 - sw, shoulderY + 8 + (mode === "run" ? -3 : 4), 5, PAL.scarfM, PAL.scarfL, PAL.scarfD);

    // Brazo delantero
    limb(g, cx + 1, shoulderY + 3, cx + 3 + armSwL, shoulderY + 19, 8, PAL.jacketM, PAL.jacketH, PAL.jacketD);
    limb(g, cx + 3 + armSwL, shoulderY + 19, cx + 8 + armSwL * 0.7, shoulderY + 28, 7, PAL.jacketM, PAL.jacketRim, PAL.jacketD);
    R(g, cx + 6 + armSwL * 0.7, shoulderY + 26, 6, 6, PAL.outline);
    R(g, cx + 7 + armSwL * 0.7, shoulderY + 27, 4, 4, PAL.skinM);

    // Cabeza humana + corte honguito
    drawHumanHead(g, cx + 1, headY, true, false, false, false, false);
    drawHumanBowlCut(g, cx + 1, headY, true, false, false, false);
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
    if (!isUp && !isUpDiag) {
      R(g, cx + 2 + Math.round(scarfTail * 0.4), shoulderY + 1, 7, 13, PAL.outline);
      R(g, cx + 3 + Math.round(scarfTail * 0.4), shoulderY + 2, 5, 11, PAL.scarfM);
      R(g, cx + 3 + Math.round(scarfTail * 0.4), shoulderY + 2, 2, 9, PAL.scarfL);
    }

    drawHumanHead(g, cx, headY, false, isUp, isDownDiag, isUpDiag, false);
    drawHumanBowlCut(g, cx, headY, false, isUp, isUpDiag, isDownDiag);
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
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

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

    // Brazo trasero extendido recto / golpeando / braceando
    const reachB = isAtk ? (phase % 2 === 0 ? 36 : 22) : (isRun ? 24 + (phase % 2 === 0 ? 10 : -8) : 28);
    limb(g, cx + 3, shoulderY + 2, cx + reachB, shoulderY + (isAtk ? -2 : (isRun ? (phase % 2 === 0 ? -6 : 12) : 1)), 7, PAL.zClothD);
    R(g, cx + reachB - 2, shoulderY + (isRun ? (phase % 2 === 0 ? -9 : 8) : -3), 7, 6, PAL.zSkinD);

    // Torso encorvado, joroba y desgarraduras con costillas
    R(g, cx - 10, shoulderY - 3, 19, 34, PAL.outline);
    R(g, cx - 8, shoulderY - 1, 15, 30, PAL.zCloth);
    R(g, cx - 6, shoulderY + 1, 11, 2, PAL.zClothH);
    R(g, cx + 1, shoulderY + 7, 6, 9, PAL.zStain);
    R(g, cx + 2, shoulderY + 9, 4, 1, "#d8cfc2");
    R(g, cx + 2, shoulderY + 12, 4, 1, "#d8cfc2");
    R(g, cx - 6, shoulderY + 18, 6, 8, PAL.zClothD);

    // Cabeza echada hacia adelante (¡en mordida o carrera se adelanta!)
    drawHumanHead(g, cx + (isAtk ? 9 : (isRun ? 7 : 4)), headY, true, false, false, false, true);
    if (isAtk || isRun) {
      const mx = cx + (isAtk ? 13 : 11);
      R(g, mx, headY + 2, 6, 6, PAL.outline);
      R(g, mx + 1, headY + 3, 4, 4, PAL.zStain);
      R(g, mx + 3, headY + 3, 2, 1, "#f1f5f9");
    }

    // Brazo delantero LARGO extendido al frente con garras
    const reachF = isAtk ? (phase % 2 === 0 ? 40 : 24) : (isRun ? 32 + (phase % 2 === 0 ? -8 : 8) : 31);
    const fyArm = isAtk ? 10 : (isRun ? (phase % 2 === 0 ? 12 : -2) : 5);
    limb(g, cx + 3, shoulderY + 6, cx + reachF, shoulderY + fyArm, 8, PAL.zCloth, PAL.zClothH, PAL.zClothD);
    R(g, cx + reachF - 2, shoulderY + fyArm - 4, 8, 7, PAL.outline);
    R(g, cx + reachF - 1, shoulderY + fyArm - 3, 6, 5, PAL.zSkinM);
    R(g, cx + reachF + 4, shoulderY + fyArm - 2, 3, 2, PAL.zStain);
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
    R(g, cx - 6, shoulderY + 8, 12, 8, PAL.zStain);
    R(g, cx - 4, shoulderY + 10, 8, 1, "#d8cfc2");
    R(g, cx - 3, shoulderY + 13, 6, 1, "#d8cfc2");
    R(g, cx + 3, shoulderY + 18, 6, 7, PAL.zClothD);

    drawHumanHead(g, cx, headY, false, isUp, isDownDiag, isUpDiag, true);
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

// ---- ESPECIAL 1: TANK / BRUTO MUSGOSO (MASA ENORME, EMPUJA LEJOS, TEMBLOR AL CAMINAR!) ----
function drawTank124(g, left, phase, isAtk) {
  g.save();
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? (phase % 2 === 0 ? 0.16 : -0.1) : (phase === 0 ? -0.06 : (phase === 2 ? 0.06 : 0));
  const bob = phase % 2 === 0 ? 0 : 4;
  const st = phase === 0 ? -7 : (phase === 2 ? 7 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  // Piernas gruesas cortas humanas (centro de gravedad bajo de coloso)
  limb(g, 42, 78 + bob, 36 - st, 112, 16, PAL.zClothD);
  limb(g, 66, 78 + bob, 72 + st, 112, 16, PAL.zJeans, PAL.zClothH, PAL.zClothD);

  // Espalda masiva y hombros descomunales (proporción Tank!)
  R(g, 16, 18 + bob, 78, 66, PAL.outline);
  R(g, 28, 10 + bob, 56, 20, PAL.outline);
  R(g, 20, 22 + bob, 70, 58, PAL.hulkM);
  R(g, 30, 14 + bob, 52, 22, PAL.hulkL);
  R(g, 20, 48 + bob, 24, 32, PAL.hulkD);
  for (let i = 0; i < 24; i++) {
    R(g, 24 + Math.floor(hash(i, 9) * 56), 24 + Math.floor(hash(i, 21) * 44) + bob, 6, 4, i % 2 === 0 ? PAL.hulkMoss : PAL.hulkD);
  }

  // Brazo trasero enorme
  if (isAtk && phase % 2 === 0) {
    limb(g, 34, 38 + bob, 98, 48 + bob, 20, PAL.hulkM, PAL.hulkL, PAL.hulkD);
    R(g, 92, 38 + bob, 20, 20, PAL.hulkBlood);
  } else {
    limb(g, 26, 40 + bob, 20 + st, 98 + bob, 18, PAL.hulkM, PAL.hulkL, PAL.hulkD);
    R(g, 11 + st, 92 + bob, 18, 18, PAL.hulkBlood);
  }

  // Cabeza PEQUEÑA hundida entre trapecios gigantes
  R(g, 74, 24 + bob, 24, 24, PAL.outline);
  R(g, 77, 27 + bob, 18, 18, PAL.hulkL);
  R(g, 83, 32 + bob, 5, 4, PAL.outline);
  R(g, 85, 33 + bob, 2, 2, PAL.hulkEye);
  R(g, 81, 39 + bob, 12, 5, PAL.hulkBloodD);

  // Brazo delantero gigantesco que barre/lanza lejos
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

// ---- ESPECIAL 2: COLOSO DESOLLADO (ANATOMÍA ÓSEA + MUSCULAR + ATAQUE) ----
function drawFlayed124(g, left, phase, isAtk) {
  g.save();
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? 0.14 : (phase === 0 ? -0.05 : (phase === 2 ? 0.05 : 0));
  const bob = phase % 2 === 0 ? 0 : 2;
  const st = phase === 0 ? -6 : (phase === 2 ? 6 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  limb(g, 48, 72 + bob, 44 - st, 112, 13, PAL.flayD, PAL.flayBoneD);
  limb(g, 72, 72 + bob, 78 + st, 112, 13, PAL.flayM, PAL.flayBone);

  // Torso anatómico muscular con costillas
  R(g, 34, 28 + bob, 54, 46, PAL.outline);
  R(g, 37, 31 + bob, 48, 40, PAL.flayM);
  R(g, 39, 31 + bob, 22, 18, PAL.flayL);
  R(g, 46, 41 + bob, 30, 22, PAL.flayInner);
  for (let r = 0; r < 4; r++) {
    R(g, 43, 42 + r * 6 + bob, 13, 2, PAL.flayBone);
    R(g, 66, 42 + r * 6 + bob, 13, 2, PAL.flayBone);
  }
  // Clavículas y cráneo humano
  R(g, 38, 30 + bob, 16, 4, PAL.flayBone);
  R(g, 68, 30 + bob, 16, 4, PAL.flayBone);
  R(g, 52, 10 + bob, 18, 19, PAL.outline);
  R(g, 54, 12 + bob, 14, 15, PAL.flayBone);
  R(g, 56, 17 + bob, 4, 4, PAL.outline);
  R(g, 63, 17 + bob, 4, 4, PAL.outline);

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

// ---- ESPECIAL 3: ACECHADOR CARMESÍ (CUADRÚPEDO ÁGIL + SALTO/MORDIDA) ----
function drawCrawler124(g, left, phase, isAtk) {
  g.save();
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const leap = isAtk ? -14 : (phase % 2 === 0 ? 0 : -5);
  const s = phase % 2 === 0 ? 9 : -9;

  limb(g, 30, 62 + leap, 22 - s, 104 + leap, 9, PAL.crawlD);
  limb(g, 40, 56 + leap, 68, 52 + leap, 22, PAL.crawlM, PAL.crawlL, PAL.crawlD);
  // Espina dorsal marcada
  for (let i = 0; i < 4; i++) R(g, 40 + i * 8, 42 + leap, 5, 6, PAL.crawlL);

  // Cabeza y mandíbula de mordida
  R(g, 68, 44 + leap, 30, 26, PAL.outline);
  R(g, 71, 47 + leap, 24, 20, PAL.crawlL);
  R(g, 80, 52 + leap, 6, 5, PAL.outline);
  R(g, 78, 59 + leap, 19, isAtk ? 13 : 8, "#260818");
  for (let t = 0; t < 4; t++) R(g, 80 + t * 4, 59 + leap, 2, 3, PAL.crawlTeeth);

  limb(g, 62, 62 + leap, isAtk ? 104 : 74 + s, isAtk ? 76 + leap : 106 + leap, 8, PAL.crawlL, PAL.crawlTeeth, PAL.crawlD);
  limb(g, 74, 62 + leap, isAtk ? 108 : 88 - s, isAtk ? 86 + leap : 106 + leap, 7, PAL.crawlM);
  g.restore();
}

// ---- ESPECIAL 4: INFECTADO ASTADO (ALTO, ENRAIZADO, DOS CLAVOS + ZARPAZO) ----
function drawHorned124(g, left, phase, isAtk) {
  g.save();
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = isAtk ? 0.14 : (phase === 0 ? -0.06 : (phase === 2 ? 0.06 : 0));
  const bob = phase % 2 === 0 ? 0 : 2;
  const st = phase === 0 ? -6 : (phase === 2 ? 6 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  // Cuernos largos oscuros
  limb(g, 56, 22 + bob, 42, 4 + bob, 5, PAL.hornD, PAL.hornBlood);
  limb(g, 64, 22 + bob, 74, 5 + bob, 5, PAL.hornBlood, PAL.hornD);

  // Piernas largas enraizadas
  limb(g, 52, 68 + bob, 46 - st, 112, 9, PAL.hornD, PAL.hornM);
  R(g, 34 - st, 110 + bob, 26, 6, PAL.hornBlood);
  limb(g, 68, 68 + bob, 74 + st, 112, 9, PAL.hornM, PAL.hornL, PAL.hornD);
  R(g, 62 + st, 110 + bob, 26, 6, PAL.hornD);

  // Torso enjuto + taparrabos
  R(g, 46, 38 + bob, 28, 34, PAL.outline);
  R(g, 48, 40 + bob, 24, 28, PAL.hornM);
  R(g, 50, 40 + bob, 10, 24, PAL.hornL);
  R(g, 46, 60 + bob, 28, 13, PAL.hornCloth);

  // Cabeza con dos clavos de hierro
  R(g, 52, 20 + bob, 20, 21, PAL.outline);
  R(g, 54, 22 + bob, 16, 17, PAL.hornL);
  R(g, 60, 29 + bob, 8, 7, PAL.hornBlood);
  R(g, 68, 24 + bob, 14, 2, PAL.hornNail);
  R(g, 68, 30 + bob, 12, 2, PAL.hornNail);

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

// ---- ESPECIAL 5: DEMONIO ERRÁTICO (MUTANTE PÁLIDO ARQUEADO · 2x MÁS RÁPIDO · MITAD DE VIDA) ----
function drawDemon124(g, left, phase, isAtk) {
  g.save();
  if (left) { g.translate(124, 0); g.scale(-1, 1); }
  const bob = phase % 2 === 0 ? 0 : -3;
  const st = phase === 0 ? -9 : (phase === 2 ? 9 : 0);
  const lunge = isAtk ? 8 : 0;

  // Piernas traseras largas, finas y digitígradas (en cuclillas, andando en puntas)
  // Pierna trasera (sombra)
  limb(g, 32 + lunge * 0.2, 46 + bob, 20 - st * 0.6, 68 + bob, 8, PAL.demonDeep, null, PAL.demonD);
  limb(g, 20 - st * 0.6, 68 + bob, 36 - st * 0.8, 78 + bob, 7, PAL.demonDeep, null, PAL.demonD);
  limb(g, 36 - st * 0.8, 78 + bob, 14 - st, 108, 4, PAL.demonD);
  R(g, 11 - st, 106, 6, 4, PAL.demonDeep);

  // Pierna delantera (más clara)
  limb(g, 38 + lunge * 0.2, 48 + bob, 28 + st * 0.6, 70 + bob, 9, PAL.demonM, PAL.demonL, PAL.demonD);
  limb(g, 28 + st * 0.6, 70 + bob, 46 + st * 0.7, 79 + bob, 8, PAL.demonM, PAL.demonL, PAL.demonD);
  limb(g, 46 + st * 0.7, 79 + bob, 22 + st, 110, 5, PAL.demonL, PAL.demonBone, PAL.demonD);
  R(g, 19 + st, 108, 7, 4, PAL.demonD);

  // Espalda arqueada con costillar pálido prominente
  limb(g, 32 + lunge * 0.2, 42 + bob, 50 + lunge * 0.4, 24 + bob, 18, PAL.demonD, PAL.demonM, PAL.demonDeep);
  limb(g, 50 + lunge * 0.4, 24 + bob, 76 + lunge * 0.6, 32 + bob, 20, PAL.demonM, PAL.demonL, PAL.demonD);
  // Relieve dorsal / costillas
  for (let r = 0; r < 5; r++) {
    const rx = 46 + r * 6 + lunge * 0.4;
    const ry = 24 + (r === 2 ? -2 : Math.abs(r - 2)) + bob;
    R(g, rx, ry - 4, 4, 3, PAL.demonBone);
    R(g, rx - 1, ry + 4, 2, 10, PAL.demonDeep);
    R(g, rx + 1, ry + 4, 2, 9, PAL.demonL);
  }
  // Bulto de escápula / cuello flaco
  limb(g, 72 + lunge * 0.6, 31 + bob, 86 + lunge * 0.8, 28 + bob, 9, PAL.demonM, PAL.demonL, PAL.demonD);

  // Brazo trasero largo y delgado con codo angulado hacia atrás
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

  // Cabeza bulbosa calva, ojos lechosos hundidos y boca gruñendo
  const hx = 82 + lunge;
  const hy = 12 + bob;
  R(g, hx, hy, 22, 22, PAL.outline);
  R(g, hx + 2, hy + 2, 18, 18, PAL.demonM);
  R(g, hx + 4, hy + 2, 15, 11, PAL.demonL);
  R(g, hx + 7, hy + 3, 10, 5, PAL.demonBone);
  // Cuenca ocular profunda y ojo blanco vacío
  R(g, hx + 11, hy + 10, 9, 5, PAL.demonDeep);
  R(g, hx + 13, hy + 11, 5, 3, PAL.demonEye);
  // Nariz aplastada y boca torcida con dientes pálidos
  R(g, hx + 16, hy + 15, 4, 2, PAL.demonD);
  R(g, hx + 11, hy + 18, 9, isAtk ? 5 : 3, PAL.demonMouth);
  R(g, hx + 12, hy + 18, 2, 1, PAL.demonBone);
  R(g, hx + 16, hy + 18, 2, 1, PAL.demonBone);

  // Brazo delantero larguísimo con codo puntiagudo atrás y garra afilada al suelo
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
    // Muñeca fina y mano-garra tocando el suelo
    R(g, handX - 2, 99, 5, 11, PAL.demonM);
    R(g, handX - 1, 107, 3, 6, PAL.demonBone);
    R(g, handX + 2, 104, 2, 6, PAL.demonD);
  }
  g.restore();
}

export function buildAllSprites() {
  const player = {};
  for (const dir of DIRS_8) {
    player[dir] = { idle: [], walk: [], run: [], tired: [] };
    for (let p = 0; p < 2; p++) {
      const [ci, gi] = makeCanvas(); drawPlayerHuman124(gi, dir, "idle", p); player[dir].idle.push(ci);
      const [ct, gt] = makeCanvas(); drawPlayerHuman124(gt, dir, "tired", p); player[dir].tired.push(ct);
    }
    for (let p = 0; p < 4; p++) {
      const [cw, gw] = makeCanvas(); drawPlayerHuman124(gw, dir, "walk", p); player[dir].walk.push(cw);
      const [cr, gr] = makeCanvas(); drawPlayerHuman124(gr, dir, "run", p); player[dir].run.push(cr);
    }
  }

  const classic = { sleep: null };
  const [cs, gs] = makeCanvas(); drawZombieHuman124(gs, "right", 0, "sleep"); classic.sleep = cs;
  for (const dir of DIRS_8) {
    classic[dir] = { walk: [], run: [], attack: [] };
    for (let p = 0; p < 4; p++) {
      const [cw, gw] = makeCanvas(); drawZombieHuman124(gw, dir, p, "walk"); classic[dir].walk.push(cw);
      const [cr, gr] = makeCanvas(); drawZombieHuman124(gr, dir, p, "run"); classic[dir].run.push(cr);
      const [ca, ga] = makeCanvas(); drawZombieHuman124(ga, dir, p, "attack"); classic[dir].attack.push(ca);
    }
  }

  const buildSpec = (fn) => {
    const b = { left: { walk: [], attack: [] }, right: { walk: [], attack: [] } };
    for (let p = 0; p < 4; p++) {
      const [clw, glw] = makeCanvas(); fn(glw, true, p, false); b.left.walk.push(clw);
      const [crw, grw] = makeCanvas(); fn(grw, false, p, false); b.right.walk.push(crw);
      const [cla, gla] = makeCanvas(); fn(gla, true, p, true); b.left.attack.push(cla);
      const [cra, gra] = makeCanvas(); fn(gra, false, p, true); b.right.attack.push(cra);
    }
    return b;
  };

  return {
    player,
    classic,
    hulk: buildSpec(drawTank124),
    flayed: buildSpec(drawFlayed124),
    crawler: buildSpec(drawCrawler124),
    horned: buildSpec(drawHorned124),
    demon: buildSpec(drawDemon124)
  };
}
