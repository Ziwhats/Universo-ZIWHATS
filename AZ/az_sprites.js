// A-Z · Sprites detallados de 124x124 píxeles
// Jugador (corte honguito, 8 direcciones, caminata/carrera SHIFT/agotado)
// Zombies tradicionales (8 direcciones, brazos extendidos, tambaleo y dormidos)
// 4 Zombies especiales inspirados en las referencias del usuario (124x124 con tambaleo)

export const SPRITE_SIZE = 124;
export const DIRS_8 = [
  "right", "down_right", "down", "down_left",
  "left", "up_left", "up", "up_right"
];

export const PAL = {
  outline: "#0b0d1b",
  void: "#0d0f20",
  // Paleta Miraflores frío/índigo/teal + acentos ámbar/coral
  roadDeep: "#14162b",
  roadBase: "#1e273d",
  roadTile: "#27374d",
  roadCrack: "#0f1120",
  lane: "#51808a",
  crosswalk: "#4e7c86",
  stoneDark: "#203d48",
  stoneMid: "#2e5966",
  stoneHi: "#437782",
  stoneSeam: "#121c29",
  curbTop: "#5c8f99",
  curbFace: "#1c2b3b",
  grassDark: "#1c3839",
  grassMid: "#274d4a",
  grassHi: "#35665d",
  // Interiores acogedores pero sombríos
  floorTileA: "#2a3345",
  floorTileB: "#222a3a",
  floorWoodA: "#3b2c2a",
  floorWoodB: "#2f2222",
  floorChurch: "#332e42",
  // Edificios
  roofDeep: "#121324",
  roofMid: "#1c1f35",
  roofEdge: "#385f6d",
  wallDeep: "#17172b",
  wallMid: "#232540",
  wallAlt: "#2c2442",
  wallHi: "#416c78",
  wallCoral: "#6e3848",
  churchStone: "#393e52",
  churchHi: "#5c667d",
  churchGold: "#d9a24c",
  shutterDark: "#151629",
  shutterMid: "#252945",
  shutterHi: "#3b4563",
  winFrame: "#0d0e1c",
  winGlass: "#1e3a4a",
  winWarm: "#e07b42",
  winWarmHi: "#ffd166",
  puddleDark: "#1c3345",
  puddleMid: "#2e5a6e",
  puddleHi: "#70b3bd",
  lampDark: "#121324",
  lampMid: "#282b47",
  lampWarm: "#ff9d42",
  lampCore: "#fff0b3",
  // Jugador (corte honguito)
  skinL: "#dce0ea",
  skinM: "#b8c2d1",
  skinD: "#8593a8",
  hairD: "#121624",
  hairM: "#232d42",
  hairH: "#435578",
  jacketH: "#61a1b5",
  jacketM: "#36687c",
  jacketD: "#1e3f4f",
  scarfL: "#a3cbd4",
  scarfM: "#5b8696",
  scarfD: "#2f4a57",
  shirt: "#dce8ef",
  pantsM: "#273047",
  pantsD: "#161c2e",
  pantsH: "#3f4f6b",
  bootD: "#0e121f",
  bootM: "#1f263b",
  bootH: "#465875",
  packD: "#161e2e",
  packM: "#2d3f57",
  packH: "#4f6f8f",
  gunD: "#0e1320",
  gunM: "#354359",
  gunH: "#a3bacf",
  eye: "#0d121f",
  eyeGlint: "#d4f1ff",
  // Zombie tradicional
  zSkinL: "#93ab92",
  zSkinM: "#6b826d",
  zSkinD: "#445747",
  zCloth: "#2c3148",
  zClothD: "#1a1d2e",
  zClothH: "#414969",
  zStain: "#661e2c",
  zEye: "#e7f5a4",
  // Especiales
  hulkL: "#a9ba95",
  hulkM: "#809472",
  hulkD: "#4e5e46",
  hulkMoss: "#8c7a3e",
  hulkBlood: "#8f211c",
  hulkBloodD: "#4f1010",
  hulkEye: "#facc15",
  flayL: "#c74634",
  flayM: "#8f2a1d",
  flayD: "#4a1511",
  flayBone: "#c9bfb0",
  flayBoneD: "#7d7466",
  flayInner: "#3b0e15",
  crawlL: "#e04f6e",
  crawlM: "#a82b4b",
  crawlD: "#57152f",
  crawlTeeth: "#ebe2c5",
  hornL: "#cfc49d",
  hornM: "#9c8966",
  hornD: "#5c262a",
  hornBlood: "#4a0f18",
  hornCloth: "#6f7564",
  hornNail: "#96aab5"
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

function R(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ---- JUGADOR 124x124 (CORTE HONGUITO, DETALLE ALTO) ----
function drawBowlCut124(g, cx, hy, dir) {
  const isSide = dir === "right";
  const isUp = dir === "up";
  const isUpDiag = dir === "up_right";
  const isDownDiag = dir === "down_right";

  if (isSide) {
    R(g, cx - 19, hy - 12, 34, 6, PAL.outline);
    R(g, cx - 23, hy - 7, 42, 10, PAL.outline);
    R(g, cx - 25, hy + 2, 44, 10, PAL.outline);
    R(g, cx - 17, hy - 10, 30, 4, PAL.hairH);
    R(g, cx - 21, hy - 6, 38, 12, PAL.hairM);
    R(g, cx - 23, hy + 2, 40, 8, PAL.hairM);
    R(g, cx - 23, hy + 8, 22, 6, PAL.hairD);
    R(g, cx - 23, hy + 4, 9, 8, PAL.hairD);
    R(g, cx + 3, hy + 6, 15, 4, PAL.hairD);
    R(g, cx - 13, hy - 5, 22, 3, PAL.hairH);
    R(g, cx - 18, hy, 10, 2, PAL.hairH);
    return;
  }

  R(g, cx - 17, hy - 12, 34, 6, PAL.outline);
  R(g, cx - 23, hy - 7, 46, 10, PAL.outline);
  R(g, cx - 25, hy + 1, 50, 11, PAL.outline);

  if (isUp || isUpDiag) {
    R(g, cx - 15, hy - 10, 30, 4, PAL.hairH);
    R(g, cx - 21, hy - 6, 42, 15, PAL.hairM);
    R(g, cx - 23, hy + 2, 46, 11, PAL.hairM);
    R(g, cx - 23, hy + 11, 46, 4, PAL.hairD);
    R(g, cx - 21, hy + 14, 42, 3, PAL.outline);
    R(g, cx - 14, hy - 5, 28, 3, PAL.hairH);
  } else {
    R(g, cx - 15, hy - 10, 30, 4, PAL.hairH);
    R(g, cx - 21, hy - 6, 42, 10, PAL.hairM);
    R(g, cx - 23, hy + 2, 46, 6, PAL.hairM);
    const sh = isDownDiag ? 4 : 0;
    R(g, cx - 21 + sh, hy + 6, 42 - sh, 4, PAL.hairD);
    R(g, cx - 10 + sh, hy + 2, 2, 6, PAL.hairD);
    R(g, cx + 8 + sh, hy + 2, 2, 6, PAL.hairD);
    R(g, cx - 23, hy + 6, 6, 8, PAL.hairD);
    R(g, cx + 17, hy + 6, 6, 8, PAL.hairD);
    R(g, cx - 14, hy - 5, 25, 3, PAL.hairH);
    R(g, cx - 18, hy - 1, 9, 2, PAL.hairH);
  }
}

function drawPlayer124(g, dir, mode, phase) {
  // mode: "idle" | "walk" | "run" | "tired"
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

  let bob = 0, legL = 0, legR = 0, armL = 0, armR = 0, scarf = 0, lean = 0;
  if (mode === "idle") {
    bob = phase % 2 === 0 ? 0 : 2;
    scarf = phase % 2 === 0 ? 0 : 2;
  } else if (mode === "tired") {
    bob = phase % 2 === 0 ? 3 : 6;
    lean = 0.08;
    scarf = phase % 2 === 0 ? -1 : 2;
  } else if (mode === "walk") {
    if (phase === 0) { bob = -2; legL = -9; legR = 9; armL = 6; armR = -6; scarf = -2; }
    else if (phase === 1) { bob = 1; legL = -2; legR = 2; }
    else if (phase === 2) { bob = -2; legL = 9; legR = -9; armL = -6; armR = 6; scarf = 3; }
    else { bob = 1; legL = 2; legR = -2; scarf = 1; }
  } else if (mode === "run") {
    lean = isSide ? 0.14 : 0.05;
    if (phase === 0) { bob = -5; legL = -16; legR = 16; armL = 13; armR = -13; scarf = -8; }
    else if (phase === 1) { bob = 2; legL = -5; legR = 6; armL = 4; armR = -4; scarf = -6; }
    else if (phase === 2) { bob = -5; legL = 16; legR = -16; armL = -13; armR = 13; scarf = -10; }
    else { bob = 2; legL = 6; legR = -5; armL = -4; armR = 4; scarf = -5; }
  }

  const cx = 62;
  const footY = 116;
  const by = bob;

  g.translate(cx, footY);
  g.rotate(lean);
  g.translate(-cx, -footY);

  const hipY = 81 + by;

  if (!isSide) {
    // Piernas detalladas con rodillas y botas
    const lx = cx - 17, rx = cx + 3;
    const llLen = 22 + Math.round(legL * 0.55);
    const rlLen = 22 + Math.round(legR * 0.55);

    R(g, lx - 2, hipY - 2, 18, llLen + 14, PAL.outline);
    R(g, lx, hipY, 14, llLen, PAL.pantsM);
    R(g, lx, hipY, 4, llLen, PAL.pantsH);
    R(g, lx + 10, hipY, 4, llLen, PAL.pantsD);
    R(g, lx + 2, hipY + Math.floor(llLen * 0.52), 8, 3, PAL.pantsD);
    const blY = Math.min(footY - 10, hipY + llLen);
    R(g, lx - 2, blY, 16, 10, PAL.bootM);
    R(g, lx - 2, blY + 6, 16, 4, PAL.bootD);
    R(g, lx, blY, 10, 2, PAL.bootH);

    R(g, rx - 2, hipY - 2, 18, rlLen + 14, PAL.outline);
    R(g, rx, hipY, 14, rlLen, PAL.pantsM);
    R(g, rx, hipY, 4, rlLen, PAL.pantsH);
    R(g, rx + 10, hipY, 4, rlLen, PAL.pantsD);
    R(g, rx + 2, hipY + Math.floor(rlLen * 0.52), 8, 3, PAL.pantsD);
    const brY = Math.min(footY - 10, hipY + rlLen);
    R(g, rx, brY, 16, 10, PAL.bootM);
    R(g, rx, brY + 6, 16, 4, PAL.bootD);
    R(g, rx + 3, brY, 10, 2, PAL.bootH);

    // Brazos
    const ay = 49 + by;
    R(g, cx - 30, ay + Math.round(armL * 0.55) - 2, 14, 30, PAL.outline);
    R(g, cx - 28, ay + Math.round(armL * 0.55), 10, 21, PAL.jacketM);
    R(g, cx - 28, ay + Math.round(armL * 0.55), 4, 19, PAL.jacketH);
    R(g, cx - 28, ay + Math.round(armL * 0.55) + 21, 10, 6, PAL.skinM);

    R(g, cx + 16, ay + Math.round(armR * 0.55) - 2, 14, 30, PAL.outline);
    R(g, cx + 18, ay + Math.round(armR * 0.55), 10, 21, PAL.jacketM);
    R(g, cx + 24, ay + Math.round(armR * 0.55), 4, 19, PAL.jacketD);
    R(g, cx + 18, ay + Math.round(armR * 0.55) + 21, 10, 6, PAL.skinM);

    // Torso (cortavientos teal con cierre, bolsillos y costuras)
    R(g, cx - 21, 46 + by, 42, 37, PAL.outline);
    R(g, cx - 19, 48 + by, 38, 33, PAL.jacketM);
    R(g, cx - 19, 48 + by, 10, 30, PAL.jacketH);
    R(g, cx + 11, 48 + by, 8, 31, PAL.jacketD);
    R(g, cx - 19, 77 + by, 38, 4, PAL.jacketD);

    if (!isUp && !isUpDiag) {
      R(g, cx - 4, 49 + by, 8, 28, PAL.jacketD);
      R(g, cx - 2, 49 + by, 4, 28, PAL.shirt);
      R(g, cx - 15, 67 + by, 8, 4, PAL.jacketD);
      R(g, cx + 7, 67 + by, 8, 4, PAL.jacketD);
    } else {
      R(g, cx - 18, 49 + by, 36, 30, PAL.outline);
      R(g, cx - 16, 51 + by, 32, 26, PAL.packM);
      R(g, cx - 16, 51 + by, 32, 6, PAL.packH);
      R(g, cx - 16, 70 + by, 32, 7, PAL.packD);
      R(g, cx - 9, 60 + by, 18, 4, PAL.packH);
    }

    // Bufanda gris-celeste ondeando
    R(g, cx - 19, 42 + by, 38, 9, PAL.outline);
    R(g, cx - 17, 44 + by, 34, 5, PAL.scarfM);
    R(g, cx - 15, 44 + by, 20, 2, PAL.scarfL);
    if (!isUp && !isUpDiag) {
      R(g, cx + 4 + scarf, 49 + by, 9, 14, PAL.outline);
      R(g, cx + 6 + scarf, 49 + by, 5, 12, PAL.scarfM);
      R(g, cx + 6 + scarf, 49 + by, 2, 10, PAL.scarfL);
    }

    // Cabeza 124x124
    const hy = 22 + by;
    R(g, cx - 20, hy - 8, 40, 31, PAL.outline);
    R(g, cx - 22, hy - 4, 44, 23, PAL.outline);
    if (isUp) {
      R(g, cx - 19, hy - 6, 38, 27, PAL.hairM);
    } else {
      const fx = isDownDiag ? 4 : (isUpDiag ? 6 : 0);
      R(g, cx - 17, hy + 2, 34, 19, PAL.skinM);
      R(g, cx - 17, hy + 2, 25, 11, PAL.skinL);
      R(g, cx - 15, hy + 17, 30, 4, PAL.skinD);
      if (!isUpDiag) {
        R(g, cx - 11 + fx, hy + 8, 5, 7, PAL.eye);
        R(g, cx + 5 + fx, hy + 8, 5, 7, PAL.eye);
        R(g, cx - 10 + fx, hy + 8, 2, 3, PAL.eyeGlint);
        R(g, cx + 6 + fx, hy + 8, 2, 3, PAL.eyeGlint);
        if (mode === "tired") {
          // Boca jadeando
          R(g, cx - 4 + fx, hy + 16, 8, 4, PAL.outline);
          R(g, cx - 2 + fx, hy + 17, 4, 2, "#7f3644");
        } else {
          R(g, cx - 4 + fx, hy + 17, 8, 2, PAL.skinD);
        }
      }
    }
    drawBowlCut124(g, cx, hy, baseDir);
  } else {
    // --- VISTA LATERAL (right; left espejeada) ---
    // Brazo trasero
    R(g, cx - 8 - armR, 49 + by, 14, 27, PAL.outline);
    R(g, cx - 6 - armR, 51 + by, 10, 19, PAL.jacketD);
    R(g, cx - 6 - armR, 70 + by, 10, 5, PAL.skinD);

    // Pierna trasera
    R(g, cx - 10 - Math.round(legR * 0.9), hipY - 2, 16, 33, PAL.outline);
    R(g, cx - 8 - Math.round(legR * 0.9), hipY, 12, 21, PAL.pantsD);
    R(g, cx - 8 - Math.round(legR * 0.9), hipY + 21, 16, 10, PAL.bootD);

    // Pierna delantera
    R(g, cx - 6 + Math.round(legL * 0.9), hipY - 2, 16, 34, PAL.outline);
    R(g, cx - 4 + Math.round(legL * 0.9), hipY, 12, 23, PAL.pantsM);
    R(g, cx - 4 + Math.round(legL * 0.9), hipY, 4, 21, PAL.pantsH);
    R(g, cx - 4 + Math.round(legL * 0.9), hipY + 22, 18, 10, PAL.bootM);
    R(g, cx - 4 + Math.round(legL * 0.9), hipY + 28, 18, 4, PAL.bootD);
    R(g, cx, hipY + 22, 12, 2, PAL.bootH);

    // Mochila lateral
    R(g, cx - 27, 48 + by, 16, 30, PAL.outline);
    R(g, cx - 25, 50 + by, 12, 26, PAL.packM);
    R(g, cx - 25, 50 + by, 12, 6, PAL.packH);
    R(g, cx - 25, 69 + by, 12, 7, PAL.packD);

    // Torso lateral
    R(g, cx - 15, 46 + by, 30, 37, PAL.outline);
    R(g, cx - 13, 48 + by, 26, 33, PAL.jacketM);
    R(g, cx + 4, 48 + by, 9, 30, PAL.jacketH);
    R(g, cx - 13, 48 + by, 7, 31, PAL.jacketD);

    // Bufanda ondeando atrás al correr!
    R(g, cx - 15, 42 + by, 30, 9, PAL.outline);
    R(g, cx - 13, 44 + by, 26, 5, PAL.scarfM);
    R(g, cx - 11, 44 + by, 16, 2, PAL.scarfL);
    const sw = mode === "run" ? 18 : Math.abs(scarf) + 7;
    R(g, cx - 16 - sw, 47 + by, sw + 4, 9, PAL.outline);
    R(g, cx - 14 - sw, 49 + by, sw, 5, PAL.scarfM);
    R(g, cx - 14 - sw, 49 + by, sw, 2, PAL.scarfL);

    // Brazo delantero
    R(g, cx - 6 + armL, 49 + by, 14, 29, PAL.outline);
    R(g, cx - 4 + armL, 51 + by, 10, 20, PAL.jacketM);
    R(g, cx + 2 + armL, 51 + by, 4, 18, PAL.jacketH);
    R(g, cx - 4 + armL, 71 + by, 10, 5, PAL.skinM);

    // Cabeza de perfil
    const hy = 22 + by;
    R(g, cx - 19, hy - 8, 38, 31, PAL.outline);
    R(g, cx - 8, hy + 2, 25, 19, PAL.skinM);
    R(g, cx + 2, hy + 2, 15, 11, PAL.skinL);
    R(g, cx - 8, hy + 17, 23, 4, PAL.skinD);
    R(g, cx + 17, hy + 9, 2, 4, PAL.skinL);
    R(g, cx + 7, hy + 8, 5, 7, PAL.eye);
    R(g, cx + 10, hy + 8, 2, 3, PAL.eyeGlint);
    drawBowlCut124(g, cx, hy, "right");
  }

  g.restore();
}

// ---- ZOMBIE TRADICIONAL 124x124 (BRAZOS EXTENDIDOS, TAMBALEO Y DORMIDO) ----
function drawClassicZombie124(g, dir, phase, sleeping = false) {
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

  if (sleeping) {
    // Zombie quieto / dormido encorvado en el suelo
    R(g, 28, 86, 68, 26, PAL.outline);
    R(g, 32, 90, 60, 18, PAL.zClothD);
    R(g, 36, 92, 44, 14, PAL.zCloth);
    R(g, 48, 94, 10, 6, PAL.zStain);
    // Brazos flácidos hacia un lado
    R(g, 76, 96, 22, 10, PAL.outline);
    R(g, 78, 98, 18, 6, PAL.zSkinD);
    // Cabeza agachada
    R(g, 22, 82, 24, 24, PAL.outline);
    R(g, 24, 84, 20, 20, PAL.zSkinD);
    R(g, 26, 86, 12, 8, PAL.zSkinM);
    g.restore();
    return;
  }

  // Tambaleo visible (inclinación alternada + zancada desigual!)
  const tilt = phase === 0 ? -0.09 : (phase === 2 ? 0.09 : (phase === 1 ? -0.03 : 0.03));
  const bob = phase % 2 === 0 ? -3 : 3;
  const legL = phase === 0 ? -8 : (phase === 2 ? 8 : 0);
  const legR = -legL;
  const armReach = phase === 1 ? 5 : (phase === 3 ? -3 : 0);
  const cx = 62, footY = 116, by = bob, hipY = 82 + by;

  g.translate(cx, footY);
  g.rotate(tilt);
  g.translate(-cx, -footY);

  // Piernas arrastrándose
  R(g, cx - 17, hipY - 2, 16, 33 + Math.round(legL * 0.5), PAL.outline);
  R(g, cx - 15, hipY, 12, 29 + Math.round(legL * 0.5), PAL.zClothD);
  R(g, cx + 3, hipY - 2, 16, 33 + Math.round(legR * 0.5), PAL.outline);
  R(g, cx + 5, hipY, 12, 29 + Math.round(legR * 0.5), PAL.zCloth);

  if (isSide) {
    // Brazo trasero largo extendido al frente
    R(g, cx + 4, 46 + by, 40 + armReach, 13, PAL.outline);
    R(g, cx + 6, 48 + by, 24 + armReach, 9, PAL.zClothD);
    R(g, cx + 30 + armReach, 48 + by, 12, 9, PAL.zSkinD);
    R(g, cx + 42 + armReach, 48 + by, 4, 3, PAL.zSkinD);
    R(g, cx + 42 + armReach, 54 + by, 4, 3, PAL.zSkinD);

    // Torso encorvado y desgarrado
    R(g, cx - 16, 48 + by, 33, 36, PAL.outline);
    R(g, cx - 14, 50 + by, 29, 32, PAL.zCloth);
    R(g, cx + 3, 58 + by, 10, 9, PAL.zStain);
    R(g, cx - 10, 68 + by, 8, 10, PAL.zClothD);

    // Cabeza echada hacia adelante
    R(g, cx - 10, 16 + by, 36, 33, PAL.outline);
    R(g, cx - 8, 19 + by, 32, 27, PAL.zSkinM);
    R(g, cx + 4, 19 + by, 16, 15, PAL.zSkinL);
    R(g, cx + 11, 29 + by, 6, 6, PAL.outline);
    R(g, cx + 13, 31 + by, 2, 2, PAL.zEye);
    R(g, cx + 11, 37 + by, 10, 5, PAL.zStain);
    R(g, cx - 10, 16 + by, 26, 9, PAL.zClothD);

    // Brazo delantero largo extendido RECTO hacia adelante!
    R(g, cx + 4, 54 + by, 44 + armReach, 13, PAL.outline);
    R(g, cx + 6, 56 + by, 26 + armReach, 9, PAL.zCloth);
    R(g, cx + 32 + armReach, 56 + by, 14, 9, PAL.zSkinM);
    R(g, cx + 38 + armReach, 56 + by, 8, 3, PAL.zSkinL);
    R(g, cx + 46 + armReach, 56 + by, 4, 3, PAL.zSkinM);
    R(g, cx + 46 + armReach, 62 + by, 4, 3, PAL.zSkinM);
  } else {
    if (isUp || isUpDiag) {
      const oxL = isUpDiag ? -18 : -26;
      const oxR = 14;
      R(g, cx + oxL, 28 + by, 13, 28, PAL.outline);
      R(g, cx + oxL + 2, 30 + by, 9, 13, PAL.zSkinM);
      R(g, cx + oxL + 2, 42 + by, 9, 12, PAL.zCloth);
      R(g, cx + oxR, 26 + by, 13, 30, PAL.outline);
      R(g, cx + oxR + 2, 28 + by, 9, 13, PAL.zSkinL);
      R(g, cx + oxR + 2, 40 + by, 9, 14, PAL.zCloth);
    }

    R(g, cx - 19, 46 + by, 38, 38, PAL.outline);
    R(g, cx - 17, 48 + by, 34, 34, PAL.zCloth);
    R(g, cx - 10, 56 + by, 10, 8, PAL.zStain);
    R(g, cx + 6, 66 + by, 8, 9, PAL.zClothD);

    R(g, cx - 19, 14 + by, 38, 33, PAL.outline);
    if (isUp) {
      R(g, cx - 17, 16 + by, 34, 29, PAL.zSkinD);
      R(g, cx - 17, 16 + by, 34, 11, PAL.zClothD);
    } else {
      const fx = isDownDiag ? 5 : 0;
      R(g, cx - 17, 18 + by, 34, 27, PAL.zSkinM);
      R(g, cx - 15, 18 + by, 22, 13, PAL.zSkinL);
      R(g, cx - 11 + fx, 27 + by, 6, 6, PAL.outline);
      R(g, cx + 4 + fx, 27 + by, 6, 6, PAL.outline);
      R(g, cx - 9 + fx, 29 + by, 2, 2, PAL.zEye);
      R(g, cx + 6 + fx, 29 + by, 2, 2, PAL.zEye);
      R(g, cx - 7 + fx, 35 + by, 13, 6, PAL.zStain);
      R(g, cx - 17, 14 + by, 34, 8, PAL.zClothD);
    }

    if (!isUp && !isUpDiag) {
      const lx = isDownDiag ? cx - 12 : cx - 25;
      const rx = isDownDiag ? cx + 14 : cx + 11;
      R(g, lx, 54 + by + armReach, 15, 28, PAL.outline);
      R(g, lx + 2, 56 + by + armReach, 11, 15, PAL.zCloth);
      R(g, lx + 2, 70 + by + armReach, 11, 10, PAL.zSkinM);
      R(g, lx + 2, 76 + by + armReach, 11, 4, PAL.zSkinL);

      R(g, rx, 54 + by - armReach, 15, 28, PAL.outline);
      R(g, rx + 2, 56 + by - armReach, 11, 15, PAL.zCloth);
      R(g, rx + 2, 70 + by - armReach, 11, 10, PAL.zSkinL);
      R(g, rx + 2, 76 + by - armReach, 11, 4, PAL.zStain);
    }
  }
  g.restore();
}

// ---- ESPECIALES 124x124 CON TAMBALEO PESADO ----
function drawHulk124(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = phase === 0 ? -0.06 : (phase === 2 ? 0.06 : 0);
  const bob = phase % 2 === 0 ? 0 : 4;
  const st = phase === 0 ? -5 : (phase === 2 ? 5 : 0);
  g.translate(62, 116); g.rotate(tilt); g.translate(-62, -116);

  R(g, 28 - st, 82 + bob, 22, 32, PAL.outline);
  R(g, 31 - st, 85 + bob, 16, 26, PAL.zClothD);

  R(g, 14, 24 + bob, 78, 68, PAL.outline);
  R(g, 28, 15 + bob, 56, 22, PAL.outline);
  R(g, 18, 28 + bob, 70, 60, PAL.hulkM);
  R(g, 28, 19 + bob, 52, 24, PAL.hulkL);
  R(g, 18, 52 + bob, 24, 34, PAL.hulkD);
  for (let i = 0; i < 24; i++) {
    const mx = 24 + Math.floor(hash(i, 11) * 54);
    const my = 28 + Math.floor(hash(i, 23) * 46);
    R(g, mx, my + bob, 6, 5, i % 2 === 0 ? PAL.hulkMoss : PAL.hulkD);
  }
  // Brazo trasero arrastrando sangre
  R(g, 20 + st, 46 + bob, 26, 66, PAL.outline);
  R(g, 23 + st, 49 + bob, 20, 46, PAL.hulkM);
  R(g, 23 + st, 90 + bob, 20, 19, PAL.hulkBlood);
  R(g, 26 + st, 98 + bob, 14, 11, PAL.hulkBloodD);
  // Brazo delantero gigantesco
  R(g, 64 - st, 42 + bob, 32, 70, PAL.outline);
  R(g, 68 - st, 46 + bob, 24, 46, PAL.hulkL);
  R(g, 68 - st, 64 + bob, 15, 24, PAL.hulkMoss);
  R(g, 68 - st, 90 + bob, 24, 18, PAL.hulkBlood);
  R(g, 72 - st, 100 + bob, 18, 8, PAL.hulkBloodD);
  // Cabeza hundida entre hombros
  R(g, 72, 30 + bob, 34, 34, PAL.outline);
  R(g, 76, 34 + bob, 26, 26, PAL.hulkL);
  R(g, 84, 40 + bob, 6, 6, PAL.outline);
  R(g, 95, 40 + bob, 6, 6, PAL.outline);
  R(g, 86, 42 + bob, 3, 3, PAL.hulkEye);
  R(g, 97, 42 + bob, 3, 3, PAL.hulkEye);
  R(g, 82, 50 + bob, 19, 10, PAL.hulkBloodD);
  R(g, 84, 52 + bob, 15, 3, PAL.hulkBlood);

  R(g, 52 + st, 84 + bob, 22, 31, PAL.outline);
  R(g, 55 + st, 87 + bob, 16, 25, PAL.zCloth);
  g.restore();
}

function drawFlayed124(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = phase === 0 ? -0.05 : (phase === 2 ? 0.05 : 0);
  const bob = phase % 2 === 0 ? 0 : 2;
  const st = phase === 0 ? -5 : (phase === 2 ? 5 : 0);
  g.translate(62, 116); g.rotate(tilt); g.translate(-62, -116);

  R(g, 34 - st, 76 + bob, 22, 38, PAL.outline);
  R(g, 37 - st, 79 + bob, 16, 32, PAL.flayD);
  R(g, 42 - st, 85 + bob, 6, 16, PAL.flayBoneD);

  R(g, 66 + st, 76 + bob, 22, 38, PAL.outline);
  R(g, 69 + st, 79 + bob, 16, 32, PAL.flayM);
  R(g, 74 + st, 85 + bob, 6, 16, PAL.flayBone);

  R(g, 24, 24 + bob, 74, 57, PAL.outline);
  R(g, 28, 28 + bob, 66, 49, PAL.flayM);
  R(g, 31, 28 + bob, 32, 24, PAL.flayL);
  R(g, 31, 28 + bob, 19, 6, PAL.flayBone);
  R(g, 72, 28 + bob, 19, 6, PAL.flayBone);
  R(g, 42, 42 + bob, 38, 28, PAL.flayInner);
  for (let r = 0; r < 4; r++) {
    R(g, 39, 44 + r * 7 + bob, 16, 3, PAL.flayBone);
    R(g, 67, 44 + r * 7 + bob, 16, 3, PAL.flayBone);
  }
  // Cráneo expuesto
  R(g, 47, 7 + bob, 28, 25, PAL.outline);
  R(g, 50, 10 + bob, 22, 19, PAL.flayBone);
  R(g, 53, 17 + bob, 6, 6, PAL.outline);
  R(g, 63, 17 + bob, 6, 6, PAL.outline);
  R(g, 56, 25 + bob, 10, 3, PAL.flayInner);
  // Brazos pesados con hueso y garra
  R(g, 11 + st, 31 + bob, 19, 60, PAL.outline);
  R(g, 14 + st, 34 + bob, 13, 44, PAL.flayL);
  R(g, 17 + st, 38 + bob, 5, 28, PAL.flayBone);
  R(g, 10 + st, 78 + bob, 19, 13, PAL.flayBone);

  R(g, 92 - st, 31 + bob, 19, 60, PAL.outline);
  R(g, 95 - st, 34 + bob, 13, 44, PAL.flayD);
  R(g, 98 - st, 38 + bob, 5, 28, PAL.flayBoneD);
  R(g, 93 - st, 78 + bob, 19, 13, PAL.flayBoneD);
  g.restore();
}

function drawCrawler124(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(124, 0); g.scale(-1, 1); }
  const leap = phase % 2 === 0 ? 0 : -6;
  const s = phase % 2 === 0 ? 7 : -7;

  R(g, 20 - s, 60 + leap, 19, 46, PAL.outline);
  R(g, 24 - s, 64 + leap, 11, 38, PAL.crawlD);
  R(g, 12 - s, 98 + leap, 16, 8, PAL.crawlD);

  R(g, 24, 38 + leap, 64, 42, PAL.outline);
  R(g, 28, 42 + leap, 56, 34, PAL.crawlM);
  R(g, 34, 42 + leap, 42, 12, PAL.crawlL);
  R(g, 42, 33 + leap, 8, 9, PAL.crawlL);
  R(g, 56, 31 + leap, 8, 11, PAL.crawlL);
  R(g, 68, 35 + leap, 7, 8, PAL.crawlM);

  R(g, 64, 42 + leap, 42, 38, PAL.outline);
  R(g, 68, 46 + leap, 34, 30, PAL.crawlL);
  R(g, 80, 52 + leap, 9, 8, PAL.outline);
  R(g, 93, 52 + leap, 8, 8, PAL.outline);
  R(g, 76, 62 + leap, 28, 15, "#260818");
  for (let t = 0; t < 4; t++) R(g, 79 + t * 6, 62 + leap, 3, 4, PAL.crawlTeeth);
  for (let t = 0; t < 3; t++) R(g, 82 + t * 7, 73 + leap, 3, 4, PAL.crawlTeeth);

  R(g, 54 + s, 68 + leap, 15, 38, PAL.outline);
  R(g, 58 + s, 70 + leap, 7, 32, PAL.crawlL);
  R(g, 58 + s, 100 + leap, 19, 8, PAL.crawlL);

  R(g, 76 - s, 72 + leap, 13, 34, PAL.outline);
  R(g, 80 - s, 74 + leap, 7, 28, PAL.crawlM);
  R(g, 80 - s, 100 + leap, 18, 8, PAL.crawlL);
  g.restore();
}

function drawHorned124(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(124, 0); g.scale(-1, 1); }
  const tilt = phase === 0 ? -0.07 : (phase === 2 ? 0.07 : 0);
  const bob = phase % 2 === 0 ? 0 : 3;
  const st = phase === 0 ? -5 : (phase === 2 ? 5 : 0);
  g.translate(62, 118); g.rotate(tilt); g.translate(-62, -118);

  // Cuernos largos retorcidos
  R(g, 52, 4 + bob, 8, 24, PAL.hornD);
  R(g, 45, 0 + bob, 8, 12, PAL.hornBlood);
  R(g, 64, 6 + bob, 8, 22, PAL.hornBlood);
  R(g, 70, 2 + bob, 8, 10, PAL.hornD);

  // Cabeza con dos clavos metálicos
  R(g, 52, 24 + bob, 28, 28, PAL.outline);
  R(g, 56, 28 + bob, 20, 20, PAL.hornL);
  R(g, 64, 37 + bob, 12, 10, PAL.hornBlood);
  R(g, 74, 28 + bob, 16, 3, PAL.hornNail);
  R(g, 88, 26 + bob, 3, 7, PAL.hornNail);
  R(g, 74, 35 + bob, 13, 3, PAL.hornNail);
  R(g, 85, 33 + bob, 3, 7, PAL.hornNail);

  // Piernas largas enraizadas
  R(g, 41 - st, 72 + bob, 15, 42, PAL.outline);
  R(g, 44 - st, 75 + bob, 9, 36, PAL.hornD);
  R(g, 32 - st, 110 + bob, 28, 7, PAL.hornBlood);

  R(g, 65 + st, 72 + bob, 15, 42, PAL.outline);
  R(g, 68 + st, 75 + bob, 9, 36, PAL.hornM);
  R(g, 59 + st, 110 + bob, 28, 7, PAL.hornD);

  R(g, 38, 42 + bob, 40, 36, PAL.outline);
  R(g, 42, 46 + bob, 32, 26, PAL.hornM);
  R(g, 44, 46 + bob, 15, 22, PAL.hornL);
  R(g, 38, 66 + bob, 40, 16, PAL.hornCloth);

  R(g, 25 + st, 46 + bob, 14, 52, PAL.outline);
  R(g, 28 + st, 49 + bob, 8, 43, PAL.hornBlood);
  R(g, 19 + st, 86 + bob, 16, 7, PAL.hornD);

  R(g, 75 - st, 46 + bob, 14, 54, PAL.outline);
  R(g, 78 - st, 49 + bob, 8, 45, PAL.hornL);
  R(g, 78 - st, 92 + bob, 16, 8, PAL.hornD);
  g.restore();
}

export function buildAllSprites() {
  const player = {};
  for (const dir of DIRS_8) {
    player[dir] = { idle: [], walk: [], run: [], tired: [] };
    for (let p = 0; p < 2; p++) {
      const [ci, gi] = makeCanvas(); drawPlayer124(gi, dir, "idle", p); player[dir].idle.push(ci);
      const [ct, gt] = makeCanvas(); drawPlayer124(gt, dir, "tired", p); player[dir].tired.push(ct);
    }
    for (let p = 0; p < 4; p++) {
      const [cw, gw] = makeCanvas(); drawPlayer124(gw, dir, "walk", p); player[dir].walk.push(cw);
      const [cr, gr] = makeCanvas(); drawPlayer124(gr, dir, "run", p); player[dir].run.push(cr);
    }
  }

  const classic = { sleep: null };
  const [cs, gs] = makeCanvas(); drawClassicZombie124(gs, "right", 0, true); classic.sleep = cs;
  for (const dir of DIRS_8) {
    classic[dir] = [];
    for (let p = 0; p < 4; p++) {
      const [c, g] = makeCanvas(); drawClassicZombie124(g, dir, p, false); classic[dir].push(c);
    }
  }

  const buildSpec = (fn) => {
    const b = { left: [], right: [] };
    for (let p = 0; p < 4; p++) {
      const [cl, gl] = makeCanvas(); fn(gl, true, p); b.left.push(cl);
      const [cr, gr] = makeCanvas(); fn(gr, false, p); b.right.push(cr);
    }
    return b;
  };

  return {
    player,
    classic,
    hulk: buildSpec(drawHulk124),
    flayed: buildSpec(drawFlayed124),
    crawler: buildSpec(drawCrawler124),
    horned: buildSpec(drawHorned124)
  };
}
