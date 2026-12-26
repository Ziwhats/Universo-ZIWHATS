// A-Z · Infección zombie en Lima (prototipo avanzado)
// Mapa pixel-art amplio (colores fríos), jugador 64x64 con corte honguito, 8 direcciones guiadas por el mouse,
// arma de 8 balas con cartuchos infinitos (recarga con R), campo de visión nublado tipo foco pequeño y zombies.

const VIEW_W = 640;
const VIEW_H = 360;
const WORLD_W = 2400;
const WORLD_H = 1600;
const SPRITE_SIZE = 64;
const PLAYER_R = 12;
const ZOMBIE_R = 12;

const AZ_ACCESS_KEY = "AZ LIMA";
const MAX_AMMO = 8;
const RELOAD_TIME = 1.1;
const FIRE_COOLDOWN = 0.2;

// Campo de visión pequeño alrededor del jugador
const VISION_CLEAR_R = 88;
const VISION_FADE_R = 156;
const VISION_VISIBLE_R = 152; // Fuera de este radio NO se dibujan zombies
const ZOMBIE_SPAWN_MIN_R = 168;
const ZOMBIE_SPAWN_MAX_R = 204;

const DIRS_8 = [
  "right",
  "down_right",
  "down",
  "down_left",
  "left",
  "up_left",
  "up",
  "up_right"
];

const PAL = {
  outline: "#090f17",
  // Cielo / vacío frío
  void: "#0b121c",
  // Asfalto
  roadDark: "#151e2a",
  roadBase: "#1d2836",
  roadSpeck: "#2b3b4e",
  lane: "#607991",
  laneFade: "#3b4e61",
  crosswalk: "#587087",
  // Veredas y plazas
  walkBase: "#38495c",
  walkLight: "#455970",
  walkDark: "#2a3747",
  walkCrack: "#1e2733",
  curbTop: "#5a7087",
  curbFace: "#232f3d",
  plazaTile: "#3e5166",
  plazaAlt: "#314154",
  // Edificios fríos
  roofDark: "#17202b",
  roofMid: "#202c3b",
  roofEdge: "#34485f",
  wallDark: "#1b2634",
  wallMid: "#253446",
  wallLight: "#314358",
  wallTrim: "#3f556e",
  shutterDark: "#141e29",
  shutterMid: "#213041",
  shutterHi: "#32465c",
  winFrame: "#0e1620",
  winGlass: "#1e3447",
  winGlow: "#659bbd",
  winRefl: "#3e627d",
  // Charcos y postes
  puddleDark: "#263f54",
  puddleMid: "#3c607d",
  puddleHi: "#7ca8c7",
  lampDark: "#101722",
  lampMid: "#243344",
  lampHi: "#425b75",
  lampBulb: "#dcf2ff",
  // Jugador (corte honguito, paleta fría)
  skinLight: "#d1d8e2",
  skinMid: "#b2bdc9",
  skinShade: "#8694a6",
  hairDark: "#121a24",
  hairMid: "#213042",
  hairHi: "#3c5470",
  jacketHi: "#5a8aa8",
  jacketMid: "#39617c",
  jacketDark: "#203b4e",
  scarfLight: "#87a4ba",
  scarfMid: "#536e84",
  scarfDark: "#324554",
  shirt: "#ccd7e2",
  pantsMid: "#263242",
  pantsDark: "#17202c",
  pantsHi: "#38495e",
  bootDark: "#0e151f",
  bootMid: "#1e2938",
  bootHi: "#3f536b",
  packDark: "#16212e",
  packMid: "#283c52",
  packHi: "#43607d",
  gunDark: "#111822",
  gunMid: "#334155",
  gunHi: "#94a3b8",
  eye: "#0f1722",
  eyeGlint: "#d4ebff",
  // Zombies (paleta fría pálida/verdosa)
  zSkinLight: "#87a189",
  zSkinMid: "#668068",
  zSkinDark: "#455947",
  zClothMid: "#2d3847",
  zClothDark: "#1b232e",
  zClothHi: "#435266",
  zPantsMid: "#1f2630",
  zPantsDark: "#131820",
  zStain: "#4d232b",
  zEye: "#e2f5b0"
};

// ---- DOM ----
const canvas = document.getElementById("az-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const elStatus = document.getElementById("az-status");
const elHpFill = document.getElementById("az-hp-fill");
const elKills = document.getElementById("az-kills");
const elAmmo = document.getElementById("az-ammo");
const elShells = document.getElementById("az-shells");
const elAmmoCount = document.getElementById("az-ammo-count");
const elReloadTag = document.getElementById("az-reload-tag");
const elHint = document.getElementById("az-hud-hint");
const elGate = document.getElementById("az-gate");
const elGateForm = document.getElementById("az-gate-form");
const elGateInput = document.getElementById("az-gate-input");
const elGateErr = document.getElementById("az-gate-err");
const elGameOver = document.getElementById("az-gameover");
const elGoStats = document.getElementById("az-go-stats");
const elRetryBtn = document.getElementById("az-retry-btn");
const elBackBtn = document.getElementById("az-back-btn");

// ---- UTILIDADES ----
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

function rect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function angleToDir8(rad) {
  const deg = (rad * 180) / Math.PI;
  const norm = ((deg % 360) + 360) % 360;
  const idx = Math.round(norm / 45) % 8;
  return DIRS_8[idx];
}

// ---- SFX PROCEDURALES (Web Audio) ----
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function playGunshot() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  // Ruido corto de disparo seco
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.14), audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.22));
  }
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filt = audioCtx.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.setValueAtTime(1150, t);
  filt.frequency.exponentialRampToValueAtTime(240, t + 0.12);
  filt.Q.value = 0.7;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.28, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  src.connect(filt).connect(gain).connect(audioCtx.destination);
  src.start(t);

  // Golpe grave
  const osc = audioCtx.createOscillator();
  const og = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(155, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
  og.gain.setValueAtTime(0.24, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
  osc.connect(og).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.1);
}

function playDryClick() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(920, t);
  osc.frequency.exponentialRampToValueAtTime(340, t + 0.035);
  g.gain.setValueAtTime(0.08, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.04);
}

function playReloadSfx() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  [0, 0.34, 0.72].forEach((off, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(i === 2 ? 620 : 380 + i * 90, t + off);
    osc.frequency.exponentialRampToValueAtTime(i === 2 ? 920 : 180, t + off + 0.07);
    g.gain.setValueAtTime(0.06, t + off);
    g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.08);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t + off);
    osc.stop(t + off + 0.085);
  });
}

function playHitSfx(killed = false) {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(killed ? 190 : 280, t);
  osc.frequency.exponentialRampToValueAtTime(killed ? 52 : 110, t + (killed ? 0.14 : 0.07));
  g.gain.setValueAtTime(killed ? 0.16 : 0.1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (killed ? 0.15 : 0.08));
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.16);
}

function playPlayerHurtSfx() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  g.gain.setValueAtTime(0.14, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.2);
}

// ---- MAPA PARCIALMENTE GRANDE (DISTRITO FRÍO DE LIMA, 2400x1600) ----
// Avenidas horizontales: y ∈ [360..540] y [1040..1220]
// Calles verticales: x ∈ [280..460], [1110..1290], [1940..2120]
const H_ROADS = [
  { y: 360, h: 180 },
  { y: 1040, h: 180 }
];
const V_ROADS = [
  { x: 280, w: 180 },
  { x: 1110, w: 180 },
  { x: 1940, w: 180 }
];

// Bloques de edificios con colisión sólida (dejan amplias veredas alrededor)
const BUILDINGS = [
  // Fila norte
  { x: 0, y: 0, w: 232, h: 312, style: 0 },
  { x: 508, y: 0, w: 554, h: 312, style: 1 },
  { x: 1338, y: 0, w: 554, h: 312, style: 2 },
  { x: 2168, y: 0, w: 232, h: 312, style: 0 },
  // Fila central (las manzanas rodeadas de calle!)
  { x: 0, y: 588, w: 232, h: 404, style: 1 },
  { x: 508, y: 588, w: 260, h: 200, style: 2 },
  { x: 856, y: 588, w: 206, h: 404, style: 0 },
  { x: 1338, y: 588, w: 224, h: 404, style: 1 },
  { x: 1644, y: 780, w: 248, h: 212, style: 2 },
  { x: 2168, y: 588, w: 232, h: 404, style: 1 },
  // Fila sur
  { x: 0, y: 1268, w: 232, h: 332, style: 2 },
  { x: 508, y: 1268, w: 554, h: 332, style: 0 },
  { x: 1338, y: 1268, w: 554, h: 332, style: 1 },
  { x: 2168, y: 1268, w: 232, h: 332, style: 2 }
];

// Postes de luz fría en las esquinas de las intersecciones
const LAMP_POSTS = [];
H_ROADS.forEach((hr) => {
  V_ROADS.forEach((vr) => {
    LAMP_POSTS.push({ x: vr.x - 16, y: hr.y - 14 });
    LAMP_POSTS.push({ x: vr.x + vr.w + 16, y: hr.y + hr.h + 14 });
  });
});
// Postes adicionales en tramos largos
[780, 1610].forEach((lx) => {
  LAMP_POSTS.push({ x: lx, y: 344 });
  LAMP_POSTS.push({ x: lx, y: 1024 });
});

// Charcos fríos distribuidos en pistas
const PUDDLES = [
  { x: 640, y: 420, w: 56, h: 16 },
  { x: 960, y: 478, w: 48, h: 14 },
  { x: 1170, y: 760, w: 60, h: 18 },
  { x: 1200, y: 210, w: 52, h: 14 },
  { x: 1520, y: 446, w: 62, h: 16 },
  { x: 1760, y: 1098, w: 54, h: 15 },
  { x: 350, y: 780, w: 50, h: 15 },
  { x: 760, y: 1126, w: 58, h: 16 },
  { x: 2010, y: 720, w: 52, h: 15 },
  { x: 1400, y: 1152, w: 48, h: 13 }
];

function pointHitsWall(x, y, r = PLAYER_R) {
  if (x - r < 8 || x + r > WORLD_W - 8 || y - r < 8 || y + r > WORLD_H - 8) return true;
  for (let i = 0; i < BUILDINGS.length; i++) {
    const b = BUILDINGS[i];
    if (x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h) {
      return true;
    }
  }
  return false;
}

function moveWithCollision(ent, dx, dy, r) {
  const nx = ent.x + dx;
  if (!pointHitsWall(nx, ent.y, r)) ent.x = nx;
  const ny = ent.y + dy;
  if (!pointHitsWall(ent.x, ny, r)) ent.y = ny;
}

// ---- SPRITE GENERATOR: JUGADOR 64x64 CON CORTE HONGUITO (8 DIRECCIONES) ----
function drawBowlCutHair(g, cx, by, dir) {
  const isUp = dir === "up";
  const isUpDiag = dir === "up_left" || dir === "up_right";
  const isSide = dir === "left" || dir === "right";
  const isDownDiag = dir === "down_left" || dir === "down_right";

  // Silueta clásica de corte honguito: domo redondeado ancho + flequillo recto parejo
  if (isSide) {
    // Domo lateral
    rect(g, cx - 10, 4 + by, 18, 3, PAL.outline);
    rect(g, cx - 12, 6 + by, 22, 5, PAL.outline);
    rect(g, cx - 13, 10 + by, 23, 5, PAL.outline);
    // Relleno cabello
    rect(g, cx - 9, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 20, 6, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 21, 4, PAL.hairMid);
    // Nuca curva de hongo (corte recto atrás)
    rect(g, cx - 12, 13 + by, 11, 3, PAL.hairDark);
    rect(g, cx - 12, 11 + by, 5, 4, PAL.hairDark);
    // Flequillo recto en la frente
    rect(g, cx + 2, 12 + by, 8, 2, PAL.hairDark);
    // Brillo en el domo
    rect(g, cx - 7, 7 + by, 12, 2, PAL.hairHi);
    return;
  }

  // Frontal, diagonal o trasero: domo redondeado ancho de hongo
  rect(g, cx - 9, 4 + by, 18, 3, PAL.outline);
  rect(g, cx - 12, 6 + by, 24, 5, PAL.outline);
  rect(g, cx - 13, 9 + by, 26, 6, PAL.outline);

  if (isUp || isUpDiag) {
    // Vista trasera/diagonal trasera: hongo parejo cubriendo la nuca
    rect(g, cx - 8, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 22, 8, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 24, 6, PAL.hairMid);
    // Línea recta inferior del corte honguito
    rect(g, cx - 12, 15 + by, 24, 2, PAL.hairDark);
    rect(g, cx - 11, 16 + by, 22, 2, PAL.outline);
    // Brillo arqueado
    rect(g, cx - 7, 7 + by, 14, 2, PAL.hairHi);
    rect(g, cx - 9, 9 + by, 4, 1, PAL.hairHi);
    rect(g, cx + 5, 9 + by, 4, 1, PAL.hairHi);
  } else {
    // Frente o diagonal frontal: flequillo recto clásico corte honguito!
    rect(g, cx - 8, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 22, 5, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 24, 3, PAL.hairMid);
    // Flequillo recto horizontal parejo
    const shift = isDownDiag ? 2 : 0;
    rect(g, cx - 11 + shift, 12 + by, 22 - (isDownDiag ? 2 : 0), 2, PAL.hairDark);
    // Mechones verticales sutiles de hongo
    rect(g, cx - 5 + shift, 10 + by, 1, 3, PAL.hairDark);
    rect(g, cx + 4 + shift, 10 + by, 1, 3, PAL.hairDark);
    // Laterales envolventes sobre orejas
    rect(g, cx - 12, 12 + by, 3, 4, PAL.hairDark);
    rect(g, cx + 9, 12 + by, 3, 4, PAL.hairDark);
    // Brillo redondeado
    rect(g, cx - 7, 7 + by, 13, 2, PAL.hairHi);
  }
}

function drawCharacter8Dir(g, dir, phase, isZombie = false) {
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  if (mirror) {
    g.translate(SPRITE_SIZE, 0);
    g.scale(-1, 1);
  }

  let bob = 0, legL = 0, legR = 0, armL = 0, armR = 0, scarf = 0;
  if (phase === 1) { bob = 1; scarf = 1; }
  else if (phase === 2) { bob = -1; legL = -4; legR = 4; armL = 3; armR = -3; scarf = -1; }
  else if (phase === 3) { legL = -1; legR = 1; }
  else if (phase === 4) { bob = -1; legL = 4; legR = -4; armL = -3; armR = 3; scarf = 2; }
  else if (phase === 5) { legL = 1; legR = -1; scarf = 1; }

  const cx = 32;
  const footY = 60;
  const by = bob;

  const skinL = isZombie ? PAL.zSkinLight : PAL.skinLight;
  const skinM = isZombie ? PAL.zSkinMid : PAL.skinMid;
  const skinD = isZombie ? PAL.zSkinDark : PAL.skinShade;
  const bodyH = isZombie ? PAL.zClothHi : PAL.jacketHi;
  const bodyM = isZombie ? PAL.zClothMid : PAL.jacketMid;
  const bodyD = isZombie ? PAL.zClothDark : PAL.jacketDark;
  const pantsM = isZombie ? PAL.zPantsMid : PAL.pantsMid;
  const pantsD = isZombie ? PAL.zPantsDark : PAL.pantsDark;
  const pantsH = isZombie ? PAL.zClothMid : PAL.pantsHi;

  const hipY = 42 + by;

  if (!isSide) {
    // Piernas
    const lx = cx - 9;
    const rx = cx + 2;
    const llLen = 11 + Math.round(legL * 0.45);
    const rlLen = 11 + Math.round(legR * 0.45);

    rect(g, lx - 1, hipY - 1, 9, llLen + 7, PAL.outline);
    rect(g, lx, hipY, 7, llLen, pantsM);
    rect(g, lx, hipY, 2, llLen, pantsH);
    rect(g, lx + 5, hipY, 2, llLen, pantsD);
    const blY = Math.min(footY - 5, hipY + llLen);
    rect(g, lx - 1, blY, 8, 5, PAL.bootMid);
    rect(g, lx - 1, blY + 3, 8, 2, PAL.bootDark);
    rect(g, lx, blY, 5, 1, PAL.bootHi);

    rect(g, rx - 1, hipY - 1, 9, rlLen + 7, PAL.outline);
    rect(g, rx, hipY, 7, rlLen, pantsM);
    rect(g, rx + 5, hipY, 2, rlLen, pantsD);
    rect(g, rx, hipY, 2, rlLen, pantsH);
    const brY = Math.min(footY - 5, hipY + rlLen);
    rect(g, rx, brY, 8, 5, PAL.bootMid);
    rect(g, rx, brY + 3, 8, 2, PAL.bootDark);
    rect(g, rx + 2, brY, 5, 1, PAL.bootHi);

    // Brazos
    const armY = 26 + by;
    const alOff = Math.round(armL * 0.6);
    const arOff = Math.round(armR * 0.6);
    if (isZombie) {
      // Brazos extendidos de zombie
      rect(g, cx - 16, armY + alOff, 7, 13, PAL.outline);
      rect(g, cx - 15, armY + alOff + 1, 5, 9, bodyM);
      rect(g, cx - 15, armY + alOff + 9, 5, 4, skinM);
      rect(g, cx + 9, armY + arOff, 7, 13, PAL.outline);
      rect(g, cx + 10, armY + arOff + 1, 5, 9, bodyM);
      rect(g, cx + 10, armY + arOff + 9, 5, 4, skinM);
    } else {
      rect(g, cx - 15, armY + alOff - 1, 7, 16, PAL.outline);
      rect(g, cx - 14, armY + alOff, 5, 11, bodyM);
      rect(g, cx - 14, armY + alOff, 2, 10, bodyH);
      rect(g, cx - 14, armY + alOff + 11, 5, 3, skinM);

      rect(g, cx + 8, armY + arOff - 1, 7, 16, PAL.outline);
      rect(g, cx + 9, armY + arOff, 5, 11, bodyM);
      rect(g, cx + 12, armY + arOff, 2, 10, bodyD);
      rect(g, cx + 9, armY + arOff + 11, 5, 3, skinM);
    }

    // Torso
    rect(g, cx - 11, 24 + by, 22, 20, PAL.outline);
    rect(g, cx - 10, 25 + by, 20, 18, bodyM);
    rect(g, cx - 10, 25 + by, 5, 16, bodyH);
    rect(g, cx + 6, 25 + by, 4, 17, bodyD);
    rect(g, cx - 10, 41 + by, 20, 2, bodyD);

    if (isZombie) {
      // Manchas y desgarros
      rect(g, cx - 6, 30 + by, 5, 4, PAL.zStain);
      rect(g, cx + 2, 34 + by, 4, 6, PAL.zClothDark);
      rect(g, cx - 2, 27 + by, 3, 2, PAL.zStain);
    } else if (!isUp && !isUpDiag) {
      rect(g, cx - 2, 26 + by, 4, 15, bodyD);
      rect(g, cx - 1, 26 + by, 2, 15, PAL.shirt);
      rect(g, cx - 8, 35 + by, 4, 2, bodyD);
      rect(g, cx + 4, 35 + by, 4, 2, bodyD);
    } else {
      // Mochila compacta atrás
      rect(g, cx - 9, 25 + by, 18, 16, PAL.outline);
      rect(g, cx - 8, 26 + by, 16, 14, PAL.packMid);
      rect(g, cx - 8, 26 + by, 16, 3, PAL.packHi);
      rect(g, cx - 8, 36 + by, 16, 4, PAL.packDark);
      rect(g, cx - 5, 31 + by, 10, 2, PAL.packHi);
    }

    if (!isZombie) {
      // Bufanda fría
      rect(g, cx - 10, 22 + by, 20, 5, PAL.outline);
      rect(g, cx - 9, 23 + by, 18, 3, PAL.scarfMid);
      rect(g, cx - 8, 23 + by, 10, 1, PAL.scarfLight);
      rect(g, cx - 9, 25 + by, 18, 1, PAL.scarfDark);
      if (!isUp && !isUpDiag) {
        rect(g, cx + 2 + scarf, 26 + by, 5, 7, PAL.outline);
        rect(g, cx + 3 + scarf, 26 + by, 3, 6, PAL.scarfMid);
        rect(g, cx + 3 + scarf, 26 + by, 1, 5, PAL.scarfLight);
      }
    }

    // Cabeza
    rect(g, cx - 10, 7 + by, 20, 16, PAL.outline);
    rect(g, cx - 11, 9 + by, 22, 12, PAL.outline);

    if (isUp) {
      rect(g, cx - 10, 8 + by, 20, 14, isZombie ? skinD : PAL.hairMid);
    } else {
      // Cara (ligeramente desplazada si es diagonal)
      const fx = isDownDiag ? 2 : (isUpDiag ? 3 : 0);
      rect(g, cx - 9, 12 + by, 18, 10, skinM);
      rect(g, cx - 9, 12 + by, 13, 6, skinL);
      rect(g, cx - 8, 20 + by, 16, 2, skinD);
      if (!isUpDiag) {
        if (isZombie) {
          rect(g, cx - 6 + fx, 15 + by, 3, 3, PAL.outline);
          rect(g, cx + 2 + fx, 15 + by, 3, 3, PAL.outline);
          rect(g, cx - 5 + fx, 16 + by, 1, 1, PAL.zEye);
          rect(g, cx + 3 + fx, 16 + by, 1, 1, PAL.zEye);
          rect(g, cx - 3 + fx, 19 + by, 6, 2, PAL.zStain);
        } else {
          rect(g, cx - 6 + fx, 15 + by, 3, 4, PAL.eye);
          rect(g, cx + 2 + fx, 15 + by, 3, 4, PAL.eye);
          rect(g, cx - 5 + fx, 15 + by, 1, 2, PAL.eyeGlint);
          rect(g, cx + 3 + fx, 15 + by, 1, 2, PAL.eyeGlint);
          rect(g, cx - 2 + fx, 20 + by, 4, 1, skinD);
        }
      }
    }

    if (isZombie) {
      // Pelo ralo zombie
      rect(g, cx - 9, 6 + by, 18, 5, PAL.outline);
      rect(g, cx - 8, 7 + by, 16, 4, PAL.zClothDark);
      rect(g, cx - 6, 8 + by, 5, 2, PAL.zSkinDark);
      rect(g, cx + 3, 10 + by, 4, 2, PAL.zClothDark);
    } else {
      drawBowlCutHair(g, cx, by, baseDir);
    }
  } else {
    // --- VISTA LATERAL (right; left se espejea) ---
    rect(g, cx - 4 - armR, 26 + by, 7, 14, PAL.outline);
    rect(g, cx - 3 - armR, 27 + by, 5, 10, bodyD);
    rect(g, cx - 3 - armR, 37 + by, 5, 3, skinD);

    rect(g, cx - 5 - Math.round(legR * 0.8), hipY - 1, 8, 17, PAL.outline);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY, 6, 11, pantsD);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY + 11, 8, 5, PAL.bootDark);

    rect(g, cx - 3 + Math.round(legL * 0.8), hipY - 1, 8, 18, PAL.outline);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 6, 12, pantsM);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 2, 11, pantsH);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 12, 9, 5, PAL.bootMid);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 15, 9, 2, PAL.bootDark);
    rect(g, cx, hipY + 12, 6, 1, PAL.bootHi);

    if (!isZombie) {
      rect(g, cx - 14, 25 + by, 8, 16, PAL.outline);
      rect(g, cx - 13, 26 + by, 6, 14, PAL.packMid);
      rect(g, cx - 13, 26 + by, 6, 3, PAL.packHi);
      rect(g, cx - 13, 36 + by, 6, 4, PAL.packDark);
    }

    rect(g, cx - 8, 24 + by, 16, 20, PAL.outline);
    rect(g, cx - 7, 25 + by, 14, 18, bodyM);
    rect(g, cx + 2, 25 + by, 5, 16, bodyH);
    rect(g, cx - 7, 25 + by, 4, 17, bodyD);

    if (isZombie) {
      rect(g, cx + 1, 30 + by, 5, 5, PAL.zStain);
      // Brazo zombie estirado hacia adelante
      rect(g, cx + 2, 26 + by, 14, 7, PAL.outline);
      rect(g, cx + 3, 27 + by, 9, 5, bodyM);
      rect(g, cx + 12, 27 + by, 4, 5, skinM);
    } else {
      rect(g, cx - 8, 22 + by, 16, 5, PAL.outline);
      rect(g, cx - 7, 23 + by, 14, 3, PAL.scarfMid);
      rect(g, cx - 6, 23 + by, 9, 1, PAL.scarfLight);
      rect(g, cx - 11 - Math.abs(scarf), 25 + by, 5, 5, PAL.outline);
      rect(g, cx - 10 - Math.abs(scarf), 26 + by, 3, 3, PAL.scarfMid);

      rect(g, cx - 3 + armL, 26 + by, 7, 15, PAL.outline);
      rect(g, cx - 2 + armL, 27 + by, 5, 10, bodyM);
      rect(g, cx + 1 + armL, 27 + by, 2, 9, bodyH);
      rect(g, cx - 2 + armL, 37 + by, 5, 3, skinM);
    }

    // Cabeza de perfil
    rect(g, cx - 10, 7 + by, 20, 16, PAL.outline);
    rect(g, cx - 4, 12 + by, 13, 10, skinM);
    rect(g, cx + 1, 12 + by, 8, 6, skinL);
    rect(g, cx - 4, 20 + by, 12, 2, skinD);
    rect(g, cx + 9, 16 + by, 1, 2, skinL);
    if (isZombie) {
      rect(g, cx + 4, 15 + by, 3, 3, PAL.outline);
      rect(g, cx + 5, 16 + by, 1, 1, PAL.zEye);
      rect(g, cx + 5, 19 + by, 4, 2, PAL.zStain);
      rect(g, cx - 9, 6 + by, 16, 6, PAL.outline);
      rect(g, cx - 8, 7 + by, 14, 4, PAL.zClothDark);
    } else {
      rect(g, cx + 4, 15 + by, 3, 4, PAL.eye);
      rect(g, cx + 6, 15 + by, 1, 2, PAL.eyeGlint);
      drawBowlCutHair(g, cx, by, "right");
    }
  }

  g.restore();
}

function buildSpriteBank(isZombie) {
  const bank = {};
  for (const dir of DIRS_8) {
    bank[dir] = [];
    for (let phase = 0; phase < 6; phase++) {
      const [c, g] = makeCanvas(SPRITE_SIZE, SPRITE_SIZE);
      drawCharacter8Dir(g, dir, phase, isZombie);
      bank[dir].push(c);
    }
  }
  return bank;
}

// ---- DIBUJO DEL MAPA PIXEL-ART ----
function drawPuddle(g, p) {
  const ry = Math.max(4, Math.floor(p.h / 2));
  const rx = Math.floor(p.w / 2);
  const pcx = p.x + rx;
  const pcy = p.y + ry;
  for (let dy = -ry; dy <= ry; dy += 2) {
    const t = dy / ry;
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (span <= 2) continue;
    const jitter = Math.round((hash2D(pcx, pcy + dy) - 0.5) * 6);
    rect(g, pcx - span + jitter, pcy + dy, span * 2, 2, PAL.puddleDark);
    if (Math.abs(dy) <= ry - 2 && span > 6) {
      rect(g, pcx - span + 4 + jitter, pcy + dy, (span - 4) * 2, 2, PAL.puddleMid);
    }
  }
  rect(g, pcx - Math.floor(rx * 0.45), pcy - Math.floor(ry * 0.45), Math.floor(rx * 0.7), 2, PAL.puddleHi);
}

function drawBuildingTopDown(g, b) {
  // Vereda perimetral alrededor del edificio
  rect(g, b.x - 48, b.y - 48, b.w + 96, b.h + 96, PAL.walkBase);
  for (let y = Math.max(0, b.y - 48); y < Math.min(WORLD_H, b.y + b.h + 48); y += 24) {
    rect(g, Math.max(0, b.x - 48), y, Math.min(WORLD_W, b.w + 96), 1, PAL.walkDark);
  }
  for (let x = Math.max(0, b.x - 48); x < Math.min(WORLD_W, b.x + b.w + 48); x += 32) {
    rect(g, x, Math.max(0, b.y - 48), 1, Math.min(WORLD_H, b.h + 96), PAL.walkDark);
  }

  // Sardinel / borde
  rect(g, b.x - 48, b.y + b.h + 44, b.w + 96, 4, PAL.curbTop);
  rect(g, b.x - 48, b.y - 48, b.w + 96, 4, PAL.curbTop);

  // Sombra proyectada por el edificio
  rect(g, b.x + 6, b.y + b.h, b.w, 12, "rgba(6, 10, 18, 0.52)");

  // Fachada sur visible (perspectiva 3/4)
  const facadeH = 54;
  const roofH = Math.max(24, b.h - facadeH);
  const wallColor = b.style === 0 ? PAL.wallMid : (b.style === 1 ? PAL.wallLight : PAL.wallDark);

  // Techo frío con borde
  rect(g, b.x, b.y, b.w, roofH, PAL.roofDark);
  rect(g, b.x + 6, b.y + 6, b.w - 12, roofH - 12, PAL.roofMid);
  rect(g, b.x, b.y, b.w, 4, PAL.roofEdge);
  rect(g, b.x, b.y + roofH - 4, b.w, 4, PAL.roofEdge);
  rect(g, b.x, b.y, 4, roofH, PAL.roofEdge);
  rect(g, b.x + b.w - 4, b.y, 4, roofH, PAL.roofEdge);

  // Detalles sutiles de azotea (cajas de ventilación)
  if (b.w >= 180 && roofH >= 80) {
    rect(g, b.x + 28, b.y + 24, 34, 24, PAL.roofDark);
    rect(g, b.x + 30, b.y + 26, 30, 20, PAL.wallMid);
    rect(g, b.x + 34, b.y + 30, 22, 12, PAL.shutterDark);
  }

  // Fachada frontal (perspectiva sur)
  const fy = b.y + roofH;
  rect(g, b.x, fy, b.w, facadeH, wallColor);
  rect(g, b.x, fy, b.w, 3, PAL.wallTrim);
  rect(g, b.x, fy + facadeH - 8, b.w, 8, PAL.wallDark);

  // Ventanas / persianas frías en la fachada sur
  for (let wx = b.x + 18; wx + 30 < b.x + b.w - 14; wx += 58) {
    if (hash2D(wx, fy) > 0.45) {
      rect(g, wx, fy + 10, 26, 22, PAL.winFrame);
      rect(g, wx + 2, fy + 12, 22, 18, hash2D(wx + 3, fy) > 0.72 ? "#284c63" : PAL.winGlass);
      rect(g, wx + 4, fy + 14, 6, 3, hash2D(wx + 3, fy) > 0.72 ? PAL.winGlow : PAL.winRefl);
      rect(g, wx + 12, fy + 12, 2, 18, PAL.winFrame);
      rect(g, wx - 2, fy + 32, 30, 3, PAL.wallTrim);
    } else {
      // Persiana metálica cerrada
      rect(g, wx - 2, fy + 12, 38, facadeH - 12, PAL.shutterDark);
      rect(g, wx, fy + 14, 34, facadeH - 14, PAL.shutterMid);
      for (let sy = fy + 16; sy < fy + facadeH - 2; sy += 5) {
        rect(g, wx, sy, 34, 1, PAL.shutterDark);
        rect(g, wx, sy + 1, 34, 1, PAL.shutterHi);
      }
    }
  }
}

function buildWorldCanvas() {
  const [c, g] = makeCanvas(WORLD_W, WORLD_H);

  // Base de concreto frío (vereda / plaza)
  rect(g, 0, 0, WORLD_W, WORLD_H, PAL.plazaAlt);
  for (let y = 0; y < WORLD_H; y += 32) {
    for (let x = 0; x < WORLD_W; x += 32) {
      rect(g, x, y, 31, 31, (x / 32 + y / 32) % 2 === 0 ? PAL.walkBase : PAL.plazaTile);
      if (hash2D(x, y) > 0.85) rect(g, x + 5, y + 8, 10, 2, PAL.walkCrack);
    }
  }

  // Avenidas horizontales
  H_ROADS.forEach((hr) => {
    rect(g, 0, hr.y, WORLD_W, hr.h, PAL.roadBase);
    rect(g, 0, hr.y, WORLD_W, 4, PAL.curbFace);
    rect(g, 0, hr.y + hr.h - 4, WORLD_W, 4, PAL.curbFace);
    const cy = hr.y + hr.h / 2 - 2;
    for (let x = 16; x < WORLD_W; x += 80) {
      rect(g, x, cy, 44, 4, PAL.lane);
      rect(g, x + 16, cy, 4, 2, PAL.roadBase);
    }
  });

  // Calles verticales
  V_ROADS.forEach((vr) => {
    rect(g, vr.x, 0, vr.w, WORLD_H, PAL.roadBase);
    rect(g, vr.x, 0, 4, WORLD_H, PAL.curbFace);
    rect(g, vr.x + vr.w - 4, 0, 4, WORLD_H, PAL.curbFace);
    const cx = vr.x + vr.w / 2 - 2;
    for (let y = 16; y < WORLD_H; y += 80) {
      rect(g, cx, y, 4, 44, PAL.lane);
      rect(g, cx, y + 18, 2, 4, PAL.roadBase);
    }
  });

  // Grano asfalto sutil en intersecciones/calles
  H_ROADS.forEach((hr) => {
    for (let y = hr.y + 8; y < hr.y + hr.h - 8; y += 6) {
      for (let x = 0; x < WORLD_W; x += 12) {
        const n = hash2D(x, y);
        if (n > 0.93) rect(g, x, y, 2, 2, PAL.roadSpeck);
        else if (n < 0.06) rect(g, x, y, 2, 2, PAL.roadDark);
      }
    }
  });

  // Cruces peatonales fríos en cada intersección
  H_ROADS.forEach((hr) => {
    V_ROADS.forEach((vr) => {
      for (let i = 0; i < 6; i++) {
        rect(g, vr.x + 14 + i * 26, hr.y - 2, 14, 16, PAL.crosswalk);
        rect(g, vr.x + 14 + i * 26, hr.y + hr.h - 14, 14, 16, PAL.crosswalk);
        rect(g, vr.x - 2, hr.y + 14 + i * 26, 16, 14, PAL.crosswalk);
        rect(g, vr.x + vr.w - 14, hr.y + 14 + i * 26, 16, 14, PAL.crosswalk);
      }
    });
  });

  // Charcos orgánicos
  PUDDLES.forEach((p) => drawPuddle(g, p));

  // Edificios sólidos con fachada fría
  BUILDINGS.forEach((b) => drawBuildingTopDown(g, b));

  // Luz fría de postes impresa en el suelo
  LAMP_POSTS.forEach((lp) => {
    const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 72);
    grd.addColorStop(0, "rgba(140, 204, 240, 0.2)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(lp.x - 74, lp.y - 74, 148, 148);
  });

  return c;
}

function drawLampPost(g, sx, sy) {
  rect(g, sx - 4, sy - 4, 8, 5, PAL.lampDark);
  rect(g, sx - 2, sy - 54, 4, 52, PAL.lampDark);
  rect(g, sx - 1, sy - 54, 2, 50, PAL.lampMid);
  rect(g, sx, sy - 52, 1, 46, PAL.lampHi);
  rect(g, sx - 2, sy - 56, 12, 4, PAL.lampDark);
  rect(g, sx + 5, sy - 52, 5, 3, PAL.lampBulb);
}

// ---- ESTADO DEL JUEGO ----
const playerSprites = buildSpriteBank(false);
const zombieSprites = buildSpriteBank(true);
const worldCanvas = buildWorldCanvas();
const [fogCanvas, fogCtx] = makeCanvas(VIEW_W, VIEW_H);

let unlocked = false;
let gameOver = false;
let camX = 0;
let camY = 0;
let shake = 0;

const player = {
  x: 1200,
  y: 450,
  hp: 100,
  maxHp: 100,
  hurtTimer: 0,
  dir: "right",
  aimAngle: 0,
  moving: false,
  walkTime: 0,
  idleTime: 0,
  speedWalk: 112,
  speedRun: 164,
  ammo: MAX_AMMO,
  reloading: false,
  reloadTimer: 0,
  fireCd: 0,
  recoil: 0,
  muzzleTimer: 0,
  kills: 0
};

let zombies = [];
let tracers = [];
let particles = [];
let spawnTimer = 1.1;

// Mouse en coordenadas de viewport interno (640x360)
const mouse = { sx: VIEW_W * 0.65, sy: VIEW_H * 0.5, wx: 1260, wy: 450, down: false };

// Garúa fría
const drizzle = Array.from({ length: 64 }, () => ({
  x: Math.random() * VIEW_W,
  y: Math.random() * VIEW_H,
  len: 5 + Math.floor(Math.random() * 6),
  spd: 145 + Math.random() * 75,
  alpha: 0.14 + Math.random() * 0.14
}));

// ---- HUD ----
function buildShellsUI() {
  if (!elShells) return;
  elShells.innerHTML = "";
  for (let i = 0; i < MAX_AMMO; i++) {
    const s = document.createElement("span");
    s.className = "az-shell";
    elShells.appendChild(s);
  }
}
buildShellsUI();

function syncHUD() {
  if (elHpFill) {
    const pct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    elHpFill.style.width = `${pct}%`;
    elHpFill.classList.toggle("low", pct <= 35);
  }
  if (elKills) elKills.textContent = `☠ ${player.kills}`;
  if (elAmmoCount) elAmmoCount.textContent = String(player.ammo);
  if (elShells) {
    const nodes = elShells.querySelectorAll(".az-shell");
    nodes.forEach((n, idx) => n.classList.toggle("empty", idx >= player.ammo));
  }
  if (elReloadTag) {
    if (player.reloading) {
      elReloadTag.textContent = "RECARGANDO...";
      elReloadTag.classList.remove("hidden", "warn");
    } else if (player.ammo === 0) {
      elReloadTag.textContent = "PULSA [R]";
      elReloadTag.classList.remove("hidden");
      elReloadTag.classList.add("warn");
    } else {
      elReloadTag.classList.add("hidden");
    }
  }
}

function showGameHUD(show) {
  [elStatus, elAmmo, elHint].forEach((el) => el && el.classList.toggle("hidden", !show));
}

function resetGame() {
  player.x = 1200;
  player.y = 450;
  player.hp = player.maxHp;
  player.hurtTimer = 0;
  player.ammo = MAX_AMMO;
  player.reloading = false;
  player.reloadTimer = 0;
  player.fireCd = 0;
  player.recoil = 0;
  player.muzzleTimer = 0;
  player.kills = 0;
  player.dir = "right";
  player.walkTime = 0;
  player.idleTime = 0;
  zombies = [];
  tracers = [];
  particles = [];
  spawnTimer = 0.8;
  shake = 0;
  gameOver = false;
  camX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  camY = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2));
  if (elGameOver) elGameOver.classList.add("hidden");
  syncHUD();
}

// ---- DISPARO Y RECARGA ----
function startReload() {
  if (gameOver || player.reloading || player.ammo >= MAX_AMMO) return;
  player.reloading = true;
  player.reloadTimer = RELOAD_TIME;
  playReloadSfx();
  syncHUD();
}

function getGunOrigin() {
  const gx = player.x + Math.cos(player.aimAngle) * 14;
  const gy = player.y - 26 + Math.sin(player.aimAngle) * 10;
  return { x: gx, y: gy };
}

function shoot() {
  if (!unlocked || gameOver || player.reloading || player.fireCd > 0) return;
  if (player.ammo <= 0) {
    player.fireCd = 0.2;
    playDryClick();
    syncHUD();
    return;
  }
  player.ammo--;
  player.fireCd = FIRE_COOLDOWN;
  player.recoil = 5;
  player.muzzleTimer = 0.06;
  shake = Math.min(7, shake + 3.4);
  playGunshot();

  const origin = getGunOrigin();
  const dx = Math.cos(player.aimAngle);
  const dy = Math.sin(player.aimAngle);
  const maxDist = Math.min(260, Math.max(60, Math.hypot(mouse.wx - player.x, mouse.wy - (player.y - 22))));

  // Raycast de bala (choca con edificios o con zombies visibles)
  let hitX = origin.x + dx * maxDist;
  let hitY = origin.y + dy * maxDist;
  let hitZombie = null;
  let hitStep = maxDist;

  for (let d = 6; d <= maxDist; d += 5) {
    const px = origin.x + dx * d;
    const py = origin.y + dy * d;
    if (pointHitsWall(px, py + 12, 2)) {
      hitX = px;
      hitY = py;
      hitStep = d;
      break;
    }
    // Comprobar impacto con zombies dentro del alcance del campo de visión
    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (z.hp <= 0) continue;
      const distToZ = Math.hypot(px - z.x, py - (z.y - 24));
      if (distToZ <= 18) {
        hitZombie = z;
        hitX = px;
        hitY = py;
        hitStep = d;
        break;
      }
    }
    if (hitZombie) break;
  }

  tracers.push({ x1: origin.x, y1: origin.y, x2: hitX, y2: hitY, life: 0.08 });

  // Casquillo cayendo
  particles.push({
    x: origin.x - dy * 3,
    y: origin.y + dx * 2,
    vx: -dy * (28 + Math.random() * 14) - dx * 10,
    vy: -36 - Math.random() * 18,
    g: 180,
    life: 0.45,
    color: "#cbd5e1",
    size: 2
  });

  if (hitZombie) {
    hitZombie.hp -= 1;
    hitZombie.hitFlash = 0.1;
    hitZombie.x += dx * 12;
    hitZombie.y += dy * 10;
    if (pointHitsWall(hitZombie.x, hitZombie.y, ZOMBIE_R)) {
      hitZombie.x -= dx * 12;
      hitZombie.y -= dy * 10;
    }
    const dead = hitZombie.hp <= 0;
    playHitSfx(dead);
    for (let k = 0; k < (dead ? 12 : 6); k++) {
      const ang = player.aimAngle + (Math.random() - 0.5) * 1.1;
      const spd = 28 + Math.random() * 72;
      particles.push({
        x: hitX,
        y: hitY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 14,
        g: 110,
        life: dead ? 0.52 : 0.28,
        color: k % 2 === 0 ? "#5b1e26" : "#6b8472",
        size: dead ? 3 : 2
      });
    }
    if (dead) {
      player.kills++;
      zombies = zombies.filter((z) => z !== hitZombie);
    }
  } else if (hitStep < maxDist) {
    // Chispa contra pared fría
    for (let k = 0; k < 4; k++) {
      particles.push({
        x: hitX,
        y: hitY,
        vx: -dx * 25 + (Math.random() - 0.5) * 40,
        vy: -dy * 25 + (Math.random() - 0.5) * 40,
        g: 90,
        life: 0.22,
        color: "#bae6fd",
        size: 2
      });
    }
  }

  syncHUD();
}

// ---- ZOMBIES: APARECEN EN EL LÍMITE DEL CAMPO DE VISIÓN ----
function spawnZombieAtVisionEdge() {
  if (zombies.length >= 14) return;
  for (let tries = 0; tries < 18; tries++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = ZOMBIE_SPAWN_MIN_R + Math.random() * (ZOMBIE_SPAWN_MAX_R - ZOMBIE_SPAWN_MIN_R);
    const zx = player.x + Math.cos(ang) * dist;
    const zy = player.y + Math.sin(ang) * dist;
    if (pointHitsWall(zx, zy, ZOMBIE_R + 4)) continue;
    zombies.push({
      x: zx,
      y: zy,
      hp: 2,
      speed: 42 + Math.random() * 18,
      dir: "down",
      walkTime: Math.random() * 4,
      hitFlash: 0,
      atkCd: 0
    });
    return;
  }
}

// ---- INPUT ----
const keys = new Set();
window.addEventListener("keydown", (e) => {
  if (!unlocked) return;
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "shift", "r"].includes(k)) {
    e.preventDefault();
  }
  keys.add(k);
  if (k === "r") startReload();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear();
  mouse.down = false;
});

function updateMousePos(e) {
  const r = canvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return;
  mouse.sx = Math.max(0, Math.min(VIEW_W, ((e.clientX - r.left) / r.width) * VIEW_W));
  mouse.sy = Math.max(0, Math.min(VIEW_H, ((e.clientY - r.top) / r.height) * VIEW_H));
}
canvas.addEventListener("mousemove", updateMousePos);
canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0 || !unlocked) return;
  ensureAudio();
  updateMousePos(e);
  mouse.down = true;
  shoot();
});
window.addEventListener("mouseup", () => { mouse.down = false; });

if (elRetryBtn) {
  elRetryBtn.addEventListener("click", () => {
    ensureAudio();
    resetGame();
  });
}
if (elBackBtn) {
  elBackBtn.addEventListener("click", () => {
    try { sessionStorage.setItem("ziwhats_crt_boot", "return"); } catch {}
  });
}

// ---- ACTUALIZACIÓN ----
function update(dt) {
  if (!unlocked || gameOver) return;

  // Movimiento WASD / Flechas
  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;

  player.moving = mx !== 0 || my !== 0;
  const running = keys.has("shift");
  if (player.moving) {
    const len = Math.hypot(mx, my);
    mx /= len;
    my /= len;
    const spd = running ? player.speedRun : player.speedWalk;
    moveWithCollision(player, mx * spd * dt, my * spd * dt, PLAYER_R);
    player.walkTime += dt * (running ? 10.5 : 7.5);
  } else {
    player.idleTime += dt;
    player.walkTime = 0;
  }

  // Cámara centrada en el jugador
  const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  const targetCamY = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2));
  camX += (targetCamX - camX) * Math.min(1, dt * 9);
  camY += (targetCamY - camY) * Math.min(1, dt * 9);

  // Actualizar mouse en coordenadas del mundo y orientación (MANDA A DONDE APUNTAS!)
  mouse.wx = mouse.sx + camX;
  mouse.wy = mouse.sy + camY;
  player.aimAngle = Math.atan2(mouse.wy - (player.y - 18), mouse.wx - player.x);
  player.dir = angleToDir8(player.aimAngle);

  // Cooldowns de arma
  if (player.fireCd > 0) player.fireCd = Math.max(0, player.fireCd - dt);
  if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 28);
  if (player.muzzleTimer > 0) player.muzzleTimer = Math.max(0, player.muzzleTimer - dt);
  if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  if (shake > 0) shake = Math.max(0, shake - dt * 22);

  if (player.reloading) {
    player.reloadTimer -= dt;
    if (player.reloadTimer <= 0) {
      player.reloading = false;
      player.ammo = MAX_AMMO;
      syncHUD();
    }
  } else if (mouse.down && player.fireCd <= 0 && player.ammo > 0) {
    shoot();
  }

  // Spawneo de zombies desde el límite de tu visión
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnZombieAtVisionEdge();
    spawnTimer = Math.max(1.05, 2.3 - player.kills * 0.04);
  }

  // Actualizar zombies
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
    if (z.atkCd > 0) z.atkCd = Math.max(0, z.atkCd - dt);

    const dx = player.x - z.x;
    const dy = player.y - z.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const ux = dx / dist;
      const uy = dy / dist;
      moveWithCollision(z, ux * z.speed * dt, uy * z.speed * dt, ZOMBIE_R);
      z.dir = angleToDir8(Math.atan2(uy, ux));
      z.walkTime += dt * 4.6;
    }

    // Separación leve entre zombies
    for (let j = i + 1; j < zombies.length; j++) {
      const z2 = zombies[j];
      const sx = z.x - z2.x;
      const sy = z.y - z2.y;
      const sd = Math.hypot(sx, sy);
      if (sd > 0 && sd < 22) {
        const push = (22 - sd) * 0.25;
        moveWithCollision(z, (sx / sd) * push * dt * 10, (sy / sd) * push * dt * 10, ZOMBIE_R);
      }
    }

    // Mordida al jugador
    if (dist < 22 && z.atkCd <= 0 && player.hurtTimer <= 0) {
      z.atkCd = 0.85;
      player.hurtTimer = 0.55;
      player.hp = Math.max(0, player.hp - 18);
      shake = 6;
      playPlayerHurtSfx();
      syncHUD();
      if (player.hp <= 0) {
        gameOver = true;
        if (elGoStats) elGoStats.textContent = `Zombies eliminados: ${player.kills}`;
        if (elGameOver) elGameOver.classList.remove("hidden");
      }
    }
  }

  // Trazadores y partículas
  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].life -= dt;
    if (tracers[i].life <= 0) tracers.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += p.g * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // Garúa fría
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    d.x -= d.spd * 0.14 * dt;
    d.y += d.spd * dt;
    if (d.y > VIEW_H + 10) {
      d.y = -10;
      d.x = Math.random() * (VIEW_W + 30);
    }
    if (d.x < -10) d.x = VIEW_W + 10;
  }
}

// ---- RENDERIZADO ----
function getFrame(bank, dir, moving, walkT, idleT) {
  const frames = bank[dir] || bank.right;
  if (moving) {
    const idx = Math.abs(Math.floor(walkT)) % 4;
    return frames[2 + idx] || frames[0];
  }
  const idx = Math.abs(Math.floor(idleT * 1.4)) % 2;
  return frames[idx] || frames[0];
}

function drawWeapon(g, px, py) {
  const ang = player.aimAngle;
  const dist = 10 - player.recoil;
  const wx = Math.round(px + Math.cos(ang) * dist);
  const wy = Math.round(py - 22 + Math.sin(ang) * (dist * 0.72));

  g.save();
  g.translate(wx, wy);
  g.rotate(ang);
  // Pistola pixel art compacta
  rect(g, -2, -2, 11, 5, PAL.gunDark);
  rect(g, 0, -2, 9, 2, PAL.gunHi);
  rect(g, 0, 0, 7, 2, PAL.gunMid);
  rect(g, -1, 2, 4, 4, PAL.gunDark);

  // Destello de disparo
  if (player.muzzleTimer > 0) {
    rect(g, 9, -4, 7, 8, "rgba(254, 240, 138, 0.88)");
    rect(g, 11, -2, 9, 4, "#ffffff");
  }
  g.restore();
}

function drawAimReticle(g, sx, sy, now) {
  const pulse = player.reloading ? 0.5 : (player.muzzleTimer > 0 ? 1 : 0.85);
  const r = player.muzzleTimer > 0 ? 10 : 8;
  const col = player.reloading
    ? "rgba(253, 230, 138, 0.85)"
    : (player.ammo === 0 ? "rgba(248, 113, 113, 0.9)" : `rgba(186, 230, 253, ${pulse})`);

  g.save();
  g.translate(Math.round(sx), Math.round(sy));
  g.strokeStyle = col;
  g.lineWidth = 1.5;
  if (player.reloading) g.setLineDash([3, 3]);
  g.beginPath();
  // Círculo aplanado en el suelo (perspectiva RPG 3/4)
  g.ellipse(0, 0, r, r * 0.72, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);

  // Punto central
  g.fillStyle = col;
  g.fillRect(-1, -1, 2, 2);

  // Arco sutil de recarga alrededor de la mira
  if (player.reloading) {
    const prog = 1 - Math.max(0, player.reloadTimer / RELOAD_TIME);
    g.strokeStyle = "#fde68a";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
    g.stroke();
  }
  void now;
  g.restore();
}

function render(now) {
  const shX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const shY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const cx = Math.round(camX + shX);
  const cy = Math.round(camY + shY);

  // 1. Mapa frío base
  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(worldCanvas, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

  // 2. Entidades ordenadas por Y (zombies FUERA del campo de visión NO se dibujan)
  const drawables = [];

  for (let i = 0; i < LAMP_POSTS.length; i++) {
    const lp = LAMP_POSTS[i];
    if (lp.x < cx - 40 || lp.x > cx + VIEW_W + 40 || lp.y < cy - 70 || lp.y > cy + VIEW_H + 40) continue;
    drawables.push({
      y: lp.y,
      draw: () => drawLampPost(ctx, Math.round(lp.x - cx), Math.round(lp.y - cy))
    });
  }

  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    const distFromPlayer = Math.hypot(z.x - player.x, z.y - player.y);
    if (distFromPlayer > VISION_VISIBLE_R) continue; // INVISIBLE fuera del campo de visión
    const zsx = Math.round(z.x - cx);
    const zsy = Math.round(z.y - cy);
    drawables.push({
      y: z.y,
      draw: () => {
        ctx.fillStyle = "rgba(5, 9, 16, 0.5)";
        ctx.fillRect(zsx - 11, zsy - 3, 22, 5);
        const frame = getFrame(zombieSprites, z.dir, true, z.walkTime, 0);
        if (z.hitFlash > 0) {
          ctx.save();
          ctx.filter = "brightness(2.1)";
          ctx.drawImage(frame, zsx - SPRITE_SIZE / 2, zsy - 60);
          ctx.restore();
        } else {
          ctx.drawImage(frame, zsx - SPRITE_SIZE / 2, zsy - 60);
        }
      }
    });
  }

  const psx = Math.round(player.x - cx);
  const psy = Math.round(player.y - cy);
  drawables.push({
    y: player.y,
    draw: () => {
      // Sombra en pies
      ctx.fillStyle = "rgba(5, 9, 16, 0.55)";
      ctx.fillRect(psx - 12, psy - 3, 24, 5);
      const facingUp = player.dir === "up" || player.dir === "up_left" || player.dir === "up_right";
      if (facingUp) drawWeapon(ctx, psx, psy);
      const frame = getFrame(playerSprites, player.dir, player.moving, player.walkTime, player.idleTime);
      ctx.save();
      if (player.hurtTimer > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.55;
      ctx.drawImage(frame, psx - SPRITE_SIZE / 2, psy - 60);
      ctx.restore();
      if (!facingUp) drawWeapon(ctx, psx, psy);
    }
  });

  drawables.sort((a, b) => a.y - b.y);
  for (let i = 0; i < drawables.length; i++) drawables[i].draw();

  // 3. Trazadores de bala y partículas
  for (let i = 0; i < tracers.length; i++) {
    const tr = tracers[i];
    ctx.strokeStyle = `rgba(224, 242, 254, ${Math.min(1, tr.life * 14)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tr.x1 - cx, tr.y1 - cy);
    ctx.lineTo(tr.x2 - cx, tr.y2 - cy);
    ctx.stroke();
  }
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.5));
    rect(ctx, p.x - cx, p.y - cy, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;

  // 4. Garúa fría
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    ctx.fillStyle = `rgba(176, 212, 238, ${d.alpha})`;
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
  }

  // 5. CAMPO DE VISIÓN NUBLADO (foco pequeño alrededor del jugador)
  fogCtx.clearRect(0, 0, VIEW_W, VIEW_H);
  fogCtx.globalCompositeOperation = "source-over";
  fogCtx.fillStyle = "rgba(6, 11, 19, 0.92)";
  fogCtx.fillRect(0, 0, VIEW_W, VIEW_H);

  fogCtx.globalCompositeOperation = "destination-out";
  const fg = fogCtx.createRadialGradient(psx, psy - 16, VISION_CLEAR_R, psx, psy - 16, VISION_FADE_R);
  fg.addColorStop(0, "rgba(0, 0, 0, 1)");
  fg.addColorStop(0.68, "rgba(0, 0, 0, 0.72)");
  fg.addColorStop(1, "rgba(0, 0, 0, 0)");
  fogCtx.fillStyle = fg;
  fogCtx.beginPath();
  fogCtx.arc(psx, psy - 16, VISION_FADE_R, 0, Math.PI * 2);
  fogCtx.fill();
  fogCtx.globalCompositeOperation = "source-over";

  ctx.drawImage(fogCanvas, 0, 0);

  // Halo suave en el borde de la niebla
  const rim = ctx.createRadialGradient(psx, psy - 16, VISION_CLEAR_R, psx, psy - 16, VISION_FADE_R);
  rim.addColorStop(0, "rgba(126, 186, 217, 0)");
  rim.addColorStop(0.85, "rgba(86, 128, 160, 0.08)");
  rim.addColorStop(1, "rgba(8, 14, 24, 0.25)");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // 6. Círculo de puntería en el suelo (siempre legible incluso en penumbra)
  if (!gameOver) {
    drawAimReticle(ctx, mouse.sx, mouse.sy, now);
  }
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

// ---- PUERTA DE ACCESO (CLAVE EXACTA: "AZ LIMA") ----
function unlockGame() {
  unlocked = true;
  if (elGate) elGate.classList.add("hidden");
  showGameHUD(true);
  resetGame();
  requestAnimationFrame(loop);
}

function initAuthGate() {
  let authed = false;
  try { authed = sessionStorage.getItem("ziwhats_az_auth") === "1"; } catch {}
  if (authed) {
    unlockGame();
    return;
  }
  showGameHUD(false);
  if (elGate) elGate.classList.remove("hidden");
  // Renderizar un cuadro oscuro de fondo
  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  setTimeout(() => elGateInput && elGateInput.focus(), 50);

  if (elGateForm) {
    elGateForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = elGateInput ? elGateInput.value : "";
      if (val !== AZ_ACCESS_KEY) {
        if (elGateErr) elGateErr.textContent = "Clave incorrecta. Respeta mayúsculas y el espacio.";
        return;
      }
      try { sessionStorage.setItem("ziwhats_az_auth", "1"); } catch {}
      unlockGame();
    });
  }
}

initAuthGate();
