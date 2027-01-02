import {
  setSoundEnabled, setMusicEnabled, setPortalMusicVolume,
  startPortalMusic, stopPortalMusic, resumePortalMusicIfNeeded,
  sfxUiClick, sfxJab, sfxBlocked, sfxGuardUp, sfxVictory,
  sfxCrtOff, sfxCrtOn
} from "./audio.js?v=20270102a";
import { FriendsService, escapeHtml } from "../../AZ/cfg/az_friends.js?v=20270102a";

const STORAGE_NAME = "ziwhats_player_name_v1";
const STORAGE_FORGE = "palitos_war_forge_best_v1";
const STORAGE_SFX = "ziwhats_sfx_on_v1";
const STORAGE_MUSIC_ON = "ziwhats_music_on_v1";
const STORAGE_MUSIC_VOL = "ziwhats_music_vol_v1";
const STORAGE_GFX = "ziwhats_gfx_v1";
const STORAGE_COINS = "ziwhats_coins_v1";
const STORAGE_EXP = "ziwhats_exp_v1";

const $ = (id) => document.getElementById(id);

const readStore = (k, fallback = "") => {
  try {
    const v = localStorage.getItem(k);
    return v === null ? fallback : v;
  } catch { return fallback; }
};
const writeStore = (k, v) => {
  try { localStorage.setItem(k, String(v)); } catch {}
};

let playerName = readStore(STORAGE_NAME, "").trim().slice(0, 16);
let playerCoins = Math.max(0, Number(readStore(STORAGE_COINS, "100")) || 0);
let playerExp = Math.max(0, Number(readStore(STORAGE_EXP, "0")) || 0);
let sfxOn = readStore(STORAGE_SFX, "1") !== "0";
let musicOn = readStore(STORAGE_MUSIC_ON, "1") !== "0";
let musicVol = Math.max(0, Math.min(1, Number(readStore(STORAGE_MUSIC_VOL, "0.25"))));
let gfxQuality = readStore(STORAGE_GFX, "medium");
let crtTransitioning = false;
let toastTimer = null;
let reflexTimer = null;

setSoundEnabled(sfxOn);
setMusicEnabled(musicOn);
setPortalMusicVolume(musicVol);

const ui = {
  hubScreen: $("hub-screen"),
  miniReflex: $("mini-reflex"),
  miniForge: $("mini-forge"),
  btnExitPortal: $("btn-exit-portal"),
  hubGreeting: $("hub-greeting"),
  headerPlayerBadge: $("header-player-badge"),
  headerPlayerName: $("header-player-name"),
  btnSettingsGear: $("btn-settings-gear"),
  settingsDropdown: $("settings-dropdown"),
  settingsWrap: $("settings-wrap"),
  soundToggle: $("sound-toggle"),
  btnMusic: $("btn-music"),
  musicVolume: $("music-volume"),
  musicVolVal: $("music-vol-val"),
  gfxLabel: $("gfx-label-accent"),
  btnPortalFs: $("btn-portal-fs"),
  btnChangeName: $("btn-change-name"),
  nameModal: $("player-name-modal"),
  nameForm: $("player-name-form"),
  nameInput: $("input-player-profile"),
  nameErr: $("name-modal-err"),
  btnCloseProfile: $("btn-close-profile"),
  profileCoins: $("profile-coins"),
  profileLevel: $("profile-level"),
  profileExpText: $("profile-exp-text"),
  profileExpFill: $("profile-exp-fill"),
  crtOverlay: $("crt-overlay"),
  netToast: $("net-toast"),
  hubCanvas: $("hub-palitos-canvas"),
  welcomeModal: $("welcome-back-modal"),
  welcomePlayerName: $("welcome-player-name"),
  welcomeCanvas: $("welcome-puppet-canvas"),
  btnWelcomeEnter: $("btn-welcome-enter"),
  azAuthModal: $("az-auth-modal"),
  azAuthForm: $("az-auth-form"),
  azAuthInput: $("az-auth-input"),
  azAuthErr: $("az-auth-err"),
  btnAzAuthClose: $("btn-az-auth-close"),
  btnAzAuthCancel: $("btn-az-auth-cancel")
};

function showToast(text, duration = 2600) {
  if (!ui.netToast) return;
  ui.netToast.textContent = text;
  ui.netToast.classList.remove("hidden");
  requestAnimationFrame(() => ui.netToast.classList.add("show"));
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    ui.netToast.classList.remove("show");
    setTimeout(() => { if (!ui.netToast.classList.contains("show")) ui.netToast.classList.add("hidden"); }, 260);
  }, duration);
}

function showHubView(view) {
  [ui.hubScreen, ui.miniReflex, ui.miniForge].forEach((el) => el && el.classList.add("hidden"));
  if (view === "hub" && ui.hubScreen) ui.hubScreen.classList.remove("hidden");
  if (view === "reflex" && ui.miniReflex) ui.miniReflex.classList.remove("hidden");
  if (view === "forge" && ui.miniForge) ui.miniForge.classList.remove("hidden");
  if (ui.btnExitPortal) ui.btnExitPortal.classList.toggle("hidden", view === "hub");
}

function addProfileReward(coins = 0, exp = 0) {
  playerCoins += coins;
  playerExp += exp;
  writeStore(STORAGE_COINS, playerCoins);
  writeStore(STORAGE_EXP, playerExp);
  syncProfileUI();
}
function syncProfileUI() {
  const level = Math.floor(playerExp / 100) + 1;
  const curExp = playerExp % 100;
  if (ui.headerPlayerName) ui.headerPlayerName.textContent = playerName ? `${playerName} · Nv.${level}` : "Perfil";
  if (ui.headerPlayerBadge) ui.headerPlayerBadge.classList.toggle("hidden", !playerName);
  if (ui.hubGreeting) ui.hubGreeting.textContent = playerName ? `Hola, ${playerName} · 🪙 ${playerCoins}` : "Bienvenido";
  if (ui.profileCoins) ui.profileCoins.textContent = String(playerCoins);
  if (ui.profileLevel) ui.profileLevel.textContent = String(level);
  if (ui.profileExpText) ui.profileExpText.textContent = `${curExp} / 100 EXP`;
  if (ui.profileExpFill) ui.profileExpFill.style.width = `${curExp}%`;
  if (ui.btnCloseProfile) ui.btnCloseProfile.classList.toggle("hidden", !playerName);
}

function syncSettingsUI() {
  if (ui.soundToggle) {
    ui.soundToggle.textContent = sfxOn ? "ON" : "OFF";
    ui.soundToggle.classList.toggle("active", sfxOn);
    ui.soundToggle.setAttribute("aria-pressed", String(sfxOn));
  }
  if (ui.btnMusic) {
    ui.btnMusic.textContent = musicOn ? "ON" : "OFF";
    ui.btnMusic.classList.toggle("active", musicOn);
    ui.btnMusic.setAttribute("aria-pressed", String(musicOn));
  }
  if (ui.musicVolume) ui.musicVolume.value = String(Math.round(musicVol * 100));
  if (ui.musicVolVal) ui.musicVolVal.textContent = `${Math.round(musicVol * 100)}%`;
  const labels = { low: "Fluida (Ultra)", medium: "Equilibrada", high: "Detallada" };
  if (ui.gfxLabel) ui.gfxLabel.textContent = labels[gfxQuality] || "Equilibrada";
  document.querySelectorAll("[data-gfx]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.gfx === gfxQuality);
  });
  const fs = !!(document.fullscreenElement || document.webkitFullscreenElement);
  if (ui.btnPortalFs) {
    ui.btnPortalFs.textContent = fs ? "ON" : "OFF";
    ui.btnPortalFs.classList.toggle("active", fs);
    ui.btnPortalFs.setAttribute("aria-pressed", String(fs));
  }
}

function toggleSettings(force) {
  if (!ui.settingsDropdown || !ui.btnSettingsGear) return;
  const open = typeof force === "boolean" ? force : ui.settingsDropdown.classList.contains("hidden");
  ui.settingsDropdown.classList.toggle("hidden", !open);
  ui.btnSettingsGear.classList.toggle("open", open);
  ui.btnSettingsGear.setAttribute("aria-expanded", String(open));
}

function openNameModal(prefill = true) {
  if (!ui.nameModal) return;
  if (ui.nameErr) ui.nameErr.textContent = "";
  if (ui.nameInput) ui.nameInput.value = prefill ? playerName : "";
  ui.nameModal.classList.remove("hidden");
  setTimeout(() => ui.nameInput && ui.nameInput.focus(), 60);
}

// Lightweight animated preview strictly for the featured card (no game engine loaded!)
const hubFireflies = Array.from({ length: 18 }, () => ({
  x: Math.random() * 520,
  y: 40 + Math.random() * 170,
  r: 1.2 + Math.random() * 2,
  ph: Math.random() * Math.PI * 2,
  spd: 0.02 + Math.random() * 0.025
}));
const PREVIEW_MS = 32; // ~30 cuadros por segundo bastan para estos adornos
// El cielo y la luna no cambian: se pintan una sola vez
let hubSky = null;
function getHubSky(w, h) {
  if (hubSky) return hubSky;
  hubSky = document.createElement("canvas");
  hubSky.width = w; hubSky.height = h;
  const c = hubSky.getContext("2d");
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#031410");
  sky.addColorStop(0.65, "#0b3328");
  sky.addColorStop(1, "#1e4b34");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  const mg = c.createRadialGradient(w * 0.56, 56, 8, w * 0.56, 56, 130);
  mg.addColorStop(0, "rgba(254,249,195,0.62)");
  mg.addColorStop(0.4, "rgba(163,230,53,0.18)");
  mg.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = mg;
  c.beginPath(); c.arc(w * 0.56, 56, 130, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fef9c3";
  c.beginPath(); c.arc(w * 0.56, 56, 18, 0, Math.PI * 2); c.fill();
  return hubSky;
}
let lastHubDraw = 0;
function drawHubPreview(now) {
  requestAnimationFrame(drawHubPreview);
  if (!ui.hubCanvas || ui.hubScreen.classList.contains("hidden") || now - lastHubDraw < PREVIEW_MS) return;
  lastHubDraw = now;
  const hubTick = now * 0.06;
  const c = ui.hubCanvas.getContext("2d");
  const w = ui.hubCanvas.width, h = ui.hubCanvas.height;
  c.drawImage(getHubSky(w, h), 0, 0);

  // Swaying light shafts
  for (let i = 0; i < 3; i++) {
    const rx = 120 + i * 145 + Math.sin(hubTick * 0.008 + i) * 14;
    const rg = c.createLinearGradient(rx, 0, rx + 70, h);
    rg.addColorStop(0, "rgba(254,249,195,0.16)");
    rg.addColorStop(1, "rgba(163,230,53,0)");
    c.fillStyle = rg;
    c.beginPath();
    c.moveTo(rx, 0); c.lineTo(rx + 42, 0);
    c.lineTo(rx + 120, h); c.lineTo(rx + 56, h);
    c.closePath(); c.fill();
  }

  // Stylized ancient trunks
  [44, 155, 370, 478].forEach((tx, idx) => {
    c.fillStyle = idx % 2 === 0 ? "#0a1c13" : "#122b1b";
    c.fillRect(tx - 12, 0, 24, h);
    c.fillStyle = "rgba(163,230,53,0.14)";
    c.fillRect(tx + 4, 0, 5, h);
  });

  // Glowing forest lanterns
  [105, 425].forEach((lx, i) => {
    const flick = Math.sin(hubTick * 0.09 + i * 2) * 3;
    c.fillStyle = "#223426";
    c.fillRect(lx - 10, 96, 20, h - 96);
    c.fillStyle = "rgba(190,242,100,0.22)";
    c.beginPath(); c.arc(lx, 86, 26 + flick, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#d9f99d";
    c.beginPath(); c.arc(lx, 86, 6, 0, Math.PI * 2); c.fill();
  });

  // Minimal fireflies
  for (let i = 0; i < hubFireflies.length; i++) {
    const f = hubFireflies[i];
    const fx = f.x + Math.sin(hubTick * f.spd + f.ph) * 14;
    const fy = f.y + Math.cos(hubTick * f.spd * 1.2 + f.ph) * 8;
    const p = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(hubTick * 0.06 + f.ph * 2));
    c.globalAlpha = p;
    c.fillStyle = "#fef9c3";
    c.beginPath(); c.arc(fx, fy, f.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
}

// CRT power-off transition -> navigate cleanly to palitos-war.html subpage
function navigateToPalitosWar() {
  if (crtTransitioning) return;
  crtTransitioning = true;
  toggleSettings(false);
  sfxCrtOff();
  stopPortalMusic();
  try { sessionStorage.setItem("ziwhats_crt_boot", "1"); } catch {}
  const ov = ui.crtOverlay;
  if (ov) {
    ov.classList.remove("hidden", "phase-off", "phase-hold", "phase-on");
    void ov.offsetWidth;
    ov.classList.add("phase-off");
    setTimeout(() => {
      ov.classList.remove("phase-off");
      void ov.offsetWidth;
      ov.classList.add("phase-hold");
    }, 430);
    setTimeout(() => {
      window.location.href = "PalitosWar/palitos-war.html";
    }, 820);
  } else {
    window.location.href = "PalitosWar/palitos-war.html";
  }
}

function navigateToAZ() {
  if (crtTransitioning) return;
  crtTransitioning = true;
  toggleSettings(false);
  sfxCrtOff();
  stopPortalMusic();
  const ov = ui.crtOverlay;
  if (ov) {
    const titleEl = ov.querySelector(".crt-title");
    if (titleEl) titleEl.textContent = "A-Z";
    ov.classList.remove("hidden", "phase-off", "phase-hold", "phase-on");
    void ov.offsetWidth;
    ov.classList.add("phase-off");
    setTimeout(() => {
      ov.classList.remove("phase-off");
      void ov.offsetWidth;
      ov.classList.add("phase-hold");
    }, 430);
    setTimeout(() => {
      window.location.href = "AZ/az.html";
    }, 760);
  } else {
    window.location.href = "AZ/az.html";
  }
}

// Check if returning from Palitos War via CRT transition
function handleIncomingCrtReturn() {
  let flag = null;
  try {
    flag = sessionStorage.getItem("ziwhats_crt_boot");
    if (flag === "return") sessionStorage.removeItem("ziwhats_crt_boot");
  } catch {}
  if (flag === "return" && ui.crtOverlay) {
    sfxCrtOn();
    ui.crtOverlay.classList.remove("hidden", "phase-off", "phase-hold", "phase-on");
    void ui.crtOverlay.offsetWidth;
    ui.crtOverlay.classList.add("phase-on");
    setTimeout(() => {
      ui.crtOverlay.classList.add("hidden");
      ui.crtOverlay.classList.remove("phase-on");
    }, 820);
    return true;
  }
  return false;
}

// ---- LIGHTWEIGHT MINIGAMES ----
let reflexRound = 1, reflexScore = 0, reflexReady = false, reflexStartMs = 0;
function startReflex() {
  reflexRound = 1; reflexScore = 0; reflexReady = false;
  $("reflex-round").textContent = "1";
  $("reflex-score").textContent = "0";
  $("reflex-ms").textContent = "—";
  $("reflex-msg").textContent = "Cuando el núcleo estalle en oro, golpéalo al instante.";
  scheduleReflex();
}
function scheduleReflex() {
  const btn = $("reflex-btn");
  btn.classList.remove("ready");
  btn.textContent = "ESPERA";
  reflexReady = false;
  clearTimeout(reflexTimer);
  reflexTimer = setTimeout(() => {
    btn.classList.add("ready");
    btn.textContent = "¡GOLPEA!";
    reflexReady = true;
    reflexStartMs = performance.now();
    sfxGuardUp();
  }, 900 + Math.random() * 1400);
}
$("reflex-btn").addEventListener("click", () => {
  if (!reflexReady) { $("reflex-msg").textContent = "¡Muy pronto! Espera al destello dorado."; return; }
  const ms = Math.round(performance.now() - reflexStartMs);
  const pts = Math.max(10, Math.round(60 - ms / 18));
  reflexScore += pts;
  sfxJab();
  $("reflex-ms").textContent = `${ms} ms`;
  $("reflex-score").textContent = String(reflexScore);
  if (reflexRound >= 5) {
    $("reflex-btn").classList.remove("ready");
    $("reflex-btn").textContent = "FIN";
    $("reflex-msg").textContent = `¡Completado! Puntuación final: ${reflexScore} pts.`;
    reflexReady = false;
    sfxVictory(true);
    addProfileReward(15, 20);
    showToast("🪙 +15 Monedas · +20 EXP");
  } else {
    reflexRound++;
    $("reflex-round").textContent = String(reflexRound);
    $("reflex-msg").textContent = `¡${ms} ms! (+${pts} pts)`;
    scheduleReflex();
  }
});
$("reflex-restart").addEventListener("click", () => { sfxUiClick(); startReflex(); });

let forgePct = 0, forgeHits = 0;
let forgeBest = Number(readStore(STORAGE_FORGE, "")) || null;
const syncForgeBest = () => {
  $("forge-best").textContent = forgeBest !== null ? `${forgeBest} golpes` : "—";
};
syncForgeBest();
$("forge-btn").addEventListener("click", () => {
  if (forgePct >= 100) { forgePct = 0; forgeHits = 0; }
  forgeHits++;
  const gain = 10 + Math.floor(Math.random() * 6);
  forgePct = Math.min(100, forgePct + gain);
  sfxBlocked();
  const ic = $("anvil-icon");
  ic.classList.add("strike");
  setTimeout(() => ic.classList.remove("strike"), 100);
  $("forge-pct").textContent = String(forgePct);
  $("forge-hits").textContent = String(forgeHits);
  $("forge-bar").style.width = `${forgePct}%`;
  if (forgePct >= 100) {
    sfxVictory(true);
    if (forgeBest === null || forgeHits < forgeBest) {
      forgeBest = forgeHits;
      writeStore(STORAGE_FORGE, forgeBest);
      syncForgeBest();
    }
    addProfileReward(12, 18);
    showToast("🪙 +12 Monedas · +18 EXP");
    $("forge-msg").textContent = `¡Armadura forjada en ${forgeHits} golpes! (+12 🪙 / +18 EXP)`;
  } else {
    $("forge-msg").textContent = `+${gain}% de temple sagrado...`;
  }
});

// ---- EVENTS ----
$("hub-launch-palitos").addEventListener("click", () => { sfxUiClick(); navigateToPalitosWar(); });
$("hub-launch-reflex").addEventListener("click", () => { sfxUiClick(); showHubView("reflex"); startReflex(); });
$("hub-launch-forge").addEventListener("click", () => {
  sfxUiClick();
  forgePct = 0; forgeHits = 0;
  $("forge-pct").textContent = "0";
  $("forge-hits").textContent = "0";
  $("forge-bar").style.width = "0%";
  showHubView("forge");
});
const AZ_ACCESS_KEY = "AZ LIMA";
const openAzAuthModal = () => {
  if (!ui.azAuthModal) return;
  if (ui.azAuthErr) ui.azAuthErr.textContent = "";
  if (ui.azAuthInput) ui.azAuthInput.value = "";
  ui.azAuthModal.classList.remove("hidden");
  setTimeout(() => ui.azAuthInput && ui.azAuthInput.focus(), 50);
};
const closeAzAuthModal = () => {
  if (ui.azAuthModal) ui.azAuthModal.classList.add("hidden");
};
$("hub-launch-az").addEventListener("click", () => {
  sfxUiClick();
  openAzAuthModal();
});
if (ui.azAuthForm) {
  ui.azAuthForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const entered = ui.azAuthInput ? ui.azAuthInput.value : "";
    if (entered !== AZ_ACCESS_KEY) {
      if (ui.azAuthErr) ui.azAuthErr.textContent = "Clave incorrecta. Respeta mayúsculas y el espacio.";
      sfxBlocked();
      return;
    }
    sfxUiClick();
    try { sessionStorage.setItem("ziwhats_az_auth", "1"); } catch {}
    closeAzAuthModal();
    navigateToAZ();
  });
}
if (ui.btnAzAuthClose) ui.btnAzAuthClose.addEventListener("click", () => { sfxUiClick(); closeAzAuthModal(); });
if (ui.btnAzAuthCancel) ui.btnAzAuthCancel.addEventListener("click", () => { sfxUiClick(); closeAzAuthModal(); });
if (ui.azAuthModal) {
  ui.azAuthModal.addEventListener("click", (e) => {
    if (e.target === ui.azAuthModal) closeAzAuthModal();
  });
}

// ---- WELCOME BACK POPUP: TWO 31-MINUTOS-STYLE PIXEL-ART PUPPET CREATORS ----
let welcomeRafId = null;
let welcomeOpen = false;
const welcomeSparkles = [
  { x: 18, y: 20, ph: 0.2 }, { x: 78, y: 14, ph: 1.5 }, { x: 141, y: 22, ph: 2.7 },
  { x: 24, y: 48, ph: 3.4 }, { x: 136, y: 46, ph: 4.1 }, { x: 80, y: 34, ph: 5.0 }
];
const px = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

function drawBowlCutPuppet(g, cx, by, t) {
  // Creator 1 (left): trigueño-claro, corte honguito, polo + buzo
  const outline = "#1a1210";
  const skin = "#ddba99";
  const skinHi = "#eed3b9";
  const skinSh = "#b98e6b";
  const hairD = "#1a1310";
  const hairM = "#33251f";
  const hairH = "#533f34";
  const polo = "#2c7482";
  const poloHi = "#469aa8";
  const poloD = "#1e4f59";
  const buzo = "#1f2b3d";
  const buzoHi = "#32455e";
  const stripe = "#cbd5e1";

  const talking = Math.sin(t * 9.5) > 0.25;
  const blink = (t % 3.8) > 3.66;
  const bob = Math.round(Math.sin(t * 3.1) * 1);

  // Brazo izquierdo saludando (mano de felpa tipo títere)
  const wave = Math.round(Math.sin(t * 6.4) * 3);
  px(g, cx - 26, 44 + bob + wave * 0.4, 9, 20, outline);
  px(g, cx - 25, 45 + bob + wave * 0.4, 7, 18, buzo);
  px(g, cx - 24, 45 + bob + wave * 0.4, 2, 17, stripe);
  // Mano saludando arriba
  const hx = cx - 27 + wave;
  const hy = 35 + bob;
  px(g, hx, hy, 10, 11, outline);
  px(g, hx + 1, hy + 1, 8, 9, skin);
  px(g, hx + 1, hy + 1, 5, 4, skinHi);
  px(g, hx + 1, hy - 3, 2, 4, skin);
  px(g, hx + 4, hy - 4, 2, 5, skin);
  px(g, hx + 7, hy - 3, 2, 4, skin);
  px(g, hx + 9, hy + 3, 2, 4, skinSh);

  // Hombros / torso: BUZO abierto encima + POLO con cuello
  const ty = 50 + bob;
  px(g, cx - 19, ty, 38, 28, outline);
  // Buzo (mangas/laterales deportivos)
  px(g, cx - 18, ty + 1, 36, 26, buzo);
  px(g, cx - 18, ty + 2, 5, 24, buzoHi);
  px(g, cx - 14, ty + 2, 2, 24, stripe);
  px(g, cx + 12, ty + 2, 2, 24, stripe);
  px(g, cx + 14, ty + 2, 4, 24, buzoHi);
  // Polo interior
  px(g, cx - 10, ty + 1, 20, 26, polo);
  px(g, cx - 10, ty + 1, 7, 25, poloHi);
  px(g, cx + 6, ty + 1, 4, 25, poloD);
  // Cuello de polo + botones
  px(g, cx - 8, ty, 16, 4, outline);
  px(g, cx - 7, ty + 1, 6, 3, "#e2e8f0");
  px(g, cx + 1, ty + 1, 6, 3, "#cbd5e1");
  px(g, cx - 2, ty + 4, 4, 10, "#e2e8f0");
  px(g, cx - 1, ty + 6, 2, 2, poloD);
  px(g, cx - 1, ty + 10, 2, 2, poloD);
  // Brazo derecho relajado
  px(g, cx + 17, ty + 4, 8, 22, outline);
  px(g, cx + 18, ty + 5, 6, 20, buzo);
  px(g, cx + 21, ty + 5, 2, 19, stripe);

  // Cuello de títere
  px(g, cx - 6, 44 + bob, 12, 8, outline);
  px(g, cx - 5, 45 + bob, 10, 6, skinSh);

  // Cabeza de muñeco (estilo felpa ovalada vertical)
  const hy0 = 12 + by + bob;
  px(g, cx - 15, hy0 + 4, 30, 28, outline);
  px(g, cx - 13, hy0 + 2, 26, 32, outline);
  px(g, cx - 14, hy0 + 5, 28, 26, skin);
  px(g, cx - 12, hy0 + 3, 24, 30, skin);
  px(g, cx - 12, hy0 + 5, 16, 16, skinHi);
  px(g, cx + 7, hy0 + 18, 6, 12, skinSh);
  // Orejas redondas de felpa
  px(g, cx - 17, hy0 + 17, 3, 7, outline);
  px(g, cx - 16, hy0 + 18, 2, 5, skinSh);
  px(g, cx + 14, hy0 + 17, 3, 7, outline);
  px(g, cx + 14, hy0 + 18, 2, 5, skinSh);

  // Mejillas cálidas
  px(g, cx - 11, hy0 + 22, 4, 2, "#e09f90");
  px(g, cx + 7, hy0 + 22, 4, 2, "#e09f90");

  // Ojos saltones tipo pelota de ping-pong (marca clásica 31 Minutos!)
  const ey = hy0 + 12;
  px(g, cx - 9, ey - 1, 9, 10, outline);
  px(g, cx, ey - 1, 9, 10, outline);
  if (blink) {
    px(g, cx - 8, ey + 3, 7, 2, skinSh);
    px(g, cx + 1, ey + 3, 7, 2, skinSh);
    px(g, cx - 8, ey + 4, 7, 1, outline);
    px(g, cx + 1, ey + 4, 7, 1, outline);
  } else {
    px(g, cx - 8, ey, 7, 8, "#f8fafc");
    px(g, cx + 1, ey, 7, 8, "#f8fafc");
    // Pupilas simpáticas ligeramente juntas
    px(g, cx - 5, ey + 3, 3, 4, "#0f172a");
    px(g, cx + 2, ey + 3, 3, 4, "#0f172a");
    px(g, cx - 4, ey + 3, 1, 1, "#ffffff");
    px(g, cx + 3, ey + 3, 1, 1, "#ffffff");
  }
  // Nariz de botón
  px(g, cx - 2, ey + 7, 4, 4, outline);
  px(g, cx - 1, ey + 8, 2, 2, "#c99678");

  // Boca articulada hablando
  const my = hy0 + 24;
  if (talking) {
    px(g, cx - 7, my, 14, 7, outline);
    px(g, cx - 6, my + 1, 12, 5, "#4c1420");
    px(g, cx - 4, my + 4, 8, 2, "#e87990");
    px(g, cx - 5, my + 1, 10, 1, "#f8fafc");
  } else {
    px(g, cx - 6, my + 2, 12, 3, outline);
    px(g, cx - 5, my + 3, 10, 1, "#6b1f2c");
  }

  // CORTE HONGUITO (domo redondo ancho + flequillo recto parejo)
  px(g, cx - 13, hy0 - 3, 26, 5, outline);
  px(g, cx - 16, hy0 + 1, 32, 9, outline);
  px(g, cx - 17, hy0 + 6, 34, 6, outline);
  px(g, cx - 12, hy0 - 2, 24, 4, hairH);
  px(g, cx - 15, hy0 + 2, 30, 8, hairM);
  px(g, cx - 16, hy0 + 7, 32, 4, hairM);
  // Flequillo recto
  px(g, cx - 14, hy0 + 10, 28, 2, hairD);
  px(g, cx - 16, hy0 + 10, 4, 5, hairD);
  px(g, cx + 12, hy0 + 10, 4, 5, hairD);
  // Brillo del domo
  px(g, cx - 10, hy0 + 2, 18, 2, hairH);
  px(g, cx - 13, hy0 + 5, 5, 2, hairH);
}

function drawOpenBookPuppet(g, cx, by, t) {
  // Creator 2 (right): trigueño-claro, cabello libro abierto con buen volumen, lentes, bufanda y camisa
  const outline = "#1a1210";
  const skin = "#dab796";
  const skinHi = "#ecd0b5";
  const skinSh = "#b68c6a";
  const hairD = "#1a120f";
  const hairM = "#33241d";
  const hairH = "#573f32";
  const shirt = "#e2efff";
  const shirtSh = "#b8d2ea";
  const scarfA = "#881337";
  const scarfB = "#be123c";
  const scarfStripe = "#fde68a";

  const talking = Math.sin(t * 8.2 + 2.1) > 0.35;
  const blink = ((t + 1.9) % 4.1) > 3.96;
  const bob = Math.round(Math.sin(t * 2.8 + 1.3) * 1);
  const scarfSway = Math.round(Math.sin(t * 3.8) * 1);

  // Hombros / torso: CAMISA clara con cuello + botones
  const ty = 50 + bob;
  px(g, cx - 19, ty, 38, 28, outline);
  px(g, cx - 18, ty + 1, 36, 26, shirt);
  px(g, cx + 8, ty + 2, 10, 25, shirtSh);
  px(g, cx - 18, ty + 2, 4, 25, "#ffffff");
  // Línea de botones
  px(g, cx - 1, ty + 6, 2, 20, shirtSh);
  px(g, cx, ty + 10, 1, 2, "#475569");
  px(g, cx, ty + 16, 1, 2, "#475569");
  px(g, cx, ty + 22, 1, 2, "#475569");

  // Mano derecha saludando suave
  const wave = Math.round(Math.cos(t * 5.2) * 2);
  px(g, cx + 17, 45 + bob, 9, 20, outline);
  px(g, cx + 18, 46 + bob, 7, 18, shirt);
  const hx = cx + 18 + wave;
  const hy = 37 + bob;
  px(g, hx, hy, 10, 10, outline);
  px(g, hx + 1, hy + 1, 8, 8, skin);
  px(g, hx + 2, hy + 1, 5, 3, skinHi);
  px(g, hx + 1, hy - 3, 2, 4, skin);
  px(g, hx + 4, hy - 4, 2, 5, skin);
  px(g, hx + 7, hy - 3, 2, 4, skin);

  // BUFANDA enrollada con franjas doradas y colita colgando
  px(g, cx - 13, 44 + bob, 26, 9, outline);
  px(g, cx - 12, 45 + bob, 24, 7, scarfB);
  px(g, cx - 12, 48 + bob, 24, 2, scarfStripe);
  px(g, cx - 12, 50 + bob, 24, 2, scarfA);
  // Cola de la bufanda que se mece
  px(g, cx - 9 + scarfSway, 52 + bob, 8, 17, outline);
  px(g, cx - 8 + scarfSway, 53 + bob, 6, 15, scarfB);
  px(g, cx - 8 + scarfSway, 57 + bob, 6, 2, scarfStripe);
  px(g, cx - 8 + scarfSway, 62 + bob, 6, 2, scarfStripe);
  px(g, cx - 8 + scarfSway, 66 + bob, 6, 2, scarfA);
  // Flequitos
  px(g, cx - 8 + scarfSway, 69 + bob, 1, 2, scarfStripe);
  px(g, cx - 5 + scarfSway, 69 + bob, 1, 2, scarfStripe);
  px(g, cx - 3 + scarfSway, 69 + bob, 1, 2, scarfStripe);

  // Cabeza de muñeco
  const hy0 = 12 + by + bob;
  px(g, cx - 15, hy0 + 4, 30, 28, outline);
  px(g, cx - 13, hy0 + 2, 26, 32, outline);
  px(g, cx - 14, hy0 + 5, 28, 26, skin);
  px(g, cx - 12, hy0 + 3, 24, 30, skin);
  px(g, cx - 12, hy0 + 5, 16, 16, skinHi);
  px(g, cx + 7, hy0 + 18, 6, 12, skinSh);
  // Orejas
  px(g, cx - 17, hy0 + 17, 3, 7, outline);
  px(g, cx - 16, hy0 + 18, 2, 5, skinSh);
  px(g, cx + 14, hy0 + 17, 3, 7, outline);
  px(g, cx + 14, hy0 + 18, 2, 5, skinSh);
  // Mejillas
  px(g, cx - 11, hy0 + 22, 4, 2, "#df9e8f");
  px(g, cx + 7, hy0 + 22, 4, 2, "#df9e8f");

  // Ojos saltones detrás de LENTES
  const ey = hy0 + 12;
  px(g, cx - 9, ey, 8, 8, "#f8fafc");
  px(g, cx + 1, ey, 8, 8, "#f8fafc");
  if (blink) {
    px(g, cx - 9, ey + 3, 8, 2, skinSh);
    px(g, cx + 1, ey + 3, 8, 2, skinSh);
    px(g, cx - 9, ey + 4, 8, 1, outline);
    px(g, cx + 1, ey + 4, 8, 1, outline);
  } else {
    px(g, cx - 6, ey + 3, 3, 4, "#0f172a");
    px(g, cx + 3, ey + 3, 3, 4, "#0f172a");
    px(g, cx - 5, ey + 3, 1, 1, "#ffffff");
    px(g, cx + 4, ey + 3, 1, 1, "#ffffff");
  }
  // Marcos de LENTES (estilo elegante con reflejo)
  px(g, cx - 11, ey - 2, 11, 2, "#0f172a");
  px(g, cx + 1, ey - 2, 11, 2, "#0f172a");
  px(g, cx - 11, ey + 8, 11, 2, "#0f172a");
  px(g, cx + 1, ey + 8, 11, 2, "#0f172a");
  px(g, cx - 11, ey, 2, 8, "#0f172a");
  px(g, cx - 1, ey, 2, 8, "#0f172a");
  px(g, cx + 1, ey, 2, 8, "#0f172a");
  px(g, cx + 10, ey, 2, 8, "#0f172a");
  // Puente y patillas
  px(g, cx - 1, ey + 2, 3, 2, "#0f172a");
  px(g, cx - 14, ey + 1, 3, 2, "#0f172a");
  px(g, cx + 12, ey + 1, 3, 2, "#0f172a");
  // Brillo sutil en cristales
  px(g, cx - 8, ey + 1, 2, 1, "rgba(186,230,253,0.75)");
  px(g, cx + 4, ey + 1, 2, 1, "rgba(186,230,253,0.75)");

  // Nariz de botón
  px(g, cx - 2, ey + 8, 4, 4, outline);
  px(g, cx - 1, ey + 9, 2, 2, "#c89576");

  // Boca articulada hablando
  const my = hy0 + 25;
  if (talking) {
    px(g, cx - 7, my, 14, 6, outline);
    px(g, cx - 6, my + 1, 12, 4, "#4c1420");
    px(g, cx - 4, my + 3, 8, 2, "#e87990");
    px(g, cx - 5, my + 1, 10, 1, "#f8fafc");
  } else {
    px(g, cx - 6, my + 2, 12, 3, outline);
    px(g, cx - 5, my + 3, 10, 1, "#6b1f2c");
  }

  // CABELLO ESTILO "LIBRO ABIERTO" CON BUEN VOLUMEN (ondas altas partidas al medio!)
  // Contorno superior voluminoso partido en el centro
  px(g, cx - 16, hy0 - 5, 14, 6, outline);
  px(g, cx + 2, hy0 - 5, 14, 6, outline);
  px(g, cx - 19, hy0 - 1, 17, 11, outline);
  px(g, cx + 2, hy0 - 1, 17, 11, outline);
  px(g, cx - 20, hy0 + 5, 7, 11, outline);
  px(g, cx + 13, hy0 + 5, 7, 11, outline);

  // Masa de cabello izquierdo (onda hacia afuera)
  px(g, cx - 15, hy0 - 4, 12, 5, hairH);
  px(g, cx - 18, hy0, 16, 9, hairM);
  px(g, cx - 19, hy0 + 6, 6, 9, hairM);
  px(g, cx - 18, hy0 + 11, 5, 5, hairD);
  px(g, cx - 13, hy0 + 1, 8, 2, hairH);
  px(g, cx - 16, hy0 + 4, 5, 2, hairH);
  px(g, cx - 6, hy0 + 4, 4, 5, hairD);

  // Masa de cabello derecho (onda hacia afuera)
  px(g, cx + 3, hy0 - 4, 12, 5, hairH);
  px(g, cx + 2, hy0, 16, 9, hairM);
  px(g, cx + 13, hy0 + 6, 6, 9, hairM);
  px(g, cx + 13, hy0 + 11, 5, 5, hairD);
  px(g, cx + 5, hy0 + 1, 8, 2, hairH);
  px(g, cx + 11, hy0 + 4, 5, 2, hairH);
  px(g, cx + 2, hy0 + 4, 4, 5, hairD);

  // Raya / abertura central característica ("libro abierto")
  px(g, cx - 2, hy0 - 3, 4, 6, outline);
  px(g, cx - 1, hy0 + 3, 2, 7, skinHi);
}

let lastWelcomeDraw = 0;
function drawWelcomePuppets(nowMs) {
  if (!welcomeOpen || !ui.welcomeCanvas) {
    welcomeRafId = null;
    return;
  }
  welcomeRafId = requestAnimationFrame(drawWelcomePuppets);
  if (nowMs - lastWelcomeDraw < PREVIEW_MS) return;
  lastWelcomeDraw = nowMs;
  const g = ui.welcomeCanvas.getContext("2d");
  g.imageSmoothingEnabled = false;
  const w = ui.welcomeCanvas.width;
  const h = ui.welcomeCanvas.height;
  const t = nowMs * 0.001;

  // Fondo estudio de TV retro (estilo noticiero de muñecos)
  px(g, 0, 0, w, h, "#161229");
  // Franjas de cortina cálida a los costados
  for (let x = 0; x < 24; x += 6) {
    px(g, x, 0, 4, h, x % 12 === 0 ? "#2e162e" : "#3f1c37");
    px(g, w - x - 4, 0, 4, h, x % 12 === 0 ? "#2e162e" : "#3f1c37");
  }
  // Foco cálido central
  const glow = g.createRadialGradient(w / 2, 34, 8, w / 2, 42, 72);
  glow.addColorStop(0, "rgba(254, 240, 138, 0.28)");
  glow.addColorStop(0.55, "rgba(245, 158, 11, 0.08)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  // Destellos pixelados flotando
  welcomeSparkles.forEach((sp) => {
    const sy = sp.y + Math.sin(t * 2.2 + sp.ph) * 2;
    const on = Math.sin(t * 4.2 + sp.ph) > 0;
    px(g, sp.x, sy, 2, 2, on ? "#fef08a" : "#f59e0b");
    if (on) {
      px(g, sp.x - 1, sy, 1, 1, "#fffbeb");
      px(g, sp.x + 2, sy + 1, 1, 1, "#fffbeb");
    }
  });

  // Los dos creadores tipo muñecos 31 Minutos
  drawBowlCutPuppet(g, 50, 0, t);
  drawOpenBookPuppet(g, 110, 0, t);

  // Mesa / mostrador de madera al frente
  px(g, 0, 74, w, 3, "#f5c26b");
  px(g, 0, 77, w, 2, "#b45309");
  px(g, 0, 79, w, 9, "#4a2514");
  for (let x = 8; x < w; x += 24) {
    px(g, x, 81, 12, 2, "#6c361c");
  }
}

function openWelcomeModal() {
  if (!ui.welcomeModal || !playerName) return;
  if (ui.welcomePlayerName) ui.welcomePlayerName.textContent = playerName;
  ui.welcomeModal.classList.remove("hidden");
  welcomeOpen = true;
  if (!welcomeRafId) welcomeRafId = requestAnimationFrame(drawWelcomePuppets);
}

function closeWelcomeModal() {
  if (!ui.welcomeModal || !welcomeOpen) return;
  welcomeOpen = false;
  ui.welcomeModal.classList.add("hidden");
  if (welcomeRafId) {
    cancelAnimationFrame(welcomeRafId);
    welcomeRafId = null;
  }
}

if (ui.btnWelcomeEnter) ui.btnWelcomeEnter.addEventListener("click", () => { sfxUiClick(); closeWelcomeModal(); });
if (ui.welcomeModal) {
  ui.welcomeModal.addEventListener("click", (e) => {
    if (e.target === ui.welcomeModal) closeWelcomeModal();
  });
}

$("hub-launch-srp").addEventListener("click", () => {
  sfxUiClick();
  showToast("🛠️ Señor P está en mantenimiento · Próximamente");
});

if (ui.btnExitPortal) {
  ui.btnExitPortal.addEventListener("click", () => {
    clearTimeout(reflexTimer);
    sfxUiClick();
    showHubView("hub");
  });
}

if (ui.btnSettingsGear) {
  ui.btnSettingsGear.addEventListener("click", (e) => {
    e.stopPropagation();
    sfxUiClick();
    toggleSettings();
  });
}
if (ui.settingsDropdown) ui.settingsDropdown.addEventListener("click", (e) => e.stopPropagation());
document.addEventListener("click", (e) => {
  if (ui.settingsWrap && !ui.settingsWrap.contains(e.target)) toggleSettings(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ui.settingsDropdown && !ui.settingsDropdown.classList.contains("hidden")) {
    toggleSettings(false);
  }
  if (e.key === "Escape" && ui.azAuthModal && !ui.azAuthModal.classList.contains("hidden")) {
    closeAzAuthModal();
  }
  if (welcomeOpen && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    sfxUiClick();
    closeWelcomeModal();
  }
});

if (ui.soundToggle) {
  ui.soundToggle.addEventListener("click", () => {
    sfxOn = !sfxOn;
    setSoundEnabled(sfxOn);
    writeStore(STORAGE_SFX, sfxOn ? "1" : "0");
    syncSettingsUI();
  });
}
if (ui.btnMusic) {
  ui.btnMusic.addEventListener("click", (e) => {
    e.stopPropagation();
    musicOn = !musicOn;
    writeStore(STORAGE_MUSIC_ON, musicOn ? "1" : "0");
    setMusicEnabled(musicOn);
    if (musicOn) startPortalMusic();
    syncSettingsUI();
  });
}
if (ui.musicVolume) {
  ui.musicVolume.addEventListener("input", () => {
    const v = Math.max(0, Math.min(100, Number(ui.musicVolume.value)));
    musicVol = v / 100;
    if (v === 0 && musicOn) musicOn = false;
    else if (v > 0 && !musicOn) musicOn = true;
    writeStore(STORAGE_MUSIC_VOL, String(musicVol));
    writeStore(STORAGE_MUSIC_ON, musicOn ? "1" : "0");
    setMusicEnabled(musicOn);
    setPortalMusicVolume(musicVol);
    if (musicOn) startPortalMusic();
    syncSettingsUI();
  });
}
document.querySelectorAll("[data-gfx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfxUiClick();
    gfxQuality = btn.dataset.gfx;
    writeStore(STORAGE_GFX, gfxQuality);
    syncSettingsUI();
  });
});
if (ui.btnPortalFs) {
  ui.btnPortalFs.addEventListener("click", () => {
    sfxUiClick();
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    if (isFs) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) { try { Promise.resolve(exit.call(document)).catch(() => {}); } catch {} }
    } else {
      const root = document.documentElement;
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) { try { Promise.resolve(req.call(root)).catch(() => {}); } catch {} }
    }
  });
}
document.addEventListener("fullscreenchange", syncSettingsUI);
document.addEventListener("webkitfullscreenchange", syncSettingsUI);

const STORAGE_WELCOME_SHOWN = "ziwhats_welcome_shown";
function wasReturnedFromSubpage() {
  try {
    if (sessionStorage.getItem(STORAGE_WELCOME_SHOWN) === "1") return true;
  } catch {}
  const ref = (document.referrer || "").toLowerCase();
  return ref.includes("/palitoswar/") || ref.includes("/az/");
}
function markWelcomeShown() {
  try { sessionStorage.setItem(STORAGE_WELCOME_SHOWN, "1"); } catch {}
}

if (ui.nameForm) {
  ui.nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = (ui.nameInput.value || "").trim().replace(/\s+/g, " ").slice(0, 16);
    if (cleaned.length < 2) {
      if (ui.nameErr) ui.nameErr.textContent = "Escribe al menos 2 caracteres.";
      return;
    }
    const wasFirstTime = !playerName;
    playerName = cleaned;
    writeStore(STORAGE_NAME, playerName);
    if (wasFirstTime) markWelcomeShown();
    syncProfileUI();
    ui.nameModal.classList.add("hidden");
    sfxUiClick();
    resumePortalMusicIfNeeded();
  });
}
if (ui.headerPlayerBadge) ui.headerPlayerBadge.addEventListener("click", () => { sfxUiClick(); syncProfileUI(); openNameModal(true); });
if (ui.btnCloseProfile) ui.btnCloseProfile.addEventListener("click", () => { sfxUiClick(); ui.nameModal.classList.add("hidden"); });
if (ui.btnChangeName) ui.btnChangeName.addEventListener("click", () => { sfxUiClick(); toggleSettings(false); openNameModal(true); });

const unlockAudio = () => resumePortalMusicIfNeeded();
document.addEventListener("pointerdown", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio, { passive: true });

// ---- FRIENDS SYSTEM & DIRECT INVITES (SOLICITUDES POR NOMBRE EXACTO EN EL PORTAL) ----
const fui = {
  btnOpen: $("btn-friends"),
  badge: $("friends-badge"),
  modal: $("friends-modal"),
  btnClose: $("btn-friends-close"),
  myCode: $("friends-my-code"),
  btnCopy: $("btn-copy-friend-code"),
  form: $("friends-add-form"),
  inputCode: $("friends-add-code"),
  err: $("friends-add-err"),
  reqHead: $("friends-req-head"),
  reqCount: $("friends-req-count"),
  reqList: $("friends-req-list"),
  outHead: $("friends-out-head"),
  outCount: $("friends-out-count"),
  outList: $("friends-out-list"),
  listCount: $("friends-list-count"),
  list: $("friends-list"),
  netStatus: $("friends-net-status"),
  btnOnline: $("btn-friends-online"),
  reqToast: $("friend-req-toast"),
  reqToastMsg: $("friend-req-toast-msg"),
  btnReqAccept: $("btn-req-toast-accept"),
  btnReqReject: $("btn-req-toast-reject"),
  toast: $("invite-toast"),
  toastMsg: $("invite-toast-msg"),
  btnAccept: $("btn-invite-accept"),
  btnIgnore: $("btn-invite-ignore")
};

let pendingInvite = null;
let pendingFriendReq = null;
function showFriendReqToast(req) {
  if (!req || !fui.reqToast || !fui.reqToastMsg) return;
  pendingFriendReq = req;
  fui.reqToastMsg.innerHTML = `<strong>${escapeHtml(req.name)}</strong> quiere agregarte como amigo.`;
  fui.reqToast.classList.remove("hidden");
  sfxGuardUp();
}
function hideFriendReqToast() {
  pendingFriendReq = null;
  if (fui.reqToast) fui.reqToast.classList.add("hidden");
}
function showInviteToast(inv) {
  pendingInvite = inv;
  if (!fui.toast || !fui.toastMsg) return;
  const mapName = inv.mapId === "mall" ? "Centro comercial" : "La mansión";
  fui.toastMsg.innerHTML = `<strong>${escapeHtml(inv.fromName)}</strong> te invita a jugar <strong>A-Z</strong> · ${mapName}`;
  fui.toast.classList.remove("hidden");
  sfxGuardUp();
}
function hideInviteToast() {
  pendingInvite = null;
  if (fui.toast) fui.toast.classList.add("hidden");
}
function acceptInviteFromPortal(inv) {
  if (!inv) return;
  hideInviteToast();
  try {
    sessionStorage.setItem("ziwhats_az_auth", "1");
    sessionStorage.setItem("ziwhats_auto_join_room", inv.roomCode);
    sessionStorage.setItem("ziwhats_auto_join_map", inv.mapId === "mall" ? "mall" : "mansion");
    if (playerName) localStorage.setItem("ziwhats_az_survivor_v1", playerName);
  } catch {}
  navigateToAZ();
}

function renderFriendsUI(state) {
  if (fui.myCode) fui.myCode.textContent = playerName || state.myName || "Jugador";
  if (fui.badge) {
    fui.badge.textContent = String(state.pendingCount || 0);
    fui.badge.classList.toggle("hidden", !state.pendingCount);
  }
  if (fui.netStatus) {
    if (state.onlineReady) fui.netStatus.textContent = "🟢 Conectado online + local";
    else if (state.peerConnecting) fui.netStatus.textContent = "⏳ Conectando señalización...";
    else fui.netStatus.textContent = "🟡 Canal local activo (mismo navegador)";
  }
  if (fui.btnOnline) {
    fui.btnOnline.classList.toggle("hidden", !!state.onlineReady);
    fui.btnOnline.disabled = !!state.peerConnecting;
  }

  if (fui.reqHead && fui.reqList && fui.reqCount) {
    const hasReqs = state.requests.length > 0;
    fui.reqHead.classList.toggle("hidden", !hasReqs);
    fui.reqList.classList.toggle("hidden", !hasReqs);
    fui.reqCount.textContent = String(state.requests.length);
    fui.reqList.innerHTML = "";
    state.requests.forEach((r) => {
      const li = document.createElement("li");
      li.className = "friends-row";
      li.innerHTML = `
        <div class="friends-row-info">
          <span class="friends-dot online"></span>
          <div class="friends-row-txt">
            <strong>${escapeHtml(r.name)}</strong>
            <span>Solicitud de amistad</span>
          </div>
        </div>
        <div class="friends-row-actions">
          <button type="button" class="friends-mini-btn ok" data-req-accept="${escapeHtml(r.code)}">Aceptar</button>
          <button type="button" class="friends-mini-btn danger" data-req-reject="${escapeHtml(r.code)}">Rechazar</button>
        </div>`;
      fui.reqList.appendChild(li);
    });
  }

  if (fui.outHead && fui.outList && fui.outCount) {
    const outArr = state.outgoing || [];
    const hasOut = outArr.length > 0;
    fui.outHead.classList.toggle("hidden", !hasOut);
    fui.outList.classList.toggle("hidden", !hasOut);
    fui.outCount.textContent = String(outArr.length);
    fui.outList.innerHTML = "";
    outArr.forEach((o) => {
      const li = document.createElement("li");
      li.className = "friends-row";
      li.innerHTML = `
        <div class="friends-row-info">
          <span class="friends-dot offline"></span>
          <div class="friends-row-txt">
            <strong>${escapeHtml(o.name)}</strong>
            <span>Pendiente de aceptación</span>
          </div>
        </div>
        <div class="friends-row-actions">
          <button type="button" class="friends-mini-btn danger" data-out-cancel="${escapeHtml(o.name)}" title="Cancelar">✕</button>
        </div>`;
      fui.outList.appendChild(li);
    });
  }

  if (fui.list && fui.listCount) {
    fui.listCount.textContent = String(state.friends.length);
    fui.list.innerHTML = "";
    if (!state.friends.length) {
      fui.list.innerHTML = `<li class="friends-empty">Aún no tienes amigos. Busca arriba por <strong>nombre exacto</strong> para enviar una solicitud.</li>`;
      return;
    }
    state.friends.forEach((f) => {
      const li = document.createElement("li");
      li.className = "friends-row";
      const stLabel = f.status === "lobby"
        ? (f.roomCode ? "En sala A-Z" : "En lobby A-Z")
        : f.status === "playing"
          ? "Jugando A-Z"
          : f.status === "online"
            ? "En línea"
            : "Desconectado";
      const joinBtn = (f.roomCode && f.roomCode.length === 7)
        ? `<button type="button" class="friends-mini-btn ok" data-fr-join="${escapeHtml(f.roomCode)}" data-fr-map="${escapeHtml(f.mapId || "mansion")}">Unirse</button>`
        : "";
      li.innerHTML = `
        <div class="friends-row-info">
          <span class="friends-dot ${escapeHtml(f.status)}"></span>
          <div class="friends-row-txt">
            <strong>${escapeHtml(f.name)}</strong>
            <span>${stLabel}</span>
          </div>
        </div>
        <div class="friends-row-actions">
          ${joinBtn}
          <button type="button" class="friends-mini-btn danger" data-fr-remove="${escapeHtml(f.code)}" title="Eliminar amigo">✕</button>
        </div>`;
      fui.list.appendChild(li);
    });
  }
}

const friends = new FriendsService({
  name: playerName || "Jugador",
  status: "online",
  onChange: renderFriendsUI,
  onInvite: showInviteToast,
  onRequest: showFriendReqToast,
  onToast: (t) => showToast(t, 2800)
});

function openFriendsModal() {
  if (!fui.modal) return;
  if (fui.err) fui.err.textContent = "";
  renderFriendsUI(friends.getState());
  fui.modal.classList.remove("hidden");
  friends.connectOnline().catch(() => {});
}
function closeFriendsModal() {
  if (fui.modal) fui.modal.classList.add("hidden");
}

if (fui.btnOpen) fui.btnOpen.addEventListener("click", () => { sfxUiClick(); openFriendsModal(); });
if (fui.btnClose) fui.btnClose.addEventListener("click", () => { sfxUiClick(); closeFriendsModal(); });
if (fui.modal) fui.modal.addEventListener("click", (e) => { if (e.target === fui.modal) closeFriendsModal(); });
if (fui.btnCopy) {
  fui.btnCopy.addEventListener("click", () => {
    const val = playerName || friends.myName;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    fui.btnCopy.textContent = "¡Copiado!";
    showToast(`Nombre "${val}" copiado`);
    setTimeout(() => { if (fui.btnCopy) fui.btnCopy.textContent = "Copiar"; }, 1400);
  });
}
if (fui.btnOnline) fui.btnOnline.addEventListener("click", () => { sfxUiClick(); friends.connectOnline(); });
if (fui.form) {
  fui.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const res = friends.sendFriendRequestByName(fui.inputCode ? fui.inputCode.value : "");
    if (!res.ok) {
      if (fui.err) fui.err.textContent = res.error;
      sfxBlocked();
      return;
    }
    if (fui.err) fui.err.textContent = "";
    if (fui.inputCode) fui.inputCode.value = "";
    sfxUiClick();
  });
}
if (fui.reqList) {
  fui.reqList.addEventListener("click", (e) => {
    const acc = e.target.closest("[data-req-accept]");
    const rej = e.target.closest("[data-req-reject]");
    if (acc) {
      sfxUiClick();
      friends.acceptRequest(acc.dataset.reqAccept);
      if (pendingFriendReq && pendingFriendReq.code === acc.dataset.reqAccept) hideFriendReqToast();
    } else if (rej) {
      sfxUiClick();
      friends.rejectRequest(rej.dataset.reqReject);
      if (pendingFriendReq && pendingFriendReq.code === rej.dataset.reqReject) hideFriendReqToast();
    }
  });
}
if (fui.outList) {
  fui.outList.addEventListener("click", (e) => {
    const cBtn = e.target.closest("[data-out-cancel]");
    if (cBtn) { sfxUiClick(); friends.cancelOutgoingRequest(cBtn.dataset.outCancel); }
  });
}
if (fui.list) {
  fui.list.addEventListener("click", (e) => {
    const jBtn = e.target.closest("[data-fr-join]");
    const rBtn = e.target.closest("[data-fr-remove]");
    if (jBtn) {
      sfxUiClick();
      acceptInviteFromPortal({ roomCode: jBtn.dataset.frJoin, mapId: jBtn.dataset.frMap || "mansion" });
    } else if (rBtn) {
      sfxUiClick();
      friends.removeFriend(rBtn.dataset.frRemove);
    }
  });
}
if (fui.btnReqAccept) {
  fui.btnReqAccept.addEventListener("click", () => {
    if (!pendingFriendReq) return;
    sfxUiClick();
    friends.acceptRequest(pendingFriendReq.code);
    hideFriendReqToast();
  });
}
if (fui.btnReqReject) {
  fui.btnReqReject.addEventListener("click", () => {
    if (!pendingFriendReq) return;
    sfxUiClick();
    friends.rejectRequest(pendingFriendReq.code);
    hideFriendReqToast();
  });
}
if (fui.btnAccept) fui.btnAccept.addEventListener("click", () => { sfxUiClick(); acceptInviteFromPortal(pendingInvite); });
if (fui.btnIgnore) fui.btnIgnore.addEventListener("click", () => { sfxUiClick(); hideInviteToast(); });

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && fui.modal && !fui.modal.classList.contains("hidden")) closeFriendsModal();
});
if (ui.nameForm) {
  ui.nameForm.addEventListener("submit", () => {
    setTimeout(() => { if (playerName) friends.setName(playerName); }, 0);
  });
}

// ---- BOOT ----
syncProfileUI();
syncSettingsUI();
showHubView("hub");
friends.start(playerName || "Jugador");
if (musicOn) startPortalMusic();
const returnedFromGame = handleIncomingCrtReturn();
const skipWelcome = returnedFromGame || wasReturnedFromSubpage();
if (!playerName) {
  openNameModal(false);
} else if (!skipWelcome) {
  markWelcomeShown();
  openWelcomeModal();
}
window.__PORTAL_BOOTED__ = true;
requestAnimationFrame(drawHubPreview);
