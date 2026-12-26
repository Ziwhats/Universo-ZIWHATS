// A-Z · Miraflores, Lima (Parque Kennedy y alrededores)
// Linterna en forma de cono + neblina densa fuera de tu visión
// Casas 3x más grandes ingresables con puertas [E] o rompibles a disparos
// Zombies 124x124 con tambaleo, dormidos/despiertos por ruido, dispersión si entras a casas
// Especiales raros y muy resistentes (3x, 4x, 7x y 10x daño!)
// Estamina (SHIFT correr), holograma corporal con lesiones, mochila [I/Tab] y pausa [ESC]

import { buildAllSprites, SPRITE_SIZE, DIRS_8, PAL } from "./az_sprites.js";
import {
  WORLD_W, WORLD_H, PARQUE_KENNEDY, LAMP_POSTS, PARK_TREES,
  createMirafloresBuildings, buildMirafloresBaseCanvas, drawBuildingRoof
} from "./az_map.js";

const VIEW_W = 840;
const VIEW_H = 472;
const PLAYER_R = 13;
const DRAW_SIZE_PLAYER = 84;   // 124px sprite dibujado nítido con gran detalle
const DRAW_SIZE_ZOMBIE = 84;
const DRAW_SIZE_SPECIAL = 104;

const AZ_ACCESS_KEY = "AZ LIMA";
const MAX_AMMO = 8;
const BASE_RELOAD_TIME = 1.05;
const FIRE_COOLDOWN = 0.19;

// Linterna en cono + pequeño halo alrededor de tus pies
const BASE_CONE_RANGE = 290;
const CONE_HALF_ANGLE = 0.42; // ~24° por lado (~48° de apertura)
const FEET_LIGHT_R = 56;

// Tipos de zombie: especiales raros y 3x, 4x, 7x, 10x vida!
const ZOMBIE_TYPES = {
  normal:  { name: "Caminante",         hp: 2,  speed: [42, 56], dmg: 12, radius: 13, drawSize: DRAW_SIZE_ZOMBIE,  footOff: 76, isSpecial: false },
  crawler: { name: "Acechador Carmesí", hp: 6,  speed: [82, 98], dmg: 16, radius: 13, drawSize: DRAW_SIZE_ZOMBIE,  footOff: 72, isSpecial: true  }, // 3x HP
  horned:  { name: "Infectado Astado",  hp: 8,  speed: [54, 66], dmg: 20, radius: 15, drawSize: DRAW_SIZE_SPECIAL, footOff: 92, isSpecial: true  }, // 4x HP
  flayed:  { name: "Coloso Desollado",  hp: 14, speed: [42, 50], dmg: 24, radius: 18, drawSize: DRAW_SIZE_SPECIAL, footOff: 94, isSpecial: true  }, // 7x HP
  hulk:    { name: "Bruto Musgoso",     hp: 20, speed: [32, 38], dmg: 28, radius: 20, drawSize: 112,               footOff: 100, isSpecial: true }  // 10x HP!
};

const ITEM_DEFS = {
  bandage: { name: "Venda",       icon: "🩹", desc: "+28 HP · Cura 1 lesión" },
  medkit:  { name: "Botiquín",    icon: "🧰", desc: "+65 HP · Cura todas las lesiones" },
  energy:  { name: "Energizante", icon: "⚡", desc: "100% Estamina · Quita fatiga" }
};

const INJURY_META = {
  head:  { label: "Cabeza",  name: "Conmoción",  effect: "Visión inestable" },
  torso: { label: "Torso",   name: "Hemorragia", effect: "Pierdes sangre" },
  arms:  { label: "Brazos",  name: "Esguince",   effect: "Recarga lenta" },
  legs:  { label: "Piernas", name: "Cojera",     effect: "-22% velocidad" }
};

// ---- DOM ----
const canvas = document.getElementById("az-canvas");
const ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;

const elHoloPanel = document.getElementById("az-holo-panel");
const elHoloZones = {
  head: document.getElementById("holo-head"),
  torso: document.getElementById("holo-torso"),
  arms: document.getElementById("holo-arms"),
  legs: document.getElementById("holo-legs")
};
const elHpVal = document.getElementById("az-hp-val");
const elHpFill = document.getElementById("az-hp-fill");
const elHoloStatus = document.getElementById("az-holo-status");
const elInjList = document.getElementById("az-injuries-list");

const elTopRight = document.getElementById("az-topright");
const elZonePill = document.getElementById("az-zone-pill");
const elKills = document.getElementById("az-kills");
const elBagBtn = document.getElementById("az-bag-btn");
const elBagCount = document.getElementById("az-bag-count");
const elPauseBtn = document.getElementById("az-pause-btn");
const elSpecialAlert = document.getElementById("az-special-alert");

const elAmmo = document.getElementById("az-ammo");
const elShells = document.getElementById("az-shells");
const elAmmoCount = document.getElementById("az-ammo-count");
const elReloadTag = document.getElementById("az-reload-tag");
const elStamLbl = document.getElementById("az-stam-lbl");
const elStamFill = document.getElementById("az-stam-fill");
const elHint = document.getElementById("az-hud-hint");

const elBagModal = document.getElementById("az-bag-modal");
const elBagGrid = document.getElementById("az-bag-grid");
const elBagAmmo = document.getElementById("az-bag-ammo");
const elBagNote = document.getElementById("az-bag-note");
const elBagClose = document.getElementById("az-bag-close");
const elBagResume = document.getElementById("az-bag-resume");

const elPauseModal = document.getElementById("az-pause-modal");
const elPauseStats = document.getElementById("az-pause-stats");
const elResumeBtn = document.getElementById("az-resume-btn");
const elPauseBagBtn = document.getElementById("az-pause-bag-btn");
const elPauseRestartBtn = document.getElementById("az-pause-restart-btn");

const elGate = document.getElementById("az-gate");
const elGateForm = document.getElementById("az-gate-form");
const elGateInput = document.getElementById("az-gate-input");
const elGateErr = document.getElementById("az-gate-err");

const elGameOver = document.getElementById("az-gameover");
const elGoStats = document.getElementById("az-go-stats");
const elRetryBtn = document.getElementById("az-retry-btn");

const backLinks = [
  document.getElementById("az-pause-portal-btn"),
  document.getElementById("az-gate-back"),
  document.getElementById("az-go-back")
].filter(Boolean);

// ---- UTILIDADES ----
function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
}
function rect(g, x, y, w, h, c) {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
function angleToDir8(rad) {
  const norm = (((rad * 180) / Math.PI) % 360 + 360) % 360;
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
function playTone(type, f1, f2, dur, vol) {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.01);
}
function playGunshot() {
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.14), audioCtx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.22));
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const f = audioCtx.createBiquadFilter(); f.type = "bandpass"; f.frequency.setValueAtTime(1150, t); f.frequency.exponentialRampToValueAtTime(240, t + 0.12);
  const g = audioCtx.createGain(); g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  src.connect(f).connect(g).connect(audioCtx.destination); src.start(t);
  playTone("triangle", 150, 42, 0.1, 0.22);
}
const playDryClick = () => playTone("square", 920, 320, 0.04, 0.07);
const playDoorSfx = (broken = false) => playTone(broken ? "sawtooth" : "triangle", broken ? 190 : 280, broken ? 45 : 130, broken ? 0.22 : 0.1, broken ? 0.2 : 0.1);
const playReloadSfx = () => {
  playTone("sawtooth", 380, 180, 0.08, 0.06);
  setTimeout(() => playTone("sawtooth", 640, 940, 0.08, 0.06), 340);
};
const playLootSfx = () => { playTone("triangle", 520, 860, 0.1, 0.09); };
const playHitSfx = (dead, spec) => playTone(spec ? "sawtooth" : "triangle", dead ? 170 : 260, dead ? 45 : 100, dead ? 0.16 : 0.07, dead ? 0.16 : 0.09);
const playHurtSfx = () => playTone("sawtooth", 140, 44, 0.2, 0.16);
const playSpecialCue = () => playTone("sawtooth", 90, 56, 0.36, 0.08);

// ---- MUNDO Y RECURSOS ----
const sprites = buildAllSprites();
let buildings = createMirafloresBuildings();
let worldBase = buildMirafloresBaseCanvas(buildings);
const [fogCanvas, fogCtx] = makeCanvas(VIEW_W, VIEW_H);

let unlocked = false;
let paused = false;
let bagOpen = false;
let gameOver = false;
let camX = 0, camY = 0, shake = 0;
let alertTimer = 0;
let bleedTimer = 0;
let stepNoiseTimer = 0;
let activeDoor = null;

const player = {
  x: 1440, y: 1090, // Frente a la rotonda del Parque Kennedy!
  hp: 100, maxHp: 100,
  stamina: 100, maxStamina: 100, exhausted: false,
  hurtTimer: 0,
  dir: "down", aimAngle: -Math.PI / 2,
  moving: false, running: false,
  walkTime: 0, idleTime: 0,
  baseWalk: 118, baseRun: 186,
  ammo: MAX_AMMO, reloading: false, reloadTimer: 0,
  fireCd: 0, recoil: 0, muzzleTimer: 0,
  kills: 0,
  insideBuilding: null,
  hurtFlash: { head: 0, torso: 0, arms: 0, legs: 0 },
  injuries: { head: false, torso: false, arms: false, legs: false },
  bag: { bandage: 2, medkit: 1, energy: 1 }
};

let zombies = [];
let tracers = [];
let particles = [];
let noiseRings = [];
let mouse = { sx: VIEW_W * 0.5, sy: VIEW_H * 0.36, wx: 1440, wy: 1020, down: false };

const drizzle = Array.from({ length: 82 }, () => ({
  x: Math.random() * VIEW_W, y: Math.random() * VIEW_H,
  len: 5 + Math.floor(Math.random() * 6), spd: 155 + Math.random() * 75,
  alpha: 0.12 + Math.random() * 0.12
}));

const fogWisps = Array.from({ length: 12 }, (_, i) => ({
  x: (i * 110) % (VIEW_W + 240) - 120,
  y: (i * 67) % VIEW_H,
  w: 150 + (i % 3) * 65,
  h: 48 + (i % 2) * 26,
  spd: 8 + (i % 4) * 4
}));

// ---- COLISIONES (EDIFICIOS, PUERTAS CERRADAS Y MUEBLES) ----
function rectHitsCircle(r, cx, cy, cr) {
  return cx + cr > r.x && cx - cr < r.x + r.w && cy + cr > r.y && cy - cr < r.y + r.h;
}

function pointHitsWorld(x, y, r = PLAYER_R, ignoreOpenDoors = true) {
  if (x - r < 14 || x + r > WORLD_W - 14 || y - r < 14 || y + r > WORLD_H - 14) return true;
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    for (let j = 0; j < b.walls.length; j++) {
      if (rectHitsCircle(b.walls[j], x, y, r)) return true;
    }
    for (let j = 0; j < b.doors.length; j++) {
      const d = b.doors[j];
      if ((!ignoreOpenDoors || !d.open) && !d.broken && rectHitsCircle(d, x, y, r)) return true;
    }
    for (let j = 0; j < b.furniture.length; j++) {
      if (rectHitsCircle(b.furniture[j], x, y, r)) return true;
    }
  }
  return false;
}

function getBuildingAt(x, y) {
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    if (x > b.x + b.wt && x < b.x + b.w - b.wt && y > b.y + b.wt && y < b.y + b.h - b.wt) return b;
  }
  return null;
}

function moveWithCollision(ent, dx, dy, r) {
  const nx = ent.x + dx;
  if (!pointHitsWorld(nx, ent.y, r)) ent.x = nx;
  const ny = ent.y + dy;
  if (!pointHitsWorld(ent.x, ny, r)) ent.y = ny;
}

// ---- VISIBILIDAD DE LINTERNA EN CONO ----
function getConeRange() {
  return player.injuries.head ? BASE_CONE_RANGE * 0.78 : BASE_CONE_RANGE;
}

function isPointInVision(wx, wy, pad = 18) {
  const dx = wx - player.x;
  const dy = wy - (player.y - 18);
  const dist = Math.hypot(dx, dy);
  if (dist <= FEET_LIGHT_R + pad) return true;
  if (dist > getConeRange() + pad) return false;
  const ang = Math.atan2(dy, dx);
  return Math.abs(angleDiff(ang, player.aimAngle)) <= CONE_HALF_ANGLE + 0.1;
}

// ---- SISTEMA DE RUIDO (DESPIERTA ZOMBIES DORMIDOS Y ATRAE!) ----
function emitNoise(x, y, radius, label = "") {
  noiseRings.push({ x, y, r: 8, maxR: radius, life: 0.55 });
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    const dist = Math.hypot(z.x - x, z.y - y);
    if (dist <= radius) {
      if (z.state === "sleeping" || z.state === "wandering" || z.state === "dispersing") {
        z.state = "alerted";
        z.targetX = x;
        z.targetY = y;
        z.alertHold = 5 + Math.random() * 3;
      } else if (z.state === "alerted") {
        z.targetX = x;
        z.targetY = y;
        z.alertHold = 5.5;
      }
    }
  }
  if (label && radius >= 260) showSpecialAlert(label);
}

// ---- SPAWN INICIAL EN MIRAFLORES (DORMIDOS, CAMINANTES Y ESPECIALES MUY RAROS) ----
function pickRareType() {
  const specialsAlive = zombies.filter((z) => ZOMBIE_TYPES[z.type].isSpecial).length;
  if (specialsAlive >= 2) return "normal";
  const r = Math.random();
  // Especiales aparecen muchísimo menos frecuente (~12% total!)
  if (r < 0.88) return "normal";
  if (r < 0.93) return "crawler"; // 3x HP
  if (r < 0.965) return "horned"; // 4x HP
  if (r < 0.988) return "flayed"; // 7x HP
  return "hulk";                  // 10x HP!
}

function populateInitialZombies() {
  zombies = [];
  let attempts = 0;
  while (zombies.length < 28 && attempts < 400) {
    attempts++;
    const x = 160 + Math.random() * (WORLD_W - 320);
    const y = 160 + Math.random() * (WORLD_H - 320);
    // Dejar libre la zona inmediata de inicio en Parque Kennedy
    if (Math.hypot(x - player.x, y - player.y) < 280) continue;
    if (pointHitsWorld(x, y, 22)) continue;
    const type = zombies.length < 10 ? "normal" : pickRareType();
    const cfg = ZOMBIE_TYPES[type];
    const startSleeping = type === "normal" && Math.random() < 0.58;
    zombies.push({
      type,
      x, y,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed[0] + Math.random() * (cfg.speed[1] - cfg.speed[0]),
      dir: DIRS_8[Math.floor(Math.random() * 8)],
      state: startSleeping ? "sleeping" : "wandering",
      targetX: x, targetY: y,
      wanderTimer: 1 + Math.random() * 3,
      alertHold: 0,
      walkTime: Math.random() * 4,
      hitFlash: 0, atkCd: 0, alertedCue: false
    });
  }
}

// ---- HUD & HOLOGRAMA CORPORAL ----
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

function getTotalBagItems() {
  return (player.bag.bandage || 0) + (player.bag.medkit || 0) + (player.bag.energy || 0);
}

function syncHUD() {
  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  if (elHpVal) elHpVal.textContent = String(Math.ceil(player.hp));
  if (elHpFill) {
    elHpFill.style.width = `${hpPct}%`;
    elHpFill.classList.toggle("low", hpPct <= 35);
  }
  if (elKills) elKills.textContent = `☠ ${player.kills}`;
  if (elBagCount) elBagCount.textContent = String(getTotalBagItems());
  if (elZonePill) elZonePill.textContent = player.insideBuilding ? player.insideBuilding.name : "Parque Kennedy";

  // Holograma corporal y lista de lesiones
  const activeInj = Object.keys(player.injuries).filter((k) => player.injuries[k]);
  Object.keys(elHoloZones).forEach((z) => {
    const el = elHoloZones[z];
    if (!el) return;
    el.classList.toggle("injured", !!player.injuries[z]);
    el.classList.toggle("hurt", player.hurtFlash[z] > 0);
  });
  if (elHoloStatus) {
    if (activeInj.length > 0) {
      elHoloStatus.textContent = `DEBILITADO (${activeInj.length})`;
      elHoloStatus.className = "az-holo-status warn";
    } else if (player.hp < 50) {
      elHoloStatus.textContent = "HERIDO";
      elHoloStatus.className = "az-holo-status warn";
    } else {
      elHoloStatus.textContent = "ESTADO: ÓPTIMO";
      elHoloStatus.className = "az-holo-status ok";
    }
  }
  if (elInjList) {
    elInjList.innerHTML = "";
    activeInj.forEach((k) => {
      const m = INJURY_META[k];
      const li = document.createElement("li");
      li.textContent = `● ${m.label}: ${m.name} (${m.effect})`;
      elInjList.appendChild(li);
    });
  }

  // Munición + estamina
  if (elAmmoCount) elAmmoCount.textContent = String(player.ammo);
  if (elBagAmmo) elBagAmmo.textContent = `${player.ammo} / ∞`;
  if (elShells) elShells.querySelectorAll(".az-shell").forEach((n, i) => n.classList.toggle("empty", i >= player.ammo));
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
  if (elStamFill) {
    const sp = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));
    elStamFill.style.width = `${sp}%`;
    elStamFill.classList.toggle("tired", player.exhausted);
  }
  if (elStamLbl) {
    elStamLbl.textContent = player.exhausted ? "AGOTADO" : "ESTAMINA";
    elStamLbl.classList.toggle("tired", player.exhausted);
  }
}

function renderBagUI() {
  if (!elBagGrid) return;
  elBagGrid.innerHTML = "";
  Object.keys(ITEM_DEFS).forEach((id) => {
    const def = ITEM_DEFS[id];
    const qty = player.bag[id] || 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "az-item-btn";
    btn.disabled = qty <= 0;
    btn.innerHTML = `<span class="az-item-icon">${def.icon}</span><div class="az-item-meta"><strong>${def.name}</strong><span>${def.desc}</span></div><span class="az-item-qty">x${qty}</span>`;
    btn.onclick = () => useItem(id);
    elBagGrid.appendChild(btn);
  });
}

function useItem(id) {
  if ((player.bag[id] || 0) <= 0) return;
  if (id === "bandage") {
    player.bag.bandage--;
    player.hp = Math.min(player.maxHp, player.hp + 28);
    const inj = Object.keys(player.injuries).find((k) => player.injuries[k]);
    if (inj) player.injuries[inj] = false;
    if (elBagNote) elBagNote.textContent = inj ? `Usaste Venda (+28 HP y curaste ${INJURY_META[inj].name}).` : "Usaste Venda (+28 HP).";
  } else if (id === "medkit") {
    player.bag.medkit--;
    player.hp = Math.min(player.maxHp, player.hp + 65);
    player.injuries = { head: false, torso: false, arms: false, legs: false };
    if (elBagNote) elBagNote.textContent = "Usaste Botiquín (+65 HP y todas las lesiones curadas).";
  } else if (id === "energy") {
    player.bag.energy--;
    player.stamina = player.maxStamina;
    player.exhausted = false;
    if (elBagNote) elBagNote.textContent = "Usaste Energizante (100% Estamina).";
  }
  playLootSfx();
  syncHUD();
  renderBagUI();
}

function showGameHUD(show) {
  [elHoloPanel, elTopRight, elAmmo, elHint].forEach((el) => el && el.classList.toggle("hidden", !show));
}

function toggleBag(force) {
  if (!unlocked || gameOver) return;
  const open = typeof force === "boolean" ? force : !bagOpen;
  bagOpen = open;
  if (open) {
    paused = false;
    if (elPauseModal) elPauseModal.classList.add("hidden");
    renderBagUI();
    if (elBagModal) elBagModal.classList.remove("hidden");
  } else {
    if (elBagModal) elBagModal.classList.add("hidden");
  }
  mouse.down = false;
  keys.clear();
}

function togglePause(force) {
  if (!unlocked || gameOver) return;
  const open = typeof force === "boolean" ? force : !paused;
  paused = open;
  if (open) {
    bagOpen = false;
    if (elBagModal) elBagModal.classList.add("hidden");
    const injCount = Object.values(player.injuries).filter(Boolean).length;
    if (elPauseStats) elPauseStats.textContent = `Eliminados: ${player.kills} · HP: ${Math.ceil(player.hp)} · Lesiones: ${injCount}`;
    if (elPauseModal) elPauseModal.classList.remove("hidden");
  } else {
    if (elPauseModal) elPauseModal.classList.add("hidden");
  }
  mouse.down = false;
  keys.clear();
}

function resetGame() {
  buildings = createMirafloresBuildings();
  worldBase = buildMirafloresBaseCanvas(buildings);
  player.x = 1440; player.y = 1090;
  player.hp = player.maxHp; player.stamina = player.maxStamina; player.exhausted = false;
  player.hurtTimer = 0; player.ammo = MAX_AMMO; player.reloading = false; player.reloadTimer = 0;
  player.fireCd = 0; player.recoil = 0; player.muzzleTimer = 0; player.kills = 0;
  player.insideBuilding = null;
  player.hurtFlash = { head: 0, torso: 0, arms: 0, legs: 0 };
  player.injuries = { head: false, torso: false, arms: false, legs: false };
  player.bag = { bandage: 2, medkit: 1, energy: 1 };
  tracers = []; particles = []; noiseRings = [];
  paused = false; bagOpen = false; gameOver = false; alertTimer = 0; shake = 0;
  if (elBagModal) elBagModal.classList.add("hidden");
  if (elPauseModal) elPauseModal.classList.add("hidden");
  if (elGameOver) elGameOver.classList.add("hidden");
  if (elSpecialAlert) elSpecialAlert.classList.add("hidden");
  camX = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  camY = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2));
  populateInitialZombies();
  syncHUD();
}

// ---- PUERTAS [E] O ROMPER A DISPAROS ----
function findNearestDoor() {
  let best = null, bestD = 58;
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    for (let j = 0; j < b.doors.length; j++) {
      const d = b.doors[j];
      const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
      const dist = Math.hypot(player.x - cx, player.y - cy);
      if (dist < bestD) { bestD = dist; best = d; }
    }
  }
  return best;
}

function interactDoor() {
  const d = findNearestDoor();
  if (!d || d.broken) return;
  if (d.locked) {
    playDryClick();
    showSpecialAlert("Puerta cerrada · ¡Dispárale!");
    return;
  }
  d.open = !d.open;
  playDoorSfx(false);
  emitNoise(d.x + d.w / 2, d.y + d.h / 2, 110);
}

// ---- DISPARO Y RECARGA ----
function startReload() {
  if (gameOver || paused || bagOpen || player.reloading || player.ammo >= MAX_AMMO) return;
  player.reloading = true;
  player.reloadTimer = BASE_RELOAD_TIME * (player.injuries.arms ? 1.45 : 1);
  playReloadSfx();
  syncHUD();
}

function shoot() {
  if (!unlocked || gameOver || paused || bagOpen || player.reloading || player.fireCd > 0) return;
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
  emitNoise(player.x, player.y, 370); // ¡Disparo despierta zombies dormidos!

  const ox = player.x + Math.cos(player.aimAngle) * 16;
  const oy = player.y - 28 + Math.sin(player.aimAngle) * 10;
  const dx = Math.cos(player.aimAngle), dy = Math.sin(player.aimAngle);
  const maxDist = Math.min(getConeRange() + 40, Math.max(80, Math.hypot(mouse.wx - player.x, mouse.wy - (player.y - 24))));

  let hitX = ox + dx * maxDist, hitY = oy + dy * maxDist, hitZ = null, hitDoor = null, hitStep = maxDist;
  for (let d = 6; d <= maxDist; d += 5) {
    const px = ox + dx * d, py = oy + dy * d;
    // ¿Golpeó una puerta cerrada?
    for (let bi = 0; bi < buildings.length; bi++) {
      const b = buildings[bi];
      for (let di = 0; di < b.doors.length; di++) {
        const dr = b.doors[di];
        if (!dr.open && !dr.broken && rectHitsCircle(dr, px, py + 12, 3)) {
          hitDoor = dr; hitX = px; hitY = py; hitStep = d; break;
        }
      }
      if (hitDoor) break;
      for (let wi = 0; wi < b.walls.length; wi++) {
        if (rectHitsCircle(b.walls[wi], px, py + 12, 2)) { hitX = px; hitY = py; hitStep = d; break; }
      }
      if (hitStep < maxDist) break;
    }
    if (hitDoor || hitStep < maxDist) break;

    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (z.hp <= 0) continue;
      if (!isPointInVision(z.x, z.y, 26)) continue;
      const cfg = ZOMBIE_TYPES[z.type];
      if (Math.hypot(px - z.x, py - (z.y - (z.state === "sleeping" ? 14 : 30))) <= cfg.radius + 9) {
        hitZ = z; hitX = px; hitY = py; hitStep = d; break;
      }
    }
    if (hitZ) break;
  }

  tracers.push({ x1: ox, y1: oy, x2: hitX, y2: hitY, life: 0.08 });
  particles.push({
    x: ox - dy * 3, y: oy + dx * 2,
    vx: -dy * (28 + Math.random() * 14) - dx * 10, vy: -38, g: 180, life: 0.45, color: "#cbd5e1", size: 2
  });

  if (hitDoor) {
    hitDoor.hp--;
    for (let k = 0; k < 8; k++) {
      particles.push({ x: hitX, y: hitY, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90 - 20, g: 140, life: 0.4, color: k % 2 === 0 ? "#8c5b3e" : "#fde68a", size: 3 });
    }
    if (hitDoor.hp <= 0) {
      hitDoor.broken = true; hitDoor.open = true; hitDoor.locked = false;
      playDoorSfx(true);
      emitNoise(hitDoor.x + hitDoor.w / 2, hitDoor.y + hitDoor.h / 2, 430, "¡PUERTA DERRIBADA!");
    } else {
      playDoorSfx(false);
    }
  } else if (hitZ) {
    const cfg = ZOMBIE_TYPES[hitZ.type];
    hitZ.hp--;
    hitZ.hitFlash = 0.12;
    hitZ.state = "chasing";
    hitZ.targetX = player.x; hitZ.targetY = player.y;
    const kb = hitZ.type === "hulk" ? 3 : 10;
    moveWithCollision(hitZ, dx * kb, dy * kb, cfg.radius);
    const dead = hitZ.hp <= 0;
    playHitSfx(dead, cfg.isSpecial);
    for (let k = 0; k < (dead ? 16 : 6); k++) {
      const ang = player.aimAngle + (Math.random() - 0.5) * 1.1;
      const spd = 30 + Math.random() * 82;
      particles.push({ x: hitX, y: hitY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14, g: 115, life: dead ? 0.55 : 0.28, color: k % 2 === 0 ? "#8a221d" : "#d94862", size: dead ? 3 : 2 });
    }
    if (dead) {
      player.kills++;
      zombies = zombies.filter((z) => z !== hitZ);
    }
  } else if (hitStep < maxDist) {
    for (let k = 0; k < 4; k++) {
      particles.push({ x: hitX, y: hitY, vx: -dx * 25 + (Math.random() - 0.5) * 40, vy: -dy * 25 + (Math.random() - 0.5) * 40, g: 90, life: 0.2, color: "#9ce6eb", size: 2 });
    }
  }
  syncHUD();
}

// ---- INPUT ----
const keys = new Set();
window.addEventListener("keydown", (e) => {
  if (!unlocked) return;
  const k = e.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", " ", "shift", "r", "e", "i", "tab", "escape"].includes(k)) {
    e.preventDefault();
  }
  if (k === "escape") {
    if (bagOpen) toggleBag(false);
    else togglePause();
    return;
  }
  if (k === "i" || k === "tab") {
    toggleBag();
    return;
  }
  if (paused || bagOpen || gameOver) return;
  keys.add(k);
  if (k === "r") startReload();
  if (k === "e") interactDoor();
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
  if (e.button !== 0 || !unlocked || paused || bagOpen || gameOver) return;
  ensureAudio(); updateMousePos(e); mouse.down = true; shoot();
});
window.addEventListener("mouseup", () => { mouse.down = false; });

if (elBagBtn) elBagBtn.addEventListener("click", () => toggleBag());
if (elBagClose) elBagClose.addEventListener("click", () => toggleBag(false));
if (elBagResume) elBagResume.addEventListener("click", () => toggleBag(false));
if (elPauseBtn) elPauseBtn.addEventListener("click", () => togglePause());
if (elResumeBtn) elResumeBtn.addEventListener("click", () => togglePause(false));
if (elPauseBagBtn) elPauseBagBtn.addEventListener("click", () => toggleBag(true));
if (elPauseRestartBtn) elPauseRestartBtn.addEventListener("click", () => resetGame());
if (elRetryBtn) elRetryBtn.addEventListener("click", () => { ensureAudio(); resetGame(); });
backLinks.forEach((a) => {
  a.addEventListener("click", () => {
    try {
      sessionStorage.setItem("ziwhats_crt_boot", "return");
      sessionStorage.setItem("ziwhats_welcome_shown", "1");
    } catch {}
  });
});

// ---- APLICAR DAÑO Y LESIÓN EN HOLOGRAMA ----
function applyZombieHit(z, cfg) {
  z.atkCd = 0.9;
  player.hurtTimer = 0.58;
  player.hp = Math.max(0, player.hp - cfg.dmg);
  shake = cfg.isSpecial ? 9 : 6;
  playHurtSfx();

  // Zona aleatoria afectada en el holograma corporal
  const zones = ["head", "torso", "arms", "legs"];
  const hitZone = zones[Math.floor(Math.random() * zones.length)];
  player.hurtFlash[hitZone] = 1.1;
  // Probabilidad real de causar una lesión debilitante (más alta en especiales!)
  if (Math.random() < (cfg.isSpecial ? 0.58 : 0.26)) {
    player.injuries[hitZone] = true;
    showSpecialAlert(`LESIÓN: ${INJURY_META[hitZone].name} (${INJURY_META[hitZone].effect})`);
  }
  syncHUD();
  if (player.hp <= 0) {
    gameOver = true;
    if (elGoStats) elGoStats.textContent = `Zombies eliminados: ${player.kills}`;
    if (elGameOver) elGameOver.classList.remove("hidden");
  }
}

// ---- ACTUALIZACIÓN ----
function update(dt) {
  if (!unlocked || paused || bagOpen || gameOver) return;

  // Movimiento WASD + SHIFT estamina
  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx -= 1;
  if (keys.has("d") || keys.has("arrowright")) mx += 1;
  if (keys.has("w") || keys.has("arrowup")) my -= 1;
  if (keys.has("s") || keys.has("arrowdown")) my += 1;

  player.moving = mx !== 0 || my !== 0;
  const wantsRun = keys.has("shift") && player.moving && !player.exhausted;
  player.running = wantsRun;

  if (wantsRun) {
    player.stamina = Math.max(0, player.stamina - dt * 28);
    if (player.stamina <= 0) player.exhausted = true;
    stepNoiseTimer -= dt;
    if (stepNoiseTimer <= 0) { stepNoiseTimer = 0.45; emitNoise(player.x, player.y, 165); }
  } else {
    player.stamina = Math.min(player.maxStamina, player.stamina + dt * (player.moving ? 14 : 24));
    if (player.exhausted && player.stamina >= 28) player.exhausted = false;
  }

  if (player.moving) {
    const len = Math.hypot(mx, my);
    mx /= len; my /= len;
    const legMult = player.injuries.legs ? 0.78 : 1;
    const tiredMult = player.exhausted ? 0.74 : 1;
    const spd = (wantsRun ? player.baseRun : player.baseWalk) * legMult * tiredMult;
    moveWithCollision(player, mx * spd * dt, my * spd * dt, PLAYER_R);
    player.walkTime += dt * (wantsRun ? 11.5 : 7.2);
  } else {
    player.idleTime += dt;
    player.walkTime = 0;
  }

  // Detectar si el jugador está dentro de una casa + suavizar opacidad del techo
  player.insideBuilding = getBuildingAt(player.x, player.y);
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    const targetA = player.insideBuilding === b ? 0.04 : 1;
    b.roofAlpha += (targetA - b.roofAlpha) * Math.min(1, dt * 8);

    // Recoger botín automáticamente al acercarse
    for (let j = 0; j < b.loot.length; j++) {
      const l = b.loot[j];
      if (!l.taken && Math.hypot(player.x - l.x, player.y - l.y) < 28) {
        l.taken = true;
        player.bag[l.item] = (player.bag[l.item] || 0) + 1;
        playLootSfx();
        showSpecialAlert(`+1 ${ITEM_DEFS[l.item].name}`);
        syncHUD();
      }
    }
  }

  // Puerta más cercana para indicador [E]
  activeDoor = findNearestDoor();

  // Cámara dinámica tipo RPG distante con look-ahead hacia la mira
  const aimLX = Math.max(-68, Math.min(68, (mouse.sx - VIEW_W / 2) * 0.16));
  const aimLY = Math.max(-44, Math.min(44, (mouse.sy - VIEW_H / 2) * 0.16));
  const tcx = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2 + aimLX + mx * 24));
  const tcy = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - VIEW_H / 2 + aimLY + my * 18));
  camX += (tcx - camX) * Math.min(1, dt * 6.5);
  camY += (tcy - camY) * Math.min(1, dt * 6.5);

  mouse.wx = mouse.sx + camX;
  mouse.wy = mouse.sy + camY;
  player.aimAngle = Math.atan2(mouse.wy - (player.y - 22), mouse.wx - player.x);
  player.dir = angleToDir8(player.aimAngle);

  // Hemorragia lenta si tienes lesión de torso
  if (player.injuries.torso) {
    bleedTimer += dt;
    if (bleedTimer >= 3.5) {
      bleedTimer = 0;
      player.hp = Math.max(1, player.hp - 1);
      syncHUD();
    }
  }

  // Timers varios
  Object.keys(player.hurtFlash).forEach((k) => { if (player.hurtFlash[k] > 0) player.hurtFlash[k] = Math.max(0, player.hurtFlash[k] - dt); });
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

  // ---- IA ZOMBIES: DORMIDOS, ALERTA POR RUIDO, DISPERSIÓN SI ENTRAS A UNA CASA ----
  const pHouse = player.insideBuilding;
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    const cfg = ZOMBIE_TYPES[z.type];
    if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
    if (z.atkCd > 0) z.atkCd = Math.max(0, z.atkCd - dt);

    const zHouse = getBuildingAt(z.x, z.y);
    const dist = Math.hypot(player.x - z.x, player.y - z.y);
    const canSeePlayer = (pHouse === zHouse) && (dist < 195 || (dist < getConeRange() && isPointInVision(z.x, z.y, 0)));

    if (z.state === "sleeping") {
      // Solo se despierta si pasas MUY cerca o haces ruido!
      if (dist < 82) { z.state = "chasing"; z.targetX = player.x; z.targetY = player.y; }
      continue;
    }

    if (canSeePlayer) {
      z.state = "chasing";
      z.targetX = player.x; z.targetY = player.y;
      z.alertHold = 4.2;
      if (cfg.isSpecial && !z.alertedCue) {
        z.alertedCue = true;
        showSpecialAlert(`${cfg.name} (${cfg.hp} HP)`);
        playSpecialCue();
      }
    } else if (pHouse && !zHouse && z.state === "chasing") {
      // Si entras a una casa, los zombies de afuera empiezan a dispersarse!
      z.state = "dispersing";
      const ang = Math.atan2(z.y - player.y, z.x - player.x) + (Math.random() - 0.5) * 1.1;
      z.targetX = Math.max(80, Math.min(WORLD_W - 80, z.x + Math.cos(ang) * 240));
      z.targetY = Math.max(80, Math.min(WORLD_H - 80, z.y + Math.sin(ang) * 240));
      z.wanderTimer = 4 + Math.random() * 2;
    }

    if (z.state === "chasing" || z.state === "alerted") {
      z.alertHold -= dt;
      const dx = z.targetX - z.x, dy = z.targetY - z.y;
      const d = Math.hypot(dx, dy);
      if (d > 10) {
        const sp = z.state === "chasing" ? z.speed : z.speed * 0.85;
        moveWithCollision(z, (dx / d) * sp * dt, (dy / d) * sp * dt, cfg.radius);
        z.dir = angleToDir8(Math.atan2(dy, dx));
        z.walkTime += dt * (z.type === "crawler" ? 8.5 : 4.8);
      } else if (z.state === "alerted" || z.alertHold <= 0) {
        z.state = "wandering";
        z.wanderTimer = 2 + Math.random() * 3;
      }
    } else {
      z.wanderTimer -= dt;
      if (z.wanderTimer <= 0) {
        const ang = Math.random() * Math.PI * 2;
        z.targetX = Math.max(80, Math.min(WORLD_W - 80, z.x + Math.cos(ang) * 140));
        z.targetY = Math.max(80, Math.min(WORLD_H - 80, z.y + Math.sin(ang) * 140));
        z.wanderTimer = 3 + Math.random() * 3;
      }
      const dx = z.targetX - z.x, dy = z.targetY - z.y;
      const d = Math.hypot(dx, dy);
      if (d > 8) {
        moveWithCollision(z, (dx / d) * (z.speed * 0.45) * dt, (dy / d) * (z.speed * 0.45) * dt, cfg.radius);
        z.dir = angleToDir8(Math.atan2(dy, dx));
        z.walkTime += dt * 3.1;
      }
    }

    if (dist < cfg.radius + PLAYER_R + 5 && z.atkCd <= 0 && player.hurtTimer <= 0) {
      applyZombieHit(z, cfg);
    }
  }

  // Efectos
  for (let i = tracers.length - 1; i >= 0; i--) { tracers[i].life -= dt; if (tracers[i].life <= 0) tracers.splice(i, 1); }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = noiseRings.length - 1; i >= 0; i--) {
    const n = noiseRings[i]; n.r += (n.maxR - n.r) * Math.min(1, dt * 8); n.life -= dt;
    if (n.life <= 0) noiseRings.splice(i, 1);
  }
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i]; d.x -= d.spd * 0.14 * dt; d.y += d.spd * dt;
    if (d.y > VIEW_H + 10) { d.y = -10; d.x = Math.random() * (VIEW_W + 30); }
    if (d.x < -10) d.x = VIEW_W + 10;
  }
  for (let i = 0; i < fogWisps.length; i++) {
    const f = fogWisps[i]; f.x -= f.spd * dt;
    if (f.x + f.w < -120) f.x = VIEW_W + 60;
  }

  // Sync continuo ligero de estamina
  if (elStamFill) {
    const sp = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));
    elStamFill.style.width = `${sp}%`;
    elStamFill.classList.toggle("tired", player.exhausted);
  }
  if (elStamLbl) {
    elStamLbl.textContent = player.exhausted ? "AGOTADO" : "ESTAMINA";
    elStamLbl.classList.toggle("tired", player.exhausted);
  }
  if (elZonePill) elZonePill.textContent = player.insideBuilding ? player.insideBuilding.name : "Parque Kennedy";
}

// ---- RENDERIZADO ----
function drawWeapon(g, px, py) {
  const ang = player.aimAngle;
  const dist = 12 - player.recoil;
  g.save();
  g.translate(Math.round(px + Math.cos(ang) * dist), Math.round(py - 28 + Math.sin(ang) * (dist * 0.72)));
  g.rotate(ang);
  rect(g, -2, -2, 12, 5, PAL.gunD);
  rect(g, 0, -2, 10, 2, PAL.gunH);
  rect(g, 0, 0, 8, 2, PAL.gunM);
  rect(g, -1, 2, 4, 4, PAL.gunD);
  if (player.muzzleTimer > 0) {
    rect(g, 10, -4, 8, 8, "rgba(255, 224, 130, 0.92)");
    rect(g, 12, -2, 10, 4, "#ffffff");
  }
  g.restore();
}

function drawTree(g, sx, sy) {
  rect(g, sx - 6, sy - 14, 12, 16, "#2c1e1a");
  g.fillStyle = "rgba(7,6,18,0.45)";
  g.beginPath(); g.ellipse(sx, sy + 2, 24, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#183333"; g.beginPath(); g.arc(sx, sy - 28, 22, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#244d48"; g.beginPath(); g.arc(sx - 4, sy - 32, 16, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#33665d"; g.beginPath(); g.arc(sx - 8, sy - 36, 9, 0, Math.PI * 2); g.fill();
}

function drawAimReticle(g, sx, sy) {
  const r = player.muzzleTimer > 0 ? 12 : 9;
  const col = player.reloading ? "rgba(253,230,138,0.9)" : (player.ammo === 0 ? "rgba(248,113,113,0.92)" : "rgba(156,230,235,0.9)");
  g.save();
  g.translate(Math.round(sx), Math.round(sy));
  g.strokeStyle = col; g.lineWidth = 1.5;
  if (player.reloading) g.setLineDash([3, 3]);
  g.beginPath(); g.ellipse(0, 0, r, r * 0.68, 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  g.fillStyle = col; g.fillRect(-1, -1, 2, 2);
  if (player.reloading) {
    const dur = BASE_RELOAD_TIME * (player.injuries.arms ? 1.45 : 1);
    const prog = 1 - Math.max(0, player.reloadTimer / dur);
    g.strokeStyle = "#fde68a"; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
  }
  g.restore();
}

function render(now) {
  const shX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const shY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
  const cx = Math.round(camX + shX), cy = Math.round(camY + shY);

  ctx.fillStyle = PAL.void;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.drawImage(worldBase, cx, cy, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);

  // Anillos sutiles de ruido (feedback de pisadas/disparos/puertas)
  for (let i = 0; i < noiseRings.length; i++) {
    const n = noiseRings[i];
    ctx.strokeStyle = `rgba(148, 210, 222, ${Math.min(0.28, n.life * 0.5)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(n.x - cx, n.y - cy, n.r, n.r * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Puertas y botín interior
  buildings.forEach((b) => {
    b.doors.forEach((d) => {
      if (d.broken) return;
      const dx = Math.round(d.x - cx), dy = Math.round(d.y - cy);
      if (d.open) {
        rect(ctx, dx, dy, Math.min(d.w, 10), Math.min(d.h, 10), "#734e37");
      } else {
        rect(ctx, dx, dy, d.w, d.h, d.locked ? "#5c2029" : "#6b4730");
        rect(ctx, dx + 2, dy + 2, d.w - 4, d.h - 4, d.locked ? "#8c2d3a" : "#8f6142");
        if (d.locked) rect(ctx, dx + d.w / 2 - 3, dy + d.h / 2 - 3, 6, 6, "#fbbf24");
      }
    });
    if (b.roofAlpha < 0.7) {
      b.loot.forEach((l) => {
        if (l.taken) return;
        const bob = Math.sin(now * 0.006 + l.x) * 2;
        const lx = Math.round(l.x - cx), ly = Math.round(l.y - cy + bob);
        ctx.fillStyle = "rgba(94, 234, 212, 0.25)";
        ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill();
        ctx.font = "14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ITEM_DEFS[l.item].icon, lx, ly + 5);
        ctx.textAlign = "left";
      });
    }
  });

  // Entidades ordenadas por Y (zombies invisibles fuera del cono de linterna!)
  const drawables = [];
  PARK_TREES.forEach((tr) => {
    if (tr.x < cx - 40 || tr.x > cx + VIEW_W + 40 || tr.y < cy - 60 || tr.y > cy + VIEW_H + 40) return;
    drawables.push({ y: tr.y, draw: () => drawTree(ctx, tr.x - cx, tr.y - cy) });
  });
  LAMP_POSTS.forEach((lp) => {
    if (lp.x < cx - 40 || lp.x > cx + VIEW_W + 40 || lp.y < cy - 70 || lp.y > cy + VIEW_H + 40) return;
    drawables.push({
      y: lp.y,
      draw: () => {
        const sx = Math.round(lp.x - cx), sy = Math.round(lp.y - cy);
        rect(ctx, sx - 4, sy - 4, 8, 5, PAL.lampDark);
        rect(ctx, sx - 2, sy - 60, 4, 58, PAL.lampDark);
        rect(ctx, sx - 2, sy - 62, 13, 4, PAL.lampDark);
        rect(ctx, sx + 5, sy - 58, 6, 4, lp.warm ? PAL.lampWarm : PAL.puddleHi);
      }
    });
  });

  // Zombies
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (!isPointInVision(z.x, z.y, 18)) continue;
    const cfg = ZOMBIE_TYPES[z.type];
    const zsx = Math.round(z.x - cx), zsy = Math.round(z.y - cy);
    drawables.push({
      y: z.y,
      draw: () => {
        ctx.fillStyle = "rgba(6,5,16,0.55)";
        const sw = cfg.isSpecial ? 34 : 26;
        ctx.fillRect(zsx - sw / 2, zsy - 4, sw, 7);
        let frame;
        if (z.type === "normal") {
          frame = z.state === "sleeping"
            ? sprites.classic.sleep
            : (sprites.classic[z.dir] || sprites.classic.right)[Math.abs(Math.floor(z.walkTime)) % 4];
        } else {
          const bank = sprites[z.type][z.x > player.x ? "left" : "right"];
          frame = bank[Math.abs(Math.floor(z.walkTime)) % 4];
        }
        if (z.hitFlash > 0) {
          ctx.save(); ctx.filter = "brightness(2.2)";
          ctx.drawImage(frame, zsx - cfg.drawSize / 2, zsy - cfg.footOff, cfg.drawSize, cfg.drawSize);
          ctx.restore();
        } else {
          ctx.drawImage(frame, zsx - cfg.drawSize / 2, zsy - cfg.footOff, cfg.drawSize, cfg.drawSize);
        }
        if (z.state === "sleeping") {
          ctx.fillStyle = "rgba(186,230,253,0.65)";
          ctx.font = "bold 10px monospace";
          ctx.fillText("z", zsx + 10, zsy - 24 - ((now * 0.015) % 8));
        }
        if (cfg.isSpecial && z.hp < cfg.maxHp) {
          ctx.fillStyle = "#160d1c";
          ctx.fillRect(zsx - 18, zsy - cfg.footOff - 2, 36, 4);
          ctx.fillStyle = "#f25e52";
          ctx.fillRect(zsx - 18, zsy - cfg.footOff - 2, Math.round(36 * (z.hp / cfg.maxHp)), 4);
        }
      }
    });
  }

  // Jugador 124x124
  const psx = Math.round(player.x - cx), psy = Math.round(player.y - cy);
  drawables.push({
    y: player.y,
    draw: () => {
      ctx.fillStyle = "rgba(6,5,16,0.58)";
      ctx.fillRect(psx - 15, psy - 4, 30, 7);
      const facingUp = player.dir === "up" || player.dir === "up_left" || player.dir === "up_right";
      if (facingUp) drawWeapon(ctx, psx, psy);
      const pSet = sprites.player[player.dir] || sprites.player.right;
      const frame = player.running
        ? pSet.run[Math.abs(Math.floor(player.walkTime)) % 4]
        : (player.moving
          ? pSet.walk[Math.abs(Math.floor(player.walkTime)) % 4]
          : (player.exhausted ? pSet.tired[Math.abs(Math.floor(player.idleTime * 2.2)) % 2] : pSet.idle[Math.abs(Math.floor(player.idleTime * 1.4)) % 2]));
      ctx.save();
      if (player.hurtTimer > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.52;
      ctx.drawImage(frame, psx - DRAW_SIZE_PLAYER / 2, psy - 78, DRAW_SIZE_PLAYER, DRAW_SIZE_PLAYER);
      ctx.restore();
      if (!facingUp) drawWeapon(ctx, psx, psy);
    }
  });

  drawables.sort((a, b) => a.y - b.y);
  for (let i = 0; i < drawables.length; i++) drawables[i].draw();

  // Techos de casas (se desvanecen al entrar!)
  buildings.forEach((b) => drawBuildingRoof(ctx, b, cx, cy, b.roofAlpha));

  // Trazadores, partículas, garúa
  for (let i = 0; i < tracers.length; i++) {
    const tr = tracers[i];
    ctx.strokeStyle = `rgba(224,247,250,${Math.min(1, tr.life * 14)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(tr.x1 - cx, tr.y1 - cy); ctx.lineTo(tr.x2 - cx, tr.y2 - cy); ctx.stroke();
  }
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4));
    rect(ctx, p.x - cx, p.y - cy, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < drizzle.length; i++) {
    const d = drizzle[i]; ctx.fillStyle = `rgba(148,212,222,${d.alpha})`;
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
  }

  // ---- LINTERNA EN CONO + NEBLINA DENSA DONDE NO VES ----
  fogCtx.clearRect(0, 0, VIEW_W, VIEW_H);
  fogCtx.globalCompositeOperation = "source-over";
  fogCtx.fillStyle = "rgba(8, 10, 22, 0.94)";
  fogCtx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Jirones de neblina suave flotante en la oscuridad
  fogWisps.forEach((fw) => {
    const cxW = fw.x + fw.w / 2;
    const rg = fogCtx.createRadialGradient(cxW, fw.y, 4, cxW, fw.y, fw.w * 0.55);
    rg.addColorStop(0, "rgba(56, 82, 108, 0.22)");
    rg.addColorStop(0.55, "rgba(42, 62, 86, 0.09)");
    rg.addColorStop(1, "rgba(42, 62, 86, 0)");
    fogCtx.fillStyle = rg;
    fogCtx.fillRect(cxW - fw.w * 0.6, fw.y - fw.h, fw.w * 1.2, fw.h * 2);
  });

  // Recortar cono de linterna suave (difuminado lateral y frontal!) + halo mínimo en los pies
  fogCtx.globalCompositeOperation = "destination-out";
  const fx = psx, fy = psy - 26;
  const feetG = fogCtx.createRadialGradient(fx, fy + 10, 12, fx, fy + 10, FEET_LIGHT_R);
  feetG.addColorStop(0, "rgba(0,0,0,0.94)");
  feetG.addColorStop(1, "rgba(0,0,0,0)");
  fogCtx.fillStyle = feetG;
  fogCtx.beginPath(); fogCtx.arc(fx, fy + 10, FEET_LIGHT_R, 0, Math.PI * 2); fogCtx.fill();

  const sway = player.injuries.head ? Math.sin(now * 0.008) * 0.07 : 0;
  const range = getConeRange();
  const cAng = player.aimAngle + sway;
  const conePasses = [
    { spread: CONE_HALF_ANGLE + 0.16, peak: 0.24, rMult: 1.04 },
    { spread: CONE_HALF_ANGLE + 0.08, peak: 0.52, rMult: 1.02 },
    { spread: CONE_HALF_ANGLE,        peak: 1.0,  rMult: 1.0 }
  ];
  conePasses.forEach((cp) => {
    const rPass = range * cp.rMult;
    const coneG = fogCtx.createRadialGradient(fx, fy, 10, fx, fy, rPass);
    coneG.addColorStop(0, `rgba(0,0,0,${cp.peak})`);
    coneG.addColorStop(0.55, `rgba(0,0,0,${(cp.peak * 0.86).toFixed(2)})`);
    coneG.addColorStop(0.84, `rgba(0,0,0,${(cp.peak * 0.36).toFixed(2)})`);
    coneG.addColorStop(1, "rgba(0,0,0,0)");
    fogCtx.fillStyle = coneG;
    fogCtx.beginPath();
    fogCtx.moveTo(fx, fy);
    fogCtx.arc(fx, fy, rPass, cAng - cp.spread, cAng + cp.spread);
    fogCtx.closePath();
    fogCtx.fill();
  });

  fogCtx.globalCompositeOperation = "source-over";
  ctx.drawImage(fogCanvas, 0, 0);

  // Prompt de puerta cercana sobre la niebla
  if (activeDoor && !activeDoor.broken && !paused && !bagOpen) {
    const pxD = Math.round(activeDoor.x + activeDoor.w / 2 - cx);
    const pyD = Math.round(activeDoor.y - cy - 12);
    const txt = activeDoor.locked ? "🔒 Cerrada · Dispárale" : (activeDoor.open ? "[E] Cerrar" : "[E] Abrir");
    ctx.font = "bold 11px monospace";
    const tw = ctx.measureText(txt).width + 14;
    ctx.fillStyle = "rgba(8, 12, 24, 0.88)";
    ctx.fillRect(pxD - tw / 2, pyD - 14, tw, 20);
    ctx.strokeStyle = activeDoor.locked ? "#f87171" : "#5eead4";
    ctx.strokeRect(pxD - tw / 2, pyD - 14, tw, 20);
    ctx.fillStyle = activeDoor.locked ? "#fecaca" : "#e0f2fe";
    ctx.textAlign = "center";
    ctx.fillText(txt, pxD, pyD);
    ctx.textAlign = "left";
  }

  if (!gameOver && !paused && !bagOpen) drawAimReticle(ctx, mouse.sx, mouse.sy);
}

// ---- LOOP & PUERTA DE ACCESO ----
let lastTs = null;
function loop(now) {
  if (lastTs === null) lastTs = now;
  const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
  lastTs = now;
  update(dt);
  render(now);
  requestAnimationFrame(loop);
}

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
  ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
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
