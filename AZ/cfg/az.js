// A-Z · Universo Ziwhats (Miraflores, Lima)
// Multijugador REAL sin bots (BroadcastChannel por código de sala + WebRTC P2P directo opcional).
// Piel trigueña cálida en humanos, zombies más humanos/terroríficos con animación de carrera (R5+ todos corren),
// Patio Soleado entre Laboratorio y Cocina, hologramas de armas, animación de recarga,
// campana+zumbido + número romano en fuego que viaja a la esquina inferior izquierda,
// sin botiquín en multijugador (reanimación por compañero sin que ninguno dispare) y marcador final "Aceptar el fin".

import { buildAllSprites, CHARACTER_PAL, DIRS_8, PAL } from "./az_sprites.js?v=20270102a";
import {
  createMirafloresBuildings, createPoliceBodies, createWorldWeapons, createWorldItems, MirafloresChunkRenderer,
  drawInHouse, drawBuildingRoof, drawBuildingSouthFacade, drawBesoFrancesKiosk
} from "./az_map.js?v=20270102a";
import {
  WORLD_W, WORLD_H, PX_PER_M, PARQUE_KENNEDY, MALECON_SPAWN, BESO_FRANCES, LAMP_POSTS, PARK_TREES, STATIONS,
  collectSolidOccluders, freeSpotNear, houseIndexesAt, houseIndexesIn, inKennedy, parkAt, rectCenter, solidAt, toLocal, toWorld, worldToLonLat, zoneNameAt
} from "./az_geo.js?v=20270102a";
import {
  ROUNDS_W, ROUNDS_H, PATIO_RECT, WEAPON_CATALOG,
  createRoundsHouse, buildRoundsHouseCanvas, createMallMap, buildMallFloorCanvas,
  drawHologramWeapon, drawAmmoCrate, drawRoundsFurnitureItem, drawRubblePile
} from "./az_rounds.js?v=20270102a";
import { GreenLabLobby, DIFFICULTIES, DIFFICULTY_IDS } from "./az_lobby.js?v=20270102a";
import { LabScene, faceStyle } from "./az_lab.js?v=20270102a";
import { FriendsService, escapeHtml } from "./az_friends.js?v=20270102a";
import {
  buildCulledOccluders, computeVisibilityPolygon, hasLightLineOfSight, LIGHT_SCALE, renderDarkwoodLighting
} from "./az_lighting.js?v=20270102a";
import { AzAudioEngine } from "./az_audio.js?v=20270102a";
import { StorySetup, CHARACTER_IDS, charName, getCharacterStats, getProfileLevel, getSavedCharacter } from "./az_story.js?v=20270102a";
import { COP_TALK, LESSON, MISSIONS, missionIndex, RECIPES, WAKE_TALKS } from "./az_campaign.js?v=20270102a";
import { Minimap } from "./az_minimap.js?v=20270102a";
import "./az_tv.js?v=20270102a"; // Estática del menú de inicio y la pantalla de carga

const VIEW_W = 1280;
const VIEW_H = 720;
const PLAYER_R = 12;
const DRAW_PLAYER = 92;
const DRAW_ZOMBIE = 92;
const DRAW_SPECIAL = 112;

const AZ_ACCESS_KEY = "AZ LIMA";
const STORAGE_CTRL = "ziwhats_az_ctrl_v1";
const STORAGE_SURV = "ziwhats_az_survivor_v1";
const STORAGE_JOY_CFG = "ziwhats_az_joy_cfg_v1";
const STORAGE_KEYBINDS = "ziwhats_az_keybinds_v1";
const STORAGE_LOBBY_MUSIC = "ziwhats_az_lobby_music_v1";
const DOOR_PRICE_STEPS = [75, 110, 145, 180, 215, 250, 285, 320, 350];
const MAX_SOLO_AMMO = 8;
const SOLO_START_LOADED = 4;   // Menos balas al iniciar!
const SOLO_START_RESERVE = 4;  // Reserva finita (busca policías o comisarías)
const MELEE_RANGE = 58;        // Alcance corto del cuchillo táctico
const BASE_RELOAD_TIME = 1.05;
const FIRE_COOLDOWN = 0.19;
const MAX_CORPSES = 28;
const CORPSE_LIFE = 3.0;
const REVIVE_SOLO_DURATION = 2.6;
const REVIVE_MP_DURATION = 3.0;
const BLEED_OUT_DURATION = 12.0; // 12s invisibles (solo pantalla progresivamente más roja)
const HEAL_PEER_DURATION = 2.0;    // Ayudar a compañero herido: 2s sin moverse ni atacar
const RUBBLE_DIG_DURATION = 5.0;   // Excavar escombros: 5s solo · 2.5s en equipo

const BASE_CONE_RANGE = 370;
const CONE_HALF_ANGLE = 0.42;
const ADS_CONE_HALF_ANGLE = 0.105; // Cono mucho más estrecho (~12° total)
const ADS_WINDUP_SEC = 0.50;       // Tiempo de mira reducido -0.2s (0.50s; +0.30s con brazo fracturado)
const GRENADE_FUSE_SEC = 1.45;     // GRANADE.mp3 (4s) arranca 1.0s antes de detonar
const GRENADE_BLAST_R = 148;
const MAX_CRATERS = 24;
const AUTO_SHOVE_CD = 3.0;         // Cooldown de 3s para empuje cuerpo a cuerpo antes de disparar
const AUTO_SHOVE_RANGE = 58;
const AUTO_SHOVE_HALF_ANG = 1.05;
const FEET_LIGHT_R = 58;
const AMMO_DROP_CHANCE = 0.24; // Algunos zombies sueltan +5 balas o +1 cartucho
const AMMO_DROP_LIFE = 20.0;
const AMMO_DROP_DEFS = {
  bullets5: { id: "bullets5", label: "+5 balas",    short: "+5",  color: "#facc15", weight: 0.65 },
  mag1:     { id: "mag1",     label: "+1 cartucho", short: "MAG", color: "#38bdf8", weight: 0.35 }
};
const DAY_CYCLE_DURATION = 720; // 12 minutos por ciclo completo: cruzar la ciudad real toma tiempo
const DAY_START_OFFSET = 84;    // Inicia en mañana (~08:48, pleno DÍA)
const SHELF_SEARCH_DURATION = 3.0; // Segundos que tarda revisar un estante
const CRATE_SEARCH_DURATION = 2.2; // Segundos que tarda rebuscar munición en MP

const SOLO_WEAPONS = {
  pistol:   { id: "pistol",   name: "Pistola 9mm",         icon: "🔫", melee: false, magSize: 8,  fireCd: 0.19,  reloadTime: 1.05, dmg: 1.0,  headMult: 2.2, pellets: 1, spread: 0.068, adsSpread: 0.004, kb: 9,  pierce: 1, noise: 380, bonusAmmo: 6,  color: "#67e8f9" },
  knife:    { id: "knife",    name: "Cuchillo táctico",    icon: "🔪", melee: true,  range: 58,   fireCd: 0.34,  dmg: 1.5, kb: 24, pierce: 1, noise: 44,  color: "#e2e8f0" },
  bat:      { id: "bat",      name: "Bate de béisbol",     icon: "🏏", melee: true,  heavy: true, range: 74,   fireCd: 0.52,  dmg: 2.6, kb: 58, pierce: 1, noise: 68,  color: "#d97706" },
  fists:    { id: "fists",    name: "Puños",               icon: "✊", melee: true,  range: 50,   fireCd: 0.42,  dmg: 0.8, kb: 26, pierce: 1, noise: 30,  color: "#e2e8f0" },
  baton:    { id: "baton",    name: "Vara policial",       icon: "🏑", melee: true,  heavy: true, range: 70, fireCd: 0.44, dmg: 2.1, kb: 46, pierce: 1, noise: 52, color: "#94a3b8" },
  // Improvisadas: se fabrican en la mochila y se rompen tras `durability` golpes acertados
  club:     { id: "club",     name: "Garrote",             icon: "🏏", melee: true,  heavy: true, range: 70, fireCd: 0.54, dmg: 1.8, kb: 48, pierce: 1, noise: 56, durability: 26, color: "#b98a58" },
  spiked:   { id: "spiked",   name: "Garrote con fierros", icon: "🏏", melee: true,  heavy: true, range: 72, fireCd: 0.56, dmg: 3.0, kb: 52, pierce: 1, noise: 60, durability: 32, color: "#cbd5e1" },
  spear:    { id: "spear",    name: "Lanza improvisada",   icon: "🔱", melee: true,  range: 98,   fireCd: 0.60,  dmg: 2.2, kb: 34, pierce: 1, noise: 44,  durability: 22, color: "#a3b18a" },
  smg:      { id: "smg",      name: "Subfusil MP",         icon: "🔫", melee: false, magSize: 20, fireCd: 0.095, reloadTime: 1.25, dmg: 0.95, headMult: 2.0, pellets: 1, spread: 0.10,  adsSpread: 0.025, kb: 7,  pierce: 1, noise: 400, bonusAmmo: 14, color: "#5eead4" },
  shotgun:  { id: "shotgun",  name: "Escopeta Táctica",    icon: "💥", melee: false, magSize: 5,  fireCd: 0.62,  reloadTime: 1.45, dmg: 1.35, headMult: 2.0, pellets: 6, spread: 0.24,  adsSpread: 0.11,  kb: 48, pierce: 2, noise: 520, bonusAmmo: 6,  color: "#fbbf24" },
  burst:    { id: "burst",    name: "Carabina M16",        icon: "⚡", melee: false, magSize: 21, fireCd: 0.11,  reloadTime: 1.4,  dmg: 1.55, headMult: 2.4, pellets: 1, spread: 0.032, adsSpread: 0.004, kb: 20, pierce: 2, noise: 430, bonusAmmo: 12, color: "#38bdf8" },
  revolver: { id: "revolver", name: "Revólver .357",       icon: "🔥", melee: false, magSize: 6,  fireCd: 0.42,  reloadTime: 1.35, dmg: 3.1,  headMult: 2.8, pellets: 1, spread: 0.04,  adsSpread: 0.002, kb: 36, pierce: 2, noise: 460, bonusAmmo: 6,  color: "#fda4af" },
  autoshot: { id: "autoshot", name: "Escopeta Doble",      icon: "💣", melee: false, magSize: 2,  fireCd: 0.28,  reloadTime: 1.25, dmg: 1.7,  headMult: 2.2, pellets: 8, spread: 0.28,  adsSpread: 0.14,  kb: 62, pierce: 3, noise: 560, bonusAmmo: 6,  color: "#fb923c" },
  rifle:    { id: "rifle",    name: "Rifle Táctico",       icon: "🎯", melee: false, magSize: 16, fireCd: 0.14,  reloadTime: 1.5,  dmg: 2.2,  headMult: 2.4, pellets: 1, spread: 0.045, adsSpread: 0.003, kb: 26, pierce: 2, noise: 480, bonusAmmo: 10, color: "#a5b4fc" },
  sniper:   { id: "sniper",   name: "Francotirador .50",   icon: "🔭", melee: false, magSize: 5,  fireCd: 0.72,  reloadTime: 1.65, dmg: 4.8,  headMult: 3.4, pellets: 1, spread: 0.008, adsSpread: 0.001, kb: 56, pierce: 5, noise: 620, bonusAmmo: 5,  color: "#f472b6" },
  lmg:      { id: "lmg",      name: "Ametralladora Pesada",icon: "🟡", melee: false, magSize: 36, fireCd: 0.085, reloadTime: 2.0,  dmg: 1.35, headMult: 2.0, pellets: 1, spread: 0.08,  adsSpread: 0.025, kb: 18, pierce: 3, noise: 540, bonusAmmo: 20, color: "#fde047" }
};
const SOLO_WEAPON_ORDER = ["pistol", "fists", "knife", "baton", "bat", "club", "spiked", "spear", "smg", "shotgun", "burst", "revolver", "autoshot", "rifle", "sniper", "lmg"];
// Armas que trae el jugador en Supervivencia; los puños solo cuentan si no hay otra cosa para golpear
function soloOwnedList() {
  const owned = SOLO_WEAPON_ORDER.filter((id) => id in player.soloOwned);
  return owned.some((id) => id !== "fists" && SOLO_WEAPONS[id].melee) ? owned.filter((id) => id !== "fists") : owned;
}
const hasGun = () => Object.keys(player.soloOwned).some((id) => !SOLO_WEAPONS[id].melee);
const MP_WEAPON_ORDER = ["pistol", "knife", "smg", "shotgun", "burst", "revolver", "autoshot", "rifle", "sniper", "lmg"];

const ZOMBIE_TYPES = {
  normal:  { name: "Caminante",         hp: 2,  speed: [44, 58], mpWalk: 50, mpRun: 112, dmg: 12, radius: 13, drawSize: DRAW_ZOMBIE,  footOff: 84, headOffY: 58, headR: 16, bounty: 8,  isSpecial: false },
  crawler: { name: "Acechador Carmesí", hp: 6,  speed: [84, 98], mpWalk: 74, mpRun: 122, dmg: 16, radius: 13, drawSize: DRAW_ZOMBIE,  footOff: 78, headOffY: 44, headR: 16, bounty: 10, isSpecial: true  },
  horned:  { name: "Infectado Astado",  hp: 8,  speed: [54, 66], mpWalk: 52, mpRun: 102, dmg: 20, radius: 15, drawSize: DRAW_SPECIAL, footOff: 100, headOffY: 66, headR: 18, bounty: 10, isSpecial: true  },
  flayed:  { name: "Coloso Desollado",  hp: 14, speed: [42, 50], mpWalk: 42, mpRun: 88,  dmg: 24, radius: 18, drawSize: DRAW_SPECIAL, footOff: 102, headOffY: 68, headR: 20, bounty: 10, isSpecial: true  },
  hulk:    { name: "Bruto Musgoso",     hp: 20, speed: [34, 42], mpWalk: 36, mpRun: 68,  dmg: 28, radius: 22, drawSize: 122,          footOff: 112, headOffY: 78, headR: 24, bounty: 32, isSpecial: true  },
  demon:   { name: "Demonio Errático",  hp: 1,  speed: [96, 114], mpWalk: 224, mpRun: 224, dmg: 14, radius: 10, drawSize: 56,         footOff: 48,  headOffY: 27, headR: 10, bounty: 12, isSpecial: true  },
  boss:    { name: "Coloso Mutado",     hp: 58, speed: [40, 48],  mpWalk: 42,  mpRun: 82,  dmg: 38, radius: 26, drawSize: 156,        footOff: 140, headOffY: 100, headR: 28, bounty: 120, isSpecial: true, isBoss: true }
};

const ITEM_DEFS = {
  bandage: { name: "Venda",        icon: "🩹", desc: "+28 HP · Cura 1 lesión" },
  medkit:  { name: "Botiquín",     icon: "🧰", desc: "+65 HP · Reanimación (solo)" },
  energy:  { name: "Energizante",  icon: "⚡", desc: "100% Estamina · Quita fatiga" },
  ammo:    { name: "Munición 9mm", icon: "📦", desc: "Balas para tu pistola" },
  grenade: { name: "Granada",      icon: "💣", desc: "Haz espacio antes de lanzarla" },
  // Materiales (mat): sirven para fabricar en la mochila
  wood:    { name: "Rama",   mat: true, desc: "Para garrotes y lanzas", icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20 20 4M9 14l-1-6M14 9l6 1" stroke="#a98254" stroke-width="3.4" stroke-linecap="round" fill="none"/></svg>` },
  tape:    { name: "Cuerda", mat: true, desc: "Para amarrar", icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="11" cy="11" rx="7.500" ry="6" fill="none" stroke="#cdb483" stroke-width="3.400"/><path d="m15 16 6 4" stroke="#cdb483" stroke-width="3" stroke-linecap="round"/></svg>` },
  metal:   { name: "Fierro", mat: true, desc: "Refuerza o da filo", icon: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15 19 5l2 3L5 18zM9 6l7 12" fill="#566270" stroke="#a7b3c0" stroke-width="2"/></svg>` }
};
const INJURY_META = {
  head:  { label: "Cabeza",    name: "Conmoción",         effect: "Puntería imprecisa" },
  torso: { label: "Torso",     name: "Costilla rota",     effect: "Pierdes sangre" },
  armL:  { label: "Brazo Izq", name: "Fractura izq.",     effect: "Mira/recarga lenta" },
  armR:  { label: "Brazo Der", name: "Fractura der.",     effect: "Mira/recarga lenta" },
  legL:  { label: "Pierna Izq",name: "Pierna izq. rota",  effect: "Cojera (-24% vel.)" },
  legR:  { label: "Pierna Der",name: "Pierna der. rota",  effect: "Cojera (-24% vel.)" }
};
function emptyInjuries() { return { head: false, torso: false, armL: false, armR: false, legL: false, legR: false }; }
function emptyHurtFlash() { return { head: 0, torso: 0, armL: 0, armR: 0, legL: 0, legR: 0 }; }
function getFracturedArmCount() { return (player.injuries.armL ? 1 : 0) + (player.injuries.armR ? 1 : 0); }
function getFracturedLegCount() { return (player.injuries.legL ? 1 : 0) + (player.injuries.legR ? 1 : 0); }
function getInjuryCount() { return Object.values(player.injuries).filter(Boolean).length; }
function getEffectiveAdsWindup() { return ADS_WINDUP_SEC + (getFracturedArmCount() >= 1 ? 0.30 : 0); }
function triggerHoloZoom(zone) {
  holoZoomZone = zone || null;
  holoZoomTimer = zone ? 2.8 : 0;
  if (zone && typeof azAudio !== "undefined" && azAudio) azAudio.playAviso();
}
const BADGE_COLORS = ["#38bdf8", "#f472b6", "#fbbf24", "#4ade80"];

// Números romanos para las rondas
function toRoman(num) {
  const table = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]
  ];
  let n = Math.max(1, Math.floor(num)), out = "";
  for (const [val, sym] of table) {
    while (n >= val) { out += sym; n -= val; }
  }
  return out;
}

// ---- DOM ----
const canvas = document.getElementById("az-canvas");
const ctx = canvas.getContext("2d", { alpha: false });
ctx.imageSmoothingEnabled = false;

const elHoloPanel = document.getElementById("az-holo-panel");
const elHoloBodyWrap = document.getElementById("az-holo-body-wrap");
const elHoloZones = {
  head: document.getElementById("holo-head"),
  torso: document.getElementById("holo-torso"),
  armL: document.getElementById("holo-arm-l"),
  armR: document.getElementById("holo-arm-r"),
  legL: document.getElementById("holo-leg-l"),
  legR: document.getElementById("holo-leg-r")
};
const elHoloXrays = {
  head: document.getElementById("holo-xray-head"),
  torso: document.getElementById("holo-xray-torso"),
  armL: document.getElementById("holo-xray-arm-l"),
  armR: document.getElementById("holo-xray-arm-r"),
  legL: document.getElementById("holo-xray-leg-l"),
  legR: document.getElementById("holo-xray-leg-r")
};
const elHpVal = document.getElementById("az-hp-val");
const elHpFill = document.getElementById("az-hp-fill");
const elHoloStatus = document.getElementById("az-holo-status");
const elInjList = document.getElementById("az-injuries-list");
const elFallsRow = document.getElementById("az-falls-row");
const elFallDots = [
  document.getElementById("fall-dot-1"),
  document.getElementById("fall-dot-2"),
  document.getElementById("fall-dot-3")
];

const elTopRight = document.getElementById("az-topright");
const elPointsPill = document.getElementById("az-points-pill");
const elFloorPill = document.getElementById("az-floor-pill");
const elTimePill = document.getElementById("az-time-pill");
const elZonePill = document.getElementById("az-zone-pill");
const elLevelPill = document.getElementById("az-level-pill"); // Solo en Supervivencia
const elKills = document.getElementById("az-kills");
const elCtrlQuick = document.getElementById("az-ctrl-quick");
const elMissionBtn = document.getElementById("az-mission-btn");
const elMissionDot = document.getElementById("az-mission-dot");
const elMissionModal = document.getElementById("az-mission-modal");
const elMissionList = document.getElementById("az-mission-list");
const elMissionClose = document.getElementById("az-mission-close");
const elMissionResume = document.getElementById("az-mission-resume");
const elBagBtn = document.getElementById("az-bag-btn");
const elBagCount = document.getElementById("az-bag-count");
const elFsBtn = document.getElementById("az-fs-btn");
const elStartFsBtn = document.getElementById("az-start-fs-btn");
const elPauseFsBtn = document.getElementById("az-pause-fs-btn");
const elPauseBtn = document.getElementById("az-pause-btn");
const elSpecialAlert = document.getElementById("az-special-alert");
const elStoryBanner = document.getElementById("az-story-banner");

const elRoundBanner = document.getElementById("az-round-banner");
const elRoundBannerTxt = document.getElementById("az-round-banner-txt");
const elRoundCorner = document.getElementById("az-round-corner");
const elRoundCornerNum = document.getElementById("az-round-corner-num");

const elAmmo = document.getElementById("az-ammo");
const elWeaponPill = document.getElementById("az-weapon-pill");
const elShells = document.getElementById("az-shells");
const elAmmoCount = document.getElementById("az-ammo-count");
const elMagsCount = document.getElementById("az-mags-count");
const elGrenadeBadge = document.getElementById("az-grenade-badge");
const elGrenadeCount = document.getElementById("az-grenade-count");
const elReloadTag = document.getElementById("az-reload-tag");
const elStamLbl = document.getElementById("az-stam-lbl");
const elStamFill = document.getElementById("az-stam-fill");
const elHint = document.getElementById("az-hud-hint");

const elTouchLayer = document.getElementById("az-touch-layer");
const elMoveJoy = document.getElementById("touch-move-joy");
const elMoveKnob = document.getElementById("touch-move-knob");
const elAimJoy = document.getElementById("touch-aim-joy");
const elAimKnob = document.getElementById("touch-aim-knob");
const elTbtnRun = document.getElementById("tbtn-run");
const elTbtnDoor = document.getElementById("tbtn-door");
const elTbtnGrenade = document.getElementById("tbtn-grenade");
const elTbtnReload = document.getElementById("tbtn-reload");
const elTbtnSwap = document.getElementById("tbtn-swap");
const elTbtnAds = document.getElementById("tbtn-ads");

const elBleedVignette = document.getElementById("az-bleed-vignette");
const elLobbyMusic = document.getElementById("az-lobby-music");
const elRoundsMusic = document.getElementById("az-rounds-music");
const elLabMusicBtns = [...document.querySelectorAll("[data-lab-music]")];
const elJoySliders = document.getElementById("az-joy-sliders");
const elKeybindsPanel = document.getElementById("az-keybinds-panel");
const elKeybindNote = document.getElementById("az-keybind-note");

const elDownedOverlay = document.getElementById("az-downed-overlay");
const elDownedTitle = document.getElementById("az-downed-title");
const elReviveFill = document.getElementById("az-revive-fill");
const elDownedSub = document.getElementById("az-downed-sub");

const elFadeBlack = document.getElementById("az-fade-black");
const elBlinkOverlay = document.getElementById("az-blink-overlay");

const elStartScreen = document.getElementById("az-start-screen");
const elInjuryTutOverlay = document.getElementById("az-injury-tut-overlay");
const elTutCallout = document.getElementById("az-injury-tut-callout");
const elTutHand = document.getElementById("az-injury-tut-hand");
const elTutTitle = document.getElementById("az-injury-tut-title");
const elTutTxt = document.getElementById("az-injury-tut-txt");
const elTutHint = document.getElementById("az-injury-tut-hint");
const elBtnStartSolo = document.getElementById("btn-start-solo");
const elBtnStartMp = document.getElementById("btn-start-mp");
const elBtnStartCtrl = document.getElementById("btn-start-ctrl");
const elBtnStartJoyCfg = document.getElementById("btn-start-joy-cfg");
const elStartCtrlVal = document.getElementById("start-ctrl-val");

const elLobbyScreen = document.getElementById("az-lobby-screen");
const elStorySetup = document.getElementById("az-story-setup");
const elMissionKicker = document.getElementById("az-mission-kicker");
const elLobbyMapLbl = document.getElementById("az-lobby-map-lbl");
const elLobbyRoomLbl = document.getElementById("az-lobby-room-lbl");
const elLobbyDiff = document.getElementById("az-lobby-diff");
const elLobbyMods = document.getElementById("az-lobby-mods");
const elLobbyCount = document.getElementById("az-lobby-count");
const elLobbyStateTxt = document.getElementById("az-lobby-state-txt");
const elLobbyPlayers = document.getElementById("az-lobby-players");
const elLobbyChat = document.getElementById("az-lobby-chat");
const elLobbyChatForm = document.getElementById("az-lobby-chat-form");
const elLobbyChatInput = document.getElementById("az-lobby-chat-input");
const elBtnLobbyCreate = document.getElementById("btn-lobby-create");
const elRoomCodeBox = document.getElementById("az-room-code-box");
const elRoomCodeVal = document.getElementById("az-room-code-val");
const elBtnCopyCode = document.getElementById("btn-copy-code");
const elRoomSwitchForm = document.getElementById("az-room-switch-form");
const elRoomSwitchInput = document.getElementById("az-room-switch-input");
const elBtnLobbyReady = document.getElementById("btn-lobby-ready");
const elBtnLobbyLeave = document.getElementById("btn-lobby-leave");
const elBtnLobbyStart = document.getElementById("btn-lobby-start");
const elLobbyNameInput = document.getElementById("az-lobby-name-input");

const elLoadingScreen = document.getElementById("az-loading-screen");
const elLoadTipText = document.getElementById("az-load-tip-text");
const elLoadStatus = document.getElementById("az-load-status");
const elLoadPct = document.getElementById("az-load-pct");
const elLoadFill = document.getElementById("az-load-fill");
const elLoadContinue = document.getElementById("az-load-continue");
function isTouchUI() {
  return controlMode === "joystick" || !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
}
function tutorialContinueHint() {
  return isTouchUI() ? "Toca la pantalla para continuar" : "Pulsa [Enter] para continuar";
}
const LOADING_TIPS = [
  "si matas a un zombie no eres malo, solo un sobreviviente...",
  "Apuntar a la cabeza siempre será la mejor decisión",
  "Nunca vayas solo...",
  "Cuidado con hacer ruido, podrías atraer una oleada",
  "Los compañeros se cuidan"
];
let currentTipIdx = 0;

const elCraft = document.getElementById("az-craft");
const elCraftList = document.getElementById("az-craft-list");
const elMinimap = document.getElementById("az-minimap");
const elMinimapDist = document.getElementById("az-minimap-dist");
const elMapModal = document.getElementById("az-map-modal");
const elMissionToast = document.getElementById("az-mission-toast");
const elTalk = document.getElementById("az-talk");
const elTalkName = document.getElementById("az-talk-name");
const elTalkLine = document.getElementById("az-talk-line");
const elTalkOptions = document.getElementById("az-talk-options");
const elTalkHint = document.getElementById("az-talk-hint");

const elBagModal = document.getElementById("az-bag-modal");
const elBagGrid = document.getElementById("az-bag-grid");
const elBagWeapons = document.getElementById("az-bag-weapons");
const elBagWepName = document.getElementById("az-bag-wep-name");
const elBagWepDesc = document.getElementById("az-bag-wep-desc");
const elBagAmmo = document.getElementById("az-bag-ammo");
const elBagClose = document.getElementById("az-bag-close");
const elBagResume = document.getElementById("az-bag-resume");

const elShelfModal = document.getElementById("az-shelf-modal");
const elShelfKicker = document.getElementById("az-shelf-kicker");
const elShelfTitle = document.getElementById("az-shelf-title");
const elShelfList = document.getElementById("az-shelf-list");
const elShelfEmpty = document.getElementById("az-shelf-empty");
const elShelfTakeAll = document.getElementById("az-shelf-take-all");
const elShelfClose = document.getElementById("az-shelf-close");
const elShelfCloseBtn = document.getElementById("az-shelf-close-btn");

const elPauseModal = document.getElementById("az-pause-modal");
const elPauseKicker = document.getElementById("az-pause-kicker");
const elPauseStats = document.getElementById("az-pause-stats");
const elResumeBtn = document.getElementById("az-resume-btn");
const elPauseJoyBtn = document.getElementById("az-pause-joy-btn");
const elPauseRestartBtn = document.getElementById("az-pause-restart-btn");
const elPauseMenuBtn = document.getElementById("az-pause-menu-btn");

const elJoyModal = document.getElementById("az-joy-modal");
const elJoySizeRange = document.getElementById("joy-size-range");
const elJoyLxRange = document.getElementById("joy-lx-range");
const elJoyLyRange = document.getElementById("joy-ly-range");
const elJoyRxRange = document.getElementById("joy-rx-range");
const elJoyRyRange = document.getElementById("joy-ry-range");
const elJoySizeVal = document.getElementById("joy-size-val");
const elJoyLxVal = document.getElementById("joy-lx-val");
const elJoyLyVal = document.getElementById("joy-ly-val");
const elJoyRxVal = document.getElementById("joy-rx-val");
const elJoyRyVal = document.getElementById("joy-ry-val");
const elBtnJoyReset = document.getElementById("btn-joy-reset");
const elBtnJoyClose = document.getElementById("btn-joy-close");
const elBtnJoyCloseX = document.getElementById("btn-joy-close-x");

const elGate = document.getElementById("az-gate");
const elGateForm = document.getElementById("az-gate-form");
const elGateInput = document.getElementById("az-gate-input");
const elGateErr = document.getElementById("az-gate-err");

const elGameOver = document.getElementById("az-gameover");
const elGoStats = document.getElementById("az-go-stats");
const elRetryBtn = document.getElementById("az-retry-btn");
const elGoMenuBtn = document.getElementById("az-go-menu-btn");

const elMpGameOver = document.getElementById("az-mp-gameover");
const elMpGoRound = document.getElementById("az-mp-go-round");
const elMpScoreBody = document.getElementById("az-mp-score-body");
const elBtnAcceptEnd = document.getElementById("btn-accept-end");

const backLinks = [
  document.getElementById("az-pause-portal-btn"),
  document.getElementById("az-gate-back"),
  document.getElementById("az-start-portal")
].filter(Boolean);

// ---- UTILIDADES ----
function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
}
function R(g, x, y, w, h, c) {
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
function rectHitsCircle(r, cx, cy, cr) {
  if (r.o) { const p = toLocal(r.o, cx, cy); cx = p.x; cy = p.y; } // pieza de un edificio rotado
  return cx + cr > r.x && cx - cr < r.x + r.w && cy + cr > r.y && cy - cr < r.y + r.h;
}

// ---- MOTOR DE AUDIO (AZ/audio/* + fade-in/fade-out >= 0.1s en TODO) ----
const azAudio = new AzAudioEngine(elLobbyMusic, elRoundsMusic);
function ensureAudio() { azAudio.ensureContext(); }
function playTone(type, f1, f2, dur, vol) { azAudio.playTone(type, f1, f2, dur, vol); }
function playGunshot(weaponId = "pistol", pos = null) { azAudio.playGunshot(weaponId, pos); }
function playRoundCompleteSfx() { azAudio.playRoundComplete(); }
function playSuspenseBell() { azAudio.playSuspenseBell(); }
function playRoundBellAndHum() { azAudio.playRoundBellAndHum(); }
function playExplosionWakeSfx() {
  const ctxA = azAudio.ensureContext();
  if (!ctxA) return;
  const t = ctxA.currentTime;
  const len = 1.65;
  const nbuf = ctxA.createBuffer(1, Math.floor(ctxA.sampleRate * len), ctxA.sampleRate);
  const d = nbuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.34));
  }
  const src = ctxA.createBufferSource();
  src.buffer = nbuf;
  const lp = ctxA.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1100, t);
  lp.frequency.exponentialRampToValueAtTime(110, t + len);
  const g = ctxA.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.68, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(lp).connect(g).connect(ctxA.destination);
  src.start(t); src.stop(t + len + 0.04);

  const sub = ctxA.createOscillator();
  const sg = ctxA.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(98, t);
  sub.frequency.exponentialRampToValueAtTime(28, t + 1.25);
  sg.gain.setValueAtTime(0.001, t);
  sg.gain.linearRampToValueAtTime(0.55, t + 0.03);
  sg.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
  sub.connect(sg).connect(ctxA.destination);
  sub.start(t); sub.stop(t + 1.4);
}
const playDryClick = () => playTone("square", 920, 320, 0.24, 0.06);
const playDoorSfx = (broken) => playTone(broken ? "sawtooth" : "triangle", broken ? 190 : 280, broken ? 45 : 130, broken ? 0.30 : 0.24, broken ? 0.18 : 0.09);
const playBuySfx = () => { playTone("triangle", 520, 760, 0.24, 0.10); setTimeout(() => playTone("triangle", 760, 1080, 0.26, 0.09), 90); };
const playReloadSfx = (weaponId = "pistol", pos = null) => {
  azAudio.playReload(weaponId, () => {
    playTone("sawtooth", 380, 180, 0.24, 0.05);
    setTimeout(() => playTone("sawtooth", 640, 940, 0.24, 0.06), 360);
  }, pos);
};
const playLootSfx = () => playTone("triangle", 520, 860, 0.24, 0.08);
const playHitSfx = (dead, spec, headshot) => {
  if (headshot) azAudio.playHeadshot();
  if (headshot && !dead) return;
  playTone(spec ? "sawtooth" : "triangle", dead ? 170 : 260, dead ? 45 : 100, dead ? 0.26 : 0.24, dead ? 0.13 : 0.08);
};
const playHurtSfx = () => playTone("sawtooth", 140, 44, 0.28, 0.13);
const playReviveSfx = () => { playTone("sine", 260, 520, 0.28, 0.12); setTimeout(() => playTone("triangle", 520, 780, 0.32, 0.11), 180); };
const playTankStompSfx = (dist) => {
  const vol = Math.max(0.015, Math.min(0.14, 0.14 * (1 - dist / 460)));
  playTone("sine", 78, 30, 0.28, vol);
};
const playSpecialCue = () => playTone("sawtooth", 90, 54, 0.42, 0.08);

// ---- MODO DE CONTROLES ----
function detectTouchDefault() {
  try {
    const saved = localStorage.getItem(STORAGE_CTRL);
    if (saved === "keyboard" || saved === "joystick") return saved;
  } catch {}
  const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  return (coarse || (navigator.maxTouchPoints || 0) > 0) ? "joystick" : "keyboard";
}

let controlMode = detectTouchDefault();
const touchMove = { active: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0 };
const touchAim = { active: false, id: null, cx: 0, cy: 0, dx: 0, dy: 0 };
let touchFireHeld = false;
let touchInteractHeld = false;
let touchInteractPointerId = null;
let lastDoorPtrDown = 0;
let canvasAimPointerId = null;
let touchRunToggle = false;

const JOY_CFG_DEFAULT = { size: 100, lx: 26, ly: 24, rx: 26, ry: 24 };
function loadJoyConfig() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_JOY_CFG) || "null");
    if (raw && typeof raw === "object") {
      return {
        size: Math.max(70, Math.min(140, Number(raw.size) || 100)),
        lx: Math.max(8, Math.min(180, Number(raw.lx ?? raw.x) || 26)),
        ly: Math.max(8, Math.min(220, Number(raw.ly ?? raw.y) || 24)),
        rx: Math.max(8, Math.min(180, Number(raw.rx ?? raw.x) || 26)),
        ry: Math.max(8, Math.min(220, Number(raw.ry ?? raw.y) || 24))
      };
    }
  } catch {}
  return { ...JOY_CFG_DEFAULT };
}
let joyCfg = loadJoyConfig();
let joyModalOpen = false;
let exhaustStartTime = 0;

function applyJoyConfig(cfg = joyCfg) {
  joyCfg = {
    size: Math.max(70, Math.min(140, Number(cfg.size) || 100)),
    lx: Math.max(8, Math.min(180, Number(cfg.lx) || 26)),
    ly: Math.max(8, Math.min(220, Number(cfg.ly) || 24)),
    rx: Math.max(8, Math.min(180, Number(cfg.rx) || 26)),
    ry: Math.max(8, Math.min(220, Number(cfg.ry) || 24))
  };
  try { localStorage.setItem(STORAGE_JOY_CFG, JSON.stringify(joyCfg)); } catch {}
  const rs = document.documentElement.style;
  rs.setProperty("--joy-scale", (joyCfg.size / 100).toFixed(2));
  rs.setProperty("--joy-lx", `${joyCfg.lx}px`);
  rs.setProperty("--joy-ly", `${joyCfg.ly}px`);
  rs.setProperty("--joy-rx", `${joyCfg.rx}px`);
  rs.setProperty("--joy-ry", `${joyCfg.ry}px`);
  if (elJoySizeRange) elJoySizeRange.value = String(joyCfg.size);
  if (elJoyLxRange) elJoyLxRange.value = String(joyCfg.lx);
  if (elJoyLyRange) elJoyLyRange.value = String(joyCfg.ly);
  if (elJoyRxRange) elJoyRxRange.value = String(joyCfg.rx);
  if (elJoyRyRange) elJoyRyRange.value = String(joyCfg.ry);
  if (elJoySizeVal) elJoySizeVal.textContent = `${joyCfg.size}%`;
  if (elJoyLxVal) elJoyLxVal.textContent = `${joyCfg.lx}px`;
  if (elJoyLyVal) elJoyLyVal.textContent = `${joyCfg.ly}px`;
  if (elJoyRxVal) elJoyRxVal.textContent = `${joyCfg.rx}px`;
  if (elJoyRyVal) elJoyRyVal.textContent = `${joyCfg.ry}px`;
}
// ---- MÚSICA MENÚ/LOBBY ("Menu start en AZ.mp3") & RONDAS ("Ambiente_rondas") ----
let lobbyMusicMuted = false;
try { lobbyMusicMuted = localStorage.getItem(STORAGE_LOBBY_MUSIC) === "0"; } catch {}
azAudio.setMusicMuted(lobbyMusicMuted);
function syncLobbyMusicBtn() {
  elLabMusicBtns.forEach((b) => {
    b.firstElementChild.textContent = lobbyMusicMuted ? "\uE005" : "\uE001";
    b.classList.toggle("muted", lobbyMusicMuted);
    b.setAttribute("aria-pressed", String(!lobbyMusicMuted));
  });
}
function startLobbyMusic() {
  syncLobbyMusicBtn();
  azAudio.startMenuMusic();
}
function stopLobbyMusic() { azAudio.stopMenuMusic(false); }
function startRoundsMusic() { azAudio.startRoundsMusic(); }
function stopRoundsMusic() { azAudio.stopRoundsMusic(true); }

elLabMusicBtns.forEach((b) => b.addEventListener("click", () => {
  lobbyMusicMuted = !lobbyMusicMuted;
  try { localStorage.setItem(STORAGE_LOBBY_MUSIC, lobbyMusicMuted ? "0" : "1"); } catch {}
  syncLobbyMusicBtn();
  azAudio.setMusicMuted(lobbyMusicMuted);
}));
syncLobbyMusicBtn();
const unlockAudioOnce = () => {
  ensureAudio();
  if ((gameMode === "menu" || gameMode === "lobby") && !lobbyMusicMuted) azAudio.startMenuMusic();
  else if (gameMode === "rounds" && !lobbyMusicMuted) azAudio.startRoundsMusic();
};
window.addEventListener("pointerdown", unlockAudioOnce, { once: true, passive: true });
window.addEventListener("keydown", unlockAudioOnce, { once: true, passive: true });

// ---- TECLAS REASIGNABLES (APARTADO TECLADO EN AJUSTES) ----
var storyStateReady = false;
const DEFAULT_KEYBINDS = {
  up: "w", down: "s", left: "a", right: "d",
  run: "shift", interact: "e",
  reload: "r", grenade: "g", swap: "q", bag: "i", missions: "p", map: "m", fullscreen: "f"
};
let keybinds = { ...DEFAULT_KEYBINDS };
let rebindAction = null;
try {
  const savedKb = JSON.parse(localStorage.getItem(STORAGE_KEYBINDS) || "null");
  if (savedKb && typeof savedKb === "object") {
    Object.keys(DEFAULT_KEYBINDS).forEach((act) => {
      if (typeof savedKb[act] === "string" && savedKb[act].length > 0) keybinds[act] = savedKb[act].toLowerCase();
    });
  }
} catch {}
function saveKeybinds() {
  try { localStorage.setItem(STORAGE_KEYBINDS, JSON.stringify(keybinds)); } catch {}
}
function formatKeyLabel(k) {
  const v = String(k || "").toLowerCase();
  if (v === " ") return "ESPACIO";
  if (v === "control") return "CTRL";
  if (v === "arrowup") return "↑";
  if (v === "arrowdown") return "↓";
  if (v === "arrowleft") return "←";
  if (v === "arrowright") return "→";
  return v.toUpperCase();
}
function syncHudHint() {
  if (!elHint) return;
  const mv = `${formatKeyLabel(keybinds.up)}${formatKeyLabel(keybinds.left)}${formatKeyLabel(keybinds.down)}${formatKeyLabel(keybinds.right)}`;
  const ok = (k) => !storyStateReady || hasUnlock(k);
  const parts = [`<span>${escapeHtml(mv)} mover</span>`];
  if (ok("run")) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.run))} correr</span>`);
  if (ok("weapon")) {
    if (storyStateReady && gameMode === "solo" && !hasGun()) parts.push(`<span>CLIC golpear</span>`);
    else parts.push(`<span>CLIC DER mira</span>`);
    parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.swap))} arma</span>`);
    if (!storyStateReady || gameMode !== "solo" || hasGun()) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.reload))} recargar</span>`);
  }
  if (ok("interact")) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.interact))} interactuar</span>`);
  if (ok("bag")) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.bag))} mochila</span>`);
  if (storyStateReady && gameMode === "solo" && hasUnlock("missions")) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.missions))} misiones</span>`);
  if (storyStateReady && gameMode === "solo" && hasUnlock("map")) parts.push(`<span>${escapeHtml(formatKeyLabel(keybinds.map))} mapa</span>`);
  parts.push(`<span>ESC pausa</span>`);
  elHint.innerHTML = parts.join(`<span class="dot">·</span>`);
}
function renderKeybindsUI() {
  document.querySelectorAll("[data-bind]").forEach((btn) => {
    const act = btn.dataset.bind;
    const listening = rebindAction === act;
    btn.classList.toggle("listening", listening);
    btn.textContent = listening ? "Pulsa..." : formatKeyLabel(keybinds[act] || DEFAULT_KEYBINDS[act]);
  });
  syncHudHint();
}
document.querySelectorAll("[data-bind]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const act = btn.dataset.bind;
    rebindAction = rebindAction === act ? null : act;
    if (elKeybindNote) elKeybindNote.textContent = rebindAction ? "Pulsa cualquier tecla para asignar (ESC cancela)." : "Haz clic en una tecla y pulsa la nueva tecla (ESC cancela).";
    renderKeybindsUI();
  });
});
renderKeybindsUI();

function syncJoyModalPanels() {
  const isKb = controlMode === "keyboard";
  if (elJoySliders) elJoySliders.classList.toggle("hidden", isKb);
  if (elKeybindsPanel) elKeybindsPanel.classList.toggle("hidden", !isKb);
  const titleEl = document.getElementById("az-joy-title");
  if (titleEl) titleEl.textContent = isKb ? "Ajustes de Teclado" : "Ajustar Joystick";
  if (elTouchLayer && joyModalOpen) {
    elTouchLayer.classList.toggle("hidden", isKb);
    elTouchLayer.classList.toggle("preview", !isKb);
  }
}

function openJoyModal(open) {
  joyModalOpen = !!open;
  if (!joyModalOpen) rebindAction = null;
  if (elJoyModal) elJoyModal.classList.toggle("hidden", !joyModalOpen);
  if (joyModalOpen) {
    applyJoyConfig(joyCfg);
    renderKeybindsUI();
    syncJoyModalPanels();
  } else if (elTouchLayer) {
    elTouchLayer.classList.remove("preview");
    const inPlay = gameMode === "solo" || gameMode === "rounds";
    elTouchLayer.classList.toggle("hidden", !inPlay || controlMode !== "joystick");
  }
}

function applyControlMode(mode) {
  controlMode = mode === "joystick" ? "joystick" : "keyboard";
  try { localStorage.setItem(STORAGE_CTRL, controlMode); } catch {}
  document.body.classList.toggle("mode-joystick", controlMode === "joystick");
  document.querySelectorAll("[data-ctrl]").forEach((b) => b.classList.toggle("active", b.dataset.ctrl === controlMode));
  if (elCtrlQuick) elCtrlQuick.textContent = controlMode === "joystick" ? "🕹" : "⌨";
  if (elStartCtrlVal) elStartCtrlVal.textContent = controlMode === "joystick" ? "Joystick" : "Teclado";
  applyJoyConfig(joyCfg);
  if (joyModalOpen) syncJoyModalPanels();
  if (gameMode === "solo" || gameMode === "rounds") {
    if (elTouchLayer) elTouchLayer.classList.toggle("hidden", controlMode !== "joystick");
    if (elHint) elHint.classList.toggle("hidden", controlMode === "joystick");
  }
  if (bagOpen) renderBagUI();
}

function bindJoystick(zoneEl, knobEl, stateObj, maxR = 42) {
  if (!zoneEl || !knobEl) return;
  const reset = () => {
    stateObj.active = false; stateObj.id = null; stateObj.dx = 0; stateObj.dy = 0;
    knobEl.style.transform = "translate(0px, 0px)";
  };
  zoneEl.addEventListener("pointerdown", (e) => {
    e.preventDefault(); e.stopPropagation(); ensureAudio(); zoneEl.setPointerCapture(e.pointerId);
    const rect = zoneEl.querySelector(".az-joy-base").getBoundingClientRect();
    stateObj.active = true; stateObj.id = e.pointerId;
    stateObj.cx = rect.left + rect.width / 2; stateObj.cy = rect.top + rect.height / 2;
    update(e);
  });
  const update = (e) => {
    if (!stateObj.active || e.pointerId !== stateObj.id) return;
    const vx = e.clientX - stateObj.cx, vy = e.clientY - stateObj.cy;
    const dist = Math.hypot(vx, vy), clamped = Math.min(maxR, dist), ang = Math.atan2(vy, vx);
    const norm = clamped / maxR;
    if (norm < 0.08) {
      stateObj.dx = 0; stateObj.dy = 0;
      knobEl.style.transform = "translate(0px, 0px)";
      return;
    }
    const ox = Math.cos(ang) * clamped, oy = Math.sin(ang) * clamped;
    stateObj.dx = ox / maxR; stateObj.dy = oy / maxR;
    knobEl.style.transform = `translate(${ox}px, ${oy}px)`;
  };
  zoneEl.addEventListener("pointermove", update);
  zoneEl.addEventListener("pointerup", (e) => { if (e.pointerId === stateObj.id) reset(); });
  zoneEl.addEventListener("pointercancel", (e) => { if (e.pointerId === stateObj.id) reset(); });
}
bindJoystick(elMoveJoy, elMoveKnob, touchMove, 42);
bindJoystick(elAimJoy, elAimKnob, touchAim, 42);

// ---- ESTADO GLOBAL ----
const sprites = buildAllSprites();
sprites.warmUp();
let buildings = createMirafloresBuildings();
let policeBodies = createPoliceBodies(buildings);
let worldWeapons = createWorldWeapons(buildings);
let worldItems = createWorldItems();
let chunkRenderer = new MirafloresChunkRenderer(buildings);
let currentMapSeed = Math.floor(Math.random() * 999999) + 1;
let roundsHouse = createRoundsHouse(currentMapSeed);
let roundsCanvas = null; // Lo pinta loadRoundsMap al empezar una partida
let mallFloorCanvases = [null, null];
let selectedMpMap = "mansion";
function loadRoundsMap(mapId = selectedMpMap, seed = null) {
  selectedMpMap = mapId === "mall" ? "mall" : "mansion";
  if (typeof seed === "number" && seed > 0) currentMapSeed = Math.floor(seed);
  if (selectedMpMap === "mall") {
    roundsHouse = createMallMap(currentMapSeed);
    mallFloorCanvases = [
      buildMallFloorCanvas(roundsHouse, 0),
      buildMallFloorCanvas(roundsHouse, 1)
    ];
    roundsCanvas = mallFloorCanvases[0];
  } else {
    roundsHouse = createRoundsHouse(currentMapSeed);
    mallFloorCanvases = [null, null];
    roundsCanvas = buildRoundsHouseCanvas(roundsHouse);
  }
  syncDoorCosts();
}
function getRoundWalls(fl = player.floor || 0) {
  if (roundsHouse && roundsHouse.floors) return (roundsHouse.floors[fl] || roundsHouse.floors[0]).walls;
  return roundsHouse.walls;
}
function getRoundFurniture(fl = player.floor || 0) {
  if (roundsHouse && roundsHouse.floors) return (roundsHouse.floors[fl] || roundsHouse.floors[0]).furniture;
  return roundsHouse.furniture;
}
const [fogCanvas, fogCtx] = makeCanvas(VIEW_W * LIGHT_SCALE, VIEW_H * LIGHT_SCALE);
const [lightMaskCanvas, lightMaskCtx] = makeCanvas(VIEW_W * LIGHT_SCALE, VIEW_H * LIGHT_SCALE);
let lastLightOccluders = [];

let gameMode = "auth"; // "auth" | "menu" | "lobby" | "solo" | "rounds"
// Supervivencia de 2 jugadores: gameMode sigue siendo "solo" y `coop` indica que hay un compañero en red.
// El anfitrión simula los zombies; puertas, botín y misión se comparten.
let coop = false, coopSeed = 1, coopHouseTick = 0, applyingRemote = false;
let playerChar = getSavedCharacter(); // "gabo" | "jose"
const COOP_BLEED_OUT = 30.0;          // Segundos para reanimar al compañero (el mapa es mucho más grande)
const COOP_SYNC_RADIUS = 1300;        // Solo se envían los zombies cercanos al compañero
const isNet = () => gameMode === "rounds" || coop;
const getBleedOut = () => (coop ? COOP_BLEED_OUT : BLEED_OUT_DURATION);
let unlocked = false, paused = false, bagOpen = false, shelfModalOpen = false, gameOver = false, launchingMatch = false;
let camX = 0, camY = 0, shake = 0, alertTimer = 0, bleedTimer = 0, stepNoiseTimer = 0;
let activeDoor = null, activeWallWeapon = null;
let activeShelf = null, searchingShelf = null, searchTimer = 0, openShelf = null;
let activeAmmoCrate = null, searchingCrate = null, crateSearchTimer = 0;
let activePolice = null, activeWorldWeapon = null, activeItem = null;
let adsHeld = false, touchAdsToggle = false, adsProgress = 0, meleeSwingTimer = 0, meleeSwingAngle = 0;
let ammoDrops = [], nextAmmoDropUid = 1;
let missionOpen = false;
let storyUnlocks = {
  stamina: false, holo: false, bag: false, missions: false,
  run: false, interact: false, weapon: false, grenade: false, map: false
};
let missionState = { id: "kennedy", unlocked: false, unread: false };
function hasUnlock(k) {
  return gameMode !== "solo" || !!storyUnlocks[k];
}
function hasActiveWeapon() {
  if (gameMode === "solo") return Object.keys(player.soloOwned || {}).length > 0;
  return true;
}
function setStoryBanner(msg = "") {
  if (!elStoryBanner) return;
  if (!msg) {
    elStoryBanner.classList.add("hidden");
    elStoryBanner.textContent = "";
    return;
  }
  elStoryBanner.textContent = msg;
  elStoryBanner.classList.remove("hidden");
}
function syncStoryUnlocksUI() {
  const inPlay = gameMode === "solo" || gameMode === "rounds";
  const isSolo = gameMode === "solo";
  const showStam = inPlay && hasUnlock("stamina");
  const showWep = inPlay && hasUnlock("weapon") && hasActiveWeapon();
  const showGren = inPlay && hasUnlock("grenade") && (gameMode === "rounds" || (player.grenades || 0) > 0);
  if (elAmmo) {
    elAmmo.classList.toggle("hidden", !(showStam || showWep));
    elAmmo.classList.toggle("stamina-only", showStam && !showWep);
  }
  if (elGrenadeBadge) elGrenadeBadge.classList.toggle("hidden", !showGren);
  if (elBagBtn) elBagBtn.classList.toggle("hidden", !inPlay || !hasUnlock("bag"));
  if (elMissionBtn) elMissionBtn.classList.toggle("hidden", !isSolo || !hasUnlock("missions"));
  if (elMinimap) elMinimap.classList.toggle("hidden", !isSolo || !storyUnlocks.map);
  if (elMissionDot) elMissionDot.classList.toggle("hidden", !(isSolo && hasUnlock("missions") && missionState.unread));
  if (elHoloPanel && isSolo && !hasUnlock("holo")) elHoloPanel.classList.add("hidden");
  if (elKills) elKills.classList.toggle("hidden", isSolo && !hasUnlock("weapon"));
  if (elTbtnRun) elTbtnRun.classList.toggle("az-story-locked", isSolo && !hasUnlock("run"));
  if (elTbtnDoor) elTbtnDoor.classList.toggle("az-story-locked", isSolo && !hasUnlock("interact"));
  if (elTbtnSwap) elTbtnSwap.classList.toggle("az-story-locked", isSolo && !hasUnlock("weapon"));
  if (elTbtnReload) elTbtnReload.classList.toggle("az-story-locked", isSolo && !hasUnlock("weapon"));
  if (elTbtnAds) elTbtnAds.classList.toggle("az-story-locked", isSolo && !hasUnlock("weapon"));
  if (elAimJoy) elAimJoy.classList.toggle("az-story-locked", isSolo && !hasUnlock("weapon"));
  if (elTbtnGrenade) elTbtnGrenade.classList.toggle("az-story-locked", isSolo && !showGren);
  syncHudHint();
}
storyStateReady = true;
let localMapReady = false, readyPeers = new Set(), loadBarrierActive = false, loadCompleteCb = null, loadBarrierPingId = null, loadBarrierTimeoutId = null;
const isSearchingShelf = () => !!searchingShelf || !!searchingCrate;
function isSoloMelee() {
  if (gameMode === "solo") {
    const def = SOLO_WEAPONS[player.soloWeapon];
    return !!(def && def.melee);
  }
  if (gameMode === "rounds") {
    const def = WEAPON_CATALOG[player.weaponId];
    return !!(def && def.melee);
  }
  return false;
}
let holoZoomZone = null, holoZoomTimer = 0;
let helpingPeerId = null, helpProgress = 0;
let diggingRubbleId = null, rubbleSyncTimer = 0;
function wantsADS() {
  if (isSoloMelee()) return false;
  if (paused || shelfModalOpen || player.downed || player.dead || player.reloading || isSearchingShelf() || isLocalReviving() || isBeingRevivedByPeer() || helpingPeerId || diggingRubbleId) return false;
  return controlMode === "joystick" ? touchAdsToggle : adsHeld;
}
function isAimingADS() {
  if (isSoloMelee()) return false;
  if (paused || shelfModalOpen || player.downed || player.dead || isSearchingShelf()) return false;
  return adsProgress >= 0.999;
}
function resetADS() {
  adsProgress = 0;
}
let wakeTimer = 0, netSyncTimer = 0, zombieSyncTimer = 0, nextZombieUid = 1;
const isMpHost = () => (gameMode !== "rounds" && !coop) || !lobby || !lobby.inRoom || lobby.isHost;

// Multijugador REAL (sin bots!)
let survivorName = "Superviviente";
let currentRoomCode = "LIMA";
let roundNum = 1, roundWaitTimer = 0, spawnQueue = [], spawnTick = 0;
let dayTime = DAY_START_OFFSET, soloSpawnTimer = 2.0, lastIsNight = false, timeHudTimer = 0;
let points = 0;
let remotePeers = {}; // { [peerId]: { id, name, tint, x, y, aimAngle, dir, walkTime, running, moving, downed, revivingId, muzzleTimer, points, kills, lastSeen } }
let lobbyRoster = [];
let revivingTargetId = null; // ID del compañero que TÚ estás reanimando
let reviveProgress = 0;      // 0..1 progreso de reanimación

const player = {
  x: 2780, y: 2220, floor: 0, floorCd: 0,
  hp: 100, maxHp: 100, stamina: 100, maxStamina: 100, exhausted: false,
  hurtTimer: 0, timeSinceDamage: 0, regenHudTimer: 0, knockVx: 0, knockVy: 0,
  downed: false, dead: false, downCount: 0, reviveTimer: 0, bleedOutTimer: 0,
  dir: "down", aimAngle: -Math.PI / 2, moving: false, running: false,
  walkTime: 0, idleTime: 0, baseWalk: 122, baseRun: 192,
  damageTaken: 1, staminaRegen: 1, meleeSpeed: 1, meleeDamage: 1,
  ammo: SOLO_START_LOADED, reserveAmmo: SOLO_START_RESERVE, soloWeapon: "pistol",
  soloOwned: { pistol: SOLO_START_LOADED, knife: 0 },
  reloading: false, reloadTimer: 0, reloadTotal: BASE_RELOAD_TIME,
  fireCd: 0, shoveCd: 0, recoil: 0, muzzleTimer: 0,
  weaponId: "pistol", ownedWeapons: {},
  kills: 0, insideBuilding: null,
  hurtFlash: emptyHurtFlash(),
  injuries: emptyInjuries(),
  bag: { bandage: 0, medkit: 0, energy: 0 },
  grenades: 2
};

let zombies = [], corpses = [], tracers = [], particles = [], noiseRings = [], popups = [], quotes = [];
let grenades = [], craters = [];
const mouse = { sx: VIEW_W * 0.5, sy: VIEW_H * 0.35, wx: 2780, wy: 2150, down: false, onHead: false };

const drizzle = Array.from({ length: 82 }, () => ({
  x: Math.random() * VIEW_W, y: Math.random() * VIEW_H,
  len: 5 + Math.floor(Math.random() * 6), spd: 155 + Math.random() * 75,
  alpha: 0.12 + Math.random() * 0.12
}));
const fogWisps = Array.from({ length: 12 }, (_, i) => ({
  x: (i * 110) % (VIEW_W + 240) - 120, y: (i * 67) % VIEW_H,
  w: 150 + (i % 3) * 65, h: 48 + (i % 2) * 26, spd: 8 + (i % 4) * 4
}));
// Polen / motas doradas flotando en el Patio Soleado
const sunMotes = Array.from({ length: 28 }, () => ({
  x: PATIO_RECT.x + Math.random() * PATIO_RECT.w,
  y: PATIO_RECT.y + Math.random() * PATIO_RECT.h,
  spd: 6 + Math.random() * 10,
  ph: Math.random() * Math.PI * 2
}));

// ---- LOBBY Y SINCRONIZACIÓN REAL DE RED ----
// Lista de supervivientes y chat: iguales en las dos salas (los nombres van como texto, nunca como HTML)
function paintCrew(list, players, max, faceOf) {
  if (!list) return;
  list.textContent = "";
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  for (let i = 0; i < max; i++) {
    const p = players[i], li = el("li", p ? (p.isLocal ? "me px-box" : `px-box${p.ready ? " ok" : ""}`) : "empty");
    if (!p) li.append(el("span", "", `EXP 0${i + 1} · Vacía`), el("b", "", "+"));
    else {
      if (p.isLocal) {
        const face = el("i", "px-face");
        face.style.cssText = faceStyle(faceOf(p));
        li.append(face);
      }
      li.append(el("span", "", p.name));
      if (p.isLocal) li.append(el("em", "", "(tú)"));
      li.append(el("b", "", p.tag || (p.isLocal ? (p.ready ? "Listo" : "Espera") : (p.ready ? "OK" : "..."))));
    }
    list.appendChild(li);
  }
}
function paintChat(box, lines) {
  if (!box) return;
  box.textContent = "";
  lines.forEach((line) => { const d = document.createElement("div"); d.textContent = line; box.appendChild(d); });
  box.scrollTop = box.scrollHeight;
}
const roundsScene = elLobbyScreen ? new LabScene(elLobbyScreen, { onArrow: (dir) => roundsLobby.cycleSuit(dir) }) : null;
const roundsLobby = roundsScene ? new GreenLabLobby(roundsScene, {
  onUpdate: ({ inRoom, roomCode, netStatus, mapId, difficulty, players, chatLog }) => {
    currentRoomCode = roomCode || "";
    lobbyRoster = players.slice();
    if (mapId) selectedMpMap = mapId === "mall" ? "mall" : "mansion";
    if (elLobbyMapLbl) elLobbyMapLbl.textContent = selectedMpMap === "mall" ? "C.Comercial" : "La mansión";
    document.querySelectorAll("[data-mp-map]").forEach((b) => b.classList.toggle("active", b.dataset.mpMap === selectedMpMap));
    const me = players.find((p) => p.isLocal);
    if (elLobbyRoomLbl) elLobbyRoomLbl.textContent = inRoom ? roomCode : "Sin sala";
    if (elLobbyCount) elLobbyCount.firstElementChild.textContent = `${players.length}/4`;
    if (elLobbyDiff) elLobbyDiff.textContent = DIFFICULTIES[difficulty].name;
    if (elRoomCodeBox) elRoomCodeBox.classList.toggle("hidden", !inRoom);
    if (elBtnLobbyCreate) elBtnLobbyCreate.classList.toggle("hidden", inRoom);
    if (elBtnCopyCode) elBtnCopyCode.disabled = !inRoom;
    document.querySelectorAll("#az-lobby-screen [data-lab-mode]").forEach((b) => { b.disabled = inRoom; });
    if (elRoomCodeVal && inRoom) elRoomCodeVal.textContent = roomCode;
    if (elBtnLobbyReady) {
      elBtnLobbyReady.disabled = !inRoom;
      elBtnLobbyReady.classList.toggle("active", !!me?.ready);
      elBtnLobbyReady.textContent = me?.ready ? "✓ Listo" : "Confirmar listo";
    }
    if (elBtnLobbyStart) {
      elBtnLobbyStart.disabled = !inRoom || !me?.ready;
    }
    if (elLobbyStateTxt) {
      if (!inRoom) elLobbyStateTxt.textContent = "Crea o únete a una sala";
      else if (netStatus) elLobbyStateTxt.textContent = netStatus;
      else if (players.filter((p) => p.ready).length === players.length) elLobbyStateTxt.textContent = "Todos listos";
      else elLobbyStateTxt.textContent = `${players.filter((p) => p.ready).length}/${players.length} listos`;
    }
    paintCrew(elLobbyPlayers, players, 4, (p) => p.suit);
    paintChat(elLobbyChat, chatLog);
  },
  onLightStep: () => {
    // El sonido de apagado se reproduce con SHUTDOWN.mp3 al iniciar la animación.
  },
  onRemoteStart: (players, mapId) => {
    if (gameMode === "lobby" && !launchingMatch) {
      if (mapId) selectedMpMap = mapId === "mall" ? "mall" : "mansion";
      lobbyRoster = players.slice();
      launchRoundsSequence(false);
    }
  },
  onGamePacket: handleGamePacket
}) : null;

// Sala de Supervivencia (2 jugadores, un personaje cada uno). Sus códigos no se mezclan con los de rondas.
const storyLobby = new GreenLabLobby(null, {
  onUpdate: ({ players, chatLog }) => {
    if (lobby !== storyLobby) return;
    paintChat(document.getElementById("az-st-chat"), chatLog);
    lobbyRoster = players.slice();
    if (coop && players.length < 2) { onCoopPeerLost(); return; }
    if (storySetup) storySetup.renderRoom();
  },
  onHostLost: () => {
    // Se cortó el canal online: si tampoco responde por otra vía, el tiempo de espera vence antes
    if (coop) Object.values(remotePeers).forEach((p) => { p.lastSeen -= 11000; });
  },
  onRemoteStart: (players, mapId, msg) => {
    if (lobby !== storyLobby || storyLobby.isHost) return;
    lobbyRoster = players.slice();
    launchCoop(msg.seed);
  },
  onRoulette: (msg) => { if (lobby === storyLobby && storySetup) storySetup.playRoulette(Number(msg.seg) || 0, Number(msg.off) || 0); },
  onGamePacket: handleGamePacket
}, { max: 2, kind: "hist", chars: CHARACTER_IDS });

// `lobby` es la sala en uso: la de rondas por defecto, la de Supervivencia mientras se prepara o juega en dos
let lobby = roundsLobby;
let storySetup = null;
function useRoundsLobby() {
  coop = false;
  if (storySetup) storySetup.close();
  if (lobby === storyLobby) storyLobby.leave();
  lobby = roundsLobby;
}
window.addEventListener("pagehide", () => { [storyLobby, roundsLobby].forEach((l) => { if (l && l.inRoom) l.leave(); }); });

function pickAmmoDropKind() {
  const entries = Object.values(AMMO_DROP_DEFS);
  const total = entries.reduce((s, e) => s + e.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < entries.length; i++) {
    r -= entries[i].weight;
    if (r <= 0) return entries[i].id;
  }
  return "bullets5";
}
function spawnAmmoDrop(kind, x, y, fl = 0, uid = null) {
  if (!AMMO_DROP_DEFS[kind]) return null;
  const item = {
    uid: uid || `ad_${nextAmmoDropUid++}`,
    kind,
    x: Math.round(x),
    y: Math.round(y),
    floor: fl || 0,
    life: AMMO_DROP_LIFE,
    maxLife: AMMO_DROP_LIFE
  };
  ammoDrops.push(item);
  return item;
}
function rollAmmoDrop(z) {
  // En Supervivencia un infectado no lleva balas: se consiguen de policías, comisarías o tiendas
  if (!z || gameMode === "solo" || Math.random() >= AMMO_DROP_CHANCE) return;
  const kind = pickAmmoDropKind();
  const drop = spawnAmmoDrop(kind, z.x, z.y, z.floor || 0);
  if (drop && isNet() && lobby && lobby.inRoom && isMpHost()) {
    lobby.sendGamePacket({ ev: "ammo_drop_spawn", uid: drop.uid, kind: drop.kind, x: drop.x, y: drop.y, fl: drop.floor });
  }
}
function applyAmmoDropEffect(kind) {
  const def = AMMO_DROP_DEFS[kind];
  if (!def) return;
  if (gameMode === "rounds") {
    let targetId = player.weaponId;
    let wDef = WEAPON_CATALOG[targetId];
    if (!wDef || wDef.melee) {
      targetId = Object.keys(player.ownedWeapons).find((id) => WEAPON_CATALOG[id] && !WEAPON_CATALOG[id].melee) || "pistol";
      wDef = WEAPON_CATALOG[targetId];
    }
    const ws = player.ownedWeapons[targetId];
    if (ws && wDef) {
      if (kind === "mag1") {
        ws.mags = Math.min((wDef.maxMags || 5) + 2, (ws.mags || 0) + 1);
      } else {
        const curA = targetId === player.weaponId ? player.ammo : (ws.ammo || 0);
        const space = Math.max(0, wDef.magSize - curA);
        const add = Math.min(5, space);
        const nextA = curA + add;
        ws.ammo = nextA;
        if (targetId === player.weaponId) player.ammo = nextA;
        if (add < 5) ws.mags = Math.min((wDef.maxMags || 5) + 2, (ws.mags || 0) + 1);
      }
    }
  } else {
    let wDef = SOLO_WEAPONS[player.soloWeapon];
    if (!wDef || wDef.melee) {
      const gunId = Object.keys(player.soloOwned).find((id) => SOLO_WEAPONS[id] && !SOLO_WEAPONS[id].melee) || "pistol";
      wDef = SOLO_WEAPONS[gunId];
    }
    const gain = kind === "mag1" ? (wDef?.magSize || MAX_SOLO_AMMO) : 5;
    player.reserveAmmo += gain;
  }
  playLootSfx();
  addPopup(player.x, player.y - 76, def.label, def.color, 1.15);
  showSpecialAlert(def.label, 1.6);
  buildShellsUI();
  syncHUD();
}

function onZombieKilledAudio(z) {
  if (!z) return;
  const wasSpeaking = azAudio.stopZombieVoice(z.uid || z);
  if (wasSpeaking) azAudio.playZombieDeath({ x: z.x, y: z.y, fl: z.floor || 0 });
}
function applyZombieDeathFx(z, killerId, bounty) {
  if (!z) return;
  onZombieKilledAudio(z);
  const cfg = ZOMBIE_TYPES[z.type];
  addCorpse(z, cfg);
  zombies = zombies.filter((item) => item !== z);
  playHitSfx(true, cfg.isSpecial, false);
  for (let k = 0; k < 14; k++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 28 + Math.random() * 78;
    particles.push({ x: z.x, y: z.y - 34, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 14, g: 120, life: 0.48, color: k % 2 === 0 ? "#8a221d" : "#d94862", size: 3 });
  }
  if (killerId && lobby && killerId === lobby.localId) {
    player.kills++;
    if (!coop) {
      points += bounty;
      addPopup(z.x, z.y - cfg.headOffY - 12, `+${bounty} pts`, "#4ade80", 0.9);
    }
    syncHUD();
  }
}

const netZombieState = (code) => ["chasing", "entering_window", "sleeping", "wandering"][code || 0] || "chasing";
function packZombie(z) {
  const st = z.state === "entering_window" ? 1 : (z.state === "sleeping" ? 2 : (coop && z.state !== "chasing" ? 3 : 0));
  return [
    z.uid, z.type, Math.round(z.x), Math.round(z.y),
    Math.ceil(z.hp), z.maxHp, z.dir, z.isRunner ? 1 : 0,
    z.attackTimer > 0 ? 1 : 0, Math.round(z.walkTime * 10), z.floor || 0, st
  ];
}
function applyZombieList(list) {
  if (!Array.isArray(list)) return;
  const byUid = new Map(zombies.map((z) => [z.uid, z]));
  const next = [];
  for (let i = 0; i < list.length; i++) {
    const [uid, type, x, y, hp, maxHp, dir, isRunner, atk, wt10, fl, ent] = list[i];
    const cur = byUid.get(uid);
    if (cur) {
      cur.netX = x; cur.netY = y; cur.floor = fl || 0;
      cur.hp = hp; cur.maxHp = maxHp;
      cur.dir = dir; cur.isRunner = !!isRunner;
      cur.state = netZombieState(ent);
      if (atk && cur.attackTimer <= 0) cur.attackTimer = 0.35;
      cur.walkTime = wt10 * 0.1;
      next.push(cur);
    } else {
      next.push({
        uid, type, x, y, netX: x, netY: y, floor: fl || 0, hp, maxHp,
        speed: 0, isRunner: !!isRunner, dir, state: netZombieState(ent),
        targetX: x, targetY: y, wanderTimer: 0, alertHold: 99,
        walkTime: wt10 * 0.1, lastStepIdx: -1, attackTimer: atk ? 0.35 : 0,
        hitFlash: 0, atkCd: 0, alertedCue: true
      });
    }
  }
  zombies = next;
}

// ---- SUPERVIVENCIA DE 2: MUNDO COMPARTIDO ----
function coopSend(payload) {
  if (coop && !applyingRemote && lobby && lobby.inRoom) lobby.sendGamePacket(payload);
}
// Ambos crean el mismo Miraflores (tiendas, botín, armas y policías) a partir de la misma semilla
function withSeed(seed, fn) {
  const original = Math.random;
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  try { return fn(); } finally { Math.random = original; }
}
// Posición de una puerta/estante/objeto dentro de los edificios, para nombrarlo por red
function refInBuildings(key, obj) {
  for (let b = 0; b < buildings.length; b++) {
    const i = (buildings[b][key] || []).indexOf(obj);
    if (i >= 0) return { b, i };
  }
  return null;
}
function sendDoor(d) {
  if (!coop) return;
  const ref = refInBuildings("doors", d);
  if (ref) coopSend({ ev: "c_door", ...ref, open: !!d.open, broken: !!d.broken, locked: !!d.locked, hp: d.hp });
}
function sendShelf(shelf) {
  if (!coop) return;
  const ref = refInBuildings("shelves", shelf);
  if (ref) coopSend({ ev: "c_shelf", ...ref, items: shelf.items || [] });
}
function handleCoopPacket(msg) {
  applyingRemote = true;
  try {
    switch (msg.ev) {
      case "hb": return true;
      case "c_zombies":
        if (!isMpHost()) {
          applyZombieList(msg.list);
          if (typeof msg.ct === "number" && Math.abs(msg.ct - dayTime) > 1) dayTime = msg.ct;
        }
        return true;
      case "c_noise":
        if (isMpHost()) alertZombiesByNoise(msg.x, msg.y, msg.r);
        return true;
      case "c_door": {
        const d = buildings[msg.b]?.doors?.[msg.i];
        if (!d) return true;
        if (d.open !== msg.open || (msg.broken && !d.broken)) playDoorSfx(!!msg.broken);
        d.open = !!msg.open; d.broken = !!msg.broken; d.locked = !!msg.locked;
        if (typeof msg.hp === "number") d.hp = Math.min(d.hp ?? msg.hp, msg.hp);
        return true;
      }
      case "c_shelf": {
        const sh = buildings[msg.b]?.shelves?.[msg.i];
        if (!sh || !Array.isArray(msg.items)) return true;
        sh.searched = true;
        sh.items = msg.items.filter((it) => it && (it.item === "ammo" || ITEM_DEFS[it.item]));
        if (openShelf === sh) renderShelfUI();
        return true;
      }
      case "c_take": {
        if (msg.k === "weapon" && worldWeapons[msg.i]) worldWeapons[msg.i].taken = true;
        else if (msg.k === "item" && worldItems[msg.i]) worldItems[msg.i].taken = true;
        else if (msg.k === "police" && policeBodies[msg.i]) policeBodies[msg.i].looted = true;
        else if (msg.k === "loot" && buildings[msg.b]?.loot?.[msg.i]) buildings[msg.b].loot[msg.i].taken = true;
        return true;
      }
      case "c_wall": {
        const h = buildings[msg.b];
        const wi = h ? h.walls.findIndex((w) => w.x === msg.w.x && w.y === msg.w.y && w.w === msg.w.w && w.h === msg.w.h) : -1;
        if (wi >= 0) applyWallBreak(h, wi, msg.br, msg.pieces);
        return true;
      }
      case "c_mission": goMission(msg.m); return true;
      case "c_lesson": setLesson(msg.n, msg.focus); return true;
      case "c_cop": if (story.cop && story.cop.state === "alive") talkToCop(msg.char, false); return true;
      case "c_talk": // Registro completo de avances: se aplica lo que falte
        while (talk && talk.net && !isMpHost() && talk.n < msg.log.length) nextTalk(msg.log[talk.n]);
        return true;
      case "c_pick":
        if (talk && talk.net && isMpHost() && talk.n === msg.n) {
          const step = talk.steps[talk.i];
          if (!step.options) nextTalk(null);
          else if (msg.pick !== null && step.who !== playerChar) nextTalk(msg.pick);
        }
        return true;
      default: return false;
    }
  } finally { applyingRemote = false; }
}
// El compañero salió o se desconectó: la partida continúa para quien queda
function onCoopPeerLost() {
  if (!coop) return;
  const name = Object.values(remotePeers)[0]?.name || "Tu compañero";
  const pendingRevive = player.downed && !player.selfRevive;
  coop = false;
  remotePeers = {};
  revivingTargetId = null; reviveProgress = 0; helpingPeerId = null; helpProgress = 0;
  if (lobby) lobby.leave();
  if (story.cop && missionState.id === "officer") story.cop.state = "alive"; // El compañero se fue a mitad de la charla
  syncRetryUI();
  if (loadBarrierActive && localMapReady) releaseLoadingBarrier();
  if (gameMode !== "solo") return;
  // Quien era invitado pasa a simular los zombies que veía
  zombies.forEach((z) => {
    nextZombieUid = Math.max(nextZombieUid, (Number(z.uid) || 0) + 1);
    if (!z.speed) {
      const sp = ZOMBIE_TYPES[z.type].speed;
      z.speed = (sp[0] + Math.random() * (sp[1] - sp[0])) * (z.isRunner ? 1.62 : 1);
      z.targetX = z.x; z.targetY = z.y; z.alertHold = 2;
    }
  });
  if (gameOver) return;
  if (pendingRevive) triggerSoloGameOver();
  else showSpecialAlert(`${name} se desconectó · Sigues solo`, 4.0);
}
// Aviso de "sigo aquí" aunque la pestaña esté en segundo plano y el juego pausado por el navegador
setInterval(() => { if (coop) coopSend({ ev: "hb" }); }, 1000);

function handleGamePacket(msg) {
  if (!msg || !msg.id) return;
  if (remotePeers[msg.id]) {
    remotePeers[msg.id].lastSeen = performance.now();
    if (coop) msg.name = remotePeers[msg.id].name; // Nombre del personaje, no el de la cuenta
  }
  // Barrera de carga sincronizada: procesar ANTES de entrar a "rounds"!
  if (msg.ev === "map_ready") {
    readyPeers.add(msg.id);
    updateLoadingBarrierStatus();
    if (isMpHost() && loadBarrierActive) checkAllLoadedAndRelease();
    return;
  }
  if (msg.ev === "all_ready_go") {
    if (loadBarrierActive) releaseLoadingBarrier();
    return;
  }
  if (gameMode !== "rounds" && !(coop && gameMode === "solo")) return;
  if (coop && handleCoopPacket(msg)) return;
  if (msg.ev === "crate_used" && roundsHouse && roundsHouse.ammoCrates) {
    const cr = roundsHouse.ammoCrates.find((item) => item.id === msg.crateId);
    if (cr) cr.cd = cr.maxCd || 45;
    return;
  }
  if (msg.ev === "state") {
    const existing = remotePeers[msg.id];
    const wasDown = !!existing?.downed;
    const nowDown = !!msg.downed;
    remotePeers[msg.id] = {
      id: msg.id,
      name: msg.name || existing?.name || "Aliado",
      suit: existing?.suit ?? lobbyRoster.find((p) => p.id === msg.id)?.suit ?? 0,
      tint: msg.tint ?? existing?.tint ?? (Object.keys(remotePeers).length + 1),
      x: msg.x, y: msg.y, floor: msg.fl || 0, aimAngle: msg.aimAngle, dir: msg.dir,
      walkTime: msg.walkTime || 0, running: !!msg.running, moving: !!msg.moving,
      downed: nowDown, dead: !!msg.dead, revivingId: msg.revivingId || null,
      reviveProg: msg.reviveProg || 0,
      injCount: msg.injCount || 0,
      diggingId: msg.diggingId || null,
      char: msg.char || existing?.char || null, weapon: msg.weapon || null,
      muzzleTimer: existing?.muzzleTimer || 0,
      points: msg.points ?? existing?.points ?? 0,
      kills: msg.kills ?? existing?.kills ?? 0,
      lastSeen: performance.now()
    };
    if (!wasDown && nowDown && !msg.dead) {
      showSpecialAlert(`✚ ¡${remotePeers[msg.id].name} cayó! Ve a reanimarlo`, 3.4);
      azAudio.playPlayerDeath({ x: msg.x, y: msg.y, fl: msg.fl || 0 });
    }
    checkAllPlayersDowned();
  } else if (msg.ev === "player_died") {
    if (remotePeers[msg.id]) {
      remotePeers[msg.id].dead = true;
      remotePeers[msg.id].downed = false;
      showSpecialAlert(coop ? `☠ ${remotePeers[msg.id].name} murió` : `☠ ${remotePeers[msg.id].name} murió · Reaparece la próxima ronda`, 3.2);
      azAudio.playPlayerDeath({ x: remotePeers[msg.id].x, y: remotePeers[msg.id].y, fl: remotePeers[msg.id].floor || 0 });
    }
    checkAllPlayersDowned();
  } else if (msg.ev === "shot") {
    if ((msg.fl || 0) === (player.floor || 0)) {
      tracers.push({ x1: msg.x1, y1: msg.y1, x2: msg.x2, y2: msg.y2, life: 0.08, color: msg.color || "#86efac" });
    }
    playGunshot(msg.wId || "pistol", { x: msg.x1, y: msg.y1, fl: msg.fl || 0 });
    if (remotePeers[msg.id]) remotePeers[msg.id].muzzleTimer = 0.06;
  } else if (msg.ev === "reload") {
    playReloadSfx(msg.wId || "pistol", { x: msg.x, y: msg.y, fl: msg.fl || 0 });
  } else if (msg.ev === "wall_hit") {
    azAudio.playWallHit({ x: msg.x, y: msg.y, fl: msg.fl || 0 });
  } else if (msg.ev === "grenade_throw") {
    grenades.push({
      x: msg.x, y: msg.y, vx: msg.vx, vy: msg.vy, z: 22, vz: 110,
      floor: msg.fl || 0, fuseLeft: GRENADE_FUSE_SEC, soundPlayed: false, isLocal: false
    });
  } else if (msg.ev === "door_open") {
    const d = roundsHouse.doors.find((item) => item.id === msg.doorId);
    if (d && onRoundsDoorOpened(d)) { playDoorSfx(d.kind === "barricade"); }
  } else if (msg.ev === "round_clear" && !isMpHost()) {
    playRoundCompleteSfx();
  } else if (msg.ev === "boss_spawn") {
    azAudio.playColossusSpawn();
    shake = Math.max(shake, 12);
    showSpecialAlert("⚠ ¡ALERTA DE BOSS: COLOSO MUTADO!", 4.5);
  } else if (msg.ev === "round_start" && !isMpHost()) {
    roundNum = msg.round;
    if (player.dead) respawnLocalForNextRound();
    playRoundBellAndHum();
    triggerRoundBanner(msg.round);
    if (msg.hasBoss) showSpecialAlert("⚠ ¡ALERTA DE BOSS: COLOSO MUTADO!", 4.5);
    else if (msg.colossusCount > 0) showSpecialAlert(`¡${msg.colossusCount} COLOSO${msg.colossusCount > 1 ? "S" : ""}!`);
    syncHUD();
  } else if (msg.ev === "z_sync" && !isMpHost()) {
    if (typeof msg.r === "number" && msg.r !== roundNum) {
      roundNum = msg.r;
      if (elRoundCornerNum) elRoundCornerNum.textContent = toRoman(roundNum);
      syncHUD();
    }
    if (typeof msg.s === "number" && msg.s > 0 && msg.s !== currentMapSeed) {
      loadRoundsMap(selectedMpMap, msg.s);
    }
    if (msg.rp && typeof msg.rp === "object" && roundsHouse && roundsHouse.doors) {
      Object.entries(msg.rp).forEach(([did, val]) => {
        const d = roundsHouse.doors.find((item) => item.id === did);
        if (d && !d.open && d.kind === "rubble") d.digProg = Math.max(d.digProg || 0, Number(val) || 0);
      });
    }
    if (Array.isArray(msg.d)) {
      msg.d.forEach((did) => {
        const d = roundsHouse.doors.find((item) => item.id === did);
        if (d && !d.open) onRoundsDoorOpened(d);
      });
    }
    applyZombieList(msg.list);
  } else if (msg.ev === "ammo_drop_spawn" && !isMpHost()) {
    if (!ammoDrops.some((item) => item.uid === msg.uid)) {
      spawnAmmoDrop(msg.kind, msg.x, msg.y, msg.fl || 0, msg.uid);
    }
  } else if (msg.ev === "ammo_drop_pick") {
    const idx = ammoDrops.findIndex((item) => item.uid === msg.uid);
    if (idx >= 0) ammoDrops.splice(idx, 1);
  } else if (msg.ev === "z_hit" && isMpHost()) {
    const z = zombies.find((item) => item.uid === msg.uid);
    if (!z || z.hp <= 0) return;
    const cfg = ZOMBIE_TYPES[z.type];
    z.hp -= msg.dmg; z.hitFlash = 0.12;
    if (coop && remotePeers[msg.id]) { z.state = "chasing"; z.targetX = remotePeers[msg.id].x; z.targetY = remotePeers[msg.id].y; z.alertHold = 4; }
    applyZombieKnockback(z, msg.dx, msg.dy, typeof msg.kb === "number" ? msg.kb : 9);
    if (lobby) lobby.sendGamePacket({ ev: "hit_confirm", targetId: msg.id, uid: z.uid, x: msg.hitX, y: msg.hitY, headshot: !!msg.headshot });
    if (z.hp <= 0) {
      if (lobby) lobby.sendGamePacket({ ev: "z_dead", uid: z.uid, killerId: msg.id, bounty: cfg.bounty });
      rollAmmoDrop(z);
      applyZombieDeathFx(z, msg.id, cfg.bounty);
    }
  } else if (msg.ev === "hit_confirm" && lobby && msg.targetId === lobby.localId) {
    if (coop) {
      if (msg.headshot) addPopup(msg.x, msg.y - 12, "¡CRÍTICO!", "#fde047", 0.55);
      return;
    }
    points += 2;
    addPopup(msg.x, msg.y - 12, msg.headshot ? "¡CRÍTICO! +2" : "+2", msg.headshot ? "#fde047" : "#86efac", 0.55);
    syncHUD();
  } else if (msg.ev === "z_dead") {
    const z = zombies.find((item) => item.uid === msg.uid);
    if (z) applyZombieDeathFx(z, msg.killerId, msg.bounty || 8);
  } else if (msg.ev === "heal_debuffs_complete" && msg.targetId === lobby?.localId) {
    player.injuries = emptyInjuries();
    player.hurtFlash = emptyHurtFlash();
    player.exhausted = false; exhaustStartTime = 0;
    holoZoomZone = null; holoZoomTimer = 0;
    playReviveSfx();
    showSpecialAlert(`✚ ${msg.name || "Aliado"} curó tus fracturas`, 2.6);
    syncHUD();
  } else if (msg.ev === "rubble_prog" && roundsHouse && roundsHouse.doors) {
    const d = roundsHouse.doors.find((item) => item.id === msg.doorId);
    if (d && !d.open && d.kind === "rubble") {
      d.digProg = Math.max(d.digProg || 0, Math.min(1, Number(msg.prog) || 0));
    }
  } else if (msg.ev === "map_seed" && !isMpHost() && typeof msg.seed === "number" && msg.seed !== currentMapSeed) {
    loadRoundsMap(msg.mapId || selectedMpMap, msg.seed);
  } else if (msg.ev === "revive_complete" && msg.targetId === lobby?.localId) {
    completeLocalMpRevive(msg.name);
  } else if (msg.ev === "quote") {
    const oid = msg.ownerId === lobby?.localId ? "local" : (msg.ownerId || msg.id);
    addQuote(msg.x, msg.y, msg.text, msg.color || "#fef08a", oid);
  } else if (msg.ev === "mp_gameover") {
    triggerMpGameOver();
  }
}

// ---- UTILIDADES ----
function applyZombieKnockback(z, dx, dy, kbForce = 9) {
  if (!z) return;
  const mult = z.type === "boss" ? 0.18 : (z.type === "hulk" ? 0.34 : (z.type === "flayed" ? 0.58 : (z.type === "horned" ? 0.78 : 1)));
  const eff = kbForce * mult;
  z.kbVx = (z.kbVx || 0) + dx * eff * 6.8;
  z.kbVy = (z.kbVy || 0) + dy * eff * 6.8;
  if (eff >= 18) {
    z.staggerTimer = Math.max(z.staggerTimer || 0, Math.min(0.45, eff * 0.008));
    for (let k = 0; k < 5; k++) {
      particles.push({
        x: z.x + (Math.random() - 0.5) * 14, y: z.y - 6,
        vx: dx * (40 + Math.random() * 55) + (Math.random() - 0.5) * 35,
        vy: dy * (25 + Math.random() * 40) - 18,
        g: 90, life: 0.32, color: "#cbd5e1", size: 3
      });
    }
  }
}
function getActiveWeaponDef() {
  if (gameMode === "solo") return SOLO_WEAPONS[player.soloWeapon] || SOLO_WEAPONS.pistol;
  return WEAPON_CATALOG[player.weaponId] || WEAPON_CATALOG.pistol;
}
function getCurrentMagSize() {
  const def = getActiveWeaponDef();
  return def.magSize || MAX_SOLO_AMMO;
}
function getCurrentReloadTime() {
  const def = getActiveWeaponDef();
  const base = azAudio.getReloadDuration(def.id || "pistol", def.reloadTime || BASE_RELOAD_TIME);
  return base + (getFracturedArmCount() >= 1 ? 0.20 : 0);
}
function getSavedPlayerName() {
  try { return localStorage.getItem(STORAGE_SURV) || localStorage.getItem("ziwhats_player_name") || ""; }
  catch { return ""; }
}
function addPopup(x, y, text, color = "#fef08a", life = 0.75) {
  popups.push({ x, y, text, color, life, maxLife: life });
}
function addQuote(x, y, text, color = "#fef08a", ownerId = "local", life = 2.0) {
  quotes = quotes.filter((q) => q.ownerId !== ownerId);
  quotes.push({ x, y, text, color, ownerId, life, maxLife: life });
}
function showSpecialAlert(text, duration = 2.6) {
  if (!elSpecialAlert) return;
  elSpecialAlert.textContent = `⚠ ${text}`;
  elSpecialAlert.classList.remove("hidden");
  alertTimer = duration;
}
function isLocalReviving() { return !!revivingTargetId; }
function isBeingRevivedByPeer() {
  if (!lobby) return false;
  return Object.values(remotePeers).some((p) => !p.downed && p.revivingId === lobby.localId);
}

// ---- COLISIONES ----
function getWorldW() { return gameMode === "rounds" ? (roundsHouse?.w || ROUNDS_W) : WORLD_W; }
function getWorldH() { return gameMode === "rounds" ? (roundsHouse?.h || ROUNDS_H) : WORLD_H; }
function pointHitsWorld(x, y, r = PLAYER_R, ignoreOpenDoors = true, floor = 0) {
  const ww = getWorldW(), wh = getWorldH();
  if (x - r < 14 || x + r > ww - 14 || y - r < 14 || y + r > wh - 14) return true;
  if (gameMode === "rounds") {
    const fl = floor || 0;
    const walls = getRoundWalls(fl);
    for (let i = 0; i < walls.length; i++) if (rectHitsCircle(walls[i], x, y, r)) return true;
    for (let i = 0; i < roundsHouse.doors.length; i++) {
      const d = roundsHouse.doors[i];
      if ((d.floor || 0) !== fl) continue;
      if ((!ignoreOpenDoors || !d.open) && rectHitsCircle(d, x, y, r)) return true;
    }
    const furn = getRoundFurniture(fl);
    for (let i = 0; i < furn.length; i++) if (rectHitsCircle(furn[i], x, y, r)) return true;
    return false;
  }
  if (solidAt(x, y, r)) return true;
  for (const i of houseIndexesAt(x, y)) {
    const b = buildings[i], p = toLocal(b.o, x, y);
    if (p.x + r < b.x || p.x - r > b.x + b.w || p.y + r < b.y || p.y - r > b.y + b.h + 8) continue;
    for (let j = 0; j < b.walls.length; j++) {
      const wl = b.walls[j];
      const isSouthExt = Math.abs(wl.y - (b.y + b.h - b.wt)) <= 2 && wl.h <= b.wt + 2;
      if (localHit(wl, p.x, p.y, r, isSouthExt ? 6 : 0)) return true;
    }
    for (let j = 0; j < b.doors.length; j++) {
      const d = b.doors[j];
      if ((!ignoreOpenDoors || !d.open) && !d.broken && localHit(d, p.x, p.y, r)) return true;
    }
    for (let j = 0; j < b.furniture.length; j++) if (localHit(b.furniture[j], p.x, p.y, r)) return true;
    for (let j = 0; j < b.shelves.length; j++) if (localHit(b.shelves[j], p.x, p.y, r)) return true;
  }
  return false;
}
// Círculo contra rectángulo cuando el punto ya está en el marco local del edificio
function localHit(r, x, y, cr, extraH = 0) {
  const dx = x - Math.max(r.x, Math.min(x, r.x + r.w)), dy = y - Math.max(r.y, Math.min(y, r.y + r.h + extraH));
  return dx * dx + dy * dy < cr * cr;
}
// Qué tapa la vista o una bala en Miraflores: true = muro, objeto = puerta cerrada, null = libre
function sightBlockAt(x, y, r = 2, doorR = r) {
  for (const i of houseIndexesAt(x, y)) {
    const b = buildings[i], p = toLocal(b.o, x, y);
    if (p.x < b.x - 10 || p.x > b.x + b.w + 10 || p.y < b.y - 10 || p.y > b.y + b.h + 10) continue;
    for (let j = 0; j < b.doors.length; j++) {
      const d = b.doors[j];
      if (!d.open && !d.broken && localHit(d, p.x, p.y, doorR)) return d;
    }
    for (let j = 0; j < b.walls.length; j++) if (localHit(b.walls[j], p.x, p.y, r)) return true;
  }
  return solidAt(x, y, r, true) ? true : null;
}
function getBuildingAt(x, y) {
  if (gameMode === "rounds") return null;
  for (const i of houseIndexesAt(x, y)) {
    const b = buildings[i], p = toLocal(b.o, x, y);
    if (p.x > b.x + b.wt && p.x < b.x + b.w - b.wt && p.y > b.y + b.wt && p.y < b.y + b.h - b.wt) return b;
  }
  return null;
}
function getCurrentZoneName() {
  if (gameMode === "rounds") {
    if (roundsHouse && roundsHouse.mapId === "mall") {
      if ((player.floor || 0) === 1) {
        if (player.y < 540) return player.x < 750 ? "Arcade Neón · P2" : (player.x > 1650 ? "Electrónica · P2" : "Sala de Cine · P2");
        return player.y > 960 ? (player.x < 750 ? "Lounge · P2" : (player.x > 1650 ? "Galería · P2" : "Balcón Sur · P2")) : "Galería Central · P2";
      }
      if (player.y < 540) return player.x < 750 ? "Tienda Moda · P1" : (player.x > 1650 ? "Supermercado · P1" : "Patio Comidas · P1");
      if (player.y > 960) return player.x < 750 ? "Farmacia · P1" : (player.x > 1650 ? "Depósito · P1" : "Entrada Sur · P1");
      return "Plaza Central · P1";
    }
    if (player.y < 500) {
      if (player.x < 760) return "Laboratorio";
      if (player.x > 2240) return "Comedor";
      if (player.x > 1520) return "Cocina";
      return "Patio Soleado ☀";
    }
    if (player.x < 760) return "Biblioteca";
    if (player.x > 2240) return "Bodega";
    if (player.x > 1520) return "Garaje";
    return "Sala Central";
  }
  if (player.insideBuilding) return player.insideBuilding.name;
  return storyUnlocks.map ? zoneNameAt(player.x, player.y) : "¿Dónde estoy?";
}
function moveWithCollision(ent, dx, dy, r) {
  let moved = false;
  const fl = ent.floor || 0;
  if (!pointHitsWorld(ent.x + dx, ent.y, r, true, fl)) { ent.x += dx; moved = true; }
  if (!pointHitsWorld(ent.x, ent.y + dy, r, true, fl)) { ent.y += dy; moved = true; }
  return moved;
}
// Precios crecientes por puerta/barricada en multijugador hasta 350 pts!
function syncDoorCosts() {
  if (!roundsHouse || !Array.isArray(roundsHouse.doors)) return;
  const openedCount = roundsHouse.doors.filter((d) => d.open).length;
  const currentCost = DOOR_PRICE_STEPS[Math.min(openedCount, DOOR_PRICE_STEPS.length - 1)];
  for (let i = 0; i < roundsHouse.doors.length; i++) {
    const d = roundsHouse.doors[i];
    if (!d.open && d.kind !== "rubble") d.cost = currentCost;
  }
}

// Verifica si una línea entre dos puntos está bloqueada por una pared o puerta cerrada
function isLineBlockedByClosedWall(x1, y1, x2, y2, step = 18, floor = 0) {
  const dx = x2 - x1, dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 10) return false;
  const ux = dx / dist, uy = dy / dist;
  for (let d = 14; d < dist - 14; d += step) {
    const px = x1 + ux * d, py = y1 + uy * d;
    if (gameMode === "rounds") {
      const fl = floor || 0;
      const walls = getRoundWalls(fl);
      for (let wi = 0; wi < walls.length; wi++) if (rectHitsCircle(walls[wi], px, py, 2)) return true;
      for (let di = 0; di < roundsHouse.doors.length; di++) {
        const dr = roundsHouse.doors[di];
        if ((dr.floor || 0) === fl && !dr.open && rectHitsCircle(dr, px, py, 2)) return true;
      }
    } else if (sightBlockAt(px, py)) return true;
  }
  return false;
}

// Abre una puerta multijugador limpiando colisiones y reactivando zombies que quedaron atascados o vagando
function onRoundsDoorOpened(d) {
  if (!d) return false;
  const wasClosed = !d.open;
  d.open = true;
  d.locked = false;
  syncDoorCosts();
  const cx = d.x + d.w * 0.5;
  const cy = d.y + d.h * 0.5;
  const horiz = d.w > d.h;
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (z.state === "entering_window") continue;
    z.stuckTime = 0;
    z.steerHold = 0;
    if (z.state === "wandering") z.state = "chasing";
    if (Math.abs(z.x - cx) < (d.w * 0.5 + 34) && Math.abs(z.y - cy) < (d.h * 0.5 + 34)) {
      if (horiz) z.x += (cx - z.x) * 0.35;
      else z.y += (cy - z.y) * 0.35;
    }
  }
  return wasClosed;
}

// Navegación por habitaciones en La Mansión (8 zonas, solo cruza puertas ABIERTAS!)
function getRoundsRoom(x, y) {
  if (y < 510) {
    if (x < 770) return "lab";
    if (x > 2250) return "comedor";
    if (x > 1510) return "cocina";
    return "patio";
  }
  if (x < 770) return "biblio";
  if (x > 2250) return "bodega";
  if (x > 1510) return "garaje";
  return "central";
}
function getNextRoundsDoorway(sx, sy, tx, ty) {
  if (!roundsHouse || roundsHouse.mapId === "mall") return undefined;
  const links = roundsHouse.doorLinks || {};
  const fromR = getRoundsRoom(sx, sy);
  const toR = getRoundsRoom(tx, ty);
  if (fromR === toR) return undefined;
  const openDoors = roundsHouse.doors.filter((d) => d.open && links[d.id]);
  const visited = new Set([fromR]);
  const queue = [{ room: fromR, firstDoor: null }];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (let i = 0; i < openDoors.length; i++) {
      const d = openDoors[i];
      const [a, b] = links[d.id];
      const next = a === cur.room ? b : (b === cur.room ? a : null);
      if (!next || visited.has(next)) continue;
      const first = cur.firstDoor || d;
      if (next === toR) {
        const cx = first.x + first.w / 2;
        const cy = first.y + first.h / 2;
        const horiz = first.w > first.h;
        // Apuntar 52px más allá del umbral para que zombies y Coloso crucen sin trabarse!
        if (horiz) {
          const push = sy < cy ? 52 : -52;
          return { x: cx, y: Math.abs(sx - cx) > 30 ? (sy < cy ? cy - 28 : cy + 28) : (cy + push) };
        }
        const push = sx < cx ? 52 : -52;
        return { x: Math.abs(sy - cy) > 30 ? (sx < cx ? cx - 28 : cx + 28) : (cx + push), y: cy };
      }
      visited.add(next);
      queue.push({ room: next, firstDoor: first });
    }
  }
  return null;
}
function findNearestOpenDoorway(building, fx, fy, maxDist = 260) {
  if (!building) return null;
  let best = null, bestD = maxDist;
  if (building.doors) {
    for (let i = 0; i < building.doors.length; i++) {
      const d = building.doors[i];
      if (!d.open && !d.broken) continue;
      const { x: cx, y: cy } = rectCenter(d);
      const dist = Math.hypot(cx - fx, cy - fy);
      if (dist < bestD) { bestD = dist; best = { x: cx, y: cy }; }
    }
  }
  if (building.breaches) {
    for (let i = 0; i < building.breaches.length; i++) {
      const br = building.breaches[i];
      const { x: cx, y: cy } = rectCenter(br);
      const dist = Math.hypot(cx - fx, cy - fy);
      if (dist < bestD) { bestD = dist; best = { x: cx, y: cy }; }
    }
  }
  return best;
}

// Verifica si el segmento (ax,ay)->(bx,by) cruza un rectángulo expandido por pad
function segmentHitsRect(ax, ay, bx, by, r, pad = 0) {
  const minX = r.x - pad, maxX = r.x + r.w + pad;
  const minY = r.y - pad, maxY = r.y + r.h + pad;
  const dx = bx - ax, dy = by - ay;
  let t0 = 0, t1 = 1;
  const checks = [[-dx, ax - minX], [dx, maxX - ax], [-dy, ay - minY], [dy, maxY - ay]];
  for (let i = 0; i < 4; i++) {
    const [p, q] = checks[i];
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return -1;
    } else {
      const t = q / p;
      if (p < 0) { if (t > t1) return -1; if (t > t0) t0 = t; }
      else { if (t < t0) return -1; if (t < t1) t1 = t; }
    }
  }
  return t0 >= 0 && t0 <= 1 ? t0 : -1;
}

const BLOCKED = {};
// Encuentra el obstáculo más cercano (mostrador, mueble, pared o puerta cerrada) entre zombie y objetivo
function findBlockingObstacle(ax, ay, bx, by, r, floor = 0) {
  let best = null, bestT = Infinity;
  const test = (rect) => {
    const t = segmentHitsRect(ax, ay, bx, by, rect, Math.max(2, r - 2));
    if (t >= 0 && t < bestT) { bestT = t; best = rect; }
  };
  if (gameMode === "rounds" && roundsHouse) {
    const fl = floor || 0;
    const furn = getRoundFurniture(fl);
    for (let i = 0; i < furn.length; i++) test(furn[i]);
    const walls = getRoundWalls(fl);
    for (let i = 0; i < walls.length; i++) test(walls[i]);
    const doors = roundsHouse.doors || [];
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      if ((d.floor || 0) === fl && !d.open) test(d);
    }
  } else {
    for (const i of houseIndexesIn(Math.min(ax, bx) - r - 12, Math.min(ay, by) - r - 12, Math.max(ax, bx) + r + 12, Math.max(ay, by) + r + 12)) {
      const b = buildings[i], a = toLocal(b.o, ax, ay), c = toLocal(b.o, bx, by);
      if (segmentHitsRect(a.x, a.y, c.x, c.y, b, r + 12) < 0) continue;
      const pad = Math.max(2, r - 2), blocks = (rect) => segmentHitsRect(a.x, a.y, c.x, c.y, rect, pad) >= 0;
      const hit = b.walls.find(blocks) || b.furniture.find(blocks) || b.shelves.find(blocks) || b.doors.find((d) => !d.open && !d.broken && blocks(d));
      if (hit) return hit;
    }
    // Edificios macizos, autos y acantilado
    const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / 16);
    for (let k = 1; k < n; k++) if (solidAt(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, Math.max(2, r - 2))) return BLOCKED;
  }
  return best;
}

// Pathfinder local BFS ligero (anclado a la posición exacta del zombie; evita bucles en muebles dobles como sofá + mesa!)
let navBfsBudget = 4;
function findLocalNavPath(sx, sy, tx, ty, r, floor = 0) {
  const cell = 36;
  const key = (ix, iy) => `${ix},${iy}`;
  const q = [{ ix: 0, iy: 0 }];
  const parent = new Map([["0,0", null]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  let bestNode = null;
  let bestD = Math.hypot(tx - sx, ty - sy);
  let iter = 0;

  while (q.length > 0 && iter < 180) {
    iter++;
    const cur = q.shift();
    const wx = sx + cur.ix * cell;
    const wy = sy + cur.iy * cell;
    const dGoal = Math.hypot(tx - wx, ty - wy);
    if (dGoal < bestD) { bestD = dGoal; bestNode = cur; }
    if (dGoal <= cell * 0.9) { bestNode = cur; break; }

    for (let i = 0; i < 8; i++) {
      const nix = cur.ix + dirs[i][0];
      const niy = cur.iy + dirs[i][1];
      if (Math.abs(nix) > 10 || Math.abs(niy) > 10) continue;
      const nk = key(nix, niy);
      if (parent.has(nk)) continue;
      const nwx = sx + nix * cell;
      const nwy = sy + niy * cell;
      if (pointHitsWorld(nwx, nwy, r, true, floor)) continue;
      // No cortar esquinas en diagonal a través de muebles o paredes
      if (i >= 4 && (pointHitsWorld(nwx, wy, r, true, floor) || pointHitsWorld(wx, nwy, r, true, floor))) continue;
      parent.set(nk, cur);
      q.push({ ix: nix, iy: niy });
    }
  }
  if (!bestNode || (bestNode.ix === 0 && bestNode.iy === 0)) return null;
  const path = [];
  let c = bestNode;
  while (c) {
    path.push({ x: sx + c.ix * cell, y: sy + c.iy * cell });
    c = parent.get(key(c.ix, c.iy));
  }
  path.reverse();
  return path.length > 1 ? path.slice(1) : null;
}

// Navegación suave para zombies y Coloso con rodeo BFS real de barreras/mostradores y control de atasco
function moveZombieToward(z, tx, ty, spd, dt, r, stopDist = 10) {
  const dx = tx - z.x, dy = ty - z.y, d = Math.hypot(dx, dy);
  if (d <= stopDist) {
    z.stuckTime = 0;
    z.navPath = null;
    z.navPathTimer = 0;
    z.dir = angleToDir8(Math.atan2(dy, dx));
    return false;
  }
  const fl = z.floor || 0;
  let steerX = tx, steerY = ty;
  let steerStop = stopDist;

  const directBlocked = d > stopDist + 14 && !!findBlockingObstacle(z.x, z.y, tx, ty, r, fl);
  if (!directBlocked) {
    z.navPath = null;
    z.navPathTimer = 0;
  } else {
    if (z.navPathTimer > 0) z.navPathTimer -= dt;
    if (z.navPath && z.navPath.length) {
      while (z.navPath.length && Math.hypot(z.navPath[0].x - z.x, z.navPath[0].y - z.y) < 16) z.navPath.shift();
    }
    const targetMovedFar = Math.hypot((z.navGoalX ?? tx) - tx, (z.navGoalY ?? ty) - ty) > 64;
    if ((!z.navPath || !z.navPath.length || z.navPathTimer <= 0 || targetMovedFar) && navBfsBudget > 0) {
      navBfsBudget--;
      const found = findLocalNavPath(z.x, z.y, tx, ty, r, fl);
      z.navPath = found;
      z.navGoalX = tx; z.navGoalY = ty;
      z.navPathTimer = found ? 0.95 : 0.45;
    }
    if (z.navPath && z.navPath.length) {
      steerX = z.navPath[0].x;
      steerY = z.navPath[0].y;
      steerStop = 4;
    }
  }

  const sdx = steerX - z.x, sdy = steerY - z.y;
  const sd = Math.hypot(sdx, sdy);
  const baseAng = Math.atan2(sdy, sdx);
  const step = Math.min(spd * dt, Math.max(0, sd - steerStop));
  const startX = z.x, startY = z.y;

  if (step > 0.05) {
    moveWithCollision(z, Math.cos(baseAng) * step, Math.sin(baseAng) * step, r);
  }
  let moved = Math.hypot(z.x - startX, z.y - startY);

  // Comprobar desplazamiento REAL (evita falso positivo de 0.08px caminando contra una barrera!)
  if (moved < step * 0.50) {
    z.x = startX; z.y = startY;
    if (!z.slideSign) z.slideSign = ((String(z.uid || "").charCodeAt(2) || Math.floor(z.x)) & 1) === 0 ? 1 : -1;
    if ((z.steerHold || 0) > 0) z.steerHold -= dt;
    const s = z.slideSign;
    const probes = [0.78 * s, -0.78 * s, 1.38 * s, -1.38 * s, 1.88 * s, -1.88 * s];
    for (let pi = 0; pi < probes.length; pi++) {
      const ang = baseAng + probes[pi];
      if (moveWithCollision(z, Math.cos(ang) * step * 0.94, Math.sin(ang) * step * 0.94, r)) {
        const tryMoved = Math.hypot(z.x - startX, z.y - startY);
        if (tryMoved >= step * 0.35) {
          if (pi === 1 || pi === 3 || pi === 5) {
            if ((z.steerHold || 0) <= 0) { z.slideSign = -s; z.steerHold = 0.7; }
          } else {
            z.steerHold = 0.45;
          }
          moved = tryMoved;
          z.dir = angleToDir8(ang);
          break;
        }
        z.x = startX; z.y = startY;
      }
    }
    if (moved < step * 0.35) {
      z.dir = angleToDir8(baseAng);
    }
  } else {
    z.dir = angleToDir8(baseAng);
  }

  if (moved < step * 0.25 && d > stopDist + 6) z.stuckTime = (z.stuckTime || 0) + dt;
  else z.stuckTime = Math.max(0, (z.stuckTime || 0) - dt * 2.5);
  return moved > 0.25;
}

// Separación dura zombie-zombie y zombie-jugador (evita que se enganchen o apilen encima del jugador en móvil!)
function separateZombiesAndPlayer(playerActive) {
  for (let i = 0; i < zombies.length; i++) {
    const a = zombies[i];
    if (a.state === "entering_window") continue;
    const ca = ZOMBIE_TYPES[a.type];
    const fa = a.floor || 0;
    // Separación zombie <-> zombie
    for (let j = i + 1; j < zombies.length; j++) {
      const b = zombies[j];
      if (b.state === "entering_window" || (b.floor || 0) !== fa) continue;
      const cb = ZOMBIE_TYPES[b.type];
      const dx = b.x - a.x, dy = b.y - a.y;
      const minD = ca.radius + cb.radius - 2;
      const dist = Math.hypot(dx, dy);
      if (dist < minD) {
        const ang = dist > 0.01 ? Math.atan2(dy, dx) : (i * 2.39996);
        const push = (minD - dist) * 0.5;
        moveWithCollision(a, -Math.cos(ang) * push, -Math.sin(ang) * push, ca.radius);
        moveWithCollision(b, Math.cos(ang) * push, Math.sin(ang) * push, cb.radius);
      }
    }
    // Separación dura zombie <-> jugador local (nunca se montan encima!)
    if (playerActive && (gameMode !== "rounds" || fa === (player.floor || 0))) {
      const dx = a.x - player.x, dy = a.y - player.y;
      const minD = ca.radius + PLAYER_R + 2;
      const dist = Math.hypot(dx, dy);
      if (dist < minD) {
        const ang = dist > 0.01 ? Math.atan2(dy, dx) : Math.atan2(Math.sin(player.aimAngle), Math.cos(player.aimAngle));
        const push = (minD - dist) + 1;
        if (!moveWithCollision(a, Math.cos(ang) * push, Math.sin(ang) * push, ca.radius)) {
          moveWithCollision(a, -Math.sin(ang) * push, Math.cos(ang) * push, ca.radius);
        }
      }
    }
  }
}

// ---- CICLO DE DÍA Y NOCHE (5 MINUTOS · EN MULTIJUGADOR SIEMPRE ES DE NOCHE) ----
function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}
function getCycleState() {
  if (gameMode === "rounds") {
    return {
      progress: 0.75,
      hour: 0,
      clockStr: "00:00",
      nightFactor: 1,
      duskWarm: 0,
      phaseKey: "night",
      label: "NOCHE",
      icon: "🌙",
      isNight: true,
      speedMult: 1.34,
      atkCdMult: 0.78,
      dmgMult: 1.15,
      detectDist: 290,
      wakeDist: 126,
      alertHold: 7.2,
      soloCap: 132,
      soloMaxSpecials: 10,
      soloSpecialChance: 0.28,
      soloSpawnInterval: 1.4
    };
  }
  const wrapped = ((dayTime % DAY_CYCLE_DURATION) + DAY_CYCLE_DURATION) % DAY_CYCLE_DURATION;
  const p = wrapped / DAY_CYCLE_DURATION;          // 0..1 (0 = 06:00, 0.5 = 18:00, 0.75 = 00:00)
  const hour = (6 + p * 24) % 24;
  const hh = Math.floor(hour);
  const mm = Math.floor((hour - hh) * 60);
  const clockStr = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;

  let nightFactor = 0;
  let duskWarm = 0;
  let phaseKey = "day";
  let label = "DÍA";
  let icon = "☀";

  if (hour >= 8 && hour < 17.5) {
    nightFactor = 0;
    phaseKey = "day"; label = "DÍA"; icon = "☀";
  } else if (hour >= 17.5 && hour < 20) {
    const t = (hour - 17.5) / 2.5;
    nightFactor = smoothstep01(t);
    duskWarm = Math.sin(t * Math.PI);
    phaseKey = "dusk"; label = "ATARDECER"; icon = "🌇";
  } else if (hour >= 20 || hour < 4.5) {
    nightFactor = 1;
    phaseKey = "night"; label = "NOCHE"; icon = "🌙";
  } else if (hour >= 4.5 && hour < 6) {
    const t = (hour - 4.5) / 1.5;
    nightFactor = 1 - 0.5 * smoothstep01(t);
    duskWarm = 0.55 * t;
    phaseKey = "dawn"; label = "AMANECER"; icon = "🌅";
  } else {
    const t = (hour - 6) / 2;
    nightFactor = 0.5 * (1 - smoothstep01(t));
    duskWarm = 0.65 * (1 - t);
    phaseKey = "dawn"; label = "AMANECER"; icon = "🌅";
  }

  return {
    progress: p,
    hour,
    clockStr,
    nightFactor,
    duskWarm,
    phaseKey,
    label,
    icon,
    isNight: nightFactor >= 0.65,
    speedMult: 0.72 + nightFactor * 0.62,       // Día: 0.72x · Noche: 1.34x
    atkCdMult: 1.22 - nightFactor * 0.44,       // Día: más lentos al golpear · Noche: más agresivos
    dmgMult: 0.90 + nightFactor * 0.25,         // Día: 0.90x · Noche: 1.15x
    detectDist: 145 + nightFactor * 145,        // Día: 145px · Noche: 290px
    wakeDist: 66 + nightFactor * 60,            // Día: 66px · Noche: 126px
    alertHold: 3.8 + nightFactor * 3.4,         // Día: 3.8s · Noche: 7.2s
    soloCap: Math.round(68 + nightFactor * 64), // Día: 68 · Noche: 132
    soloMaxSpecials: Math.round(2 + nightFactor * 8), // Día: 2 · Noche: 10
    soloSpecialChance: 0.05 + nightFactor * 0.19,     // Día: 5% · Noche: 24% (más zombies normales!)
    soloSpawnInterval: 3.4 - nightFactor * 2.2        // Día: 3.4s · Noche: 1.2s
  };
}
function syncTimeHUD() {
  if (!elTimePill) return;
  const c = getCycleState();
  if (gameMode === "rounds") {
    elTimePill.textContent = "🌙 NOCHE · HOSTIL";
    elTimePill.className = "az-time-pill night";
    elTimePill.title = "En multijugador siempre es de noche: enemigos más hostiles";
    return;
  }
  elTimePill.textContent = `${c.icon} ${c.clockStr} · ${c.label}`;
  elTimePill.className = `az-time-pill ${c.phaseKey}`;
  const remainSec = Math.round(DAY_CYCLE_DURATION - (((dayTime % DAY_CYCLE_DURATION) + DAY_CYCLE_DURATION) % DAY_CYCLE_DURATION));
  elTimePill.title = `Ciclo día/noche (12 min) · Próximo amanecer en ${Math.floor(remainSec / 60)}:${String(remainSec % 60).padStart(2, "0")}`;
}

// ---- VISIBILIDAD EN CONO + POLÍGONO 2D DARKWOOD + PATIO SOLEADO ----
function collectLightingGeometry(ox, oy, maxRange) {
  const minX = ox - maxRange, minY = oy - maxRange;
  const maxX = ox + maxRange, maxY = oy + maxRange;
  const walls = [];
  const openings = [];
  const placed = []; // segmentos ya ubicados en el mundo (Miraflores)

  if (gameMode === "rounds" && roundsHouse) {
    const fl = player.floor || 0;
    const baseWalls = getRoundWalls(fl);
    for (let i = 0; i < baseWalls.length; i++) {
      const wl = baseWalls[i];
      if (wl.x <= maxX && wl.x + wl.w >= minX && wl.y <= maxY && wl.y + wl.h >= minY) {
        walls.push({ x: wl.x, y: wl.y, w: wl.w, h: wl.h, isOccluder: true });
      }
    }
    const doors = roundsHouse.doors || [];
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      if ((d.floor || 0) !== fl) continue;
      if (d.x > maxX || d.x + d.w < minX || d.y > maxY || d.y + d.h < minY) continue;
      if (!d.open && !d.broken) walls.push({ x: d.x, y: d.y, w: d.w, h: d.h, isOccluder: true });
      else openings.push(d);
    }
    const wins = roundsHouse.windows || [];
    for (let i = 0; i < wins.length; i++) {
      const wn = wins[i];
      if ((wn.floor || 0) !== fl) continue;
      if (wn.x <= maxX && wn.x + wn.w >= minX && wn.y <= maxY && wn.y + wn.h >= minY) openings.push(wn);
    }
  } else {
    // Cada casa se recorta en su propio marco y sus segmentos vuelven rotados al mundo
    for (const i of houseIndexesIn(minX, minY, maxX, maxY)) {
      const b = buildings[i], shut = [], open = [];
      b.doors.forEach((d) => (d.open || d.broken ? open : shut).push(d));
      const p = toLocal(b.o, ox, oy);
      buildCulledOccluders(p.x, p.y, maxRange * 1.42, b.walls.concat(shut), open.concat(b.windows, b.breaches)).forEach((s) => {
        const q = toWorld(b.o, s.ax, s.ay), e = toWorld(b.o, s.bx, s.by);
        placed.push({ ax: q.x, ay: q.y, bx: e.x, by: e.y, isOccluder: true });
      });
    }
    collectSolidOccluders(ox, oy, maxRange, placed);
    // Troncos de árboles grandes del malecón: proyectan sombras reales estilo Darkwood!
    for (let i = 0; i < PARK_TREES.length; i++) {
      const tr = PARK_TREES[i];
      if (!tr.big) continue;
      if (tr.x < minX - 18 || tr.x > maxX + 18 || tr.y < minY - 18 || tr.y > maxY + 18) continue;
      walls.push({ x: tr.x - 10, y: tr.y - 12, w: 20, h: 18, isOccluder: true });
    }
  }

  return buildCulledOccluders(ox, oy, maxRange, walls, openings).concat(placed);
}
function getBaseConeRange() {
  const base = gameMode === "rounds" ? 470 : BASE_CONE_RANGE + 50;
  return player.injuries.head ? base * 0.78 : base;
}
function getConeRange() {
  const base = getBaseConeRange();
  return base * (1.0 + adsProgress * 1.6); // +30% más de visión en mira (2.0x -> 2.6x)
}
function getConeHalfAngle() {
  return CONE_HALF_ANGLE + (ADS_CONE_HALF_ANGLE - CONE_HALF_ANGLE) * adsProgress;
}
function isInPatio(wx, wy) {
  return gameMode === "rounds" && roundsHouse && roundsHouse.mapId === "mansion" &&
    wx >= PATIO_RECT.x && wx <= PATIO_RECT.x + PATIO_RECT.w && wy >= PATIO_RECT.y && wy <= PATIO_RECT.y + PATIO_RECT.h;
}
function isPointInOpeningCone(wx, wy, op, maxD = 260, pad = 20) {
  if (op.o) { const p = toLocal(op.o, wx, wy); wx = p.x; wy = p.y; }
  const cx = op.x + op.w / 2, cy = op.y + op.h / 2;
  const dx = wx - cx, dy = wy - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxD + pad) return false;
  if (dist <= 36 + pad) return true;
  const nx = op.nx ?? (op.side === "west" ? -1 : (op.side === "east" ? 1 : 0));
  const ny = op.ny ?? (op.side === "north" ? -1 : (op.side === "south" ? 1 : 0));
  if (nx === 0 && ny === 0) return false;
  const dot = (dx / dist) * nx + (dy / dist) * ny;
  return dot >= 0.42; // Cono de ~65° hacia afuera por la ventana/puerta/brecha!
}
function isExteriorVisibleFromBuilding(b, wx, wy, pad = 20) {
  if (!b) return true;
  const loc = toLocal(b.o, wx, wy);
  if (loc.x >= b.x - pad && loc.x <= b.x + b.w + pad && loc.y >= b.y - pad && loc.y <= b.y + b.h + pad) return true;
  if (b.windows) {
    for (let i = 0; i < b.windows.length; i++) if (isPointInOpeningCone(wx, wy, b.windows[i], 250, pad)) return true;
  }
  if (b.doors) {
    for (let i = 0; i < b.doors.length; i++) {
      const d = b.doors[i];
      if ((d.open || d.broken) && isPointInOpeningCone(wx, wy, d, 210, pad)) return true;
    }
  }
  if (b.breaches) {
    for (let i = 0; i < b.breaches.length; i++) if (isPointInOpeningCone(wx, wy, b.breaches[i], 240, pad)) return true;
  }
  return false;
}
function isPointInVision(wx, wy, pad = 20) {
  if (gameMode === "rounds" && player.dead) return Math.hypot(wx - player.x, wy - player.y) <= 440;
  if (gameMode === "rounds" && player.downed) return Math.hypot(wx - player.x, wy - player.y) <= 190;
  const ads = isAimingADS();
  if (adsProgress < 0.35 && isInPatio(wx, wy)) return true;
  const ox = player.x, oy = player.y - 24;
  const dx = wx - ox, dy = wy - oy;
  const dist = Math.hypot(dx, dy);
  const cycle = getCycleState();
  // En modo mira (ADS) todo lo que está fuera del cono es prácticamente invisible estilo Darkwood!
  const baseAmbient = gameMode === "rounds"
    ? (150 + (1 - cycle.nightFactor) * 140)
    : (FEET_LIGHT_R + (1 - cycle.nightFactor) * 420);
  const ambientR = baseAmbient + (46 - baseAmbient) * adsProgress;
  const conePad = 0.10 + (0.025 - 0.10) * adsProgress;
  const inRange = dist <= ambientR + (ads ? Math.min(pad, 12) : pad) ||
    (dist <= getConeRange() + pad && Math.abs(angleDiff(Math.atan2(dy, dx), player.aimAngle)) <= getConeHalfAngle() + conePad);
  if (!inRange) return false;
  if (gameMode === "solo" && player.insideBuilding && !isExteriorVisibleFromBuilding(player.insideBuilding, wx, wy, pad)) return false;
  // Bloquear visión detrás de paredes sólidas usando los oclusores ya cacheados!
  if (dist > 34 && lastLightOccluders && lastLightOccluders.length > 0 && !hasLightLineOfSight(ox, oy, wx, wy, lastLightOccluders)) {
    return false;
  }
  return true;
}
// Auto-ataque en modo Joystick: detecta enemigos en línea de tiro O a quemarropa (evita zombies pegados sin disparar!)
function hasZombieInSightline() {
  const maxR = getConeRange() + 30;
  const ox = player.x + Math.cos(player.aimAngle) * 16;
  const oy = player.y - 34 + Math.sin(player.aimAngle) * 10;
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (z.hp <= 0 || (gameMode === "rounds" && (z.floor || 0) !== (player.floor || 0)) || !isPointInVision(z.x, z.y, 16)) continue;
    const cfgZ = ZOMBIE_TYPES[z.type];
    const pDist = Math.hypot(z.x - player.x, z.y - player.y);
    if (pDist <= cfgZ.radius + PLAYER_R + 28) {
      if (Math.abs(angleDiff(Math.atan2(z.y - player.y, z.x - player.x), player.aimAngle)) <= 0.72 || pDist <= cfgZ.radius + PLAYER_R + 12) return true;
    }
    const dx = z.x - ox, dy = (z.y - (z.state === "sleeping" ? 14 : 36)) - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) continue;
    if (Math.abs(angleDiff(Math.atan2(dy, dx), player.aimAngle)) > 0.28) continue;
    // Verificar línea de visión despejada (sin paredes/puertas cerradas)
    let blocked = false;
    const ux = dx / Math.max(1, dist), uy = dy / Math.max(1, dist);
    for (let d = 14; d < dist - 14; d += 18) {
      const px = ox + ux * d, py = oy + uy * d + 14;
      if (gameMode === "rounds") {
        const fl = player.floor || 0;
        const walls = getRoundWalls(fl);
        for (let wi = 0; wi < walls.length; wi++) if (rectHitsCircle(walls[wi], px, py, 2)) { blocked = true; break; }
        if (!blocked) for (let di = 0; di < roundsHouse.doors.length; di++) {
          const dr = roundsHouse.doors[di];
          if ((dr.floor || 0) === fl && !dr.open && rectHitsCircle(dr, px, py, 2)) { blocked = true; break; }
        }
      } else {
        blocked = !!sightBlockAt(px, py);
      }
      if (blocked) break;
    }
    if (!blocked) return true;
  }
  return false;
}
// En modo Solo con Joystick (sin botón de disparo manual), permite disparar a puertas cerradas con llave para derribarlas
function hasLockedDoorInSightline() {
  if (gameMode !== "solo" || isSoloMelee() || !buildings || !buildings.length) return false;
  const maxR = Math.min(getConeRange() + 30, 320);
  const ox = player.x + Math.cos(player.aimAngle) * 16;
  const oy = player.y - 40 + Math.sin(player.aimAngle) * 10;
  const offsets = [0, -0.08, 0.08];
  for (let oi = 0; oi < offsets.length; oi++) {
    const ang = player.aimAngle + offsets[oi];
    const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let d = 8; d <= maxR; d += 8) {
      const hit = sightBlockAt(ox + dx * d, oy + dy * d + 14, 2, 3);
      if (hit && hit.locked) return true;
      if (hit) break;
    }
  }
  return false;
}
function alertZombiesByNoise(x, y, radius) {
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (Math.hypot(z.x - x, z.y - y) <= radius) {
      if (z.state === "sleeping" || z.state === "wandering" || z.state === "dispersing") {
        z.state = "alerted"; z.targetX = x; z.targetY = y; z.alertHold = 5 + Math.random() * 3;
      } else if (z.state === "alerted") {
        z.targetX = x; z.targetY = y; z.alertHold = 5.5;
      }
    }
  }
}
function emitNoise(x, y, radius, label = "") {
  noiseRings.push({ x, y, r: 10, maxR: radius, life: 0.55 });
  if (gameMode === "solo") {
    if (isMpHost()) alertZombiesByNoise(x, y, radius);
    else coopSend({ ev: "c_noise", x: Math.round(x), y: Math.round(y), r: Math.round(radius) });
  }
  if (label && radius >= 260) showSpecialAlert(label);
}

// ---- BANNER ROMANO EN FUEGO ----
function triggerRoundBanner(num) {
  const roman = toRoman(num);
  if (elRoundCornerNum) elRoundCornerNum.textContent = roman;
  if (elRoundBanner && elRoundBannerTxt) {
    elRoundBannerTxt.textContent = roman;
    elRoundBanner.classList.remove("hidden", "animate");
    void elRoundBanner.offsetWidth;
    elRoundBanner.classList.add("animate");
    setTimeout(() => {
      if (elRoundBanner) elRoundBanner.classList.remove("animate");
      if (elRoundBanner) elRoundBanner.classList.add("hidden");
    }, 3150);
  }
  // Chispas de fuego en el centro de pantalla
  for (let i = 0; i < 24; i++) {
    particles.push({
      x: camX + VIEW_W / 2 + (Math.random() - 0.5) * 140,
      y: camY + VIEW_H * 0.44 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 90,
      vy: -60 - Math.random() * 90,
      g: -30, life: 0.7 + Math.random() * 0.5,
      color: i % 3 === 0 ? "#fff3b0" : (i % 2 === 0 ? "#ff6d00" : "#e85d04"),
      size: 3
    });
  }
}

// ---- SPAWN SOLO MIRAFLORES (ESCALADO POR DÍA / NOCHE) ----
function pickRareType(cycle = getCycleState()) {
  if (gameMode === "solo" && !story.armed) return "normal"; // Los especiales llegan cuando ya hay con qué defenderse
  const specs = zombies.filter((z) => ZOMBIE_TYPES[z.type].isSpecial).length;
  if (specs >= cycle.soloMaxSpecials) return "normal";
  if (Math.random() >= cycle.soloSpecialChance) return "normal";
  const r = Math.random();
  if (r < 0.36) return "crawler";
  if (r < 0.66) return "horned";
  if (r < 0.86) return "flayed";
  return "hulk";
}
function createSoloZombie(type, x, y, cycle) {
  const cfg = ZOMBIE_TYPES[type];
  const isRunner = type === "normal" && Math.random() < (0.12 + cycle.nightFactor * 0.34);
  const sleepChance = 0.68 - cycle.nightFactor * 0.36; // De día duermen más; de noche patrullan y cazan
  return {
    uid: nextZombieUid++,
    type, x, y, hp: cfg.hp, maxHp: cfg.hp,
    speed: (cfg.speed[0] + Math.random() * (cfg.speed[1] - cfg.speed[0])) * (isRunner ? 1.62 : 1),
    isRunner,
    dir: DIRS_8[Math.floor(Math.random() * 8)],
    state: (type === "normal" && Math.random() < sleepChance) ? "sleeping" : (cycle.isNight && Math.random() < 0.25 ? "alerted" : "wandering"),
    targetX: cycle.isNight ? player.x + (Math.random() - 0.5) * 260 : x,
    targetY: cycle.isNight ? player.y + (Math.random() - 0.5) * 260 : y,
    wanderTimer: 1 + Math.random() * 3, alertHold: cycle.isNight ? 4 : 0,
    walkTime: Math.random() * 4, lastStepIdx: -1, attackTimer: 0, hitFlash: 0, atkCd: 0, alertedCue: false
  };
}
// Antes del primer encuentro el malecón está vacío, y el Kennedy hasta hablar con el policía
const soloCapNow = (cycle) => Math.round(cycle.soloCap * (story.armed ? 1 : 0.4));
const spawnAllowed = (x, y) => (story.lesson >= 5 || Math.hypot(x - MALECON_SPAWN.x, y - MALECON_SPAWN.y) > 2400)
  && (story.armed || Math.hypot(x - PARQUE_KENNEDY.x, y - PARQUE_KENNEDY.y) > 1500);
let recycleTimer = 0;
const ZOMBIE_RING = 3600; // Radio poblado alrededor de los jugadores (px)
// Trae de vuelta, fuera de la vista, a un infectado que quedó demasiado atrás
function recycleFarZombie(cycle) {
  const team = [player, ...Object.values(remotePeers)];
  const far = zombies.find((z) => !z.guard && team.every((p) => Math.hypot(z.x - p.x, z.y - p.y) > ZOMBIE_RING * 1.25));
  if (!far) return;
  const near = team[Math.floor(Math.random() * team.length)];
  for (let tries = 0; tries < 8; tries++) {
    const ang = Math.random() * Math.PI * 2, dist = 1300 + Math.random() * (ZOMBIE_RING - 1300);
    const x = near.x + Math.cos(ang) * dist, y = near.y + Math.sin(ang) * dist;
    if (team.some((p) => Math.hypot(p.x - x, p.y - y) < 1200) || !spawnAllowed(x, y) || pointHitsWorld(x, y, 24)) continue;
    zombies[zombies.indexOf(far)] = createSoloZombie(far.type, x, y, cycle);
    return;
  }
}
function populateInitialZombies() {
  const cycle = getCycleState();
  zombies = [];
  let tries = 0;
  const initialCap = soloCapNow(cycle);
  while (zombies.length < initialCap && tries < 1600) {
    tries++;
    // La ciudad real es enorme: los infectados pueblan el radio cercano y se renuevan al avanzar
    const ang = Math.random() * Math.PI * 2, dist = Math.sqrt(0.045 + Math.random() * 0.955) * ZOMBIE_RING;
    const x = player.x + Math.cos(ang) * dist, y = player.y + Math.sin(ang) * dist;
    if (!spawnAllowed(x, y) || pointHitsWorld(x, y, 22)) continue;
    const type = zombies.length < 36 ? "normal" : pickRareType(cycle);
    zombies.push(createSoloZombie(type, x, y, cycle));
  }
}
function spawnSoloZombieNearEdge(cycle) {
  // En pareja, aparecen alrededor de cualquiera de los dos
  const team = [player, ...Object.values(remotePeers)];
  const near = team[Math.floor(Math.random() * team.length)];
  for (let tries = 0; tries < 24; tries++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 460 + Math.random() * 280;
    const x = Math.max(120, Math.min(WORLD_W - 120, near.x + Math.cos(ang) * dist));
    const y = Math.max(120, Math.min(WORLD_H - 120, near.y + Math.sin(ang) * dist));
    if (isPointInVision(x, y, 48)) continue;
    if (!spawnAllowed(x, y) || team.some((p) => Math.hypot(p.x - x, p.y - y) < 440)) continue;
    if (pointHitsWorld(x, y, 22)) continue;
    const type = pickRareType(cycle);
    zombies.push(createSoloZombie(type, x, y, cycle));
    return true;
  }
  return false;
}

// ---- RONDAS (LA MANSIÓN 8 ZONAS / CENTRO COMERCIAL 2 PISOS) ----
function getRoundsSpawnPoints() {
  if (roundsHouse && roundsHouse.mapId === "mall") {
    const activeFloors = new Set([player.floor || 0, ...Object.values(remotePeers).map((p) => p.floor || 0)]);
    const matching = (roundsHouse.spawns || []).filter((s) => activeFloors.has(s.floor || 0));
    return matching.length > 0 ? matching : (roundsHouse.spawns || [{ x: 1200, y: 1400, floor: 0 }]);
  }
  const pts = [
    { x: 880, y: 610, floor: 0 }, { x: 1380, y: 610, floor: 0 },
    { x: 880, y: 1410, floor: 0 }, { x: 1380, y: 1410, floor: 0 }
  ];
  const byId = Object.fromEntries(roundsHouse.doors.map((d) => [d.id, d]));
  if (byId.d_biblio?.open) pts.push({ x: 180, y: 620, floor: 0 }, { x: 180, y: 1380, floor: 0 });
  if (byId.d_garaje?.open) pts.push({ x: 2120, y: 620, floor: 0 }, { x: 2120, y: 1380, floor: 0 });
  if (byId.d_lab?.open) pts.push({ x: 220, y: 110, floor: 0 }, { x: 650, y: 110, floor: 0 });
  if (byId.d_cocina?.open) pts.push({ x: 1650, y: 110, floor: 0 }, { x: 2100, y: 410, floor: 0 });
  if (byId.d_pat_lab?.open || byId.d_pat_coc?.open) pts.push({ x: 1140, y: 120, floor: 0 }, { x: 1140, y: 430, floor: 0 });
  if (byId.d_comedor?.open) pts.push({ x: 2840, y: 160, floor: 0 }, { x: 2440, y: 410, floor: 0 });
  if (byId.d_bodega?.open || byId.d_com_bod?.open) pts.push({ x: 2860, y: 1320, floor: 0 }, { x: 2420, y: 660, floor: 0 });
  return pts;
}
function roundsDifficulty() { return DIFFICULTIES[roundsLobby?.difficulty] || DIFFICULTIES.normal; }
function queueRound(n) {
  roundNum = n;
  if (gameMode === "rounds" && player.dead) respawnLocalForNextRound();
  spawnQueue = [];
  const totalPlayers = Math.max(1, Object.keys(remotePeers).length + 1);
  const normalCount = Math.max(6, Math.round((5 + n * 3 + (totalPlayers - 1) * 3) * roundsDifficulty().count));
  for (let i = 0; i < normalCount; i++) spawnQueue.push("normal");
  // ¡Rondas 1 y 2 SOLO zombies normales y NINGUNO corre! Especiales entran gradualmente desde la ronda 3.
  const specTypes = ["crawler", "horned", "flayed"];
  const specialCount = n <= 2
    ? 0
    : (n === 3 ? 1 : (n === 4 ? 2 : Math.min(8, Math.floor((n - 2) * 1.15) + Math.floor((totalPlayers - 1) / 2))));
  for (let i = 0; i < specialCount; i++) spawnQueue.push(specTypes[i % specTypes.length]);
  // ¡Desde la Ronda 5 en adelante aparecen Demonios Erráticos (2x velocidad, mitad de vida)!
  const demonCount = n >= 5 ? Math.min(10, 2 + (n - 5) * 2 + Math.floor((totalPlayers - 1) / 2)) : 0;
  for (let i = 0; i < demonCount; i++) spawnQueue.push("demon");
  const colossusCount = (n % 4 === 0) ? Math.floor(n / 4) : 0;
  for (let i = 0; i < colossusCount; i++) spawnQueue.push("hulk");
  if (n > 1) player.grenades = Math.min(4, (player.grenades || 0) + 1);
  const hasBoss = n >= 10 && n % 10 === 0;
  if (hasBoss) spawnQueue.push("boss");
  for (let i = spawnQueue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [spawnQueue[i], spawnQueue[j]] = [spawnQueue[j], spawnQueue[i]];
  }
  // ¡Breve pausa inicial antes de que empiecen a entrar por las ventanas!
  spawnTick = n === 1 ? 1.8 : 1.5;
  playRoundBellAndHum();
  triggerRoundBanner(n);
  if (hasBoss) showSpecialAlert("⚠ ¡ALERTA DE BOSS: COLOSO MUTADO!", 4.5);
  else if (colossusCount > 0) showSpecialAlert(`¡${colossusCount} COLOSO${colossusCount > 1 ? "S" : ""}!`);
  else if (n === 5) showSpecialAlert("¡NUEVO MUTANTE: DEMONIO ERRÁTICO!", 3.2);
  if (lobby && lobby.inRoom && isMpHost()) {
    lobby.sendGamePacket({ ev: "round_start", round: n, colossusCount, hasBoss });
  }
  syncHUD();
}
function getUnlockedRoundsRooms() {
  const unlockedRooms = new Set();
  if (!roundsHouse) return unlockedRooms;
  const links = roundsHouse.doorLinks || {};
  const openDoors = (roundsHouse.doors || []).filter((d) => d.open && links[d.id]);
  const seeds = roundsHouse.mapId === "mall"
    ? ["plaza", "gallery2", "arcade", "elec"]
    : ["central"];
  const queue = [...seeds];
  seeds.forEach((s) => unlockedRooms.add(s));
  while (queue.length > 0) {
    const cur = queue.shift();
    for (let i = 0; i < openDoors.length; i++) {
      const pair = links[openDoors[i].id];
      if (!pair) continue;
      const [a, b] = pair;
      const nxt = a === cur ? b : (b === cur ? a : null);
      if (nxt && !unlockedRooms.has(nxt)) {
        unlockedRooms.add(nxt);
        queue.push(nxt);
      }
    }
  }
  return unlockedRooms;
}
function spawnRoundZombie(type) {
  const cfg = ZOMBIE_TYPES[type];
  const diff = roundsDifficulty();
  const hpMult = (1 + (roundNum - 1) * 0.35) * diff.hp;
  const normalMaxHp = Math.ceil(ZOMBIE_TYPES.normal.hp * hpMult);
  // Demonio Errático: MITAD de vida que un zombie normal y SIEMPRE corre al DOBLE de velocidad!
  const maxHp = type === "demon"
    ? Math.max(1, Math.ceil(normalMaxHp * 0.5))
    : Math.ceil(cfg.hp * hpMult);
  // ¡Rondas 1 y 2: NINGUNO corre! Rondas 3–5: pocos corren. Después de la ronda 5 (R6+): TODOS corren.
  const runnerChance = roundNum <= 2 ? 0 : (roundNum > 5 ? 1.0 : ([0, 0, 0.14, 0.22, 0.30][roundNum - 1] ?? 0.30));
  const isRunner = type === "demon" ? true : (Math.random() < runnerChance * diff.run);
  // ¡Velocidad discreta: SOLO caminan o corren!
  const fixedSpeed = type === "demon" ? (ZOMBIE_TYPES.normal.mpRun * 2) : (isRunner ? (cfg.mpRun || 112) : (cfg.mpWalk || 50));
  if (type === "boss") {
    azAudio.playColossusSpawn();
    shake = Math.max(shake, 12);
    showSpecialAlert("⚠ ¡ALERTA DE BOSS: COLOSO MUTADO!", 4.5);
    if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "boss_spawn" });
  }

  // SOLO habitaciones desbloqueadas y las ventanas exteriores más cercanas a jugadores activos!
  const allWins = (roundsHouse && roundsHouse.windows) ? roundsHouse.windows : [];
  const unlockedRooms = getUnlockedRoundsRooms();
  const activePlayers = [player, ...Object.values(remotePeers).filter((p) => !p.dead)].filter((p) => p && !p.dead);
  const refPlayers = activePlayers.length > 0 ? activePlayers : [player];
  const activeFloors = new Set(refPlayers.map((p) => p.floor || 0));

  let winPool = allWins.filter((w) => (!w.room || unlockedRooms.has(w.room)) && activeFloors.has(w.floor || 0));
  if (!winPool.length) winPool = allWins.filter((w) => !w.room || unlockedRooms.has(w.room));
  if (!winPool.length) winPool = allWins;

  if (winPool.length > 0) {
    // Ordenar por distancia mínima a cualquiera de los jugadores activos y elegir entre las más cercanas
    const scored = winPool.map((w) => {
      let bestD = Infinity;
      for (let i = 0; i < refPlayers.length; i++) {
        const rp = refPlayers[i];
        const floorPen = ((w.floor || 0) === (rp.floor || 0)) ? 0 : 900;
        const d = Math.hypot(w.inX - rp.x, w.inY - rp.y) + floorPen;
        if (d < bestD) bestD = d;
      }
      return { w, d: bestD };
    }).sort((a, b) => a.d - b.d);
    const pickCount = Math.min(scored.length, Math.max(2, Math.min(4, activePlayers.length + 1)));
    const wn = scored[Math.floor(Math.random() * pickCount)].w;
    const entryAng = Math.atan2(wn.inY - wn.outY, wn.inX - wn.outX);
    zombies.push({
      uid: `z_${nextZombieUid++}`,
      type,
      x: wn.outX,
      y: wn.outY,
      floor: wn.floor || 0,
      hp: maxHp, maxHp,
      speed: fixedSpeed,
      isRunner,
      dir: angleToDir8(entryAng),
      state: "entering_window",
      winStartX: wn.outX, winStartY: wn.outY,
      winEndX: wn.inX, winEndY: wn.inY,
      winMidX: wn.x + wn.w / 2, winMidY: wn.y + wn.h / 2,
      entryProg: 0,
      entryDur: type === "boss" ? 2.6 : (type === "hulk" ? 2.2 : (cfg.isSpecial ? 1.65 : 1.35)),
      entryBurstDone: false,
      targetX: wn.inX, targetY: wn.inY,
      wanderTimer: 0, alertHold: 99, walkTime: Math.random() * 4, lastStepIdx: -1,
      attackTimer: 0, hitFlash: 0, atkCd: 0, alertedCue: type === "hulk"
    });
    return;
  }

  const pts = getRoundsSpawnPoints();
  const sp = pts[Math.floor(Math.random() * pts.length)];
  zombies.push({
    uid: `z_${nextZombieUid++}`,
    type, x: sp.x, y: sp.y, floor: sp.floor || 0,
    hp: maxHp, maxHp, speed: fixedSpeed, isRunner,
    dir: "down", state: "chasing", targetX: player.x, targetY: player.y,
    wanderTimer: 0, alertHold: 99, walkTime: Math.random() * 4, lastStepIdx: -1,
    attackTimer: 0, hitFlash: 0, atkCd: 0, alertedCue: type === "hulk"
  });
}

// ---- HUD & MENÚS ----
function buildShellsUI() {
  if (!elShells) return;
  const max = Math.min(24, getCurrentMagSize());
  elShells.innerHTML = "";
  for (let i = 0; i < max; i++) {
    const s = document.createElement("span"); s.className = "az-shell"; elShells.appendChild(s);
  }
}
function getTotalBagItems() { return (player.bag.bandage || 0) + (player.bag.medkit || 0) + (player.bag.energy || 0); }
function syncHUD() {
  const isRounds = gameMode === "rounds";
  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  if (elHpVal) elHpVal.textContent = String(Math.ceil(player.hp));
  if (elHpFill) { elHpFill.style.width = `${hpPct}%`; elHpFill.classList.toggle("low", hpPct <= 35); }
  if (elKills) elKills.textContent = `☠ ${player.kills}`;
  if (elBagCount) elBagCount.textContent = String(getTotalBagItems());
  if (elGrenadeCount) elGrenadeCount.textContent = String(player.grenades || 0);
  if (elZonePill) elZonePill.textContent = getCurrentZoneName();
  syncTimeHUD();
  if (elPointsPill) {
    elPointsPill.classList.toggle("hidden", !isRounds);
    if (isRounds) elPointsPill.textContent = `◈ ${points} pts`;
  }
  if (elFloorPill) {
    const isMall = isRounds && roundsHouse && roundsHouse.mapId === "mall";
    elFloorPill.classList.toggle("hidden", !isMall);
    if (isMall) elFloorPill.textContent = `PISO ${(player.floor || 0) + 1}`;
  }
  if (elWeaponPill) {
    elWeaponPill.classList.remove("hidden");
    const wd = getActiveWeaponDef();
    const swapLbl = formatKeyLabel(keybinds.swap);
    elWeaponPill.textContent = `${wd.name} [${swapLbl}]`;
  }
  if (elRoundCorner) {
    elRoundCorner.classList.toggle("hidden", !isRounds);
    if (isRounds && elRoundCornerNum) elRoundCornerNum.textContent = toRoman(roundNum);
  }
  if (elFallsRow) elFallsRow.classList.toggle("hidden", isRounds); // En multijugador no hay botiquín auto-revive
  elFallDots.forEach((dot, idx) => { if (dot) dot.classList.toggle("used", idx < player.downCount); });

  const activeInj = Object.keys(player.injuries).filter((k) => player.injuries[k]);
  const anyHurtFlash = Object.keys(player.hurtFlash).some((k) => player.hurtFlash[k] > 0);
  const inPlay = gameMode === "solo" || gameMode === "rounds";
  const shouldShowHolo = inPlay && hasUnlock("holo") && (player.hp < player.maxHp || activeInj.length > 0 || anyHurtFlash || player.exhausted || player.downed);
  if (elHoloPanel) {
    elHoloPanel.classList.toggle("hidden", !shouldShowHolo);
    elHoloPanel.classList.toggle("exhausted", !!player.exhausted);
  }
  if (elHoloBodyWrap) {
    const zoomChest = !!player.exhausted && exhaustStartTime > 0 && (performance.now() - exhaustStartTime) >= 420;
    const zClassMap = { head: "zoom-head", torso: "zoom-torso", armL: "zoom-arm-l", armR: "zoom-arm-r", legL: "zoom-leg-l", legR: "zoom-leg-r" };
    Object.values(zClassMap).forEach((c) => elHoloBodyWrap.classList.remove(c));
    elHoloBodyWrap.classList.toggle("zoom-chest", zoomChest && !holoZoomZone);
    if (holoZoomZone && zClassMap[holoZoomZone]) {
      elHoloBodyWrap.classList.add(zClassMap[holoZoomZone]);
    }
  }
  Object.keys(elHoloZones).forEach((z) => {
    const el = elHoloZones[z]; if (!el) return;
    el.classList.toggle("injured", !!player.injuries[z] || (z === "torso" && !!player.exhausted));
    el.classList.toggle("hurt", (player.hurtFlash[z] || 0) > 0);
  });
  Object.keys(elHoloXrays).forEach((z) => {
    const xr = elHoloXrays[z]; if (!xr) return;
    xr.classList.toggle("active", !!player.injuries[z] || (player.hurtFlash[z] || 0) > 0);
  });
  if (elHoloStatus) {
    if (player.downed) { elHoloStatus.textContent = "CAÍDO · ESPERANDO AYUDA"; elHoloStatus.className = "az-holo-status warn"; }
    else if (player.exhausted) { elHoloStatus.textContent = "JUGADOR EXHAUSTO"; elHoloStatus.className = "az-holo-status warn"; }
    else if (activeInj.length > 0) { elHoloStatus.textContent = `DEBILITADO (${activeInj.length})`; elHoloStatus.className = "az-holo-status warn"; }
    else if (player.hp < player.maxHp) { elHoloStatus.textContent = player.hp < 50 ? "HERIDO GRAVE" : "HERIDO"; elHoloStatus.className = "az-holo-status warn"; }
    else { elHoloStatus.textContent = "ESTADO: ÓPTIMO"; elHoloStatus.className = "az-holo-status ok"; }
  }
  if (elInjList) {
    elInjList.innerHTML = "";
    if (player.exhausted) {
      const li = document.createElement("li");
      li.textContent = "● Pulmones: Recupera aliento";
      elInjList.appendChild(li);
    }
    activeInj.forEach((k) => {
      const m = INJURY_META[k], li = document.createElement("li");
      li.textContent = `● ${m.label}: ${m.name}`;
      elInjList.appendChild(li);
    });
  }

  const wDef = getActiveWeaponDef();
  const isKnife = isSoloMelee();
  if (elAmmoCount) elAmmoCount.textContent = isKnife ? "⚔" : String(player.ammo);
  if (elMagsCount) {
    if (isKnife) {
      const dur = !isRounds && wDef.durability;
      elMagsCount.textContent = dur ? ` Resiste ${Math.ceil((player.durability[wDef.id] || 0) / dur * 100)}%` : " Cuerpo a cuerpo";
    } else if (isRounds) {
      const wState = player.ownedWeapons[player.weaponId] || { mags: wDef.maxMags };
      elMagsCount.textContent = ` / ${wState.mags} cart.`;
    } else {
      elMagsCount.textContent = ` / ${player.reserveAmmo} res.`;
    }
  }
  if (elBagWepName) elBagWepName.textContent = wDef.name;
  if (elBagWepDesc) {
    elBagWepDesc.textContent = isKnife
      ? (wDef.durability ? "Improvisada: se rompe con el uso" : "Cuerpo a cuerpo")
      : (isRounds
        ? `${wDef.magSize} balas · Máx. ${wDef.maxMags} cartuchos · R recargar`
        : `${wDef.magSize} balas · R recargar · Clic der. mira`);
  }
  if (elBagAmmo) {
    if (isKnife) {
      elBagAmmo.textContent = "C/C";
    } else if (isRounds) {
      const wState = player.ownedWeapons[player.weaponId] || { mags: wDef.maxMags };
      elBagAmmo.textContent = `${player.ammo} / ${wState.mags} cart.`;
    } else {
      elBagAmmo.textContent = `${player.ammo} / ${player.reserveAmmo}`;
    }
  }
  if (elShells) {
    elShells.classList.toggle("hidden", isKnife);
    const shells = elShells.querySelectorAll(".az-shell");
    const expected = Math.min(24, getCurrentMagSize());
    if (shells.length !== expected) buildShellsUI();
    elShells.querySelectorAll(".az-shell").forEach((n, i) => {
      const filled = expected === getCurrentMagSize() ? i < player.ammo : i < Math.ceil((player.ammo / getCurrentMagSize()) * expected);
      n.classList.toggle("empty", !filled);
    });
  }
  if (elReloadTag) {
    if (isKnife) elReloadTag.classList.add("hidden");
    else if (player.reloading) { elReloadTag.textContent = "RECARGANDO..."; elReloadTag.classList.remove("hidden", "warn"); }
    else if (player.ammo === 0) {
      const noRes = isRounds ? ((player.ownedWeapons[player.weaponId]?.mags || 0) <= 0) : (player.reserveAmmo <= 0);
      elReloadTag.textContent = noRes ? "SIN BALAS · [Q] ARMA" : "PULSA [R]";
      elReloadTag.classList.remove("hidden"); elReloadTag.classList.add("warn");
    } else elReloadTag.classList.add("hidden");
  }
  if (bagOpen) renderBagUI();
}

function renderBagUI() {
  const isMc = controlMode === "joystick";
  if (elBagWeapons) {
    const ownedList = gameMode === "solo"
      ? soloOwnedList()
      : Object.keys(player.ownedWeapons);
    elBagWeapons.innerHTML = "";
    elBagWeapons.classList.toggle("hidden", ownedList.length <= 1);
    ownedList.forEach((id) => {
      const def = gameMode === "solo" ? SOLO_WEAPONS[id] : WEAPON_CATALOG[id];
      if (!def) return;
      const b = document.createElement("button");
      const active = gameMode === "solo" ? player.soloWeapon === id : player.weaponId === id;
      b.type = "button";
      b.className = `az-bag-wep-btn${active ? " active" : ""}`;
      b.title = def.name;
      b.setAttribute("aria-label", def.name);
      b.textContent = isMc ? (def.icon || "🔫") : `${def.icon || ""} ${def.name}`.trim();
      b.onclick = () => {
        if (gameMode === "solo") setSoloWeapon(id);
        else switchWeapon(id);
      };
      elBagWeapons.appendChild(b);
    });
  }
  const bagWepBox = elBagModal ? elBagModal.querySelector(".az-bag-weapon") : null;
  if (bagWepBox) bagWepBox.classList.toggle("hidden", gameMode === "solo" && !storyUnlocks.weapon);
  renderCraftUI();
  if (!elBagGrid) return;
  elBagGrid.innerHTML = "";
  Object.keys(ITEM_DEFS).forEach((id) => {
    if (id === "ammo" || id === "grenade") return; // Van en el indicador del arma
    // En multijugador NO existe botiquín!
    if (gameMode === "rounds" && id === "medkit") return;
    const def = ITEM_DEFS[id], qty = player.bag[id] || 0;
    if (def.mat && (gameMode !== "solo" || !qty)) return;
    const highlightDrink = id === "energy" && qty > 0 && !!(soloIntro && soloIntro.phase === "drink_tut");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `az-item-btn${isMc ? " mc-slot" : ""}${highlightDrink ? " tut-drink-highlight" : ""}`;
    btn.disabled = qty <= 0 || !!def.mat;
    btn.title = `${def.name} · ${def.desc} (x${qty})`;
    btn.setAttribute("aria-label", `${def.name} x${qty}`);
    btn.innerHTML = isMc
      ? `<span class="az-item-icon">${def.icon}</span><span class="az-item-qty">${qty}</span>`
      : `<span class="az-item-icon">${def.icon}</span><div class="az-item-meta"><strong>${def.name}</strong><span>${def.desc}</span></div><span class="az-item-qty">x${qty}</span>`;
    btn.onclick = () => useItem(id);
    elBagGrid.appendChild(btn);
  });
}
function useItem(id) {
  if (gameMode === "rounds" && id === "medkit") return;
  if ((player.bag[id] || 0) <= 0) return;
  if (id === "bandage") {
    player.bag.bandage--; player.hp = Math.min(player.maxHp, player.hp + 28);
    const inj = Object.keys(player.injuries).find((k) => player.injuries[k]);
    if (inj) player.injuries[inj] = false;
  } else if (id === "medkit") {
    player.bag.medkit--; player.hp = Math.min(player.maxHp, player.hp + 65);
    player.injuries = emptyInjuries();
    holoZoomZone = null; holoZoomTimer = 0;
  } else if (id === "energy") {
    player.bag.energy--; player.stamina = player.maxStamina; player.exhausted = false; exhaustStartTime = 0;
    if (soloIntro && soloIntro.phase === "drink_tut") {
      playLootSfx();
      enterMissionTutorialPhase();
      return;
    }
  }
  playLootSfx(); syncHUD(); renderBagUI();
}
function showGameHUD(show) {
  if (elTopRight) elTopRight.classList.toggle("hidden", !show);
  if (!show && elAmmo) elAmmo.classList.add("hidden");
  if (!show && elHoloPanel) elHoloPanel.classList.add("hidden");
  if (!show && elMissionModal) elMissionModal.classList.add("hidden");
  if (elRoundCorner) elRoundCorner.classList.toggle("hidden", !show || gameMode !== "rounds");
  if (elHint) elHint.classList.toggle("hidden", !show || controlMode === "joystick");
  if (elTouchLayer) elTouchLayer.classList.toggle("hidden", !show || controlMode !== "joystick");
  document.body.classList.toggle("mode-rounds", show && gameMode === "rounds");
  if (show) syncStoryUnlocksUI();
}
function renderShelfUI() {
  if (!elShelfList || !openShelf) return;
  if (elShelfKicker) elShelfKicker.textContent = openShelf.searched ? "Estante revisado" : "Estante";
  if (elShelfTitle) elShelfTitle.textContent = openShelf.name || "Estante";
  elShelfList.innerHTML = "";
  const items = openShelf.items || [];
  const hasItems = items.length > 0;
  if (elShelfEmpty) elShelfEmpty.classList.toggle("hidden", hasItems);
  if (elShelfTakeAll) elShelfTakeAll.classList.toggle("hidden", !hasItems);
  items.forEach((entry, idx) => {
    const def = ITEM_DEFS[entry.item];
    if (!def) return;
    const row = document.createElement("div");
    row.className = "az-shelf-row";
    row.innerHTML = `<span class="az-item-icon">${def.icon}</span><div class="az-item-meta"><strong>${def.name} x${entry.qty}</strong><span>${def.desc}</span></div><button type="button" class="az-shelf-take-btn">Tomar</button>`;
    row.querySelector("button").onclick = () => takeShelfItem(idx);
    elShelfList.appendChild(row);
  });
}
function gainItem(item, qty) {
  if (item === "ammo") player.reserveAmmo += qty;
  else if (item === "grenade") { player.grenades += qty; storyUnlocks.grenade = true; syncStoryUnlocksUI(); }
  else player.bag[item] = (player.bag[item] || 0) + qty;
}
function takeShelfItem(idx) {
  if (!openShelf || !openShelf.items || !openShelf.items[idx]) return;
  const entry = openShelf.items.splice(idx, 1)[0];
  gainItem(entry.item, entry.qty);
  showSpecialAlert(`+${entry.qty} ${ITEM_DEFS[entry.item].name}`);
  sendShelf(openShelf);
  playLootSfx();
  syncHUD();
  renderShelfUI();
}
function takeAllShelfItems() {
  if (!openShelf || !openShelf.items || openShelf.items.length === 0) return;
  const got = openShelf.items.map((entry) => `+${entry.qty} ${ITEM_DEFS[entry.item].name}`).join(" · ");
  openShelf.items.forEach((entry) => gainItem(entry.item, entry.qty));
  openShelf.items = [];
  sendShelf(openShelf);
  playLootSfx();
  showSpecialAlert(got);
  syncHUD();
  renderShelfUI();
}
function openShelfModal(shelf) {
  if (!shelf || gameMode !== "solo" || gameOver || player.downed) return;
  openShelf = shelf;
  shelfModalOpen = true;
  paused = false; bagOpen = false;
  if (elPauseModal) elPauseModal.classList.add("hidden");
  if (elBagModal) elBagModal.classList.add("hidden");
  renderShelfUI();
  if (elShelfModal) elShelfModal.classList.remove("hidden");
  mouse.down = false; touchFireHeld = false; keys.clear();
}
function closeShelfModal() {
  shelfModalOpen = false;
  openShelf = null;
  if (elShelfModal) elShelfModal.classList.add("hidden");
  mouse.down = false; touchFireHeld = false; keys.clear();
}
function hideAllScreens() {
  [elGate, elStartScreen, elStorySetup, elLobbyScreen, elLoadingScreen, elBagModal, elShelfModal, elPauseModal, elJoyModal, elMapModal, elGameOver, elMpGameOver, elDownedOverlay, elRoundBanner, elSpecialAlert].forEach((el) => el && el.classList.add("hidden"));
  if (elLobbyScreen) elLobbyScreen.classList.remove("cinematic");
  joyModalOpen = false;
  mapOpen = false;
}
// ---- ESCENA INICIAL EN SOLO + CONGELACIÓN POR AUTO-DIÁLOGO ----
// Estados soloIntro: "lying_1" | "lying_2" | "standup" | "look_around" | "injury_tut" | "loot_tut" | "bag_tut"
let soloIntro = null;
const isSelfFrozen = () => !!(soloIntro || talk);

function clearTutorialSpotlights() {
  if (elHoloPanel) elHoloPanel.classList.remove("tut-spotlight");
  if (elAmmo) elAmmo.classList.remove("tut-spotlight");
  if (elTopRight) elTopRight.classList.remove("tut-spotlight-bar");
  if (elBagBtn) elBagBtn.classList.remove("tut-spotlight");
  if (elMissionBtn) elMissionBtn.classList.remove("tut-spotlight");
  if (elTouchLayer) elTouchLayer.classList.remove("tut-spotlight-touch");
  if (elTbtnDoor) elTbtnDoor.classList.remove("tut-spotlight");
  if (elMinimap) elMinimap.classList.remove("tut-spotlight");
}
function clearSoloIntroUI() {
  soloIntro = null;
  story.focus = null;
  if (elInjuryTutOverlay) elInjuryTutOverlay.classList.add("hidden");
  clearTutorialSpotlights();
  setStoryBanner("");
  touchInteractHeld = false;
  touchInteractPointerId = null;
  if (elTbtnDoor) elTbtnDoor.classList.remove("active");
}
function positionTutorialCallout() {
  if (!soloIntro || !elTutCallout || !elInjuryTutOverlay || elInjuryTutOverlay.classList.contains("hidden")) return;
  const vw = window.innerWidth || VIEW_W;
  const vh = window.innerHeight || VIEW_H;
  const pad = 10;
  const phase = soloIntro.phase;

  elTutCallout.classList.remove("dir-left", "dir-right", "dir-up", "dir-down", "dir-none", "step-injury", "step-loot", "step-bag");
  if (elTutHand) elTutHand.style.marginLeft = "";

  let targetEl = null;
  let preferred = "none";
  if (phase === "stamina_tut") {
    elTutCallout.classList.add("step-bag");
    targetEl = elAmmo;
    preferred = "above-target";
  } else if (phase === "injury_tut") {
    elTutCallout.classList.add("step-injury");
    targetEl = elHoloPanel;
    preferred = "right-of-target";
  } else if (phase === "bag_tut") {
    elTutCallout.classList.add("step-bag");
    targetEl = elBagBtn;
    preferred = "below-target-center";
  } else if (phase === "craft_tut") {
    elTutCallout.classList.add("step-bag");
    targetEl = elBagBtn;
    preferred = "below-target-center";
  } else if (phase === "map_tut") {
    elTutCallout.classList.add("step-loot");
    targetEl = elMinimap;
    preferred = "left-of-target";
  } else if (phase === "mission_tut") {
    elTutCallout.classList.add("step-loot");
    targetEl = elMissionBtn;
    preferred = "below-target-center";
  }

  const r = targetEl ? targetEl.getBoundingClientRect() : null;
  const hasRect = !!(r && r.width > 0 && r.height > 0);
  if (!hasRect || preferred === "center") {
    elTutCallout.classList.add("dir-none");
    if (elTutHand) elTutHand.textContent = "";
    elTutCallout.style.maxWidth = `${Math.min(340, vw - pad * 2)}px`;
    const cw = elTutCallout.offsetWidth || 280;
    const ch = elTutCallout.offsetHeight || 120;
    elTutCallout.style.left = `${Math.max(pad, Math.round((vw - cw) / 2))}px`;
    // Los pasos del combate van abajo: el infectado debe verse
    const at = phase.startsWith("lesson_") ? vh * 0.66 : (vh - ch) / 2;
    elTutCallout.style.top = `${Math.max(pad, Math.min(vh - ch - pad, Math.round(at)))}px`;
    return;
  }
  if (preferred === "left-of-target") {
    elTutCallout.classList.add("dir-right");
    if (elTutHand) elTutHand.textContent = "👉";
    elTutCallout.style.maxWidth = `${Math.min(330, r.left - 10 - pad)}px`;
    elTutCallout.style.left = `${Math.max(pad, Math.round(r.left - 10 - elTutCallout.offsetWidth))}px`;
    elTutCallout.style.top = `${Math.max(pad, Math.min(vh - elTutCallout.offsetHeight - pad, Math.round(r.top + r.height / 2 - elTutCallout.offsetHeight / 2)))}px`;
    return;
  }

  if (preferred === "right-of-target") {
    const availRight = vw - r.right - 16 - pad;
    if (availRight >= 195) {
      elTutCallout.classList.add("dir-left");
      if (elTutHand) elTutHand.textContent = "👈";
      elTutCallout.style.maxWidth = `${Math.min(330, availRight)}px`;
      const ch = elTutCallout.offsetHeight || 110;
      const top = Math.max(pad, Math.min(vh - ch - pad, Math.round(r.top + r.height / 2 - ch / 2)));
      elTutCallout.style.left = `${Math.round(r.right + 10)}px`;
      elTutCallout.style.top = `${top}px`;
    } else {
      elTutCallout.classList.add("dir-up");
      if (elTutHand) elTutHand.textContent = "☝";
      elTutCallout.style.maxWidth = `${Math.min(320, vw - pad * 2)}px`;
      const cw = elTutCallout.offsetWidth || 260;
      const ch = elTutCallout.offsetHeight || 140;
      const left = Math.max(pad, Math.min(vw - cw - pad, Math.round(r.left)));
      const top = Math.max(pad, Math.min(vh - ch - pad, Math.round(r.bottom + 8)));
      elTutCallout.style.left = `${left}px`;
      elTutCallout.style.top = `${top}px`;
    }
  } else if (preferred === "below-target-center") {
    elTutCallout.classList.add("dir-up");
    if (elTutHand) {
      elTutHand.textContent = "☝";
      elTutHand.style.marginLeft = "0px";
    }
    elTutCallout.style.maxWidth = `${Math.min(330, vw - pad * 2)}px`;
    const cw = elTutCallout.offsetWidth || 300;
    const ch = elTutCallout.offsetHeight || 140;
    const barRect = elTopRight ? elTopRight.getBoundingClientRect() : r;
    const anchorBottom = Math.max(r.bottom, barRect ? barRect.bottom : r.bottom);
    const left = Math.max(pad, Math.min(vw - cw - pad, Math.round(r.right - cw + 24)));
    const top = Math.max(pad, Math.min(vh - ch - pad, Math.round(anchorBottom + 8)));
    elTutCallout.style.left = `${left}px`;
    elTutCallout.style.top = `${top}px`;
    if (elTutHand) {
      const handW = elTutHand.offsetWidth || 36;
      const targetCx = r.left + r.width / 2;
      const relX = Math.max(8, Math.min(cw - handW - 8, Math.round(targetCx - left - handW / 2)));
      elTutHand.style.marginLeft = `${relX}px`;
    }
  } else if (preferred === "above-target") {
    if (r.top > 180) {
      elTutCallout.classList.add("dir-down");
      if (elTutHand) elTutHand.textContent = "👇";
      elTutCallout.style.maxWidth = `${Math.min(320, vw - pad * 2)}px`;
      const cw = elTutCallout.offsetWidth || 270;
      const ch = elTutCallout.offsetHeight || 135;
      const left = Math.max(pad, Math.min(vw - cw - pad, Math.round(r.left + r.width / 2 - cw / 2)));
      const top = Math.max(pad, Math.round(r.top - ch - 10));
      elTutCallout.style.left = `${left}px`;
      elTutCallout.style.top = `${top}px`;
    } else {
      elTutCallout.classList.add("dir-up");
      if (elTutHand) elTutHand.textContent = "☝";
      elTutCallout.style.maxWidth = `${Math.min(320, vw - pad * 2)}px`;
      const cw = elTutCallout.offsetWidth || 270;
      const ch = elTutCallout.offsetHeight || 135;
      const left = Math.max(pad, Math.min(vw - cw - pad, Math.round(r.left)));
      const top = Math.max(pad, Math.min(vh - ch - pad, Math.round(r.bottom + 8)));
      elTutCallout.style.left = `${left}px`;
      elTutCallout.style.top = `${top}px`;
    }
  }
}
window.addEventListener("resize", () => {
  positionTutorialCallout();
});
function getSoloIntroLieFactor() {
  if (story.scene) return sceneLie(playerChar);
  if (!soloIntro) return 0;
  if (soloIntro.phase === "wake_boom" || soloIntro.phase === "lying_1" || soloIntro.phase === "lying_2") return 1;
  if (soloIntro.phase === "standup") {
    const t = Math.max(0, Math.min(1, soloIntro.t / 0.85));
    return 1 - t * t * (3 - 2 * t);
  }
  return 0;
}
function setPlayerSelfBubble(text, dur = 4.0) {
  quotes = quotes.filter((q) => q.ownerId !== "local");
  if (text) addQuote(player.x, player.y - 78, text, "#e0f2fe", "local", dur);
}
function startSoloIntro() {
  clearSoloIntroUI();
  keys.clear(); mouse.down = false; touchFireHeld = false; touchInteractHeld = false; touchInteractPointerId = null;
  player.moving = false; player.running = false;
  player.aimAngle = Math.PI * 0.5;
  player.dir = "down";
  soloIntro = { phase: "wake_boom", t: 0 };
  shake = 18;
  playExplosionWakeSfx();
  setStoryBanner("💥 ¡Una explosión sacude Miraflores!");
}
function showTutorialStep(phase, title, text, hint) {
  if (!soloIntro) return;
  soloIntro.phase = phase;
  soloIntro.t = 0;
  clearTutorialSpotlights();
  setStoryBanner("");
  if (elTutTitle) elTutTitle.textContent = title;
  if (elTutTxt) elTutTxt.textContent = text;
  if (elTutHint) elTutHint.textContent = hint;
  if (elInjuryTutOverlay) {
    elInjuryTutOverlay.setAttribute("aria-label", title);
    elInjuryTutOverlay.classList.toggle("see-through", phase.startsWith("lesson_"));
    elInjuryTutOverlay.classList.remove("hidden");
  }
  if (phase === "map_tut" && elMinimap) elMinimap.classList.add("tut-spotlight");
  if (phase === "stamina_tut" && elAmmo) {
    elAmmo.classList.add("tut-spotlight");
  } else if (phase === "injury_tut" && elHoloPanel) {
    elHoloPanel.classList.add("tut-spotlight");
  } else if ((phase === "bag_tut" || phase === "craft_tut") && elTopRight && elBagBtn) {
    elTopRight.classList.add("tut-spotlight-bar");
    elBagBtn.classList.add("tut-spotlight");
  } else if (phase === "mission_tut" && elTopRight && elMissionBtn) {
    elTopRight.classList.add("tut-spotlight-bar");
    elMissionBtn.classList.add("tut-spotlight");
  }
  positionTutorialCallout();
  requestAnimationFrame(() => positionTutorialCallout());
}
function enterWalkToExhaustPhase() {
  if (!soloIntro) return;
  soloIntro.phase = "walk_to_exhaust";
  soloIntro.t = 0;
  setPlayerSelfBubble("", 0);
  setStoryBanner(controlMode === "joystick"
    ? "Usa el joystick izquierdo para caminar por el Malecón Cisneros"
    : "Usa [WASD] para caminar por el Malecón Cisneros");
  syncStoryUnlocksUI();
}
function enterStaminaTutorialPhase() {
  if (!soloIntro) return;
  keys.clear(); mouse.down = false; touchFireHeld = false;
  player.moving = false; player.running = false;
  storyUnlocks.stamina = true;
  syncHUD();
  syncStoryUnlocksUI();
  showTutorialStep(
    "stamina_tut",
    "Tu estamina",
    "Esta barra muestra tu energía. Caminar agotado, correr o golpear la consume; si llega a 0 te quedas exhausto.",
    tutorialContinueHint()
  );
}
function enterInjuryTutorialPhase() {
  if (!soloIntro) return;
  storyUnlocks.holo = true;
  exhaustStartTime = performance.now() - 1000;
  syncHUD();
  syncStoryUnlocksUI();
  showTutorialStep(
    "injury_tut",
    "Indicador de heridas",
    `Aquí ves el estado de ${charName(playerChar)} en rayos X: si te agotas (pulmones) o sufres fracturas y lesiones durante el camino.`,
    tutorialContinueHint()
  );
}
function enterTiredQuotePhase() {
  if (!soloIntro) return;
  if (elInjuryTutOverlay) elInjuryTutOverlay.classList.add("hidden");
  clearTutorialSpotlights();
  soloIntro.phase = "tired_quote";
  soloIntro.t = 0;
  setPlayerSelfBubble("Estoy algo agotado, afortunadamente traje bebida", 99);
}
function enterBagTutorialPhase() {
  if (!soloIntro) return;
  setPlayerSelfBubble("", 0);
  storyUnlocks.bag = true;
  syncHUD();
  syncStoryUnlocksUI();
  const isJoy = controlMode === "joystick";
  const bagKey = formatKeyLabel(keybinds.bag);
  showTutorialStep(
    "bag_tut",
    "Tu mochila",
    isJoy
      ? "Toca el botón de mochila (🎒) para abrir tu inventario y usar la bebida energizante."
      : `Pulsa [${bagKey}] / [Tab] o el botón 🎒 para abrir tu mochila y usar la bebida energizante.`,
    isJoy ? "Toca 🎒 para continuar" : `Pulsa [${bagKey}] o haz clic en 🎒`
  );
}
function enterDrinkTutorialPhase() {
  if (!soloIntro) return;
  if (elInjuryTutOverlay) elInjuryTutOverlay.classList.add("hidden");
  clearTutorialSpotlights();
  soloIntro.phase = "drink_tut";
  soloIntro.t = 0;
  toggleBag(true);
  setStoryBanner(`⚡ ${isTouchUI() ? "Toca" : "Haz clic en"} la Bebida energizante para recuperar tu energía`);
}
function enterMissionTutorialPhase() {
  if (!soloIntro) return;
  toggleBag(false);
  storyUnlocks.run = true;
  storyUnlocks.interact = true;
  storyUnlocks.missions = true;
  goMission("kennedy", true);
  syncHUD();
  syncStoryUnlocksUI();
  const mKey = formatKeyLabel(keybinds.missions);
  showTutorialStep(
    "mission_tut",
    "Misiones",
    `En el Parque Kennedy siempre hay gente: ve hacia allá. Cada vez que suene este aviso tendrás una misión nueva. Pulsa [${mKey}] o el icono 🎯 para ver tu objetivo.`,
    tutorialContinueHint()
  );
}
function finishSoloIntro() {
  clearSoloIntroUI();
  setPlayerSelfBubble("", 0);
  syncHUD();
  syncStoryUnlocksUI();
}
function leaveWherePhase() {
  if (!tutorialSeen) { enterWalkToExhaustPhase(); return; }
  setPlayerSelfBubble("", 0);
  soloIntro = null;
  player.stamina = player.maxStamina;
  Object.assign(storyUnlocks, { stamina: true, holo: true, bag: true, missions: true, run: true, interact: true });
  goMission("kennedy", true);
  enterMapTutorialPhase();
}
function advanceSoloIntro() {
  if (talk) { requestTalk(); return; }
  if (!soloIntro) return;
  if (soloIntro.phase === "wake_boom") {
    soloIntro.phase = "lying_1";
    soloIntro.t = 0;
    setStoryBanner("");
    setPlayerSelfBubble("D-donde....", 99);
  } else if (soloIntro.phase === "lying_1") {
    soloIntro.phase = "lying_2";
    soloIntro.t = 0;
    setPlayerSelfBubble("¿dónde están todos?", 99);
  } else if (soloIntro.phase === "lying_2") {
    soloIntro.phase = "standup";
    soloIntro.t = 0;
    setStoryBanner("");
    setPlayerSelfBubble("", 0);
  } else if (soloIntro.phase === "where" && soloIntro.t >= 0.25) {
    leaveWherePhase();
  } else if (soloIntro.phase === "stamina_tut" && soloIntro.t >= 0.25) {
    enterInjuryTutorialPhase();
  } else if (soloIntro.phase === "injury_tut" && soloIntro.t >= 0.25) {
    enterTiredQuotePhase();
  } else if (soloIntro.phase === "tired_quote" && soloIntro.t >= 0.25) {
    enterBagTutorialPhase();
  } else if (soloIntro.phase === "bag_tut" && soloIntro.t >= 0.25) {
    enterDrinkTutorialPhase();
  } else if (soloIntro.phase === "mission_tut" && soloIntro.t >= 0.25) {
    enterMapTutorialPhase();
  } else if (soloIntro.phase === "map_tut" && soloIntro.t >= 0.25) {
    finishSoloIntro();
    startGear();
  } else if (soloIntro.phase === "craft_tut" && soloIntro.t >= 0.25) {
    openCraftFromTutorial();
  } else if (soloIntro.phase === "gun_tut" && soloIntro.t >= 0.25) {
    finishSoloIntro();
    goMission("horde");
  } else if (soloIntro.phase.startsWith("lesson_") && soloIntro.t >= 0.25) {
    finishSoloIntro();
  }
}
function updateSoloIntro(dt) {
  player.moving = false;
  player.running = false;
  azAudio.updateFootsteps({ moving: false, disabled: true });
  if (shake > 0) shake = Math.max(0, shake - dt * 16);
  const look = story.focus || player;
  camX += (look.x - VIEW_W / 2 - camX) * Math.min(1, dt * 7);
  camY += (look.y - VIEW_H / 2 - camY) * Math.min(1, dt * 7);
  if (story.scene) Object.keys(story.scene.lie).forEach((c) => { story.scene.lie[c] = Math.max(story.scene.to[c], story.scene.lie[c] - dt / 0.85); });
  if (talk) { updateTalk(dt); return; }
  if (!soloIntro) return;
  soloIntro.t += dt;
  if (soloIntro.phase === "coop_wake") {
    if (soloIntro.t > 0.9) story.scene.to.jose = 0;
    if (soloIntro.t > 2.3) {
      soloIntro = null;
      setStoryBanner("");
      startTalk(WAKE_TALKS[coopSeed % WAKE_TALKS.length], { net: true, onDone: finishCoopScene });
    }
    return;
  }
  if (soloIntro.phase === "wake_boom") {
    if (soloIntro.t >= 1.15) {
      soloIntro.phase = "lying_1";
      soloIntro.t = 0;
      setStoryBanner("");
      setPlayerSelfBubble("D-donde....", 99);
    }
  } else if (soloIntro.phase === "lying_1") {
    if (soloIntro.t >= 2.2) {
      soloIntro.phase = "lying_2";
      soloIntro.t = 0;
      setPlayerSelfBubble("¿dónde están todos?", 99);
    }
  } else if (soloIntro.phase === "lying_2") {
    if (soloIntro.t >= 2.3) {
      soloIntro.phase = "standup";
      soloIntro.t = 0;
      setPlayerSelfBubble("", 0);
    }
  } else if (soloIntro.phase === "standup") {
    if (soloIntro.t >= 0.85) {
      soloIntro.phase = "look_around";
      soloIntro.t = 0;
    }
  } else if (soloIntro.phase === "look_around") {
    if (soloIntro.t < 0.65) {
      player.aimAngle = Math.PI;
      player.dir = "left";
    } else if (soloIntro.t < 1.30) {
      player.aimAngle = 0;
      player.dir = "right";
    } else if (soloIntro.t < 1.65) {
      player.aimAngle = Math.PI * 0.5;
      player.dir = "down";
    } else {
      soloIntro.phase = "where";
      soloIntro.t = 0;
      setPlayerSelfBubble("El malecón... ¿cuánto rato dormí?", 99);
    }
  } else if (soloIntro.phase === "where") {
    if (soloIntro.t >= 2.6) leaveWherePhase();
  } else if (soloIntro.phase === "tired_quote") {
    if (soloIntro.t >= 2.8) {
      enterBagTutorialPhase();
    }
  }
}
// ---- HISTORIA: CONVERSACIONES, MISIONES, PRIMER INFECTADO Y POLICÍA (textos en az_campaign.js) ----
const newStory = () => ({
  scene: null,             // Despertar en pareja: { lie: { gabo, jose }, to: {...} } (1 = echado, 0 = de pie)
  cop: null,               // Policía del Kennedy: { x, y, state: "alive" | "talking" | "dead" }
  gear: "",                // Tutorial de fabricación: "" | "collect" | "craft"
  lesson: 0, lessonUid: 0, // Primer infectado: 1-4 = paso de LESSON, 5 = terminado
  focus: null,             // Punto que la cámara encuadra mientras un paso está en pausa
  armed: false, hordeTime: 0
});
let story = newStory();
let tutorialSeen = false; // Al reintentar en la misma sesión no se repiten las explicaciones
let talk = null;
let missionToastTimer = null;
const nearestOf = (list, x, y) => list.slice().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
const storyTeam = () => [player, ...Object.values(remotePeers)].filter((p) => !p.dead);

// --- Conversaciones. Con net = true el anfitrión marca el ritmo y ambos siguen el mismo registro (log)
const speakerName = (who) => (who === "cop" ? "Policía" : charName(who));
function startTalk(steps, { net = false, onDone = null } = {}) {
  keys.clear(); mouse.down = false; touchFireHeld = false; touchInteractHeld = false; touchInteractPointerId = null;
  player.moving = false; player.running = false;
  talk = { steps: steps.slice(), i: -1, n: 0, log: [], t: 0, sync: 0, net: net && coop, onDone };
  nextTalk(null);
}
function nextTalk(pick) {
  const cur = talk.steps[talk.i];
  talk.log.push(pick);
  talk.n++; talk.t = 0; talk.sync = 1;
  if (cur && cur.options) { // La opción elegida se dice en voz alta y sigue su respuesta
    const [text, then] = cur.options[pick] || cur.options[0];
    talk.steps.splice(talk.i, 1, [cur.who, text], ...then);
  } else talk.i++;
  if (talk.net && isMpHost()) coopSend({ ev: "c_talk", log: talk.log });
  if (talk.i >= talk.steps.length) {
    const { onDone, net, log } = talk;
    // El cierre se repite por si un paquete se pierde
    if (net && isMpHost()) [400, 1200, 3000].forEach((ms) => setTimeout(() => coopSend({ ev: "c_talk", log }), ms));
    talk = null;
    renderTalk();
    if (onDone) onDone();
    return;
  }
  const step = talk.steps[talk.i];
  if (step[2] && step[2].stand && story.scene) story.scene.to.gabo = 0;
  renderTalk();
}
// Pedir avanzar o elegir: en red lo resuelve el anfitrión
function requestTalk(pick = null) {
  if (!talk || talk.t < 0.3) return;
  const step = talk.steps[talk.i];
  if (step.options && (pick === null || step.who !== playerChar)) return;
  if (talk.net && !isMpHost()) coopSend({ ev: "c_pick", n: talk.n, pick });
  else nextTalk(pick);
}
function renderTalk() {
  quotes = quotes.filter((q) => q.text !== "· · ·");
  if (!elTalk) return;
  elTalk.classList.toggle("hidden", !talk);
  elTalkOptions.innerHTML = "";
  if (!talk) return;
  const step = talk.steps[talk.i], who = step.options ? step.who : step[0], mine = who === playerChar;
  elTalk.dataset.who = who;
  elTalkName.textContent = step.options && mine ? "¿Qué respondes?" : speakerName(who);
  elTalkLine.textContent = step.options ? (mine ? "" : "...") : step[1].replace("{gabo}", charName("gabo")).replace("{jose}", charName("jose"));
  if (step.options && mine) step.options.forEach(([text], k) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = isTouchUI() ? text : `${k + 1}. ${text}`;
    b.onclick = () => requestTalk(k);
    elTalkOptions.appendChild(b);
  });
  elTalkHint.textContent = step.options ? (mine ? "" : `${speakerName(who)} está pensando`) : (isTouchUI() ? "Toca para seguir" : "Enter para seguir");
  const peer = Object.values(remotePeers).find((p) => p.char === who), at = who === "cop" ? story.cop : mine ? player : peer;
  if (at) addQuote(at.x, at.y - (who === "cop" ? 62 : 78), "· · ·", "#e0f2fe", who === "cop" ? "cop" : mine ? "local" : peer.id, 99);
}
function updateTalk(dt) {
  talk.t += dt;
  const step = talk.steps[talk.i], host = !talk.net || isMpHost();
  if (host && talk.net && (talk.sync -= dt) <= 0) { talk.sync = 1; coopSend({ ev: "c_talk", log: talk.log }); }
  // Las líneas avanzan solas; una elección sin respuesta se resuelve a los 20 s
  const wait = step.options ? 20 : Math.max(1.9, Math.min(4.6, 1.2 + step[1].length * 0.055));
  if (talk.t > wait + (host ? 0 : 12)) nextTalk(step.options ? 0 : null);
}

// --- Despertar en pareja: Jose ya está de pie cuando Gabo abre los ojos
function startCoopScene() {
  story.scene = { lie: { gabo: 1, jose: 1 }, to: { gabo: 1, jose: 1 } };
  soloIntro = { phase: "coop_wake", t: 0 };
  shake = 18;
  playExplosionWakeSfx();
  setStoryBanner("💥 ¡Una explosión sacude Miraflores!");
}
function finishCoopScene() {
  story.scene = null;
  soloIntro = null;
  Object.assign(storyUnlocks, { stamina: true, holo: true, bag: true, missions: true, run: true, interact: true });
  goMission("kennedy", true);
  syncHUD();
  enterMapTutorialPhase();
}
const sceneLie = (char) => (story.scene ? smoothstep01(story.scene.lie[char] || 0) : 0);

// --- Misiones
const currentMission = () => MISSIONS[Math.max(0, missionIndex(missionState.id))];
function missionTarget() {
  if (!missionState.unlocked) return null;
  const t = currentMission().target;
  return t === "kennedy" ? PARQUE_KENNEDY : t === "cop" ? story.cop : t === "station" ? STATIONS.find((s) => s.story) : null;
}
function hideMissionToast() {
  clearTimeout(missionToastTimer);
  if (elMissionToast) elMissionToast.classList.add("hidden");
}
function goMission(id, first = false) {
  if (gameMode !== "solo" || (missionState.unlocked && missionIndex(id) <= missionIndex(missionState.id))) return;
  missionState = { id, unlocked: true, unread: true };
  if (!first) coopSend({ ev: "c_mission", m: id });
  azAudio.playMissionChime();
  if (elMissionToast) {
    elMissionToast.firstElementChild.textContent = first ? "Nueva misión" : "Misión cumplida · Nueva misión";
    elMissionToast.lastElementChild.textContent = currentMission().title;
    elMissionToast.classList.add("hidden"); void elMissionToast.offsetWidth; elMissionToast.classList.remove("hidden");
    clearTimeout(missionToastTimer);
    missionToastTimer = setTimeout(hideMissionToast, 5000);
  }
  if (id === "horde") { story.armed = true; story.hordeTime = 0; if (isMpHost()) spawnHorde(); }
  syncStoryUnlocksUI();
  if (missionOpen) renderMissionsUI();
}

// --- Tutoriales sueltos: pausan y siguen al confirmar
function openTutorial(phase, title, text, hint = tutorialContinueHint()) {
  keys.clear(); mouse.down = false; touchFireHeld = false;
  player.moving = false; player.running = false;
  soloIntro = { phase, t: 0 };
  hideMissionToast();
  showTutorialStep(phase, title, text, hint);
}
function enterMapTutorialPhase() {
  storyUnlocks.map = true;
  syncStoryUnlocksUI();
  if (tutorialSeen) { finishSoloIntro(); return; }
  const key = formatKeyLabel(keybinds.map);
  openTutorial("map_tut", "Minimapa",
    `La flecha eres tú y el rombo amarillo, tu objetivo. Los puntos naranjas son cosas que puedes recoger. ${isTouchUI() ? "Tócalo" : `Pulsa [${key}] o haz clic en él`} para ver todo Miraflores.`);
}
// Materiales del malecón y primer garrote (se puede ignorar: también se pelea a puño limpio)
function startGear() {
  if (tutorialSeen || story.lesson) return;
  story.gear = "collect";
  setStoryBanner("Recoge una rama y cuerda en el malecón: son los puntos naranjas del minimapa");
}
function endGear() {
  if (!story.gear) return;
  story.gear = "";
  setStoryBanner("");
}
function openCraftFromTutorial() {
  clearSoloIntroUI();
  story.gear = "craft";
  toggleBag(true);
  setStoryBanner(`${isTouchUI() ? "Toca" : "Haz clic en"} Garrote para fabricarlo`);
  if (elCraft) elCraft.scrollIntoView({ block: "nearest" });
}

// --- Fabricación
const canCraft = (r) => Object.keys(r.needs).every((k) => (player.bag[k] || 0) >= r.needs[k]) && (!r.from || r.from in player.soloOwned);
function craftWeapon(r) {
  if (!canCraft(r)) return;
  Object.keys(r.needs).forEach((k) => { player.bag[k] -= r.needs[k]; });
  if (r.from) delete player.soloOwned[r.from];
  player.soloOwned[r.id] = 0;
  player.durability[r.id] = SOLO_WEAPONS[r.id].durability;
  player.soloWeapon = "fists";
  setSoloWeapon(r.id);
  playTone("triangle", 180, 320, 0.2, 0.1);
  if (story.gear) {
    endGear();
    toggleBag(false);
    showSpecialAlert("Garrote listo. Sal del malecón con cuidado", 3.4);
  }
  syncHUD();
}
function renderCraftUI() {
  if (!elCraft) return;
  elCraft.classList.toggle("hidden", gameMode !== "solo");
  if (gameMode !== "solo") return;
  elCraftList.innerHTML = "";
  RECIPES.forEach((r) => {
    const def = SOLO_WEAPONS[r.id], b = document.createElement("button"), ok = canCraft(r);
    const needs = [...(r.from ? [SOLO_WEAPONS[r.from].name] : []), ...Object.keys(r.needs).map((k) => `${ITEM_DEFS[k].name} ${player.bag[k] || 0}/${r.needs[k]}`)].join(" · ");
    b.type = "button"; b.disabled = !ok;
    b.className = `az-craft-row${story.gear === "craft" && ok ? " tut-drink-highlight" : ""}`;
    b.innerHTML = `<div>${def.name}<span>${needs}</span></div><b>${ok ? "Fabricar" : "Falta material"}</b>`;
    b.onclick = () => craftWeapon(r);
    elCraftList.appendChild(b);
  });
}
function wearMelee() {
  const id = player.soloWeapon, def = SOLO_WEAPONS[id];
  if (gameMode !== "solo" || !def.durability) return;
  player.durability[id]--;
  if (player.durability[id] > 0) return;
  delete player.soloOwned[id];
  player.soloWeapon = soloOwnedList()[0] || "fists";
  playDoorSfx(true);
  addPopup(player.x, player.y - 84, `Se rompió: ${def.name}`, "#fca5a5", 1.4);
  buildShellsUI();
}

// --- Primer infectado: el encuentro se detiene en cada paso
function setLesson(n, focus = null) {
  story.lesson = n;
  story.focus = focus;
  coopSend({ ev: "c_lesson", n, focus });
  if (n === 1) { endGear(); if (bagOpen) toggleBag(false); storyUnlocks.weapon = true; syncHUD(); syncStoryUnlocksUI(); }
  if (n === 4) tutorialSeen = true;
  if (focus) { // Mira hacia el infectado para que la luz lo muestre
    player.aimAngle = Math.atan2(focus.y - player.y, focus.x - player.x);
    player.dir = angleToDir8(player.aimAngle);
  }
  const step = LESSON[n];
  if (step) openTutorial(`lesson_${n}`, step.title, (controlMode === "joystick" && step.touch) || step.text);
}
function spawnFirstZombie(near) {
  const head = Math.atan2(PARQUE_KENNEDY.y - near.y, PARQUE_KENNEDY.x - near.x), cycle = getCycleState();
  for (let d = 340; d <= 560; d += 55) for (const off of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]) {
    const x = near.x + Math.cos(head + off) * d, y = near.y + Math.sin(head + off) * d;
    if (pointHitsWorld(x, y, 22) || isLineBlockedByClosedWall(near.x, near.y, x, y)) continue;
    const z = { ...createSoloZombie("normal", x, y, cycle), hp: 4, maxHp: 4, speed: 52, isRunner: false, state: "chasing", targetX: near.x, targetY: near.y, guard: true };
    zombies.push(z);
    story.lessonUid = z.uid;
    setLesson(1, { x: (near.x + x) / 2, y: (near.y + y) / 2 });
    return;
  }
}
function updateLesson(team) {
  if (story.armed) story.lesson = 5; // Ya hay un arma de fuego: la introducción llega tarde
  if (!story.lesson) {
    const out = missionState.unlocked && team.find((p) => Math.hypot(p.x - MALECON_SPAWN.x, p.y - MALECON_SPAWN.y) > 520 && !parkAt(p.x, p.y));
    if (!out) return;
    if (tutorialSeen) { storyUnlocks.weapon = true; syncHUD(); syncStoryUnlocksUI(); story.lesson = 5; coopSend({ ev: "c_lesson", n: 5 }); } else spawnFirstZombie(out);
    return;
  }
  if (story.lesson > 4) return;
  if (story.lesson === 4) { story.lesson = 5; return; }
  const z = zombies.find((q) => q.uid === story.lessonUid);
  if (!z) { setLesson(4); return; }
  const near = nearestOf(team, z.x, z.y), d = Math.hypot(near.x - z.x, near.y - z.y);
  if (d > 1700) { z.guard = false; story.lesson = 5; tutorialSeen = true; return; }
  z.state = "chasing"; z.targetX = near.x; z.targetY = near.y; z.alertHold = 5;
  if (story.lesson === 1 && d < 175) setLesson(2, { x: (near.x + z.x) / 2, y: (near.y + z.y) / 2 });
  else if (story.lesson === 2 && z.hp < z.maxHp) setLesson(3);
}

// --- Policía herido del Kennedy: entrega la primera arma de fuego
const nearCop = () => gameMode === "solo" && missionState.id === "officer" && story.cop && story.cop.state === "alive" && Math.hypot(player.x - story.cop.x, player.y - story.cop.y) < 84;
function talkToCop(char, mine) {
  story.cop.state = "talking";
  if (bagOpen) toggleBag(false);
  if (mine) coopSend({ ev: "c_cop", char });
  startTalk(COP_TALK.map(([who, text]) => [who === "yo" ? char : who, text]), { onDone: () => {
    story.cop.state = "dead";
    storyUnlocks.weapon = true;
    story.armed = true;
    if (mine) {
      player.soloOwned.pistol = SOLO_WEAPONS.pistol.magSize;
      player.reserveAmmo += 6;
      setSoloWeapon("pistol");
      openTutorial("gun_tut", "Tu primera arma", controlMode === "joystick"
        ? "Apunta con el joystick derecho para disparar. MIRA te da precisión y R recarga. Tienes 14 balas: cada disparo atrae más infectados."
        : `Clic izquierdo dispara, mantener clic derecho apunta con precisión y [${formatKeyLabel(keybinds.reload)}] recarga. Tienes 14 balas: cada disparo atrae más infectados.`);
    } else {
      player.soloOwned.baton = 0;
      setSoloWeapon("baton");
    }
    syncHUD();
    syncStoryUnlocksUI();
  } });
}
function spawnHorde() {
  const team = storyTeam(), cycle = getCycleState(), total = coop ? 14 : 9;
  for (let tries = 0, n = 0; n < total && tries < 500; tries++) {
    const near = team[n % team.length], ang = Math.random() * Math.PI * 2, d = 600 + Math.random() * 330;
    const x = near.x + Math.cos(ang) * d, y = near.y + Math.sin(ang) * d;
    if (pointHitsWorld(x, y, 22) || (tries < 300 && isPointInVision(x, y, 30))) continue;
    zombies.push({ ...createSoloZombie("normal", x, y, cycle), state: "alerted", targetX: near.x, targetY: near.y, alertHold: 8, horde: true });
    n++;
  }
  shake = Math.max(shake, 7);
}

function updateStory(dt) {
  const team = storyTeam(), id = missionState.unlocked ? missionState.id : "";
  if (story.gear === "collect" && player.bag.wood > 0 && player.bag.tape > 0) {
    openTutorial("craft_tut", "Fabricar", `Con una rama y cuerda puedes armar un garrote. ${isTouchUI() ? "Toca 🎒" : `Pulsa [${formatKeyLabel(keybinds.bag)}] o haz clic en 🎒`} para abrir tu mochila.`);
    return;
  }
  if (id === "kennedy" && inKennedy(player.x, player.y)) goMission("officer");
  else if (id === "station" && player.insideBuilding && player.insideBuilding.story) goMission("free");
  if (!isMpHost() || !team.length) return;
  updateLesson(team);
  if (id !== "horde") return;
  story.hordeTime += dt;
  const horde = zombies.filter((z) => z.horde);
  horde.forEach((z) => { // No se distraen mientras dure el ataque
    if (z.state !== "wandering" && z.state !== "dispersing" && z.state !== "sleeping") return;
    const p = nearestOf(team, z.x, z.y);
    z.state = "alerted"; z.targetX = p.x; z.targetY = p.y; z.alertHold = 5;
  });
  const away = team.every((p) => Math.hypot(p.x - PARQUE_KENNEDY.x, p.y - PARQUE_KENNEDY.y) > 1900);
  if (story.hordeTime > 4 && (horde.length <= 2 || away || story.hordeTime > 100)) goMission("station");
}

// --- Minimapa
let mapOpen = false;
const minimap = elMinimap ? new Minimap({
  mini: document.getElementById("az-minimap-canvas"),
  canvas: document.getElementById("az-map-canvas"),
  getView: () => {
    const goal = missionTarget(), markers = [];
    if (missionIndex(missionState.id) >= missionIndex("station")) STATIONS.forEach((s) => markers.push({ kind: "station", x: s.x, y: s.y }));
    if (story.gear || (soloIntro && soloIntro.phase === "map_tut")) worldItems.forEach((it) => { if (it.tut && !it.taken) markers.push({ kind: "item", x: it.x, y: it.y }); });
    Object.values(remotePeers).forEach((p) => markers.push({ kind: "mate", x: p.x, y: p.y, color: p.downed ? "#f87171" : "#4ade80" }));
    if (goal) markers.push({ kind: "goal", x: goal.x, y: goal.y });
    return { x: player.x, y: player.y, angle: player.aimAngle, markers };
  }
}) : null;
function toggleMap(force) {
  if (!minimap || (gameMode !== "solo" && force !== false)) return;
  const open = typeof force === "boolean" ? force : !mapOpen;
  if (open && (!storyUnlocks.map || gameOver || player.downed || player.dead || isSelfFrozen() || shelfModalOpen || paused)) return;
  mapOpen = open;
  keys.clear(); mouse.down = false; touchFireHeld = false;
  elMapModal.classList.toggle("hidden", !open);
  minimap.show(open);
}
function updateMinimap(now) {
  if (gameMode !== "solo" || !minimap || !storyUnlocks.map) return;
  minimap.tick(now);
  const goal = missionTarget(), txt = goal ? `${Math.round(Math.hypot(goal.x - player.x, goal.y - player.y) / PX_PER_M)} m` : "";
  if (elMinimapDist && elMinimapDist.textContent !== txt) elMinimapDist.textContent = txt;
}
if (elMinimap) elMinimap.addEventListener("click", (e) => { e.stopPropagation(); if (soloIntro && soloIntro.phase === "map_tut") advanceSoloIntro(); toggleMap(); elMinimap.blur(); });
if (elMapModal) elMapModal.querySelectorAll("[data-map]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.map === "close") toggleMap(false); else minimap.zoom(b.dataset.map === "in" ? 1.4 : 1 / 1.4);
}));

// --- Dibujo: materiales del suelo y policía
function drawMaterial(g, x, y, item) {
  g.save(); g.translate(x, y);
  if (item === "wood") { g.rotate(-0.5); R(g, -17, -3, 34, 6, "#1c130c"); R(g, -16, -2, 32, 4, "#7c5a37"); R(g, -16, -2, 32, 1, "#a98254"); R(g, 4, -8, 3, 7, "#6b4d2f"); R(g, -9, 2, 3, 6, "#6b4d2f"); }
  else if (item === "tape") { g.strokeStyle = "#3d3222"; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 9, 6, 0, 0, 7); g.stroke(); g.strokeStyle = "#cdb483"; g.lineWidth = 3.4; g.stroke(); R(g, 7, 2, 9, 3, "#cdb483"); }
  else { g.rotate(0.35); R(g, -13, -3, 26, 7, "#0f141a"); R(g, -12, -2, 24, 5, "#7b8794"); R(g, -12, -2, 24, 1, "#cbd5e1"); R(g, -4, -7, 6, 14, "#566270"); }
  g.restore();
}
function drawCop(g, x, y, state) {
  const frame = sprites.cop.down.idle[0], dead = state === "dead";
  g.fillStyle = "rgba(90,16,20,0.55)"; g.beginPath(); g.ellipse(x - 10, y + 3, dead ? 34 : 24, dead ? 13 : 9, 0, 0, Math.PI * 2); g.fill();
  g.save();
  g.translate(x, y - (dead ? 8 : 2)); g.rotate(dead ? -1.42 : -0.5);
  g.drawImage(frame, -DRAW_PLAYER / 2, dead ? -72 : -76, DRAW_PLAYER, DRAW_PLAYER);
  g.restore();
}

if (elInjuryTutOverlay) {
  elInjuryTutOverlay.addEventListener("click", (e) => {
    e.stopPropagation();
    // En PC solo se avanza con Enter; en móvil tocando la pantalla
    if (isTouchUI()) advanceSoloIntro();
  });
}

function goToStartScreen() {
  cancelStoryLoading();
  stopRoundsMusic();
  clearSoloIntroUI();
  azAudio.updateFootsteps({ moving: false, disabled: true });
  clearLoadingBarrierTimers();
  loadBarrierActive = false; loadCompleteCb = null;
  if (lobby) lobby.leave();
  useRoundsLobby();
  remotePeers = {};
  gameMode = "menu";
  paused = false; bagOpen = false; missionOpen = false; shelfModalOpen = false; joyModalOpen = false; gameOver = false; player.downed = false; player.dead = false; player.bleedOutTimer = 0; launchingMatch = false;
  revivingTargetId = null; reviveProgress = 0; alertTimer = 0;
  searchingShelf = null; searchTimer = 0; openShelf = null; activeShelf = null;
  searchingCrate = null; crateSearchTimer = 0; activeAmmoCrate = null;
  if (elMissionModal) elMissionModal.classList.add("hidden");
  setStoryBanner("");
  if (elBleedVignette) { elBleedVignette.classList.add("hidden"); elBleedVignette.style.opacity = "0"; }
  if (elDownedOverlay) elDownedOverlay.classList.remove("dead-banner");
  hideAllScreens();
  showGameHUD(false);
  if (elFadeBlack) { elFadeBlack.classList.add("hidden"); elFadeBlack.classList.remove("active"); }
  if (elBlinkOverlay) { elBlinkOverlay.classList.add("hidden"); elBlinkOverlay.classList.remove("animating"); }
  if (elStartScreen) elStartScreen.classList.remove("hidden");
  applyControlMode(controlMode);
  startLobbyMusic();
  ctx.fillStyle = "#040c09"; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
function renderMissionsUI() {
  if (!elMissionList) return;
  const goal = missionTarget(), dirs = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"];
  let where = "";
  if (goal) {
    const ang = Math.atan2(goal.y - player.y, goal.x - player.x);
    where = `<div class="az-mission-dist">${dirs[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]} Objetivo a ${Math.round(Math.hypot(goal.x - player.x, goal.y - player.y) / PX_PER_M)} m</div>`;
  }
  elMissionList.innerHTML = MISSIONS.slice(0, missionIndex(missionState.id) + 1).reverse().map((m, i) => `
    <div class="az-mission-item${i ? " done" : ""}">
      <div class="az-mission-item-head">
        <strong>${i ? "✓ " : "🎯 "}${m.title}</strong>
        <span class="az-mission-badge">${i ? "COMPLETADA" : "ACTIVA"}</span>
      </div>
      ${i ? "" : `<p class="az-mission-desc">${m.desc}</p>${where}`}
    </div>`).join("");
}
function toggleMissions(force) {
  if (gameMode !== "solo" || !hasUnlock("missions") || gameOver || player.downed || player.dead) return;
  missionOpen = typeof force === "boolean" ? force : !missionOpen;
  if (missionOpen) {
    bagOpen = false; paused = false; shelfModalOpen = false; joyModalOpen = false; openShelf = null;
    missionState.unread = false;
    if (elBagModal) elBagModal.classList.add("hidden");
    if (elPauseModal) elPauseModal.classList.add("hidden");
    if (elShelfModal) elShelfModal.classList.add("hidden");
    if (elJoyModal) elJoyModal.classList.add("hidden");
    renderMissionsUI();
    if (elMissionModal) elMissionModal.classList.remove("hidden");
    syncStoryUnlocksUI();
  } else if (elMissionModal) elMissionModal.classList.add("hidden");
}
function toggleBag(force) {
  if ((gameMode !== "solo" && gameMode !== "rounds") || gameOver || player.downed || player.dead) return;
  bagOpen = typeof force === "boolean" ? force : !bagOpen;
  if (bagOpen) {
    paused = false; missionOpen = false; shelfModalOpen = false; joyModalOpen = false; openShelf = null;
    if (elPauseModal) elPauseModal.classList.add("hidden");
    if (elMissionModal) elMissionModal.classList.add("hidden");
    if (elShelfModal) elShelfModal.classList.add("hidden");
    if (elJoyModal) elJoyModal.classList.add("hidden");
    renderBagUI();
    if (elBagModal) elBagModal.classList.remove("hidden");
  } else if (elBagModal) elBagModal.classList.add("hidden");
  // ¡NO se limpia keys ni se pausa el juego para poder moverse y agarrar cosas!
}
function togglePause(force) {
  if ((gameMode !== "solo" && gameMode !== "rounds") || gameOver) return;
  paused = typeof force === "boolean" ? force : !paused;
  if (paused) {
    bagOpen = false; missionOpen = false; shelfModalOpen = false; openShelf = null;
    if (elBagModal) elBagModal.classList.add("hidden");
    if (elMissionModal) elMissionModal.classList.add("hidden");
    if (elShelfModal) elShelfModal.classList.add("hidden");
    const inj = Object.values(player.injuries).filter(Boolean).length;
    if (elPauseKicker) elPauseKicker.textContent = gameMode === "rounds" ? `Casa de Contención · Ronda ${toRoman(roundNum)}` : `${charName(playerChar)} · Miraflores, Lima`;
    if (elPauseStats) {
      elPauseStats.textContent = gameMode === "rounds"
        ? `Ronda: ${toRoman(roundNum)} · Puntos: ${points} · Eliminados: ${player.kills}`
        : `Eliminados: ${player.kills} · HP: ${Math.ceil(player.hp)} · Lesiones: ${inj}`;
    }
    if (elPauseModal) elPauseModal.classList.remove("hidden");
  } else if (elPauseModal) elPauseModal.classList.add("hidden");
  mouse.down = false;
  if (paused) {
    touchInteractHeld = false;
    touchInteractPointerId = null;
    if (elTbtnDoor) elTbtnDoor.classList.remove("active");
  }
  // ¡El juego NO se detiene al abrir el menú de pausa ni la mochila!
}

// Estadísticas del personaje y su nivel en Supervivencia; las rondas usan los valores base iguales para todos
function applyCharacterStats(charId) {
  if (elLevelPill) {
    const { level, exp } = getProfileLevel();
    elLevelPill.classList.toggle("hidden", !charId);
    elLevelPill.textContent = `Nv ${level}`;
    elLevelPill.title = charId ? `${charName(charId)} · Nivel ${level} · EXP ${exp} / 100` : "";
  }
  const st = charId ? getCharacterStats(charId) : null;
  player.maxHp = st ? st.salud : 100;
  player.maxStamina = st ? st.energia : 100;
  player.baseWalk = 122 * (st ? st.speedMult : 1);
  player.baseRun = 192 * (st ? st.speedMult : 1);
  player.damageTaken = st ? st.damageTaken : 1;
  player.staminaRegen = st ? st.staminaRegen : 1;
  player.meleeSpeed = st ? st.meleeSpeed : 1;
  player.meleeDamage = st ? st.meleeDamage : 1;
}
function resetPlayerCommon(x, y, isMp) {
  applyCharacterStats(isMp ? null : playerChar);
  stopLobbyMusic();
  clearSoloIntroUI();
  setStoryBanner("");
  player.x = x; player.y = y; player.floor = 0; player.floorCd = 0;
  player.hp = player.maxHp; player.stamina = player.maxStamina; player.exhausted = false; exhaustStartTime = 0;
  player.timeSinceDamage = 0; player.regenHudTimer = 0;
  azAudio.updateFootsteps({ moving: false, disabled: true });
  if (elHoloPanel) elHoloPanel.classList.remove("exhausted");
  if (elHoloBodyWrap) elHoloBodyWrap.classList.remove("zoom-chest", "zoom-head", "zoom-torso", "zoom-arm-l", "zoom-arm-r", "zoom-leg-l", "zoom-leg-r");
  holoZoomZone = null; holoZoomTimer = 0;
  if (elBleedVignette) { elBleedVignette.classList.add("hidden"); elBleedVignette.style.opacity = "0"; }
  if (elDownedOverlay) elDownedOverlay.classList.remove("dead-banner");
  player.hurtTimer = 0; player.knockVx = 0; player.knockVy = 0;
  player.downed = false; player.selfRevive = false; player.dead = false; player.downCount = 0; player.reviveTimer = 0; player.bleedOutTimer = 0;
  player.reloading = false; player.reloadTimer = 0;
  player.fireCd = 0; player.shoveCd = 0; player.recoil = 0; player.muzzleTimer = 0; player.kills = 0;
  player.insideBuilding = null;
  player.hurtFlash = emptyHurtFlash();
  player.injuries = emptyInjuries();
  player.bag = { bandage: 0, medkit: 0, energy: 0 };
  tracers = []; particles = []; noiseRings = []; corpses = []; popups = []; quotes = [];
  ammoDrops = []; nextAmmoDropUid = 1;
  grenades = []; craters = []; player.grenades = isMp ? 2 : 0;
  paused = false; bagOpen = false; missionOpen = false; shelfModalOpen = false; joyModalOpen = false; gameOver = false; alertTimer = 0; shake = 0;
  if (elMissionModal) elMissionModal.classList.add("hidden");
  revivingTargetId = null; reviveProgress = 0;
  helpingPeerId = null; helpProgress = 0;
  diggingRubbleId = null; rubbleSyncTimer = 0;
  activeDoor = null; activeWallWeapon = null;
  activeShelf = null; searchingShelf = null; searchTimer = 0; openShelf = null;
  activeAmmoCrate = null; searchingCrate = null; crateSearchTimer = 0;
  activePolice = null; activeWorldWeapon = null; adsHeld = false; touchAdsToggle = false; adsProgress = 0; meleeSwingTimer = 0;
  if (elTbtnAds) { elTbtnAds.classList.remove("active"); elTbtnAds.setAttribute("aria-pressed", "false"); }
  dayTime = DAY_START_OFFSET; soloSpawnTimer = 2.0; lastIsNight = isMp; timeHudTimer = 0;
  storyUnlocks = {
    stamina: !!isMp, holo: !!isMp, bag: !!isMp, missions: false,
    run: !!isMp, interact: !!isMp, weapon: !!isMp, grenade: !!isMp, map: false
  };
  missionState = { id: "kennedy", unlocked: false, unread: false };
  story = newStory();
  talk = null;
  renderTalk();
  toggleMap(false);
  hideMissionToast();
  player.durability = {};
}

function startSoloGame() {
  if (!coop && lobby) lobby.leave();
  remotePeers = {};
  gameMode = "solo";
  const buildWorld = () => {
    buildings = createMirafloresBuildings();
    policeBodies = createPoliceBodies(buildings);
    worldWeapons = createWorldWeapons(buildings);
    worldItems = createWorldItems();
  };
  if (coop) withSeed(coopSeed, buildWorld);
  else buildWorld();
  chunkRenderer.clear();
  chunkRenderer = new MirafloresChunkRenderer(buildings);
  resetPlayerCommon(MALECON_SPAWN.x, MALECON_SPAWN.y, false);
  if (elMissionKicker) elMissionKicker.textContent = `Historia · ${charName(playerChar)}`;
  syncRetryUI();
  // Solo trae su mochila con 1 bebida energizante y poca energía tras despertar de la siesta
  player.bag = { bandage: 0, medkit: 0, energy: 1 };
  player.stamina = 34;
  player.weaponId = "pistol"; player.soloWeapon = "fists";
  player.soloOwned = { fists: 0 }; // Despierta con las manos vacías
  story.cop = { ...freeSpotNear(PARQUE_KENNEDY.x + 200, PARQUE_KENNEDY.y + 90), state: "alive" };
  player.ammo = 0; player.reserveAmmo = 0; player.grenades = 0;
  player.ownedWeapons = {};
  wakeTimer = 0;
  hideAllScreens();
  showGameHUD(true);
  applyControlMode(controlMode);
  camX = player.x - VIEW_W / 2;
  camY = player.y - VIEW_H / 2;
  nextZombieUid = 1;
  if (isMpHost()) populateInitialZombies();
  else zombies = [];
  if (coop) startCoopSpawn();
  buildShellsUI();
  syncHUD();
  syncStoryUnlocksUI();
  if (!coop) startSoloIntro();
}

// Inicio en pareja: conversación al despertar en lugar del tutorial básico
function startCoopSpawn() {
  const now = performance.now();
  const side = lobby.isHost ? -1 : 1;
  player.x = MALECON_SPAWN.x + side * 30;
  player.stamina = player.maxStamina;
  camX = player.x - VIEW_W / 2;
  netSyncTimer = 0; zombieSyncTimer = 0; coopHouseTick = 0;
  lobbyRoster.filter((p) => !p.isLocal).forEach((p) => {
    remotePeers[p.id] = {
      id: p.id, name: charName(p.char), char: p.char, weapon: null, tint: lobby.isHost ? 1 : 0,
      x: MALECON_SPAWN.x - side * 30, y: MALECON_SPAWN.y, floor: 0,
      aimAngle: Math.PI / 2, dir: "down", walkTime: 0, running: false, moving: false,
      downed: false, dead: false, revivingId: null, reviveProg: 0, muzzleTimer: 0, injCount: 0, points: 0, kills: 0, lastSeen: now
    };
  });
  startCoopScene();
}
function syncRetryUI() {
  const wait = coop && !isMpHost();
  if (elRetryBtn) elRetryBtn.textContent = wait ? "Esperando al anfitrión" : "Despertar";
}
// Reintentar / reiniciar en Supervivencia. En pareja lo decide el anfitrión.
function restartStory() {
  if (!coop) { showStoryLoadingScreen(); return; }
  if (isMpHost()) startCoopAsHost();
  else showSpecialAlert("Solo el anfitrión puede reiniciar", 2.4);
}
function startCoopAsHost() {
  const seed = Math.floor(Math.random() * 1e9) + 1;
  if (lobby.startDirect({ seed })) launchCoop(seed);
}
function launchCoop(seed) {
  coop = true;
  coopSeed = Number(seed) || 1;
  playerChar = lobbyRoster.find((p) => p.isLocal)?.char || playerChar;
  if (storySetup) storySetup.close();
  stopLobbyMusic();
  hideAllScreens();
  showGameHUD(false);
  clearSoloIntroUI();
  showRandomLoadingScreen(startSoloGame, {
    first: "Despertando en el Malecón Cisneros...",
    stages: [
      { at: 18, txt: "Generando las calles de Miraflores..." },
      { at: 44, txt: "Plantando árboles del malecón..." },
      { at: 68, txt: "Sincronizando a Gabo y Jose..." },
      { at: 90, txt: "Despertando a los infectados..." }
    ]
  });
}

function startRoundsGame(withWakeBlink = false) {
  gameMode = "rounds";
  stopLobbyMusic();
  startRoundsMusic();
  if (isMpHost()) {
    currentMapSeed = Math.floor(Math.random() * 999999) + 1;
    if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "map_seed", mapId: selectedMpMap, seed: currentMapSeed });
  }
  loadRoundsMap(selectedMpMap, currentMapSeed);
  const spawnX = roundsHouse.mapId === "mall" ? 1200 : 1140;
  const spawnY = roundsHouse.mapId === "mall" ? 1080 : 1080;
  resetPlayerCommon(spawnX, spawnY, true);
  player.weaponId = "pistol";
  player.ownedWeapons = {
    pistol: { ammo: WEAPON_CATALOG.pistol.magSize, mags: WEAPON_CATALOG.pistol.maxMags },
    knife: { ammo: 0, mags: 0 }
  };
  player.ammo = WEAPON_CATALOG.pistol.magSize;
  points = 0; zombies = []; roundWaitTimer = 0; nextZombieUid = 1; zombieSyncTimer = 0;
  remotePeers = {};
  const now = performance.now();
  lobbyRoster.filter((p) => !p.isLocal).forEach((p, idx) => {
    remotePeers[p.id] = {
      id: p.id, name: p.name, suit: p.suit, tint: p.tint || (idx + 1),
      x: spawnX + (idx % 2 === 0 ? -48 : 48), y: spawnY + (idx >= 2 ? 42 : 0), floor: 0,
      aimAngle: -Math.PI / 2, dir: "up", walkTime: 0, running: false, moving: false,
      downed: false, revivingId: null, reviveProg: 0, muzzleTimer: 0, points: 0, kills: 0, lastSeen: now
    };
  });
  const mySlot = Math.max(0, lobbyRoster.findIndex((p) => p.isLocal));
  if (mySlot > 0) {
    player.x = spawnX + (mySlot % 2 === 1 ? -54 : 54);
    player.y = spawnY + (mySlot >= 2 ? 46 : 0);
  }
  hideAllScreens();
  showGameHUD(true);
  applyControlMode(controlMode);
  camX = player.x - VIEW_W / 2;
  camY = player.y - VIEW_H / 2;
  buildShellsUI();
  if (isMpHost()) queueRound(1);
  else {
    roundNum = 1;
    if (elRoundCornerNum) elRoundCornerNum.textContent = toRoman(1);
    syncHUD();
  }

  if (withWakeBlink && elBlinkOverlay) {
    wakeTimer = 2.1;
    elBlinkOverlay.classList.remove("hidden", "animating");
    void elBlinkOverlay.offsetWidth;
    elBlinkOverlay.classList.add("animating");
    setTimeout(() => {
      if (elBlinkOverlay) { elBlinkOverlay.classList.add("hidden"); elBlinkOverlay.classList.remove("animating"); }
    }, 2850);
  }
}

function getExpectedRosterCount() {
  return Math.max(1, lobbyRoster.length || 1);
}
function updateLoadingBarrierStatus() {
  if (!loadBarrierActive || !elLoadStatus) return;
  const total = getExpectedRosterCount();
  const ready = Math.min(total, readyPeers.size);
  if (ready < total) {
    elLoadStatus.textContent = `Esperando a los demás supervivientes (${ready}/${total})...`;
  } else {
    elLoadStatus.textContent = "¡Todos listos! Entrando al mapa...";
  }
}
function clearLoadingBarrierTimers() {
  if (loadBarrierPingId) { clearInterval(loadBarrierPingId); loadBarrierPingId = null; }
  if (loadBarrierTimeoutId) { clearTimeout(loadBarrierTimeoutId); loadBarrierTimeoutId = null; }
}
function checkAllLoadedAndRelease() {
  if (!loadBarrierActive || !isMpHost()) return;
  const expectedIds = lobbyRoster.map((p) => p.id).filter(Boolean);
  const everyoneReady = expectedIds.length <= 1
    ? localMapReady
    : expectedIds.every((id) => readyPeers.has(id));
  if (everyoneReady) {
    if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "all_ready_go" });
    releaseLoadingBarrier();
  }
}
function releaseLoadingBarrier() {
  if (!loadBarrierActive) return;
  loadBarrierActive = false;
  clearLoadingBarrierTimers();
  if (elLoadFill) elLoadFill.style.width = "100%";
  if (elLoadPct) elLoadPct.textContent = "100%";
  if (elLoadStatus) elLoadStatus.textContent = "¡Todos listos! Entrando al mapa...";
  const cb = loadCompleteCb;
  loadCompleteCb = null;
  setTimeout(() => {
    if (elLoadingScreen) elLoadingScreen.classList.add("hidden");
    if (typeof cb === "function") cb();
  }, 320);
}

// ---- PANTALLA DE CARGA DEL MODO HISTORIA ----
let storyLoadTimer = null;
let storyLoadActive = false;
let storyLoadWaiting = false;
function cancelStoryLoading() {
  if (storyLoadTimer) clearTimeout(storyLoadTimer);
  storyLoadTimer = null;
  storyLoadActive = false;
  storyLoadWaiting = false;
  if (elLoadContinue) elLoadContinue.classList.add("hidden");
}
function finishStoryLoading() {
  if (!storyLoadWaiting) return;
  cancelStoryLoading();
  if (elLoadingScreen) elLoadingScreen.classList.add("hidden");
  startSoloGame();
}
function showStoryLoadingScreen() {
  cancelStoryLoading();
  hideAllScreens();
  gameMode = "loading";
  storyLoadActive = true;
  currentTipIdx = Math.floor(Math.random() * LOADING_TIPS.length);
  if (elLoadTipText) elLoadTipText.textContent = LOADING_TIPS[currentTipIdx];
  if (elLoadFill) elLoadFill.style.width = "0%";
  if (elLoadPct) elLoadPct.textContent = "0%";
  if (elLoadStatus) elLoadStatus.textContent = "Despertando en el Malecón Cisneros...";
  if (elLoadingScreen) elLoadingScreen.classList.remove("hidden");
  const stages = [
    { at: 22, txt: "Generando las calles de Miraflores..." },
    { at: 48, txt: "Plantando árboles del malecón..." },
    { at: 72, txt: "Despertando a los infectados..." },
    { at: 90, txt: "Atenuando iluminación exterior..." }
  ];
  let pct = 0, stageIdx = 0;
  const step = () => {
    if (!storyLoadActive) return;
    pct = Math.min(100, pct + 5 + Math.floor(Math.random() * 12));
    if (elLoadFill) elLoadFill.style.width = `${pct}%`;
    if (elLoadPct) elLoadPct.textContent = `${pct}%`;
    while (stageIdx < stages.length && pct >= stages[stageIdx].at) {
      if (elLoadStatus) elLoadStatus.textContent = stages[stageIdx].txt;
      stageIdx++;
    }
    if (pct >= 100) {
      storyLoadTimer = null;
      storyLoadWaiting = true;
      if (elLoadStatus) elLoadStatus.textContent = "Carga completa";
      if (elLoadContinue) {
        elLoadContinue.textContent = isTouchUI() ? "Toca la pantalla para continuar" : "Pulsa cualquier tecla para continuar";
        elLoadContinue.classList.remove("hidden");
      }
      return;
    }
    storyLoadTimer = setTimeout(step, 260 + Math.random() * 320);
  };
  storyLoadTimer = setTimeout(step, 380);
}

function showRandomLoadingScreen(onComplete, story = null) {
  gameMode = "loading";
  localMapReady = false;
  readyPeers = new Set();
  loadBarrierActive = true;
  loadCompleteCb = onComplete;
  clearLoadingBarrierTimers();

  currentTipIdx = Math.floor(Math.random() * LOADING_TIPS.length);
  if (elLoadTipText) elLoadTipText.textContent = LOADING_TIPS[currentTipIdx];
  if (elLoadFill) elLoadFill.style.width = "0%";
  if (elLoadPct) elLoadPct.textContent = "0%";
  if (elLoadStatus) elLoadStatus.textContent = story ? story.first : "Preparando mapa...";
  if (elLoadContinue) elLoadContinue.classList.add("hidden");
  if (elLoadingScreen) elLoadingScreen.classList.remove("hidden");

  const mapTitle = selectedMpMap === "mall" ? "Centro comercial" : "La mansión";
  const stages = story ? story.stages : [
    { at: 18, txt: `Cargando mapa: ${mapTitle}...` },
    { at: 44, txt: selectedMpMap === "mall" ? "Preparando pisos, escaleras y barricadas..." : "Preparando hologramas, ventanas y cajas..." },
    { at: 68, txt: "Sincronizando supervivientes..." },
    { at: 90, txt: "Atenuando iluminación exterior..." }
  ];
  let pct = 0;
  let stageIdx = 0;
  let prepped = false;

  const markLocalReady = () => {
    if (localMapReady) return;
    localMapReady = true;
    const myId = lobby?.localId || "local";
    readyPeers.add(myId);
    updateLoadingBarrierStatus();
    if (!lobby || !lobby.inRoom || getExpectedRosterCount() <= 1) {
      releaseLoadingBarrier();
      return;
    }
    const ping = () => {
      if (loadBarrierActive && lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "map_ready" });
    };
    ping();
    loadBarrierPingId = setInterval(ping, 550);
    // Respaldo de seguridad si un jugador perdió conexión durante la carga
    loadBarrierTimeoutId = setTimeout(() => {
      if (loadBarrierActive) {
        if (isMpHost() && lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "all_ready_go" });
        releaseLoadingBarrier();
      }
    }, 18000);
    if (isMpHost()) checkAllLoadedAndRelease();
  };

  const step = () => {
    if (!loadBarrierActive) return;
    if (stageIdx === 1 && !prepped) {
      prepped = true;
      if (!story) loadRoundsMap(selectedMpMap);
    }
    const jump = 6 + Math.floor(Math.random() * 14);
    pct = Math.min(94, pct + jump);
    if (elLoadFill) elLoadFill.style.width = `${pct}%`;
    if (elLoadPct) elLoadPct.textContent = `${pct}%`;
    while (stageIdx < stages.length && pct >= stages[stageIdx].at) {
      if (elLoadStatus) elLoadStatus.textContent = stages[stageIdx].txt;
      stageIdx++;
    }
    if (pct >= 94) {
      markLocalReady();
      return;
    }
    const pauseMs = Math.random() < 0.35 ? (340 + Math.random() * 420) : (110 + Math.random() * 170);
    setTimeout(step, pauseMs);
  };
  setTimeout(step, 240);
}

function launchRoundsSequence(broadcast = true) {
  if (launchingMatch || !lobby) return;
  launchingMatch = true;
  stopLobbyMusic();
  if (elBtnLobbyStart) elBtnLobbyStart.disabled = true;
  if (elLobbyScreen) elLobbyScreen.classList.add("cinematic");
  lobby.callbacks.onShutdownDone = () => {
    lobby.leaveLobbyVisual();
    if (elLobbyScreen) {
      elLobbyScreen.classList.add("hidden");
      elLobbyScreen.classList.remove("cinematic");
    }
    showRandomLoadingScreen(() => {
      (roundsLobby ? roundsLobby.players : []).forEach((p) => sprites.suit(p.suit));
      startRoundsGame(true);
      if (elBtnLobbyStart) elBtnLobbyStart.disabled = false;
      launchingMatch = false;
    });
  };
  stopLobbyMusic();
  azAudio.playShutdown();
  lobby.beginShutdown(broadcast);
}

// ---- INTERACCIÓN: PUERTAS / BARRICADAS, ARMAS HOLOGRÁFICAS Y REANIMACIÓN ----
function findNearestDoor() {
  let best = null, bestD = 82;
  if (gameMode === "rounds") {
    for (let i = 0; i < roundsHouse.doors.length; i++) {
      const d = roundsHouse.doors[i];
      if (d.open || (d.floor || 0) !== (player.floor || 0)) continue;
      const dist = Math.hypot(player.x - (d.x + d.w / 2), player.y - (d.y + d.h / 2));
      if (dist < bestD) { bestD = dist; best = d; }
    }
    return best;
  }
  for (const i of houseIndexesIn(player.x - bestD, player.y - bestD, player.x + bestD, player.y + bestD)) {
    const b = buildings[i];
    for (let j = 0; j < b.doors.length; j++) {
      const d = b.doors[j];
      if (d.broken) continue;
      const c = rectCenter(d), dist = Math.hypot(player.x - c.x, player.y - c.y);
      if (dist < bestD) { bestD = dist; best = d; }
    }
  }
  return best;
}
function findNearestWallWeapon() {
  if (gameMode !== "rounds") return null;
  let best = null, bestD = 68;
  for (let i = 0; i < roundsHouse.wallWeapons.length; i++) {
    const ww = roundsHouse.wallWeapons[i];
    if ((ww.floor || 0) !== (player.floor || 0)) continue;
    const dist = Math.hypot(player.x - ww.x, player.y - ww.y);
    if (dist < bestD) { bestD = dist; best = ww; }
  }
  return best;
}
function findNearestDownedPeer() {
  if (!isNet() || player.downed || player.dead) return null;
  let best = null, bestD = 72;
  Object.values(remotePeers).forEach((p) => {
    if (!p.downed || p.dead || (p.floor || 0) !== (player.floor || 0)) return;
    const d = Math.hypot(player.x - p.x, player.y - p.y);
    if (d < bestD) { bestD = d; best = p; }
  });
  return best;
}
function findNearestInjuredPeer() {
  if (!isNet() || player.downed || player.dead) return null;
  let best = null, bestD = 72;
  Object.values(remotePeers).forEach((p) => {
    if (p.downed || p.dead || !(p.injCount > 0) || (p.floor || 0) !== (player.floor || 0)) return;
    const d = Math.hypot(player.x - p.x, player.y - p.y);
    if (d < bestD) { bestD = d; best = p; }
  });
  return best;
}
function switchWeapon(wId) {
  if (gameMode !== "rounds" || !player.ownedWeapons[wId] || player.weaponId === wId) return;
  const curDef = WEAPON_CATALOG[player.weaponId];
  if (curDef && !curDef.melee) player.ownedWeapons[player.weaponId].ammo = player.ammo;
  player.weaponId = wId;
  const nextDef = WEAPON_CATALOG[wId];
  player.ammo = nextDef && nextDef.melee ? 0 : player.ownedWeapons[wId].ammo;
  player.reloading = false;
  resetADS();
  if (nextDef && nextDef.melee) {
    adsHeld = false;
    touchAdsToggle = false;
    if (elTbtnAds) { elTbtnAds.classList.remove("active"); elTbtnAds.setAttribute("aria-pressed", "false"); }
  }
  buildShellsUI();
  playTone("square", nextDef?.melee ? 360 : 220, nextDef?.melee ? 520 : 180, 0.07, 0.06);
  showSpecialAlert(`${nextDef?.icon || "🔫"} ${nextDef?.name || wId}`, 1.4);
  syncHUD();
}
function toggleMpWeapon() {
  if (gameMode !== "rounds") return;
  const owned = MP_WEAPON_ORDER.filter((id) => Object.prototype.hasOwnProperty.call(player.ownedWeapons, id));
  if (owned.length <= 1) return;
  const idx = owned.indexOf(player.weaponId);
  switchWeapon(owned[(idx + 1) % owned.length]);
}
function findNearestAmmoCrate() {
  if (gameMode !== "rounds" || !roundsHouse || !roundsHouse.ammoCrates) return null;
  let best = null, bestD = 74;
  for (let i = 0; i < roundsHouse.ammoCrates.length; i++) {
    const cr = roundsHouse.ammoCrates[i];
    if ((cr.floor || 0) !== (player.floor || 0)) continue;
    const d = Math.hypot(player.x - cr.x, player.y - cr.y);
    if (d < bestD) { bestD = d; best = cr; }
  }
  return best;
}
function startCrateSearch(crate) {
  if (!crate || crate.cd > 0 || searchingCrate || gameOver || player.downed || player.dead) return;
  searchingCrate = crate;
  crateSearchTimer = CRATE_SEARCH_DURATION;
  mouse.down = false; touchFireHeld = false;
  player.moving = false; player.running = false; player.reloading = false;
  playTone("triangle", 220, 150, 0.14, 0.08);
  showSpecialAlert(`Rebuscando munición...`);
}
function findNearestShelf() {
  if (gameMode !== "solo" || !player.insideBuilding || !player.insideBuilding.shelves) return null;
  let best = null, bestD = 82;
  const shelves = player.insideBuilding.shelves, p = toLocal(player.insideBuilding.o, player.x, player.y);
  for (let i = 0; i < shelves.length; i++) {
    const s = shelves[i];
    const cx = Math.max(s.x, Math.min(p.x, s.x + s.w));
    const cy = Math.max(s.y, Math.min(p.y, s.y + s.h));
    const dist = Math.hypot(p.x - cx, p.y - cy);
    if (dist < bestD) { bestD = dist; best = s; }
  }
  return best;
}
function startShelfSearch(shelf) {
  if (!shelf || searchingShelf || gameOver || player.downed) return;
  searchingShelf = shelf;
  searchTimer = SHELF_SEARCH_DURATION;
  mouse.down = false; touchFireHeld = false;
  player.moving = false; player.running = false; player.reloading = false;
  playTone("triangle", 210, 140, 0.14, 0.08);
  const at = rectCenter(shelf);
  emitNoise(at.x, at.y, 95);
  showSpecialAlert(`Revisando ${shelf.name}...`);
}
function findNearestPoliceBody() {
  if (gameMode !== "solo") return null;
  let best = null, bestD = 68;
  for (let i = 0; i < policeBodies.length; i++) {
    const pb = policeBodies[i];
    if (pb.looted) continue;
    const dist = Math.hypot(player.x - pb.x, player.y - pb.y);
    if (dist < bestD) { bestD = dist; best = pb; }
  }
  return best;
}
function findNearestWorldWeapon() {
  if (gameMode !== "solo") return null;
  let best = null, bestD = 72;
  for (let i = 0; i < worldWeapons.length; i++) {
    const ww = worldWeapons[i];
    if (ww.taken) continue;
    if (ww.indoor && !player.insideBuilding) continue;
    const dist = Math.hypot(player.x - ww.x, player.y - ww.y);
    if (dist < bestD) { bestD = dist; best = ww; }
  }
  return best;
}
function findNearestItem() {
  if (gameMode !== "solo") return null;
  const it = nearestOf(worldItems.filter((q) => !q.taken && Math.abs(q.x - player.x) < 62 && Math.abs(q.y - player.y) < 62), player.x, player.y);
  return it && Math.hypot(it.x - player.x, it.y - player.y) < 62 ? it : null;
}
function setSoloWeapon(w) {
  if (gameMode !== "solo" || !SOLO_WEAPONS[w] || !Object.prototype.hasOwnProperty.call(player.soloOwned, w)) return;
  if (player.soloWeapon === w) return;
  // Guardar balas cargadas del arma actual
  const curDef = SOLO_WEAPONS[player.soloWeapon];
  if (curDef && !curDef.melee) player.soloOwned[player.soloWeapon] = player.ammo;
  player.soloWeapon = w;
  const nextDef = SOLO_WEAPONS[w];
  player.ammo = nextDef.melee ? 0 : (player.soloOwned[w] ?? nextDef.magSize);
  player.reloading = false;
  resetADS();
  if (nextDef.melee) {
    adsHeld = false;
    touchAdsToggle = false;
    if (elTbtnAds) { elTbtnAds.classList.remove("active"); elTbtnAds.setAttribute("aria-pressed", "false"); }
  }
  buildShellsUI();
  playTone("square", nextDef.melee ? 360 : 220, nextDef.melee ? 520 : 180, 0.07, 0.06);
  showSpecialAlert(`${nextDef.icon} ${nextDef.name}`);
  syncHUD();
}
function toggleSoloWeapon() {
  if (gameMode === "rounds") { toggleMpWeapon(); return; }
  if (gameMode !== "solo") return;
  const owned = soloOwnedList();
  if (owned.length <= 1) return;
  const idx = owned.indexOf(player.soloWeapon);
  setSoloWeapon(owned[(idx + 1) % owned.length]);
}
function interactAction() {
  if (player.downed || player.dead || paused || gameOver) return;
  if (shelfModalOpen) { closeShelfModal(); return; }
  if (isSearchingShelf()) return;
  if (gameMode === "rounds") {
    const cr = findNearestAmmoCrate();
    if (cr && !(cr.cd > 0)) {
      startCrateSearch(cr);
      return;
    }
    const ww = findNearestWallWeapon();
    if (ww) {
      const def = WEAPON_CATALOG[ww.weaponId];
      const owned = player.ownedWeapons[ww.weaponId];
      if (!owned) {
        if (points < def.price) { playDryClick(); showSpecialAlert(`Necesitas ${def.price} pts`); return; }
        points -= def.price;
        if (player.ownedWeapons[player.weaponId] && !WEAPON_CATALOG[player.weaponId]?.melee) player.ownedWeapons[player.weaponId].ammo = player.ammo;
        player.ownedWeapons[ww.weaponId] = { ammo: def.magSize, mags: def.maxMags };
        player.weaponId = ww.weaponId; player.ammo = def.magSize; player.reloading = false;
        playBuySfx(); buildShellsUI(); showSpecialAlert(`${def.name} adquirida`); syncHUD();
      } else {
        const curAmmo = player.weaponId === ww.weaponId ? player.ammo : owned.ammo;
        if (curAmmo >= def.magSize && owned.mags >= def.maxMags) { playDryClick(); showSpecialAlert("Munición al máximo"); return; }
        const halfPrice = Math.ceil(def.price / 2);
        if (points < halfPrice) { playDryClick(); showSpecialAlert(`Recarga: ${halfPrice} pts`); return; }
        points -= halfPrice; owned.ammo = def.magSize; owned.mags = def.maxMags;
        if (player.weaponId === ww.weaponId) { player.ammo = def.magSize; player.reloading = false; }
        playBuySfx(); showSpecialAlert(`Munición llena (-${halfPrice} pts)`); syncHUD();
      }
      return;
    }
    const d = findNearestDoor();
    if (d && !d.open) {
      if (d.kind === "rubble") {
        if (!touchInteractHeld) showSpecialAlert(controlMode === "joystick" ? "Mantén el botón E para excavar escombros (5s · 2.5s en equipo)" : "Mantén [E] para excavar escombros (5s · 2.5s en equipo)", 2.2);
        return;
      }
      if (points < d.cost) { playDryClick(); showSpecialAlert(`Necesitas ${d.cost} pts`); return; }
      points -= d.cost;
      onRoundsDoorOpened(d);
      zombieSyncTimer = 0;
      playDoorSfx(d.kind === "barricade"); playBuySfx(); showSpecialAlert(d.kind === "barricade" ? `${d.name} despejada` : `${d.name} abierta`);
      if (lobby) lobby.sendGamePacket({ ev: "door_open", doorId: d.id });
      syncHUD();
    }
    return;
  }
  // Con el compañero caído o herido al lado, la tecla sirve para ayudarlo
  if (coop && (findNearestDownedPeer() || findNearestInjuredPeer())) return;
  if (nearCop()) { talkToCop(playerChar, true); return; }
  const ww = findNearestWorldWeapon();
  if (ww) {
    const def = SOLO_WEAPONS[ww.weaponId];
    if (!def) return;
    ww.taken = true;
    coopSend({ ev: "c_take", k: "weapon", i: worldWeapons.indexOf(ww) });
    playLootSfx();
    const already = ww.weaponId in player.soloOwned;
    // El arma trae solo las balas que le quedaban
    if (!already) {
      player.soloOwned[ww.weaponId] = def.melee ? 0 : ww.rounds;
      storyUnlocks.weapon = true;
      if (!def.melee) story.armed = true;
      setSoloWeapon(ww.weaponId);
      showSpecialAlert(def.melee ? `${def.name} recogida` : `${def.name} recogida (${ww.rounds} balas)`, 2.8);
      syncStoryUnlocksUI();
    } else if (!def.melee) {
      player.reserveAmmo += ww.rounds;
      showSpecialAlert(`+${ww.rounds} balas de reserva`);
    }
    syncHUD();
    return;
  }
  const it = findNearestItem();
  if (it) {
    it.taken = true;
    coopSend({ ev: "c_take", k: "item", i: worldItems.indexOf(it) });
    gainItem(it.item, 1);
    playLootSfx();
    addPopup(it.x, it.y - 24, `+1 ${ITEM_DEFS[it.item].name}`, "#fdba74", 1.1);
    syncHUD();
    return;
  }
  const s = findNearestShelf();
  if (s) {
    if (s.searched) openShelfModal(s);
    else startShelfSearch(s);
    return;
  }
  const pb = findNearestPoliceBody();
  if (pb) {
    pb.looted = true;
    coopSend({ ev: "c_take", k: "police", i: policeBodies.indexOf(pb) });
    player.reserveAmmo += pb.ammo;
    playLootSfx();
    addPopup(pb.x, pb.y - 26, `+${pb.ammo} balas 9mm`, "#fde047", 1.1);
    showSpecialAlert(`+${pb.ammo} balas recuperadas`);
    syncHUD();
    return;
  }
  const d = findNearestDoor();
  if (!d || d.broken) return;
  if (d.locked) { playDryClick(); showSpecialAlert(hasGun() ? "Puerta cerrada · ¡Dispárale!" : "Está con llave"); return; }
  d.open = !d.open; sendDoor(d); playDoorSfx(false);
  const at = rectCenter(d);
  emitNoise(at.x, at.y, 110);
}

// ---- CADÁVERES (3 SEGUNDOS) ----
function addCorpse(z, cfg) {
  corpses.push({
    type: z.type, dir: z.dir, x: z.x, y: z.y,
    drawSize: cfg.drawSize, footOff: cfg.footOff,
    life: CORPSE_LIFE, maxLife: CORPSE_LIFE, flip: z.x > player.x ? "left" : "right"
  });
  if (corpses.length > MAX_CORPSES) corpses.shift();
}

// ---- GRANADAS (daño en área + cráteres en el mapa + GRANADE.mp3 1s antes) ----
function throwGrenade() {
  if ((gameMode !== "solo" && gameMode !== "rounds") || gameOver || paused || shelfModalOpen || player.downed || player.dead || isLocalReviving() || isBeingRevivedByPeer() || isSearchingShelf() || helpingPeerId || diggingRubbleId) return;
  if ((player.grenades || 0) <= 0) { playDryClick(); showSpecialAlert("Sin granadas", 1.2); return; }
  player.grenades--;
  const vx = Math.cos(player.aimAngle) * 405;
  const vy = Math.sin(player.aimAngle) * 405;
  const gx = player.x + Math.cos(player.aimAngle) * 18;
  const gy = player.y - 12 + Math.sin(player.aimAngle) * 12;
  grenades.push({
    x: gx, y: gy, vx, vy, z: 22, vz: 110,
    floor: player.floor || 0, fuseLeft: GRENADE_FUSE_SEC, soundPlayed: false, isLocal: true
  });
  if (isNet() && lobby && lobby.inRoom) {
    lobby.sendGamePacket({ ev: "grenade_throw", x: Math.round(gx), y: Math.round(gy), vx: Math.round(vx), vy: Math.round(vy), fl: player.floor || 0 });
  }
  playTone("triangle", 280, 140, 0.24, 0.08);
  syncHUD();
}
function detonateGrenade(gr) {
  const pos = { x: gr.x, y: gr.y, fl: gr.floor || 0 };
  azAudio.playExplosion(pos);
  const dPlayer = Math.hypot(player.x - gr.x, player.y - gr.y);
  if (dPlayer < 520) shake = Math.max(shake, Math.round(18 * (1 - dPlayer / 520)));
  noiseRings.push({ x: gr.x, y: gr.y, r: 16, maxR: GRENADE_BLAST_R * 1.35, life: 0.58 });
  // Daño visible al mapa: cráter / marca de quemadura persistente
  craters.push({ x: gr.x, y: gr.y, floor: gr.floor || 0, r: 42 + Math.random() * 14, rot: Math.random() * Math.PI * 2 });
  if (craters.length > MAX_CRATERS) craters.shift();
  // Escombros, chispas y humo
  for (let k = 0; k < 28; k++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 45 + Math.random() * 175;
    particles.push({
      x: gr.x, y: gr.y - 6,
      vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 36,
      g: 210, life: 0.45 + Math.random() * 0.4,
      color: k % 3 === 0 ? "#fde047" : (k % 3 === 1 ? "#fb923c" : "#57534e"),
      size: k % 4 === 0 ? 5 : 3
    });
  }
  // Daño en área a zombies (solo anfitrión o modo solo aplica daño real)
  if (isMpHost()) {
    const snap = [...zombies];
    for (let i = 0; i < snap.length; i++) {
      const z = snap[i];
      if (!z || z.hp <= 0 || (gameMode === "rounds" && (z.floor || 0) !== (gr.floor || 0))) continue;
      const dx = z.x - gr.x, dy = z.y - gr.y;
      const dist = Math.hypot(dx, dy);
      if (dist > GRENADE_BLAST_R + ZOMBIE_TYPES[z.type].radius) continue;
      const fall = Math.max(0.35, 1 - (dist / GRENADE_BLAST_R) * 0.65);
      const dmg = 18 * fall;
      const ux = dx / Math.max(1, dist), uy = dy / Math.max(1, dist);
      handleZombieDamage(z, dmg, z.x, z.y - 26, ux, uy, !!gr.isLocal, false, Math.round(52 * fall));
    }
  }
}

// ---- RECARGA CON ANIMACIÓN + DISPARO ----
function startReload() {
  if (gameOver || paused || shelfModalOpen || player.downed || isLocalReviving() || isSearchingShelf() || player.reloading) return;
  if (isSoloMelee()) return;
  const maxMag = getCurrentMagSize();
  if (player.ammo >= maxMag) return;
  if (gameMode === "rounds") {
    const ws = player.ownedWeapons[player.weaponId];
    if (!ws || ws.mags <= 0) { playDryClick(); showSpecialAlert("Sin cartuchos · Compra en holograma"); return; }
  } else if (player.reserveAmmo <= 0) {
    playDryClick();
    showSpecialAlert("Sin munición · Busca policías o comisarías");
    return;
  }
  player.reloading = true;
  resetADS();
  player.reloadTotal = getCurrentReloadTime();
  player.reloadTimer = player.reloadTotal;
  const rWId = getActiveWeaponDef().id || "pistol";
  playReloadSfx(rWId);
  if (isNet() && lobby && lobby.inRoom) {
    lobby.sendGamePacket({ ev: "reload", wId: rWId, x: Math.round(player.x), y: Math.round(player.y), fl: player.floor || 0 });
  }
  // ¡Cargador vacío saliendo volando hacia el suelo!
  particles.push({
    x: player.x + Math.cos(player.aimAngle) * 8,
    y: player.y - 36,
    vx: -Math.sin(player.aimAngle) * 32 + (Math.random() - 0.5) * 18,
    vy: -48,
    g: 230, life: 0.65, color: "#475569", size: 4
  });
  syncHUD();
}

function handleZombieDamage(z, dmg, hitX, hitY, dx, dy, isPlayerShot, isHeadshot, kbForce = 9) {
  const cfg = ZOMBIE_TYPES[z.type];
  const effDmg = dmg;
  // Invitado en multijugador: feedback visual inmediato + envía impacto y knockback real al anfitrión!
  if (isNet() && !isMpHost()) {
    z.hitFlash = 0.12;
    applyZombieKnockback(z, dx, dy, kbForce);
    playHitSfx(false, cfg.isSpecial, isHeadshot);
    for (let k = 0; k < (isHeadshot ? 10 : 6); k++) {
      const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.15;
      const spd = 32 + Math.random() * 88;
      const col = isHeadshot && k % 2 === 0 ? "#fde047" : (k % 2 === 0 ? "#8a221d" : "#d94862");
      particles.push({ x: hitX, y: hitY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 16, g: 120, life: 0.28, color: col, size: 2 });
    }
    if (lobby && z.uid) {
      lobby.sendGamePacket({ ev: "z_hit", uid: z.uid, dmg: effDmg, headshot: !!isHeadshot, dx, dy, kb: kbForce, hitX, hitY });
    }
    return;
  }

  z.hp -= effDmg; z.hitFlash = 0.12; z.state = "chasing"; z.targetX = player.x; z.targetY = player.y;
  applyZombieKnockback(z, dx, dy, kbForce);
  const dead = z.hp <= 0;

  if (gameMode === "rounds" && isPlayerShot) {
    points += 2;
    addPopup(hitX, hitY - 12, isHeadshot ? "¡CRÍTICO! +2" : "+2", isHeadshot ? "#fde047" : "#86efac", 0.55);
  } else if (isHeadshot && isPlayerShot) {
    addPopup(hitX, hitY - 12, "¡CRÍTICO!", "#fde047", 0.55);
  }

  playHitSfx(dead, cfg.isSpecial, isHeadshot);
  const spCount = dead ? 15 : (isHeadshot ? 10 : 6);
  for (let k = 0; k < spCount; k++) {
    const ang = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.15;
    const spd = 32 + Math.random() * 88;
    const col = isHeadshot && k % 2 === 0 ? "#fde047" : (k % 2 === 0 ? "#8a221d" : "#d94862");
    particles.push({ x: hitX, y: hitY, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 16, g: 120, life: dead ? 0.52 : 0.28, color: col, size: dead ? 3 : 2 });
  }

  if (dead) {
    onZombieKilledAudio(z);
    addCorpse(z, cfg);
    zombies = zombies.filter((item) => item !== z);
    if (isNet() && lobby && lobby.inRoom) {
      lobby.sendGamePacket({ ev: "z_dead", uid: z.uid, killerId: isPlayerShot ? lobby.localId : null, bounty: cfg.bounty });
    }
    rollAmmoDrop(z);
    if (isPlayerShot) {
      player.kills++;
      if (gameMode === "rounds") {
        points += cfg.bounty;
        addPopup(z.x, z.y - cfg.headOffY - 12, `+${cfg.bounty} pts`, "#4ade80", 0.9);
      }
    }
  }
}

function meleeAttack() {
  if (player.fireCd > 0) return;
  const wDef = getActiveWeaponDef();
  const heavy = !!wDef.heavy || wDef.id === "bat";
  const range = wDef.range || MELEE_RANGE;
  const dmg = (wDef.dmg || 1.5) * player.meleeDamage;
  const kb = wDef.kb || 24;
  player.stamina = Math.max(0, player.stamina - player.maxStamina * 0.10 / player.meleeSpeed); // Golpear más rápido no cansa más por segundo
  if (player.stamina <= 0 && !player.exhausted) {
    player.exhausted = true;
    exhaustStartTime = performance.now();
  }
  player.fireCd = (wDef.fireCd || 0.36) / player.meleeSpeed;
  player.recoil = heavy ? 5 : 3;
  meleeSwingTimer = heavy ? 0.24 : 0.2;
  meleeSwingAngle = player.aimAngle;
  playTone(heavy ? "triangle" : "sawtooth", heavy ? 190 : 310, 72, 0.12, 0.09);
  emitNoise(player.x, player.y, wDef.noise || 44);
  let hitCount = 0;
  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (z.hp <= 0 || (gameMode === "rounds" && (z.floor || 0) !== (player.floor || 0))) continue;
    const dx = z.x - player.x, dy = z.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > range + ZOMBIE_TYPES[z.type].radius) continue;
    const ang = Math.atan2(dy, dx);
    if (Math.abs(angleDiff(ang, player.aimAngle)) > (heavy ? 1.05 : 0.92)) continue;
    const ux = dx / Math.max(1, dist), uy = dy / Math.max(1, dist);
    handleZombieDamage(z, dmg, z.x, z.y - 30, ux, uy, true, false, kb);
    hitCount++;
  }
  if (hitCount > 0) { shake = Math.max(shake, heavy ? 6.5 : 3.5); wearMelee(); }
}

function tryAutoShoveBeforeShot() {
  if ((player.shoveCd || 0) > 0) return false;
  const targets = [];
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (!z || z.hp <= 0 || (gameMode === "rounds" && (z.floor || 0) !== (player.floor || 0))) continue;
    const dx = z.x - player.x, dy = z.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > AUTO_SHOVE_RANGE + (ZOMBIE_TYPES[z.type]?.radius || 13)) continue;
    if (Math.abs(angleDiff(Math.atan2(dy, dx), player.aimAngle)) > AUTO_SHOVE_HALF_ANG) continue;
    targets.push({ z, dx, dy, dist });
  }
  if (!targets.length) return false;
  player.shoveCd = AUTO_SHOVE_CD;
  player.fireCd = 0.24;
  player.recoil = 4;
  meleeSwingTimer = 0.20;
  meleeSwingAngle = player.aimAngle;
  playTone("sawtooth", 240, 76, 0.24, 0.11);
  emitNoise(player.x, player.y, 56);
  shake = Math.max(shake, 4.5);
  for (let i = 0; i < targets.length; i++) {
    const { z, dx, dy, dist } = targets[i];
    const ux = dx / Math.max(1, dist), uy = dy / Math.max(1, dist);
    handleZombieDamage(z, player.meleeDamage, z.x, z.y - 30, ux, uy, true, false, 60);
  }
  return true;
}

function shoot() {
  // ¡Ni el reanimado, ni el reanimante, ni quien revisa un estante pueden disparar! (Con mochila abierta SÍ!)
  if ((gameMode !== "solo" && gameMode !== "rounds") || gameOver || paused || shelfModalOpen || player.downed || player.dead || isLocalReviving() || isBeingRevivedByPeer() || isSearchingShelf() || helpingPeerId || diggingRubbleId || player.reloading || player.fireCd > 0) return;
  if (gameMode === "solo" && !storyUnlocks.weapon) return;
  if (isSoloMelee()) { meleeAttack(); return; }
  // Si hay zombies justo en frente y no está en cooldown (3s), da un empuje cuerpo a cuerpo antes de disparar
  if (tryAutoShoveBeforeShot()) return;
  if (player.ammo <= 0) { player.fireCd = 0.2; playDryClick(); syncHUD(); return; }

  const ads = isAimingADS();
  const wDef = getActiveWeaponDef();
  const baseCd = wDef.fireCd || FIRE_COOLDOWN;
  const cd = getFracturedArmCount() >= 2 ? baseCd * 2.0 : baseCd;
  player.ammo--;
  if (gameMode === "rounds" && player.ownedWeapons[player.weaponId]) player.ownedWeapons[player.weaponId].ammo = player.ammo;
  else if (gameMode === "solo") player.soloOwned[player.soloWeapon] = player.ammo;
  player.fireCd = cd; player.recoil = ads ? 3.5 : (wDef.id === "shotgun" || wDef.id === "autoshot" ? 8 : (wDef.id === "sniper" ? 9 : 5)); player.muzzleTimer = 0.06;
  shake = Math.min(11, shake + (wDef.id === "sniper" ? 9 : (wDef.id === "shotgun" || wDef.id === "autoshot" ? 7 : (wDef.id === "revolver" ? 5 : (ads ? 1.8 : 3)))));
  playGunshot(wDef.id || "pistol");
  emitNoise(player.x, player.y, wDef.noise || (gameMode === "rounds" ? 260 : 380));

  const pellets = wDef.pellets || 1;
  // ¡En modo mira la bala va MUCHO más recta!
  const headPenalty = player.injuries.head ? 0.13 : 0;
  const spread = (ads
    ? (wDef.adsSpread ?? (wDef.spread * 0.15))
    : (wDef.spread ?? 0.068)) + headPenalty;
  const baseDmg = (wDef.dmg || 1) * (gameMode === "solo" && ads ? 1.25 : 1);
  const kbPerPellet = wDef.kb ? (pellets > 1 ? Math.round(wDef.kb / 2.2) : wDef.kb) : 9;
  const baseRange = getBaseConeRange();
  const rawMaxDist = wDef.id === "sniper"
    ? baseRange * 2.4
    : (wDef.id === "shotgun" || wDef.id === "autoshot" ? baseRange * 0.85 : baseRange + 40);
  // ¡Al colocar la mira (ADS) el alcance sube a 2.6x (+30% visión en mira)!
  const maxDist = Math.round(rawMaxDist * (ads ? 2.6 : 1.0));
  const maxPierce = Math.max(1, wDef.pierce || 1);
  const ox = player.x + Math.cos(player.aimAngle) * 16;
  const oy = player.y - 40 + Math.sin(player.aimAngle) * 10;

  for (let p = 0; p < pellets; p++) {
    const ang = player.aimAngle + (Math.random() - 0.5) * spread;
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let hitX = ox + dx * maxDist, hitY = oy + dy * maxDist, hitDoor = null, hitStep = maxDist;
    const piercedHits = [];
    const seenZ = new Set();

    for (let d = 0; d <= maxDist; d += 5) {
      const px = ox + dx * d, py = oy + dy * d;
      if (gameMode === "rounds") {
        let wallHit = false;
        const fl = player.floor || 0;
        const walls = getRoundWalls(fl);
        for (let wi = 0; wi < walls.length; wi++) if (rectHitsCircle(walls[wi], px, py + 14, 2)) { wallHit = true; break; }
        if (!wallHit) {
          for (let di = 0; di < roundsHouse.doors.length; di++) {
            const dr = roundsHouse.doors[di];
            if ((dr.floor || 0) === fl && !dr.open && rectHitsCircle(dr, px, py + 14, 2)) { wallHit = true; break; }
          }
        }
        if (wallHit) { hitX = px; hitY = py; hitStep = d; break; }
      } else {
        const hit = sightBlockAt(px, py + 14, 2, 3);
        if (hit) { hitX = px; hitY = py; hitStep = d; if (hit !== true) hitDoor = hit; }
      }
      if (hitDoor || hitStep < maxDist) break;
      for (let i = 0; i < zombies.length; i++) {
        const z = zombies[i];
        if (z.hp <= 0 || seenZ.has(z) || (gameMode === "rounds" && (z.floor || 0) !== (player.floor || 0))) continue;
        if (!ads && !isPointInVision(z.x, z.y, 26)) continue;
        const cfg = ZOMBIE_TYPES[z.type];
        const bodyY = z.y - (z.state === "sleeping" ? 14 : 38);
        const headY = z.y - (z.state === "sleeping" ? 18 : cfg.headOffY);
        if (Math.hypot(px - z.x, py - bodyY) <= cfg.radius + 11 || Math.hypot(px - z.x, py - headY) <= cfg.headR + 6) {
          seenZ.add(z);
          piercedHits.push({ z, x: px, y: py, dist: d });
          if (piercedHits.length >= maxPierce) {
            hitX = px; hitY = py; hitStep = d;
            break;
          }
        }
      }
      if (piercedHits.length >= maxPierce) break;
    }

    tracers.push({ x1: ox, y1: oy, x2: hitX, y2: hitY, life: 0.08, color: wDef.color || "#e0f7fa" });
    if (isNet() && lobby) {
      lobby.sendGamePacket({ ev: "shot", wId: wDef.id || "pistol", x1: ox, y1: oy, x2: hitX, y2: hitY, fl: player.floor || 0, color: wDef.color });
    }

    if (piercedHits.length > 0) {
      for (let hi = 0; hi < piercedHits.length; hi++) {
        const h = piercedHits[hi];
        const cfg = ZOMBIE_TYPES[h.z.type];
        const headY = h.z.y - (h.z.state === "sleeping" ? 18 : cfg.headOffY);
        // ¡Con la mira puesta (ADS), SIEMPRE es headshot!
        const isHeadshot = ads ? true : (controlMode === "keyboard"
          ? Math.hypot(mouse.wx - h.z.x, mouse.wy - headY) <= cfg.headR + 9
          : Math.hypot(h.x - h.z.x, h.y - headY) <= cfg.headR + 8);
        const pierceMult = Math.max(0.55, 1 - hi * 0.14);
        const dmg = (isHeadshot ? baseDmg * (wDef.headMult || 2.2) : baseDmg) * pierceMult;
        handleZombieDamage(h.z, dmg, h.x, h.y, dx, dy, true, isHeadshot, Math.round(kbPerPellet * pierceMult));
      }
    }
    if (hitDoor) {
      hitDoor.hp--;
      for (let k = 0; k < 8; k++) particles.push({ x: hitX, y: hitY, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90 - 20, g: 140, life: 0.4, color: k % 2 === 0 ? "#8c5b3e" : "#fde68a", size: 3 });
      if (hitDoor.hp <= 0) {
        hitDoor.broken = true; hitDoor.open = true; hitDoor.locked = false;
        playDoorSfx(true);
        emitNoise(hitX, hitY, 460, "¡PUERTA DERRIBADA!");
      } else playDoorSfx(false);
      sendDoor(hitDoor);
    } else if (piercedHits.length === 0 && hitStep < maxDist) {
      azAudio.playWallHit({ x: hitX, y: hitY, fl: player.floor || 0 });
      if (isNet() && lobby && lobby.inRoom) {
        lobby.sendGamePacket({ ev: "wall_hit", x: Math.round(hitX), y: Math.round(hitY), fl: player.floor || 0 });
      }
      for (let k = 0; k < 4; k++) particles.push({ x: hitX, y: hitY, vx: -dx * 25 + (Math.random() - 0.5) * 40, vy: -dy * 25 + (Math.random() - 0.5) * 40, g: 90, life: 0.2, color: "#9ce6eb", size: 2 });
    }
  }
  particles.push({ x: ox - Math.sin(player.aimAngle) * 3, y: oy + Math.cos(player.aimAngle) * 2, vx: -Math.sin(player.aimAngle) * 28, vy: -38, g: 180, life: 0.42, color: "#cbd5e1", size: 2 });
  // ¡Recarga automática al quedarse sin balas en modo Joystick!
  if (controlMode === "joystick" && player.ammo <= 0 && !isSoloMelee()) {
    const hasReserve = gameMode === "rounds" ? ((player.ownedWeapons[player.weaponId]?.mags || 0) > 0) : (player.reserveAmmo > 0);
    if (hasReserve) startReload();
  }
  syncHUD();
}

// ---- INPUT ----
const keys = new Set();
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
  if (rebindAction) {
    e.preventDefault();
    e.stopPropagation();
    if (k === "escape") {
      rebindAction = null;
      if (elKeybindNote) elKeybindNote.textContent = "Reasignación cancelada.";
      renderKeybindsUI();
      return;
    }
    const prevKey = keybinds[rebindAction];
    // Si otra acción ya usa esta tecla, intercambiarlas limpiamente
    Object.keys(keybinds).forEach((act) => {
      if (act !== rebindAction && keybinds[act] === k) keybinds[act] = prevKey;
    });
    keybinds[rebindAction] = k;
    saveKeybinds();
    rebindAction = null;
    if (elKeybindNote) elKeybindNote.textContent = `✓ Tecla asignada: ${formatKeyLabel(k)}`;
    renderKeybindsUI();
    return;
  }
  if (storyLoadWaiting) {
    if (["shift", "control", "alt", "meta", "capslock"].includes(k) || e.repeat) return;
    e.preventDefault();
    finishStoryLoading();
    return;
  }
  if (gameMode === "lobby" && !lobbyMusicMuted) startLobbyMusic();
  if (k === keybinds.fullscreen && !e.ctrlKey && !e.metaKey && !e.altKey && tag !== "INPUT" && tag !== "TEXTAREA") {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (gameMode !== "solo" && gameMode !== "rounds") return;
  if (talk || (soloIntro && soloIntro.phase !== "walk_to_exhaust" && soloIntro.phase !== "drink_tut")) {
    e.preventDefault();
    if (talk) {
      if (/^[1-3]$/.test(k)) { if (talk.steps[talk.i].options?.[k - 1]) requestTalk(Number(k) - 1); }
      else if (k === "enter" && !e.repeat) requestTalk();
      return;
    }
    if (soloIntro.phase === "craft_tut" && (k === keybinds.bag || k === "tab")) { openCraftFromTutorial(); return; }
    if (soloIntro && soloIntro.phase === "bag_tut" && (k === keybinds.bag || k === "tab")) {
      enterDrinkTutorialPhase();
      return;
    }
    if (soloIntro && soloIntro.phase === "mission_tut" && k === keybinds.missions) {
      enterMapTutorialPhase();
      return;
    }
    // Las guías del tutorial solo avanzan con Enter (en móvil: tocar la pantalla)
    if (k === "enter" && !e.repeat) advanceSoloIntro();
    return;
  }
  const boundKeys = Object.values(keybinds);
  if (boundKeys.includes(k) || ["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab", "escape"].includes(k)) e.preventDefault();
  if (k === "escape") {
    if (mapOpen) toggleMap(false);
    else if (joyModalOpen) openJoyModal(false);
    else if (shelfModalOpen) closeShelfModal();
    else if (missionOpen) toggleMissions(false);
    else if (bagOpen) toggleBag(false);
    else togglePause();
    return;
  }
  if (shelfModalOpen) { if (k === keybinds.interact) closeShelfModal(); return; }
  if (k === keybinds.bag || k === "tab") { if (hasUnlock("bag")) toggleBag(); return; }
  if (k === keybinds.map && gameMode === "solo") { toggleMap(); return; }
  if (mapOpen) return;
  if (k === keybinds.missions && gameMode === "solo" && hasUnlock("missions")) { toggleMissions(); return; }
  if (gameOver) return;
  keys.add(k);
  if (paused || joyModalOpen || player.dead) return;
  if (k === keybinds.reload && hasUnlock("weapon")) startReload();
  if (k === keybinds.grenade && hasUnlock("grenade")) throwGrenade();
  if (k === keybinds.interact && hasUnlock("interact")) interactAction();
  if (k === keybinds.swap && hasUnlock("weapon")) toggleSoloWeapon();
  if (gameMode === "solo" && hasUnlock("weapon")) {
    const owned = soloOwnedList();
    const idx = parseInt(k, 10) - 1;
    if (idx >= 0 && idx < owned.length) setSoloWeapon(owned[idx]);
  } else if (gameMode === "rounds") {
    const idx = parseInt(k, 10) - 1;
    if (idx >= 0 && idx < MP_WEAPON_ORDER.length) switchWeapon(MP_WEAPON_ORDER[idx]);
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => {
  keys.clear(); mouse.down = false; adsHeld = false; adsProgress = 0; touchFireHeld = false; canvasAimPointerId = null;
  touchInteractHeld = false; touchInteractPointerId = null;
  if (elTbtnDoor) elTbtnDoor.classList.remove("active");
});

function updateMousePos(e) {
  const r = canvas.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return;
  mouse.sx = Math.max(0, Math.min(VIEW_W, ((e.clientX - r.left) / r.width) * VIEW_W));
  mouse.sy = Math.max(0, Math.min(VIEW_H, ((e.clientY - r.top) / r.height) * VIEW_H));
}
canvas.addEventListener("contextmenu", (e) => e.preventDefault());
canvas.addEventListener("mousemove", (e) => { if (controlMode === "keyboard") updateMousePos(e); });
canvas.addEventListener("mousedown", (e) => {
  if (soloIntro || talk) {
    ensureAudio();
    if (isTouchUI() || talk) advanceSoloIntro();
    return;
  }
  if ((gameMode !== "solo" && gameMode !== "rounds") || paused || joyModalOpen || shelfModalOpen || isSearchingShelf() || gameOver || controlMode !== "keyboard") return;
  ensureAudio(); updateMousePos(e);
  if (e.button === 2) {
    adsHeld = true;
    return;
  }
  if (e.button !== 0) return;
  mouse.down = true; shoot();
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 2) adsHeld = false;
  else mouse.down = false;
});

// En modo táctil: tocar o arrastrar cualquier parte de la pantalla MIRA hacia allí (auto-ataque si apuntas a un enemigo!)
function aimAtTouchPoint(e) {
  updateMousePos(e);
  mouse.wx = mouse.sx + camX;
  mouse.wy = mouse.sy + camY;
  player.aimAngle = Math.atan2(mouse.wy - (player.y - 30), mouse.wx - player.x);
  player.dir = angleToDir8(player.aimAngle);
}
canvas.addEventListener("pointerdown", (e) => {
  if (controlMode !== "joystick" || (gameMode !== "solo" && gameMode !== "rounds") || paused || joyModalOpen || shelfModalOpen || isSearchingShelf() || gameOver) return;
  e.preventDefault(); ensureAudio();
  canvasAimPointerId = e.pointerId;
  aimAtTouchPoint(e);
});
canvas.addEventListener("pointermove", (e) => {
  if (controlMode !== "joystick" || e.pointerId !== canvasAimPointerId) return;
  aimAtTouchPoint(e);
});
const endCanvasAim = (e) => { if (e.pointerId === canvasAimPointerId) canvasAimPointerId = null; };
canvas.addEventListener("pointerup", endCanvasAim);
canvas.addEventListener("pointercancel", endCanvasAim);

canvas.addEventListener("wheel", (e) => {
  if (gameMode === "rounds") {
    const owned = Object.keys(player.ownedWeapons);
    if (owned.length <= 1) return;
    const idx = owned.indexOf(player.weaponId);
    switchWeapon(owned[(idx + (e.deltaY > 0 ? 1 : -1) + owned.length) % owned.length]);
  } else if (gameMode === "solo") {
    const owned = soloOwnedList();
    if (owned.length <= 1) return;
    const idx = owned.indexOf(player.soloWeapon);
    setSoloWeapon(owned[(idx + (e.deltaY > 0 ? 1 : -1) + owned.length) % owned.length]);
  }
}, { passive: true });
[elBagModal, elPauseModal, elJoyModal].forEach((m) => {
  if (!m) return;
  m.addEventListener("mousedown", (e) => e.stopPropagation());
  m.addEventListener("pointerdown", (e) => e.stopPropagation());
});

if (elTbtnRun) {
  elTbtnRun.addEventListener("click", () => {
    touchRunToggle = !touchRunToggle;
    elTbtnRun.classList.toggle("active", touchRunToggle);
    elTbtnRun.setAttribute("aria-pressed", String(touchRunToggle));
  });
}
if (elTbtnDoor) {
  const releaseDoorHold = (e) => {
    if (e && touchInteractPointerId !== null && e.pointerId !== touchInteractPointerId) return;
    touchInteractHeld = false;
    touchInteractPointerId = null;
    elTbtnDoor.classList.remove("active");
  };
  elTbtnDoor.addEventListener("contextmenu", (e) => e.preventDefault());
  elTbtnDoor.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    ensureAudio();
    lastDoorPtrDown = performance.now();
    if (soloIntro && soloIntro.phase === "loot_tut") {
      advanceSoloIntro();
      return;
    }
    if (talk || soloIntro) return;
    touchInteractPointerId = e.pointerId;
    touchInteractHeld = true;
    elTbtnDoor.classList.add("active");
    try { elTbtnDoor.setPointerCapture(e.pointerId); } catch (_) {}
    interactAction();
  });
  elTbtnDoor.addEventListener("pointerup", releaseDoorHold);
  elTbtnDoor.addEventListener("pointercancel", releaseDoorHold);
  elTbtnDoor.addEventListener("lostpointercapture", releaseDoorHold);
  elTbtnDoor.addEventListener("click", (e) => {
    e.stopPropagation();
    if (performance.now() - lastDoorPtrDown < 450) return;
    ensureAudio();
    if (soloIntro && soloIntro.phase === "loot_tut") {
      advanceSoloIntro();
      return;
    }
    if (talk || soloIntro) return;
    interactAction();
  });
}
if (elTbtnGrenade) elTbtnGrenade.addEventListener("click", () => { ensureAudio(); throwGrenade(); });
if (elTbtnReload) elTbtnReload.addEventListener("click", () => { ensureAudio(); startReload(); });
if (elTbtnSwap) elTbtnSwap.addEventListener("click", () => { ensureAudio(); toggleSoloWeapon(); });
if (elTbtnAds) {
  elTbtnAds.addEventListener("click", () => {
    ensureAudio();
    if (isSoloMelee()) {
      showSpecialAlert("Cambia a un arma de fuego para usar Mira");
      return;
    }
    touchAdsToggle = !touchAdsToggle;
    elTbtnAds.classList.toggle("active", touchAdsToggle);
    elTbtnAds.setAttribute("aria-pressed", String(touchAdsToggle));
  });
}
if (elWeaponPill) {
  elWeaponPill.style.cursor = "pointer";
  elWeaponPill.addEventListener("click", () => {
    if (gameMode === "solo") { ensureAudio(); toggleSoloWeapon(); }
    else if (gameMode === "rounds") { ensureAudio(); toggleMpWeapon(); }
  });
}
if (elCtrlQuick) elCtrlQuick.addEventListener("click", () => applyControlMode(controlMode === "joystick" ? "keyboard" : "joystick"));
document.querySelectorAll("[data-ctrl]").forEach((btn) => btn.addEventListener("click", () => applyControlMode(btn.dataset.ctrl)));

// Personalización de joystick (tamaño y posición independiente)
if (elBtnStartJoyCfg) elBtnStartJoyCfg.addEventListener("click", () => openJoyModal(true));
if (elPauseJoyBtn) elPauseJoyBtn.addEventListener("click", () => openJoyModal(true));
if (elBtnJoyClose) elBtnJoyClose.addEventListener("click", () => openJoyModal(false));
if (elBtnJoyCloseX) elBtnJoyCloseX.addEventListener("click", () => openJoyModal(false));
if (elBtnJoyReset) elBtnJoyReset.addEventListener("click", () => {
  if (controlMode === "keyboard") {
    keybinds = { ...DEFAULT_KEYBINDS };
    rebindAction = null;
    saveKeybinds();
    renderKeybindsUI();
    if (elKeybindNote) elKeybindNote.textContent = "Teclas restablecidas por defecto.";
  } else {
    applyJoyConfig(JOY_CFG_DEFAULT);
  }
});
if (elJoySizeRange) elJoySizeRange.addEventListener("input", () => applyJoyConfig({ ...joyCfg, size: Number(elJoySizeRange.value) }));
if (elJoyLxRange) elJoyLxRange.addEventListener("input", () => applyJoyConfig({ ...joyCfg, lx: Number(elJoyLxRange.value) }));
if (elJoyLyRange) elJoyLyRange.addEventListener("input", () => applyJoyConfig({ ...joyCfg, ly: Number(elJoyLyRange.value) }));
if (elJoyRxRange) elJoyRxRange.addEventListener("input", () => applyJoyConfig({ ...joyCfg, rx: Number(elJoyRxRange.value) }));
if (elJoyRyRange) elJoyRyRange.addEventListener("input", () => applyJoyConfig({ ...joyCfg, ry: Number(elJoyRyRange.value) }));

// Selector de mapa multijugador (La mansión / Centro comercial 2 pisos)
document.querySelectorAll("[data-mp-map]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.mpMap === "mall" ? "mall" : "mansion";
    selectedMpMap = id;
    if (elLobbyMapLbl) elLobbyMapLbl.textContent = id === "mall" ? "C.Comercial" : "La mansión";
    document.querySelectorAll("[data-mp-map]").forEach((b) => b.classList.toggle("active", b.dataset.mpMap === id));
    if (lobby) lobby.setMap(id);
  });
});

// Menú Start / Sala / P2P
storySetup = new StorySetup(elStorySetup, storyLobby, {
  getName: () => (getSavedPlayerName() || "Superviviente").slice(0, 16),
  onSolo: (charId) => {
    useRoundsLobby();
    playerChar = charId;
    stopLobbyMusic();
    showStoryLoadingScreen();
  },
  setName: (name) => {
    survivorName = name.trim().slice(0, 16) || "Superviviente";
    try { localStorage.setItem(STORAGE_SURV, survivorName); } catch {}
    if (storyLobby.inRoom) storyLobby.setLocalName(survivorName);
  },
  paintCrew,
  onStart: () => { ensureAudio(); startCoopAsHost(); },
  onClose: () => goToStartScreen()
});
document.querySelectorAll("[data-lab-settings]").forEach((b) => b.addEventListener("click", () => openJoyModal(true)));
document.querySelectorAll("[data-lab-full]").forEach((b) => b.addEventListener("click", () => { ensureAudio(); toggleFullscreen(); }));
document.querySelectorAll("[data-tab-btn]").forEach((b) => b.addEventListener("click", () => {
  const root = b.closest(".px-lab");
  root.dataset.tab = b.dataset.tabBtn;
  root.querySelectorAll("[data-tab-btn]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
}));
function openSurvivalLab() {
  ensureAudio();
  if (elStartScreen) elStartScreen.classList.add("hidden");
  lobby = storyLobby;
  storySetup.open();
}
// El selector MODO pasa de una sala a la otra (solo sin sala abierta)
document.querySelectorAll("[data-lab-mode]").forEach((b) => b.addEventListener("click", () => {
  const toRounds = !elStorySetup.classList.contains("hidden");
  goToStartScreen();
  if (toRounds) elBtnStartMp.click();
  else openSurvivalLab();
}));
document.querySelectorAll("[data-lobby-diff]").forEach((b) => b.addEventListener("click", () => {
  const i = DIFFICULTY_IDS.indexOf(roundsLobby.difficulty), n = DIFFICULTY_IDS.length;
  roundsLobby.setDifficulty(DIFFICULTY_IDS[(i + Number(b.dataset.lobbyDiff) + n) % n]);
}));
const LOBBY_MODS = ["Ninguno", "En mantenimiento"];
let lobbyMod = 0;
document.querySelectorAll("[data-lobby-mods]").forEach((b) => b.addEventListener("click", () => {
  lobbyMod = (lobbyMod + 1) % LOBBY_MODS.length;
  elLobbyMods.textContent = LOBBY_MODS[lobbyMod];
}));
if (elBtnStartSolo) elBtnStartSolo.addEventListener("click", openSurvivalLab);
if (elBtnStartCtrl) elBtnStartCtrl.addEventListener("click", () => applyControlMode(controlMode === "joystick" ? "keyboard" : "joystick"));
if (elBtnStartMp) elBtnStartMp.addEventListener("click", () => {
  ensureAudio();
  survivorName = (getSavedPlayerName() || "Superviviente").slice(0, 16);
  if (elLobbyNameInput) elLobbyNameInput.value = survivorName;
  if (elStartScreen) elStartScreen.classList.add("hidden");
  gameMode = "lobby";
  if (elLobbyScreen) {
    elLobbyScreen.classList.remove("hidden", "cinematic");
  }
  startLobbyMusic();
  if (lobby) lobby.openPreview(survivorName);
});
if (elBtnLobbyCreate) elBtnLobbyCreate.addEventListener("click", () => {
  ensureAudio();
  const nm = (elLobbyNameInput ? elLobbyNameInput.value : "").trim() || survivorName;
  survivorName = nm.slice(0, 16);
  try { localStorage.setItem(STORAGE_SURV, survivorName); } catch {}
  if (lobby) lobby.createRoom(survivorName);
});
if (elBtnCopyCode) elBtnCopyCode.addEventListener("click", () => {
  const code = elRoomCodeVal ? elRoomCodeVal.textContent : "";
  if (!code) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).catch(() => {});
  }
  elBtnCopyCode.textContent = "¡Copiado!";
  setTimeout(() => { if (elBtnCopyCode) elBtnCopyCode.textContent = "Copiar código"; }, 1400);
});
if (elRoomSwitchForm) elRoomSwitchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  ensureAudio();
  const code = (elRoomSwitchInput ? elRoomSwitchInput.value : "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
  if (code.length !== 7) {
    if (elLobbyStateTxt) elLobbyStateTxt.textContent = "Usa 7 letras exactas";
    return;
  }
  const nm = (elLobbyNameInput ? elLobbyNameInput.value : "").trim() || survivorName;
  survivorName = nm.slice(0, 16);
  try { localStorage.setItem(STORAGE_SURV, survivorName); } catch {}
  if (lobby) { lobby.joinRoom(survivorName, code, false); elRoomSwitchInput.value = ""; }
});
if (elBtnLobbyReady) elBtnLobbyReady.addEventListener("click", () => {
  ensureAudio();
  if (lobby) lobby.toggleReady();
});
if (elLobbyNameInput) elLobbyNameInput.addEventListener("input", () => {
  survivorName = elLobbyNameInput.value.trim().slice(0, 16) || "Superviviente";
  try { localStorage.setItem(STORAGE_SURV, survivorName); } catch {}
  if (lobby) lobby.setLocalName(survivorName);
});
if (elBtnLobbyLeave) elBtnLobbyLeave.addEventListener("click", () => goToStartScreen());
if (elBtnLobbyStart) elBtnLobbyStart.addEventListener("click", () => { ensureAudio(); launchRoundsSequence(true); });
if (elLobbyChatForm) elLobbyChatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (lobby && elLobbyChatInput) { lobby.sendChat(elLobbyChatInput.value); elLobbyChatInput.value = ""; }
});
if (elLoadingScreen) elLoadingScreen.addEventListener("click", () => {
  if (storyLoadWaiting) { finishStoryLoading(); return; }
  currentTipIdx = (currentTipIdx + 1) % LOADING_TIPS.length;
  if (elLoadTipText) elLoadTipText.textContent = LOADING_TIPS[currentTipIdx];
});

// ---- PANTALLA COMPLETA ----
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function syncFullscreenUI() {
  const fs = isFullscreen();
  const icon = fs ? "🗗" : "⛶";
  const label = fs ? "Salir de pantalla completa [F]" : "Pantalla completa [F]";
  [elFsBtn, elStartFsBtn].forEach((btn) => {
    if (!btn) return;
    btn.textContent = icon;
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-pressed", String(fs));
  });
  if (elPauseFsBtn) {
    elPauseFsBtn.textContent = `${icon} ${label}`;
    elPauseFsBtn.setAttribute("aria-pressed", String(fs));
  }
}
function toggleFullscreen() {
  const root = document.documentElement;
  if (isFullscreen()) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) {
      try { Promise.resolve(exit.call(document)).catch(() => {}); } catch {}
    }
  } else {
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (req) {
      try { Promise.resolve(req.call(root)).catch(() => {}); } catch {}
    }
  }
}
[elFsBtn, elStartFsBtn, elPauseFsBtn].forEach((btn) => {
  if (btn) btn.addEventListener("click", () => { ensureAudio(); toggleFullscreen(); });
});
document.addEventListener("fullscreenchange", syncFullscreenUI);
document.addEventListener("webkitfullscreenchange", syncFullscreenUI);
syncFullscreenUI();

// Botones Modales / Game Over / Aceptar el fin
if (elBagBtn) elBagBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!hasUnlock("bag")) return;
  if (soloIntro && soloIntro.phase === "bag_tut") {
    enterDrinkTutorialPhase();
    return;
  }
  if (soloIntro && soloIntro.phase === "craft_tut") { openCraftFromTutorial(); return; }
  toggleBag();
});
if (elBagClose) elBagClose.addEventListener("click", () => toggleBag(false));
if (elBagResume) elBagResume.addEventListener("click", () => toggleBag(false));
if (elMissionBtn) elMissionBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  if (gameMode !== "solo" || !hasUnlock("missions")) return;
  if (soloIntro && soloIntro.phase === "mission_tut") {
    enterMapTutorialPhase();
    return;
  }
  toggleMissions();
});
if (elMissionClose) elMissionClose.addEventListener("click", () => toggleMissions(false));
if (elMissionResume) elMissionResume.addEventListener("click", () => toggleMissions(false));
if (elShelfTakeAll) elShelfTakeAll.addEventListener("click", () => takeAllShelfItems());
if (elShelfClose) elShelfClose.addEventListener("click", () => closeShelfModal());
if (elShelfCloseBtn) elShelfCloseBtn.addEventListener("click", () => closeShelfModal());
if (elPauseBtn) elPauseBtn.addEventListener("click", () => togglePause());
if (elResumeBtn) elResumeBtn.addEventListener("click", () => togglePause(false));
if (elPauseRestartBtn) elPauseRestartBtn.addEventListener("click", () => gameMode === "rounds" ? startRoundsGame(false) : restartStory());
if (elPauseMenuBtn) elPauseMenuBtn.addEventListener("click", () => goToStartScreen());
if (elRetryBtn) elRetryBtn.addEventListener("click", () => { ensureAudio(); gameMode === "rounds" ? startRoundsGame(true) : restartStory(); });
if (elGoMenuBtn) elGoMenuBtn.addEventListener("click", () => goToStartScreen());
if (elBtnAcceptEnd) elBtnAcceptEnd.addEventListener("click", () => goToStartScreen());
backLinks.forEach((a) => a.addEventListener("click", () => {
  try { sessionStorage.setItem("ziwhats_crt_boot", "return"); sessionStorage.setItem("ziwhats_welcome_shown", "1"); } catch {}
}));

// ---- FIN DE PARTIDA, REANIMACIÓN EN EQUIPO Y FRASES ----
function triggerSoloGameOver() {
  if (!gameOver) azAudio.playPlayerDeath();
  gameOver = true; player.downed = false;
  if (elDownedOverlay) elDownedOverlay.classList.add("hidden");
  if (elGoStats) {
    elGoStats.textContent = coop
      ? [`${charName(playerChar)}: ${player.kills}`, ...Object.values(remotePeers).map((p) => `${p.name}: ${p.kills || 0}`)].join(" · ") + " zombies eliminados"
      : `Zombies eliminados: ${player.kills}`;
  }
  syncRetryUI();
  if (shelfModalOpen) closeShelfModal();
  if (elBleedVignette) { elBleedVignette.classList.add("hidden"); elBleedVignette.style.opacity = "0"; }
  if (elGameOver) elGameOver.classList.remove("hidden");
  syncHUD();
}
function triggerMpGameOver() {
  if (gameOver) return;
  if (coop) { triggerSoloGameOver(); return; }
  azAudio.playPlayerDeath();
  gameOver = true; player.downed = false;
  if (elDownedOverlay) elDownedOverlay.classList.add("hidden");
  if (elMpGoRound) elMpGoRound.textContent = `Ronda alcanzada: ${toRoman(roundNum)}`;
  if (elMpScoreBody) {
    const rows = [
      { name: `${survivorName} (tú)`, points, kills: player.kills },
      ...Object.values(remotePeers).map((p) => ({ name: p.name, points: p.points || 0, kills: p.kills || 0 }))
    ].sort((a, b) => b.points - a.points);
    elMpScoreBody.innerHTML = "";
    rows.forEach((r) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${r.name}</td><td>${r.points} pts</td><td>${r.kills}</td>`;
      elMpScoreBody.appendChild(tr);
    });
  }
  if (elMpGameOver) elMpGameOver.classList.remove("hidden");
  syncHUD();
}
function checkAllPlayersDowned() {
  if (!isNet() || gameOver) return;
  const peers = Object.values(remotePeers);
  const allPeersOut = peers.every((p) => p.downed || p.dead);
  if (((player.downed && !player.selfRevive) || player.dead) && allPeersOut) {
    if (lobby) lobby.sendGamePacket({ ev: "mp_gameover" });
    triggerMpGameOver();
  }
}
function dieFromBleedOut() {
  // En Supervivencia de 2, si nadie te reanima a tiempo la partida termina para ambos
  if (coop) {
    if (lobby) lobby.sendGamePacket({ ev: "mp_gameover" });
    triggerMpGameOver();
    return;
  }
  if (gameMode !== "rounds" || player.dead) return;
  azAudio.playPlayerDeath();
  player.downed = false;
  player.dead = true;
  player.bleedOutTimer = 0;
  // ¡Pierdes todas las armas compradas y te quedas con la mitad del dinero!
  points = Math.floor(points / 2);
  player.weaponId = "pistol";
  player.ownedWeapons = {
    pistol: { ammo: WEAPON_CATALOG.pistol.magSize, mags: WEAPON_CATALOG.pistol.maxMags },
    knife: { ammo: 0, mags: 0 }
  };
  player.ammo = WEAPON_CATALOG.pistol.magSize;
  player.reloading = false;
  if (elBleedVignette) { elBleedVignette.classList.remove("hidden"); elBleedVignette.style.opacity = "0.26"; }
  if (elDownedOverlay) {
    elDownedOverlay.classList.remove("hidden");
    elDownedOverlay.classList.add("dead-banner");
  }
  if (elDownedTitle) elDownedTitle.textContent = "HAS MUERTO";
  if (elDownedSub) elDownedSub.textContent = `Reapareces en la siguiente ronda · Te quedan ${points} pts, pistola y cuchillo`;
  if (elReviveFill) elReviveFill.style.width = "0%";
  if (lobby) lobby.sendGamePacket({ ev: "player_died" });
  playSuspenseBell();
  buildShellsUI();
  syncHUD();
  checkAllPlayersDowned();
}
function respawnLocalForNextRound() {
  const spawnX = roundsHouse && roundsHouse.mapId === "mall" ? 1200 : 1140;
  const spawnY = 1080;
  player.dead = false;
  player.downed = false;
  player.bleedOutTimer = 0;
  player.hp = player.maxHp;
  player.stamina = player.maxStamina;
  player.exhausted = false;
  player.hurtTimer = 2.0;
  player.injuries = emptyInjuries();
  player.floor = 0;
  player.x = spawnX;
  player.y = spawnY;
  // ¡Reapareces sin armas compradas (pistola + cuchillo base) y ya con la mitad del dinero!
  player.weaponId = "pistol";
  player.ownedWeapons = {
    pistol: { ammo: WEAPON_CATALOG.pistol.magSize, mags: WEAPON_CATALOG.pistol.maxMags },
    knife: { ammo: 0, mags: 0 }
  };
  player.ammo = WEAPON_CATALOG.pistol.magSize;
  player.reloading = false;
  resetADS();
  if (elBleedVignette) { elBleedVignette.classList.add("hidden"); elBleedVignette.style.opacity = "0"; }
  if (elDownedOverlay) {
    elDownedOverlay.classList.add("hidden");
    elDownedOverlay.classList.remove("dead-banner");
  }
  playReviveSfx();
  buildShellsUI();
  showSpecialAlert(`↻ Reapareciste (${points} pts · Pistola 9mm)`, 3.2);
  syncHUD();
}
function completeLocalMpRevive(helperName) {
  player.downed = false;
  player.bleedOutTimer = 0;
  player.hp = Math.round(player.maxHp * 0.5);
  player.hurtTimer = 2.0;
  player.injuries = emptyInjuries();
  if (elBleedVignette) { elBleedVignette.classList.add("hidden"); elBleedVignette.style.opacity = "0"; }
  if (elDownedOverlay) { elDownedOverlay.classList.add("hidden"); elDownedOverlay.classList.remove("dead-banner"); }
  playReviveSfx();
  showSpecialAlert(`${helperName || "Aliado"} te reanimó`);
  syncHUD();
}
function applyZombieHit(z, cfg) {
  if (player.downed || player.dead) return;
  const cycle = getCycleState();
  z.atkCd = (z.type === "hulk" || z.type === "boss" ? 1.25 : 0.92) * cycle.atkCdMult;
  z.attackTimer = 0.42;
  player.hurtTimer = 0.58;
  player.timeSinceDamage = 0;
  player.regenHudTimer = 0;
  player.hp = Math.max(0, player.hp - Math.round(cfg.dmg * cycle.dmgMult * player.damageTaken));
  playHurtSfx();
  // ¡Frase cuando te golpean!
  addQuote(player.x, player.y - 78, "Ahg!!", "#fca5a5", "local", 1.2);
  if (isNet() && lobby) {
    lobby.sendGamePacket({ ev: "quote", x: player.x, y: player.y - 78, text: "Ahg!!", color: "#fca5a5" });
  }

  if (z.type === "hulk" || z.type === "boss") {
    const pushAng = Math.atan2(player.y - z.y, player.x - z.x);
    player.knockVx = Math.cos(pushAng) * 520;
    player.knockVy = Math.sin(pushAng) * 520;
    shake = 16;
    noiseRings.push({ x: player.x, y: player.y, r: 8, maxR: 120, life: 0.45 });
    for (let k = 0; k < 14; k++) particles.push({ x: player.x, y: player.y - 20, vx: (Math.random() - 0.5) * 140, vy: (Math.random() - 0.5) * 140, g: 80, life: 0.48, color: "#cbd5e1", size: 3 });
    showSpecialAlert("¡EL BRUTO TE LANZÓ!");
  } else shake = cfg.isSpecial ? 9 : 6;

  const zones = ["head", "torso", "armL", "armR", "legL", "legR"];
  const hitZone = zones[Math.floor(Math.random() * zones.length)];
  player.hurtFlash[hitZone] = 1.35;
  triggerHoloZoom(hitZone);
  // ¡El doble de difícil sufrir una fractura!
  if (Math.random() < (cfg.isSpecial ? 0.29 : 0.13)) {
    player.injuries[hitZone] = true;
    if (z.type !== "hulk" && z.type !== "boss") showSpecialAlert(`FRACTURA: ${INJURY_META[hitZone].name}`);
  }

  if (player.hp <= 0) {
    if (shelfModalOpen) closeShelfModal();
    if (bagOpen) toggleBag(false);
    // En pareja, con botiquín te levantas por tu cuenta (como en solitario); sin él dependes del compañero
    const hasSelfRevive = coop && player.downCount < 2 && (player.bag.medkit || 0) > 0;
    if (isNet() && !hasSelfRevive) {
      // ¡En multijugador NO hay botiquín! 12s invisibles (pantalla cada vez más roja) hasta morir.
      player.downed = true;
      player.bleedOutTimer = getBleedOut();
      azAudio.playPlayerDeath();
      mouse.down = false;
      const alivePeers = Object.values(remotePeers).filter((p) => !p.downed && !p.dead);
      if (alivePeers.length === 0) {
        if (lobby) lobby.sendGamePacket({ ev: "mp_gameover" });
        triggerMpGameOver();
      } else {
        if (elBleedVignette) { elBleedVignette.classList.remove("hidden"); elBleedVignette.style.opacity = "0.08"; }
        if (elDownedTitle) elDownedTitle.textContent = "CAÍDO";
        if (elDownedSub) elDownedSub.textContent = "Esperando que un compañero te reanime";
        if (elReviveFill) elReviveFill.style.width = "0%";
        if (elDownedOverlay) { elDownedOverlay.classList.remove("hidden", "dead-banner"); }
      }
    } else {
      // Solo Miraflores: botiquín auto-reanima hasta 2 veces
      if (player.downCount < 2 && (player.bag.medkit || 0) > 0) {
        player.downed = true; player.selfRevive = true; player.reviveTimer = REVIVE_SOLO_DURATION; player.bag.medkit--; mouse.down = false;
        azAudio.playPlayerDeath();
        if (elDownedTitle) elDownedTitle.textContent = "REANIMANDO...";
        if (elDownedSub) elDownedSub.textContent = `Usando botiquín · Caída ${player.downCount + 1}/2 (te levantas con 50% vida)`;
        if (elDownedOverlay) elDownedOverlay.classList.remove("hidden");
      } else triggerSoloGameOver();
    }
  }
  syncHUD();
}

function applyWallBreak(house, wIdx, br, pieces) {
  const o = house.o; // br y pieces llegan en el marco local de la casa
  br = { ...br, o };
  house.walls.splice(wIdx, 1, ...pieces.map((p) => ({ ...p, o })));
  house.breaches.push(br);
  const at = rectCenter(br);
  if (house.windows) {
    house.windows = house.windows.filter((wn) => !(wn.x < br.x + br.w && wn.x + wn.w > br.x && wn.y < br.y + br.h && wn.y + wn.h > br.y));
  }
  if (chunkRenderer && chunkRenderer.invalidateArea) chunkRenderer.invalidateArea(at.x - 110, at.y - 110, 220, 220);
  playDoorSfx(true);
  shake = Math.max(shake, 12);
  emitNoise(at.x, at.y, 420, "¡PARED DERRIBADA!");
  for (let k = 0; k < 24; k++) {
    const q = toWorld(o, br.x + Math.random() * br.w, br.y + Math.random() * br.h);
    particles.push({ x: q.x, y: q.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.5) * 160 - 20, g: 190, life: 0.55, color: k % 2 === 0 ? "#64748b" : "#cbd5e1", size: 4 });
  }
}
function syncPeersNet(dt) {
  // Sincronización periódica de jugadores reales (incluye progreso de reanimación y piso!)
  netSyncTimer -= dt;
  if (netSyncTimer <= 0 && lobby && lobby.inRoom) {
    netSyncTimer = 0.08;
    const mySlot = Math.max(0, lobbyRoster.findIndex((p) => p.isLocal));
    lobby.sendGamePacket({
      ev: "state", x: Math.round(player.x), y: Math.round(player.y), fl: player.floor || 0, tint: mySlot,
      aimAngle: Number(player.aimAngle.toFixed(2)), dir: player.dir,
      walkTime: Number(player.walkTime.toFixed(1)), running: player.running, moving: player.moving,
      downed: player.downed && !player.selfRevive, dead: player.dead, revivingId: revivingTargetId,
      reviveProg: Number(reviveProgress.toFixed(2)),
      injCount: getInjuryCount(), diggingId: diggingRubbleId || null,
      points, kills: player.kills,
      ...(coop ? { name: charName(playerChar), char: playerChar, weapon: hasActiveWeapon() ? player.soloWeapon : null } : {})
    });
  }
  const nowMs = performance.now();
  Object.keys(remotePeers).forEach((pid) => {
    const p = remotePeers[pid];
    if (p.muzzleTimer > 0) p.muzzleTimer = Math.max(0, p.muzzleTimer - dt);
    if (nowMs - p.lastSeen > 15000) {
      if (coop) onCoopPeerLost();
      else delete remotePeers[pid];
    }
  });
}

// ---- UPDATE ----
function update(dt) {
  // En pareja el mundo no se detiene mientras revisas un estante
  if ((gameMode !== "solo" && gameMode !== "rounds") || (shelfModalOpen && !coop) || gameOver) return;
  if (mapOpen && !coop) return;
  if (talk || (soloIntro && soloIntro.phase !== "walk_to_exhaust")) {
    updateSoloIntro(dt);
    return;
  }
  if (wakeTimer > 0) wakeTimer = Math.max(0, wakeTimer - dt);
  azAudio.setListenerPos(player.x, player.y, player.floor || 0);

  // Física y detonación de granadas (GRANADE.mp3 primeros 4s -> 1s antes de explotar!)
  for (let i = grenades.length - 1; i >= 0; i--) {
    const gr = grenades[i];
    gr.fuseLeft -= dt;
    if (gr.z > 0 || gr.vz > 0) {
      gr.vz -= 420 * dt;
      gr.z += gr.vz * dt;
      if (gr.z <= 0) { gr.z = 0; gr.vz = Math.abs(gr.vz) > 45 ? Math.abs(gr.vz) * 0.34 : 0; gr.vx *= 0.56; gr.vy *= 0.56; }
    }
    const nx = gr.x + gr.vx * dt, ny = gr.y + gr.vy * dt;
    if (!pointHitsWorld(nx, gr.y, 6, true, gr.floor || 0)) gr.x = nx; else gr.vx *= -0.42;
    if (!pointHitsWorld(gr.x, ny, 6, true, gr.floor || 0)) gr.y = ny; else gr.vy *= -0.42;
    gr.vx *= Math.pow(0.28, dt); gr.vy *= Math.pow(0.28, dt);
    if (!gr.soundPlayed && gr.fuseLeft <= 1.0) {
      gr.soundPlayed = true;
      azAudio.playGrenade({ x: gr.x, y: gr.y, fl: gr.floor || 0 });
    }
    if (gr.fuseLeft <= 0) {
      grenades.splice(i, 1);
      detonateGrenade(gr);
    }
  }

  // ---- MIRA (ADS): 0.70s (+0.30s con brazo fracturado) ----
  if (wantsADS()) {
    adsProgress = Math.min(1, adsProgress + dt / getEffectiveAdsWindup());
  } else {
    adsProgress = Math.max(0, adsProgress - dt / 0.25);
  }
  if (holoZoomTimer > 0) {
    holoZoomTimer = Math.max(0, holoZoomTimer - dt);
    if (holoZoomTimer === 0 && holoZoomZone) { holoZoomZone = null; syncHUD(); }
  }

  // ---- MUNICIÓN CAÍDA POR ZOMBIES (+5 BALAS / +1 CARTUCHO) ----
  for (let i = ammoDrops.length - 1; i >= 0; i--) {
    const ad = ammoDrops[i];
    ad.life -= dt;
    if (ad.life <= 0) { ammoDrops.splice(i, 1); continue; }
    if (!player.downed && !player.dead && (gameMode !== "rounds" || (ad.floor || 0) === (player.floor || 0))) {
      if (Math.hypot(player.x - ad.x, player.y - ad.y) < 34) {
        ammoDrops.splice(i, 1);
        if (isNet() && lobby && lobby.inRoom) {
          lobby.sendGamePacket({ ev: "ammo_drop_pick", uid: ad.uid, pickerId: lobby.localId });
        }
        applyAmmoDropEffect(ad.kind);
      }
    }
  }

  // Revisando estante (3 segundos sin poder moverse ni disparar)
  if (searchingShelf) {
    if (player.downed || gameMode !== "solo") {
      searchingShelf = null;
      searchTimer = 0;
    } else {
      searchTimer -= dt;
      if (searchTimer <= 0) {
        const done = searchingShelf;
        searchingShelf = null;
        searchTimer = 0;
        done.searched = true;
        sendShelf(done);
        playLootSfx();
        openShelfModal(done);
        return;
      }
    }
  }
  if (searchingCrate) {
    if (player.downed || player.dead || gameMode !== "rounds") {
      searchingCrate = null;
      crateSearchTimer = 0;
    } else {
      crateSearchTimer -= dt;
      if (crateSearchTimer <= 0) {
        const cr = searchingCrate;
        searchingCrate = null;
        crateSearchTimer = 0;
        cr.cd = cr.maxCd || 45;
        // Reponer cargadores para el arma equipada (si traes cuchillo, repone pistola)
        const targetId = (WEAPON_CATALOG[player.weaponId] && !WEAPON_CATALOG[player.weaponId].melee) ? player.weaponId : "pistol";
        const wDef = WEAPON_CATALOG[targetId];
        const wState = player.ownedWeapons[targetId];
        if (wDef && wState) {
          const addMags = (targetId === "sniper" || targetId === "lmg") ? 1 : 2;
          const prevMags = wState.mags || 0;
          wState.mags = Math.min((wDef.maxMags || 6) + 2, prevMags + addMags);
          if (player.weaponId === targetId && player.ammo < wDef.magSize && wState.mags > 0) {
            player.ammo = Math.min(wDef.magSize, player.ammo + Math.ceil(wDef.magSize * 0.5));
            wState.ammo = player.ammo;
          }
          azAudio.playCratePickup();
          addPopup(cr.x, cr.y - 26, `+${addMags} carg. ${wDef.name}`, "#fde047", 1.25);
          showSpecialAlert(`📦 +${addMags} cargador${addMags > 1 ? "es" : ""} de ${wDef.name}`, 2.4);
        }
        if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "crate_used", crateId: cr.id });
        syncHUD();
      }
    }
  }
  if (gameMode === "rounds" && roundsHouse && roundsHouse.ammoCrates) {
    for (let ci = 0; ci < roundsHouse.ammoCrates.length; ci++) {
      const cr = roundsHouse.ammoCrates[ci];
      if (cr.cd > 0) cr.cd = Math.max(0, cr.cd - dt);
    }
    activeAmmoCrate = findNearestAmmoCrate();
  } else {
    activeAmmoCrate = null;
  }

  // Avance continuo del ciclo de día y noche (5 min = 300 s; en multijugador siempre es de noche)
  if (gameMode !== "rounds") {
    dayTime = (dayTime + dt) % DAY_CYCLE_DURATION;
    const cycleNow = getCycleState();
    if (cycleNow.isNight !== lastIsNight) {
      lastIsNight = cycleNow.isNight;
      if (cycleNow.isNight) {
        showSpecialAlert("🌙 CAE LA NOCHE · Zombies más rápidos y especiales", 2.4);
        playSuspenseBell();
      } else {
        showSpecialAlert("☀ AMANECE · Los zombies se vuelven más lentos", 2.4);
      }
      syncTimeHUD();
    }
  }
  const cycle = getCycleState();
  timeHudTimer -= dt;
  if (timeHudTimer <= 0) { timeHudTimer = 0.25; syncTimeHUD(); }

  // Reanimación en Solo (con botiquín) vs Multijugador (con compañero)
  if (player.downed && gameMode === "solo" && (!coop || player.selfRevive)) {
    player.reviveTimer -= dt;
    const prog = Math.max(0, Math.min(1, 1 - player.reviveTimer / REVIVE_SOLO_DURATION));
    if (elReviveFill) elReviveFill.style.width = `${Math.round(prog * 100)}%`;
    if (player.reviveTimer <= 0) {
      player.downed = false; player.selfRevive = false; player.downCount++; player.hp = Math.round(player.maxHp * 0.5);
      player.hurtTimer = 2.0; player.injuries = emptyInjuries();
      if (elDownedOverlay) elDownedOverlay.classList.add("hidden");
      playReviveSfx(); showSpecialAlert("¡REANIMADO! (50% HP)"); syncHUD();
    }
  } else if (player.downed && isNet()) {
    const reviver = Object.values(remotePeers).find((p) => !p.downed && !p.dead && p.revivingId === lobby?.localId);
    // ¡12s invisibles! Solo se pone cada vez más rojo (se pausa mientras te reaniman).
    if (!reviver) {
      player.bleedOutTimer = Math.max(0, (player.bleedOutTimer || 0) - dt);
    }
    const bleedProg = Math.max(0, Math.min(1, 1 - (player.bleedOutTimer / getBleedOut())));
    if (elBleedVignette) {
      elBleedVignette.classList.remove("hidden");
      const pulse = Math.sin(performance.now() * (0.005 + bleedProg * 0.012)) * (0.05 + bleedProg * 0.09);
      const op = Math.max(0.08, Math.min(0.92, 0.08 + bleedProg * 0.80 + pulse));
      elBleedVignette.style.opacity = op.toFixed(3);
    }
    if (player.bleedOutTimer <= 0 && !reviver) {
      dieFromBleedOut();
    } else {
      if (elDownedTitle) elDownedTitle.textContent = reviver ? "REANIMANDO..." : "CAÍDO";
      if (elDownedSub) elDownedSub.textContent = reviver ? `${reviver.name} te está reanimando (nadie puede disparar)` : "Esperando a un compañero";
      if (elReviveFill) elReviveFill.style.width = reviver ? `${Math.round((reviver.reviveProg || 0) * 100)}%` : "0%";
    }
  }

  // Reanimar compañero caído / curar fracturas (2s) / excavar escombros (5s solo, 2.5s con apoyo)
  if (isNet() && !player.downed && !player.dead && !isSearchingShelf()) {
    const downedPeer = findNearestDownedPeer();
    const injuredPeer = !downedPeer ? findNearestInjuredPeer() : null;
    const holdingInteract = keys.has(keybinds.interact) || touchInteractHeld;
    if (downedPeer && holdingInteract) {
      revivingTargetId = downedPeer.id;
      helpingPeerId = null; helpProgress = 0;
      diggingRubbleId = null;
      reviveProgress += dt / REVIVE_MP_DURATION;
      mouse.down = false;
      if (reviveProgress >= 1) {
        if (lobby) lobby.sendGamePacket({ ev: "revive_complete", targetId: downedPeer.id });
        downedPeer.downed = false;
        showSpecialAlert(`¡Reanimaste a ${downedPeer.name}!`);
        playReviveSfx();
        revivingTargetId = null; reviveProgress = 0;
      }
    } else {
      revivingTargetId = null; reviveProgress = 0;
      if (injuredPeer && holdingInteract) {
        helpingPeerId = injuredPeer.id;
        diggingRubbleId = null;
        helpProgress += dt / HEAL_PEER_DURATION;
        mouse.down = false;
        resetADS();
        if (helpProgress >= 1) {
          if (lobby) lobby.sendGamePacket({ ev: "heal_debuffs_complete", targetId: injuredPeer.id, name: survivorName });
          injuredPeer.injCount = 0;
          showSpecialAlert(`✚ Curaste todas las fracturas de ${injuredPeer.name}!`, 2.4);
          playReviveSfx();
          helpingPeerId = null; helpProgress = 0;
        }
      } else {
        helpingPeerId = null; helpProgress = 0;
        const nearRubble = (activeDoor && !activeDoor.open && activeDoor.kind === "rubble") ? activeDoor : null;
        if (nearRubble && holdingInteract) {
          diggingRubbleId = nearRubble.id;
          mouse.down = false;
          resetADS();
          const helpers = Object.values(remotePeers).filter((rp) => rp.diggingId === nearRubble.id).length;
          const dur = helpers > 0 ? RUBBLE_DIG_DURATION * 0.5 : RUBBLE_DIG_DURATION;
          nearRubble.digProg = Math.min(1, (nearRubble.digProg || 0) + dt / dur);
          if (Math.random() < 0.35) {
            particles.push({
              x: nearRubble.x + Math.random() * nearRubble.w,
              y: nearRubble.y + Math.random() * nearRubble.h,
              vx: (Math.random() - 0.5) * 44, vy: -22 - Math.random() * 20,
              g: 120, life: 0.35, color: Math.random() < 0.5 ? "#78716c" : "#a8a29e", size: 3
            });
          }
          rubbleSyncTimer -= dt;
          if (rubbleSyncTimer <= 0 && lobby && lobby.inRoom) {
            rubbleSyncTimer = 0.16;
            lobby.sendGamePacket({ ev: "rubble_prog", doorId: nearRubble.id, prog: Number(nearRubble.digProg.toFixed(2)) });
          }
          if (nearRubble.digProg >= 1) {
            onRoundsDoorOpened(nearRubble);
            zombieSyncTimer = 0;
            playDoorSfx(true);
            showSpecialAlert(`${nearRubble.name} despejados`, 2.2);
            if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "door_open", doorId: nearRubble.id });
            diggingRubbleId = null;
          }
        } else {
          diggingRubbleId = null;
        }
      }
    }
  } else {
    helpingPeerId = null; helpProgress = 0; diggingRubbleId = null;
  }

  if (Math.hypot(player.knockVx, player.knockVy) > 8) {
    moveWithCollision(player, player.knockVx * dt, player.knockVy * dt, PLAYER_R);
    player.knockVx *= Math.pow(0.08, dt * 3); player.knockVy *= Math.pow(0.08, dt * 3);
  } else { player.knockVx = 0; player.knockVy = 0; }

  let mx = 0, my = 0;
  if (!player.downed && !player.dead && !isLocalReviving() && !isSearchingShelf() && !shelfModalOpen && !helpingPeerId && !diggingRubbleId) {
    if (controlMode === "joystick" && touchMove.active) { mx = touchMove.dx; my = touchMove.dy; }
    else {
      if (keys.has(keybinds.left) || keys.has("arrowleft")) mx -= 1;
      if (keys.has(keybinds.right) || keys.has("arrowright")) mx += 1;
      if (keys.has(keybinds.up) || keys.has("arrowup")) my -= 1;
      if (keys.has(keybinds.down) || keys.has("arrowdown")) my += 1;
    }
    const mLen = Math.hypot(mx, my);
    player.moving = mLen > 0.12;
    const walkIntro = !!(soloIntro && soloIntro.phase === "walk_to_exhaust");
    const runInput = controlMode === "joystick" ? (touchRunToggle || mLen > 0.88) : keys.has(keybinds.run);
    const legFrac = getFracturedLegCount();
    const wantsRun = hasUnlock("run") && !walkIntro && runInput && player.moving && !player.exhausted && legFrac < 2;
    player.running = wantsRun;
    if (walkIntro) {
      if (player.moving) {
        if (!storyUnlocks.stamina) { storyUnlocks.stamina = true; syncStoryUnlocksUI(); }
        player.stamina = Math.max(0, player.stamina - dt * 16.5);
        if (player.stamina <= 0) {
          player.exhausted = true;
          exhaustStartTime = performance.now();
          enterStaminaTutorialPhase();
          return;
        }
      }
    } else if (wantsRun) {
      player.stamina = Math.max(0, player.stamina - dt * 21.8);
      if (player.stamina <= 0 && !player.exhausted) {
        player.exhausted = true;
        exhaustStartTime = performance.now();
        touchRunToggle = false;
        if (elTbtnRun) elTbtnRun.classList.remove("active");
        syncHUD();
      }
      stepNoiseTimer -= dt;
      if (stepNoiseTimer <= 0) { stepNoiseTimer = 0.45; emitNoise(player.x, player.y, 165); }
    } else if (!(soloIntro && soloIntro.phase === "drink_tut")) {
      // Recuperación de estamina +30% más rápida (no recuperar antes de beber energizante en el tutorial)
      player.stamina = Math.min(player.maxStamina, player.stamina + dt * (player.moving ? 18.2 : 31.2) * player.staminaRegen);
      if (player.exhausted && player.stamina >= 28) {
        player.exhausted = false;
        exhaustStartTime = 0;
        syncHUD();
      }
    }
    if (player.exhausted && elHoloBodyWrap && !elHoloBodyWrap.classList.contains("zoom-chest") && exhaustStartTime > 0 && (performance.now() - exhaustStartTime) >= 420) {
      syncHUD();
    }
    if (player.moving) {
      const scale = Math.min(1, mLen);
      mx = (mx / mLen) * scale; my = (my / mLen) * scale;
      const legMult = legFrac >= 2 ? 0.36 : (legFrac === 1 ? 0.76 : 1);
      const spd = (wantsRun ? player.baseRun : player.baseWalk) * legMult * (player.exhausted ? 0.74 : 1);
      moveWithCollision(player, mx * spd * dt, my * spd * dt, PLAYER_R);
      player.walkTime += dt * (wantsRun ? 11.2 : 7.0);
    } else { player.idleTime += dt; player.walkTime = 0; }
  } else { player.moving = false; player.running = false; }

  if (gameMode === "solo") {
    updateStory(dt);
    if (isSelfFrozen()) return; // Se abrió un paso del tutorial
    if (missionOpen) renderMissionsUI();
  }

  // Escaleras mecánicas en Centro Comercial (cambian entre Piso 1 y Piso 2!)
  if (player.floorCd > 0) player.floorCd = Math.max(0, player.floorCd - dt);
  if (gameMode === "rounds" && roundsHouse && roundsHouse.mapId === "mall" && !player.downed && player.floorCd <= 0 && roundsHouse.escalators) {
    for (let ei = 0; ei < roundsHouse.escalators.length; ei++) {
      const es = roundsHouse.escalators[ei];
      if (player.x > es.x + 8 && player.x < es.x + es.w - 8 && player.y > es.y + 18 && player.y < es.y + es.h - 18) {
        player.floor = (player.floor || 0) === 0 ? 1 : 0;
        player.floorCd = 1.6;
        roundsCanvas = mallFloorCanvases[player.floor] || mallFloorCanvases[0];
        playTone("triangle", player.floor === 1 ? 360 : 520, player.floor === 1 ? 640 : 280, 0.16, 0.1);
        showSpecialAlert(player.floor === 1 ? "▲ Subiste al Piso 2 · Galería" : "▼ Bajaste al Piso 1 · Plaza", 1.8);
        syncHUD();
        break;
      }
    }
  }

  const ww = getWorldW(), wh = getWorldH();
  const aimLX = controlMode === "joystick" ? Math.cos(player.aimAngle) * 44 : Math.max(-68, Math.min(68, (mouse.sx - VIEW_W / 2) * 0.16));
  const aimLY = controlMode === "joystick" ? Math.sin(player.aimAngle) * 32 : Math.max(-44, Math.min(44, (mouse.sy - VIEW_H / 2) * 0.16));
  camX += ((player.x - VIEW_W / 2 + aimLX + mx * 22) - camX) * Math.min(1, dt * 6.5);
  camY += ((player.y - VIEW_H / 2 + aimLY + my * 16) - camY) * Math.min(1, dt * 6.5);

  if (controlMode === "joystick" && touchAim.active && Math.hypot(touchAim.dx, touchAim.dy) > 0.15) {
    player.aimAngle = Math.atan2(touchAim.dy, touchAim.dx);
    mouse.sx = Math.max(0, Math.min(VIEW_W, (player.x - camX) + Math.cos(player.aimAngle) * 165));
    mouse.sy = Math.max(0, Math.min(VIEW_H, (player.y - 26 - camY) + Math.sin(player.aimAngle) * 130));
  } else if (controlMode === "keyboard") {
    mouse.wx = mouse.sx + camX; mouse.wy = mouse.sy + camY;
    player.aimAngle = Math.atan2(mouse.wy - (player.y - 30), mouse.wx - player.x);
  }
  player.dir = angleToDir8(player.aimAngle);

  mouse.onHead = false;
  if (controlMode === "keyboard") {
    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (!isPointInVision(z.x, z.y, 20)) continue;
      const cfg = ZOMBIE_TYPES[z.type];
      const headY = z.y - (z.state === "sleeping" ? 18 : cfg.headOffY);
      if (Math.hypot(mouse.wx - z.x, mouse.wy - headY) <= cfg.headR + 8) { mouse.onHead = true; break; }
    }
  }

  activeDoor = findNearestDoor();
  activeWallWeapon = findNearestWallWeapon();

  if (gameMode === "solo") {
    player.insideBuilding = getBuildingAt(player.x, player.y);
    activeShelf = findNearestShelf();
    activePolice = findNearestPoliceBody();
    activeWorldWeapon = findNearestWorldWeapon();
    activeItem = findNearestItem();
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      b.roofAlpha += ((player.insideBuilding === b ? 0.04 : 1) - b.roofAlpha) * Math.min(1, dt * 8);
      for (let j = 0; j < b.loot.length; j++) {
        const l = b.loot[j];
        if (!l.taken && Math.hypot(player.x - l.x, player.y - l.y) < 30) {
          l.taken = true; coopSend({ ev: "c_take", k: "loot", b: i, i: j }); player.bag[l.item] = (player.bag[l.item] || 0) + 1;
          playLootSfx(); showSpecialAlert(`+1 ${ITEM_DEFS[l.item].name}`); syncHUD();
        }
      }
    }
    // Dinámica de población por día/noche en Miraflores
    recycleTimer -= dt;
    if (recycleTimer <= 0 && isMpHost()) { recycleTimer = 0.35; recycleFarZombie(cycle); }
    soloSpawnTimer -= dt;
    if (soloSpawnTimer <= 0 && isMpHost()) {
      soloSpawnTimer = cycle.soloSpawnInterval;
      if (zombies.length < soloCapNow(cycle)) {
        spawnSoloZombieNearEdge(cycle);
      } else if (zombies.length > soloCapNow(cycle) + 6) {
        // Al amanecer, los zombies lejanos fuera de vista se retiran poco a poco
        const idx = zombies.findIndex((z) => !z.guard && !ZOMBIE_TYPES[z.type].isSpecial && [player, ...Object.values(remotePeers)].every((p) => Math.hypot(z.x - p.x, z.y - p.y) > 920));
        if (idx >= 0) zombies.splice(idx, 1);
      }
    }
    if (coop) {
      if (isMpHost()) {
        zombieSyncTimer -= dt;
        if (zombieSyncTimer <= 0) {
          zombieSyncTimer = 0.1;
          const mates = Object.values(remotePeers);
          const list = zombies.filter((z) => mates.some((p) => Math.hypot(z.x - p.x, z.y - p.y) < COOP_SYNC_RADIUS)).map(packZombie);
          coopSend({ ev: "c_zombies", ct: Number(dayTime.toFixed(1)), list });
        }
      }
      syncPeersNet(dt);
    }
  } else {
    // Solo el anfitrión genera zombies y avanza rondas para mantener 100% sincronización!
    if (isMpHost()) {
      const maxParallel = Math.min(48, Math.round(10 + roundNum * 4));
      if (spawnQueue.length > 0) {
        spawnTick -= dt;
        if (spawnTick <= 0 && zombies.length < maxParallel) {
          spawnRoundZombie(spawnQueue.shift());
          zombieSyncTimer = 0; // Sincronizar de inmediato con invitados
          spawnTick = roundNum === 1 ? 1.35 : (roundNum === 2 ? 1.15 : Math.max(0.55, 1.4 - roundNum * 0.12));
        }
      } else if (zombies.length === 0) {
        if (roundWaitTimer <= 0) {
          roundWaitTimer = 3.2;
          playRoundCompleteSfx();
          if (lobby && lobby.inRoom) lobby.sendGamePacket({ ev: "round_clear", round: roundNum });
          const candidates = [
            { id: lobby?.localId || "local", local: true, x: player.x, y: player.y - 78 },
            ...Object.values(remotePeers).map((p) => ({ id: p.id, local: false, x: p.x, y: p.y - 78 }))
          ];
          const chosen = candidates[Math.floor(Math.random() * candidates.length)];
          addQuote(chosen.x, chosen.y, "Jod*---", "#fde047", chosen.local ? "local" : chosen.id, 2.4);
          if (lobby && lobby.inRoom) {
            lobby.sendGamePacket({ ev: "quote", ownerId: chosen.id, x: chosen.x, y: chosen.y, text: "Jod*---", color: "#fde047" });
          }
        } else {
          roundWaitTimer -= dt;
          if (roundWaitTimer <= 0) queueRound(roundNum + 1);
        }
      }
      // Enviar snapshot compacto de zombies + puertas abiertas + ronda + ciclo día/noche (~10 Hz)
      zombieSyncTimer -= dt;
      if (zombieSyncTimer <= 0 && lobby && lobby.inRoom) {
        zombieSyncTimer = 0.1;
        const openDoors = roundsHouse.doors.filter((d) => d.open).map((d) => d.id);
        const rp = {};
        roundsHouse.doors.forEach((d) => { if (d.kind === "rubble" && !d.open && d.digProg > 0) rp[d.id] = Number(d.digProg.toFixed(2)); });
        const list = zombies.map(packZombie);
        lobby.sendGamePacket({ ev: "z_sync", s: currentMapSeed, r: roundNum, d: openDoors, rp, ct: Number(dayTime.toFixed(1)), list });
      }
    }

    syncPeersNet(dt);
  }

  // ---- REGENERACIÓN LENTA TRAS 4s SIN RECIBIR DAÑO (ambos modos) ----
  if (!player.downed && !player.dead) {
    player.timeSinceDamage = (player.timeSinceDamage || 0) + dt;
    if (player.timeSinceDamage >= 4.0 && player.hp < player.maxHp) {
      const prevHp = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + dt * 4.5);
      player.regenHudTimer = (player.regenHudTimer || 0) + dt;
      if (player.regenHudTimer >= 0.2 || (prevHp < player.maxHp && player.hp >= player.maxHp)) {
        player.regenHudTimer = 0;
        syncHUD();
      }
    } else {
      player.regenHudTimer = 0;
    }
  }

  // ---- PASOS (PASOS.mp3) ----
  const stepLoc = gameMode === "rounds"
    ? (roundsHouse && roundsHouse.mapId === "mall" ? "mall" : "mansion")
    : (player.insideBuilding ? "indoor_small" : "outdoors");
  azAudio.updateFootsteps({
    moving: player.moving,
    running: player.running,
    locationKey: stepLoc,
    disabled: player.downed || player.dead || gameOver || isSearchingShelf() || !!helpingPeerId || !!diggingRubbleId
  });
  // Audio continuo de excavación (ESCAVAR.mp3) local o por proximidad de un compañero
  let digPos = null;
  if (diggingRubbleId && roundsHouse) {
    const rd = roundsHouse.doors.find((item) => item.id === diggingRubbleId);
    if (rd) digPos = { x: rd.x + rd.w / 2, y: rd.y + rd.h / 2, fl: rd.floor || 0 };
  } else if (gameMode === "rounds" && roundsHouse) {
    const digPeer = Object.values(remotePeers).find((rp) => rp.diggingId);
    if (digPeer) {
      const rd = roundsHouse.doors.find((item) => item.id === digPeer.diggingId);
      if (rd) digPos = { x: rd.x + rd.w / 2, y: rd.y + rd.h / 2, fl: rd.floor || 0 };
    }
  }
  azAudio.updateDiggingSound(!!digPos, digPos);

  // Timers
  if (player.injuries.torso && !player.downed && !player.dead) {
    bleedTimer += dt;
    if (bleedTimer >= 3.5) { bleedTimer = 0; player.hp = Math.max(1, player.hp - 1); syncHUD(); }
  }
  let flashCleared = false;
  Object.keys(player.hurtFlash).forEach((k) => {
    if (player.hurtFlash[k] > 0) {
      player.hurtFlash[k] = Math.max(0, player.hurtFlash[k] - dt);
      if (player.hurtFlash[k] === 0) flashCleared = true;
    }
  });
  if (flashCleared) syncHUD();
  if (player.fireCd > 0) player.fireCd = Math.max(0, player.fireCd - dt);
  if (player.shoveCd > 0) player.shoveCd = Math.max(0, player.shoveCd - dt);
  if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 28);
  if (player.muzzleTimer > 0) player.muzzleTimer = Math.max(0, player.muzzleTimer - dt);
  if (meleeSwingTimer > 0) meleeSwingTimer = Math.max(0, meleeSwingTimer - dt);
  if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
  if (shake > 0) shake = Math.max(0, shake - dt * 22);
  if (alertTimer > 0) { alertTimer -= dt; if (alertTimer <= 0 && elSpecialAlert) elSpecialAlert.classList.add("hidden"); }

  if (!player.downed && !player.dead && !isLocalReviving() && !isBeingRevivedByPeer() && !isSearchingShelf()) {
    if (player.reloading) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.reloading = false;
        const maxMag = getCurrentMagSize();
        if (gameMode === "rounds") {
          const ws = player.ownedWeapons[player.weaponId];
          if (ws && ws.mags > 0) { ws.mags--; player.ammo = maxMag; ws.ammo = maxMag; }
        } else {
          const need = maxMag - player.ammo;
          const load = Math.min(need, player.reserveAmmo);
          player.ammo += load;
          player.reserveAmmo -= load;
          player.soloOwned[player.soloWeapon] = player.ammo;
        }
        particles.push({ x: player.x + Math.cos(player.aimAngle) * 14, y: player.y - 40, vx: 0, vy: -14, g: 0, life: 0.16, color: "#f0f9ff", size: 4 });
        syncHUD();
      }
    } else if (!paused && !joyModalOpen) {
      const isKnife = isSoloMelee();
      // ¡Recarga automática al quedarse sin balas en modo Joystick!
      if (controlMode === "joystick" && !isKnife && player.ammo <= 0) {
        const hasRes = gameMode === "rounds" ? ((player.ownedWeapons[player.weaponId]?.mags || 0) > 0) : (player.reserveAmmo > 0);
        if (hasRes) { startReload(); }
      }
      if (!player.reloading) {
        const meleeR = isKnife ? ((getActiveWeaponDef().range || MELEE_RANGE) + 14) : 0;
        const autoAimFire = controlMode === "joystick" && player.fireCd <= 0 && (isKnife ? zombies.some((z) => z.hp > 0 && (gameMode !== "rounds" || (z.floor || 0) === (player.floor || 0)) && Math.hypot(z.x - player.x, z.y - player.y) <= meleeR) : (player.ammo > 0 && (hasZombieInSightline() || hasLockedDoorInSightline())));
        if ((mouse.down || touchFireHeld || autoAimFire) && player.fireCd <= 0 && (isKnife || player.ammo > 0)) shoot();
      }
    }
  }

  // IA zombies (Host simula y sincroniza; Invitado interpola suavemente!)
  navBfsBudget = 4;
  // En pareja (solo anfitrión): cada zombie persigue al jugador en pie más cercano
  const mates = coop && isMpHost() ? Object.values(remotePeers).filter((p) => !p.downed && !p.dead) : [];
  mates.forEach((p) => { p.house = getBuildingAt(p.x, p.y); });
  let pHouse = player.insideBuilding;
  if (mates.length) {
    const houses = [...new Set([player.insideBuilding, ...mates.map((p) => p.house)].filter(Boolean))];
    pHouse = houses.length ? houses[coopHouseTick++ % houses.length] : null;
  }
  const wallGroups = pHouse ? new Map() : null;
  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    const cfg = ZOMBIE_TYPES[z.type];
    if (z.hitFlash > 0) z.hitFlash = Math.max(0, z.hitFlash - dt);
    if (z.atkCd > 0) z.atkCd = Math.max(0, z.atkCd - dt);
    if (z.attackTimer > 0) z.attackTimer = Math.max(0, z.attackTimer - dt);
    if (z.floorCd > 0) z.floorCd = Math.max(0, z.floorCd - dt);
    // Retroceso físico suave (knockback de armas cuerpo a cuerpo y escopetas/alto calibre!)
    if (z.kbVx || z.kbVy) {
      if (Math.hypot(z.kbVx || 0, z.kbVy || 0) > 6) {
        moveWithCollision(z, (z.kbVx || 0) * dt, (z.kbVy || 0) * dt, cfg.radius);
        const damp = Math.pow(0.008, dt * 1.4);
        z.kbVx *= damp; z.kbVy *= damp;
      } else { z.kbVx = 0; z.kbVy = 0; }
    }
    if (z.staggerTimer > 0) { z.staggerTimer = Math.max(0, z.staggerTimer - dt); continue; }

    const sameFloor = gameMode !== "rounds" || (z.floor || 0) === (player.floor || 0);
    const dist = Math.hypot(player.x - z.x, player.y - z.y);

    if (isNet() && !isMpHost()) {
      if (typeof z.netX === "number") {
        z.x += (z.netX - z.x) * Math.min(1, dt * 14);
        z.y += (z.netY - z.y) * Math.min(1, dt * 14);
      }
      if (sameFloor && (z.type === "hulk" || z.type === "boss") && dist < 440) {
        const stepIdx = Math.floor(z.walkTime / 2);
        if (stepIdx !== z.lastStepIdx) {
          z.lastStepIdx = stepIdx;
          shake = Math.max(shake, Math.max(0.8, 3.8 * (1 - dist / 440)));
          playTankStompSfx(dist);
          noiseRings.push({ x: z.x, y: z.y, r: 6, maxR: 52, life: 0.35 });
        }
      }
      if (sameFloor && dist < cfg.radius + PLAYER_R + 10 && z.atkCd <= 0 && player.hurtTimer <= 0 && !player.downed && !player.dead && z.state !== "sleeping") applyZombieHit(z, cfg);
      continue;
    }

    if (gameMode === "rounds" && z.state === "entering_window") {
      z.entryProg = Math.min(1, (z.entryProg || 0) + dt / Math.max(0.4, z.entryDur || 1.35));
      const p = z.entryProg;
      // Curva suave: camina afuera (0..0.38), trepa/rompe marco (0.38..0.72), cae adentro (0.72..1.0)
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      z.x = z.winStartX + (z.winEndX - z.winStartX) * ease;
      z.y = z.winStartY + (z.winEndY - z.winStartY) * ease;
      z.walkTime += dt * (z.type === "hulk" || z.type === "boss" ? 5.2 : 6.4);
      if (p >= 0.36 && !z.entryBurstDone) {
        z.entryBurstDone = true;
        const isHulk = z.type === "hulk" || z.type === "boss";
        const bx = z.winMidX ?? z.x, by = z.winMidY ?? z.y;
        const count = isHulk ? 20 : (cfg.isSpecial ? 10 : 6);
        for (let k = 0; k < count; k++) {
          particles.push({
            x: bx + (Math.random() - 0.5) * 28,
            y: by + (Math.random() - 0.5) * 18,
            vx: (Math.random() - 0.5) * (isHulk ? 170 : 95),
            vy: (Math.random() - 0.5) * (isHulk ? 130 : 75) - 20,
            g: 165, life: 0.45 + Math.random() * 0.25,
            color: k % 2 === 0 ? "#7dd3fc" : "#92400e",
            size: isHulk ? 4 : 3
          });
        }
        if (sameFloor && dist < 520) {
          if (isHulk) { shake = Math.max(shake, 11); playDoorSfx(true); }
          else playTone("triangle", 260, 95, 0.14, 0.08);
        }
      }
      if (p >= 1) {
        z.state = "chasing";
        z.x = z.winEndX;
        z.y = z.winEndY;
        z.stuckTime = 0;
        z.steerHold = 0;
        if (cfg.isSpecial && !z.alertedCue) {
          z.alertedCue = true;
          showSpecialAlert(cfg.name, 2.2);
          playSpecialCue();
        }
      }
      continue;
    }

    z.navigatingDoor = false;
    if (gameMode === "rounds") {
      // Anfitrión: perseguir al jugador VIVO más cercano (prioriza mismo piso; si está en otro piso usa escaleras!)
      let tx = player.x, ty = player.y, tFloor = player.floor || 0, bestScore = (player.downed || player.dead) ? Infinity : (dist + ((z.floor || 0) === tFloor ? 0 : 900));
      Object.values(remotePeers).forEach((p) => {
        if (p.downed || p.dead) return;
        const pf = p.floor || 0;
        const sc = Math.hypot(p.x - z.x, p.y - z.y) + ((z.floor || 0) === pf ? 0 : 900);
        if (sc < bestScore) { bestScore = sc; tx = p.x; ty = p.y; tFloor = pf; }
      });
      if (roundsHouse && roundsHouse.mapId === "mall" && (z.floor || 0) !== tFloor && roundsHouse.escalators.length > 0) {
        let bestEsc = roundsHouse.escalators[0], bestED = Infinity;
        for (let ei = 0; ei < roundsHouse.escalators.length; ei++) {
          const es = roundsHouse.escalators[ei];
          const ed = Math.hypot(es.x + es.w / 2 - z.x, es.y + es.h / 2 - z.y);
          if (ed < bestED) { bestED = ed; bestEsc = es; }
        }
        const ecx = bestEsc.x + bestEsc.w / 2, ecy = bestEsc.y + bestEsc.h / 2;
        z.state = "chasing"; z.targetX = ecx; z.targetY = ecy; z.navigatingDoor = true;
        if (bestED < 48 && !(z.floorCd > 0)) {
          z.floor = tFloor; z.floorCd = 2.0;
        }
      } else {
        const doorway = getNextRoundsDoorway(z.x, z.y, tx, ty);
        if (doorway === undefined) {
          z.state = "chasing"; z.targetX = tx; z.targetY = ty;
        } else if (doorway !== null) {
          z.state = "chasing"; z.targetX = doorway.x; z.targetY = doorway.y;
          z.navigatingDoor = true;
        } else {
          if (z.state === "chasing") { z.state = "wandering"; z.wanderTimer = 0; }
        }
      }
    } else {
      const zHouse = getBuildingAt(z.x, z.y);
      let tp = player, tHouse = player.insideBuilding, tDist = dist;
      if (mates.length) {
        if (player.downed || player.dead) tDist = Infinity;
        mates.forEach((p) => {
          const pd = Math.hypot(p.x - z.x, p.y - z.y);
          if (pd < tDist) { tp = p; tHouse = p.house; tDist = pd; }
        });
      }
      const inTargetCone = tp === player
        ? (tDist < getConeRange() && isPointInVision(z.x, z.y, 0))
        : (tDist < BASE_CONE_RANGE + 50 && Math.abs(angleDiff(Math.atan2(z.y - tp.y, z.x - tp.x), tp.aimAngle)) < CONE_HALF_ANGLE);
      // Acumular zombies exteriores frustrados contra paredes del edificio del jugador para derribarla!
      if (pHouse && tHouse === pHouse && !zHouse && z.state !== "sleeping") {
        let bestWi = -1, bestWD = 125;
        const zl = toLocal(pHouse.o, z.x, z.y);
        for (let wi = 0; wi < pHouse.walls.length; wi++) {
          const wl = pHouse.walls[wi];
          if (Math.max(wl.w, wl.h) < 120) continue; // Solo tramos de pared suficientemente anchos
          const cxW = Math.max(wl.x, Math.min(wl.x + wl.w, zl.x));
          const cyW = Math.max(wl.y, Math.min(wl.y + wl.h, zl.y));
          const dw = Math.hypot(zl.x - cxW, zl.y - cyW);
          if (dw < bestWD) { bestWD = dw; bestWi = wi; }
        }
        if (bestWi >= 0) {
          let grp = wallGroups.get(bestWi);
          if (!grp) { grp = { specials: 0, normals: 0, list: [] }; wallGroups.set(bestWi, grp); }
          if (cfg.isSpecial) grp.specials++; else grp.normals++;
          grp.list.push(z);
        }
      }
      const sameSpace = tHouse === zHouse;
      const losClear = sameSpace && !isLineBlockedByClosedWall(z.x, z.y, tp.x, tp.y, 20);
      const canSee = losClear && (tDist < cycle.detectDist || inTargetCone);
      if (z.state === "sleeping") {
        if (sameSpace && tDist < cycle.wakeDist && losClear) {
          z.state = "chasing"; z.targetX = tp.x; z.targetY = tp.y; z.alertHold = cycle.alertHold;
        }
        continue;
      }
      if (canSee) {
        z.state = "chasing"; z.targetX = tp.x; z.targetY = tp.y; z.alertHold = cycle.alertHold;
        if (cfg.isSpecial && !z.alertedCue) { z.alertedCue = true; showSpecialAlert(cfg.name); playSpecialCue(); }
      } else if (tHouse && !zHouse) {
        // Jugador dentro de un edificio: solo entrar si hay puerta abierta/rota cercana, si no dispersarse
        const openDoor = findNearestOpenDoorway(tHouse, z.x, z.y, 260);
        if (openDoor && (z.state === "chasing" || z.state === "alerted")) {
          z.state = "alerted"; z.targetX = openDoor.x; z.targetY = openDoor.y; z.navigatingDoor = true;
        } else if (z.state === "chasing" || z.state === "alerted") {
          z.state = "dispersing";
          const ang = Math.atan2(z.y - tp.y, z.x - tp.x) + (Math.random() - 0.5) * 1.1;
          z.targetX = Math.max(100, Math.min(ww - 100, z.x + Math.cos(ang) * 260));
          z.targetY = Math.max(100, Math.min(wh - 100, z.y + Math.sin(ang) * 260));
          z.wanderTimer = 4 + Math.random() * 2;
        }
      } else if (!tHouse && zHouse && (z.state === "chasing" || z.state === "alerted")) {
        const exitDoor = findNearestOpenDoorway(zHouse, z.x, z.y, 320);
        if (exitDoor) {
          z.state = "alerted"; z.targetX = exitDoor.x; z.targetY = exitDoor.y; z.navigatingDoor = true;
        } else {
          z.state = "wandering"; z.wanderTimer = 0;
        }
      }
    }

    // Gruñido ocasional y limitado para evitar saturación en oleadas
    if (sameFloor && z.state === "chasing" && dist < 500 && Math.random() < dt * 0.28) {
      azAudio.tryPlayZombieGrowl(dist, 560, cfg.isSpecial, z.type, z.uid || z, { x: z.x, y: z.y, fl: z.floor || 0 });
    }

    // En multijugador: velocidad estrictamente caminar o correr (sin multiplicador adicional!)
    const effSpeed = gameMode === "rounds" ? z.speed : z.speed * cycle.speedMult;
    const combatStop = z.navigatingDoor
      ? 4
      : ((gameMode === "rounds" || z.state === "chasing") ? (cfg.radius + PLAYER_R + 2) : 10);
    if (z.state === "chasing" || z.state === "alerted") {
      z.alertHold -= dt;
      const didMove = moveZombieToward(z, z.targetX, z.targetY, effSpeed, dt, cfg.radius, combatStop);
      const paceScale = didMove ? 1 : 0.15;
      z.walkTime += dt * (z.isRunner ? 10.6 : (z.type === "crawler" ? 8.2 : 4.5)) * (gameMode === "rounds" ? 1 : (0.82 + cycle.nightFactor * 0.36)) * paceScale;
      if (z.stuckTime > 1.0) {
        z.stuckTime = 0;
        z.slideSign = -(z.slideSign || 1);
        z.steerHold = 0.7;
        z.navPath = null; z.navPathTimer = 0;
        if (!z.navigatingDoor) {
          const ang = Math.atan2(z.y - z.targetY, z.x - z.targetX) + (Math.random() - 0.5) * 1.8;
          z.targetX = Math.max(80, Math.min(ww - 80, z.x + Math.cos(ang) * 150));
          z.targetY = Math.max(80, Math.min(wh - 80, z.y + Math.sin(ang) * 150));
          if (gameMode === "solo") {
            z.state = "wandering";
            z.wanderTimer = 2.6 + Math.random() * 2.2;
          }
        }
      } else if (gameMode === "solo" && Math.hypot(z.targetX - z.x, z.targetY - z.y) <= 12 && (z.state === "alerted" || z.alertHold <= 0)) {
        z.state = "wandering"; z.wanderTimer = 2 + Math.random() * 3;
      }
    } else {
      z.wanderTimer -= dt;
      if (z.wanderTimer <= 0 || z.stuckTime > 0.9) {
        z.stuckTime = 0;
        z.navPath = null; z.navPathTimer = 0;
        const ang = Math.random() * Math.PI * 2;
        z.targetX = Math.max(100, Math.min(ww - 100, z.x + Math.cos(ang) * 160));
        z.targetY = Math.max(100, Math.min(wh - 100, z.y + Math.sin(ang) * 160));
        z.wanderTimer = 3 + Math.random() * 3;
      }
      const didWander = moveZombieToward(z, z.targetX, z.targetY, effSpeed * 0.48, dt, cfg.radius, 10);
      z.walkTime += dt * 3.0 * (0.82 + cycle.nightFactor * 0.32) * (didWander ? 1 : 0.15);
    }

    if (sameFloor && (z.type === "hulk" || z.type === "boss") && dist < 440) {
      const stepIdx = Math.floor(z.walkTime / 2);
      if (stepIdx !== z.lastStepIdx) {
        z.lastStepIdx = stepIdx;
        shake = Math.max(shake, Math.max(0.8, 3.8 * (1 - dist / 440)));
        playTankStompSfx(dist);
        noiseRings.push({ x: z.x, y: z.y, r: 6, maxR: 52, life: 0.35 });
      }
    }

    if (sameFloor && dist < cfg.radius + PLAYER_R + 10 && z.atkCd <= 0 && player.hurtTimer <= 0 && !player.downed && !player.dead) applyZombieHit(z, cfg);
  }
  // ¡Separación física final: impide que los zombies se monten o se bugeen encima del jugador!
  separateZombiesAndPlayer(!player.dead);

  // ¡Los zombies especiales o 4+ normales pueden hartarse y romper un pedazo de pared (112px, cabe el Coloso)!
  if (pHouse && wallGroups && wallGroups.size > 0) {
    let brokenIdx = -1;
    wallGroups.forEach((grp, wIdx) => {
      if (brokenIdx >= 0) return;
      const canBreak = grp.specials >= 1 || grp.normals >= 4;
      if (!canBreak) return;
      const wl = pHouse.walls[wIdx];
      if (!wl) return;
      const stressKey = `${wl.x}_${wl.y}_${wl.w}_${wl.h}`;
      const rate = grp.specials >= 1 ? (1.1 + grp.specials * 0.4) : (0.68 + (grp.normals - 3) * 0.18);
      pHouse.wallStress[stressKey] = (pHouse.wallStress[stressKey] || 0) + dt * rate;
      if (Math.random() < 0.25) {
        const { x: pxB, y: pyB } = toWorld(pHouse.o, wl.x + Math.random() * wl.w, wl.y + Math.random() * wl.h);
        particles.push({ x: pxB, y: pyB, vx: (Math.random() - 0.5) * 70, vy: -30 + Math.random() * 60, g: 160, life: 0.35, color: "#94a3b8", size: 3 });
      }
      if (pHouse.wallStress[stressKey] >= 3.0) {
        brokenIdx = wIdx;
        const gap = 112; // ¡Suficiente para que entre el Coloso!
        const isH = wl.w >= wl.h;
        const { x: avgX, y: avgY } = toLocal(pHouse.o,
          grp.list.reduce((s, item) => s + item.x, 0) / grp.list.length,
          grp.list.reduce((s, item) => s + item.y, 0) / grp.list.length);
        let br;
        const pieces = [];
        if (isH) {
          const minG = wl.x + 8, maxG = Math.max(minG, wl.x + wl.w - gap - 8);
          const gx = Math.max(minG, Math.min(maxG, Math.round(avgX - gap / 2)));
          const side = Math.abs(wl.y - pHouse.y) <= 4 ? "north" : "south";
          br = { x: gx, y: wl.y, w: Math.min(gap, wl.w - 16), h: wl.h, side, nx: 0, ny: side === "north" ? -1 : 1 };
          if (br.x > wl.x + 2) pieces.push({ x: wl.x, y: wl.y, w: br.x - wl.x, h: wl.h });
          if (br.x + br.w < wl.x + wl.w - 2) pieces.push({ x: br.x + br.w, y: wl.y, w: (wl.x + wl.w) - (br.x + br.w), h: wl.h });
        } else {
          const minG = wl.y + 8, maxG = Math.max(minG, wl.y + wl.h - gap - 8);
          const gy = Math.max(minG, Math.min(maxG, Math.round(avgY - gap / 2)));
          const side = Math.abs(wl.x - pHouse.x) <= 4 ? "west" : "east";
          br = { x: wl.x, y: gy, w: wl.w, h: Math.min(gap, wl.h - 16), side, nx: side === "west" ? -1 : 1, ny: 0 };
          if (br.y > wl.y + 2) pieces.push({ x: wl.x, y: wl.y, w: wl.w, h: br.y - wl.y });
          if (br.y + br.h < wl.y + wl.h - 2) pieces.push({ x: wl.x, y: br.y + br.h, w: wl.w, h: (wl.y + wl.h) - (br.y + br.h) });
        }
        coopSend({ ev: "c_wall", b: buildings.indexOf(pHouse), w: { x: wl.x, y: wl.y, w: wl.w, h: wl.h }, br, pieces });
        applyWallBreak(pHouse, wIdx, br, pieces);
        delete pHouse.wallStress[stressKey];
        const hole = toWorld(pHouse.o, br.x + br.w / 2, br.y + br.h / 2);
        grp.list.forEach((zz) => { zz.state = "chasing"; zz.targetX = hole.x; zz.targetY = hole.y; });
      }
    });
  }

  for (let i = corpses.length - 1; i >= 0; i--) { corpses[i].life -= dt; if (corpses[i].life <= 0) corpses.splice(i, 1); }
  for (let i = popups.length - 1; i >= 0; i--) { popups[i].life -= dt; popups[i].y -= 26 * dt; if (popups[i].life <= 0) popups.splice(i, 1); }
  for (let i = quotes.length - 1; i >= 0; i--) {
    const q = quotes[i];
    q.life -= dt;
    if (q.ownerId === "local") { q.x = player.x; q.y = player.y - 78; }
    else if (remotePeers[q.ownerId]) { q.x = remotePeers[q.ownerId].x; q.y = remotePeers[q.ownerId].y - 78; }
    if (q.life <= 0) quotes.splice(i, 1);
  }
  for (let i = tracers.length - 1; i >= 0; i--) { tracers[i].life -= dt; if (tracers[i].life <= 0) tracers.splice(i, 1); }
  for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; if (p.life <= 0) particles.splice(i, 1); }
  for (let i = noiseRings.length - 1; i >= 0; i--) { const n = noiseRings[i]; n.r += (n.maxR - n.r) * Math.min(1, dt * 8); n.life -= dt; if (n.life <= 0) noiseRings.splice(i, 1); }
  for (let i = 0; i < drizzle.length; i++) { const d = drizzle[i]; d.x -= d.spd * 0.14 * dt; d.y += d.spd * dt; if (d.y > VIEW_H + 10) { d.y = -10; d.x = Math.random() * (VIEW_W + 30); } if (d.x < -10) d.x = VIEW_W + 10; }
  for (let i = 0; i < fogWisps.length; i++) { const f = fogWisps[i]; f.x -= f.spd * dt; if (f.x + f.w < -120) f.x = VIEW_W + 60; }
  for (let i = 0; i < sunMotes.length; i++) {
    const m = sunMotes[i];
    m.y -= m.spd * dt; m.x += Math.sin(m.ph + m.y * 0.03) * 8 * dt;
    if (m.y < PATIO_RECT.y) m.y = PATIO_RECT.y + PATIO_RECT.h;
  }

  if (elStamFill) { elStamFill.style.width = `${Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100))}%`; elStamFill.classList.toggle("tired", player.exhausted); }
  if (elStamLbl) { elStamLbl.textContent = player.exhausted ? "AGOTADO" : "ESTAMINA"; elStamLbl.classList.toggle("tired", player.exhausted); }
  if (elZonePill) {
    elZonePill.textContent = getCurrentZoneName();
    if (gameMode === "solo") { const g = worldToLonLat(player.x, player.y); elZonePill.title = `${g.lat.toFixed(5)}, ${g.lon.toFixed(5)}`; }
    else elZonePill.title = "";
  }
}

// ---- RENDER ----
function drawWeapon(g, px, py, ang, muzzle, wColor, isReloading, reloadProg, isLocal = false, mateWeapon = "pistol") {
  if (!isLocal && !mateWeapon) return; // Compañero desarmado
  if (isLocal && gameMode === "solo" && !hasActiveWeapon()) return;
  const isMelee = isLocal ? isSoloMelee() : !!SOLO_WEAPONS[mateWeapon]?.melee;
  if (isMelee) {
    const swing = isLocal ? meleeSwingTimer : 0;
    const mId = gameMode === "solo" ? (isLocal ? player.soloWeapon : mateWeapon) : "knife";
    const isBat = !!SOLO_WEAPONS[mId]?.heavy, isSpear = mId === "spear";
    const swingDur = isBat ? 0.24 : 0.2;
    const swingOff = swing > 0 && !isSpear ? Math.sin((swing / swingDur) * Math.PI) * (isBat ? 1.55 : 1.15) : 0;
    const bladeAng = ang - (isBat ? 0.72 : isSpear ? 0.12 : 0.5) + swingOff;
    const dist = 14 + (swing > 0 ? (isSpear ? Math.sin((swing / swingDur) * Math.PI) * 34 : 7) : 0);
    g.save();
    g.translate(Math.round(px + Math.cos(bladeAng) * dist), Math.round(py - 40 + Math.sin(bladeAng) * (dist * 0.72)));
    g.rotate(bladeAng);
    if (mId === "fists") { // Solo los puños
      R(g, 0, -3, 6, 6, PAL.skinL);
    } else if (isSpear) {
      R(g, -18, -1.5, 46, 3, "#7c5a37"); R(g, 24, -2.5, 5, 5, "#cdb483"); R(g, 29, -2, 9, 4, "#cbd5e1"); R(g, 38, -1, 4, 2, "#f1f5f9");
    } else if (mId === "baton") {
      R(g, -5, -2, 9, 4, "#1e293b"); R(g, 3, -7, 3, 6, "#1e293b"); R(g, 4, -2, 24, 4, "#111827"); R(g, 5, -2, 22, 1, "#64748b");
    } else if (mId === "club" || mId === "spiked") {
      R(g, -6, -2, 14, 4, "#6b4d2f"); R(g, -3, -3, 5, 6, "#cdb483"); R(g, 8, -3, 20, 7, "#7c5a37"); R(g, 9, -3, 18, 2, "#a98254");
      if (mId === "spiked") [[12, -6], [19, -6], [15, 4], [23, 4]].forEach(([x, y]) => R(g, x, y, 2, 4, "#cbd5e1"));
    } else if (isBat) {
      R(g, -4, -2, 8, 4, "#3b2314");   // Empuñadura
      R(g, 4, -2, 10, 4, "#b45309");   // Cuerpo madera
      R(g, 14, -3, 14, 6, "#d97706");  // Cabeza gruesa
      R(g, 16, -2, 10, 2, "#fde68a");  // Brillo
    } else {
      R(g, -3, -2, 6, 4, "#3b2314");   // Mango táctico
      R(g, 3, -3, 2, 6, "#94a3b8");    // Guarda
      R(g, 5, -2, 11, 3, "#e2e8f0");   // Hoja metálica
      R(g, 13, -1, 4, 1, "#fff");      // Punta
    }
    g.restore();
    if (swing > 0) {
      g.save();
      const arcCol = isBat ? "251, 191, 36" : "226, 232, 240";
      g.strokeStyle = `rgba(${arcCol}, ${(swing / swingDur * 0.88).toFixed(2)})`;
      g.lineWidth = isBat ? 4 : 3;
      const arcR = gameMode === "solo" ? (SOLO_WEAPONS[mId]?.range || MELEE_RANGE) - 10 : MELEE_RANGE - 10;
      g.beginPath();
      g.arc(Math.round(px), Math.round(py - 32), arcR, meleeSwingAngle - (isBat ? 0.98 : 0.82), meleeSwingAngle + (isBat ? 0.98 : 0.82));
      g.stroke();
      g.restore();
    }
    return;
  }
  const activeId = isLocal ? (gameMode === "solo" ? player.soloWeapon : player.weaponId) : mateWeapon;
  const isLong = activeId === "shotgun" || activeId === "rifle" || activeId === "sniper" || activeId === "lmg" || activeId === "burst";
  const barrelLen = isLong ? 21 : (activeId === "smg" ? 16 : 13);
  const ap = isLocal ? adsProgress : 0;
  const dist = (13 + ap * 7) - (ang === player.aimAngle ? player.recoil * (1 - ap * 0.45) : 0);
  const shoulderY = py - 40 - ap * 4;
  // Brazos levantándose y extendiéndose hacia donde apuntas al colocar la mira!
  if (isLocal && !isReloading) {
    const gx = Math.round(px + Math.cos(ang) * (dist - 1));
    const gy = Math.round(shoulderY + Math.sin(ang) * ((dist - 1) * 0.74));
    const perpX = -Math.sin(ang), perpY = Math.cos(ang);
    const drawArm = (shOffX, gripBack) => {
      const sx = px + perpX * shOffX;
      const sy = py - 42 + perpY * (shOffX * 0.45) - ap * 2;
      const hx = gx - Math.cos(ang) * gripBack;
      const hy = gy - Math.sin(ang) * (gripBack * 0.74);
      g.strokeStyle = gameMode === "solo" ? (CHARACTER_PAL[playerChar]?.jacketM || PAL.jacketM) : PAL.jacketM;
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(hx, hy); g.stroke();
      g.fillStyle = PAL.skinL;
      g.fillRect(Math.round(hx - 2), Math.round(hy - 2), 4, 4);
    };
    drawArm(-6, isLong ? 1 : 0);
    drawArm(6, isLong ? -5 : 2);
  }
  g.save();
  g.translate(Math.round(px + Math.cos(ang) * dist), Math.round(shoulderY + Math.sin(ang) * (dist * 0.74)));
  // ¡ANIMACIÓN DE RECARGA DEL ARMA!
  let tilt = 0;
  if (isReloading) {
    tilt = Math.sin(reloadProg * Math.PI) * -0.78;
  }
  g.rotate(ang + tilt);
  R(g, -2, -2, barrelLen, 5, PAL.gunD);
  R(g, 0, -2, barrelLen - 3, 2, wColor || PAL.gunH);
  R(g, 0, 0, barrelLen - 5, 2, PAL.gunM);
  R(g, -1, 2, 4, 4, PAL.gunD);
  if (isReloading && reloadProg > 0.25 && reloadProg < 0.85) {
    // Cargador entrando desde abajo
    const magOff = Math.round((1 - (reloadProg - 0.25) / 0.6) * 12);
    R(g, 2, 3 + magOff, 4, 7, "#94a3b8");
  }
  if (muzzle) { R(g, barrelLen - 2, -4, 8, 8, "rgba(255,224,130,0.92)"); R(g, barrelLen, -2, 10, 4, "#fff"); }
  g.restore();
  if (isLocal && meleeSwingTimer > 0) {
    g.save();
    g.strokeStyle = `rgba(226, 232, 240, ${(Math.min(1, meleeSwingTimer / 0.2) * 0.85).toFixed(2)})`;
    g.lineWidth = 3.5;
    g.beginPath();
    g.arc(Math.round(px), Math.round(py - 32), AUTO_SHOVE_RANGE - 10, meleeSwingAngle - 0.92, meleeSwingAngle + 0.92);
    g.stroke();
    g.restore();
  }
}
// ---- ÁRBOLES PROCEDURALES CENITALES (MIRAFLORES · SEMILLA FIJA + COPA MULTICAPA + FADE SUAVE 0.45) ----
const treeGeomCache = new Map();
const treeAlphaMap = new Map();
let lastTreeFadeTs = 0;

// Dos árboles ornamentales en el Patio Soleado de La Mansión (fuera de senderos y arma de pared!)
const MANSION_PATIO_TREES = [
  { x: PATIO_RECT.x + 128, y: PATIO_RECT.y + 132, big: false, seed: 910421 },
  { x: PATIO_RECT.x + PATIO_RECT.w - 132, y: PATIO_RECT.y + 142, big: false, seed: 910887 }
];

function hashTreePos(x, y) {
  let h = Math.imul(Math.round(x), 374761393) + Math.imul(Math.round(y), 668265263);
  h = (h ^ (h >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
function makeTreeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function buildOrganicLobe(rng, radius, lobes, wobble, squashY = 0.88, ox = 0, oy = 0) {
  const pts = [];
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const f1 = Math.max(3, Math.round(4 + rng() * 3));
  const f2 = Math.max(6, Math.round(7 + rng() * 4));
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const wave = 1 + Math.sin(a * f1 + p1) * wobble + Math.cos(a * f2 + p2) * (wobble * 0.55) + (rng() - 0.5) * (wobble * 0.45);
    const rr = radius * wave;
    pts.push({ x: ox + Math.cos(a) * rr, y: oy + Math.sin(a) * rr * squashY });
  }
  return pts;
}
function traceOrganicPoly(g, pts, dx = 0, dy = 0) {
  const n = pts.length;
  if (n < 3) return;
  const last = pts[n - 1];
  const first = pts[0];
  g.beginPath();
  g.moveTo((last.x + first.x) * 0.5 + dx, (last.y + first.y) * 0.5 + dy);
  for (let i = 0; i < n; i++) {
    const cur = pts[i];
    const nxt = pts[(i + 1) % n];
    g.quadraticCurveTo(cur.x + dx, cur.y + dy, (cur.x + nxt.x) * 0.5 + dx, (cur.y + nxt.y) * 0.5 + dy);
  }
  g.closePath();
}
function getTreeGeom(seed, big) {
  const key = `${seed}_${big ? 1 : 0}`;
  let geom = treeGeomCache.get(key);
  if (geom) return geom;
  const rng = makeTreeRng(seed);
  const baseR = big ? (54 + rng() * 14) : (36 + rng() * 9);
  const canopyOffX = (rng() - 0.5) * (big ? 10 : 6);
  const canopyOffY = -(big ? 36 : 24);
  const variant = Math.floor(rng() * 3);
  // Paletas verdes/oliva urbanas de Miraflores (orgánicas, luminosas, no tenebrosas)
  const palettes = [
    ["#17282a", "#24393a", "#36524b", "#557365"],
    ["#1c2a24", "#2c3e33", "#435a47", "#64806a"],
    ["#142526", "#203837", "#33514c", "#4f7068"]
  ];
  const cols = palettes[variant];
  const layers = [
    { col: cols[0], pts: buildOrganicLobe(rng, baseR, 18, 0.14, 0.88, canopyOffX, canopyOffY) },
    { col: cols[1], pts: buildOrganicLobe(rng, baseR * 0.86, 16, 0.15, 0.87, canopyOffX - 2, canopyOffY - 4) },
    { col: cols[2], pts: buildOrganicLobe(rng, baseR * 0.67, 14, 0.16, 0.86, canopyOffX - 5, canopyOffY - 9) },
    { col: cols[3], pts: buildOrganicLobe(rng, baseR * 0.44, 12, 0.18, 0.84, canopyOffX - 8, canopyOffY - 13) }
  ];
  // Pequeños mechones / hojas iluminadas fijas por semilla
  const flecks = [];
  const fleckCount = big ? 16 : 10;
  for (let i = 0; i < fleckCount; i++) {
    const a = rng() * Math.PI * 2;
    const d = (0.18 + rng() * 0.62) * baseR;
    flecks.push({
      x: canopyOffX - 4 + Math.cos(a) * d,
      y: canopyOffY - 6 + Math.sin(a) * d * 0.82,
      rx: 3 + rng() * (big ? 5 : 3.5),
      ry: 2 + rng() * (big ? 3.5 : 2.5),
      rot: rng() * Math.PI
    });
  }
  // Raíces visibles en la base del tronco
  const rootCount = big ? 5 : 4;
  const roots = [];
  for (let i = 0; i < rootCount; i++) {
    const a = (i / rootCount) * Math.PI * 2 + (rng() - 0.5) * 0.5;
    roots.push({ a, len: big ? (16 + rng() * 7) : (10 + rng() * 4), w: big ? 5 : 3.5 });
  }
  geom = {
    baseR,
    canopyOffX,
    canopyOffY,
    trunkW: big ? 20 : 12,
    trunkH: big ? 38 : 26,
    layers,
    flecks,
    roots
  };
  treeGeomCache.set(key, geom);
  return geom;
}
// Cada forma de árbol se pinta una vez en su propio lienzo y luego solo se copia
const treeSprites = new Map();
function drawTreeSprite(g, kind, sx, sy, big, seed) {
  const key = `${kind}${seed}${big ? "b" : "s"}`;
  let sp = treeSprites.get(key);
  if (!sp) {
    const geom = getTreeGeom(seed, big);
    let x0, y0, x1, y1;
    if (kind === "trunk") {
      const reach = geom.trunkW * 0.5 + 30;
      x0 = -reach; x1 = reach; y0 = -geom.trunkH - 4; y1 = 24;
    } else {
      const pts = geom.layers.flatMap((l) => l.pts), pad = 12;
      const dx = kind === "shadow" ? (big ? 12 : 8) : 0, dy = kind === "shadow" ? -geom.canopyOffY + (big ? 10 : 7) : 0;
      x0 = Math.min(...pts.map((p) => p.x)) + dx - pad; x1 = Math.max(...pts.map((p) => p.x)) + dx + pad;
      y0 = Math.min(...pts.map((p) => p.y)) + dy - pad; y1 = Math.max(...pts.map((p) => p.y)) + dy + pad;
    }
    const ox = Math.ceil(-x0), oy = Math.ceil(-y0);
    const [c, cg] = makeCanvas(ox + Math.ceil(x1), oy + Math.ceil(y1));
    (kind === "shadow" ? paintTreeShadow : kind === "trunk" ? paintTreeTrunk : paintTreeCanopy)(cg, ox, oy, big, seed);
    sp = { c, ox, oy };
    treeSprites.set(key, sp);
  }
  g.drawImage(sp.c, Math.round(sx) - sp.ox, Math.round(sy) - sp.oy);
}
const drawTreeShadow = (g, sx, sy, big, seed) => drawTreeSprite(g, "shadow", sx, sy, big, seed);
const drawTreeTrunk = (g, sx, sy, big, seed) => drawTreeSprite(g, "trunk", sx, sy, big, seed);
function drawTreeCanopy(g, sx, sy, big, seed, alpha = 1) {
  // Solo la copa que tapa al jugador se pinta por capas, para que se transparente igual que siempre
  if (alpha < 1) paintTreeCanopy(g, sx, sy, big, seed, alpha);
  else drawTreeSprite(g, "canopy", sx, sy, big, seed);
}
function paintTreeShadow(g, sx, sy, big, seed) {
  const geom = getTreeGeom(seed, big);
  g.save();
  g.fillStyle = "rgba(8, 16, 14, 0.30)";
  traceOrganicPoly(g, geom.layers[0].pts, sx + (big ? 12 : 8), sy - geom.canopyOffY + (big ? 10 : 7));
  g.fill();
  g.restore();
}
function paintTreeTrunk(g, sx, sy, big, seed) {
  const geom = getTreeGeom(seed, big);
  const hw = geom.trunkW * 0.5;
  const rx = Math.round(sx);
  const ry = Math.round(sy);
  g.save();
  // Raíces proyectadas sobre el césped
  g.strokeStyle = "#3f2b20";
  g.lineCap = "round";
  for (let i = 0; i < geom.roots.length; i++) {
    const rt = geom.roots[i];
    g.lineWidth = rt.w;
    g.beginPath();
    g.moveTo(rx + Math.cos(rt.a) * (hw * 0.45), ry - 2);
    g.lineTo(rx + Math.cos(rt.a) * rt.len, ry + Math.sin(rt.a) * (rt.len * 0.42) + 2);
    g.stroke();
  }
  // Base de sombra bajo el tronco
  g.fillStyle = "rgba(6, 12, 10, 0.42)";
  g.beginPath(); g.ellipse(rx, ry + 2, hw + 5, 6, 0, 0, Math.PI * 2); g.fill();
  // Tronco con relieve y corteza orgánica
  R(g, rx - hw, ry - geom.trunkH, geom.trunkW, geom.trunkH + 2, "#2f1f17");
  R(g, rx - hw + 2, ry - geom.trunkH, geom.trunkW - 4, geom.trunkH + 1, "#4e3426");
  R(g, rx - hw + 3, ry - geom.trunkH, Math.max(3, Math.round(geom.trunkW * 0.28)), geom.trunkH - 2, "#6c4935");
  // Líneas de corteza
  R(g, rx + 1, ry - geom.trunkH + 5, 2, geom.trunkH - 9, "#362319");
  R(g, rx - 2, ry - Math.round(geom.trunkH * 0.58), 2, 10, "#362319");
  g.restore();
}
function paintTreeCanopy(g, sx, sy, big, seed, alpha = 1) {
  const geom = getTreeGeom(seed, big);
  g.save();
  g.globalAlpha = Math.max(0.25, Math.min(1, alpha));
  // 4 capas irregulares de follaje cenital con luz suave desde el noroeste
  for (let i = 0; i < geom.layers.length; i++) {
    const ly = geom.layers[i];
    traceOrganicPoly(g, ly.pts, sx, sy);
    g.fillStyle = ly.col;
    g.fill();
    if (i === 0) {
      g.strokeStyle = "rgba(18, 34, 20, 0.48)";
      g.lineWidth = big ? 2.5 : 1.8;
      g.stroke();
    } else if (i === 1) {
      g.strokeStyle = "rgba(12, 28, 16, 0.22)";
      g.lineWidth = 1.5;
      g.stroke();
    }
  }
  // Detalles finos de hojas iluminadas
  g.fillStyle = "rgba(218, 244, 178, 0.34)";
  for (let i = 0; i < geom.flecks.length; i++) {
    const f = geom.flecks[i];
    g.beginPath();
    g.ellipse(sx + f.x, sy + f.y, f.rx, f.ry, f.rot, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}
function updateAndGetTreeAlpha(tr, treeDt) {
  const seed = tr.seed || hashTreePos(tr.x, tr.y);
  const geom = getTreeGeom(seed, !!tr.big);
  const key = `${seed}_${tr.x}_${tr.y}`;
  const prev = treeAlphaMap.has(key) ? treeAlphaMap.get(key) : 1;
  const distToCanopy = Math.hypot(player.x - (tr.x + geom.canopyOffX), player.y - (tr.y + geom.canopyOffY));
  const distToTrunk = Math.hypot(player.x - tr.x, player.y - tr.y);
  const under = distToCanopy < geom.baseR + 10 || (player.y < tr.y + 8 && distToTrunk < geom.baseR * 0.95);
  const target = under ? 0.45 : 1.0;
  const next = prev + (target - prev) * Math.min(1, treeDt * 8.5);
  const clamped = Math.abs(next - target) < 0.01 ? target : next;
  treeAlphaMap.set(key, clamped);
  return clamped;
}
function drawAimReticle(g, sx, sy) {
  if (gameMode === "solo" && !hasActiveWeapon()) return;
  const isKnife = isSoloMelee();
  const ads = isAimingADS();
  const aimingUp = !isKnife && adsProgress > 0.01 && !ads;
  const baseR = player.muzzleTimer > 0 ? 12 : (mouse.onHead ? 10 : 9);
  const r = isKnife ? 7 : (ads ? 5 : (baseR + (5 - baseR) * adsProgress));
  const col = isKnife
    ? "rgba(226,232,240,0.88)"
    : (player.reloading
      ? "rgba(253,230,138,0.9)"
      : (player.ammo === 0 ? "rgba(248,113,113,0.92)"
        : (ads ? "rgba(239,68,68,0.98)" : (aimingUp ? "rgba(251,146,60,0.94)" : (mouse.onHead ? "rgba(253,224,71,0.96)" : "rgba(156,230,235,0.9)")))));
  g.save(); g.translate(Math.round(sx), Math.round(sy));
  g.strokeStyle = col; g.lineWidth = (mouse.onHead || ads) ? 2 : 1.5;
  if (player.reloading) g.setLineDash([3, 3]);
  g.beginPath(); g.ellipse(0, 0, r, ads ? r : r * (0.68 + 0.32 * adsProgress), 0, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]); g.fillStyle = col; g.fillRect(-1.5, -1.5, 3, 3);
  if (ads) {
    g.beginPath();
    g.moveTo(-12, 0); g.lineTo(-6.5, 0);
    g.moveTo(6.5, 0); g.lineTo(12, 0);
    g.moveTo(0, -12); g.lineTo(0, -6.5);
    g.moveTo(0, 6.5); g.lineTo(0, 12);
    g.stroke();
  } else if (aimingUp && !player.reloading) {
    // Aro de carga de la mira (1.30s)
    g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, r + 5, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = "#fb923c"; g.lineWidth = 2.4;
    g.beginPath(); g.arc(0, 0, r + 5, -Math.PI / 2, -Math.PI / 2 + adsProgress * Math.PI * 2); g.stroke();
  }
  if (player.reloading) {
    const prog = 1 - Math.max(0, player.reloadTimer / Math.max(0.1, player.reloadTotal));
    g.strokeStyle = "#fde68a"; g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, r + 4, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); g.stroke();
  }
  g.restore();
}
function drawPromptBox(g, px, py, txt, borderCol, textCol) {
  g.font = "bold 11px monospace";
  const tw = g.measureText(txt).width + 14;
  g.fillStyle = "rgba(8,12,24,0.9)"; g.fillRect(px - tw / 2, py - 14, tw, 20);
  g.strokeStyle = borderCol; g.strokeRect(px - tw / 2, py - 14, tw, 20);
  g.fillStyle = textCol; g.textAlign = "center"; g.fillText(txt, px, py); g.textAlign = "left";
}
function drawSpeechBubble(g, sx, sy, text, color) {
  g.font = "bold 11px monospace";
  const tw = g.measureText(text).width + 12;
  g.fillStyle = "rgba(10,12,20,0.9)";
  g.fillRect(sx - tw / 2, sy - 16, tw, 18);
  g.strokeStyle = color; g.lineWidth = 1.4;
  g.strokeRect(sx - tw / 2, sy - 16, tw, 18);
  g.fillStyle = color; g.textAlign = "center";
  g.fillText(text, sx, sy - 3);
  g.textAlign = "left";
}

// Estante en el marco local de su casa (ver drawInHouse)
function drawShelf(s, now) {
  const sx = s.x, sy = s.y, at = rectCenter(s);
  if (!isPointInVision(at.x, at.y, Math.max(s.w, s.h) * 0.52 + 12)) return;
  const bodyCol = s.kind === "ammo" ? "#1e3a5f" : (s.kind === "med" ? "#dce8ef" : (s.kind === "metal" ? "#475569" : "#6b4730"));
  const topCol = s.kind === "ammo" ? "#2563eb" : (s.kind === "med" ? "#94a3b8" : (s.kind === "metal" ? "#64748b" : "#8f6142"));
  const trimCol = s.kind === "ammo" ? "#60a5fa" : (s.kind === "med" ? "#38bdf8" : (s.kind === "metal" ? "#94a3b8" : "#4b3020"));
  R(ctx, sx, sy + 4, s.w, s.h, "rgba(0,0,0,0.48)");
  R(ctx, sx, sy, s.w, s.h, PAL.outline);
  R(ctx, sx + 2, sy + 2, s.w - 4, s.h - 4, bodyCol);
  R(ctx, sx + 2, sy + 2, s.w - 4, 6, topCol);
  R(ctx, sx + 2, sy + s.h - 5, s.w - 4, 3, trimCol);
  // Divisiones del estante
  for (let dx = 28; dx < s.w - 14; dx += 30) {
    R(ctx, sx + dx, sy + 6, 2, s.h - 10, PAL.outline);
  }
  if (s.kind === "med") {
    R(ctx, sx + s.w / 2 - 4, sy + 10, 8, 2, "#ef4444");
    R(ctx, sx + s.w / 2 - 1, sy + 7, 2, 8, "#ef4444");
  } else if (s.kind === "ammo") {
    R(ctx, sx + 12, sy + 10, 10, 7, "#fbbf24");
    R(ctx, sx + s.w - 24, sy + 10, 10, 7, "#fbbf24");
  }
  if (!s.searched) {
    // Botellas, cajas y suministros sobre el estante
    R(ctx, sx + 10, sy + 9, 8, 9, "#f59e0b");
    R(ctx, sx + 22, sy + 11, 6, 7, "#38bdf8");
    R(ctx, sx + 40, sy + 9, 10, 9, s.kind === "ammo" ? "#fde047" : "#ef4444");
    R(ctx, sx + 70, sy + 10, 8, 8, "#22c55e");
    if (s.w >= 120) R(ctx, sx + 96, sy + 9, 9, 9, "#e2e8f0");
    // Destello suave para indicar que se puede revisar con E
    const pulse = 0.45 + 0.4 * Math.sin(now * 0.005 + s.x);
    ctx.strokeStyle = s.kind === "ammo" ? `rgba(96, 165, 250, ${pulse.toFixed(2)})` : `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 1, sy - 1, s.w + 2, s.h + 2);
  } else {
    // Estante ya revisado (más apagado / vacío)
    ctx.fillStyle = "rgba(9, 13, 26, 0.36)";
    ctx.fillRect(sx + 2, sy + 2, s.w - 4, s.h - 4);
    if (s.items && s.items.length > 0) {
      const pulse = 0.3 + 0.25 * Math.sin(now * 0.005 + s.x);
      ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx - 1, sy - 1, s.w + 2, s.h + 2);
    }
  }
}
function render(now) {
  if (gameMode !== "solo" && gameMode !== "rounds") return;
  const cx = Math.round(camX + (shake > 0 ? (Math.random() - 0.5) * shake : 0));
  const cy = Math.round(camY + (shake > 0 ? (Math.random() - 0.5) * shake : 0));
  const treeDt = lastTreeFadeTs > 0 ? Math.min(0.05, Math.max(0.001, (now - lastTreeFadeTs) / 1000)) : 0.016;
  lastTreeFadeTs = now;
  const drawables = [];
  const canopyDraws = [];

  ctx.fillStyle = PAL.void; ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (gameMode === "rounds") {
    const fl = player.floor || 0;
    const activeCanvas = (roundsHouse.mapId === "mall" && mallFloorCanvases[fl]) ? mallFloorCanvases[fl] : roundsCanvas;
    const sx0 = Math.max(0, cx);
    const sy0 = Math.max(0, cy);
    const sx1 = Math.min(activeCanvas.width, cx + VIEW_W);
    const sy1 = Math.min(activeCanvas.height, cy + VIEW_H);
    if (sx1 > sx0 && sy1 > sy0) {
      ctx.drawImage(activeCanvas, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 - cx, sy0 - cy, sx1 - sx0, sy1 - sy0);
    }
    // Motas doradas solo en el Patio Soleado de La Mansión (atenuadas al apuntar en ADS)
    if (roundsHouse.mapId !== "mall" && !isAimingADS()) {
      ctx.fillStyle = "rgba(255, 248, 186, 0.72)";
      sunMotes.forEach((m) => ctx.fillRect(Math.round(m.x - cx), Math.round(m.y - cy), 2, 2));
    }
    // Sombras de árboles del Patio Soleado (debajo de entidades)
    if (roundsHouse.mapId === "mansion") {
      MANSION_PATIO_TREES.forEach((tr) => {
        if (!isPointInVision(tr.x, tr.y, 64)) return;
        drawTreeShadow(ctx, tr.x - cx, tr.y - cy, !!tr.big, tr.seed);
      });
    }
    // Obstáculos/muebles de La Mansión y Centro Comercial: Y-sorted y solo dentro del cono (Darkwood!)
    const furnList = getRoundFurniture(fl);
    for (let fi = 0; fi < furnList.length; fi++) {
      const f = furnList[fi];
      if (f.x + f.w < cx - 20 || f.x > cx + VIEW_W + 20 || f.y + f.h < cy - 20 || f.y > cy + VIEW_H + 20) continue;
      if (!isPointInVision(f.x + f.w * 0.5, f.y + f.h * 0.5, Math.max(f.w, f.h) * 0.52 + 12)) continue;
      drawables.push({
        y: f.y + f.h,
        draw: () => {
          ctx.save();
          ctx.translate(-Math.round(cx), -Math.round(cy));
          drawRoundsFurnitureItem(ctx, f);
          ctx.restore();
        }
      });
    }
    // Muros horizontales en rounds con bisel Y-sorted para profundidad limpia frente/detrás
    const roundWalls = getRoundWalls(fl);
    for (let wi = 0; wi < roundWalls.length; wi++) {
      const wl = roundWalls[wi];
      if (wl.h > 26 || wl.w < 36) continue;
      if (wl.x + wl.w < cx - 20 || wl.x > cx + VIEW_W + 20 || wl.y + wl.h < cy - 30 || wl.y > cy + VIEW_H + 30) continue;
      drawables.push({
        y: wl.y + wl.h,
        draw: () => {
          const wx = Math.round(wl.x - cx), wy = Math.round(wl.y - cy);
          R(ctx, wx, wy - 6, wl.w, 10, "#3b4c63");
          R(ctx, wx, wy - 6, wl.w, 3, "#64748b");
          R(ctx, wx, wy + wl.h - 4, wl.w, 4, "rgba(0,0,0,0.34)");
        }
      });
    }
    // Puertas cerradas (Mansión), escombros o Barricadas (Centro Comercial): Y-sorted!
    roundsHouse.doors.forEach((d) => {
      if (d.open || (d.floor || 0) !== fl) return;
      if (!isPointInVision(d.x + d.w * 0.5, d.y + d.h * 0.5, Math.max(d.w, d.h) * 0.55 + 10)) return;
      drawables.push({
        y: d.y + d.h,
        draw: () => {
          const dx = Math.round(d.x - cx), dy = Math.round(d.y - cy);
          if (d.kind === "rubble") {
            drawRubblePile(ctx, d, dx, dy, now);
          } else if (d.kind === "barricade") {
            R(ctx, dx, dy, d.w, d.h, "#271c15");
            R(ctx, dx + 2, dy + 2, d.w - 4, d.h - 4, "#78350f");
            const isH = d.w >= d.h;
            const len = isH ? d.w : d.h;
            for (let s = 4; s < len - 6; s += 16) {
              if (isH) R(ctx, dx + s, dy + 4, 8, d.h - 8, (s / 16) % 2 === 0 ? "#facc15" : "#18181b");
              else R(ctx, dx + 4, dy + s, d.w - 8, 8, (s / 16) % 2 === 0 ? "#facc15" : "#18181b");
            }
            ctx.fillStyle = "rgba(0,0,0,0.78)";
            ctx.fillRect(dx + d.w / 2 - 16, dy + d.h / 2 - 8, 32, 16);
            ctx.font = "bold 10px monospace"; ctx.fillStyle = "#fde047"; ctx.textAlign = "center";
            ctx.fillText(`${d.cost}`, dx + d.w / 2, dy + d.h / 2 + 4);
            ctx.textAlign = "left";
          } else {
            R(ctx, dx, dy, d.w, d.h, "#183622");
            R(ctx, dx + 2, dy + 2, d.w - 4, d.h - 4, "#245435");
            ctx.font = "bold 10px monospace"; ctx.fillStyle = "#bbf7d0"; ctx.textAlign = "center";
            ctx.fillText(`${d.cost}`, dx + d.w / 2, dy + d.h / 2 + 4);
            ctx.textAlign = "left";
          }
        }
      });
    });
    // Árboles del Patio Soleado (tronco Y-sorted + copa con fade suave 0.45 al pasar por debajo)
    if (roundsHouse.mapId === "mansion") {
      MANSION_PATIO_TREES.forEach((tr) => {
        if (!isPointInVision(tr.x, tr.y, 64)) return;
        const tAlpha = updateAndGetTreeAlpha(tr, treeDt);
        drawables.push({ y: tr.y, draw: () => drawTreeTrunk(ctx, tr.x - cx, tr.y - cy, !!tr.big, tr.seed) });
        canopyDraws.push(() => drawTreeCanopy(ctx, tr.x - cx, tr.y - cy, !!tr.big, tr.seed, tAlpha));
      });
    }
    // Hologramas de armas y cajas de munición rebuscables del piso actual (solo dentro del cono)
    roundsHouse.wallWeapons.forEach((ww) => {
      if ((ww.floor || 0) === fl && isPointInVision(ww.x, ww.y, 26)) drawHologramWeapon(ctx, ww, cx, cy, now);
    });
    if (roundsHouse.ammoCrates) {
      roundsHouse.ammoCrates.forEach((cr) => {
        if ((cr.floor || 0) === fl && isPointInVision(cr.x, cr.y, 28)) drawAmmoCrate(ctx, cr, cx, cy, now);
      });
    }
  } else {
    chunkRenderer.drawVisible(ctx, cx, cy, VIEW_W, VIEW_H);
    const houses = houseIndexesIn(cx - 60, cy - 60, cx + VIEW_W + 60, cy + VIEW_H + 60).map((i) => buildings[i]);
    houses.forEach((b) => {
      drawInHouse(ctx, b, cx, cy, () => {
        b.doors.forEach((d) => {
          if (d.broken) return;
          if (d.open) R(ctx, d.x, d.y, Math.min(d.w, 10), Math.min(d.h, 10), "#734e37");
          else { R(ctx, d.x, d.y, d.w, d.h, d.locked ? "#5c2029" : "#6b4730"); R(ctx, d.x + 2, d.y + 2, d.w - 4, d.h - 4, d.locked ? "#8c2d3a" : "#8f6142"); if (d.locked) R(ctx, d.x + d.w / 2 - 3, d.y + d.h / 2 - 3, 6, 6, "#fbbf24"); }
        });
        if (b.roofAlpha < 0.7) b.shelves.forEach((s) => drawShelf(s, now));
      });
      // Techos y fachadas: al no salir de su huella, siempre van debajo de quien está afuera
      const inside = b.roofAlpha < 0.7;
      const shell = () => drawInHouse(ctx, b, cx, cy, () => drawBuildingSouthFacade(ctx, b, 0, 0));
      drawables.push({ y: -2, draw: () => drawInHouse(ctx, b, cx, cy, () => drawBuildingRoof(ctx, b, 0, 0, b.roofAlpha)) });
      drawables.push({ y: inside ? toWorld(b.o, b.x + b.w / 2, b.y + b.h).y - 8 : -1, draw: shell });
      if (inside) {
        b.loot.forEach((l) => {
          if (l.taken) return;
          if (!isPointInVision(l.x, l.y, 24)) return;
          const lx = Math.round(l.x - cx), ly = Math.round(l.y - cy + Math.sin(now * 0.006 + l.x) * 2);
          ctx.fillStyle = "rgba(94,234,212,0.25)"; ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill();
          ctx.font = "14px sans-serif"; ctx.textAlign = "center"; ctx.fillText(ITEM_DEFS[l.item].icon, lx, ly + 5); ctx.textAlign = "left";
        });
      }
    });
  }

  for (let i = 0; i < noiseRings.length; i++) {
    const n = noiseRings[i];
    ctx.strokeStyle = `rgba(148,210,222,${Math.min(0.28, n.life * 0.5)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(n.x - cx, n.y - cy, n.r, n.r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // Cadáveres de policías con munición 9mm (solo modo Miraflores)
  if (gameMode === "solo") {
    for (let i = 0; i < policeBodies.length; i++) {
      const pb = policeBodies[i];
      if (pb.x < cx - 60 || pb.x > cx + VIEW_W + 60 || pb.y < cy - 60 || pb.y > cy + VIEW_H + 60) continue;
      if (!isPointInVision(pb.x, pb.y, 44)) continue;
      const sx = Math.round(pb.x - cx), sy = Math.round(pb.y - cy);
      ctx.save();
      if (pb.looted) ctx.globalAlpha = 0.58;
      // Sombra en el suelo
      ctx.fillStyle = "rgba(6,5,16,0.52)";
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      // Charco oscuro pequeño
      ctx.fillStyle = "rgba(120, 20, 24, 0.48)";
      ctx.beginPath(); ctx.ellipse(sx - 6, sy + 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
      // Piernas azul oscuro
      const f = pb.dir === "left" ? -1 : 1;
      R(ctx, sx - 18 * f, sy - 5, 16 * f, 8, "#0f172a");
      R(ctx, sx - 18 * f, sy - 4, 14 * f, 6, "#1e3a8a");
      // Torso uniforme policial
      R(ctx, sx - 8, sy - 8, 16, 11, "#1e293b");
      R(ctx, sx - 6, sy - 7, 12, 9, "#1d4ed8");
      R(ctx, sx - 2, sy - 5, 4, 4, "#fbbf24"); // Placa dorada
      // Cabeza + gorra policial
      R(ctx, sx + 8 * f - 4, sy - 8, 10, 9, "#c79a74");
      R(ctx, sx + 10 * f - 4, sy - 10, 10, 5, "#1e3a8a");
      R(ctx, sx + 12 * f - 2, sy - 9, 4, 2, "#fbbf24");
      // Destello suave de munición disponible
      if (!pb.looted) {
        const pulse = 0.42 + 0.35 * Math.sin(now * 0.006 + pb.x);
        ctx.strokeStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(sx, sy - 2, 26, 13, 0, 0, Math.PI * 2); ctx.stroke();
        R(ctx, sx - 4, sy - 20 + Math.round(Math.sin(now * 0.006) * 2), 8, 6, "#f59e0b");
        R(ctx, sx - 3, sy - 19 + Math.round(Math.sin(now * 0.006) * 2), 6, 4, "#fef08a");
      }
      ctx.restore();
    }
  }

  // Armas tiradas / en comisarías por el mapa (modo Miraflores)
  if (gameMode === "solo") {
    for (let i = 0; i < worldWeapons.length; i++) {
      const ww = worldWeapons[i];
      if (ww.taken) continue;
      if (ww.x < cx - 50 || ww.x > cx + VIEW_W + 50 || ww.y < cy - 50 || ww.y > cy + VIEW_H + 50) continue;
      if (!isPointInVision(ww.x, ww.y, 44)) continue;
      if (ww.indoor) {
        const b = getBuildingAt(ww.x, ww.y);
        if (b && b.roofAlpha >= 0.7) continue;
      }
      const def = SOLO_WEAPONS[ww.weaponId];
      if (!def) continue;
      const sx = Math.round(ww.x - cx), sy = Math.round(ww.y - cy);
      const bob = Math.round(Math.sin(now * 0.005 + ww.x) * 2.5);
      const pulse = 0.45 + 0.35 * Math.sin(now * 0.006 + ww.y);
      ctx.save();
      ctx.strokeStyle = def.color;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, 20, 10, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(9, 13, 26, 0.75)";
      ctx.beginPath(); ctx.ellipse(sx, sy + 2, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
      if (def.id === "bat") {
        ctx.translate(sx, sy - 6 + bob); ctx.rotate(-0.45);
        R(ctx, -12, -2, 8, 4, "#3b2314");
        R(ctx, -4, -3, 16, 6, "#d97706");
        R(ctx, 2, -2, 8, 2, "#fde68a");
      } else {
        const len = def.id === "shotgun" || def.id === "rifle" ? 22 : (def.id === "smg" ? 18 : 14);
        ctx.translate(sx, sy - 6 + bob);
        R(ctx, -len / 2, -3, len, 5, "#0f172a");
        R(ctx, -len / 2 + 2, -2, len - 4, 3, def.color);
        R(ctx, -4, 2, 5, 5, "#334155");
      }
      ctx.restore();
    }
  }

  if (gameMode === "solo") {
    worldItems.forEach((it) => {
      if (it.taken || it.x < cx - 40 || it.x > cx + VIEW_W + 40 || it.y < cy - 40 || it.y > cy + VIEW_H + 40 || !isPointInVision(it.x, it.y, 24)) return;
      const ix = Math.round(it.x - cx), iy = Math.round(it.y - cy);
      ctx.strokeStyle = `rgba(251, 146, 60, ${(0.35 + 0.3 * Math.sin(now * 0.005 + it.x)).toFixed(2)})`;
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(ix, iy, 22, 13, 0, 0, Math.PI * 2); ctx.stroke();
      drawMaterial(ctx, ix, iy, it.item);
    });
    const cop = story.cop;
    if (cop && isPointInVision(cop.x, cop.y, 40)) drawables.push({ y: cop.y, draw: () => drawCop(ctx, Math.round(cop.x - cx), Math.round(cop.y - cy), cop.state) });
  }

  // Munición caída por zombies (+5 balas / +1 cartucho · solo visibles dentro del cono de visión)
  for (let i = 0; i < ammoDrops.length; i++) {
    const ad = ammoDrops[i];
    if (gameMode === "rounds" && (ad.floor || 0) !== (player.floor || 0)) continue;
    if (!isPointInVision(ad.x, ad.y, 24)) continue;
    if (ad.life < 5 && Math.floor(now / 140) % 2 === 0) continue;
    const def = AMMO_DROP_DEFS[ad.kind];
    if (!def) continue;
    const px = Math.round(ad.x - cx);
    const py = Math.round(ad.y - cy + Math.sin(now * 0.006 + ad.x) * 3);
    const pulse = 0.55 + 0.30 * Math.sin(now * 0.008 + ad.y);
    ctx.save();
    ctx.globalAlpha = pulse * 0.34;
    ctx.fillStyle = def.color;
    ctx.beginPath(); ctx.arc(px, py - 8, 15, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = "rgba(9,13,26,0.9)";
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 1.8;
    ctx.fillRect(px - 14, py - 16, 28, 16);
    ctx.strokeRect(px - 14, py - 16, 28, 16);
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = def.color;
    ctx.fillText(def.short, px, py - 5);
    ctx.textAlign = "left";
    ctx.restore();
  }

  // Cadáveres desvaneciéndose a los 3s
  for (let i = 0; i < corpses.length; i++) {
    const cp = corpses[i];
    if (!isPointInVision(cp.x, cp.y, 40)) continue;
    const csx = Math.round(cp.x - cx), csy = Math.round(cp.y - cy);
    const cpSprKey = cp.type === "boss" ? "hulk" : cp.type;
    const frame = cp.type === "normal" ? sprites.classic.sleep : sprites[cpSprKey][cp.flip].walk[0];
    ctx.save();
    ctx.globalAlpha = Math.max(0, (cp.life / cp.maxLife) * 0.68);
    ctx.translate(csx, csy);
    ctx.rotate(cp.flip === "left" ? -1.35 : 1.35);
    ctx.scale(1, 0.84);
    ctx.drawImage(frame, -cp.drawSize / 2, -cp.footOff + 18, cp.drawSize, cp.drawSize);
    ctx.restore();
  }

  if (gameMode === "solo") {
    // 1. Sombras de árboles proyectadas en el suelo (debajo de entidades, sin parpadeo!)
    PARK_TREES.forEach((tr) => {
      const seed = tr.seed || hashTreePos(tr.x, tr.y);
      const pad = tr.big ? 160 : 110;
      if (tr.x < cx - pad || tr.x > cx + VIEW_W + pad || tr.y < cy - 160 || tr.y > cy + VIEW_H + 120) return;
      drawTreeShadow(ctx, tr.x - cx, tr.y - cy, !!tr.big, seed);
    });
    // 2. Troncos de árboles Y-sorted + copas en pase superior con fade suave 0.45
    PARK_TREES.forEach((tr) => {
      const seed = tr.seed || hashTreePos(tr.x, tr.y);
      const pad = tr.big ? 160 : 110;
      if (tr.x < cx - pad || tr.x > cx + VIEW_W + pad || tr.y < cy - 160 || tr.y > cy + VIEW_H + 130) return;
      const tAlpha = updateAndGetTreeAlpha(tr, treeDt);
      drawables.push({ y: tr.y, draw: () => drawTreeTrunk(ctx, tr.x - cx, tr.y - cy, !!tr.big, seed) });
      canopyDraws.push(() => drawTreeCanopy(ctx, tr.x - cx, tr.y - cy, !!tr.big, seed, tAlpha));
    });
    // 3. Quiosco Beso Francés junto al spawn de Malecón Cisneros (Y-sorted)
    if (BESO_FRANCES.x + BESO_FRANCES.w > cx - 40 && BESO_FRANCES.x < cx + VIEW_W + 40 && BESO_FRANCES.y + BESO_FRANCES.h > cy - 80 && BESO_FRANCES.y < cy + VIEW_H + 60) {
      drawables.push({ y: BESO_FRANCES.y + BESO_FRANCES.h, draw: () => drawBesoFrancesKiosk(ctx, cx, cy) });
    }
    LAMP_POSTS.forEach((lp) => {
      if (lp.x < cx - 40 || lp.x > cx + VIEW_W + 40 || lp.y < cy - 70 || lp.y > cy + VIEW_H + 40) return;
      if (!isPointInVision(lp.x, lp.y, 34)) return;
      drawables.push({ y: lp.y, draw: () => {
        const sx = Math.round(lp.x - cx), sy = Math.round(lp.y - cy);
        R(ctx, sx - 4, sy - 4, 8, 5, PAL.lampDark); R(ctx, sx - 2, sy - 62, 4, 60, PAL.lampDark);
        R(ctx, sx - 2, sy - 64, 14, 4, PAL.lampDark); R(ctx, sx + 6, sy - 60, 6, 4, lp.warm ? PAL.lampWarm : PAL.puddleHi);
      } });
    });
  }

  for (let i = 0; i < zombies.length; i++) {
    const z = zombies[i];
    if (gameMode === "rounds" && (z.floor || 0) !== (player.floor || 0)) continue;
    if (!isPointInVision(z.x, z.y, 24)) continue;
    const cfg = ZOMBIE_TYPES[z.type];
    const zsx = Math.round(z.x - cx), zsy = Math.round(z.y - cy);
    drawables.push({ y: z.y, draw: () => {
      ctx.fillStyle = "rgba(6,5,16,0.56)";
      ctx.fillRect(zsx - (cfg.isSpecial ? 18 : 13), zsy - 4, cfg.isSpecial ? 36 : 26, 7);
      const isAtk = z.attackTimer > 0;
      let frame;
      if (z.type === "normal") {
        if (z.state === "sleeping") frame = sprites.classic.sleep;
        else {
          const dSet = sprites.classic[z.dir] || sprites.classic.right;
          const anim = isAtk ? dSet.attack : (z.isRunner ? dSet.run : dSet.walk);
          frame = anim[Math.abs(Math.floor(z.walkTime)) % 4];
        }
      } else {
        const sprKey = z.type === "boss" ? "hulk" : z.type;
        const dSet = sprites[sprKey][z.x > player.x ? "left" : "right"];
        frame = (isAtk ? dSet.attack : dSet.walk)[Math.abs(Math.floor(z.walkTime)) % 4];
      }
      const isEntering = z.state === "entering_window";
      const climbHop = isEntering ? Math.sin((z.entryProg || 0.5) * Math.PI) * (z.type === "hulk" || z.type === "boss" ? 10 : 16) : 0;
      ctx.save();
      if (isEntering) {
        ctx.translate(zsx, zsy - climbHop);
        ctx.rotate(Math.sin((z.walkTime || 0) * 1.4) * 0.14);
        ctx.scale(1, 0.94 + Math.sin((z.entryProg || 0.5) * Math.PI) * 0.08);
        if (z.hitFlash > 0) {
          if ("filter" in ctx) ctx.filter = "brightness(2.2)";
          else ctx.globalAlpha = 0.72;
        }
        ctx.drawImage(frame, -cfg.drawSize / 2, -cfg.footOff, cfg.drawSize, cfg.drawSize);
      } else if (z.hitFlash > 0) {
        if ("filter" in ctx) ctx.filter = "brightness(2.2)";
        else ctx.globalAlpha = 0.72;
        ctx.drawImage(frame, zsx - cfg.drawSize / 2, zsy - cfg.footOff, cfg.drawSize, cfg.drawSize);
      } else {
        ctx.drawImage(frame, zsx - cfg.drawSize / 2, zsy - cfg.footOff, cfg.drawSize, cfg.drawSize);
      }
      ctx.restore();
      if (z.state === "sleeping") { ctx.fillStyle = "rgba(186,230,253,0.68)"; ctx.font = "bold 11px monospace"; ctx.fillText("z", zsx + 12, zsy - 26 - ((now * 0.015) % 8)); }
      if (z.type === "boss") {
        // Aura mutante y barra de jefe sobre el Coloso Mutado
        ctx.save();
        ctx.strokeStyle = "rgba(168, 85, 247, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(zsx, zsy - 2, 34, 14, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#14081d"; ctx.fillRect(zsx - 38, zsy - cfg.footOff - 10, 76, 6);
        ctx.fillStyle = "#c084fc"; ctx.fillRect(zsx - 37, zsy - cfg.footOff - 9, Math.round(74 * Math.max(0, z.hp / z.maxHp)), 4);
        ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#f3e8ff";
        ctx.fillText("BOSS · COLOSO MUTADO", zsx, zsy - cfg.footOff - 14);
        ctx.textAlign = "left";
        ctx.restore();
      } else if (z.hp < z.maxHp) {
        ctx.fillStyle = "#160d1c"; ctx.fillRect(zsx - 18, zsy - cfg.footOff - 4, 36, 4);
        ctx.fillStyle = "#f25e52"; ctx.fillRect(zsx - 18, zsy - cfg.footOff - 4, Math.round(36 * (z.hp / z.maxHp)), 4);
      }
    } });
  }

  // Jugadores REALES conectados (invisibles fuera del cono de visión estilo Darkwood!)
  Object.values(remotePeers).forEach((sm) => {
    if (gameMode === "rounds" && (sm.floor || 0) !== (player.floor || 0)) return;
    if (!isPointInVision(sm.x, sm.y, 20)) return;
    const sx = Math.round(sm.x - cx), sy = Math.round(sm.y - cy);
    const badge = BADGE_COLORS[(sm.tint || 1) % BADGE_COLORS.length];
    drawables.push({ y: sm.y, draw: () => {
      ctx.fillStyle = "rgba(6,5,16,0.55)"; ctx.fillRect(sx - 14, sy - 4, 28, 7);
      const body = (coop && sprites.players[sm.char]) || sprites.suit(sm.suit);
      const pSet = body[sm.dir] || body.right;
      const frame = sm.running
        ? pSet.run[Math.abs(Math.floor(sm.walkTime)) % 4]
        : (sm.moving ? pSet.walk[Math.abs(Math.floor(sm.walkTime)) % 4] : pSet.idle[0]);
      ctx.save();
      if (sm.dead) ctx.globalAlpha = 0.42;
      const lie = sceneLie(sm.char);
      if (sm.downed || sm.dead || lie > 0.01) {
        const f = lie > 0.01 ? lie : 1;
        ctx.translate(sx, sy - 10 * f); ctx.rotate(-1.25 * f);
        ctx.drawImage(frame, -DRAW_PLAYER / 2, -72, DRAW_PLAYER, DRAW_PLAYER);
      } else {
        ctx.drawImage(frame, sx - DRAW_PLAYER / 2, sy - 85, DRAW_PLAYER, DRAW_PLAYER);
      }
      ctx.restore();
      if (!sm.downed && !sm.dead && lie < 0.1) drawWeapon(ctx, sx, sy, sm.aimAngle, sm.muzzleTimer > 0, badge, false, 0, coop ? sm.weapon : "pistol");
      ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillStyle = sm.dead ? "#94a3b8" : (sm.downed ? "#f87171" : badge);
      ctx.fillText(sm.dead ? `☠ ${sm.name}` : (sm.downed ? `✚ ${sm.name}` : sm.name), sx, sy - 86);
      ctx.textAlign = "left";
    } });
  });

  // Jugador local
  const psx = Math.round(player.x - cx), psy = Math.round(player.y - cy);
  const wCol = gameMode === "rounds" ? getActiveWeaponDef().color : PAL.gunH;
  const reloadProg = player.reloading ? (1 - Math.max(0, player.reloadTimer / Math.max(0.1, player.reloadTotal))) : 0;
  drawables.push({ y: player.y, draw: () => {
    ctx.fillStyle = "rgba(6,5,16,0.58)"; ctx.fillRect(psx - 14, psy - 4, 28, 7);
    const facingUp = player.dir === "up" || player.dir === "up_left" || player.dir === "up_right";
    const introLie = getSoloIntroLieFactor();
    const introFrozenHideWep = introLie > 0.15;
    if (facingUp && !player.downed && !player.dead && !introFrozenHideWep) drawWeapon(ctx, psx, psy, player.aimAngle, player.muzzleTimer > 0, wCol, player.reloading, reloadProg, true);
    const body = (gameMode === "solo" && sprites.players[playerChar]) || sprites.suit(roundsLobby?.localSuit);
    const pSet = body[player.dir] || body.right;
    const frame = player.running
      ? pSet.run[Math.abs(Math.floor(player.walkTime)) % 4]
      : (player.moving ? pSet.walk[Math.abs(Math.floor(player.walkTime)) % 4]
        : (player.exhausted ? pSet.tired[Math.abs(Math.floor(player.idleTime * 2.2)) % 2] : pSet.idle[Math.abs(Math.floor(player.idleTime * 1.4)) % 2]));
    ctx.save();
    if (player.dead) ctx.globalAlpha = 0.42;
    else if (player.hurtTimer > 0 && Math.floor(now / 70) % 2 === 0) ctx.globalAlpha = 0.52;
    if (player.downed || player.dead || wakeTimer > 0.6 || introLie > 0.01) {
      const lieFactor = (player.downed || player.dead) ? 1 : Math.max(introLie, wakeTimer > 0.6 ? Math.min(1, (wakeTimer - 0.6) / 1.2) : 0);
      ctx.translate(psx, psy - 10 * lieFactor);
      ctx.rotate(-1.32 * lieFactor);
      ctx.drawImage(frame, -DRAW_PLAYER / 2, -72 - (1 - lieFactor) * 13, DRAW_PLAYER, DRAW_PLAYER);
    } else if (getFracturedLegCount() >= 2) {
      // ¡2 piernas fracturadas: se arrastra por el suelo!
      const crawlOsc = player.moving ? Math.sin(player.walkTime * 0.85) * 0.1 : 0;
      ctx.translate(psx, psy - 10);
      ctx.rotate((player.aimAngle >= -Math.PI / 2 && player.aimAngle <= Math.PI / 2 ? 1.05 : -1.05) + crawlOsc);
      ctx.scale(1, 0.82);
      ctx.drawImage(frame, -DRAW_PLAYER / 2, -74, DRAW_PLAYER, DRAW_PLAYER);
    } else if (getFracturedLegCount() === 1 && player.moving) {
      // ¡1 pierna fracturada: animación de cojera!
      const limpPhase = Math.sin(player.walkTime * 1.15);
      const limpTilt = limpPhase * 0.12;
      const limpDip = Math.max(0, limpPhase) * 5;
      ctx.translate(psx, psy + limpDip);
      ctx.rotate(limpTilt);
      ctx.drawImage(frame, -DRAW_PLAYER / 2, -85, DRAW_PLAYER, DRAW_PLAYER);
    } else {
      ctx.drawImage(frame, psx - DRAW_PLAYER / 2, psy - 85, DRAW_PLAYER, DRAW_PLAYER);
    }
    ctx.restore();
    if (!facingUp && !player.downed && !player.dead && !introFrozenHideWep) drawWeapon(ctx, psx, psy, player.aimAngle, player.muzzleTimer > 0, wCol, player.reloading, reloadProg, true);
  } });

  drawables.sort((a, b) => a.y - b.y);
  for (let i = 0; i < drawables.length; i++) drawables[i].draw();

  // Copas multicapa encima de entidades (con opacidad suave 0.45 al pasar por debajo!)
  for (let i = 0; i < canopyDraws.length; i++) canopyDraws[i]();

  // Cráteres / marcas de explosión en el mapa (visibles dentro del cono)
  for (let i = 0; i < craters.length; i++) {
    const cr = craters[i];
    if (gameMode === "rounds" && (cr.floor || 0) !== (player.floor || 0)) continue;
    if (!isPointInVision(cr.x, cr.y, cr.r + 12)) continue;
    const crx = Math.round(cr.x - cx), cry = Math.round(cr.y - cy);
    ctx.save();
    ctx.fillStyle = "rgba(8, 7, 10, 0.72)";
    ctx.beginPath(); ctx.ellipse(crx, cry, cr.r, cr.r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(38, 22, 14, 0.62)";
    ctx.beginPath(); ctx.ellipse(crx, cry, cr.r * 0.65, cr.r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(120, 113, 108, 0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(crx, cry, cr.r * 0.9, cr.r * 0.64, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // Granadas volando / rebotando con aviso rojo antes de detonar
  for (let i = 0; i < grenades.length; i++) {
    const gr = grenades[i];
    if (gameMode === "rounds" && (gr.floor || 0) !== (player.floor || 0)) continue;
    const gx = Math.round(gr.x - cx), gy = Math.round(gr.y - cy - (gr.z || 0));
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(gx, Math.round(gr.y - cy), 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    if (gr.fuseLeft <= 1.0) {
      const p = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.025));
      ctx.strokeStyle = `rgba(248, 113, 113, ${p.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(gx, gy, 11 + (1 - gr.fuseLeft) * 8, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#3f6212";
    ctx.beginPath(); ctx.arc(gx, gy, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ecfccb"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < tracers.length; i++) { const tr = tracers[i]; ctx.strokeStyle = tr.color || "#e0f7fa"; ctx.globalAlpha = Math.min(1, tr.life * 14); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tr.x1 - cx, tr.y1 - cy); ctx.lineTo(tr.x2 - cx, tr.y2 - cy); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (let i = 0; i < particles.length; i++) { const p = particles[i]; ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4)); R(ctx, p.x - cx, p.y - cy, p.size, p.size, p.color); }
  ctx.globalAlpha = 1;
  if (gameMode === "solo") {
    for (let i = 0; i < drizzle.length; i++) { const d = drizzle[i]; ctx.fillStyle = `rgba(148,212,222,${d.alpha})`; ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len); }
  }

  // ---- ILUMINACIÓN 2D ESTILO DARKWOOD (2D VISIBILITY POLYGON · CERO ctx.filter BLUR!) ----
  const cycle = getCycleState();
  const nf = cycle.nightFactor;
  const fx = psx, fy = psy - 38;
  const ox = player.x;
  const oy = player.y - 24;
  const range = getConeRange();
  const cAng = player.aimAngle + (player.injuries.head ? Math.sin(now * 0.009) * 0.095 : 0);
  const baseFeet = gameMode === "rounds"
    ? (player.downed ? 190 : (player.dead ? 390 : 185))
    : (player.downed ? 140 : FEET_LIGHT_R + 18);
  const rawFeetR = baseFeet + (player.downed ? 0 : (1 - nf) * (gameMode === "rounds" ? 140 : 260));
  const feetR = (!player.downed && !player.dead) ? (rawFeetR + (46 - rawFeetR) * adsProgress) : rawFeetR;
  const maxLightRange = Math.max(range * 1.06, feetR + 24);

  // Culling por distancia + oclusión (ventanas, puertas abiertas/rotas y brechas dejan pasar rayos!)
  const occluders = collectLightingGeometry(ox, oy, maxLightRange);
  lastLightOccluders = occluders;
  const visPoly = computeVisibilityPolygon(ox, oy, maxLightRange, occluders);

  let baseR, baseG, baseB, baseA;
  if (gameMode === "rounds") {
    baseR = Math.round(12 - nf * 9);
    baseG = Math.round(20 - nf * 14);
    baseB = Math.round(32 - nf * 16);
    baseA = player.downed ? 0.90 : (0.58 + nf * 0.36);
  } else if (player.insideBuilding) {
    baseR = 4; baseG = 6; baseB = 12;
    baseA = player.downed ? 0.96 : 0.94;
  } else {
    baseR = Math.round(24 - nf * 18);
    baseG = Math.round(38 - nf * 30);
    baseB = Math.round(58 - nf * 38);
    baseA = player.downed ? 0.92 : (0.28 + nf * 0.68);
  }
  const ap = (!player.downed && !player.dead) ? adsProgress : 0;
  const dr = Math.round(baseR + (2 - baseR) * ap);
  const dg = Math.round(baseG + (4 - baseG) * ap);
  const db = Math.round(baseB + (9 - baseB) * ap);
  const da = baseA + (0.96 - baseA) * ap;
  const darkStyle = `rgba(${dr}, ${dg}, ${db}, ${da.toFixed(2)})`;

  const patioOn = gameMode === "rounds" && roundsHouse && roundsHouse.mapId === "mansion";
  const baseWisp = 0.35 + nf * 0.65;
  const baseConeStr = 0.56 + nf * 0.44;
  const basePatioA = 0.98 - nf * 0.42;
  renderDarkwoodLighting(ctx, fogCanvas, fogCtx, lightMaskCanvas, lightMaskCtx, {
    viewW: VIEW_W,
    viewH: VIEW_H,
    camX: cx,
    camY: cy,
    ox,
    oy,
    aimAngle: cAng,
    coneRange: range,
    coneHalfAngle: getConeHalfAngle(),
    feetR,
    poly: visPoly,
    darkStyle,
    fogWisps,
    wispScale: baseWisp + (0.14 - baseWisp) * ap,
    coneStrength: baseConeStr + (1.0 - baseConeStr) * ap,
    showCone: !player.downed && !player.dead,
    patioRect: patioOn ? PATIO_RECT : null,
    patioAlpha: patioOn ? (basePatioA + (0.10 - basePatioA) * ap) : 0
  });

  // ¡SEÑAL DE AUXILIO (solo si el compañero caído está dentro del cono de visión!)
  if (isNet()) {
    const pulseR = 1 + Math.sin(now * 0.0085) * 0.22;
    Object.values(remotePeers).forEach((p) => {
      if (!p.downed || p.dead) return;
      if ((p.floor || 0) !== (player.floor || 0) || !isPointInVision(p.x, p.y, 20)) return;
      const sx = p.x - cx, sy = p.y - cy - 28;
      ctx.save();
      ctx.strokeStyle = "rgba(248, 113, 113, 0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx, sy, 22 * pulseR, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(185, 28, 28, 0.92)";
      ctx.beginPath(); ctx.arc(sx, sy - 30, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.fillRect(sx - 3, sy - 38, 6, 16);
      ctx.fillRect(sx - 8, sy - 33, 16, 6);
      ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      ctx.fillStyle = "#fef08a";
      ctx.fillText(`REVIVIR · ${p.name}`, sx, sy - 50);
      ctx.textAlign = "left";
      ctx.restore();
    });
  }

  // Efecto sutil de enfoque al colocar la Mira (sin líneas punteadas!)
  if (adsProgress > 0.05 && !player.downed && !gameOver) {
    const vig = ctx.createRadialGradient(fx, fy, Math.max(40, range * 0.45), fx, fy, Math.max(VIEW_W, VIEW_H) * 0.62);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, `rgba(2,4,10,${(0.56 * adsProgress).toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // ---- MARCADORES TRIANGULARES EN LOS BORDES PARA LOS ZOMBIES QUE FALTAN (encima de la viñeta!) ----
  if (!player.dead && !gameOver && (gameMode === "rounds" || (gameMode === "solo" && isMpHost() && zombies.length <= 8))) {
    const hiddenZ = [];
    const curFl = player.floor || 0;
    for (let i = 0; i < zombies.length; i++) {
      const z = zombies[i];
      if (!z || z.hp <= 0) continue;
      const sx = z.x - cx, sy = z.y - cy;
      const sameFl = gameMode !== "rounds" || (z.floor || 0) === curFl;
      const onScreenAndVisible = sameFl && sx >= 28 && sx <= VIEW_W - 28 && sy >= 28 && sy <= VIEW_H - 28 && isPointInVision(z.x, z.y, 24);
      if (onScreenAndVisible) continue;
      hiddenZ.push({ z, dist: Math.hypot(z.x - player.x, z.y - player.y), sameFl });
    }
    if (hiddenZ.length > 0) {
      hiddenZ.sort((a, b) => a.dist - b.dist);
      const maxMarkers = Math.min(12, hiddenZ.length);
      const lowLeft = gameMode === "rounds" && zombies.length <= 5;
      const pulse = lowLeft ? (0.86 + Math.sin(now * 0.011) * 0.14) : 0.94;
      const padX = 30, padY = 48;
      const cxScreen = VIEW_W * 0.5, cyScreen = VIEW_H * 0.5;
      for (let i = 0; i < maxMarkers; i++) {
        const { z, sameFl } = hiddenZ[i];
        const ang = Math.atan2(z.y - player.y, z.x - player.x);
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const tx = dx !== 0 ? ((dx > 0 ? (VIEW_W - padX) : padX) - cxScreen) / dx : Infinity;
        const ty = dy !== 0 ? ((dy > 0 ? (VIEW_H - padY) : padY) - cyScreen) / dy : Infinity;
        const tEdge = Math.min(Math.abs(tx), Math.abs(ty));
        const ex = Math.max(padX, Math.min(VIEW_W - padX, cxScreen + dx * tEdge));
        const ey = Math.max(padY, Math.min(VIEW_H - padY, cyScreen + dy * tEdge));
        const isSpec = ZOMBIE_TYPES[z.type]?.isSpecial;
        const triSize = isSpec ? 12.5 : 10;
        ctx.save();
        ctx.translate(Math.round(ex), Math.round(ey));
        ctx.rotate(ang);
        ctx.globalAlpha = pulse;
        ctx.fillStyle = !sameFl ? "#d8b4fe" : (isSpec ? "#fb923c" : "#f87171");
        ctx.strokeStyle = "#090b14";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(triSize + 3, 0);
        ctx.lineTo(-triSize * 0.72, -triSize * 0.76);
        ctx.lineTo(-triSize * 0.32, 0);
        ctx.lineTo(-triSize * 0.72, triSize * 0.76);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
  }

  // ---- MARCADOR DEL OBJETIVO DE LA MISIÓN ACTIVA ----
  if (gameMode === "solo" && missionTarget() && !gameOver && !isSelfFrozen()) {
    const { x: txW, y: tyW } = missionTarget();
    const distM = Math.max(1, Math.round(Math.hypot(txW - player.x, tyW - player.y) / PX_PER_M));
    const ang = Math.atan2(tyW - player.y, txW - player.x);
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const padX = 46, padY = 58;
    const cxScreen = VIEW_W * 0.5, cyScreen = VIEW_H * 0.5;
    const tx = dx !== 0 ? ((dx > 0 ? (VIEW_W - padX) : padX) - cxScreen) / dx : Infinity;
    const ty = dy !== 0 ? ((dy > 0 ? (VIEW_H - padY) : padY) - cyScreen) / dy : Infinity;
    const tEdge = Math.min(Math.abs(tx), Math.abs(ty));
    const ex = Math.max(padX, Math.min(VIEW_W - padX, cxScreen + dx * tEdge));
    const ey = Math.max(padY, Math.min(VIEW_H - padY, cyScreen + dy * tEdge));
    const pulse = 0.78 + Math.sin(now * 0.008) * 0.22;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.translate(Math.round(ex), Math.round(ey));
    ctx.rotate(ang);
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#090d1a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -7); ctx.lineTo(-3, 0); ctx.lineTo(-7, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.rotate(-ang);
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(`🎯 ${distM}m`, 0, 20);
    ctx.textAlign = "left";
    ctx.restore();
  }

  // ---- MARCADORES CIRCULARES EN LOS BORDES PARA COMPAÑEROS (cuerpo sigue oculto fuera del cono!) ----
  if (isNet() && !gameOver) {
    const peers = Object.values(remotePeers);
    const curFl = player.floor || 0;
    const padX = 34, padY = 52;
    const cxScreen = VIEW_W * 0.5, cyScreen = VIEW_H * 0.5;
    for (let i = 0; i < peers.length; i++) {
      const p = peers[i];
      if (!p) continue;
      const sx = p.x - cx, sy = p.y - cy;
      const sameFl = (p.floor || 0) === curFl;
      const onScreenAndVisible = sameFl && sx >= 30 && sx <= VIEW_W - 30 && sy >= 30 && sy <= VIEW_H - 30 && isPointInVision(p.x, p.y, 20);
      if (onScreenAndVisible) continue;
      const dist = Math.hypot(p.x - player.x, p.y - player.y);
      const ang = Math.atan2(p.y - player.y, p.x - player.x);
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const tx = dx !== 0 ? ((dx > 0 ? (VIEW_W - padX) : padX) - cxScreen) / dx : Infinity;
      const ty = dy !== 0 ? ((dy > 0 ? (VIEW_H - padY) : padY) - cyScreen) / dy : Infinity;
      const tEdge = Math.min(Math.abs(tx), Math.abs(ty));
      const ex = Math.max(padX, Math.min(VIEW_W - padX, cxScreen + dx * tEdge));
      const ey = Math.max(padY, Math.min(VIEW_H - padY, cyScreen + dy * tEdge));
      const badge = BADGE_COLORS[(p.tint || 1) % BADGE_COLORS.length];
      const downedPulse = p.downed ? (0.72 + Math.sin(now * 0.012) * 0.28) : 0.94;
      const init = String(p.name || "A").trim().charAt(0).toUpperCase() || "A";
      const subTxt = !sameFl
        ? `${(p.floor || 0) > curFl ? "▲" : "▼"} P${(p.floor || 0) + 1}`
        : `${Math.max(1, Math.round(dist / 42))}m`;
      ctx.save();
      ctx.translate(Math.round(ex), Math.round(ey));
      ctx.globalAlpha = downedPulse;
      // Aro circular exterior
      ctx.fillStyle = p.dead ? "rgba(30,41,59,0.9)" : (p.downed ? "rgba(185,28,28,0.95)" : "rgba(9,13,26,0.9)");
      ctx.strokeStyle = p.dead ? "#94a3b8" : (p.downed ? "#fecaca" : badge);
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Inicial / cruz de auxilio / calavera
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = p.dead ? "#cbd5e1" : (p.downed ? "#ffffff" : badge);
      ctx.fillText(p.dead ? "☠" : (p.downed ? "+" : init), 0, 0.5);
      // Distancia o piso
      ctx.font = "bold 9px monospace";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#090b14";
      ctx.fillText(subTxt, 1, 24);
      ctx.fillStyle = p.downed ? "#fecaca" : "#e2e8f0";
      ctx.fillText(subTxt, 0, 23);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "left";
  }

  // Matiz atmosférico cálido al amanecer / atardecer y frescura azulada nocturna
  if (cycle.duskWarm > 0.02) {
    ctx.fillStyle = cycle.phaseKey === "dawn"
      ? `rgba(244, 154, 132, ${(cycle.duskWarm * 0.10).toFixed(3)})`
      : `rgba(249, 115, 22, ${(cycle.duskWarm * 0.13).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  } else if (nf < 0.15) {
    ctx.fillStyle = `rgba(186, 230, 253, ${((1 - nf / 0.15) * 0.05).toFixed(3)})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  // Popups (+2, +8 pts, ¡CRÍTICO!) — solo visibles dentro del cono
  ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
  for (let i = 0; i < popups.length; i++) {
    const pp = popups[i];
    if (!isPointInVision(pp.x, pp.y, 24)) continue;
    ctx.globalAlpha = Math.max(0, pp.life / pp.maxLife);
    ctx.fillStyle = "#000"; ctx.fillText(pp.text, pp.x - cx + 1, pp.y - cy + 1);
    ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x - cx, pp.y - cy);
  }
  ctx.globalAlpha = 1; ctx.textAlign = "left";

  // Burbujas de diálogo ("Ahg!!", "Jod*---") — solo propias o dentro del cono
  for (let i = 0; i < quotes.length; i++) {
    const q = quotes[i];
    if (q.ownerId !== "local" && !isPointInVision(q.x, q.y + 40, 24)) continue;
    ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 2));
    drawSpeechBubble(ctx, Math.round(q.x - cx), Math.round(q.y - cy), q.text, q.color);
  }
  ctx.globalAlpha = 1;

  // Barra de progreso de 3 segundos al revisar un estante
  if (searchingShelf && !paused && !gameOver) {
    const prog = Math.max(0, Math.min(1, 1 - searchTimer / SHELF_SEARCH_DURATION));
    const bx = Math.round(psx - 68), by = Math.round(psy - 102);
    ctx.fillStyle = "rgba(8, 12, 24, 0.92)";
    ctx.fillRect(bx, by, 136, 26);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 136, 26);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(bx + 6, by + 16, 124, 6);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(bx + 6, by + 16, Math.round(124 * prog), 6);
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(`Revisando... ${Math.max(0.1, searchTimer).toFixed(1)}s`, psx, by + 12);
    ctx.textAlign = "left";
  } else if (searchingCrate && !paused && !gameOver) {
    const prog = Math.max(0, Math.min(1, 1 - crateSearchTimer / CRATE_SEARCH_DURATION));
    const bx = Math.round(psx - 74), by = Math.round(psy - 102);
    ctx.fillStyle = "rgba(8, 12, 24, 0.92)";
    ctx.fillRect(bx, by, 148, 26);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 148, 26);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(bx + 6, by + 16, 136, 6);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(bx + 6, by + 16, Math.round(136 * prog), 6);
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fef9c3";
    ctx.fillText(`Rebuscando munición... ${Math.max(0.1, crateSearchTimer).toFixed(1)}s`, psx, by + 12);
    ctx.textAlign = "left";
  }

  // Prompts de reanimación / holograma arma / caja munición / arma suelo / estante / policía / puerta
  if (!paused && !shelfModalOpen && !isSearchingShelf() && !player.downed && !player.dead) {
    const eLbl = formatKeyLabel(keybinds.interact);
    const downedPeer = findNearestDownedPeer();
    const injuredPeer = !downedPeer ? findNearestInjuredPeer() : null;
    if (downedPeer) {
      const txt = revivingTargetId ? `Reanimando ${Math.round(reviveProgress * 100)}%` : `Mantén [${eLbl}] Reanimar a ${downedPeer.name}`;
      drawPromptBox(ctx, Math.round(downedPeer.x - cx), Math.round(downedPeer.y - cy - 38), txt, "#4ade80", "#dcfce7");
    } else if (injuredPeer) {
      const txt = helpingPeerId ? `Curando fracturas ${Math.round(helpProgress * 100)}%` : `Mantén [${eLbl}] Curar a ${injuredPeer.name} (2s)`;
      drawPromptBox(ctx, Math.round(injuredPeer.x - cx), Math.round(injuredPeer.y - cy - 42), txt, "#38bdf8", "#e0f2fe");
    } else if (gameMode === "rounds" && activeWallWeapon) {
      const def = WEAPON_CATALOG[activeWallWeapon.weaponId];
      const owned = player.ownedWeapons[activeWallWeapon.weaponId];
      const pxW = Math.round(activeWallWeapon.x - cx), pyW = Math.round(activeWallWeapon.y - cy - 34);
      if (!owned) drawPromptBox(ctx, pxW, pyW, `[${eLbl}] ${def.name} · ${def.price} pts`, def.color, "#e0f2fe");
      else {
        const curA = player.weaponId === activeWallWeapon.weaponId ? player.ammo : owned.ammo;
        const spent = curA < def.magSize || owned.mags < def.maxMags;
        const half = Math.ceil(def.price / 2);
        drawPromptBox(ctx, pxW, pyW, spent ? `[${eLbl}] Munición ${def.name} · ${half} pts` : `${def.name} llena`, "#4ade80", "#dcfce7");
      }
    } else if (gameMode === "rounds" && activeAmmoCrate) {
      const pxC = Math.round(activeAmmoCrate.x - cx), pyC = Math.round(activeAmmoCrate.y - cy - 28);
      if (activeAmmoCrate.cd > 0) {
        drawPromptBox(ctx, pxC, pyC, `Caja vacía (${Math.ceil(activeAmmoCrate.cd)}s)`, "#94a3b8", "#cbd5e1");
      } else {
        drawPromptBox(ctx, pxC, pyC, `[${eLbl}] Rebuscar munición`, "#facc15", "#fef9c3");
      }
    } else if (nearCop()) {
      drawPromptBox(ctx, Math.round(story.cop.x - cx), Math.round(story.cop.y - cy - 66), `[${eLbl}] Hablar con el policía`, "#60a5fa", "#dbeafe");
    } else if (gameMode === "solo" && activeWorldWeapon) {
      const def = SOLO_WEAPONS[activeWorldWeapon.weaponId];
      if (def) {
        const owned = Object.prototype.hasOwnProperty.call(player.soloOwned, activeWorldWeapon.weaponId);
        const pxW = Math.round(activeWorldWeapon.x - cx), pyW = Math.round(activeWorldWeapon.y - cy - 26);
        const label = owned && !def.melee ? `[${eLbl}] Munición ${def.name} (+${activeWorldWeapon.rounds})` : `[${eLbl}] Recoger ${def.name}`;
        drawPromptBox(ctx, pxW, pyW, label, def.color, "#f8fafc");
      }
    } else if (gameMode === "solo" && activeItem) {
      drawPromptBox(ctx, Math.round(activeItem.x - cx), Math.round(activeItem.y - cy - 22), `[${eLbl}] Recoger ${ITEM_DEFS[activeItem.item].name.toLowerCase()}`, "#fb923c", "#ffedd5");
    } else if (gameMode === "solo" && activeShelf) {
      const at = rectCenter(activeShelf), pxS = Math.round(at.x - cx), pyS = Math.round(at.y - activeShelf.h / 2 - cy - 12);
      const label = activeShelf.searched
        ? (activeShelf.items && activeShelf.items.length > 0 ? `[${eLbl}] Ver ${activeShelf.name}` : `[${eLbl}] ${activeShelf.name} (vacío)`)
        : `[${eLbl}] Revisar ${activeShelf.name} (3s)`;
      drawPromptBox(ctx, pxS, pyS, label, activeShelf.searched ? "#94a3b8" : "#fbbf24", activeShelf.searched ? "#cbd5e1" : "#fef08a");
    } else if (gameMode === "solo" && activePolice) {
      const pxP = Math.round(activePolice.x - cx), pyP = Math.round(activePolice.y - cy - 26);
      drawPromptBox(ctx, pxP, pyP, `[${eLbl}] Revisar policía (+${activePolice.ammo} balas)`, "#60a5fa", "#dbeafe");
    } else if (activeDoor && !activeDoor.broken) {
      const at = rectCenter(activeDoor), pxD = Math.round(at.x - cx), pyD = Math.round(at.y - activeDoor.h / 2 - cy - 12);
      if (gameMode === "rounds") {
        if (activeDoor.kind === "rubble") {
          const helpers = Object.values(remotePeers).filter((rp) => rp.diggingId === activeDoor.id).length;
          const pct = Math.round((activeDoor.digProg || 0) * 100);
          const lbl = diggingRubbleId === activeDoor.id
            ? `Excavando ${pct}% ${helpers > 0 ? "(x2 equipo)" : "(5s)"}`
            : `Mantén [${eLbl}] Excavar ${activeDoor.name} (${helpers > 0 ? "2.5s" : "5s"})`;
          drawPromptBox(ctx, pxD, pyD, lbl, "#f59e0b", "#fef3c7");
        } else {
          const prefix = activeDoor.kind === "barricade" ? "Despejar " : "";
          drawPromptBox(ctx, pxD, pyD, `[${eLbl}] ${prefix}${activeDoor.name} · ${activeDoor.cost} pts`, activeDoor.kind === "barricade" ? "#facc15" : "#4ade80", "#fef9c3");
        }
      }
      else {
        const txt = activeDoor.locked ? (hasGun() ? "🔒 Cerrada · Dispárale" : "🔒 Cerrada con llave") : (activeDoor.open ? `[${eLbl}] Cerrar` : `[${eLbl}] Abrir`);
        drawPromptBox(ctx, pxD, pyD, txt, activeDoor.locked ? "#f87171" : "#5eead4", activeDoor.locked ? "#fecaca" : "#e0f2fe");
      }
    }
  }
  if (!gameOver && !paused && !shelfModalOpen && !isSearchingShelf() && !player.downed && !player.dead && !isSelfFrozen()) drawAimReticle(ctx, mouse.sx, mouse.sy);
}

let lastTs = null, rafStarted = false;
function loop(now) {
  if (lastTs === null) lastTs = now;
  const dt = Math.max(0, Math.min(0.05, (now - lastTs) / 1000));
  lastTs = now;
  update(dt);
  render(now);
  updateMinimap(now);
  requestAnimationFrame(loop);
}

// ---- INVITAR AMIGOS DEL PORTAL (SIN AGREGAR EN AZ · EN LÍNEA / TODOS) ----
const elBtnLobbyFriends = document.getElementById("btn-lobby-friends");
const elAzFriendsBadge = document.getElementById("az-friends-badge");
const elAzFriendsModal = document.getElementById("az-friends-modal");
const elBtnAzFriendsClose = document.getElementById("btn-az-friends-close");
const elBtnAzFriendsCloseX = document.getElementById("btn-az-friends-close-x");
const elAzFriendsOnlineCount = document.getElementById("az-friends-online-count");
const elAzFriendsOnlineList = document.getElementById("az-friends-online-list");
const elAzFriendsListCount = document.getElementById("az-friends-list-count");
const elAzFriendsList = document.getElementById("az-friends-list");
const elAzFriendsNetStatus = document.getElementById("az-friends-net-status");
const elBtnAzFriendsOnline = document.getElementById("btn-az-friends-online");
const elAzInviteToast = document.getElementById("az-invite-toast");
const elAzInviteToastMsg = document.getElementById("az-invite-toast-msg");
const elBtnAzInviteAccept = document.getElementById("btn-az-invite-accept");
const elBtnAzInviteIgnore = document.getElementById("btn-az-invite-ignore");

const SAD_ZOMBIE_SVG = `<svg class="az-sad-zombie-ico" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <rect x="3" y="2" width="10" height="10" rx="1" fill="#4ade80" stroke="#14532d" stroke-width="1"/>
  <rect x="3" y="1" width="10" height="3" fill="#166534"/>
  <rect x="5" y="6" width="2" height="2" fill="#0f172a"/>
  <rect x="9" y="6" width="2" height="2" fill="#0f172a"/>
  <rect x="5" y="8" width="1" height="2" fill="#7dd3fc"/>
  <rect x="6" y="10" width="4" height="1" fill="#14532d"/>
  <rect x="5" y="11" width="1" height="1" fill="#14532d"/>
  <rect x="10" y="11" width="1" height="1" fill="#14532d"/>
  <rect x="4" y="12" width="8" height="3" fill="#334155" stroke="#0f172a" stroke-width="0.6"/>
</svg>`;

let pendingAzInvite = null;
function showAzInviteToast(inv) {
  pendingAzInvite = inv;
  if (!elAzInviteToast || !elAzInviteToastMsg) return;
  const mapName = inv.mapId === "mall" ? "Centro comercial" : "La mansión";
  elAzInviteToastMsg.innerHTML = `<strong>${escapeHtml(inv.fromName)}</strong> te invita a <strong>${mapName}</strong> (sin código)`;
  elAzInviteToast.classList.remove("hidden");
  ensureAudio();
  playTone("triangle", 520, 740, 0.14, 0.08);
}
function hideAzInviteToast() {
  pendingAzInvite = null;
  if (elAzInviteToast) elAzInviteToast.classList.add("hidden");
}
function joinInvitedRoomDirect(roomCode, mapId) {
  const cleanRoom = String(roomCode || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
  if (cleanRoom.length !== 7) return;
  useRoundsLobby();
  const cleanMap = mapId === "mall" ? "mall" : "mansion";
  survivorName = (getSavedPlayerName() || "Superviviente").slice(0, 16);
  selectedMpMap = cleanMap;
  hideAllScreens();
  showGameHUD(false);
  gameMode = "lobby";
  if (elLobbyNameInput) elLobbyNameInput.value = survivorName;
  if (elLobbyMapLbl) elLobbyMapLbl.textContent = cleanMap === "mall" ? "C.Comercial" : "La mansión";
  document.querySelectorAll("[data-mp-map]").forEach((b) => b.classList.toggle("active", b.dataset.mpMap === cleanMap));
  if (elLobbyScreen) elLobbyScreen.classList.remove("hidden", "cinematic");
  stopRoundsMusic();
  startLobbyMusic();
  if (lobby) {
    lobby.setMap(cleanMap);
    lobby.joinRoom(survivorName, cleanRoom);
  }
  azFriends.setPresence({ status: "lobby", roomCode: cleanRoom, mapId: cleanMap });
}

function buildAzFriendRow(f) {
  const li = document.createElement("li");
  li.className = "az-friends-row";
  const stLabel = f.status === "lobby"
    ? (f.roomCode ? "En sala A-Z" : "En lobby")
    : f.status === "playing"
      ? "En partida"
      : f.status === "online"
        ? "En línea"
        : "Desconectado";
  const joinBtn = (f.roomCode && f.roomCode.length === 7 && f.roomCode !== currentRoomCode)
    ? `<button type="button" class="az-fr-btn" data-az-fr-join="${escapeHtml(f.roomCode)}" data-az-fr-map="${escapeHtml(f.mapId || "mansion")}">Unirse</button>`
    : "";
  li.innerHTML = `
    <div class="az-fr-info">
      <span class="az-fr-dot ${escapeHtml(f.status)}"></span>
      <div class="az-fr-txt">
        <strong>${escapeHtml(f.name)}</strong>
        <span>${stLabel}</span>
      </div>
    </div>
    <div class="az-fr-actions">
      ${joinBtn}
      <button type="button" class="az-fr-btn ok" data-az-fr-invite="${escapeHtml(f.code)}">Invitar</button>
    </div>`;
  return li;
}

function renderAzFriendsUI(state) {
  const onlineArr = Array.isArray(state.onlineFriends)
    ? state.onlineFriends
    : state.friends.filter((f) => f.status !== "offline");

  if (elAzFriendsBadge) {
    elAzFriendsBadge.textContent = String(onlineArr.length);
    elAzFriendsBadge.classList.toggle("hidden", onlineArr.length === 0);
  }
  if (elAzFriendsNetStatus) {
    if (state.onlineReady) elAzFriendsNetStatus.textContent = "Online + local activo";
    else if (state.peerConnecting) elAzFriendsNetStatus.textContent = "Conectando online...";
    else elAzFriendsNetStatus.textContent = "Canal local activo";
  }
  if (elBtnAzFriendsOnline) {
    elBtnAzFriendsOnline.classList.toggle("hidden", !!state.onlineReady);
    elBtnAzFriendsOnline.disabled = !!state.peerConnecting;
  }

  if (elAzFriendsOnlineList && elAzFriendsOnlineCount) {
    elAzFriendsOnlineCount.textContent = String(onlineArr.length);
    elAzFriendsOnlineList.innerHTML = "";
    if (!onlineArr.length) {
      elAzFriendsOnlineList.innerHTML = `<li class="az-friends-empty az-sad-zombie-empty">${SAD_ZOMBIE_SVG}<span>lo sentimos, no hay sobrevivientes ahora</span></li>`;
    } else {
      onlineArr.forEach((f) => elAzFriendsOnlineList.appendChild(buildAzFriendRow(f)));
    }
  }

  if (elAzFriendsList && elAzFriendsListCount) {
    elAzFriendsListCount.textContent = String(state.friends.length);
    elAzFriendsList.innerHTML = "";
    if (!state.friends.length) {
      elAzFriendsList.innerHTML = `<li class="az-friends-empty">Aún no tienes amigos en tu lista del portal.</li>`;
      return;
    }
    state.friends.forEach((f) => elAzFriendsList.appendChild(buildAzFriendRow(f)));
  }
}

const azFriends = new FriendsService({
  name: survivorName || "Superviviente",
  status: "online",
  onChange: renderAzFriendsUI,
  onInvite: showAzInviteToast,
  onToast: (t) => showSpecialAlert(t, 2.6)
});

function syncFriendsPresence() {
  const st = gameMode === "rounds" ? "playing" : (gameMode === "lobby" ? "lobby" : "online");
  azFriends.setPresence({ status: st, roomCode: currentRoomCode || "", mapId: selectedMpMap });
}

function openAzFriendsModal(open) {
  if (!elAzFriendsModal) return;
  elAzFriendsModal.classList.toggle("hidden", !open);
  if (open) {
    azFriends.setName((elLobbyNameInput ? elLobbyNameInput.value : "").trim() || survivorName || "Superviviente");
    renderAzFriendsUI(azFriends.getState());
    azFriends.connectOnline().catch(() => {});
  }
}

async function inviteFriendDirect(friendCode) {
  ensureAudio();
  let roomCode = currentRoomCode;
  if (!roomCode || roomCode.length !== 7) {
    if (!lobby) return;
    const nm = (elLobbyNameInput ? elLobbyNameInput.value : "").trim() || survivorName || "Superviviente";
    survivorName = nm.slice(0, 16);
    try { localStorage.setItem(STORAGE_SURV, survivorName); } catch {}
    roomCode = await lobby.createRoom(survivorName);
    currentRoomCode = roomCode;
    lobby.setMap(selectedMpMap);
  }
  await azFriends.inviteFriend(friendCode, { roomCode, mapId: selectedMpMap, game: "az" });
  syncFriendsPresence();
}

function handleAzFriendListClick(e) {
  const inv = e.target.closest("[data-az-fr-invite]");
  const jn = e.target.closest("[data-az-fr-join]");
  if (inv) inviteFriendDirect(inv.dataset.azFrInvite);
  else if (jn) { openAzFriendsModal(false); joinInvitedRoomDirect(jn.dataset.azFrJoin, jn.dataset.azFrMap); }
}

if (elBtnLobbyFriends) elBtnLobbyFriends.addEventListener("click", () => openAzFriendsModal(true));
if (elBtnAzFriendsClose) elBtnAzFriendsClose.addEventListener("click", () => openAzFriendsModal(false));
if (elBtnAzFriendsCloseX) elBtnAzFriendsCloseX.addEventListener("click", () => openAzFriendsModal(false));
if (elAzFriendsModal) elAzFriendsModal.addEventListener("click", (e) => { if (e.target === elAzFriendsModal) openAzFriendsModal(false); });
if (elBtnAzFriendsOnline) elBtnAzFriendsOnline.addEventListener("click", () => azFriends.connectOnline());
if (elAzFriendsOnlineList) elAzFriendsOnlineList.addEventListener("click", handleAzFriendListClick);
if (elAzFriendsList) elAzFriendsList.addEventListener("click", handleAzFriendListClick);
if (elBtnAzInviteAccept) {
  elBtnAzInviteAccept.addEventListener("click", () => {
    if (!pendingAzInvite) return;
    const inv = pendingAzInvite;
    hideAzInviteToast();
    if (!unlocked) {
      try {
        sessionStorage.setItem("ziwhats_az_auth", "1");
        sessionStorage.setItem("ziwhats_auto_join_room", inv.roomCode);
        sessionStorage.setItem("ziwhats_auto_join_map", inv.mapId || "mansion");
      } catch {}
      unlockGame();
    } else {
      joinInvitedRoomDirect(inv.roomCode, inv.mapId);
    }
  });
}
if (elBtnAzInviteIgnore) elBtnAzInviteIgnore.addEventListener("click", () => hideAzInviteToast());
setInterval(syncFriendsPresence, 4000);

function checkPendingAutoJoin() {
  let autoRoom = "", autoMap = "mansion";
  try {
    autoRoom = sessionStorage.getItem("ziwhats_auto_join_room") || "";
    autoMap = sessionStorage.getItem("ziwhats_auto_join_map") || "mansion";
    if (autoRoom) {
      sessionStorage.removeItem("ziwhats_auto_join_room");
      sessionStorage.removeItem("ziwhats_auto_join_map");
    }
  } catch {}
  if (autoRoom && autoRoom.length === 7) {
    joinInvitedRoomDirect(autoRoom, autoMap);
    return true;
  }
  return false;
}

function unlockGame() {
  unlocked = true;
  azFriends.start(getSavedPlayerName() || survivorName || "Superviviente");
  if (!checkPendingAutoJoin()) {
    goToStartScreen();
  }
  if (!rafStarted) { rafStarted = true; requestAnimationFrame(loop); }
}

function initAuthGate() {
  applyControlMode(controlMode);
  let authed = false;
  let hasAutoJoin = false;
  try {
    authed = sessionStorage.getItem("ziwhats_az_auth") === "1";
    hasAutoJoin = (sessionStorage.getItem("ziwhats_auto_join_room") || "").length === 7;
  } catch {}
  if (authed || hasAutoJoin) {
    if (hasAutoJoin) { try { sessionStorage.setItem("ziwhats_az_auth", "1"); } catch {} }
    unlockGame();
    return;
  }
  gameMode = "auth";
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
window.__AZ_BOOTED__ = true;
