// A-Z · Infección zombie en Lima
// Paleta fría/indigo/teal con acentos ámbar/coral inspirada en referencias pixel-art.
// Cámara RPG distante con seguimiento dinámico y leve look-ahead hacia donde te mueves / apuntas.
// Jugador 64x64 con corte honguito (8 direcciones guiadas por el mouse), arma de 8 balas (cartuchos infinitos, R recarga),
// foco de visión nublado, zombies tradicionales con brazos extendidos + 4 zombies especiales inspirados en tus referencias.

const VIEW_W = 800;
const VIEW_H = 450;
const WORLD_W = 2400;
const WORLD_H = 1600;
const SPRITE_SIZE = 64;
const PLAYER_R = 12;

const AZ_ACCESS_KEY = "AZ LIMA";
const MAX_AMMO = 8;
const RELOAD_TIME = 1.05;
const FIRE_COOLDOWN = 0.19;

// Foco de visión nublado alrededor del jugador (más amplio que el foco anterior gracias a la cámara RPG distante)
const VISION_CLEAR_R = 114;
const VISION_FADE_R = 205;
const VISION_VISIBLE_R = 198;
const ZOMBIE_SPAWN_MIN_R = 212;
const ZOMBIE_SPAWN_MAX_R = 258;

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

// Paleta basada en tus imágenes (sombras índigo-violeta, piedra teal-slate, luz cálida ámbar/coral)
const PAL = {
  outline: "#0b0d1b",
  void: "#0e1022",
  // Piedra y asfalto teal-índigo
  roadDeep: "#14162b",
  roadBase: "#1e273d",
  roadTile: "#28394f",
  roadCrack: "#101222",
  lane: "#4e7c85",
  crosswalk: "#4a7882",
  // Veredas y losas agrietadas (referencia descarga_(2).jfif)
  stoneDark: "#213f4a",
  stoneMid: "#2e5a66",
  stoneHi: "#427782",
  stoneSeam: "#121d2b",
  curbTop: "#568891",
  curbFace: "#1d2d3d",
  // Arquitectura fría con contraste violeta
  roofDeep: "#131426",
  roofMid: "#1e2138",
  roofEdge: "#385e6b",
  wallDeep: "#17172b",
  wallMid: "#232540",
  wallAlt: "#2b2442",
  wallHi: "#3e6975",
  wallCoral: "#6b3847",
  shutterDark: "#151629",
  shutterMid: "#242742",
  shutterHi: "#38415e",
  winFrame: "#0d0e1c",
  winGlass: "#1e3a4a",
  winWarm: "#e07b42",
  winWarmHi: "#ffd166",
  // Charcos y faroles cálidos
  puddleDark: "#1c3345",
  puddleMid: "#2e5a6e",
  puddleHi: "#70b3bd",
  lampDark: "#121324",
  lampMid: "#282b47",
  lampWarm: "#ff9d42",
  lampCore: "#fff0b3",
  // Jugador (corte honguito)
  skinLight: "#d8dce6",
  skinMid: "#b6c0cf",
  skinShade: "#8694a8",
  hairDark: "#131724",
  hairMid: "#242d42",
  hairHi: "#405070",
  jacketHi: "#5c99ad",
  jacketMid: "#36687c",
  jacketDark: "#1f4152",
  scarfLight: "#9cc3cc",
  scarfMid: "#5b8594",
  scarfDark: "#314d59",
  shirt: "#d9e6ed",
  pantsMid: "#262f45",
  pantsDark: "#171d2e",
  pantsHi: "#3c4b66",
  bootDark: "#0f1320",
  bootMid: "#20273b",
  bootHi: "#41526e",
  packDark: "#171f30",
  packMid: "#2c3d54",
  packHi: "#4c6a87",
  gunDark: "#0f1422",
  gunMid: "#344157",
  gunHi: "#9cb3c9",
  eye: "#0d121f",
  eyeGlint: "#d4f1ff",
  // Zombie tradicional
  zSkinL: "#8fa68e",
  zSkinM: "#6b826d",
  zSkinD: "#465949",
  zCloth: "#2c3147",
  zClothD: "#1a1d2e",
  zStain: "#611f2c",
  zEye: "#e7f5a4",
  // Especial 1: Bruto Musgoso (descarga.jfif)
  hulkL: "#a7b893",
  hulkM: "#809472",
  hulkD: "#516149",
  hulkMoss: "#8c7a3e",
  hulkBlood: "#8a221d",
  hulkBloodD: "#4f1111",
  hulkEye: "#facc15",
  // Especial 2: Coloso Desollado (Captura_de_pantalla)
  flayL: "#c24432",
  flayM: "#8f2b1e",
  flayD: "#4a1612",
  flayBone: "#bfb5a4",
  flayBoneD: "#7d7466",
  flayInner: "#3b0f16",
  // Especial 3: Acechador Carmesí (descarga_(1).jfif)
  crawlL: "#db4b6a",
  crawlM: "#a82d4d",
  crawlD: "#571630",
  crawlTeeth: "#e8dfc2",
  // Especial 4: Infectado Astado (descarga.gif)
  hornL: "#c9be97",
  hornM: "#998765",
  hornD: "#59262a",
  hornBlood: "#4a0f18",
  hornCloth: "#6e7363",
  hornNail: "#8fa2ad"
};

// Configuración de tipos de zombies
const ZOMBIE_TYPES = {
  normal: {
    name: "Caminante",
    hp: 2,
    speed: [44, 58],
    dmg: 14,
    radius: 12,
    scale: 1,
    spriteW: 64,
    spriteH: 64,
    footOff: 60,
    isSpecial: false
  },
  hulk: {
    name: "Bruto Musgoso",
    hp: 6,
    speed: [32, 38],
    dmg: 26,
    radius: 18,
    spriteW: 80,
    spriteH: 80,
    footOff: 74,
    isSpecial: true
  },
  flayed: {
    name: "Coloso Desollado",
    hp: 5,
    speed: [42, 50],
    dmg: 24,
    radius: 17,
    spriteW: 78,
    spriteH: 78,
    footOff: 72,
    isSpecial: true
  },
  crawler: {
    name: "Acechador Carmesí",
    hp: 2,
    speed: [82, 98],
    dmg: 16,
    radius: 12,
    spriteW: 64,
    spriteH: 64,
    footOff: 58,
    isSpecial: true
  },
  horned: {
    name: "Infectado Astado",
    hp: 4,
    speed: [54, 66],
    dmg: 22,
    radius: 14,
    spriteW: 80,
    spriteH: 84,
    footOff: 78,
    isSpecial: true
  }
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
const elSpecialAlert = document.getElementById("az-special-alert");
const elHint = document.getElementById("az-hud-hint");
const elGate = document.getElementById("az-gate");
const elGateForm = document.getElementById("az-gate-form");
const elGateInput = document.getElementById("az-gate-input");
const elGateErr = document.getElementById("az-gate-err");
const elGameOver = document.getElementById("az-gameover");
const elGoStats = document.getElementById("az-go-stats");
const elRetryBtn = document.getElementById("az-retry-btn");
const backLinks = [
  document.getElementById("az-back-btn"),
  document.getElementById("az-gate-back"),
  document.getElementById("az-go-back")
].filter(Boolean);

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
  return DIRS_8[Math.round(norm / 45) % 8];
}

// ---- SFX PROCEDURALES ----
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
}
function playGunshot() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.14), audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.22));
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const filt = audioCtx.createBiquadFilter();
  filt.type = "bandpass";
  filt.frequency.setValueAtTime(1150, t);
  filt.frequency.exponentialRampToValueAtTime(240, t + 0.12);
  filt.Q.value = 0.7;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.26, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  src.connect(filt).connect(gain).connect(audioCtx.destination);
  src.start(t);

  const osc = audioCtx.createOscillator();
  const og = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(155, t);
  osc.frequency.exponentialRampToValueAtTime(40, t + 0.09);
  og.gain.setValueAtTime(0.22, t);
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
  [0, 0.32, 0.7].forEach((off, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(i === 2 ? 640 : 380 + i * 90, t + off);
    osc.frequency.exponentialRampToValueAtTime(i === 2 ? 940 : 180, t + off + 0.07);
    g.gain.setValueAtTime(0.06, t + off);
    g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.08);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t + off);
    osc.stop(t + off + 0.085);
  });
}
function playHitSfx(killed = false, isSpecial = false) {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = isSpecial ? "sawtooth" : "triangle";
  osc.frequency.setValueAtTime(killed ? 175 : 270, t);
  osc.frequency.exponentialRampToValueAtTime(killed ? 46 : 98, t + (killed ? 0.16 : 0.07));
  g.gain.setValueAtTime(killed ? 0.18 : 0.1, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + (killed ? 0.17 : 0.08));
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.18);
}
function playPlayerHurtSfx() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(135, t);
  osc.frequency.exponentialRampToValueAtTime(44, t + 0.2);
  g.gain.setValueAtTime(0.15, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.22);
}
function playSpecialCue() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(92, t);
  osc.frequency.exponentialRampToValueAtTime(58, t + 0.34);
  g.gain.setValueAtTime(0.07, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + 0.38);
}

// ---- MAPA (AVENIDAS TEAL/ÍNDIGO + LINTERNAS ÁMBAR/CORAL) ----
const H_ROADS = [
  { y: 360, h: 196 },
  { y: 1040, h: 196 }
];
const V_ROADS = [
  { x: 280, w: 196 },
  { x: 1102, w: 196 },
  { x: 1924, w: 196 }
];

const BUILDINGS = [
  { x: 0, y: 0, w: 230, h: 310, style: 0 },
  { x: 524, y: 0, w: 530, h: 310, style: 1 },
  { x: 1346, y: 0, w: 530, h: 310, style: 2 },
  { x: 2170, y: 0, w: 230, h: 310, style: 0 },
  { x: 0, y: 604, w: 230, h: 386, style: 1 },
  { x: 524, y: 604, w: 256, h: 194, style: 2 },
  { x: 856, y: 604, w: 198, h: 386, style: 0 },
  { x: 1346, y: 604, w: 224, h: 386, style: 1 },
  { x: 1648, y: 780, w: 228, h: 210, style: 2 },
  { x: 2170, y: 604, w: 230, h: 386, style: 1 },
  { x: 0, y: 1284, w: 230, h: 316, style: 2 },
  { x: 524, y: 1284, w: 530, h: 316, style: 0 },
  { x: 1346, y: 1284, w: 530, h: 316, style: 1 },
  { x: 2170, y: 1284, w: 230, h: 316, style: 2 }
];

// Antorchas / faroles cálidos en esquinas (contraste cálido vs teal/índigo de descarga_(2).jfif)
const LAMP_POSTS = [];
H_ROADS.forEach((hr) => {
  V_ROADS.forEach((vr) => {
    LAMP_POSTS.push({ x: vr.x - 18, y: hr.y - 16, warm: true });
    LAMP_POSTS.push({ x: vr.x + vr.w + 18, y: hr.y + hr.h + 16, warm: true });
  });
});
[780, 1610].forEach((lx) => {
  LAMP_POSTS.push({ x: lx, y: 344, warm: false });
  LAMP_POSTS.push({ x: lx, y: 1024, warm: true });
});

const PUDDLES = [
  { x: 640, y: 422, w: 62, h: 16 },
  { x: 960, y: 486, w: 52, h: 14 },
  { x: 1172, y: 760, w: 64, h: 18 },
  { x: 1200, y: 210, w: 54, h: 15 },
  { x: 1520, y: 452, w: 64, h: 17 },
  { x: 1760, y: 1106, w: 56, h: 15 },
  { x: 350, y: 786, w: 54, h: 15 },
  { x: 760, y: 1138, w: 62, h: 16 },
  { x: 2002, y: 726, w: 52, h: 15 },
  { x: 1400, y: 1164, w: 52, h: 14 }
];

function pointHitsWall(x, y, r = PLAYER_R) {
  if (x - r < 10 || x + r > WORLD_W - 10 || y - r < 10 || y + r > WORLD_H - 10) return true;
  for (let i = 0; i < BUILDINGS.length; i++) {
    const b = BUILDINGS[i];
    if (x + r > b.x && x - r < b.x + b.w && y + r > b.y && y - r < b.y + b.h) return true;
  }
  return false;
}

function moveWithCollision(ent, dx, dy, r) {
  const nx = ent.x + dx;
  if (!pointHitsWall(nx, ent.y, r)) ent.x = nx;
  const ny = ent.y + dy;
  if (!pointHitsWall(ent.x, ny, r)) ent.y = ny;
}

// ---- SPRITE DEL JUGADOR 64x64 (CORTE HONGUITO, 8 DIRECCIONES) ----
function drawBowlCutHair(g, cx, by, dir) {
  const isUp = dir === "up";
  const isUpDiag = dir === "up_left" || dir === "up_right";
  const isSide = dir === "left" || dir === "right";
  const isDownDiag = dir === "down_left" || dir === "down_right";

  if (isSide) {
    rect(g, cx - 10, 4 + by, 18, 3, PAL.outline);
    rect(g, cx - 12, 6 + by, 22, 5, PAL.outline);
    rect(g, cx - 13, 10 + by, 23, 5, PAL.outline);
    rect(g, cx - 9, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 20, 6, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 21, 4, PAL.hairMid);
    rect(g, cx - 12, 13 + by, 11, 3, PAL.hairDark);
    rect(g, cx - 12, 11 + by, 5, 4, PAL.hairDark);
    rect(g, cx + 2, 12 + by, 8, 2, PAL.hairDark);
    rect(g, cx - 7, 7 + by, 12, 2, PAL.hairHi);
    return;
  }

  rect(g, cx - 9, 4 + by, 18, 3, PAL.outline);
  rect(g, cx - 12, 6 + by, 24, 5, PAL.outline);
  rect(g, cx - 13, 9 + by, 26, 6, PAL.outline);

  if (isUp || isUpDiag) {
    rect(g, cx - 8, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 22, 8, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 24, 6, PAL.hairMid);
    rect(g, cx - 12, 15 + by, 24, 2, PAL.hairDark);
    rect(g, cx - 11, 16 + by, 22, 2, PAL.outline);
    rect(g, cx - 7, 7 + by, 14, 2, PAL.hairHi);
  } else {
    rect(g, cx - 8, 5 + by, 16, 2, PAL.hairHi);
    rect(g, cx - 11, 7 + by, 22, 5, PAL.hairMid);
    rect(g, cx - 12, 10 + by, 24, 3, PAL.hairMid);
    const shift = isDownDiag ? 2 : 0;
    rect(g, cx - 11 + shift, 12 + by, 22 - shift, 2, PAL.hairDark);
    rect(g, cx - 5 + shift, 10 + by, 1, 3, PAL.hairDark);
    rect(g, cx + 4 + shift, 10 + by, 1, 3, PAL.hairDark);
    rect(g, cx - 12, 12 + by, 3, 4, PAL.hairDark);
    rect(g, cx + 9, 12 + by, 3, 4, PAL.hairDark);
    rect(g, cx - 7, 7 + by, 13, 2, PAL.hairHi);
  }
}

function drawPlayer8Dir(g, dir, phase) {
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

  let bob = 0, legL = 0, legR = 0, armL = 0, armR = 0, scarf = 0;
  if (phase === 1) { bob = 1; scarf = 1; }
  else if (phase === 2) { bob = -1; legL = -4; legR = 4; armL = 3; armR = -3; scarf = -1; }
  else if (phase === 3) { legL = -1; legR = 1; }
  else if (phase === 4) { bob = -1; legL = 4; legR = -4; armL = -3; armR = 3; scarf = 2; }
  else if (phase === 5) { legL = 1; legR = -1; scarf = 1; }

  const cx = 32, footY = 60, by = bob, hipY = 42 + by;

  if (!isSide) {
    const lx = cx - 9, rx = cx + 2;
    const llLen = 11 + Math.round(legL * 0.45);
    const rlLen = 11 + Math.round(legR * 0.45);
    rect(g, lx - 1, hipY - 1, 9, llLen + 7, PAL.outline);
    rect(g, lx, hipY, 7, llLen, PAL.pantsMid);
    rect(g, lx, hipY, 2, llLen, PAL.pantsHi);
    rect(g, lx + 5, hipY, 2, llLen, PAL.pantsDark);
    const blY = Math.min(footY - 5, hipY + llLen);
    rect(g, lx - 1, blY, 8, 5, PAL.bootMid);
    rect(g, lx - 1, blY + 3, 8, 2, PAL.bootDark);
    rect(g, lx, blY, 5, 1, PAL.bootHi);

    rect(g, rx - 1, hipY - 1, 9, rlLen + 7, PAL.outline);
    rect(g, rx, hipY, 7, rlLen, PAL.pantsMid);
    rect(g, rx + 5, hipY, 2, rlLen, PAL.pantsDark);
    rect(g, rx, hipY, 2, rlLen, PAL.pantsHi);
    const brY = Math.min(footY - 5, hipY + rlLen);
    rect(g, rx, brY, 8, 5, PAL.bootMid);
    rect(g, rx, brY + 3, 8, 2, PAL.bootDark);
    rect(g, rx + 2, brY, 5, 1, PAL.bootHi);

    const armY = 26 + by;
    rect(g, cx - 15, armY + Math.round(armL * 0.6) - 1, 7, 16, PAL.outline);
    rect(g, cx - 14, armY + Math.round(armL * 0.6), 5, 11, PAL.jacketMid);
    rect(g, cx - 14, armY + Math.round(armL * 0.6), 2, 10, PAL.jacketHi);
    rect(g, cx - 14, armY + Math.round(armL * 0.6) + 11, 5, 3, PAL.skinMid);

    rect(g, cx + 8, armY + Math.round(armR * 0.6) - 1, 7, 16, PAL.outline);
    rect(g, cx + 9, armY + Math.round(armR * 0.6), 5, 11, PAL.jacketMid);
    rect(g, cx + 12, armY + Math.round(armR * 0.6), 2, 10, PAL.jacketDark);
    rect(g, cx + 9, armY + Math.round(armR * 0.6) + 11, 5, 3, PAL.skinMid);

    rect(g, cx - 11, 24 + by, 22, 20, PAL.outline);
    rect(g, cx - 10, 25 + by, 20, 18, PAL.jacketMid);
    rect(g, cx - 10, 25 + by, 5, 16, PAL.jacketHi);
    rect(g, cx + 6, 25 + by, 4, 17, PAL.jacketDark);
    rect(g, cx - 10, 41 + by, 20, 2, PAL.jacketDark);

    if (!isUp && !isUpDiag) {
      rect(g, cx - 2, 26 + by, 4, 15, PAL.jacketDark);
      rect(g, cx - 1, 26 + by, 2, 15, PAL.shirt);
    } else {
      rect(g, cx - 9, 25 + by, 18, 16, PAL.outline);
      rect(g, cx - 8, 26 + by, 16, 14, PAL.packMid);
      rect(g, cx - 8, 26 + by, 16, 3, PAL.packHi);
      rect(g, cx - 8, 36 + by, 16, 4, PAL.packDark);
    }

    rect(g, cx - 10, 22 + by, 20, 5, PAL.outline);
    rect(g, cx - 9, 23 + by, 18, 3, PAL.scarfMid);
    rect(g, cx - 8, 23 + by, 10, 1, PAL.scarfLight);
    if (!isUp && !isUpDiag) {
      rect(g, cx + 2 + scarf, 26 + by, 5, 7, PAL.outline);
      rect(g, cx + 3 + scarf, 26 + by, 3, 6, PAL.scarfMid);
      rect(g, cx + 3 + scarf, 26 + by, 1, 5, PAL.scarfLight);
    }

    rect(g, cx - 10, 7 + by, 20, 16, PAL.outline);
    rect(g, cx - 11, 9 + by, 22, 12, PAL.outline);
    if (isUp) {
      rect(g, cx - 10, 8 + by, 20, 14, PAL.hairMid);
    } else {
      const fx = isDownDiag ? 2 : (isUpDiag ? 3 : 0);
      rect(g, cx - 9, 12 + by, 18, 10, PAL.skinMid);
      rect(g, cx - 9, 12 + by, 13, 6, PAL.skinLight);
      rect(g, cx - 8, 20 + by, 16, 2, PAL.skinShade);
      if (!isUpDiag) {
        rect(g, cx - 6 + fx, 15 + by, 3, 4, PAL.eye);
        rect(g, cx + 2 + fx, 15 + by, 3, 4, PAL.eye);
        rect(g, cx - 5 + fx, 15 + by, 1, 2, PAL.eyeGlint);
        rect(g, cx + 3 + fx, 15 + by, 1, 2, PAL.eyeGlint);
        rect(g, cx - 2 + fx, 20 + by, 4, 1, PAL.skinShade);
      }
    }
    drawBowlCutHair(g, cx, by, baseDir);
  } else {
    rect(g, cx - 4 - armR, 26 + by, 7, 14, PAL.outline);
    rect(g, cx - 3 - armR, 27 + by, 5, 10, PAL.jacketDark);
    rect(g, cx - 3 - armR, 37 + by, 5, 3, PAL.skinShade);

    rect(g, cx - 5 - Math.round(legR * 0.8), hipY - 1, 8, 17, PAL.outline);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY, 6, 11, PAL.pantsDark);
    rect(g, cx - 4 - Math.round(legR * 0.8), hipY + 11, 8, 5, PAL.bootDark);

    rect(g, cx - 3 + Math.round(legL * 0.8), hipY - 1, 8, 18, PAL.outline);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 6, 12, PAL.pantsMid);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY, 2, 11, PAL.pantsHi);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 12, 9, 5, PAL.bootMid);
    rect(g, cx - 2 + Math.round(legL * 0.8), hipY + 15, 9, 2, PAL.bootDark);
    rect(g, cx, hipY + 12, 6, 1, PAL.bootHi);

    rect(g, cx - 14, 25 + by, 8, 16, PAL.outline);
    rect(g, cx - 13, 26 + by, 6, 14, PAL.packMid);
    rect(g, cx - 13, 26 + by, 6, 3, PAL.packHi);

    rect(g, cx - 8, 24 + by, 16, 20, PAL.outline);
    rect(g, cx - 7, 25 + by, 14, 18, PAL.jacketMid);
    rect(g, cx + 2, 25 + by, 5, 16, PAL.jacketHi);
    rect(g, cx - 7, 25 + by, 4, 17, PAL.jacketDark);

    rect(g, cx - 8, 22 + by, 16, 5, PAL.outline);
    rect(g, cx - 7, 23 + by, 14, 3, PAL.scarfMid);
    rect(g, cx - 6, 23 + by, 9, 1, PAL.scarfLight);
    rect(g, cx - 11 - Math.abs(scarf), 25 + by, 5, 5, PAL.outline);
    rect(g, cx - 10 - Math.abs(scarf), 26 + by, 3, 3, PAL.scarfMid);

    rect(g, cx - 3 + armL, 26 + by, 7, 15, PAL.outline);
    rect(g, cx - 2 + armL, 27 + by, 5, 10, PAL.jacketMid);
    rect(g, cx + 1 + armL, 27 + by, 2, 9, PAL.jacketHi);
    rect(g, cx - 2 + armL, 37 + by, 5, 3, PAL.skinMid);

    rect(g, cx - 10, 7 + by, 20, 16, PAL.outline);
    rect(g, cx - 4, 12 + by, 13, 10, PAL.skinMid);
    rect(g, cx + 1, 12 + by, 8, 6, PAL.skinLight);
    rect(g, cx - 4, 20 + by, 12, 2, PAL.skinShade);
    rect(g, cx + 9, 16 + by, 1, 2, PAL.skinLight);
    rect(g, cx + 4, 15 + by, 3, 4, PAL.eye);
    rect(g, cx + 6, 15 + by, 1, 2, PAL.eyeGlint);
    drawBowlCutHair(g, cx, by, "right");
  }
  g.restore();
}

// ---- ZOMBIE TRADICIONAL 64x64: SIEMPRE CON BRAZOS EXTENDIDOS AL FRENTE (8 DIRECCIONES) ----
function drawClassicZombie8Dir(g, dir, phase) {
  const mirror = dir === "left" || dir === "down_left" || dir === "up_left";
  const baseDir = mirror ? dir.replace("left", "right") : dir;
  const isSide = baseDir === "right";
  const isUp = baseDir === "up";
  const isUpDiag = baseDir === "up_right";
  const isDownDiag = baseDir === "down_right";

  g.save();
  if (mirror) { g.translate(SPRITE_SIZE, 0); g.scale(-1, 1); }

  const bob = phase % 2 === 0 ? -1 : 1;
  const legL = phase === 0 ? -3 : (phase === 2 ? 3 : 0);
  const legR = -legL;
  const armReach = phase === 1 ? 2 : (phase === 3 ? -1 : 0);
  const cx = 32, by = bob, hipY = 43 + by;

  // Piernas arrastrándose
  rect(g, cx - 9, hipY - 1, 8, 17 + Math.round(legL * 0.4), PAL.outline);
  rect(g, cx - 8, hipY, 6, 15 + Math.round(legL * 0.4), PAL.zClothD);
  rect(g, cx + 2, hipY - 1, 8, 17 + Math.round(legR * 0.4), PAL.outline);
  rect(g, cx + 3, hipY, 6, 15 + Math.round(legR * 0.4), PAL.zCloth);

  if (isSide) {
    // Brazo trasero extendido recto al frente
    rect(g, cx + 2, 24 + by, 21 + armReach, 7, PAL.outline);
    rect(g, cx + 3, 25 + by, 13 + armReach, 5, PAL.zClothD);
    rect(g, cx + 16 + armReach, 25 + by, 6, 5, PAL.zSkinD);
    // Dedos agarrando
    rect(g, cx + 22 + armReach, 25 + by, 2, 2, PAL.zSkinD);
    rect(g, cx + 22 + armReach, 28 + by, 2, 2, PAL.zSkinD);

    // Torso encorvado
    rect(g, cx - 8, 25 + by, 17, 19, PAL.outline);
    rect(g, cx - 7, 26 + by, 15, 17, PAL.zCloth);
    rect(g, cx + 2, 30 + by, 5, 5, PAL.zStain);

    // Cabeza inclinada al frente
    rect(g, cx - 6, 8 + by, 19, 17, PAL.outline);
    rect(g, cx - 5, 10 + by, 17, 14, PAL.zSkinM);
    rect(g, cx + 2, 10 + by, 9, 8, PAL.zSkinL);
    rect(g, cx + 6, 15 + by, 3, 3, PAL.outline);
    rect(g, cx + 7, 16 + by, 1, 1, PAL.zEye);
    rect(g, cx + 6, 19 + by, 5, 3, PAL.zStain);
    rect(g, cx - 6, 8 + by, 14, 5, PAL.zClothD);

    // Brazo delantero extendido LARGO hacia adelante
    rect(g, cx + 2, 28 + by, 23 + armReach, 7, PAL.outline);
    rect(g, cx + 3, 29 + by, 14 + armReach, 5, PAL.zCloth);
    rect(g, cx + 17 + armReach, 29 + by, 7, 5, PAL.zSkinM);
    rect(g, cx + 20 + armReach, 29 + by, 4, 2, PAL.zSkinL);
    rect(g, cx + 24 + armReach, 29 + by, 2, 2, PAL.zSkinM);
    rect(g, cx + 24 + armReach, 32 + by, 2, 2, PAL.zSkinM);
  } else {
    // Brazos extendidos HACIA EL FRENTE (en up/down/diagonales se ven proyectados!)
    const reachX = isDownDiag || isUpDiag ? 14 : 0;
    const reachY = isUp || isUpDiag ? -8 : 6;
    if (isUp || isUpDiag) {
      // Brazos extendidos hacia arriba/lejos conectados a los hombros
      const oxL = isUpDiag ? -10 : -14;
      const oxR = isUpDiag ? 8 : 8;
      rect(g, cx + oxL, 21 + reachY + by, 7, 15, PAL.outline);
      rect(g, cx + oxL + 1, 22 + reachY + by, 5, 7, PAL.zSkinM);
      rect(g, cx + oxL + 1, 28 + reachY + by, 5, 7, PAL.zCloth);

      rect(g, cx + oxR, 20 + reachY + by, 7, 16, PAL.outline);
      rect(g, cx + oxR + 1, 21 + reachY + by, 5, 7, PAL.zSkinL);
      rect(g, cx + oxR + 1, 27 + reachY + by, 5, 8, PAL.zCloth);
    }

    // Torso
    rect(g, cx - 10, 24 + by, 20, 20, PAL.outline);
    rect(g, cx - 9, 25 + by, 18, 18, PAL.zCloth);
    rect(g, cx - 5, 29 + by, 5, 4, PAL.zStain);
    rect(g, cx + 3, 34 + by, 4, 5, PAL.zClothD);

    // Cabeza
    rect(g, cx - 10, 7 + by, 20, 17, PAL.outline);
    if (isUp) {
      rect(g, cx - 9, 8 + by, 18, 15, PAL.zSkinD);
      rect(g, cx - 9, 8 + by, 18, 6, PAL.zClothD);
    } else {
      const fx = isDownDiag ? 3 : 0;
      rect(g, cx - 9, 9 + by, 18, 14, PAL.zSkinM);
      rect(g, cx - 8, 9 + by, 12, 7, PAL.zSkinL);
      rect(g, cx - 6 + fx, 14 + by, 3, 3, PAL.outline);
      rect(g, cx + 2 + fx, 14 + by, 3, 3, PAL.outline);
      rect(g, cx - 5 + fx, 15 + by, 1, 1, PAL.zEye);
      rect(g, cx + 3 + fx, 15 + by, 1, 1, PAL.zEye);
      rect(g, cx - 4 + fx, 18 + by, 7, 3, PAL.zStain);
      rect(g, cx - 9, 7 + by, 18, 4, PAL.zClothD);
    }

    if (!isUp && !isUpDiag) {
      // Ambos brazos extendidos hacia el jugador (con manos/garras al frente!)
      const lx = isDownDiag ? cx - 6 : cx - 13;
      const rx = isDownDiag ? cx + 8 : cx + 6;
      rect(g, lx, 28 + by + armReach, 8, 14 + (isDownDiag ? -2 : 2), PAL.outline);
      rect(g, lx + 1, 29 + by + armReach, 6, 8, PAL.zCloth);
      rect(g, lx + 1, 36 + by + armReach, 6, 5, PAL.zSkinM);
      rect(g, lx + 1, 39 + by + armReach, 6, 2, PAL.zSkinL);

      rect(g, rx + Math.round(reachX * 0.2), 28 + by - armReach, 8, 14 + (isDownDiag ? -2 : 2), PAL.outline);
      rect(g, rx + 1 + Math.round(reachX * 0.2), 29 + by - armReach, 6, 8, PAL.zCloth);
      rect(g, rx + 1 + Math.round(reachX * 0.2), 36 + by - armReach, 6, 5, PAL.zSkinL);
      rect(g, rx + 1 + Math.round(reachX * 0.2), 39 + by - armReach, 6, 2, PAL.zStain);
    }
  }
  g.restore();
}

// ---- ESPECIAL 1: BRUTO MUSGOSO (referencia descarga.jfif, 80x80) ----
function drawHulkSprite(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(80, 0); g.scale(-1, 1); }
  const bob = phase % 2 === 0 ? 0 : 2;
  const stride = phase % 2 === 0 ? -3 : 3;

  // Pierna trasera oscura
  rect(g, 18 - stride, 52 + bob, 14, 21, PAL.outline);
  rect(g, 20 - stride, 54 + bob, 10, 17, PAL.zClothD);
  // Espalda / joroba masiva musgosa
  rect(g, 10, 16 + bob, 50, 44, PAL.outline);
  rect(g, 18, 10 + bob, 36, 14, PAL.outline);
  rect(g, 12, 18 + bob, 46, 40, PAL.hulkM);
  rect(g, 18, 12 + bob, 34, 16, PAL.hulkL);
  rect(g, 12, 34 + bob, 16, 22, PAL.hulkD);
  // Manchas musgosas / pústulas
  for (let i = 0; i < 16; i++) {
    const mx = 16 + Math.floor(hash2D(i, 7) * 34);
    const my = 18 + Math.floor(hash2D(i, 19) * 30);
    rect(g, mx, my + bob, 4, 4, i % 2 === 0 ? PAL.hulkMoss : PAL.hulkD);
  }
  // Brazo trasero enorme arrastrando sangre
  rect(g, 14 + stride, 30 + bob, 17, 42, PAL.outline);
  rect(g, 16 + stride, 32 + bob, 13, 30, PAL.hulkM);
  rect(g, 16 + stride, 58 + bob, 13, 12, PAL.hulkBlood);
  rect(g, 18 + stride, 62 + bob, 9, 8, PAL.hulkBloodD);
  // Brazo delantero gigantesco con nudillos ensangrentados
  rect(g, 42 - stride, 28 + bob, 20, 45, PAL.outline);
  rect(g, 44 - stride, 30 + bob, 16, 30, PAL.hulkL);
  rect(g, 44 - stride, 42 + bob, 10, 16, PAL.hulkMoss);
  rect(g, 44 - stride, 60 + bob, 16, 11, PAL.hulkBlood);
  rect(g, 46 - stride, 66 + bob, 12, 5, PAL.hulkBloodD);
  // Cabeza hundida entre los hombros con ojos amarillos y boca sangrienta
  rect(g, 46, 20 + bob, 22, 22, PAL.outline);
  rect(g, 48, 22 + bob, 18, 18, PAL.hulkL);
  rect(g, 54, 26 + bob, 4, 4, PAL.outline);
  rect(g, 61, 26 + bob, 4, 4, PAL.outline);
  rect(g, 55, 27 + bob, 2, 2, PAL.hulkEye);
  rect(g, 62, 27 + bob, 2, 2, PAL.hulkEye);
  rect(g, 52, 32 + bob, 13, 7, PAL.hulkBloodD);
  rect(g, 53, 33 + bob, 11, 2, PAL.hulkBlood);
  // Pierna delantera
  rect(g, 34 + stride, 54 + bob, 14, 20, PAL.outline);
  rect(g, 36 + stride, 56 + bob, 10, 16, PAL.zCloth);
  g.restore();
}

// ---- ESPECIAL 2: COLOSO DESOLLADO (referencia Captura_de_pantalla, 78x78) ----
function drawFlayedSprite(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(78, 0); g.scale(-1, 1); }
  const bob = phase % 2 === 0 ? 0 : 1;
  const stride = phase % 2 === 0 ? -3 : 3;

  // Piernas musculosas con fémur expuesto
  rect(g, 22 - stride, 48 + bob, 14, 24, PAL.outline);
  rect(g, 24 - stride, 50 + bob, 10, 20, PAL.flayD);
  rect(g, 27 - stride, 54 + bob, 4, 10, PAL.flayBoneD);

  rect(g, 42 + stride, 48 + bob, 14, 24, PAL.outline);
  rect(g, 44 + stride, 50 + bob, 10, 20, PAL.flayM);
  rect(g, 47 + stride, 54 + bob, 4, 10, PAL.flayBone);

  // Torso enorme sin piel
  rect(g, 16, 16 + bob, 46, 36, PAL.outline);
  rect(g, 18, 18 + bob, 42, 32, PAL.flayM);
  rect(g, 20, 18 + bob, 20, 16, PAL.flayL);
  // Clavículas y costillas expuestas
  rect(g, 20, 18 + bob, 12, 4, PAL.flayBone);
  rect(g, 46, 18 + bob, 12, 4, PAL.flayBone);
  rect(g, 27, 27 + bob, 24, 18, PAL.flayInner);
  for (let r = 0; r < 3; r++) {
    rect(g, 25, 28 + r * 5 + bob, 10, 2, PAL.flayBone);
    rect(g, 43, 28 + r * 5 + bob, 10, 2, PAL.flayBone);
  }
  // Cráneo pequeño arriba
  rect(g, 30, 5 + bob, 18, 16, PAL.outline);
  rect(g, 32, 7 + bob, 14, 12, PAL.flayBone);
  rect(g, 34, 11 + bob, 4, 4, PAL.outline);
  rect(g, 40, 11 + bob, 4, 4, PAL.outline);
  rect(g, 36, 16 + bob, 6, 2, PAL.flayInner);
  // Brazos pesados con hueso + garras pálidas
  rect(g, 8 + stride, 20 + bob, 12, 38, PAL.outline);
  rect(g, 10 + stride, 22 + bob, 8, 28, PAL.flayL);
  rect(g, 12 + stride, 24 + bob, 3, 18, PAL.flayBone);
  rect(g, 7 + stride, 50 + bob, 12, 8, PAL.flayBone);

  rect(g, 58 - stride, 20 + bob, 12, 38, PAL.outline);
  rect(g, 60 - stride, 22 + bob, 8, 28, PAL.flayD);
  rect(g, 62 - stride, 24 + bob, 3, 18, PAL.flayBoneD);
  rect(g, 59 - stride, 50 + bob, 12, 8, PAL.flayBoneD);
  g.restore();
}

// ---- ESPECIAL 3: ACECHADOR CARMESÍ (referencia descarga_(1).jfif, 64x64) ----
function drawCrawlerSprite(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(64, 0); g.scale(-1, 1); }
  const leap = phase % 2 === 0 ? 0 : -2;
  const s = phase % 2 === 0 ? 3 : -3;

  // Patas traseras flexionadas tipo felino/acechador
  rect(g, 10 - s, 32 + leap, 10, 24, PAL.outline);
  rect(g, 12 - s, 34 + leap, 6, 20, PAL.crawlD);
  rect(g, 6 - s, 52 + leap, 8, 4, PAL.crawlD);

  // Cuerpo encorvado carmesí
  rect(g, 12, 20 + leap, 34, 22, PAL.outline);
  rect(g, 14, 22 + leap, 30, 18, PAL.crawlM);
  rect(g, 18, 22 + leap, 22, 6, PAL.crawlL);
  // Espina dorsal rugosa
  rect(g, 22, 18 + leap, 4, 4, PAL.crawlL);
  rect(g, 29, 17 + leap, 4, 5, PAL.crawlL);
  rect(g, 35, 19 + leap, 4, 4, PAL.crawlM);

  // Cabeza con fauces abiertas y colmillos
  rect(g, 34, 22 + leap, 22, 20, PAL.outline);
  rect(g, 36, 24 + leap, 18, 16, PAL.crawlL);
  rect(g, 42, 27 + leap, 5, 4, PAL.outline);
  rect(g, 49, 27 + leap, 4, 4, PAL.outline);
  // Boca enorme
  rect(g, 40, 32 + leap, 15, 8, "#29091a");
  rect(g, 42, 32 + leap, 2, 2, PAL.crawlTeeth);
  rect(g, 46, 32 + leap, 2, 2, PAL.crawlTeeth);
  rect(g, 50, 32 + leap, 2, 2, PAL.crawlTeeth);
  rect(g, 44, 38 + leap, 2, 2, PAL.crawlTeeth);

  // Patas delanteras largas con garras abiertas
  rect(g, 28 + s, 36 + leap, 8, 20, PAL.outline);
  rect(g, 30 + s, 37 + leap, 4, 17, PAL.crawlL);
  rect(g, 30 + s, 53 + leap, 10, 4, PAL.crawlL);
  rect(g, 40 - s, 39 + leap, 7, 17, PAL.outline);
  rect(g, 42 - s, 40 + leap, 4, 14, PAL.crawlM);
  rect(g, 42 - s, 53 + leap, 9, 4, PAL.crawlL);
  g.restore();
}

// ---- ESPECIAL 4: INFECTADO ASTADO (referencia descarga.gif, 80x84) ----
function drawHornedSprite(g, facingLeft, phase) {
  g.save();
  if (facingLeft) { g.translate(80, 0); g.scale(-1, 1); }
  const bob = phase % 2 === 0 ? 0 : 2;
  const stride = phase % 2 === 0 ? -3 : 3;

  // Cuernos oscuros retorcidos
  rect(g, 34, 2 + bob, 5, 16, PAL.hornD);
  rect(g, 30, 0 + bob, 5, 8, PAL.hornBlood);
  rect(g, 42, 4 + bob, 5, 14, PAL.hornBlood);
  rect(g, 45, 1 + bob, 5, 6, PAL.hornD);

  // Cabeza inclinada con DOS CLAVOS DE HIERRO
  rect(g, 34, 16 + bob, 18, 18, PAL.outline);
  rect(g, 36, 18 + bob, 14, 14, PAL.hornL);
  rect(g, 42, 24 + bob, 8, 7, PAL.hornBlood);
  // Clavos metálicos saliendo de la frente
  rect(g, 48, 18 + bob, 10, 2, PAL.hornNail);
  rect(g, 57, 17 + bob, 2, 4, PAL.hornNail);
  rect(g, 48, 22 + bob, 8, 2, PAL.hornNail);
  rect(g, 55, 21 + bob, 2, 4, PAL.hornNail);

  // Piernas largas enraizadas
  rect(g, 26 - stride, 48 + bob, 10, 28, PAL.outline);
  rect(g, 28 - stride, 50 + bob, 6, 24, PAL.hornD);
  rect(g, 20 - stride, 74 + bob, 18, 4, PAL.hornBlood);

  rect(g, 42 + stride, 48 + bob, 10, 28, PAL.outline);
  rect(g, 44 + stride, 50 + bob, 6, 24, PAL.hornM);
  rect(g, 38 + stride, 74 + bob, 18, 4, PAL.hornD);

  // Torso alto flaco + taparrabos
  rect(g, 24, 28 + bob, 26, 24, PAL.outline);
  rect(g, 26, 30 + bob, 22, 18, PAL.hornM);
  rect(g, 28, 30 + bob, 10, 14, PAL.hornL);
  rect(g, 24, 44 + bob, 26, 11, PAL.hornCloth);

  // Brazos largos tipo rama/garra
  rect(g, 16 + stride, 30 + bob, 9, 34, PAL.outline);
  rect(g, 18 + stride, 32 + bob, 5, 28, PAL.hornBlood);
  rect(g, 12 + stride, 56 + bob, 10, 5, PAL.hornD);

  rect(g, 48 - stride, 30 + bob, 9, 36, PAL.outline);
  rect(g, 50 - stride, 32 + bob, 5, 30, PAL.hornL);
  rect(g, 50 - stride, 60 + bob, 10, 6, PAL.hornD);
  g.restore();
}

function buildPlayerBank() {
  const bank = {};
  for (const dir of DIRS_8) {
    bank[dir] = [];
    for (let p = 0; p < 6; p++) {
      const [c, g] = makeCanvas(SPRITE_SIZE, SPRITE_SIZE);
      drawPlayer8Dir(g, dir, p);
      bank[dir].push(c);
    }
  }
  return bank;
}

function buildClassicZombieBank() {
  const bank = {};
  for (const dir of DIRS_8) {
    bank[dir] = [];
    for (let p = 0; p < 4; p++) {
      const [c, g] = makeCanvas(SPRITE_SIZE, SPRITE_SIZE);
      drawClassicZombie8Dir(g, dir, p);
      bank[dir].push(c);
    }
  }
  return bank;
}

function buildSpecialBank(w, h, fn) {
  const bank = { left: [], right: [] };
  for (let p = 0; p < 4; p++) {
    const [cl, gl] = makeCanvas(w, h); fn(gl, true, p); bank.left.push(cl);
    const [cr, gr] = makeCanvas(w, h); fn(gr, false, p); bank.right.push(cr);
  }
  return bank;
}

// ---- MUNDO PIXEL-ART (LOSAS TEAL + SOMBRAS ÍNDIGO + FAROLES CÁLIDOS) ----
function drawPuddle(g, p) {
  const ry = Math.max(4, Math.floor(p.h / 2));
  const rx = Math.floor(p.w / 2);
  const pcx = p.x + rx, pcy = p.y + ry;
  for (let dy = -ry; dy <= ry; dy += 2) {
    const t = dy / ry;
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (span <= 2) continue;
    const jitter = Math.round((hash2D(pcx, pcy + dy) - 0.5) * 6);
    rect(g, pcx - span + jitter, pcy + dy, span * 2, 2, PAL.puddleDark);
    if (Math.abs(dy) <= ry - 2 && span > 6) rect(g, pcx - span + 4 + jitter, pcy + dy, (span - 4) * 2, 2, PAL.puddleMid);
  }
  rect(g, pcx - Math.floor(rx * 0.4), pcy - Math.floor(ry * 0.45), Math.floor(rx * 0.65), 2, PAL.puddleHi);
}

function drawBuilding(g, b) {
  // Vereda perimetral con losas teal agrietadas
  rect(g, b.x - 48, b.y - 48, b.w + 96, b.h + 96, PAL.stoneMid);
  for (let y = Math.max(0, b.y - 48); y < Math.min(WORLD_H, b.y + b.h + 48); y += 22) {
    for (let x = Math.max(0, b.x - 48); x < Math.min(WORLD_W, b.x + b.w + 48); x += 28) {
      const n = hash2D(x, y);
      rect(g, x, y, 27, 21, n > 0.68 ? PAL.stoneHi : (n < 0.28 ? PAL.stoneDark : PAL.stoneMid));
      rect(g, x, y + 21, 28, 1, PAL.stoneSeam);
      rect(g, x + 27, y, 1, 22, PAL.stoneSeam);
    }
  }
  rect(g, b.x - 48, b.y + b.h + 44, b.w + 96, 4, PAL.curbTop);
  rect(g, b.x - 48, b.y - 48, b.w + 96, 4, PAL.curbTop);

  // Sombra violeta larga
  rect(g, b.x + 8, b.y + b.h, b.w, 16, "rgba(11, 10, 26, 0.62)");

  const facadeH = 66;
  const roofH = Math.max(28, b.h - facadeH);
  const wallColor = b.style === 0 ? PAL.wallMid : (b.style === 1 ? PAL.wallAlt : PAL.wallDeep);

  // Azotea fría con borde teal
  rect(g, b.x, b.y, b.w, roofH, PAL.roofDeep);
  rect(g, b.x + 8, b.y + 8, b.w - 16, roofH - 16, PAL.roofMid);
  rect(g, b.x, b.y, b.w, 4, PAL.roofEdge);
  rect(g, b.x, b.y + roofH - 4, b.w, 4, PAL.roofEdge);
  rect(g, b.x, b.y, 4, roofH, PAL.roofEdge);
  rect(g, b.x + b.w - 4, b.y, 4, roofH, PAL.roofEdge);

  if (b.w >= 180 && roofH >= 80) {
    rect(g, b.x + 28, b.y + 26, 38, 24, PAL.roofDeep);
    rect(g, b.x + 30, b.y + 28, 34, 20, PAL.wallMid);
    rect(g, b.x + 34, b.y + 32, 26, 12, PAL.shutterDark);
  }

  // Fachada sur con ventanas frías/cálidas y borde coral sutil
  const fy = b.y + roofH;
  rect(g, b.x, fy, b.w, facadeH, wallColor);
  rect(g, b.x, fy, b.w, 4, PAL.wallHi);
  rect(g, b.x, fy + facadeH - 10, b.w, 10, PAL.wallDeep);

  for (let wx = b.x + 18; wx + 34 < b.x + b.w - 14; wx += 58) {
    const r = hash2D(wx, fy);
    if (r > 0.42) {
      const litWarm = r > 0.8;
      rect(g, wx, fy + 14, 28, 26, PAL.winFrame);
      rect(g, wx + 2, fy + 16, 24, 22, litWarm ? PAL.winWarm : PAL.winGlass);
      rect(g, wx + 4, fy + 18, 7, 5, litWarm ? PAL.winWarmHi : PAL.wallHi);
      rect(g, wx + 13, fy + 16, 2, 22, PAL.winFrame);
      rect(g, wx - 2, fy + 40, 32, 3, PAL.wallHi);
      if (litWarm) {
        rect(g, wx - 4, fy + 43, 36, 4, "rgba(255, 157, 66, 0.25)");
      }
    } else {
      rect(g, wx - 2, fy + 16, 38, facadeH - 16, PAL.shutterDark);
      rect(g, wx, fy + 18, 34, facadeH - 18, PAL.shutterMid);
      for (let sy = fy + 21; sy < fy + facadeH - 2; sy += 5) {
        rect(g, wx, sy, 34, 1, PAL.shutterDark);
        rect(g, wx, sy + 1, 34, 1, PAL.shutterHi);
      }
      // Borde inferior cálido de neón/antorcha lejana
      rect(g, wx, fy + facadeH - 2, 34, 2, PAL.wallCoral);
    }
  }
}

function buildWorldCanvas() {
  const [c, g] = makeCanvas(WORLD_W, WORLD_H);

  // Base losas teal-slate con textura de piedra agrietada
  rect(g, 0, 0, WORLD_W, WORLD_H, PAL.stoneDark);
  for (let y = 0; y < WORLD_H; y += 28) {
    for (let x = 0; x < WORLD_W; x += 36) {
      const n = hash2D(x, y);
      rect(g, x, y, 34, 26, n > 0.65 ? PAL.stoneHi : (n > 0.25 ? PAL.stoneMid : PAL.stoneDark));
      rect(g, x, y + 26, 36, 2, PAL.stoneSeam);
      rect(g, x + 34, y, 2, 28, PAL.stoneSeam);
    }
  }

  // Avenidas horizontales
  H_ROADS.forEach((hr) => {
    rect(g, 0, hr.y, WORLD_W, hr.h, PAL.roadBase);
    rect(g, 0, hr.y, WORLD_W, 5, PAL.curbFace);
    rect(g, 0, hr.y + hr.h - 5, WORLD_W, 5, PAL.curbFace);
    const cy = hr.y + hr.h / 2 - 2;
    for (let x = 18; x < WORLD_W; x += 84) rect(g, x, cy, 46, 4, PAL.lane);
  });

  // Calles verticales
  V_ROADS.forEach((vr) => {
    rect(g, vr.x, 0, vr.w, WORLD_H, PAL.roadBase);
    rect(g, vr.x, 0, 5, WORLD_H, PAL.curbFace);
    rect(g, vr.x + vr.w - 5, 0, 5, WORLD_H, PAL.curbFace);
    const cx = vr.x + vr.w / 2 - 2;
    for (let y = 18; y < WORLD_H; y += 84) rect(g, cx, y, 4, 46, PAL.lane);
  });

  // Losas sueltas / textura en la pista
  H_ROADS.forEach((hr) => {
    for (let y = hr.y + 10; y < hr.y + hr.h - 12; y += 16) {
      for (let x = 8; x < WORLD_W; x += 28) {
        const n = hash2D(x, y);
        if (n > 0.88) rect(g, x, y, 16, 10, PAL.roadTile);
        else if (n < 0.08) rect(g, x, y, 12, 2, PAL.roadCrack);
      }
    }
  });

  // Cruces peatonales con franjas alargadas limpias
  H_ROADS.forEach((hr) => {
    V_ROADS.forEach((vr) => {
      for (let i = 0; i < 6; i++) {
        rect(g, vr.x + 14 + i * 29, hr.y - 2, 14, 24, PAL.crosswalk);
        rect(g, vr.x + 14 + i * 29, hr.y + hr.h - 22, 14, 24, PAL.crosswalk);
        rect(g, vr.x - 2, hr.y + 14 + i * 29, 24, 14, PAL.crosswalk);
        rect(g, vr.x + vr.w - 22, hr.y + 14 + i * 29, 24, 14, PAL.crosswalk);
      }
    });
  });

  PUDDLES.forEach((p) => drawPuddle(g, p));
  BUILDINGS.forEach((b) => drawBuilding(g, b));

  // Pozos de luz cálida ámbar/coral y teal frío sobre la calle
  LAMP_POSTS.forEach((lp) => {
    const grd = g.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y, 88);
    if (lp.warm) {
      grd.addColorStop(0, "rgba(255, 157, 66, 0.28)");
      grd.addColorStop(0.5, "rgba(242, 94, 82, 0.12)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
    } else {
      grd.addColorStop(0, "rgba(112, 196, 206, 0.26)");
      grd.addColorStop(1, "rgba(0,0,0,0)");
    }
    g.fillStyle = grd;
    g.fillRect(lp.x - 90, lp.y - 90, 180, 180);
  });

  return c;
}

function drawLampPost(g, sx, sy, warm, now) {
  rect(g, sx - 4, sy - 4, 8, 5, PAL.lampDark);
  rect(g, sx - 2, sy - 58, 4, 56, PAL.lampDark);
  rect(g, sx - 1, sy - 58, 2, 54, PAL.lampMid);
  rect(g, sx - 2, sy - 60, 13, 4, PAL.lampDark);
  const flick = Math.sin(now * 0.008 + sx) > 0.2 ? 1 : 0;
  rect(g, sx + 5, sy - 56, 6, 4, warm ? PAL.lampWarm : PAL.puddleHi);
  rect(g, sx + 6, sy - 55, 4 - flick, 2, warm ? PAL.lampCore : "#e2f8fa");
}

// ---- ESTADO ----
const playerSprites = buildPlayerBank();
const classicZombieSprites = buildClassicZombieBank();
const specialBanks = {
  hulk: buildSpecialBank(80, 80, drawHulkSprite),
  flayed: buildSpecialBank(78, 78, drawFlayedSprite),
  crawler: buildSpecialBank(64, 64, drawCrawlerSprite),
  horned: buildSpecialBank(80, 84, drawHornedSprite)
};
const worldCanvas = buildWorldCanvas();
const [fogCanvas, fogCtx] = makeCanvas(VIEW_W, VIEW_H);

let unlocked = false;
let gameOver = false;
let camX = 0, camY = 0, shake = 0;
let alertTimer = 0;

const player = {
  x: 1200, y: 458, hp: 100, maxHp: 100, hurtTimer: 0,
  dir: "right", aimAngle: 0, moving: false,
  walkTime: 0, idleTime: 0, speedWalk: 118, speedRun: 170,
  ammo: MAX_AMMO, reloading: false, reloadTimer: 0,
  fireCd: 0, recoil: 0, muzzleTimer: 0, kills: 0
};

let zombies = [];
let tracers = [];
let particles = [];
let spawnTimer = 0.8;
const mouse = { sx: VIEW_W * 0.62, sy: VIEW_H * 0.5, wx: 1280, wy: 458, down: false };

const drizzle = Array.from({ length: 78 }, () => ({
  x: Math.random() * VIEW_W, y: Math.random() * VIEW_H,
  len: 5 + Math.floor(Math.random() * 6), spd: 155 + Math.random() * 75,
  alpha: 0.12 + Math.random() * 0.14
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

function showSpecialAlert(text) {
  if (!elSpecialAlert) return;
  elSpecialAlert.textContent = `⚠ ${text}`;
  elSpecialAlert.classList.remove("hidden");
  alertTimer = 2.6;
}

function syncHUD() {
  if (elHpFill) {
    const pct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    elHpFill.style.width = `${pct}%`;
    elHpFill.classList.toggle("low", pct <= 35);
  }
  if (elKills) elKills.textContent = `☠ ${player.kills}`;
  if (elAmmoCount) elAmmoCount.textContent = String(player.ammo);
  if (elShells) elShells.querySelectorAll(".az-shell").forEach((n, idx) => n.classList.toggle("empty", idx >= player.ammo));
  if (elReloadTag) {
    if (player.reloading) {
      elReloadTag.textContent = "RECARGANDO...";
      elReloadTag.classList.remove("hidden", "warn");
    } else if (player.ammo === 0) {
      elReloadTag.textContent = "PULSA [R]";
      elReloadTag.classList.remove("hidden");
      elReloadTag.classList.add("warn");
    } else elReloadTag.classList.add("hidden");
  }
}
function showGameHUD(show) {
  [elStatus, elAmmo, elHint].forEach((el) => el && el.classList.toggle("hidden", !show));
}

function resetGame() {
  player.x = 1200; player.y = 458; player.hp = player.maxHp; player.hurtTimer = 0;
  player.ammo = MAX_AMMO; player.reloading = false; player.reloadTimer = 0;
  player.fireCd = 0; player.recoil = 0; player.muzzleTimer = 0; player.kills = 0;
  player.dir = "right"; player.walkTime = 0; player.idleTime = 0;
  zombies = []; tracers = []; particles = []; spawnTimer = 0.7; shake = 0; alertTimer = 0;
  gameOver = false;
  if (elSpecialAlert) elSpecialAlert.classList.add("hidden");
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
  shake = Math.min(7, shake + 3.2);
  playGunshot();

  const ox = player.x + Math.cos(player.aimAngle) * 14;
  const oy = player.y - 26 + Math.sin(player.aimAngle) * 10;
  const dx = Math.cos(player.aimAngle);
  const dy = Math.sin(player.aimAngle);
  const maxDist = Math.min(310, Math.max(70, Math.hypot(mouse.wx - player.x, mouse.wy - (player.y - 22))));

  let hitX = ox + dx * maxDist, hitY = oy + dy * maxDist, hitZ = null, hitStep = maxDist;
  for (let d = 6; d <= maxDist; d += 5) {
    const px = ox + dx * d, py = oy + dy * d;
    if (pointHitsWall(px, py + 12, 2)) { hitX = px; hitY = py; hitStep = d; break; }
    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (z.hp <= 0) continue;
      if (Math.hypot(z.x - player.x, z.y - player.y) > VISION_VISIBLE_R + 10) continue;
      const cfg = ZOMBIE_TYPES[z.type] || ZOMBIE_TYPES.normal;
      if (Math.hypot(px - z.x, py - (z.y - (cfg.isSpecial ? 32 : 24))) <= cfg.radius + 8) {
        hitZ = z; hitX = px; hitY = py; hitStep = d; break;
      }
    }
    if (hitZ) break;
  }

  tracers.push({ x1: ox, y1: oy, x2: hitX, y2: hitY, life: 0.08 });
  particles.push({
    x: ox - dy * 3, y: oy + dx * 2,
    vx: -dy * (28 + Math.random() * 14) - dx * 10, vy: -36 - Math.random() * 16,
    g: 180, life: 0.44, color: "#cbd5e1", size: 2
  });

  if (hitZ) {
    const cfg = ZOMBIE_TYPES[hitZ.type] || ZOMBIE_TYPES.normal;
    hitZ.hp -= 1;
    hitZ.hitFlash = 0.1;
    const kb = hitZ.type === "hulk" ? 5 : 11;
    hitZ.x += dx * kb; hitZ.y += dy * (kb * 0.85);
    if (pointHitsWall(hitZ.x, hitZ.y, cfg.radius)) { hitZ.x -= dx * kb; hitZ.y -= dy * (kb * 0.85); }
    const dead = hitZ.hp <= 0;
    playHitSfx(dead, cfg.isSpecial);
    for (let k = 0; k < (dead ? 14 : 6); k++) {
      const ang = player.aimAngle + (Math.random() - 0.5) * 1.1;
      const spd = 30 + Math.random() * 78;
      particles.push({
        x: hitX, y: hitY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14,
        g: 115, life: dead ? 0.54 : 0.28,
        color: k % 2 === 0 ? "#8a221d" : (cfg.isSpecial ? "#d94862" : "#6b826d"),
        size: dead ? 3 : 2
      });
    }
    if (dead) {
      player.kills++;
      zombies = zombies.filter((z) => z !== hitZ);
    }
  } else if (hitStep < maxDist) {
    for (let k = 0; k < 4; k++) {
      particles.push({
        x: hitX, y: hitY,
        vx: -dx * 25 + (Math.random() - 0.5) * 40, vy: -dy * 25 + (Math.random() - 0.5) * 40,
        g: 90, life: 0.22, color: "#9ce6eb", size: 2
      });
    }
  }
  syncHUD();
}

// ---- SPAWN: TRADICIONALES + ESPECIALES EN EL LÍMITE DE VISIÓN ----
let spawnCount = 0;
function pickZombieType() {
  spawnCount++;
  // Desde los primeros segundos aparece variedad para que se note la amenaza especial
  if (spawnCount === 2) return "crawler";
  if (spawnCount === 4) return "flayed";
  if (spawnCount === 6) return "hulk";
  if (spawnCount === 8) return "horned";
  const r = Math.random();
  if (r < 0.52) return "normal";
  if (r < 0.65) return "crawler";
  if (r < 0.77) return "flayed";
  if (r < 0.89) return "horned";
  return "hulk";
}

function spawnZombieAtVisionEdge() {
  if (zombies.length >= 15) return;
  const type = pickZombieType();
  const cfg = ZOMBIE_TYPES[type];
  for (let tries = 0; tries < 20; tries++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = ZOMBIE_SPAWN_MIN_R + Math.random() * (ZOMBIE_SPAWN_MAX_R - ZOMBIE_SPAWN_MIN_R);
    const zx = player.x + Math.cos(ang) * dist;
    const zy = player.y + Math.sin(ang) * dist;
    if (pointHitsWall(zx, zy, cfg.radius + 4)) continue;
    zombies.push({
      type,
      x: zx, y: zy,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed[0] + Math.random() * (cfg.speed[1] - cfg.speed[0]),
      dir: "down",
      walkTime: Math.random() * 4,
      hitFlash: 0, atkCd: 0, alerted: false
    });
    return;
  }
}

// ---- INPUT ----
const keys = new Set();
window.addEventListener("keydown", (e) => {
  if (!unlocked) return;
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "shift", "r"].includes(k)) e.preventDefault();
  keys.add(k);
  if (k === "r") startReload();
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => { keys.clear(); mouse.down = false; });

function updateMousePos(e) {
  const r = canvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return;
  mouse.sx = Math.max(0, Math.min(VIEW_W, ((e.clientX - r.left) / r.width) * VIEW_W));
  mouse.sy = Math.max(0, Math.min(VIEW_H, ((e.clientY - r.top) / r.height) * VIEW_H));
}
canvas.addEventListener("mousemove", updateMousePos);
canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0 || !unlocked) return;
  ensureAudio(); updateMousePos(e); mouse.down = true; shoot();
});
window.addEventListener("mouseup", () => { mouse.down = false; });

if (elRetryBtn) elRetryBtn.addEventListener("click", () => { ensureAudio(); resetGame(); });
backLinks.forEach((a) => {
  a.addEventListener("click", () => {
    try {
      sessionStorage.setItem("ziwhats_crt_boot", "return");
      sessionStorage.setItem("ziwhats_welcome_shown", "1");
    } catch {}
  });
});

// ---- ACTUALIZACIÓN ----
function update(dt) {
  if (!unlocked || gameOver) return;

  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;

  player.moving = mx !== 0 || my !== 0;
  const running = keys.has("shift");
  if (player.moving) {
    const len = Math.hypot(mx, my);
    mx /= len; my /= len;
    const spd = running ? player.speedRun : player.speedWalk;
    moveWithCollision(player, mx * spd * dt, my * spd * dt, PLAYER_R);
    player.walkTime += dt * (running ? 10.5 : 7.5);
  } else {
    player.idleTime += dt;
    player.walkTime = 0;
  }

  // Cámara estilo punto medio entre seguimiento dinámico (tipo action-RPG) y vista RPG distante con look-ahead
  const aimLeadX = Math.max(-54, Math.min(54, (mouse.sx - VIEW_W / 2) * 0.14));
  const aimLeadY = Math.max(-36, Math.min(36, (mouse.sy - VIEW_H / 2) * 0.14));
  const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2 + aimLeadX + mx * 20));
  const targetCamY = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2 + aimLeadY + my * 16));
  camX += (targetCamX - camX) * Math.min(1, dt * 6.5);
  camY += (targetCamY - camY) * Math.min(1, dt * 6.5);

  mouse.wx = mouse.sx + camX;
  mouse.wy = mouse.sy + camY;
  player.aimAngle = Math.atan2(mouse.wy - (player.y - 18), mouse.wx - player.x);
  player.dir = angleToDir8(player.aimAngle);

  if (player.fireCd > 0) player.fireCd = Math.max(0, player.fireCd - dt);
  if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 28);
  if (player.muzzleTimer > 0) player.muzzleTimer = Math.max(0, player.muzzleTimer - dt);
  if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  if (shake > 0) shake = Math.max(0, shake - dt * 22);
  if (alertTimer > 0) {
    alertTimer -= dt;
    if (alertTimer <= 0 && elSpecialAlert) elSpecialAlert.classList.add("hidden");
  }

  if (player.reloading) {
    player.reloadTimer -= dt;
    if (player.reloadTimer <= 0) { player.reloading = false; player.ammo = MAX_AMMO; syncHUD(); }
  } else if (mouse.down && player.fireCd <= 0 && player.ammo > 0) shoot();

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnZombieAtVisionEdge();
    spawnTimer = Math.max(1.1, 2.25 - player.kills * 0.035);
  }

  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    const cfg = ZOMBIE_TYPES[z.type] || ZOMBIE_TYPES.normal;
    if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
    if (z.atkCd > 0) z.atkCd = Math.max(0, z.atkCd - dt);

    const dx = player.x - z.x;
    const dy = player.y - z.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      moveWithCollision(z, (dx / dist) * z.speed * dt, (dy / dist) * z.speed * dt, cfg.radius);
      z.dir = angleToDir8(Math.atan2(dy, dx));
      z.walkTime += dt * (z.type === "crawler" ? 8.2 : 4.6);
    }

    // Aviso sutil cuando un zombie especial entra en tu campo de visión
    if (cfg.isSpecial && !z.alerted && dist <= VISION_VISIBLE_R - 8) {
      z.alerted = true;
      showSpecialAlert(cfg.name);
      playSpecialCue();
    }

    for (let j = i + 1; j < zombies.length; j++) {
      const z2 = zombies[j];
      const sx = z.x - z2.x, sy = z.y - z2.y;
      const sd = Math.hypot(sx, sy);
      if (sd > 0 && sd < 24) {
        moveWithCollision(z, (sx / sd) * (24 - sd) * 2.2 * dt, (sy / sd) * (24 - sd) * 2.2 * dt, cfg.radius);
      }
    }

    if (dist < cfg.radius + PLAYER_R + 4 && z.atkCd <= 0 && player.hurtTimer <= 0) {
      z.atkCd = 0.85;
      player.hurtTimer = 0.6;
      player.hp = Math.max(0, player.hp - cfg.dmg);
      shake = cfg.isSpecial ? 8 : 5.5;
      playPlayerHurtSfx();
      syncHUD();
      if (player.hp <= 0) {
        gameOver = true;
        if (elGoStats) elGoStats.textContent = `Zombies eliminados: ${player.kills}`;
        if (elGameOver) elGameOver.classList.remove("hidden");
      }
    }
  }

  for (let i = tracers.length - 1; i >= 0; i--) {
    tracers[i].life -= dt;
    if (tracers[i].life <= 0) tracers.splice(i, 1);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    d.x -= d.spd * 0.14 * dt; d.y += d.spd * dt;
    if (d.y > VIEW_H + 10) { d.y = -10; d.x = Math.random() * (VIEW_W + 30); }
    if (d.x < -10) d.x = VIEW_W + 10;
  }
}

// ---- RENDERIZADO ----
function getFrame8(bank, dir, moving, walkT, idleT) {
  const frames = bank[dir] || bank.right;
  if (moving) return frames[2 + (Math.abs(Math.floor(walkT)) % 4)] || frames[0];
  return frames[Math.abs(Math.floor(idleT * 1.4)) % 2] || frames[0];
}

function drawWeapon(g, px, py) {
  const ang = player.aimAngle;
  const dist = 10 - player.recoil;
  g.save();
  g.translate(Math.round(px + Math.cos(ang) * dist), Math.round(py - 22 + Math.sin(ang) * (dist * 0.72)));
  g.rotate(ang);
  rect(g, -2, -2, 11, 5, PAL.gunDark);
  rect(g, 0, -2, 9, 2, PAL.gunHi);
  rect(g, 0, 0, 7, 2, PAL.gunMid);
  rect(g, -1, 2, 4, 4, PAL.gunDark);
  if (player.muzzleTimer > 0) {
    rect(g, 9, -4, 7, 8, "rgba(255, 224, 130, 0.9)");
    rect(g, 11, -2, 9, 4, "#ffffff");
  }
  g.restore();
}

function drawAimReticle(g, sx, sy) {
  const r = player.muzzleTimer > 0 ? 11 : 9;
  const col = player.reloading
    ? "rgba(253, 230, 138, 0.9)"
    : (player.ammo === 0 ? "rgba(248, 113, 113, 0.92)" : "rgba(156, 230, 235, 0.9)");
  g.save();
  g.translate(Math.round(sx), Math.round(sy));
  g.strokeStyle = col;
  g.lineWidth = 1.5;
  if (player.reloading) g.setLineDash([3, 3]);
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.68, 0, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = col;
  g.fillRect(-1, -1, 2, 2);
  if (player.reloading) {
    const prog = 1 - Math.max(0, player.reloadTimer / RELOAD_TIME);
    g.strokeStyle = "#fde68a";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
    g.stroke();
  }
  g.restore();
}

function render(now) {
  const shX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const shY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const cx = Math.round(camX + shX);
  const cy = Math.round(camY + shY);

  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(worldCanvas, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

  const drawables = [];
  for (let i = 0; i < LAMP_POSTS.length; i++) {
    const lp = LAMP_POSTS[i];
    if (lp.x < cx - 40 || lp.x > cx + VIEW_W + 40 || lp.y < cy - 70 || lp.y > cy + VIEW_H + 40) continue;
    drawables.push({ y: lp.y, draw: () => drawLampPost(ctx, Math.round(lp.x - cx), Math.round(lp.y - cy), lp.warm, now) });
  }

  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (Math.hypot(z.x - player.x, z.y - player.y) > VISION_VISIBLE_R) continue;
    const cfg = ZOMBIE_TYPES[z.type] || ZOMBIE_TYPES.normal;
    const zsx = Math.round(z.x - cx);
    const zsy = Math.round(z.y - cy);
    drawables.push({
      y: z.y,
      draw: () => {
        ctx.fillStyle = "rgba(7, 6, 18, 0.56)";
        const sw = cfg.isSpecial ? 28 : 22;
        ctx.fillRect(zsx - sw / 2, zsy - 3, sw, 5);
        let frame;
        if (z.type === "normal") {
          const frames = classicZombieSprites[z.dir] || classicZombieSprites.right;
          frame = frames[Math.abs(Math.floor(z.walkTime)) % 4] || frames[0];
        } else {
          const side = z.x > player.x ? "left" : "right";
          const bank = specialBanks[z.type][side];
          frame = bank[Math.abs(Math.floor(z.walkTime)) % 4] || bank[0];
        }
        if (z.hitFlash > 0) {
          ctx.save();
          ctx.filter = "brightness(2.2)";
          ctx.drawImage(frame, zsx - cfg.spriteW / 2, zsy - cfg.footOff);
          ctx.restore();
        } else {
          ctx.drawImage(frame, zsx - cfg.spriteW / 2, zsy - cfg.footOff);
        }
        // Barra mini discreta solo en especiales heridos
        if (cfg.isSpecial && z.hp < cfg.maxHp) {
          ctx.fillStyle = "#160d1c";
          ctx.fillRect(zsx - 14, zsy - cfg.footOff - 2, 28, 3);
          ctx.fillStyle = "#f25e52";
          ctx.fillRect(zsx - 14, zsy - cfg.footOff - 2, Math.round(28 * (z.hp / cfg.maxHp)), 3);
        }
      }
    });
  }

  const psx = Math.round(player.x - cx);
  const psy = Math.round(player.y - cy);
  drawables.push({
    y: player.y,
    draw: () => {
      ctx.fillStyle = "rgba(7, 6, 18, 0.58)";
      ctx.fillRect(psx - 12, psy - 3, 24, 5);
      const facingUp = player.dir === "up" || player.dir === "up_left" || player.dir === "up_right";
      if (facingUp) drawWeapon(ctx, psx, psy);
      const frame = getFrame8(playerSprites, player.dir, player.moving, player.walkTime, player.idleTime);
      ctx.save();
      if (player.hurtTimer > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.55;
      ctx.drawImage(frame, psx - SPRITE_SIZE / 2, psy - 60);
      ctx.restore();
      if (!facingUp) drawWeapon(ctx, psx, psy);
    }
  });

  drawables.sort((a, b) => a.y - b.y);
  for (let i = 0; i < drawables.length; i++) drawables[i].draw();

  for (let i = 0; i < tracers.length; i++) {
    const tr = tracers[i];
    ctx.strokeStyle = `rgba(224, 247, 250, ${Math.min(1, tr.life * 14)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tr.x1 - cx, tr.y1 - cy); ctx.lineTo(tr.x2 - cx, tr.y2 - cy); ctx.stroke();
  }
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.5));
    rect(ctx, p.x - cx, p.y - cy, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i];
    ctx.fillStyle = `rgba(148, 212, 222, ${d.alpha})`;
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
  }

  // Niebla índigo-oscura con foco centrado en el jugador (inspirado en descarga_(3).jfif)
  fogCtx.clearRect(0, 0, VIEW_W, VIEW_H);
  fogCtx.globalCompositeOperation = "source-over";
  fogCtx.fillStyle = "rgba(10, 10, 22, 0.91)";
  fogCtx.fillRect(0, 0, VIEW_W, VIEW_H);

  fogCtx.globalCompositeOperation = "destination-out";
  const fg = fogCtx.createRadialGradient(psx, psy - 16, VISION_CLEAR_R, psx, psy - 16, VISION_FADE_R);
  fg.addColorStop(0, "rgba(0,0,0,1)");
  fg.addColorStop(0.68, "rgba(0,0,0,0.7)");
  fg.addColorStop(1, "rgba(0,0,0,0)");
  fogCtx.fillStyle = fg;
  fogCtx.beginPath();
  fogCtx.arc(psx, psy - 16, VISION_FADE_R, 0, Math.PI * 2);
  fogCtx.fill();
  fogCtx.globalCompositeOperation = "source-over";
  ctx.drawImage(fogCanvas, 0, 0);

  if (!gameOver) drawAimReticle(ctx, mouse.sx, mouse.sy);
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

// ---- PUERTA DE ACCESO ----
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
  if (authed) { unlockGame(); return; }
  showGameHUD(false);
  if (elGate) elGate.classList.remove("hidden");
  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  setTimeout(() => elGateInput && elGateInput.focus(), 50);
  if (elGateForm) {
    elGateForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if ((elGateInput ? elGateInput.value : "") !== AZ_ACCESS_KEY) {
        if (elGateErr) elGateErr.textContent = "Clave incorrecta. Respeta mayúsculas y el espacio.";
        return;
      }
      try { sessionStorage.setItem("ziwhats_az_auth", "1"); } catch {}
      unlockGame();
    });
  }
}
initAuthGate();
