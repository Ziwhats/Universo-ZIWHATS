// A-Z · Prototipo inicial: Mapa pixel-art en 3ra persona (una calle, un jugador, paleta fría, sprite 64x64)

const VIEW_W = 640;
const VIEW_H = 360;
const WORLD_W = 1920; // Una avenida recta larga (3 pantallas)
const SPRITE_SIZE = 64;

// Límites verticales de la calle (perspectiva 3/4 RPG)
const NORTH_FACADE_BOTTOM = 132; // Base de edificios / fachadas
const NORTH_CURB_Y = 184;        // Borde norte de la vereda
const SOUTH_CURB_Y = 296;        // Borde sur de la pista
const SOUTH_PARAPET_Y = 336;     // Borde sur de la vereda inferior

// Área caminable para el centro de los pies del jugador
const WALK_MIN_X = 24;
const WALK_MAX_X = WORLD_W - 24;
const WALK_MIN_Y = NORTH_FACADE_BOTTOM + 6;
const WALK_MAX_Y = SOUTH_PARAPET_Y - 6;

const PALETTE = {
  outline: "#0b111a",
  // Cielo y bruma fría
  skyTop: "#0a111b",
  skyMid: "#111c2b",
  skyLow: "#1b2c40",
  // Fachadas frías
  wallDark: "#1c2736",
  wallMid: "#263547",
  wallLight: "#33465c",
  wallAlt: "#223040",
  wallTrim: "#3f556e",
  wallShadow: "#141d29",
  shutterDark: "#15202c",
  shutterMid: "#223142",
  shutterHi: "#314459",
  windowFrame: "#101822",
  windowGlass: "#1e3447",
  windowReflect: "#456b87",
  windowGlow: "#6fa6c7",
  // Veredas y concreto
  walkBase: "#3b4c5f",
  walkLight: "#495d73",
  walkDark: "#2d3b4a",
  walkCrack: "#212c38",
  curbTop: "#5a6f85",
  curbFace: "#273341",
  // Pista asfáltica
  roadDark: "#161f2b",
  roadBase: "#1d2836",
  roadLight: "#253344",
  roadSpeck: "#2f4054",
  lanePaint: "#637c94",
  laneFade: "#3d5063",
  puddleDark: "#284158",
  puddleMid: "#3f6380",
  puddleHi: "#7aa4c2",
  // Postes y luz fría
  lampDark: "#101722",
  lampMid: "#233142",
  lampHi: "#3f566e",
  lampBulb: "#e2f4ff",
  lampHalo: "#7ebad9",
  // Personaje 64x64 (paleta fría)
  skinLight: "#cfd6e0",
  skinMid: "#b2bdc9",
  skinShade: "#8896a8",
  hairDark: "#141c28",
  hairMid: "#243347",
  hairHi: "#3c526e",
  jacketHi: "#5685a3",
  jacketMid: "#38607a",
  jacketDark: "#213c4f",
  scarfLight: "#7f9bb2",
  scarfMid: "#536d82",
  scarfDark: "#364959",
  shirt: "#cbd6e2",
  pantsMid: "#263242",
  pantsDark: "#18212c",
  pantsHi: "#38485c",
  bootDark: "#0e151f",
  bootMid: "#1e2938",
  bootHi: "#3c4f66",
  packDark: "#172330",
  packMid: "#2a3e54",
  packHi: "#44627f",
  eye: "#101824",
  eyeGlint: "#d4ebff"
};

const canvas = document.getElementById("az-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

// Pseudo-aleatorio determinista para textura pixel art consistente
function hash2D(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
}

// ---- UTILIDAD DE DIBUJO DE PIXELES ----
function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// ---- GENERADOR DEL SPRITE DEL JUGADOR (64x64) ----
function drawCharacterFrame(g, dir, phase) {
  // phase: 0 = idleA, 1 = idleB, 2 = stepA, 3 = passA, 4 = stepB, 5 = passB
  const isLeft = dir === "left";
  const isSide = dir === "left" || dir === "right";
  const isUp = dir === "up";

  g.save();
  if (isLeft) {
    g.translate(SPRITE_SIZE, 0);
    g.scale(-1, 1);
  }

  let bob = 0;
  let legL = 0;
  let legR = 0;
  let armL = 0;
  let armR = 0;
  let scarfSway = 0;

  if (phase === 1) {
    bob = 1;
    scarfSway = 1;
  } else if (phase === 2) {
    bob = -1;
    legL = -4;
    legR = 4;
    armL = 3;
    armR = -3;
    scarfSway = -1;
  } else if (phase === 3) {
    bob = 0;
    legL = -1;
    legR = 1;
    scarfSway = 0;
  } else if (phase === 4) {
    bob = -1;
    legL = 4;
    legR = -4;
    armL = -3;
    armR = 3;
    scarfSway = 2;
  } else if (phase === 5) {
    bob = 0;
    legL = 1;
    legR = -1;
    scarfSway = 1;
  }

  const cx = 32;
  const footY = 60;
  const by = bob;

  // Coordenadas base pensadas para una silueta RPG 64x64 legible y detallada
  if (!isSide) {
    // --- VISTA FRONTAL (down) O TRASERA (up) ---
    // Piernas y botas (fondo)
    const lx = cx - 9;
    const rx = cx + 2;
    const hipY = 42 + by;

    // Pierna izquierda
    const llLen = 11 + Math.round(legL * 0.45);
    rect(g, lx - 1, hipY - 1, 9, llLen + 7, PALETTE.outline);
    rect(g, lx, hipY, 7, llLen, PALETTE.pantsMid);
    rect(g, lx, hipY, 2, llLen, PALETTE.pantsHi);
    rect(g, lx + 5, hipY, 2, llLen, PALETTE.pantsDark);
    // Rodilla
    rect(g, lx + 1, hipY + Math.floor(llLen * 0.55), 4, 2, PALETTE.pantsDark);
    // Bota izquierda
    const blY = Math.min(footY - 5, hipY + llLen);
    rect(g, lx - 1, blY, 8, 5, PALETTE.bootMid);
    rect(g, lx - 1, blY + 3, 8, 2, PALETTE.bootDark);
    rect(g, lx, blY, 5, 1, PALETTE.bootHi);

    // Pierna derecha
    const rlLen = 11 + Math.round(legR * 0.45);
    rect(g, rx - 1, hipY - 1, 9, rlLen + 7, PALETTE.outline);
    rect(g, rx, hipY, 7, rlLen, PALETTE.pantsMid);
    rect(g, rx + 5, hipY, 2, rlLen, PALETTE.pantsDark);
    rect(g, rx, hipY, 2, rlLen, PALETTE.pantsHi);
    rect(g, rx + 1, hipY + Math.floor(rlLen * 0.55), 4, 2, PALETTE.pantsDark);
    // Bota derecha
    const brY = Math.min(footY - 5, hipY + rlLen);
    rect(g, rx, brY, 8, 5, PALETTE.bootMid);
    rect(g, rx, brY + 3, 8, 2, PALETTE.bootDark);
    rect(g, rx + 2, brY, 5, 1, PALETTE.bootHi);

    // Brazos
    const armY = 26 + by;
    const alOff = Math.round(armL * 0.6);
    const arOff = Math.round(armR * 0.6);
    // Brazo izquierdo
    rect(g, cx - 16, armY + alOff - 1, 8, 17, PALETTE.outline);
    rect(g, cx - 15, armY + alOff, 6, 12, PALETTE.jacketMid);
    rect(g, cx - 15, armY + alOff, 2, 11, PALETTE.jacketHi);
    rect(g, cx - 11, armY + alOff + 8, 2, 4, PALETTE.jacketDark);
    rect(g, cx - 15, armY + alOff + 12, 6, 3, PALETTE.skinMid);
    rect(g, cx - 15, armY + alOff + 14, 6, 1, PALETTE.skinShade);

    // Brazo derecho
    rect(g, cx + 8, armY + arOff - 1, 8, 17, PALETTE.outline);
    rect(g, cx + 9, armY + arOff, 6, 12, PALETTE.jacketMid);
    rect(g, cx + 13, armY + arOff, 2, 11, PALETTE.jacketDark);
    rect(g, cx + 9, armY + arOff, 2, 9, PALETTE.jacketHi);
    rect(g, cx + 9, armY + arOff + 12, 6, 3, PALETTE.skinMid);
    rect(g, cx + 9, armY + arOff + 14, 6, 1, PALETTE.skinShade);

    // Torso (cortavientos frío)
    rect(g, cx - 11, 24 + by, 22, 20, PALETTE.outline);
    rect(g, cx - 10, 25 + by, 20, 18, PALETTE.jacketMid);
    rect(g, cx - 10, 25 + by, 5, 16, PALETTE.jacketHi);
    rect(g, cx + 6, 25 + by, 4, 17, PALETTE.jacketDark);
    // Dobladillo inferior
    rect(g, cx - 10, 41 + by, 20, 2, PALETTE.jacketDark);

    if (!isUp) {
      // Cierre y polera interior
      rect(g, cx - 2, 26 + by, 4, 15, PALETTE.jacketDark);
      rect(g, cx - 1, 26 + by, 2, 15, PALETTE.shirt);
      // Bolsillos
      rect(g, cx - 8, 35 + by, 4, 2, PALETTE.jacketDark);
      rect(g, cx + 4, 35 + by, 4, 2, PALETTE.jacketDark);
    } else {
      // Mochila compacta en la espalda
      rect(g, cx - 9, 25 + by, 18, 16, PALETTE.outline);
      rect(g, cx - 8, 26 + by, 16, 14, PALETTE.packMid);
      rect(g, cx - 8, 26 + by, 16, 3, PALETTE.packHi);
      rect(g, cx - 8, 36 + by, 16, 4, PALETTE.packDark);
      rect(g, cx - 5, 31 + by, 10, 2, PALETTE.packHi);
      // Correas
      rect(g, cx - 10, 25 + by, 2, 9, PALETTE.packDark);
      rect(g, cx + 8, 25 + by, 2, 9, PALETTE.packDark);
    }

    // Bufanda gris-celeste
    rect(g, cx - 10, 22 + by, 20, 5, PALETTE.outline);
    rect(g, cx - 9, 23 + by, 18, 3, PALETTE.scarfMid);
    rect(g, cx - 8, 23 + by, 10, 1, PALETTE.scarfLight);
    rect(g, cx - 9, 25 + by, 18, 1, PALETTE.scarfDark);
    if (!isUp) {
      // Punta de la bufanda cayendo
      rect(g, cx + 2 + scarfSway, 26 + by, 5, 7, PALETTE.outline);
      rect(g, cx + 3 + scarfSway, 26 + by, 3, 6, PALETTE.scarfMid);
      rect(g, cx + 3 + scarfSway, 26 + by, 1, 5, PALETTE.scarfLight);
    } else {
      rect(g, cx - 2 + scarfSway, 26 + by, 4, 5, PALETTE.outline);
      rect(g, cx - 1 + scarfSway, 26 + by, 2, 4, PALETTE.scarfMid);
    }

    // Cabeza (estilo RPG 64x64 proporcionado)
    rect(g, cx - 10, 7 + by, 20, 16, PALETTE.outline);
    rect(g, cx - 11, 9 + by, 22, 12, PALETTE.outline);
    if (!isUp) {
      // Rostro
      rect(g, cx - 9, 11 + by, 18, 11, PALETTE.skinMid);
      rect(g, cx - 9, 11 + by, 14, 7, PALETTE.skinLight);
      rect(g, cx - 8, 20 + by, 16, 2, PALETTE.skinShade);
      // Orejas
      rect(g, cx - 11, 15 + by, 2, 4, PALETTE.skinShade);
      rect(g, cx + 9, 15 + by, 2, 4, PALETTE.skinShade);
      // Ojos expresivos
      rect(g, cx - 6, 15 + by, 3, 4, PALETTE.eye);
      rect(g, cx + 3, 15 + by, 3, 4, PALETTE.eye);
      rect(g, cx - 5, 15 + by, 1, 2, PALETTE.eyeGlint);
      rect(g, cx + 4, 15 + by, 1, 2, PALETTE.eyeGlint);
      // Cejas sutiles
      rect(g, cx - 7, 13 + by, 4, 1, PALETTE.hairDark);
      rect(g, cx + 3, 13 + by, 4, 1, PALETTE.hairDark);
      // Boca neutra
      rect(g, cx - 2, 20 + by, 4, 1, PALETTE.skinShade);
    } else {
      // Parte trasera de la cabeza con cabello completo
      rect(g, cx - 10, 8 + by, 20, 14, PALETTE.hairMid);
      rect(g, cx - 9, 18 + by, 18, 4, PALETTE.hairDark);
      rect(g, cx - 6, 14 + by, 12, 2, PALETTE.hairHi);
    }

    // Cabello superior redondeado (capas y mechones fríos)
    rect(g, cx - 8, 4 + by, 16, 3, PALETTE.outline);
    rect(g, cx - 10, 6 + by, 20, 4, PALETTE.outline);
    rect(g, cx - 7, 5 + by, 14, 2, PALETTE.hairHi);
    rect(g, cx - 9, 6 + by, 18, 5, PALETTE.hairMid);
    rect(g, cx - 8, 7 + by, 12, 2, PALETTE.hairHi);
    rect(g, cx - 10, 9 + by, 3, 6, PALETTE.hairDark);
    rect(g, cx + 7, 9 + by, 3, 6, PALETTE.hairDark);
    if (!isUp) {
      // Flequillo asimétrico
      rect(g, cx - 9, 10 + by, 5, 4, PALETTE.hairMid);
      rect(g, cx - 4, 10 + by, 4, 2, PALETTE.hairMid);
      rect(g, cx + 1, 10 + by, 4, 3, PALETTE.hairDark);
      rect(g, cx + 5, 10 + by, 4, 4, PALETTE.hairMid);
      rect(g, cx - 7, 8 + by, 6, 1, PALETTE.hairHi);
    } else {
      rect(g, cx - 7, 8 + by, 5, 2, PALETTE.hairHi);
      rect(g, cx - 2, 12 + by, 6, 2, PALETTE.hairDark);
      rect(g, cx + 4, 15 + by, 4, 2, PALETTE.hairDark);
      rect(g, cx - 8, 17 + by, 3, 2, PALETTE.hairDark);
    }
  } else {
    // --- VISTA LATERAL (right; left se espejea) ---
    const hipY = 42 + by;

    // Brazo trasero
    rect(g, cx - 4 - armR, 26 + by, 7, 15, PALETTE.outline);
    rect(g, cx - 3 - armR, 27 + by, 5, 11, PALETTE.jacketDark);
    rect(g, cx - 3 - armR, 38 + by, 5, 3, PALETTE.skinShade);

    // Pierna trasera
    rect(g, cx - 5 - Math.round(legR * 0.8), hipY - 1, 8, 17, PALETTE.outline);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY, 6, 11, PALETTE.pantsDark);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY + 11, 8, 5, PALETTE.bootDark);

    // Pierna delantera
    rect(g, cx - 3 + Math.round(legL * 0.8), hipY - 1, 8, 18, PALETTE.outline);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 6, 12, PALETTE.pantsMid);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 2, 11, PALETTE.pantsHi);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 12, 9, 5, PALETTE.bootMid);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 15, 9, 2, PALETTE.bootDark);
    rect(g, cx, hipY + 12, 6, 1, PALETTE.bootHi);

    // Mochila lateral (atrás)
    rect(g, cx - 14, 25 + by, 8, 16, PALETTE.outline);
    rect(g, cx - 13, 26 + by, 6, 14, PALETTE.packMid);
    rect(g, cx - 13, 26 + by, 6, 3, PALETTE.packHi);
    rect(g, cx - 13, 36 + by, 6, 4, PALETTE.packDark);

    // Torso lateral
    rect(g, cx - 8, 24 + by, 16, 20, PALETTE.outline);
    rect(g, cx - 7, 25 + by, 14, 18, PALETTE.jacketMid);
    rect(g, cx + 2, 25 + by, 5, 16, PALETTE.jacketHi);
    rect(g, cx - 7, 25 + by, 4, 17, PALETTE.jacketDark);
    rect(g, cx - 7, 41 + by, 14, 2, PALETTE.jacketDark);

    // Bufanda lateral
    rect(g, cx - 8, 22 + by, 16, 5, PALETTE.outline);
    rect(g, cx - 7, 23 + by, 14, 3, PALETTE.scarfMid);
    rect(g, cx - 6, 23 + by, 9, 1, PALETTE.scarfLight);
    rect(g, cx - 11 - Math.abs(scarfSway), 25 + by, 5, 5, PALETTE.outline);
    rect(g, cx - 10 - Math.abs(scarfSway), 26 + by, 3, 3, PALETTE.scarfMid);

    // Brazo delantero
    rect(g, cx - 4 + armL, 26 + by, 8, 16, PALETTE.outline);
    rect(g, cx - 3 + armL, 27 + by, 6, 11, PALETTE.jacketMid);
    rect(g, cx + 1 + armL, 27 + by, 2, 10, PALETTE.jacketHi);
    rect(g, cx - 3 + armL, 38 + by, 6, 3, PALETTE.skinMid);

    // Cabeza de perfil
    rect(g, cx - 10, 6 + by, 20, 18, PALETTE.outline);
    // Rostro perfil
    rect(g, cx - 4, 11 + by, 13, 12, PALETTE.skinMid);
    rect(g, cx + 1, 11 + by, 8, 7, PALETTE.skinLight);
    rect(g, cx - 4, 20 + by, 12, 3, PALETTE.skinShade);
    // Nariz pixel
    rect(g, cx + 9, 16 + by, 1, 2, PALETTE.skinLight);
    // Ojo perfil
    rect(g, cx + 4, 15 + by, 3, 4, PALETTE.eye);
    rect(g, cx + 6, 15 + by, 1, 2, PALETTE.eyeGlint);
    rect(g, cx + 3, 13 + by, 4, 1, PALETTE.hairDark);
    // Oreja
    rect(g, cx - 4, 15 + by, 2, 4, PALETTE.skinShade);

    // Cabello lateral
    rect(g, cx - 10, 5 + by, 20, 6, PALETTE.outline);
    rect(g, cx - 9, 6 + by, 18, 6, PALETTE.hairMid);
    rect(g, cx - 9, 11 + by, 6, 11, PALETTE.hairDark);
    rect(g, cx - 7, 10 + by, 5, 6, PALETTE.hairMid);
    rect(g, cx - 6, 6 + by, 11, 2, PALETTE.hairHi);
    rect(g, cx + 2, 10 + by, 7, 3, PALETTE.hairMid);
    rect(g, cx + 5, 11 + by, 4, 2, PALETTE.hairDark);
  }

  g.restore();
}

function buildPlayerSprites() {
  const dirs = ["down", "up", "left", "right"];
  const bank = {};
  for (const dir of dirs) {
    bank[dir] = [];
    for (let phase = 0; phase < 6; phase++) {
      const [c, g] = makeCanvas(SPRITE_SIZE, SPRITE_SIZE);
      drawCharacterFrame(g, dir, phase);
      bank[dir].push(c);
    }
  }
  return bank;
}

// ---- GENERACIÓN DE LA CALLE EN PIXEL ART ----
const lampPositions = [110, 410, 710, 1010, 1310, 1610, 1830];
const puddles = [
  { x: 245, y: 218, w: 58, h: 14 },
  { x: 560, y: 256, w: 46, h: 12 },
  { x: 840, y: 212, w: 72, h: 16 },
  { x: 1175, y: 262, w: 62, h: 14 },
  { x: 1485, y: 224, w: 54, h: 13 },
  { x: 1730, y: 258, w: 44, h: 11 }
];

function drawBuildingBlock(g, x, w, roofY, style) {
  const baseColor = style === 0 ? PALETTE.wallMid : (style === 1 ? PALETTE.wallAlt : PALETTE.wallLight);
  const darkColor = style === 2 ? PALETTE.wallMid : PALETTE.wallDark;
  const h = NORTH_FACADE_BOTTOM - roofY;

  // Cuerpo de fachada
  rect(g, x, roofY, w, h, baseColor);
  // Borde vertical derecho en sombra
  rect(g, x + w - 4, roofY, 4, h, darkColor);
  rect(g, x, roofY, 2, h, PALETTE.wallTrim);

  // Cornisa superior
  rect(g, x - 1, roofY - 4, w + 2, 5, PALETTE.wallTrim);
  rect(g, x, roofY + 1, w, 3, PALETTE.wallShadow);

  // Dither / desgaste sutil de pintura húmeda fría
  for (let py = roofY + 6; py < NORTH_FACADE_BOTTOM - 6; py += 2) {
    for (let px = x + 4; px < x + w - 6; px += 2) {
      const n = hash2D(px, py);
      if (n > 0.94) rect(g, px, py, 2, 2, darkColor);
      else if (n < 0.03) rect(g, px, py, 2, 2, PALETTE.wallTrim);
    }
  }

  // Zócalo oscuro en la base
  rect(g, x, NORTH_FACADE_BOTTOM - 12, w, 12, darkColor);
  rect(g, x, NORTH_FACADE_BOTTOM - 13, w, 1, PALETTE.wallShadow);

  // Ventanas superiores (2 pisos visibles)
  const cols = Math.max(2, Math.floor((w - 24) / 36));
  const gap = Math.floor((w - cols * 22) / (cols + 1));
  for (let c = 0; c < cols; c++) {
    const wx = x + gap + c * (22 + gap);
    const wy = roofY + 16;
    if (wy + 26 < NORTH_FACADE_BOTTOM - 46) {
      const lit = hash2D(wx, wy) > 0.72;
      rect(g, wx - 2, wy - 2, 26, 26, PALETTE.wallShadow);
      rect(g, wx, wy, 22, 22, PALETTE.windowFrame);
      rect(g, wx + 2, wy + 2, 18, 18, lit ? "#2b4d63" : PALETTE.windowGlass);
      // Reflejo diagonal frío
      rect(g, wx + 4, wy + 3, 5, 2, lit ? PALETTE.windowGlow : PALETTE.windowReflect);
      rect(g, wx + 3, wy + 6, 3, 4, lit ? "#4f83a3" : PALETTE.windowReflect);
      // Cruz de marco
      rect(g, wx + 10, wy + 2, 2, 18, PALETTE.windowFrame);
      rect(g, wx + 2, wy + 11, 18, 2, PALETTE.windowFrame);
      // Repisa
      rect(g, wx - 3, wy + 22, 28, 3, PALETTE.wallTrim);
    }
  }

  // Planta baja: persiana metálica enrollada o puerta fría
  const doorX = x + 16;
  const shutterX = x + 54;
  // Puerta de ingreso
  rect(g, doorX - 2, NORTH_FACADE_BOTTOM - 38, 24, 38, PALETTE.wallShadow);
  rect(g, doorX, NORTH_FACADE_BOTTOM - 36, 20, 36, PALETTE.shutterDark);
  rect(g, doorX + 2, NORTH_FACADE_BOTTOM - 33, 16, 14, PALETTE.windowGlass);
  rect(g, doorX + 4, NORTH_FACADE_BOTTOM - 31, 4, 8, PALETTE.windowReflect);
  rect(g, doorX + 15, NORTH_FACADE_BOTTOM - 17, 2, 2, PALETTE.wallTrim);

  // Cortina metálica enrollada si entra
  if (shutterX + 54 < x + w - 10) {
    const sw = Math.min(82, x + w - shutterX - 16);
    rect(g, shutterX - 2, NORTH_FACADE_BOTTOM - 40, sw + 4, 40, PALETTE.wallShadow);
    rect(g, shutterX, NORTH_FACADE_BOTTOM - 38, sw, 38, PALETTE.shutterMid);
    for (let sy = NORTH_FACADE_BOTTOM - 36; sy < NORTH_FACADE_BOTTOM - 2; sy += 4) {
      rect(g, shutterX, sy, sw, 1, PALETTE.shutterDark);
      rect(g, shutterX, sy + 1, sw, 1, PALETTE.shutterHi);
    }
    // Toldo metálico oscuro
    rect(g, shutterX - 4, NORTH_FACADE_BOTTOM - 44, sw + 8, 5, "#192636");
    rect(g, shutterX - 4, NORTH_FACADE_BOTTOM - 40, sw + 8, 2, "#354b63");
  }

  // Tubo de desagüe lateral
  rect(g, x + w - 9, roofY + 2, 3, h - 2, "#192431");
  rect(g, x + w - 8, roofY + 2, 1, h - 2, "#384e66");

  // Sombra proyectada por la fachada sobre la vereda
  rect(g, x, NORTH_FACADE_BOTTOM, w, 6, "rgba(10, 16, 25, 0.45)");
}

function buildStreetLayer() {
  const [c, g] = makeCanvas(WORLD_W, VIEW_H);

  // 1. Cielo nublado limeño en bandas frías
  rect(g, 0, 0, WORLD_W, 40, PALETTE.skyTop);
  rect(g, 0, 40, WORLD_W, 44, PALETTE.skyMid);
  rect(g, 0, 84, WORLD_W, 56, PALETTE.skyLow);
  // Nubes bajas sutiles en pixel art
  for (let cx = 0; cx < WORLD_W; cx += 64) {
    const h = 10 + Math.floor(hash2D(cx, 1) * 18);
    rect(g, cx, 50 + (cx % 128 === 0 ? 4 : -4), 76, h, "rgba(46, 70, 96, 0.28)");
  }

  // 2. Siluetas lejanas entre edificios
  for (let bx = 0; bx < WORLD_W; bx += 96) {
    const bh = 28 + Math.floor(hash2D(bx, 9) * 32);
    rect(g, bx, NORTH_FACADE_BOTTOM - 88 - bh, 80, 90 + bh, "#14202e");
  }

  // 3. Fachadas a lo largo del lado norte
  const buildings = [
    { x: 0, w: 170, roof: 24, style: 0 },
    { x: 170, w: 150, roof: 38, style: 1 },
    { x: 320, w: 200, roof: 16, style: 2 },
    { x: 520, w: 140, roof: 34, style: 0 },
    { x: 660, w: 190, roof: 20, style: 1 },
    { x: 850, w: 160, roof: 36, style: 2 },
    { x: 1010, w: 210, roof: 18, style: 0 },
    { x: 1220, w: 150, roof: 32, style: 1 },
    { x: 1370, w: 180, roof: 22, style: 2 },
    { x: 1550, w: 190, roof: 30, style: 0 },
    { x: 1740, w: 180, roof: 20, style: 1 }
  ];
  buildings.forEach((b) => drawBuildingBlock(g, b.x, b.w, b.roof, b.style));

  // Cables aéreos finos cruzando en perspectiva
  for (let i = 0; i < lampPositions.length - 1; i++) {
    const x1 = lampPositions[i];
    const x2 = lampPositions[i + 1];
    for (let t = 0; t <= 40; t++) {
      const f = t / 40;
      const wx = x1 + (x2 - x1) * f;
      const sag = Math.sin(f * Math.PI) * 10;
      rect(g, wx, 96 + sag, 2, 1, "#121b26");
      rect(g, wx, 102 + sag * 0.75, 2, 1, "#16212e");
    }
  }

  // 4. Vereda norte (baldosas frías con grietas)
  rect(g, 0, NORTH_FACADE_BOTTOM, WORLD_W, NORTH_CURB_Y - NORTH_FACADE_BOTTOM, PALETTE.walkBase);
  for (let y = NORTH_FACADE_BOTTOM; y < NORTH_CURB_Y; y += 16) {
    rect(g, 0, y, WORLD_W, 1, PALETTE.walkDark);
    for (let x = 0; x < WORLD_W; x += 32) {
      const off = ((y - NORTH_FACADE_BOTTOM) / 16) % 2 === 0 ? 0 : 16;
      const tx = x + off;
      rect(g, tx, y, 1, 16, PALETTE.walkDark);
      const n = hash2D(tx, y);
      if (n > 0.76) rect(g, tx + 2, y + 2, 26, 12, PALETTE.walkLight);
      else if (n < 0.2) rect(g, tx + 4, y + 6, 10, 1, PALETTE.walkCrack);
      if (n > 0.88) rect(g, tx + 10, y + 3, 2, 2, PALETTE.puddleDark);
    }
  }
  // Sardinel / borde de la vereda norte
  rect(g, 0, NORTH_CURB_Y - 3, WORLD_W, 3, PALETTE.curbTop);
  rect(g, 0, NORTH_CURB_Y, WORLD_W, 6, PALETTE.curbFace);
  // Alcantarillas / rejillas junto al borde
  for (let gx = 195; gx < WORLD_W; gx += 460) {
    rect(g, gx, NORTH_CURB_Y + 7, 26, 8, PALETTE.outline);
    for (let s = 2; s < 24; s += 4) {
      rect(g, gx + s, NORTH_CURB_Y + 8, 2, 6, PALETTE.curbFace);
    }
  }

  // 5. Pista asfáltica fría
  const roadTop = NORTH_CURB_Y + 6;
  rect(g, 0, roadTop, WORLD_W, SOUTH_CURB_Y - roadTop, PALETTE.roadBase);
  // Bandas sutiles de desgaste vehicular
  rect(g, 0, roadTop + 14, WORLD_W, 12, PALETTE.roadDark);
  rect(g, 0, roadTop + 44, WORLD_W, 2, PALETTE.roadDark);
  rect(g, 0, SOUTH_CURB_Y - 26, WORLD_W, 12, PALETTE.roadDark);

  // Grano pixelado sutil del asfalto
  for (let y = roadTop; y < SOUTH_CURB_Y; y += 2) {
    for (let x = 0; x < WORLD_W; x += 4) {
      const n = hash2D(x, y);
      if (n > 0.94) rect(g, x, y, 2, 2, PALETTE.roadSpeck);
      else if (n < 0.05) rect(g, x, y, 2, 2, PALETTE.roadDark);
    }
  }

  // Grietas finas en la pista
  for (let kx = 80; kx < WORLD_W; kx += 240) {
    let cx = kx;
    let cy = roadTop + 16 + Math.floor(hash2D(kx, 3) * 60);
    for (let s = 0; s < 10; s++) {
      rect(g, cx, cy, 3, 1, PALETTE.outline);
      cx += 4;
      cy += hash2D(cx, cy) > 0.5 ? 2 : -1;
    }
  }

  // Línea central discontinua desgastada
  const centerY = Math.round((roadTop + SOUTH_CURB_Y) / 2) - 2;
  for (let lx = 20; lx < WORLD_W; lx += 76) {
    rect(g, lx, centerY, 44, 4, PALETTE.lanePaint);
    rect(g, lx, centerY + 3, 44, 1, PALETTE.laneFade);
    // Desgaste pixelado
    rect(g, lx + 12, centerY, 4, 2, PALETTE.roadBase);
    rect(g, lx + 30, centerY + 2, 6, 2, PALETTE.roadBase);
  }

  // Charcos fríos reflectantes (silueta escalonada orgánica)
  puddles.forEach((p) => {
    const ry = Math.max(4, Math.floor(p.h / 2));
    const rx = Math.floor(p.w / 2);
    const pcx = p.x + rx;
    const pcy = p.y + ry;
    for (let dy = -ry; dy <= ry; dy += 2) {
      const t = dy / ry;
      const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
      if (span <= 2) continue;
      const jitter = Math.round((hash2D(pcx, pcy + dy) - 0.5) * 6);
      rect(g, pcx - span + jitter, pcy + dy, span * 2, 2, PALETTE.puddleDark);
      if (Math.abs(dy) <= ry - 2 && span > 6) {
        rect(g, pcx - span + 4 + jitter, pcy + dy, (span - 4) * 2, 2, PALETTE.puddleMid);
      }
    }
    rect(g, pcx - Math.floor(rx * 0.5), pcy - Math.floor(ry * 0.45), Math.floor(rx * 0.72), 2, PALETTE.puddleHi);
    rect(g, pcx + 4, pcy + 2, Math.floor(rx * 0.28), 1, PALETTE.puddleHi);
  });

  // 6. Vereda sur y muro bajo
  rect(g, 0, SOUTH_CURB_Y, WORLD_W, 3, PALETTE.curbTop);
  rect(g, 0, SOUTH_CURB_Y + 3, WORLD_W, SOUTH_PARAPET_Y - SOUTH_CURB_Y - 3, PALETTE.walkBase);
  for (let y = SOUTH_CURB_Y + 3; y < SOUTH_PARAPET_Y; y += 16) {
    rect(g, 0, y, WORLD_W, 1, PALETTE.walkDark);
    for (let x = 0; x < WORLD_W; x += 32) {
      rect(g, x, y, 1, 16, PALETTE.walkDark);
      if (hash2D(x, y + 77) > 0.72) rect(g, x + 2, y + 2, 26, 12, PALETTE.walkLight);
    }
  }
  // Borde inferior / parapeto oscuro
  rect(g, 0, SOUTH_PARAPET_Y, WORLD_W, 4, PALETTE.curbTop);
  rect(g, 0, SOUTH_PARAPET_Y + 4, WORLD_W, VIEW_H - SOUTH_PARAPET_Y - 4, "#0d1520");
  for (let rx = 0; rx < WORLD_W; rx += 40) {
    rect(g, rx, SOUTH_PARAPET_Y + 4, 2, 16, "#1a2838");
  }

  // 7. Pozos de luz fría sobre vereda y asfalto (bajo cada poste)
  lampPositions.forEach((lx) => {
    const gPool = g.createRadialGradient(lx, NORTH_CURB_Y + 8, 8, lx, NORTH_CURB_Y + 8, 118);
    gPool.addColorStop(0, "rgba(130, 196, 232, 0.24)");
    gPool.addColorStop(0.55, "rgba(86, 146, 186, 0.09)");
    gPool.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.fillStyle = gPool;
    g.fillRect(lx - 120, NORTH_FACADE_BOTTOM - 10, 240, 190);
  });

  // Sombras suaves en los extremos de la avenida (cierran el mapa con niebla)
  const fogL = g.createLinearGradient(0, 0, 72, 0);
  fogL.addColorStop(0, "rgba(8, 13, 21, 0.92)");
  fogL.addColorStop(1, "rgba(8, 13, 21, 0)");
  g.fillStyle = fogL;
  g.fillRect(0, 0, 72, VIEW_H);

  const fogR = g.createLinearGradient(WORLD_W - 72, 0, WORLD_W, 0);
  fogR.addColorStop(0, "rgba(8, 13, 21, 0)");
  fogR.addColorStop(1, "rgba(8, 13, 21, 0.92)");
  g.fillStyle = fogR;
  g.fillRect(WORLD_W - 72, 0, 72, VIEW_H);

  return c;
}

function drawLampPost(g, x, baseY) {
  const topY = baseY - 98;
  // Base
  rect(g, x - 5, baseY - 6, 10, 6, PALETTE.lampDark);
  rect(g, x - 4, baseY - 5, 8, 4, PALETTE.lampMid);
  // Poste vertical
  rect(g, x - 2, topY, 4, 93, PALETTE.lampDark);
  rect(g, x - 1, topY, 2, 92, PALETTE.lampMid);
  rect(g, x, topY, 1, 90, PALETTE.lampHi);
  // Brazo hacia la pista
  rect(g, x - 2, topY - 2, 18, 4, PALETTE.lampDark);
  rect(g, x - 1, topY - 1, 16, 2, PALETTE.lampMid);
  // Luminaria fría
  rect(g, x + 10, topY + 2, 10, 4, PALETTE.lampDark);
  rect(g, x + 11, topY + 5, 8, 3, PALETTE.lampBulb);

  // Halo suave en pixel art
  const halo = g.createRadialGradient(x + 15, topY + 8, 2, x + 15, topY + 8, 56);
  halo.addColorStop(0, "rgba(218, 244, 255, 0.42)");
  halo.addColorStop(0.35, "rgba(126, 186, 217, 0.16)");
  halo.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = halo;
  g.fillRect(x - 42, topY - 46, 114, 114);
}

// ---- ESTADO DEL JUGADOR Y AMBIENTE ----
const playerSprites = buildPlayerSprites();
const streetCanvas = buildStreetLayer();

const player = {
  x: 280,
  y: 232,
  dir: "right",
  moving: false,
  walkTime: 0,
  idleTime: 0,
  speedWalk: 112,
  speedRun: 186
};

let camX = 0;

// Garúa fría sutil (llovizna fina limeña)
const drizzle = Array.from({ length: 68 }, () => ({
  x: Math.random() * VIEW_W,
  y: Math.random() * VIEW_H,
  len: 5 + Math.floor(Math.random() * 6),
  spd: 145 + Math.random() * 75,
  alpha: 0.12 + Math.random() * 0.14
}));

// Niebla fría rasante
const mistBands = Array.from({ length: 6 }, (_, i) => ({
  x: i * 140,
  y: 162 + (i % 3) * 58,
  w: 170 + (i % 2) * 50,
  h: 22,
  spd: 9 + (i % 3) * 4
}));

// ---- CONTROLES ----
const keys = new Set();
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d", "shift"].includes(k)) {
    e.preventDefault();
  }
  keys.add(k);
});
window.addEventListener("keyup", (e) => {
  keys.delete(e.key.toLowerCase());
});
window.addEventListener("blur", () => keys.clear());

// Volver al portal con transición coherente
const backBtn = document.getElementById("az-back-btn");
if (backBtn) {
  backBtn.addEventListener("click", () => {
    try { sessionStorage.setItem("ziwhats_crt_boot", "return"); } catch {}
  });
}

// ---- ACTUALIZACIÓN ----
function update(dt) {
  let mx = 0;
  let my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;

  const running = keys.has("shift");
  player.moving = mx !== 0 || my !== 0;

  if (player.moving) {
    // Normalizar diagonal
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;

    const spd = running ? player.speedRun : player.speedWalk;
    player.x = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, player.x + mx * spd * dt));
    player.y = Math.max(WALK_MIN_Y, Math.min(WALK_MAX_Y, player.y + my * spd * dt));

    if (Math.abs(mx) >= Math.abs(my)) {
      player.dir = mx < 0 ? "left" : "right";
    } else {
      player.dir = my < 0 ? "up" : "down";
    }
    player.walkTime += dt * (running ? 11 : 7.5);
  } else {
    player.idleTime += dt;
    player.walkTime = 0;
  }

  // Cámara suave horizontal ajustada a la avenida
  const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W * 0.5));
  camX += (targetCamX - camX) * Math.min(1, dt * 8);

  // Actualizar garúa y niebla
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    d.x -= d.spd * 0.14 * dt;
    d.y += d.spd * dt;
    if (d.y > VIEW_H + 10) {
      d.y = -10;
      d.x = Math.random() * (VIEW_W + 40);
    }
    if (d.x < -10) d.x = VIEW_W + 10;
  }

  for (let i = 0; i < mistBands.length; i++) {
    const m = mistBands[i];
    m.x -= m.spd * dt;
    if (m.x + m.w < -40) m.x = VIEW_W + 30;
  }
}

// ---- RENDERIZADO ----
function render(now) {
  const cx = Math.round(camX);
  const px = Math.round(player.x - cx);
  const py = Math.round(player.y);

  // Capa base: calle pixel art
  ctx.drawImage(streetCanvas, cx, 0, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

  // Brillo animado sutil en charcos visibles
  const shimmer = Math.floor(now / 380) % 2;
  for (let i = 0; i < puddles.length; i++) {
    const p = puddles[i];
    const sx = p.x - cx;
    if (sx + p.w < 0 || sx > VIEW_W) continue;
    rect(ctx, sx + 10 + shimmer * 8, p.y + 6, 10, 1, "rgba(170, 214, 240, 0.35)");
  }

  // Lista ordenada por Y para que el jugador pase por delante/detrás de postes
  const drawList = [];
  for (let i = 0; i < lampPositions.length; i++) {
    const lx = lampPositions[i];
    if (lx < cx - 80 || lx > cx + VIEW_W + 80) continue;
    drawList.push({
      y: NORTH_CURB_Y,
      draw: () => drawLampPost(ctx, Math.round(lx - cx), NORTH_CURB_Y)
    });
  }

  drawList.push({
    y: py,
    draw: () => {
      // Sombra en los pies
      ctx.fillStyle = "rgba(6, 11, 18, 0.48)";
      ctx.fillRect(px - 12, py - 3, 24, 5);
      ctx.fillRect(px - 9, py - 4, 18, 7);

      // Reflejo leve si pisa un charco
      for (let i = 0; i < puddles.length; i++) {
        const p = puddles[i];
        if (player.x > p.x && player.x < p.x + p.w && player.y > p.y - 4 && player.y < p.y + p.h + 4) {
          ctx.save();
          ctx.globalAlpha = 0.2;
          ctx.translate(px, py + 4);
          ctx.scale(1, -0.35);
          ctx.drawImage(getActiveFrame(), -SPRITE_SIZE / 2, -60);
          ctx.restore();
          break;
        }
      }

      // Sprite 64x64 exacto del jugador
      const sprite = getActiveFrame();
      ctx.drawImage(sprite, px - SPRITE_SIZE / 2, py - 60);
    }
  });

  drawList.sort((a, b) => a.y - b.y);
  for (let i = 0; i < drawList.length; i++) {
    drawList[i].draw();
  }

  // Niebla baja sutil
  for (let i = 0; i < mistBands.length; i++) {
    const m = mistBands[i];
    ctx.fillStyle = "rgba(116, 152, 184, 0.045)";
    ctx.fillRect(Math.round(m.x), m.y, m.w, m.h);
  }

  // Garúa fría pixelada
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    ctx.fillStyle = `rgba(176, 212, 238, ${d.alpha})`;
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
  }

  // Viñeta fría muy leve
  const vig = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 190, VIEW_W / 2, VIEW_H / 2, 390);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(5, 10, 18, 0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function getActiveFrame() {
  const frames = playerSprites[player.dir] || playerSprites.right;
  if (player.moving) {
    const idx = Math.abs(Math.floor(player.walkTime)) % 4;
    return frames[2 + idx] || frames[0];
  }
  const idx = Math.abs(Math.floor(player.idleTime * 1.4)) % 2;
  return frames[idx] || frames[0];
}

// ---- BUCLE PRINCIPAL ----
let lastTs = null;
function loop(now) {
  if (lastTs === null) lastTs = now;
  const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
  lastTs = now;
  update(dt);
  render(now);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
