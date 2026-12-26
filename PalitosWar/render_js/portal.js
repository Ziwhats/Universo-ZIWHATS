import {
  setSoundEnabled, setMusicEnabled, setPortalMusicVolume,
  startPortalMusic, stopPortalMusic, resumePortalMusicIfNeeded,
  sfxUiClick, sfxJab, sfxBlocked, sfxGuardUp, sfxVictory,
  sfxCrtOff, sfxCrtOn
} from "./audio.js";

const STORAGE_NAME = "ziwhats_player_name_v1";
const STORAGE_FORGE = "palitos_war_forge_best_v1";
const STORAGE_SFX = "ziwhats_sfx_on_v1";
const STORAGE_MUSIC_ON = "ziwhats_music_on_v1";
const STORAGE_MUSIC_VOL = "ziwhats_music_vol_v1";
const STORAGE_GFX = "ziwhats_gfx_v1";
const STORAGE_DIFF = "ziwhats_diff_v1";
const STORAGE_COINS = "ziwhats_coins_v1";
const STORAGE_EXP = "ziwhats_exp_v1";
const STORAGE_AZ_SUB = "ziwhats_az_subscribed_v1";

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
let difficulty = readStore(STORAGE_DIFF, "normal");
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
  diffSelect: $("difficulty-select"),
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
  azNotifyModal: $("az-notify-modal"),
  btnAzClose: $("btn-az-close"),
  btnAzCancel: $("btn-az-cancel"),
  btnAzConfirm: $("btn-az-confirm"),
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
  if (ui.diffSelect) ui.diffSelect.value = difficulty;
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
let hubTick = 0;
function drawHubPreview() {
  if (!ui.hubCanvas || ui.hubScreen.classList.contains("hidden")) {
    requestAnimationFrame(drawHubPreview);
    return;
  }
  hubTick++;
  const c = ui.hubCanvas.getContext("2d");
  const w = ui.hubCanvas.width, h = ui.hubCanvas.height;
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#031410");
  sky.addColorStop(0.65, "#0b3328");
  sky.addColorStop(1, "#1e4b34");
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);

  // Soft moon & sunbeams
  const mg = c.createRadialGradient(w * 0.56, 56, 8, w * 0.56, 56, 130);
  mg.addColorStop(0, "rgba(254,249,195,0.62)");
  mg.addColorStop(0.4, "rgba(163,230,53,0.18)");
  mg.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = mg;
  c.beginPath(); c.arc(w * 0.56, 56, 130, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fef9c3";
  c.beginPath(); c.arc(w * 0.56, 56, 18, 0, Math.PI * 2); c.fill();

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
  requestAnimationFrame(drawHubPreview);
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
      window.location.href = "az/az.html";
    }, 760);
  } else {
    window.location.href = "az/az.html";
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
  }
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
const closeAzModal = () => {
  if (ui.azNotifyModal) ui.azNotifyModal.classList.add("hidden");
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
if (ui.btnAzConfirm) {
  ui.btnAzConfirm.addEventListener("click", () => {
    sfxUiClick();
    writeStore(STORAGE_AZ_SUB, "1");
    closeAzModal();
    showToast("Te avisaremos cuando A-Z esté disponible");
  });
}
if (ui.btnAzClose) ui.btnAzClose.addEventListener("click", () => { sfxUiClick(); closeAzModal(); });
if (ui.btnAzCancel) ui.btnAzCancel.addEventListener("click", () => { sfxUiClick(); closeAzModal(); });
if (ui.azNotifyModal) {
  ui.azNotifyModal.addEventListener("click", (e) => {
    if (e.target === ui.azNotifyModal) closeAzModal();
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
  if (e.key === "Escape" && ui.azNotifyModal && !ui.azNotifyModal.classList.contains("hidden")) {
    closeAzModal();
  }
  if (e.key === "Escape" && ui.azAuthModal && !ui.azAuthModal.classList.contains("hidden")) {
    closeAzAuthModal();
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
if (ui.diffSelect) {
  ui.diffSelect.addEventListener("change", (e) => {
    difficulty = e.target.value;
    writeStore(STORAGE_DIFF, difficulty);
  });
}

if (ui.nameForm) {
  ui.nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = (ui.nameInput.value || "").trim().replace(/\s+/g, " ").slice(0, 16);
    if (cleaned.length < 2) {
      if (ui.nameErr) ui.nameErr.textContent = "Escribe al menos 2 caracteres.";
      return;
    }
    playerName = cleaned;
    writeStore(STORAGE_NAME, playerName);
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

// ---- BOOT ----
syncProfileUI();
syncSettingsUI();
showHubView("hub");
if (musicOn) startPortalMusic();
handleIncomingCrtReturn();
if (!playerName) openNameModal(false);
requestAnimationFrame(drawHubPreview);
