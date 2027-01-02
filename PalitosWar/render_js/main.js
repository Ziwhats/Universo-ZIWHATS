import {
 VIEW_W, WORLD_W, H, GROUND_Y, P1_HOME, P2_HOME, WORLD_MIN_X, WORLD_MAX_X,
  MIN_AUTO_DIST, TURN_TIME_LIMIT,
  MAX_SP, ULT_COST, SPECIAL_COST, SPECIAL_COMBO_COST,
  DEFAULT_PUNCH_LIMIT, DEFAULT_KICK_LIMIT,
  DEFAULT_GUARD_LIMIT, MIN_GUARD_LIMIT, MAX_GUARD_LIMIT,
  RAGE_THRESHOLD, RAGE_DMG_MULT, PROVOKE_HEAL_FLAT, PROVOKE_PUNCH_GAIN, PROVOKE_KICK_GAIN,
  PROVOKE_MAX_PER_TURN, PROVOKE_PHRASES, TIRED_HP_THRESHOLD, PARRY_COUNTER_MULT, EPIC_SPECIAL_NAMES,
  GRAPHICS_PRESETS, ARMOR_TINTS, AURA_STYLES, CAPE_STYLES,
  applyCosmeticsToFighter,
  STAGES, FIGHTERS, DIFFICULTY, getStoryDialogue
} from "./data.js?v=20270102a";
import {
  setSoundEnabled, setMusicEnabled, setPortalMusicVolume,
  startPortalMusic, stopPortalMusic, resumePortalMusicIfNeeded,
  sfxCrtOff, sfxCrtOn,
  startAmbience, stopAmbience,
  sfxUiClick, sfxWhoosh, sfxJab, sfxKick,
  sfxBlocked, sfxGuardUp, sfxProvoke, sfxRoundStart, sfxKO,
  sfxVictory, sfxUltCharge, sfxUltImpact, sfxArmorBreak,
  sfxLightningCombo, sfxMapBreak,
  sfxTimerTick, sfxTurnLost, sfxSunCharge, sfxSunThrow, sfxSunExplosion,
  sfxHeavyStep, sfxColossusGrow, sfxFireBreath, sfxTitanFist,
  sfxThunderCrack, sfxIceFreeze, sfxIceShatter, sfxWindVortex,
  sfxDashBlink, sfxVoidCollapse
} from "./audio.js?v=20270102a";
import {
  POSES, getIdlePose, clonePose, lerpPose, drawWarriorBody, drawAmericanoPortrait, drawElementalBackdrop,
  ARMOR_PART_KEYS, createDefaultArmorParts, createArmorPartDrop, drawDroppedArmorPiece,
  drawGiantSun, drawTitanFist, drawFireBreathCone, drawTornadoVortex,
  drawEarthPillars, drawVoidSingularity, drawTacticalCrosshair,
  drawSpeedLines, drawLightningBolt
} from "./fighterRenderer.js?v=20270102a";
import {
  drawStageScene, drawWeather, getStageRimColor,
  createStageDamage, addStageImpact
} from "./stageRenderer.js?v=20270102a";
import { OnlineManager } from "./network.js?v=20270102a";
import {
  STORY_ARMORS, STORY_SKILLS, STORY_ENEMIES, STORY_COMICS, STORY_MAP_NODES,
  REPLAY_DIALOGUES, LEVEL_TAUNTS,
  createInitialStorySave, loadStorySave, persistStorySave, clearStorySave
} from "./storyData.js?v=20270102a";
const STORAGE_PLAYER_NAME_KEY = "ziwhats_player_name_v1";
const $ = (id) => document.getElementById(id);
const ui = {
  headerPlayerBadge: $("header-player-badge"),
  headerPlayerName: $("header-player-name"),
  nameModal: $("player-name-modal"),
  nameForm: $("player-name-form"),
  nameInput: $("input-player-profile"),
  nameErr: $("name-modal-err"),
  btnCloseProfile: $("btn-close-profile"),
  profileCoins: $("profile-coins"),
  profileLevel: $("profile-level"),
  profileExpText: $("profile-exp-text"),
  profileExpFill: $("profile-exp-fill"),
  btnChangeName: $("btn-change-name"),
  crtOverlay: $("crt-overlay"),
  realmLoadingOverlay: $("realm-loading-overlay"),
  realmLoadingCanvas: $("realm-loading-canvas"),
  realmLoadingText: $("realm-loading-text"),
  realmLoadingPct: $("realm-loading-pct"),
  realmLoadingBarFill: $("realm-loading-bar-fill"),
  storyFadeOverlay: $("story-fade-overlay"),
  storySaveModal: $("story-save-modal"),
  storySaveSummary: $("story-save-summary"),
  storySaveProgressTxt: $("story-save-progress-txt"),
  storySaveGearTxt: $("story-save-gear-txt"),
  storySaveDiffTxt: $("story-save-diff-txt"),
  storyDiffPickerLabel: $("story-diff-picker-label"),
  storySaveDesc: $("story-save-desc"),
  btnStoryContinue: $("btn-story-continue"),
  btnStoryNew: $("btn-story-new"),
  btnStoryCancel: $("btn-story-cancel"),
  btnStorySaveClose: $("btn-story-save-close"),
  storyComicOverlay: $("story-comic-overlay"),
  storyComicImg: $("story-comic-img"),
  storyComicChapter: $("story-comic-chapter"),
  storyComicDots: $("story-comic-dots"),
  storyComicTitle: $("story-comic-title"),
  storyComicCaption: $("story-comic-caption"),
  storyComicLoadWrap: $("story-comic-load-wrap"),
  storyComicLoadFill: $("story-comic-load-fill"),
  btnStoryComicContinue: $("btn-story-comic-continue"),
  btnStoryComicSkip: $("btn-story-comic-skip"),
  storyMapScreen: $("story-map-screen"),
  storyMapCanvas: $("story-map-canvas"),
  storyMapNodes: $("story-map-nodes"),
  storyMapDiff: $("story-map-diff"),
  storyMapProgress: $("story-map-progress"),
  diffLockNote: $("diff-lock-note"),
  storyArmorRow: $("story-armor-row"),
  storySkillsRow: $("story-skills-row"),
  storyNodeTag: $("story-node-tag"),
  storyNodeTitle: $("story-node-title"),
  storyNodeSub: $("story-node-sub"),
  storyNodeRewards: $("story-node-rewards"),
  btnStoryEnterNode: $("btn-story-enter-node"),
  btnStoryMapMenu: $("btn-story-map-menu"),
  btnStoryWatchIntro: $("btn-story-watch-intro"),
  storyMapCoins: $("story-map-coins"),
  btnHeaderMenu: $("btn-header-menu"),
  cinemaBarTop: $("cinema-bar-top"),
  cinemaBarBottom: $("cinema-bar-bottom"),
  multiDefenseBar: $("multi-defense-bar"),
  multiDefLabel: $("multi-def-label"),
  multiDefCount: $("multi-def-count"),
  multiDefFill: $("multi-def-fill"),
  btnMdefGuard: $("btn-mdef-guard"),
  btnMdefParry: $("btn-mdef-parry"),
  btnMdefSkip: $("btn-mdef-skip"),
  storyReplayOverlay: $("story-replay-overlay"),
  storyReplayTier: $("story-replay-tier"),
  storyReplaySpeaker: $("story-replay-speaker"),
  storyReplayLine: $("story-replay-line"),
  btnStoryReplayNext: $("btn-story-replay-next"),
  storyTauntOverlay: $("story-taunt-overlay"),
  storyTauntSpeaker: $("story-taunt-speaker"),
  storyTauntText: $("story-taunt-text"),
  storyTauntDots: $("story-taunt-dots"),
  storyTauntPortrait: $("story-taunt-portrait"),
  btnStoryTauntNext: $("btn-story-taunt-next"),
  netToast: $("net-toast"),
  btnMusic: $("btn-music"),
  musicVolume: $("music-volume"),
  musicVolVal: $("music-vol-val"),
  portalScreen: $("portal-screen"),
  fighterSelectScreen: $("fighter-select-screen"),
  startBgCanvas: $("start-bg-canvas"),
  startPressWrap: $("start-press-wrap"),
  startMenuWrap: $("start-menu-wrap"),
  btnSettingsGear: $("btn-settings-gear"),
  settingsDropdown: $("settings-dropdown"),
  settingsWrap: $("settings-wrap"),
  fightScreen: $("fight-screen"),
  btnGameMenu: $("btn-game-menu"),
  btnExitPortal: $("btn-exit-portal"),
  moveModal: $("movelist-modal"),
  headerFps: $("header-fps-badge"),
  headerNet: $("header-net-badge"),
  arenaCanvas: $("arena"),
  previewCanvas: $("preview-canvas"),
  promptP1: $("prompt-p1"),
  promptP2: $("prompt-p2"),
  promptP1Sub: $("prompt-p1-sub"),
  promptP2Sub: $("prompt-p2-sub"),
  selectRevealGates: $("select-reveal-gates"),
  rosterView: $("roster-view"),
  cosmeticsView: $("cosmetics-view"),
  rosterLockCurtain: $("roster-lock-curtain"),
  btnSlotConfirm: $("btn-slot-confirm"),
  slotConfirmHint: $("slot-confirm-hint"),
  p1ConfirmPill: $("p1-confirm-pill"),
  guestConfirmPill: $("guest-confirm-pill"),
  localSlotToggle: $("local-slot-toggle"),
  cosmeticSlotToggle: $("cosmetic-slot-toggle"),
  pickSlotP1: $("pick-slot-p1"),
  pickSlotP2: $("pick-slot-p2"),
  cosSlotP1: $("cos-slot-p1"),
  cosSlotP2: $("cos-slot-p2"),
  btnChangeGod: $("btn-change-god"),
  btnCosmeticsConfirm: $("btn-cosmetics-confirm"),
  cosmeticsConfirmHint: $("cosmetics-confirm-hint"),
  victoryAnimOptions: $("victory-anim-options"),
  capeOptions: $("cape-options"),
  agenteNoCapeNote: $("agente-no-cape-note"),
  countCharge: $("count-charge"),
  hudOverlay: $("hud-overlay"),
  storyIntroBox: $("story-intro-box"),
  introSpeaker: $("intro-speaker"),
  introLine: $("intro-line"),
  ultDialogueBox: $("ult-dialogue-box"),
  ultDlgSpeaker: $("ult-dlg-speaker"),
  ultDlgText: $("ult-dlg-text"),
  comboBar: $("combo-input-bar"),
  comboSeq: $("combo-seq-display"),
  comboName: $("combo-name-preview"),
  comboTimerFill: $("combo-timer-fill"),
  btnPmRematch: $("btn-pm-rematch"),
  btnPmChars: $("btn-pm-chars"),
  btnPmMenu: $("btn-pm-menu"),
  postmatchOverlay: $("postmatch-overlay"),
  pmBadge: $("pm-kicker"),
  pmTitle: $("pm-title"),
  pmSub: $("pm-sub"),
  pmVotesRow: $("pm-votes-row"),
  pmHostVote: $("pm-host-vote"),
  pmGuestVote: $("pm-guest-vote"),
  p1Name: $("p1-name"),
  p2Name: $("p2-name"),
  p1BadgeHud: $("p1-badge-hud"),
  p2BadgeHud: $("p2-badge-hud"),
  p1HpText: $("p1-hp-text"),
  p2HpText: $("p2-hp-text"),
  p1HpBar: $("p1-hp-bar"),
  p2HpBar: $("p2-hp-bar"),
  p1HpTrail: $("p1-hp-trail"),
  p2HpTrail: $("p2-hp-trail"),
  p1HpFrame: $("p1-hp-frame"),
  p2HpFrame: $("p2-hp-frame"),
  p1RageTag: $("p1-rage-tag"),
  p2RageTag: $("p2-rage-tag"),
  p1SpBar: $("p1-sp-bar"),
  p2SpBar: $("p2-sp-bar"),
  p1SpText: $("p1-sp-text"),
  p2SpText: $("p2-sp-text"),
  p1AmmoText: $("p1-ammo-text"),
  p2AmmoText: $("p2-ammo-text"),
  p1Dots: $("p1-dots"),
  p2Dots: $("p2-dots"),
  mmP1: $("mm-p1"),
  mmP2: $("mm-p2"),
  combatLog: $("combat-log"),
  roundLabel: $("round-label"),
  stageLabel: $("stage-label"),
  budgetLabel: $("budget-label"),
  storyIndicator: $("story-indicator"),
  centerRoundTxt: $("center-round-txt"),
  turnIndicator: $("turn-indicator"),
  turnTimerVal: $("turn-timer-val"),
  btnLight: $("btn-light"),
  btnKick: $("btn-kick"),
  btnCombo: $("btn-combo"),
  btnHeavy: $("btn-heavy"),
  btnGuard: $("btn-guard"),
  btnParry: $("btn-parry"),
  btnCharge: $("btn-charge"),
  countLight: $("count-light"),
  countKick: $("count-kick"),
  countGuard: $("count-guard"),
  countParry: $("count-parry"),
  metaLight: $("meta-light"),
  metaKick: $("meta-kick"),
  titleCombo: $("title-combo"),
  metaCombo: $("meta-combo"),
  titleHeavy: $("title-heavy"),
  metaHeavy: $("meta-heavy"),
  btnNext: $("btn-next"),
  btnRematch: $("btn-rematch"),
  netStatusPill: $("net-status-pill"),
  netPingText: $("net-ping-text"),
  netErrorMsg: $("net-error-msg"),
  roomCodeDisplay: $("room-code-display"),
  btnNetCopy: $("btn-net-copy"),
  btnNetDisconnect: $("btn-net-disconnect")
};




                                 // ---- APP STATE ----
const STORAGE_SFX = "ziwhats_sfx_on_v1";
const STORAGE_MUSIC_ON = "ziwhats_music_on_v1";
const STORAGE_MUSIC_VOL = "ziwhats_music_vol_v1";
const STORAGE_GFX = "ziwhats_gfx_v1";
const STORAGE_DIFF = "ziwhats_diff_v1";
const STORAGE_COINS = "ziwhats_coins_v1";
const STORAGE_EXP = "ziwhats_exp_v1";
const readPref = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } };
const writePref = (k, v) => { try { localStorage.setItem(k, String(v)); } catch {} };

let activeScreen = "portal"; // "portal" | "select" | "fight"
let playerName = "";
try { playerName = (localStorage.getItem(STORAGE_PLAYER_NAME_KEY) || "").trim().slice(0, 16); } catch { playerName = ""; }
let remotePlayerName = "Rival";
let remoteJoinedAnnounced = false;
let crtTransitioning = false;
let netToastTimer = null;
const bridge = window.ziwhatsAudioBridge || { musicEl: null, musicOn: true, volume: 0.25, inPalitos: true };
let sfxEnabled = readPref(STORAGE_SFX, "1") !== "0";
let musicOn = readPref(STORAGE_MUSIC_ON, "1") !== "0";
let musicVol = Math.max(0, Math.min(1, Number(readPref(STORAGE_MUSIC_VOL, "0.25"))));
let startUnlocked = false;
let startPointer = { x: 560, y: 270, active: false };
const startParticles = Array.from({ length: 78 }, (_, i) => ({
  x: Math.random() * 1120,
  y: Math.random() * 540,
  vx: (Math.random() - 0.5) * 0.45,
  vy: -(0.28 + Math.random() * 0.95),
  r: 1.1 + Math.random() * 2.9,
  ph: Math.random() * Math.PI * 2,
  alpha: 0.25 + Math.random() * 0.65,
  kind: i % 5 === 0 ? "ember" : i % 3 === 0 ? "gold" : "mist"
}));

let menuPage = 1;
let p1Id = null;
let p2Id = null;
let playerCoins = Math.max(0, Number(readPref(STORAGE_COINS, "100")) || 0);
let playerExp = Math.max(0, Number(readPref(STORAGE_EXP, "0")) || 0);
let p1Confirmed = false;
let p2Confirmed = false;
let p1CosConfirmed = false;
let p2CosConfirmed = false;
let guestCosConfirmed = false;
let selectRevealed = false;
let localPickSlot = "p1";
let freePickPhase = "p1"; // "p1" (elige tu guerrero) | "p2" (elige tu enemigo)
let realmLoadingActive = false;
let storySave = loadStorySave();
let selectedStoryNodeId = "n0_aldea";
let activeStoryNode = null;
let storyComicState = null; // { slides, idx, ready, onDone }
let storyTauntState = null; // { speaker, portrait, messages, idx }
let storyReplayState = null; // { tier, lines, idx, onDone }
let multiDefState = null; // { active, resolve, timer, startMs, durMs }
let storyCamZoomOverride = null; // e.g. 0.72 during giant 2x Golem Phase 2
let storyRockProjectile = null; // { x, y, vx, vy, r, rot, active }
let golemRisingRocks = []; // debris cubes rising during Golem reassembly cinematic
let pendingTauntLevelId = null;
let iceAmbushTriggered = false;
let stageId = STAGES[0].id;
let hostStageVote = STAGES[0].id;
let guestStageVote = STAGES[0].id;
let gameMode = "free"; // "free" | "story" | "online"
const DIFF_LABELS = { easy: "Fácil", normal: "Normal", god: "Dios" };
let difficulty = readPref(STORAGE_DIFF, "normal");
let pendingStoryNewDiff = ["easy", "normal", "god"].includes(difficulty) ? difficulty : "normal";
let gfxQuality = readPref(STORAGE_GFX, "medium");
let punchLimit = DEFAULT_PUNCH_LIMIT;
let kickLimit = DEFAULT_KICK_LIMIT;
let guardLimit = DEFAULT_GUARD_LIMIT;
let myCosmetics = { tint: "default", aura: "classic", cape: "long", victoryAnim: 0, badge: playerName ? playerName.toUpperCase().slice(0, 12) : "CAMPEÓN" };
let p2LocalCosmetics = { tint: "default", aura: "classic", cape: "long", victoryAnim: 0, badge: "P2" };
let remoteCosmetics = { tint: "default", aura: "classic", cape: "long", victoryAnim: 0, badge: "RIVAL" };
let voidAbsorbed = false;
let provokesThisTurn = 0;
let provokeZoom = null;
let lastRoundWinnerKey = "p1";
let storyQueue = [];
let storyStage = 0;

// Preview walk-in, continuous breathing & periodic warmup animations
const previewAnim = {
  p1: { id: null, walkP: 0, warmT: 2.2 + Math.random() * 1.4, warmType: 0, warmDur: 0 },
  p2: { id: null, walkP: 0, warmT: 2.6 + Math.random() * 1.4, warmType: 1, warmDur: 0 }
};

setSoundEnabled(sfxEnabled);
setMusicEnabled(musicOn);
setPortalMusicVolume(musicVol);



                            // Online P2P state
let localIsHost = true;
let guestConfirmed = false;
let pmHostVote = null;
let pmGuestVote = null;
function isOnlineActive() {
  return gameMode === "online" && net.connected;
}
function mySideKey() {
  if (!isOnlineActive()) return "p1";
  return localIsHost ? "p1" : "p2";
}
function oppSideKey() {
  return mySideKey() === "p1" ? "p2" : "p1";
}

const net = new OnlineManager({
  onStatus(status, text) {
    ui.netStatusPill.className = `net-status-pill ${status}`;
    ui.netStatusPill.textContent = text;
    ui.btnNetDisconnect.classList.toggle("hidden", status === "idle" || status === "disconnected");
    if (status === "connected") {
      ui.headerNet.classList.remove("hidden", "offline");
      ui.headerNet.classList.add("connected");
      ui.headerNet.textContent = "P2P OK";
      localIsHost = net.role === "host";
      p1Confirmed = false;
      p2Confirmed = false;
      guestConfirmed = false;
      remoteJoinedAnnounced = false;
      net.send({ type: "player_join", role: localIsHost ? "host" : "guest", playerName: playerName || (localIsHost ? "Host" : "Invitado") });
      sendLobbySync();
      updateOnlineUI();
      renderRosterSelectors();
    } else if (status === "disconnected" || status === "error") {
      ui.headerNet.classList.remove("connected");
      ui.headerNet.classList.add("offline");
      ui.headerNet.textContent = "Desconectado";
      ui.netPingText.textContent = "Ping: —";
      guestConfirmed = false;
      updateOnlineUI();
    } else if (status === "idle") {
      ui.headerNet.classList.add("hidden");
      ui.netPingText.textContent = "Ping: —";
      guestConfirmed = false;
      updateOnlineUI();
    }
      },
  onPing(ms) {
    ui.netPingText.textContent = `Ping: ${ms} ms`;
    if (ui.headerNet && net.connected) ui.headerNet.textContent = `P2P ${ms}ms`;
  },
  onMessage(msg) {
    handleNetworkMessage(msg);
  }
});
function sendLobbySync() {
  if (!net.connected) return;
  const payload = {
    type: "lobby_sync",
    role: localIsHost ? "host" : "guest",
    playerName: playerName || (localIsHost ? "Host" : "Invitado"),
    fighterId: localIsHost ? p1Id : p2Id,
    cosmetics: myCosmetics,
    stageVote: localIsHost ? hostStageVote : guestStageVote
  };
  if (localIsHost) {
    payload.p1Confirmed = p1Confirmed;
    payload.p1CosConfirmed = p1CosConfirmed;
    payload.punchLimit = punchLimit;
    payload.kickLimit = kickLimit;
    payload.guardLimit = guardLimit;
  } else {
    payload.guestConfirmed = guestConfirmed;
    payload.guestCosConfirmed = guestCosConfirmed;
  }
  net.send(payload);
}
function handleNetworkMessage(msg) {
  if (msg.type === "_peer_closed") {
    showNetToast(`${remotePlayerName} ha salido de la arena`);
    remoteJoinedAnnounced = false;
    if (activeScreen === "fight" && state) {
      ui.combatLog.textContent = `⚠️ ${remotePlayerName} cerró la conexión P2P.`;
      triggerBanner("DESCONECTADO", `${remotePlayerName.toUpperCase()} SALIÓ`, "#ef4444", 2.2);
    }
    return;
  }
  if (msg.type === "player_join") {
    const joined = (msg.playerName || "Rival").trim().slice(0, 16) || "Rival";
    remotePlayerName = joined;
    if (!remoteJoinedAnnounced) {
      remoteJoinedAnnounced = true;
      showNetToast(`⚔ ${joined} se ha unido a la arena!`);
      if (ui.netStatusPill) ui.netStatusPill.textContent = `Enlazado con ${joined} · Sala ${net.roomCode}`;
    }
    return;
  }
  if (msg.type === "lobby_sync") {
    if (msg.playerName) {
      const cleaned = String(msg.playerName).trim().slice(0, 16);
      if (cleaned) {
        remotePlayerName = cleaned;
        if (!remoteJoinedAnnounced) {
          remoteJoinedAnnounced = true;
          showNetToast(`⚔ ${cleaned} se ha unido a la arena!`);
        }
      }
    }
    if (msg.role === "host") {
      p1Id = msg.fighterId || null;
      if (typeof msg.p1Confirmed === "boolean") p1Confirmed = msg.p1Confirmed;
      if (typeof msg.p1CosConfirmed === "boolean") p1CosConfirmed = msg.p1CosConfirmed;
      remoteCosmetics = { ...remoteCosmetics, ...(msg.cosmetics || {}) };
      if (msg.stageVote) hostStageVote = msg.stageVote;
      if (msg.punchLimit) punchLimit = msg.punchLimit;
      if (msg.kickLimit) kickLimit = msg.kickLimit;
      if (msg.guardLimit) guardLimit = msg.guardLimit;
      syncLimitInputsOnly();
    } else {
      p2Id = msg.fighterId || null;
      p2Confirmed = !!msg.guestConfirmed;
      guestCosConfirmed = !!msg.guestCosConfirmed;
      remoteCosmetics = { ...remoteCosmetics, ...(msg.cosmetics || {}) };
      if (msg.stageVote) guestStageVote = msg.stageVote;
      if (typeof msg.guestConfirmed === "boolean") guestConfirmed = msg.guestConfirmed;
    }
    renderRosterSelectors();
    updateOnlineUI();
    return;
  }
  if (msg.type === "stage_vote") {
    if (msg.role === "host") hostStageVote = msg.stageId;
    else guestStageVote = msg.stageId;
    renderRosterSelectors();
    return;
  }
  if (msg.type === "goto_page") {
    if (msg.page === 2 && activeScreen === "fight") {
      clearAllTimers();
      showScreen("select");
    } else if (msg.page === 1 && activeScreen === "fight") {
      clearAllTimers();
      showScreen("select");
    }
    goToMenuPage(msg.page, false);
    return;
  }
   if (msg.type === "start_match") {
    p1Id = msg.p1Id;
    p2Id = msg.p2Id;
    stageId = msg.stageId;
    punchLimit = msg.punchLimit;
    kickLimit = msg.kickLimit;
    guardLimit = msg.guardLimit;
    if (msg.p1Cosmetics && !localIsHost) remoteCosmetics = msg.p1Cosmetics;
    if (msg.p2Cosmetics && localIsHost) remoteCosmetics = msg.p2Cosmetics;
    startRealmLoadingAndMatch(() => {
      showScreen("fight");
      initMatch(true, msg.dialogueLines, msg.stagePickNote);
    });
    return;
  }
  if (msg.type === "move" && state) {
    const attKey = msg.actor;
    const defKey = attKey === "p1" ? "p2" : "p1";
    const att = state[attKey];
    const def = state[defKey];
    if (!att || !def || state.turn === "gameover") return;
    if (introSeq && introSeq.active) finishIntroSequence();
    state.turn = "animating";
    syncUI();
    executeTurnMove(att, def, msg.moveType, msg.extra || {});
    return;
  }
  if (msg.type === "timeout" && state) {
    const attKey = msg.actor;
    if (state.turn !== attKey) return;
    handleTurnTimeout(attKey, false);
    return;
  }
  if (msg.type === "postmatch_vote") {
    if (msg.role === "host") pmHostVote = msg.choice;
    else pmGuestVote = msg.choice;
    updatePostmatchVotesUI();
    return;
  }
  if (msg.type === "postmatch_exec") {
    execPostmatchChoice(msg.choice, msg.dialogueLines, false);
  }
}
function syncLimitInputsOnly() {
  $("punch-limit-slider").value = String(punchLimit);
  $("kick-limit-slider").value = String(kickLimit);
  $("guard-limit-slider").value = String(guardLimit);
  $("punch-limit-val").textContent = String(punchLimit);
  $("kick-limit-val").textContent = String(kickLimit);
  $("guard-limit-val").textContent = String(guardLimit);
}

function resetAllCustomizations() {
  const p1Badge = playerName ? playerName.toUpperCase().slice(0, 12) : "CAMPEÓN";
  myCosmetics = { tint: "default", aura: "classic", cape: "long", victoryAnim: 0, badge: p1Badge };
  p2LocalCosmetics = { tint: "default", aura: "classic", cape: "long", victoryAnim: 0, badge: "P2" };
  p1CosConfirmed = false;
  p2CosConfirmed = false;
  guestCosConfirmed = false;
}

function enforceMirrorColorRule() {
  if (!p1Id || !p2Id || p1Id !== p2Id) return;
  if (isOnlineActive()) {
    if (!localIsHost && myCosmetics.tint === "default") {
      myCosmetics.tint = "obsidian";
      sendLobbySync();
    }
  } else if (p2LocalCosmetics.tint === "default") {
    p2LocalCosmetics.tint = "obsidian";
  }
}

function activeSlotKey() {
  if (isOnlineActive()) return localIsHost ? "p1" : "p2";
  if (gameMode === "story") return "p1";
  if (gameMode === "free") return freePickPhase;
  return localPickSlot;
}
function isSlotConfirmed(slot) {
  if (isOnlineActive()) return slot === "p1" ? p1Confirmed : guestConfirmed;
  return slot === "p1" ? p1Confirmed : p2Confirmed;
}
function getSlotCosmetics(slot) {
  if (isOnlineActive()) return myCosmetics;
  return slot === "p1" ? myCosmetics : p2LocalCosmetics;
}
function isCosConfirmed(slot) {
  if (isOnlineActive()) return slot === "p1" ? p1CosConfirmed : guestCosConfirmed;
  return slot === "p1" ? p1CosConfirmed : p2CosConfirmed;
}
function canProceedToArena() {
  if (gameMode === "story") return !!p1Id && p1Confirmed && p1CosConfirmed;
  if (isOnlineActive()) return localIsHost && !!p1Id && !!p2Id && p1Confirmed && guestConfirmed && p1CosConfirmed && guestCosConfirmed;
  return !!p1Id && !!p2Id && p1Confirmed && p2Confirmed && p1CosConfirmed && p2CosConfirmed;
}
function updateSelectSwapUI() {
  const slot = activeSlotKey();
  const isFreeLocal = gameMode === "free" && !isOnlineActive();
  const chosenId = slot === "p1" ? p1Id : p2Id;
  const confirmed = isSlotConfirmed(slot);

  if (ui.rosterView) ui.rosterView.classList.toggle("hidden", confirmed);
  if (ui.cosmeticsView) ui.cosmeticsView.classList.toggle("hidden", !confirmed);

  // Never show P1/P2 toggle in Duelo Libre (strictly sequential: P1 first, then Enemy P2!)
  if (ui.localSlotToggle) ui.localSlotToggle.classList.add("hidden");
  if (ui.cosmeticSlotToggle) ui.cosmeticSlotToggle.classList.add("hidden");

  const page2Head = document.querySelector("#flow-page-2 .arena-heading");
  const page2Sub = document.querySelector("#flow-page-2 .arena-sub");
  if (page2Head && page2Sub) {
    if (isFreeLocal) {
      if (freePickPhase === "p1") {
        page2Head.textContent = "Elige tu Guerrero";
        page2Sub.textContent = confirmed
          ? "Personaliza tu estilo y confirma para pasar a elegir a tu enemigo."
          : "Primero selecciona y confirma a tu dios (P1).";
      } else {
        page2Head.textContent = "Elige tu Enemigo";
        page2Sub.textContent = confirmed
          ? "Personaliza el estilo de tu rival y confirma para ir a la arena."
          : "Ahora selecciona y confirma al enemigo contra quien pelearás.";
      }
    } else if (gameMode === "story") {
      page2Head.textContent = "Selección de Guerrero";
      page2Sub.textContent = "Elige y confirma tu dios para iniciar el Modo Historia.";
    } else {
      page2Head.textContent = "Selección de Dioses";
      page2Sub.textContent = "Preselecciona tu dios y confirma para abrir tu personalización.";
    }
  }

  if (ui.btnSlotConfirm) {
    ui.btnSlotConfirm.disabled = !selectRevealed || !chosenId;
    const fObj = chosenId ? FIGHTERS.find((f) => f.id === chosenId) : null;
    if (isFreeLocal && freePickPhase === "p2") {
      ui.btnSlotConfirm.textContent = fObj ? `Confirmar Enemigo: ${fObj.shortName}` : "Confirmar Enemigo";
    } else {
      ui.btnSlotConfirm.textContent = fObj ? `Confirmar ${fObj.shortName}` : "Confirmar Dios";
    }
    ui.btnSlotConfirm.classList.toggle("confirmed", confirmed);
  }
  if (ui.slotConfirmHint) {
    ui.slotConfirmHint.textContent = !selectRevealed
      ? "Pulsa cualquier tecla para abrir la selección."
      : !chosenId
        ? (isFreeLocal && freePickPhase === "p2"
          ? "Ahora elige al dios enemigo y luego pulsa Confirmar."
          : `Elige un dios para ${slot.toUpperCase()} y luego pulsa Confirmar.`)
        : (isFreeLocal && freePickPhase === "p2"
          ? "Enemigo preseleccionado. Pulsa Confirmar para abrir su personalización."
          : `Preseleccionado. Pulsa Confirmar para abrir la personalización de ${slot.toUpperCase()}.`);
  }

  // Status pills for BOTH players
  if (ui.p1ConfirmPill) {
    const label1 = isOnlineActive() ? (localIsHost ? (playerName || "P1") : remotePlayerName) : (isFreeLocal ? "Tú (P1)" : "P1");
    ui.p1ConfirmPill.textContent = `${label1}: ${p1Confirmed ? "✓ Confirmado" : "Sin confirmar"}`;
    ui.p1ConfirmPill.className = `guest-confirm-pill ${p1Confirmed ? "confirmed" : "pending"}`;
  }
  if (ui.guestConfirmPill) {
    if (gameMode === "story") {
      ui.guestConfirmPill.classList.add("hidden");
    } else {
      ui.guestConfirmPill.classList.remove("hidden");
      const label2 = isOnlineActive() ? (localIsHost ? remotePlayerName : (playerName || "P2")) : (isFreeLocal ? "Enemigo (P2)" : "P2");
      const c2 = isOnlineActive() ? guestConfirmed : p2Confirmed;
      ui.guestConfirmPill.textContent = `${label2}: ${c2 ? "✓ Confirmado" : (isFreeLocal && freePickPhase === "p1" ? "Después de P1" : "Sin confirmar")}`;
      ui.guestConfirmPill.className = `guest-confirm-pill ${c2 ? "confirmed" : "pending"}`;
    }
  }

  // Blinking P1 / P2 overlay visibility inside preview box
  if (ui.promptP1) ui.promptP1.classList.toggle("hidden-slot", !!p1Id);
  if (ui.promptP2) {
    const hideP2Prompt = gameMode === "story" || !!p2Id || (isFreeLocal && freePickPhase === "p1");
    ui.promptP2.classList.toggle("hidden-slot", hideP2Prompt);
  }
  if (ui.promptP1Sub) ui.promptP1Sub.textContent = selectRevealed ? "Elige tu dios" : "Pulsa cualquier tecla";
  if (ui.promptP2Sub) ui.promptP2Sub.textContent = selectRevealed ? (isOnlineActive() ? "Esperando rival" : "Elige enemigo") : "Esperando";

  if (ui.rosterLockCurtain) {
    ui.rosterLockCurtain.classList.toggle("hidden", selectRevealed && !ui.rosterLockCurtain.classList.contains("opening"));
  }
  if (ui.btnCosmeticsConfirm) {
    const cc = isCosConfirmed(slot);
    if (isFreeLocal && freePickPhase === "p1") {
      ui.btnCosmeticsConfirm.textContent = cc ? "✓ Estilo Listo · Elegir Enemigo →" : "Confirmar y Elegir Enemigo →";
    } else {
      ui.btnCosmeticsConfirm.textContent = cc ? "✓ Estilo Confirmado" : "Confirmar Estilo";
    }
    ui.btnCosmeticsConfirm.classList.toggle("confirmed", cc);
    if (ui.cosmeticsConfirmHint) {
      if (isFreeLocal && freePickPhase === "p1") {
        ui.cosmeticsConfirmHint.textContent = "Ajusta tu estilo y confirma para pasar a seleccionar a tu enemigo.";
      } else {
        ui.cosmeticsConfirmHint.textContent = cc
          ? "Personalización lista. Puedes cambiar algo y volver a confirmar."
          : "Elige tu estilo y animación de victoria, luego pulsa Confirmar Estilo.";
      }
    }
  }
  const cosOwner = $("cosmetic-owner-label");
  if (cosOwner) {
    cosOwner.textContent = isOnlineActive()
      ? (localIsHost ? (playerName || "P1") : (playerName || "P2"))
      : (isFreeLocal ? (slot === "p1" ? "Tú (P1)" : "Enemigo (P2)") : slot.toUpperCase());
  }
  const badgeInput = $("input-player-badge");
  if (badgeInput && document.activeElement !== badgeInput) {
    badgeInput.value = getSlotCosmetics(slot).badge || "";
  }
}

function updateOnlineUI() {
  const isOn = gameMode === "online";
  $("p1-mode-pill").textContent = gameMode === "story"
    ? "Modo: Historia"
    : gameMode === "online"
      ? (net.connected ? (localIsHost ? "Online · Host" : "Online · Invitado") : "Online · Sin enlazar")
      : "Modo: Duelo Libre";

  updateSelectSwapUI();

  const canNext = canProceedToArena();
  const isFreeLocal = gameMode === "free" && !isOnlineActive();
  const btnTo3 = $("btn-to-page-3");
  if (btnTo3) {
    btnTo3.disabled = !canNext;
    if (isOn && net.connected && !localIsHost) btnTo3.textContent = "Host elige arena...";
    else if (!canNext) {
      if (gameMode === "story") btnTo3.textContent = "Confirma P1...";
      else if (isFreeLocal) btnTo3.textContent = freePickPhase === "p1" ? "Elige tu guerrero..." : "Confirma tu enemigo...";
      else btnTo3.textContent = "Ambos confirman...";
    } else btnTo3.textContent = "Siguiente: Arena →";
  }

  $("page2-summary").textContent = canNext
    ? "Listos. Puedes personalizar tu estilo o pasar a elegir arena."
    : (gameMode === "story"
      ? "Preselecciona y confirma tu dios para avanzar."
      : isFreeLocal
        ? (freePickPhase === "p1" ? "Paso 1: selecciona y confirma tu guerrero." : "Paso 2: ahora elige y confirma tu enemigo.")
        : "Ambos jugadores deben preseleccionar y confirmar su dios.");

  $("btn-start-fight").textContent = (isOn && net.connected && !localIsHost)
    ? "Esperando al Host..."
    : "¡Pelear!";
  $("btn-start-fight").disabled = isOn && (!net.connected || !localIsHost);
  $("btn-rematch").disabled = isOn && !localIsHost;
  syncDifficultyLockUI();

  // Story mode locks punch & kick limits to defaults!
  const lockHits = gameMode === "story" || (isOn && !localIsHost);
  const lockGuard = isOn && !localIsHost;
  $("punch-limit-slider").disabled = lockHits;
  $("kick-limit-slider").disabled = lockHits;
  $("guard-limit-slider").disabled = lockGuard;
  document.querySelectorAll("[data-budget]").forEach((btn) => { btn.disabled = lockHits; });
  const noteEl = $("story-limits-note");
  if (noteEl) {
    noteEl.textContent = gameMode === "story"
      ? "En Modo Historia la cantidad de puños y patadas es fija (20 / 20). Solo puedes ajustar los bloqueos."
      : "La distancia entre luchadores se ajusta automáticamente tras cada intercambio. Los bloqueos tienen límite de 4 a 8 usos por combate.";
  }

  const voteStatus = $("stage-vote-status");
  if (isOn && net.connected) {
    const hName = (STAGES.find((s) => s.id === hostStageVote) || STAGES[0]).name;
    const gName = (STAGES.find((s) => s.id === guestStageVote) || STAGES[0]).name;
    voteStatus.textContent = `Host: ${hName} · Invitado: ${gName} (Aleatorio)`;
  } else {
    voteStatus.textContent = "";
  }
}



                                          // ---- TIMERS & SCREENS ----
let activeTimers = [];
function schedule(fn, ms) {
  const id = setTimeout(() => {
    activeTimers = activeTimers.filter((x) => x !== id);
    fn();
  }, ms);
  activeTimers.push(id);
  return id;
}
function clearAllTimers() {
  activeTimers.forEach((id) => clearTimeout(id));
  activeTimers = [];
  introSeq = null;
  actionSeq = null;
  activeUlt = null;
  comboBuffer = [];
  comboSpBoost = false;
  comboTimer = 0;
  counterWindow = 0;
  lastComboSig = "";
  banner = null;
  turnTimer = TURN_TIME_LIMIT;
  lastTimerSec = TURN_TIME_LIMIT;
  hideUltDialogue();
  ui.storyIntroBox.classList.add("hidden");
  ui.postmatchOverlay.classList.add("hidden");
  ui.comboBar.classList.add("hidden");
}
function showNetToast(text, duration = 3600) {
  if (!ui.netToast) return;
  ui.netToast.textContent = text;
  ui.netToast.classList.remove("hidden");
  requestAnimationFrame(() => ui.netToast.classList.add("show"));
  if (netToastTimer) clearTimeout(netToastTimer);
  netToastTimer = setTimeout(() => {
    ui.netToast.classList.remove("show");
    setTimeout(() => { if (!ui.netToast.classList.contains("show")) ui.netToast.classList.add("hidden"); }, 280);
  }, duration);
}

function addProfileReward(coins = 0, exp = 0) {
  playerCoins += coins;
  playerExp += exp;
  writePref(STORAGE_COINS, playerCoins);
  writePref(STORAGE_EXP, playerExp);
  syncPlayerProfileUI();
}
function syncPlayerProfileUI() {
  const level = Math.floor(playerExp / 100) + 1;
  const curExp = playerExp % 100;
  const display = playerName ? `${playerName} · Nv.${level}` : "Perfil";
  if (ui.headerPlayerName) ui.headerPlayerName.textContent = display;
  if (ui.headerPlayerBadge) ui.headerPlayerBadge.classList.toggle("hidden", !playerName);
  if (ui.profileCoins) ui.profileCoins.textContent = String(playerCoins);
  if (ui.profileLevel) ui.profileLevel.textContent = String(level);
  if (ui.profileExpText) ui.profileExpText.textContent = `${curExp} / 100 EXP`;
  if (ui.profileExpFill) ui.profileExpFill.style.width = `${curExp}%`;
  if (ui.btnCloseProfile) ui.btnCloseProfile.classList.toggle("hidden", !playerName);
  if (playerName && (!myCosmetics.badge || myCosmetics.badge === "CAMPEÓN")) {
    myCosmetics.badge = playerName.toUpperCase().slice(0, 12);
    const badgeInput = $("input-player-badge");
    if (badgeInput) badgeInput.value = myCosmetics.badge;
  }
}

function openNameModal(prefill = true) {
  if (!ui.nameModal) return;
  if (ui.nameErr) ui.nameErr.textContent = "";
  if (ui.nameInput) ui.nameInput.value = prefill ? playerName : "";
  ui.nameModal.classList.remove("hidden");
  setTimeout(() => ui.nameInput && ui.nameInput.focus(), 60);
}

function syncMusicButtonsUI() {
  if (ui.btnMusic) {
    ui.btnMusic.textContent = musicOn ? "ON" : "OFF";
    ui.btnMusic.classList.toggle("active", musicOn);
    ui.btnMusic.setAttribute("aria-pressed", String(musicOn));
  }
  if (ui.musicVolume) ui.musicVolume.value = String(Math.round(musicVol * 100));
  if (ui.musicVolVal) ui.musicVolVal.textContent = `${Math.round(musicVol * 100)}%`;
}

function applyMusicStateForScreen(name) {
  const inPalitosGame = name === "portal" || name === "select" || name === "storyMap" || name === "fight";
  bridge.inPalitos = inPalitosGame;
  bridge.musicOn = musicOn;
  bridge.volume = musicVol;
  setMusicEnabled(musicOn);
  setPortalMusicVolume(musicVol);

  const el = bridge.musicEl;
  if (inPalitosGame) {
    stopPortalMusic();
    if (el) {
      el.volume = musicOn ? musicVol : 0;
      if (musicOn) {
        const pr = el.play();
        if (pr && typeof pr.catch === "function") pr.catch(() => {});
      } else {
        el.pause();
      }
    }
  } else {
    if (el) {
      try { el.pause(); } catch {}
    }
    if (musicOn) startPortalMusic();
    else stopPortalMusic();
  }
}

function returnToPortalWithCrt() {
  if (crtTransitioning) return;
  crtTransitioning = true;
  clearAllTimers();
  toggleSettingsDropdown(false);
  sfxCrtOff();
  if (bridge.musicEl) { try { bridge.musicEl.pause(); } catch {} }
  try {
    sessionStorage.setItem("ziwhats_crt_boot", "return");
    sessionStorage.setItem("ziwhats_welcome_shown", "1");
  } catch {}
  const ov = ui.crtOverlay;
  if (ov) {
    ov.classList.remove("hidden", "phase-off", "phase-hold", "phase-on");
    void ov.offsetWidth;
    ov.classList.add("phase-off");
    setTimeout(() => { window.location.href = "../index.html"; }, 430);
  } else {
    window.location.href = "../index.html";
  }
}

function handleIncomingCrtBoot() {
  let flag = null;
  try {
    flag = sessionStorage.getItem("ziwhats_crt_boot");
    if (flag === "1") sessionStorage.removeItem("ziwhats_crt_boot");
  } catch {}
  if (flag === "1" && ui.crtOverlay) {
    crtTransitioning = true;
    ui.crtOverlay.classList.remove("hidden", "phase-off", "phase-on");
    ui.crtOverlay.classList.add("phase-hold");
    setTimeout(() => {
      sfxCrtOn();
      ui.crtOverlay.classList.remove("phase-hold");
      void ui.crtOverlay.offsetWidth;
      ui.crtOverlay.classList.add("phase-on");
    }, 680);
    setTimeout(() => {
      ui.crtOverlay.classList.add("hidden");
      ui.crtOverlay.classList.remove("phase-on");
      crtTransitioning = false;
    }, 1580);
  }
}

function showScreen(name) {
  activeScreen = name;
  if (name !== "fight") stopAmbience();
  [ui.portalScreen, ui.fighterSelectScreen, ui.storyMapScreen, ui.fightScreen].forEach((el) => {
    if (el) el.classList.add("hidden");
  });
  if (name === "portal" && ui.portalScreen) ui.portalScreen.classList.remove("hidden");
  if (name === "select" && ui.fighterSelectScreen) ui.fighterSelectScreen.classList.remove("hidden");
  if (name === "storyMap" && ui.storyMapScreen) ui.storyMapScreen.classList.remove("hidden");
  if (name === "fight" && ui.fightScreen) ui.fightScreen.classList.remove("hidden");
  const inPW = name === "select" || name === "fight" || name === "storyMap";
  if (ui.btnGameMenu) ui.btnGameMenu.classList.toggle("hidden", !inPW);
  if (ui.btnHeaderMenu) ui.btnHeaderMenu.classList.toggle("hidden", !inPW);
  ui.headerFps.classList.toggle("hidden", name !== "fight");
  if (ui.moveModal) ui.moveModal.classList.add("hidden");
  syncDifficultyLockUI();
  applyMusicStateForScreen(name);
}
function triggerSelectReveal() {
  if (selectRevealed) return;
  selectRevealed = true;
  sfxCrtOn();
  if (ui.rosterLockCurtain) {
    ui.rosterLockCurtain.classList.add("opening");
    setTimeout(() => ui.rosterLockCurtain.classList.add("hidden"), 480);
  }
  if (ui.selectRevealGates) {
    ui.selectRevealGates.classList.remove("hidden", "opening");
    void ui.selectRevealGates.offsetWidth;
    ui.selectRevealGates.classList.add("opening");
    setTimeout(() => {
      ui.selectRevealGates.classList.add("hidden");
      ui.selectRevealGates.classList.remove("opening");
    }, 820);
  }
  updateOnlineUI();
}

function resetCharacterSelectState() {
  p1Id = null;
  p2Id = null;
  p1Confirmed = false;
  p2Confirmed = false;
  guestConfirmed = false;
  p1CosConfirmed = false;
  p2CosConfirmed = false;
  guestCosConfirmed = false;
  selectRevealed = false;
  freePickPhase = "p1";
  localPickSlot = isOnlineActive() && !localIsHost ? "p2" : "p1";
  previewAnim.p1 = { id: null, walkP: 0, warmT: 2.2, warmType: 0, warmDur: 0 };
  previewAnim.p2 = { id: null, walkP: 0, warmT: 2.6, warmType: 1, warmDur: 0 };
  if (ui.rosterLockCurtain) ui.rosterLockCurtain.classList.remove("hidden", "opening");
  if (ui.selectRevealGates) ui.selectRevealGates.classList.add("hidden", "opening");
}

// Pre-match cosmic realm loading screen (3.5s–4.5s): 9 gods kneeling before a giant shadow in deep space
const REALM_GOD_AURA = [
  "#facc15", // sol
  "#38bdf8", // hielo
  "#34d399", // viento
  "#60a5fa", // rayo
  "#f59e0b", // titan
  "#e2e8f0", // agente
  "#d97706", // tierra
  "#a855f7", // vacio
  "#ef4444"  // ignis
];
function drawKneelingGodSilhouette(c, x, y, scale, facing, color, pulse) {
  c.save();
  c.translate(x, y);
  c.scale(facing * scale, scale);

  // Elemental ground halo under knee
  const ag = c.createRadialGradient(0, 2, 1, 0, 2, 26);
  ag.addColorStop(0, `${color}${Math.round((0.36 + pulse * 0.16) * 255).toString(16).padStart(2, "0")}`);
  ag.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = ag;
  c.beginPath(); c.ellipse(0, 2, 26, 7.5, 0, 0, Math.PI * 2); c.fill();

  // Back kneeling leg + front bent knee
  c.fillStyle = "#080912";
  c.strokeStyle = color;
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(-14, 0);
  c.lineTo(-4, -2);
  c.lineTo(0, -16);
  c.lineTo(10, -14);
  c.lineTo(12, 0);
  c.lineTo(5, 0);
  c.lineTo(3, -10);
  c.lineTo(-10, -8);
  c.closePath();
  c.fill();

  // Flowing dark cloak edge
  c.beginPath();
  c.moveTo(-6, -34);
  c.quadraticCurveTo(-22, -22, -24, -1);
  c.lineTo(-10, -1);
  c.lineTo(-3, -17);
  c.closePath();
  c.fillStyle = "#05060d";
  c.fill();

  // Bowed torso + shoulders facing center shadow
  c.beginPath();
  c.moveTo(-7, -14);
  c.lineTo(4, -15);
  c.lineTo(11, -33);
  c.lineTo(-4, -36);
  c.closePath();
  c.fillStyle = "#090b16";
  c.fill();

  // Reverent arm resting on bent knee
  c.strokeStyle = "#090b16";
  c.lineWidth = 5;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(6, -31);
  c.lineTo(11, -21);
  c.lineTo(9, -13);
  c.stroke();

  // Bowed head with rim light facing the giant entity
  c.fillStyle = "#090b16";
  c.beginPath();
  c.arc(10, -41, 7.2, 0, Math.PI * 2);
  c.fill();

  // Crisp elemental rim light on front face/crown/shoulder
  c.strokeStyle = color;
  c.globalAlpha = 0.72 + pulse * 0.25;
  c.lineWidth = 1.7;
  c.beginPath();
  c.arc(10, -41, 7.3, -1.25, 0.85);
  c.stroke();
  c.beginPath();
  c.moveTo(11, -33);
  c.lineTo(7, -16);
  c.stroke();

  c.globalAlpha = 1;
  c.restore();
}

function startRealmLoadingAndMatch(onReady) {
  if (realmLoadingActive) return;
  const ov = ui.realmLoadingOverlay;
  const cv = ui.realmLoadingCanvas;
  if (!ov || !cv) {
    onReady();
    return;
  }
  realmLoadingActive = true;
  ov.classList.remove("hidden", "fading");
  const ctxL = cv.getContext("2d");
  const w = cv.width, h = cv.height;
  // Pick randomly between 4 cosmic mythological loading scenes!
  const sceneId = Math.floor(Math.random() * 4);
  const totalMs = 3600 + Math.random() * 800;
  const startTime = performance.now();

  const stars = Array.from({ length: 160 }, (_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.6 + Math.random() * 1.9,
    ph: Math.random() * Math.PI * 2,
    spd: 1.5 + Math.random() * 3.0,
    hue: i % 9 === 0 ? "#fde68a" : i % 6 === 0 ? "#c4b5fd" : "#e2e8f0"
  }));
  const motes = Array.from({ length: 44 }, () => ({
    x: w * 0.1 + Math.random() * w * 0.8,
    y: h * 0.12 + Math.random() * h * 0.72,
    vy: -(0.24 + Math.random() * 0.58),
    r: 1 + Math.random() * 2.2,
    a: 0.25 + Math.random() * 0.55,
    ph: Math.random() * Math.PI * 2
  }));

  const sceneLabels = [
    ["Preparando el Reino Celestial...", "Convocando a los 9 Dioses...", "Sincronizando arena y efectos...", "¡El destino está sellado!"],
    ["Alineando los Pilares Elementales...", "El Eclipse Despierta...", "Forjando el equilibrio...", "¡Que comience el juicio!"],
    ["El Juicio del Vacío...", "Las ruinas antiguas tiemblan...", "La Sombra observa desde lo alto...", "¡Prepárate para luchar!"],
    ["La Senda del Relámpago...", "Un mortal desafía al Olimpo...", "Cargando la tormenta...", "¡Alza tus puños!"]
  ];
  const texts = sceneLabels[sceneId];
  const stagesText = [[0.0, texts[0]], [0.28, texts[1]], [0.58, texts[2]], [0.84, texts[3]]];

  const godSpots = [
    { x: 165, y: 318, s: 0.90, f: 1 },
    { x: 248, y: 344, s: 0.98, f: 1 },
    { x: 342, y: 364, s: 1.05, f: 1 },
    { x: 444, y: 377, s: 1.10, f: 1 },
    { x: 560, y: 382, s: 1.12, f: 1 },
    { x: 676, y: 377, s: 1.10, f: -1 },
    { x: 778, y: 364, s: 1.05, f: -1 },
    { x: 872, y: 344, s: 0.98, f: -1 },
    { x: 955, y: 318, s: 0.90, f: -1 }
  ];

  function drawGiantShadowEntity(c2, cx, cy, sc, t, pulse) {
    c2.save();
    c2.translate(cx, cy);
    c2.scale(sc, sc);
    const sway = Math.sin(t * 1.3) * 5;
    const shGrad = c2.createLinearGradient(0, -295, 0, 0);
    shGrad.addColorStop(0, "#020206");
    shGrad.addColorStop(0.7, "#06040d");
    shGrad.addColorStop(1, "rgba(8,6,18,0.88)");
    c2.fillStyle = shGrad;
    c2.beginPath();
    c2.moveTo(-165, 8);
    c2.quadraticCurveTo(-185, -108, -118 + sway * 0.4, -182);
    c2.quadraticCurveTo(-88, -220, -48, -214);
    c2.lineTo(-34, -248);
    c2.lineTo(-56, -296);
    c2.lineTo(-18, -264);
    c2.lineTo(0, -306);
    c2.lineTo(18, -264);
    c2.lineTo(56, -296);
    c2.lineTo(34, -248);
    c2.lineTo(48, -214);
    c2.quadraticCurveTo(88, -220, 118 + sway * 0.4, -182);
    c2.quadraticCurveTo(185, -108, 165, 8);
    c2.closePath();
    c2.fill();
    c2.strokeStyle = `rgba(246,196,69,${0.18 + pulse * 0.14})`;
    c2.lineWidth = 2.2;
    c2.stroke();
    c2.shadowColor = "#fde68a";
    c2.shadowBlur = 16;
    c2.fillStyle = "#fff8d6";
    c2.beginPath(); c2.moveTo(-26, -230); c2.lineTo(-8, -224); c2.lineTo(-22, -219); c2.closePath(); c2.fill();
    c2.beginPath(); c2.moveTo(26, -230); c2.lineTo(8, -224); c2.lineTo(22, -219); c2.closePath(); c2.fill();
    c2.shadowBlur = 0;
    c2.restore();
  }

  function drawFrame(now) {
    const elapsed = now - startTime;
    const t = elapsed / 1000;
    const pct = Math.min(1, elapsed / totalMs);
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.1);

    if (ui.realmLoadingBarFill) ui.realmLoadingBarFill.style.width = `${Math.round(pct * 100)}%`;
    if (ui.realmLoadingPct) ui.realmLoadingPct.textContent = `${Math.round(pct * 100)}%`;
    if (ui.realmLoadingText) {
      let label = stagesText[0][1];
      for (const [at, txt] of stagesText) { if (pct >= at) label = txt; }
      ui.realmLoadingText.textContent = label;
    }

    // Shared deep space backdrop
    const bg = ctxL.createLinearGradient(0, 0, 0, h);
    if (sceneId === 1) {
      bg.addColorStop(0, "#050712"); bg.addColorStop(0.5, "#18102b"); bg.addColorStop(1, "#09040c");
    } else if (sceneId === 2) {
      bg.addColorStop(0, "#04020a"); bg.addColorStop(0.5, "#14091f"); bg.addColorStop(1, "#040308");
    } else if (sceneId === 3) {
      bg.addColorStop(0, "#020614"); bg.addColorStop(0.52, "#0c1b36"); bg.addColorStop(1, "#04070e");
    } else {
      bg.addColorStop(0, "#02030a"); bg.addColorStop(0.45, "#07091b"); bg.addColorStop(1, "#03020a");
    }
    ctxL.fillStyle = bg;
    ctxL.fillRect(0, 0, w, h);

    // Stars
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      ctxL.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * s.spd + s.ph));
      ctxL.fillStyle = s.hue;
      ctxL.beginPath(); ctxL.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctxL.fill();
    }
    ctxL.globalAlpha = 1;

    const floatY = Math.sin(t * 1.1) * 4;

    if (sceneId === 0) {
      // Scene 0: The Realm in space with all 9 gods kneeling before the giant shadow
      const halo = ctxL.createRadialGradient(w * 0.5, 162, 54, w * 0.5, 162, 230);
      halo.addColorStop(0, `rgba(255,214,120,${0.26 + pulse * 0.1})`);
      halo.addColorStop(0.32, "rgba(168,85,247,0.2)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctxL.fillStyle = halo; ctxL.beginPath(); ctxL.arc(w * 0.5, 162, 230, 0, Math.PI * 2); ctxL.fill();
      ctxL.strokeStyle = `rgba(246,196,69,${0.32 + pulse * 0.18})`; ctxL.lineWidth = 2;
      ctxL.beginPath(); ctxL.arc(w * 0.5, 162, 118 + Math.sin(t * 1.4) * 2, 0, Math.PI * 2); ctxL.stroke();

      ctxL.save(); ctxL.translate(0, floatY);
      ctxL.fillStyle = "#0e0c18";
      ctxL.beginPath();
      ctxL.moveTo(86, 336); ctxL.lineTo(190, 398); ctxL.lineTo(395, 434); ctxL.lineTo(560, 452);
      ctxL.lineTo(760, 432); ctxL.lineTo(1034, 336); ctxL.closePath(); ctxL.fill();
      const platGrad = ctxL.createLinearGradient(0, 260, 0, 405);
      platGrad.addColorStop(0, "#1c192b"); platGrad.addColorStop(1, "#0b0914");
      ctxL.fillStyle = platGrad; ctxL.beginPath(); ctxL.ellipse(w * 0.5, 334, 478, 72, 0, 0, Math.PI * 2); ctxL.fill();
      ctxL.strokeStyle = "rgba(246,196,69,0.28)"; ctxL.lineWidth = 2; ctxL.stroke();
      drawGiantShadowEntity(ctxL, w * 0.5, 326, 1.0, t, pulse);
      for (let i = 0; i < godSpots.length; i++) {
        const sp = godSpots[i];
        const f = FIGHTERS[i];
        const auraCol = (f && f.trimColor) || REALM_GOD_AURA[i % REALM_GOD_AURA.length];
        drawKneelingGodSilhouette(ctxL, sp.x, sp.y, sp.s, sp.f, auraCol, 0.5 + 0.5 * Math.sin(t * 2.4 + i * 0.7));
      }
      ctxL.restore();
    } else if (sceneId === 1) {
      // Scene 1: Eclipse of the 9 Elemental Obelisks
      const ec = ctxL.createRadialGradient(w * 0.5, 165, 30, w * 0.5, 165, 290);
      ec.addColorStop(0, `rgba(251,191,36,${0.48 + pulse * 0.14})`);
      ec.addColorStop(0.35, "rgba(192,38,211,0.26)");
      ec.addColorStop(1, "rgba(0,0,0,0)");
      ctxL.fillStyle = ec; ctxL.fillRect(0, 0, w, h);
      // Twin colliding moons
      ctxL.fillStyle = "#fde68a"; ctxL.beginPath(); ctxL.arc(w * 0.5 - 22, 165, 76, 0, Math.PI * 2); ctxL.fill();
      ctxL.fillStyle = "#080512"; ctxL.beginPath(); ctxL.arc(w * 0.5 + 6, 165, 72, 0, Math.PI * 2); ctxL.fill();
      // Orbiting elemental rings
      ctxL.save(); ctxL.translate(w * 0.5, 165); ctxL.rotate(t * 0.18);
      ctxL.strokeStyle = "rgba(253,224,71,0.34)"; ctxL.lineWidth = 2;
      ctxL.beginPath(); ctxL.ellipse(0, 0, 215, 58, 0.25, 0, Math.PI * 2); ctxL.stroke();
      ctxL.restore();
      // 9 towering obelisks across the bottom horizon
      for (let i = 0; i < 9; i++) {
        const px = 110 + i * 112;
        const ph = 115 + Math.sin(i * 1.1) * 42 + floatY * 0.8;
        const col = REALM_GOD_AURA[i];
        ctxL.fillStyle = "#120c1c";
        ctxL.fillRect(px - 18, h - ph, 36, ph);
        ctxL.strokeStyle = col; ctxL.lineWidth = 2;
        ctxL.strokeRect(px - 18, h - ph, 36, ph);
        ctxL.fillStyle = col; ctxL.globalAlpha = 0.55 + pulse * 0.35;
        ctxL.beginPath(); ctxL.arc(px, h - ph + 24, 6, 0, Math.PI * 2); ctxL.fill();
        ctxL.globalAlpha = 1;
      }
    } else if (sceneId === 2) {
      // Scene 2: The Judgment of the Void over shattered Greek columns
      const vg = ctxL.createRadialGradient(w * 0.5, 150, 24, w * 0.5, 150, 310);
      vg.addColorStop(0, "rgba(168,85,247,0.42)");
      vg.addColorStop(0.5, "rgba(88,28,135,0.2)");
      vg.addColorStop(1, "rgba(0,0,0,0)");
      ctxL.fillStyle = vg; ctxL.fillRect(0, 0, w, h);
      drawGiantShadowEntity(ctxL, w * 0.5, 345 + floatY * 0.5, 0.92, t, pulse);
      // Giant dark judgment orb held above
      const orbR = 34 + pulse * 10;
      const og = ctxL.createRadialGradient(w * 0.5, 148, 5, w * 0.5, 148, orbR * 2.2);
      og.addColorStop(0, "#ffffff"); og.addColorStop(0.3, "#c084fc"); og.addColorStop(1, "rgba(0,0,0,0)");
      ctxL.fillStyle = og; ctxL.beginPath(); ctxL.arc(w * 0.5, 148, orbR * 2.2, 0, Math.PI * 2); ctxL.fill();
      ctxL.fillStyle = "#0a0414"; ctxL.beginPath(); ctxL.arc(w * 0.5, 148, orbR * 0.72, 0, Math.PI * 2); ctxL.fill();
      // Shattered floating marble columns left & right
      [[155, 290, -0.22], [270, 325, 0.1], [850, 318, -0.14], [965, 285, 0.2]].forEach(([cx, cy, rot], idx) => {
        ctxL.save(); ctxL.translate(cx, cy + Math.sin(t * 1.4 + idx) * 7); ctxL.rotate(rot);
        ctxL.fillStyle = "#1f1829"; ctxL.strokeStyle = "rgba(217,149,62,0.4)"; ctxL.lineWidth = 1.6;
        ctxL.fillRect(-16, -65, 32, 130); ctxL.strokeRect(-16, -65, 32, 130);
        ctxL.restore();
      });
    } else {
      // Scene 3: Path of Lightning — lone unarmored mortal facing a distant shadow throne across a stormy abyss
      const lg = ctxL.createRadialGradient(w * 0.72, 195, 20, w * 0.72, 195, 260);
      lg.addColorStop(0, "rgba(56,189,248,0.28)");
      lg.addColorStop(0.55, "rgba(246,196,69,0.12)");
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctxL.fillStyle = lg; ctxL.fillRect(0, 0, w, h);
      // Distant shadow on the right horizon
      drawGiantShadowEntity(ctxL, w * 0.76, 330, 0.62, t, pulse);
      // Jagged cosmic lightning bolts slicing the sky
      if (Math.sin(t * 9.5) > 0.35 || Math.sin(t * 3.1) > 0.7) {
        ctxL.strokeStyle = "#e0f2fe"; ctxL.lineWidth = 3;
        ctxL.shadowColor = "#38bdf8"; ctxL.shadowBlur = 16;
        ctxL.beginPath();
        ctxL.moveTo(310, 0); ctxL.lineTo(290, 95); ctxL.lineTo(332, 165); ctxL.lineTo(295, 260);
        ctxL.stroke();
        ctxL.beginPath();
        ctxL.moveTo(520, 0); ctxL.lineTo(498, 120); ctxL.lineTo(548, 210); ctxL.lineTo(510, 295);
        ctxL.stroke();
        ctxL.shadowBlur = 0;
      }
      // Left cliff silhouette
      ctxL.fillStyle = "#080d1a";
      ctxL.beginPath();
      ctxL.moveTo(0, h); ctxL.lineTo(0, 275); ctxL.lineTo(240, 295); ctxL.lineTo(355, 345); ctxL.lineTo(410, h);
      ctxL.closePath(); ctxL.fill();
      ctxL.strokeStyle = "rgba(56,189,248,0.45)"; ctxL.lineWidth = 2; ctxL.stroke();
      // Standing lone mortal silhouette on cliff facing the distant shadow
      ctxL.save(); ctxL.translate(232, 295);
      ctxL.fillStyle = "#0b1120";
      ctxL.fillRect(-7, -38, 14, 38);
      ctxL.beginPath(); ctxL.arc(0, -48, 9, 0, Math.PI * 2); ctxL.fill();
      // Flowing headband ribbon in the storm wind
      ctxL.strokeStyle = "#fde047"; ctxL.lineWidth = 2.5;
      ctxL.beginPath(); ctxL.moveTo(-6, -50); ctxL.quadraticCurveTo(-24, -46 + Math.sin(t * 7) * 6, -42, -38); ctxL.stroke();
      ctxL.restore();
    }

    // Floating embers / motes across all 4 scenes
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.y += m.vy;
      if (m.y < 18) m.y = h - 42;
      ctxL.globalAlpha = m.a * (0.55 + 0.45 * Math.sin(t * 2 + m.ph));
      ctxL.fillStyle = sceneId === 3 ? "#7dd3fc" : (i % 3 === 0 ? "#fde68a" : "#c4b5fd");
      ctxL.beginPath(); ctxL.arc(m.x + Math.sin(t + m.ph) * 6, m.y, m.r, 0, Math.PI * 2); ctxL.fill();
    }
    ctxL.globalAlpha = 1;

    if (pct < 1) {
      requestAnimationFrame(drawFrame);
    } else {
      ov.classList.add("fading");
      setTimeout(() => {
        ov.classList.add("hidden");
        ov.classList.remove("fading");
        realmLoadingActive = false;
        onReady();
      }, 320);
    }
  }
  requestAnimationFrame(drawFrame);
}

// ============================================================
// STORY MODE: SLOW FADE, SAVE/CONTINUE, GREEK COMIC & MAP
// ============================================================
function getEquippedArmorObj() {
  const id = (storySave && storySave.equippedArmor) || "none";
  return STORY_ARMORS.find((a) => a.id === id) || STORY_ARMORS[0];
}
function hasStorySkill(skillId) {
  return !!(storySave && Array.isArray(storySave.unlockedSkills) && storySave.unlockedSkills.includes(skillId));
}
function syncStoryDiffPickerUI() {
  document.querySelectorAll("[data-story-diff]").forEach((btn) => {
    const active = btn.dataset.storyDiff === pendingStoryNewDiff;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-checked", String(active));
  });
}
function isStoryDiffLocked() {
  return gameMode === "story" && (activeScreen === "storyMap" || activeScreen === "fight") && !!storySave;
}
function syncDifficultyLockUI() {
  const sel = $("difficulty-select");
  const lockedStory = isStoryDiffLocked();
  const lockedOnline = isOnlineActive();
  if (sel) {
    sel.disabled = lockedStory || lockedOnline;
    sel.value = lockedStory ? (storySave.difficulty || "normal") : difficulty;
  }
  if (ui.diffLockNote) ui.diffLockNote.classList.toggle("hidden", !lockedStory);
}
function openStorySaveModal() {
  storySave = loadStorySave();
  if (!ui.storySaveModal) return;
  const hasSave = !!storySave;
  pendingStoryNewDiff = ["easy", "normal", "god"].includes(difficulty) ? difficulty : "normal";
  syncStoryDiffPickerUI();
  if (ui.storySaveSummary) ui.storySaveSummary.classList.toggle("hidden", !hasSave);
  if (ui.btnStoryContinue) ui.btnStoryContinue.classList.toggle("hidden", !hasSave);
  if (ui.storyDiffPickerLabel) {
    ui.storyDiffPickerLabel.textContent = hasSave
      ? "Dificultad si inicias Nueva Partida"
      : "Elige la dificultad de tu partida";
  }
  if (hasSave) {
    const arm = getEquippedArmorObj();
    const savedLabel = DIFF_LABELS[storySave.difficulty] || "Normal";
    if (ui.storySaveProgressTxt) ui.storySaveProgressTxt.textContent = `Progreso guardado: ${storySave.completedNodes.length} / ${STORY_MAP_NODES.length} niveles${storySave.storyBeaten ? " · ¡Completado!" : ""}`;
    if (ui.storySaveGearTxt) ui.storySaveGearTxt.textContent = `Armadura: ${arm.name} · ${storySave.unlockedSkills.length} habilidades`;
    if (ui.storySaveDiffTxt) ui.storySaveDiffTxt.textContent = `🔒 Dificultad bloqueada: ${savedLabel}`;
    if (ui.storySaveDesc) ui.storySaveDesc.textContent = "Continúa tu camino hacia Solarius con la dificultad guardada o empieza una Nueva Partida eligiendo otra.";
  } else if (ui.storySaveDesc) {
    ui.storySaveDesc.textContent = "Controlas a Voltaris, el Dios del Rayo. Ábrete camino contra guardias, golems y protectores hasta Solarius.";
  }
  ui.storySaveModal.classList.remove("hidden");
}
function openStoryEntry() {
  if (!ui.storyFadeOverlay) { openStorySaveModal(); return; }
  ui.storyFadeOverlay.classList.add("active");
  setTimeout(() => {
    openStorySaveModal();
    ui.storyFadeOverlay.classList.remove("active");
  }, 850);
}
function playStoryComic(comicId, onDone) {
  const slides = STORY_COMICS[comicId];
  if (!slides || slides.length === 0 || !ui.storyComicOverlay) {
    if (onDone) onDone();
    return;
  }
  slides.forEach((s) => { new Image().src = s.img; }); // Las viñetas se bajan recién al abrir el cómic
  storyComicState = { comicId, slides, idx: 0, ready: false, loadTimer: null, onDone };
  ui.storyComicOverlay.classList.remove("hidden");
  renderStoryComicSlide();
}
function renderStoryComicSlide() {
  if (!storyComicState) return;
  const { slides, idx } = storyComicState;
  const sl = slides[idx];
  storyComicState.ready = false;
  if (ui.storyComicImg) ui.storyComicImg.src = sl.img;
  if (ui.storyComicChapter) ui.storyComicChapter.textContent = sl.chapter;
  if (ui.storyComicTitle) ui.storyComicTitle.textContent = sl.title;
  if (ui.storyComicCaption) ui.storyComicCaption.textContent = sl.caption;
  if (ui.storyComicDots) {
    ui.storyComicDots.innerHTML = "";
    slides.forEach((_, i) => {
      const d = document.createElement("span");
      d.className = "story-comic-dot" + (i === idx ? " active" : "");
      ui.storyComicDots.appendChild(d);
    });
  }
  if (ui.storyComicLoadWrap) ui.storyComicLoadWrap.classList.remove("hidden");
  if (ui.btnStoryComicContinue) ui.btnStoryComicContinue.classList.add("hidden");
  if (ui.storyComicLoadFill) ui.storyComicLoadFill.style.width = "0%";
  const start = performance.now();
  const dur = 1850;
  function tickBar(now) {
    if (!storyComicState || storyComicState.idx !== idx) return;
    const p = Math.min(1, (now - start) / dur);
    if (ui.storyComicLoadFill) ui.storyComicLoadFill.style.width = `${Math.round(p * 100)}%`;
    if (p < 1) {
      requestAnimationFrame(tickBar);
    } else {
      storyComicState.ready = true;
      if (ui.storyComicLoadWrap) ui.storyComicLoadWrap.classList.add("hidden");
      if (ui.btnStoryComicContinue) ui.btnStoryComicContinue.classList.remove("hidden");
    }
  }
  requestAnimationFrame(tickBar);
}
function advanceStoryComic(forceSkip = false) {
  if (!storyComicState) return;
  if (!forceSkip && !storyComicState.ready) return;
  sfxUiClick();
  if (!forceSkip && storyComicState.idx < storyComicState.slides.length - 1) {
    storyComicState.idx++;
    renderStoryComicSlide();
    return;
  }
  const { comicId, onDone } = storyComicState;
  storyComicState = null;
  if (ui.storyComicOverlay) ui.storyComicOverlay.classList.add("hidden");
  if (storySave && !storySave.seenComics.includes(comicId)) {
    storySave.seenComics.push(comicId);
    if (comicId === "intro") storySave.introSeen = true;
    persistStorySave(storySave);
  }
  if (onDone) onDone();
}
function drawStoryMapCanvas() {
  const cv = ui.storyMapCanvas;
  if (!cv) return;
  const c2 = cv.getContext("2d");
  const w = cv.width, h = cv.height;
  // Aged Greek parchment / terracotta map backdrop
  const bg = c2.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, 680);
  bg.addColorStop(0, "#46301d");
  bg.addColorStop(0.58, "#291b10");
  bg.addColorStop(1, "#120b07");
  c2.fillStyle = bg;
  c2.fillRect(0, 0, w, h);

  // Subtle Greek compass grid
  c2.strokeStyle = "rgba(217,149,62,0.1)";
  c2.lineWidth = 1;
  for (let gx = 80; gx < w; gx += 120) {
    c2.beginPath(); c2.moveTo(gx, 0); c2.lineTo(gx, h); c2.stroke();
  }
  for (let gy = 70; gy < h; gy += 90) {
    c2.beginPath(); c2.moveTo(0, gy); c2.lineTo(w, gy); c2.stroke();
  }
  // Ornate inner scroll border
  c2.strokeStyle = "rgba(246,196,69,0.28)";
  c2.lineWidth = 2;
  c2.strokeRect(14, 14, w - 28, h - 28);
  c2.strokeStyle = "rgba(246,196,69,0.12)";
  c2.lineWidth = 1;
  c2.strokeRect(22, 22, w - 44, h - 44);

  // Stylized ancient mountain ridges across the parchment
  const peaks = [[150, 95], [200, 108], [390, 355], [440, 338], [670, 75], [715, 92], [855, 360], [900, 345]];
  c2.strokeStyle = "rgba(217,149,62,0.22)";
  c2.fillStyle = "rgba(20,12,8,0.45)";
  c2.lineWidth = 1.6;
  peaks.forEach(([px, py]) => {
    c2.beginPath();
    c2.moveTo(px - 36, py + 24); c2.lineTo(px, py - 18); c2.lineTo(px + 36, py + 24);
    c2.closePath(); c2.fill(); c2.stroke();
  });

  // Compass rose in bottom-left corner
  c2.save();
  c2.translate(92, h - 72);
  c2.strokeStyle = "rgba(246,196,69,0.28)";
  c2.lineWidth = 1.3;
  c2.beginPath(); c2.arc(0, 0, 28, 0, Math.PI * 2); c2.stroke();
  for (let i = 0; i < 4; i++) {
    c2.rotate(Math.PI / 2);
    c2.beginPath(); c2.moveTo(0, -34); c2.lineTo(6, 0); c2.lineTo(0, 8); c2.lineTo(-6, 0); c2.closePath();
    c2.fillStyle = i === 0 ? "rgba(250,204,21,0.48)" : "rgba(217,149,62,0.22)";
    c2.fill();
  }
  c2.restore();

  // Golden solar crest near Solarius node (right side)
  const sg = c2.createRadialGradient(w * 0.91, h * 0.5, 10, w * 0.91, h * 0.5, 165);
  sg.addColorStop(0, "rgba(250,204,21,0.34)");
  sg.addColorStop(1, "rgba(0,0,0,0)");
  c2.fillStyle = sg;
  c2.fillRect(0, 0, w, h);

  // Curved path lines connecting every node
  STORY_MAP_NODES.forEach((node) => {
    const x1 = (node.x / 100) * w;
    const y1 = (node.y / 100) * h;
    node.next.forEach((nextId) => {
      const target = STORY_MAP_NODES.find((n) => n.id === nextId);
      if (!target) return;
      const x2 = (target.x / 100) * w;
      const y2 = (target.y / 100) * h;
      const done = storySave && storySave.completedNodes.includes(node.id);
      const open = storySave && storySave.unlockedNodes.includes(nextId);
      c2.save();
      c2.beginPath();
      const mx = (x1 + x2) * 0.5;
      c2.moveTo(x1, y1);
      c2.bezierCurveTo(mx, y1, mx, y2, x2, y2);
      c2.strokeStyle = done && open ? "#fde047" : (open ? "rgba(245,158,11,0.55)" : "rgba(214,197,163,0.18)");
      c2.lineWidth = done ? 4 : 2.5;
      if (!done) c2.setLineDash([8, 6]);
      c2.stroke();
      c2.restore();
    });
  });
}
function getEffectiveDiff() {
  if (gameMode === "story") {
    if (activeStoryNode && activeStoryNode.forceNormal) return "normal";
    if (storySave && ["easy", "normal", "god"].includes(storySave.difficulty)) return storySave.difficulty;
  }
  return difficulty;
}
function getStoryProvokeMax() {
  return PROVOKE_MAX_PER_TURN + (gameMode === "story" && storySave && storySave.golemBonusUnlocked ? 2 : 0);
}
function showCinemaBars(on) {
  if (ui.cinemaBarTop) ui.cinemaBarTop.classList.toggle("hidden", !on);
  if (ui.cinemaBarBottom) ui.cinemaBarBottom.classList.toggle("hidden", !on);
}
function getNodeClearCount(nodeId) {
  if (!storySave || !storySave.nodeClears) return 0;
  return Number(storySave.nodeClears[nodeId] || 0);
}
function isNodePaid(node) {
  if (!node || !node.coinCost || node.coinCost <= 0) return true;
  return !!(storySave && Array.isArray(storySave.paidNodes) && storySave.paidNodes.includes(node.id));
}
function openStoryTaunt(levelId) {
  const t = LEVEL_TAUNTS[levelId];
  if (!t || !ui.storyTauntOverlay) return;
  storyTauntState = { ...t, idx: 0 };
  ui.storyTauntOverlay.classList.remove("hidden");
  renderStoryTaunt();
}
function renderStoryTaunt() {
  if (!storyTauntState) return;
  const { speaker, portrait, messages, idx } = storyTauntState;
  if (ui.storyTauntSpeaker) ui.storyTauntSpeaker.textContent = speaker;
  if (ui.storyTauntText) ui.storyTauntText.textContent = messages[idx] || "";
  if (ui.storyTauntPortrait) ui.storyTauntPortrait.src = portrait;
  if (ui.storyTauntDots) {
    ui.storyTauntDots.innerHTML = "";
    messages.forEach((_, i) => {
      const d = document.createElement("span");
      d.className = "story-comic-dot" + (i === idx ? " active" : "");
      ui.storyTauntDots.appendChild(d);
    });
  }
}
function advanceStoryTaunt() {
  if (!storyTauntState) return;
  sfxUiClick();
  if (storyTauntState.idx < storyTauntState.messages.length - 1) {
    storyTauntState.idx++;
    renderStoryTaunt();
    return;
  }
  storyTauntState = null;
  if (ui.storyTauntOverlay) ui.storyTauntOverlay.classList.add("hidden");
}
function playStoryReplayIntro(tier, node, onDone) {
  const lines = REPLAY_DIALOGUES[tier] || REPLAY_DIALOGUES[2];
  if (!ui.storyReplayOverlay || !lines || lines.length === 0) {
    onDone();
    return;
  }
  storyReplayState = { tier, lines, idx: 0, onDone };
  ui.storyReplayOverlay.classList.remove("hidden");
  renderStoryReplayLine();
}
function renderStoryReplayLine() {
  if (!storyReplayState) return;
  const { tier, lines, idx } = storyReplayState;
  const [spk, txt] = lines[idx] || ["Rival", "..."];
  if (ui.storyReplayTier) ui.storyReplayTier.textContent = `Revancha · Dificultad ${tier === 3 ? "III (Extrema)" : "II (Difícil)"}`;
  if (ui.storyReplaySpeaker) ui.storyReplaySpeaker.textContent = spk;
  if (ui.storyReplayLine) ui.storyReplayLine.textContent = `"${txt}"`;
}
function advanceStoryReplayIntro() {
  if (!storyReplayState) return;
  sfxUiClick();
  if (storyReplayState.idx < storyReplayState.lines.length - 1) {
    storyReplayState.idx++;
    renderStoryReplayLine();
    return;
  }
  const done = storyReplayState.onDone;
  storyReplayState = null;
  if (ui.storyReplayOverlay) ui.storyReplayOverlay.classList.add("hidden");
  if (done) done();
}
function openMultiDefenseWindow(enemyName, guardsLeft, onChoose) {
  if (!ui.multiDefenseBar) { onChoose("skip"); return; }
  const durMs = 2300;
  const startMs = performance.now();
  multiDefState = { active: true, onChoose, startMs, durMs };
  if (ui.multiDefLabel) ui.multiDefLabel.textContent = `¡${enemyName} se lanza a golpear!`;
  if (ui.multiDefCount) ui.multiDefCount.textContent = `Defensas: ${guardsLeft}`;
  if (ui.btnMdefGuard) ui.btnMdefGuard.disabled = guardsLeft <= 0;
  if (ui.btnMdefParry) ui.btnMdefParry.disabled = guardsLeft <= 0;
  if (ui.multiDefFill) ui.multiDefFill.style.width = "100%";
  ui.multiDefenseBar.classList.remove("hidden");
  const tickBar = (now) => {
    if (!multiDefState || !multiDefState.active) return;
    const rem = Math.max(0, 1 - (now - startMs) / durMs);
    if (ui.multiDefFill) ui.multiDefFill.style.width = `${Math.round(rem * 100)}%`;
    if (rem <= 0) {
      resolveMultiDefense("skip");
      return;
    }
    requestAnimationFrame(tickBar);
  };
  requestAnimationFrame(tickBar);
}
function resolveMultiDefense(choice) {
  if (!multiDefState || !multiDefState.active) return;
  const cb = multiDefState.onChoose;
  multiDefState.active = false;
  multiDefState = null;
  if (ui.multiDefenseBar) ui.multiDefenseBar.classList.add("hidden");
  if (cb) cb(choice);
}
function renderStoryMap() {
  if (!storySave) storySave = createInitialStorySave("normal");
  if (ui.storyMapCoins) ui.storyMapCoins.textContent = `🪙 ${playerCoins}`;
  if (ui.storyMapDiff) ui.storyMapDiff.textContent = `🔒 ${DIFF_LABELS[storySave.difficulty] || "Normal"}`;
  if (ui.storyMapProgress) ui.storyMapProgress.textContent = `${storySave.completedNodes.length} / ${STORY_MAP_NODES.length} niveles`;
  syncDifficultyLockUI();
  // Armor equip buttons
  if (ui.storyArmorRow) {
    ui.storyArmorRow.innerHTML = "";
    STORY_ARMORS.forEach((arm) => {
      const owned = storySave.unlockedArmors.includes(arm.id);
      const eq = storySave.equippedArmor === arm.id;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip-btn" + (eq ? " active" : "");
      b.disabled = !owned;
      b.textContent = owned ? (eq ? `✓ ${arm.shortName}` : arm.shortName) : `🔒 ${arm.shortName}`;
      b.title = owned ? arm.desc : "Desbloquéala avanzando en el mapa";
      b.onclick = () => {
        if (!owned) return;
        sfxUiClick();
        storySave.equippedArmor = arm.id;
        persistStorySave(storySave);
        renderStoryMap();
      };
      ui.storyArmorRow.appendChild(b);
    });
  }
  // Skill badges + Golem permanent bonus indicator
  if (ui.storySkillsRow) {
    ui.storySkillsRow.innerHTML = "";
    const anySkill = storySave.unlockedSkills.length > 0 || storySave.golemBonusUnlocked;
    if (!anySkill) {
      const sp = document.createElement("span");
      sp.className = "story-skill-pill empty";
      sp.textContent = "Aún sin habilidades";
      ui.storySkillsRow.appendChild(sp);
    } else {
      if (storySave.golemBonusUnlocked) {
        const gb = document.createElement("span");
        gb.className = "story-skill-pill";
        gb.title = "Bono permanente por vencer al Golem (solo Modo Historia)";
        gb.textContent = "🗿 +2 Provocar · +1 Cubrir";
        ui.storySkillsRow.appendChild(gb);
      }
      storySave.unlockedSkills.forEach((sid) => {
        const sk = STORY_SKILLS[sid];
        if (!sk) return;
        const sp = document.createElement("span");
        sp.className = "story-skill-pill";
        sp.title = sk.desc;
        sp.textContent = `${sk.icon} ${sk.name}`;
        ui.storySkillsRow.appendChild(sp);
      });
    }
  }
  drawStoryMapCanvas();
  if (!storySave.unlockedNodes.includes(selectedStoryNodeId)) {
    selectedStoryNodeId = storySave.unlockedNodes.find((id) => !storySave.completedNodes.includes(id)) || storySave.unlockedNodes[0] || "n0_aldea";
  }
  if (ui.storyMapNodes) {
    ui.storyMapNodes.innerHTML = "";
    STORY_MAP_NODES.forEach((node) => {
      const isDone = storySave.completedNodes.includes(node.id);
      const isOpen = storySave.unlockedNodes.includes(node.id);
      const clears = getNodeClearCount(node.id);
      const needsPay = isOpen && !isNodePaid(node);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map-node-btn"
        + (node.type === "boss" ? " boss" : "")
        + (isDone ? " completed" : (isOpen ? " available" : " locked"))
        + (node.id === selectedStoryNodeId ? " selected" : "");
      btn.style.left = `${node.x}%`;
      btn.style.top = `${node.y}%`;
      btn.disabled = !isOpen;
      btn.title = node.title;
      const costHtml = needsPay ? `<span class="map-node-cost">🪙 ${node.coinCost}</span>` : "";
      const soonHtml = node.comingSoonLabel ? `<span class="map-node-soon">Próximamente</span>` : "";
      const tierHtml = clears > 0 ? `<span class="map-node-tier">${Math.min(3, clears + 1)}</span>` : "";
      btn.innerHTML = `${soonHtml}${costHtml}${tierHtml}<span>${isDone ? "✓" : node.icon}</span><span class="map-node-label">${node.title}</span>`;
      btn.onclick = () => {
        if (!isOpen) return;
        sfxUiClick();
        selectedStoryNodeId = node.id;
        renderStoryMap();
      };
      ui.storyMapNodes.appendChild(btn);
    });
  }
  const cur = STORY_MAP_NODES.find((n) => n.id === selectedStoryNodeId) || STORY_MAP_NODES[0];
  const isDone = storySave.completedNodes.includes(cur.id);
  const clears = getNodeClearCount(cur.id);
  const nextTier = Math.min(3, clears + 1);
  const needsPay = !isNodePaid(cur);
  if (ui.storyNodeTag) {
    const label = cur.type === "boss" ? "Combate Final · Próximamente" : (cur.type === "elite" ? "Encuentro Élite" : "Nivel");
    ui.storyNodeTag.textContent = clears > 0 ? `${label} · Repetición ${nextTier}/3` : label;
  }
  if (ui.storyNodeTitle) ui.storyNodeTitle.textContent = `${cur.title}${cur.comingSoonLabel ? " · Próximamente" : (isDone ? " (Completado)" : "")}`;
  if (ui.storyNodeSub) {
    ui.storyNodeSub.textContent = needsPay
      ? `${cur.subtitle} · Requiere ${cur.coinCost} monedas para desbloquear el paso.`
      : (clears >= 1
        ? `${cur.subtitle} · Revancha nivel ${nextTier}: el rival será más fuerte${nextTier === 2 ? " o traerá refuerzo" : " y podrá levantarse una vez"}.`
        : cur.subtitle);
  }
  if (ui.storyNodeRewards) {
    ui.storyNodeRewards.innerHTML = "";
    const addChip = (txt) => {
      const el = document.createElement("span");
      el.className = "story-reward-chip";
      el.textContent = txt;
      ui.storyNodeRewards.appendChild(el);
    };
    const coinReward = Math.round((cur.rewardCoins || 30) * (1 + Math.min(2, clears) * 0.25));
    addChip(`🪙 +${coinReward}`);
    addChip(`⭐ +${cur.rewardExp} EXP`);
    if (cur.id === "n2_cripta" && !storySave.golemBonusUnlocked) addChip("🗿 +2 Provocar · +1 Cubrir");
    if (cur.rewardArmor && !storySave.unlockedArmors.includes(cur.rewardArmor)) {
      const a = STORY_ARMORS.find((x) => x.id === cur.rewardArmor);
      if (a) addChip(`🛡 ${a.name}`);
    }
    if (cur.rewardSkill && STORY_SKILLS[cur.rewardSkill] && !storySave.unlockedSkills.includes(cur.rewardSkill)) {
      addChip(`${STORY_SKILLS[cur.rewardSkill].icon} ${STORY_SKILLS[cur.rewardSkill].name}`);
    }
  }
  if (ui.btnStoryEnterNode) {
    if (needsPay) {
      ui.btnStoryEnterNode.textContent = `Desbloquear (🪙 ${cur.coinCost})`;
      ui.btnStoryEnterNode.disabled = playerCoins < cur.coinCost;
    } else {
      ui.btnStoryEnterNode.disabled = false;
      ui.btnStoryEnterNode.textContent = cur.type === "boss"
        ? "¡Desafiar a Solarius!"
        : (clears > 0 ? `Repetir nivel (${nextTier}/3)` : "Siguiente nivel →");
    }
  }
  // If we just came back from winning a level, show the Clash-style giant enemy taunt overlay!
  if (pendingTauntLevelId && activeScreen === "storyMap") {
    const tid = pendingTauntLevelId;
    pendingTauntLevelId = null;
    setTimeout(() => openStoryTaunt(tid), 220);
  }
}
function startStoryNodeBattle(node) {
  if (!node) return;
  if (!isNodePaid(node)) {
    if (playerCoins < node.coinCost) {
      showNetToast(`Necesitas ${node.coinCost} monedas. Repite niveles anteriores para ganar más.`);
      return;
    }
    playerCoins -= node.coinCost;
    writePref(STORAGE_COINS, playerCoins);
    storySave.paidNodes.push(node.id);
    persistStorySave(storySave);
    showNetToast(`¡Paso desbloqueado por ${node.coinCost} monedas!`);
  }
  gameMode = "story";
  activeStoryNode = node;
  p1Id = "voltaris"; // Real Dios del Rayo
  stageId = node.stage || "ruins";
  punchLimit = DEFAULT_PUNCH_LIMIT;
  kickLimit = DEFAULT_KICK_LIMIT;
  guardLimit = DEFAULT_GUARD_LIMIT;
  storyCamZoomOverride = null;
  storyRockProjectile = null;
  golemRisingRocks = [];
  iceAmbushTriggered = false;
  const nextTier = Math.min(3, getNodeClearCount(node.id) + 1);
  const launch = () => {
    showScreen("fight");
    initMatch(true, null, `${node.title}${nextTier > 1 ? ` · Nivel ${nextTier}` : ""}`);
  };
  // Replay Tiers II and III hide combat UI for a full-screen dialogue-only intro!
  if (nextTier >= 2) playStoryReplayIntro(nextTier, node, launch);
  else launch();
}
function completeStoryNodeVictory() {
  if (!storySave || !activeStoryNode) return;
  const n = activeStoryNode;
  const prevClears = getNodeClearCount(n.id);
  storySave.nodeClears[n.id] = prevClears + 1;
  const unlockedMsg = [];
  const coinReward = Math.round((n.rewardCoins || 30) * (1 + Math.min(2, prevClears) * 0.25));
  const expReward = Math.round((n.rewardExp || 35) * (prevClears === 0 ? 1 : 0.6));
  addProfileReward(coinReward, expReward);
  unlockedMsg.push(`+${coinReward} 🪙 · +${expReward} EXP`);
  if (!storySave.completedNodes.includes(n.id)) {
    storySave.completedNodes.push(n.id);
    storySave.battlesWon = (storySave.battlesWon || 0) + 1;
    pendingTauntLevelId = n.id;
  }
  n.next.forEach((nextId) => {
    if (!storySave.unlockedNodes.includes(nextId)) storySave.unlockedNodes.push(nextId);
  });
  // First-time Golem defeat unlocks +2 Provocar and +1 Cubrir ONLY in Story Mode!
  if (n.id === "n2_cripta" && !storySave.golemBonusUnlocked) {
    storySave.golemBonusUnlocked = true;
    unlockedMsg.push("¡Bono permanente del Golem: +2 Provocar y +1 Cubrir!");
  }
  if (n.rewardArmor && !storySave.unlockedArmors.includes(n.rewardArmor)) {
    storySave.unlockedArmors.push(n.rewardArmor);
    storySave.equippedArmor = n.rewardArmor;
    const arm = STORY_ARMORS.find((a) => a.id === n.rewardArmor);
    if (arm) unlockedMsg.push(`¡Armadura desbloqueada: ${arm.name}!`);
  }
  if (n.rewardSkill && !storySave.unlockedSkills.includes(n.rewardSkill)) {
    storySave.unlockedSkills.push(n.rewardSkill);
    const sk = STORY_SKILLS[n.rewardSkill];
    if (sk) unlockedMsg.push(`¡Habilidad: ${sk.name}!`);
  }
  if (n.id === "n4_bastion" || n.endingId === "bastion") {
    storySave.storyBeaten = true;
    storySave.storyEnding = "bastion";
    unlockedMsg.push("🏁 ¡Final del Bastión! Sellaste la ciudadela antes del trono de Solarius.");
  } else if (n.id === "n5_solaris" || n.endingId === "solar") {
    storySave.storyBeaten = true;
    storySave.storyEnding = storySave.completedNodes.includes("n4_vigia") ? "eclipse" : "solar";
    unlockedMsg.push(
      storySave.storyEnding === "eclipse"
        ? "👑 ¡Final Verdadero del Eclipse! Venciste a Solarius tras completar la ruta más larga."
        : "👑 ¡Venciste a Solarius, el último dios protegido!"
    );
  }
  persistStorySave(storySave);
  if (unlockedMsg.length > 0) showNetToast(unlockedMsg.join(" · "), 5200);
}

function goToMenuPage(pageNum, broadcast = false) {
  if (broadcast && isOnlineActive() && localIsHost) {
    if (pageNum === 3 && (!p1Confirmed || !guestConfirmed)) return;
    net.send({ type: "goto_page", page: pageNum });
  }
  const prevPage = menuPage;
  menuPage = Math.max(1, Math.min(3, pageNum));
  for (let i = 1; i <= 3; i++) {
    const pg = $(`flow-page-${i}`);
    if (pg) pg.classList.toggle("hidden", i !== menuPage);
  }
  if (menuPage === 2 && prevPage !== 2 && (!isOnlineActive() || !p1Id)) {
    resetCharacterSelectState();
  }
  if (menuPage === 3 && gameMode === "story") {
    punchLimit = DEFAULT_PUNCH_LIMIT;
    kickLimit = DEFAULT_KICK_LIMIT;
    syncLimitInputsOnly();
  }
  if (menuPage === 2 || menuPage === 3) renderRosterSelectors();
  updateOnlineUI();
}
// ---- ROSTER & PLANO AMERICANO PORTRAITS ----
function getEffectiveFighters() {
  const f1Base = p1Id ? FIGHTERS.find((x) => x.id === p1Id) : null;
  const f2Base = gameMode === "story"
    ? FIGHTERS.find((x) => x.id === "ignis")
    : (p2Id ? FIGHTERS.find((x) => x.id === p2Id) : null);
  const c1 = isOnlineActive() ? (localIsHost ? myCosmetics : remoteCosmetics) : myCosmetics;
  const c2 = isOnlineActive() ? (localIsHost ? remoteCosmetics : myCosmetics) : (gameMode === "story" ? { tint: "default", aura: "classic", cape: "long", badge: "JEFE" } : p2LocalCosmetics);
  return [
    f1Base ? applyCosmeticsToFighter(f1Base, c1) : null,
    f2Base ? applyCosmeticsToFighter(f2Base, c2) : null
  ];
}
function paintStageThumb(canvasEl, st) {
  const c = canvasEl.getContext("2d");
  c.save();
  c.scale(canvasEl.width / 1120, canvasEl.height / 240);
  drawStageScene(c, st.id, 10, 560, 1120, 240, 200, null, 0, { ambientGlow: st.id === "forest" || st.id === "desert" });
  c.restore();
}
function renderCosmeticsUI() {
  enforceMirrorColorRule();
  const slot = activeSlotKey();
  const target = getSlotCosmetics(slot);
  const chosenId = slot === "p1" ? p1Id : p2Id;
  const fighterObj = FIGHTERS.find((f) => f.id === chosenId) || FIGHTERS[0];
  const isMirrorP2 = !!(p1Id && p2Id && p1Id === p2Id && slot === "p2");
  const unconfirmCos = () => {
    if (slot === "p1") p1CosConfirmed = false;
    else { p2CosConfirmed = false; if (isOnlineActive()) guestCosConfirmed = false; }
  };

  const swatchBox = $("tint-swatches");
  swatchBox.innerHTML = "";
  ARMOR_TINTS.forEach((t) => {
    const locked = isMirrorP2 && t.id === "default";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch-btn" + (target.tint === t.id ? " active" : "") + (locked ? " locked" : "");
    b.style.background = t.swatch;
    b.title = locked ? "Reservado para P1 (mismo dios)" : t.label;
    b.disabled = locked;
    b.onclick = () => {
      if (locked) return;
      sfxUiClick();
      target.tint = t.id;
      unconfirmCos();
      renderCosmeticsUI();
      renderRosterSelectors();
      sendLobbySync();
    };
    swatchBox.appendChild(b);
  });

  const auraBox = $("aura-options");
  auraBox.innerHTML = "";
  AURA_STYLES.forEach((a) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip-btn" + (target.aura === a.id ? " active" : "");
    b.textContent = a.label;
    b.onclick = () => { sfxUiClick(); target.aura = a.id; unconfirmCos(); renderCosmeticsUI(); updateOnlineUI(); sendLobbySync(); };
    auraBox.appendChild(b);
  });

  const capeBox = $("cape-options");
  const isAgent = fighterObj.style === "agent";
  if (capeBox) {
    capeBox.classList.toggle("hidden", isAgent);
    capeBox.innerHTML = "";
    if (!isAgent) {
      CAPE_STYLES.forEach((cp) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip-btn" + (target.cape === cp.id ? " active" : "");
        b.textContent = cp.label;
        b.onclick = () => { sfxUiClick(); target.cape = cp.id; unconfirmCos(); renderCosmeticsUI(); updateOnlineUI(); sendLobbySync(); };
        capeBox.appendChild(b);
      });
    } else {
      target.cape = "none";
    }
  }
  if (ui.agenteNoCapeNote) ui.agenteNoCapeNote.classList.toggle("hidden", !isAgent);

  // 2 mutually exclusive Victory Animations per god
  if (ui.victoryAnimOptions) {
    ui.victoryAnimOptions.innerHTML = "";
    const anims = fighterObj.victoryAnims || [{ id: 0, name: "Clásica" }, { id: 1, name: "Triunfal" }];
    anims.forEach((va, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip-btn" + ((target.victoryAnim || 0) === idx ? " active" : "");
      b.textContent = va.name;
      b.onclick = () => {
        sfxUiClick();
        target.victoryAnim = idx;
        unconfirmCos();
        renderCosmeticsUI();
        updateOnlineUI();
        sendLobbySync();
      };
      ui.victoryAnimOptions.appendChild(b);
    });
  }
}
function renderRosterSelectors() {
  const grid = $("shared-roster-grid");
  const stageCards = $("stage-cards");
  grid.innerHTML = "";
  stageCards.innerHTML = "";
  const isOn = isOnlineActive();
  FIGHTERS.forEach((f) => {
    const isP1 = f.id === p1Id;
    const isP2 = gameMode !== "story" && f.id === p2Id;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "roster-card" + (isP1 && isP2 ? " active-both" : isP1 ? " active-p1" : isP2 ? " active-p2" : "");
    const badges = document.createElement("div");
    badges.className = "pick-badges";
    if (isP1) {
      const t1 = document.createElement("span");
      t1.className = "pick-tok p1";
      t1.textContent = isOn ? "H/P1" : "P1";
      badges.appendChild(t1);
    }
     if (isP2) {
      const t2 = document.createElement("span");
      t2.className = "pick-tok p2" + (isOn && !guestConfirmed ? " pre" : "");
      t2.textContent = isOn ? (guestConfirmed ? "P2 ✓" : "P2 ?") : "P2";
      badges.appendChild(t2);
    }
    const cv = document.createElement("canvas");
    cv.width = 120;
    cv.height = 160;
    drawAmericanoPortrait(cv.getContext("2d"), f, cv.width, cv.height, 0, { side: 1 });
    const nm = document.createElement("div");
    nm.className = "fc-name";
    nm.textContent = f.shortName;
    const hp = document.createElement("div");
    hp.className = "fc-hp";
    hp.textContent = `${f.maxHp} HP`;
    b.append(badges, cv, nm, hp);
    b.onclick = () => {
      if (!selectRevealed) { triggerSelectReveal(); return; }
      sfxUiClick();
      if (isOn) {
        if (localIsHost) {
          p1Id = f.id;
          p1Confirmed = false;
          previewAnim.p1 = { id: f.id, walkP: 0, warmT: 2.4, warmType: 0, warmDur: 0 };
        } else {
          p2Id = f.id;
          p2Confirmed = false;
          guestConfirmed = false;
          previewAnim.p2 = { id: f.id, walkP: 0, warmT: 2.6, warmType: 1, warmDur: 0 };
        }
        sendLobbySync();
      } else if (gameMode === "story") {
        p1Id = f.id;
        p1Confirmed = false;
        previewAnim.p1 = { id: f.id, walkP: 0, warmT: 2.4, warmType: 0, warmDur: 0 };
      } else if (activeSlotKey() === "p1") {
        p1Id = f.id;
        p1Confirmed = false;
        previewAnim.p1 = { id: f.id, walkP: 0, warmT: 2.4, warmType: 0, warmDur: 0 };
      } else {
        p2Id = f.id;
        p2Confirmed = false;
        previewAnim.p2 = { id: f.id, walkP: 0, warmT: 2.6, warmType: 1, warmDur: 0 };
      }
      enforceMirrorColorRule();
      renderRosterSelectors();
      updateOnlineUI();
    };
    grid.appendChild(b);
  });
  // Stage voting cards!
  const canAdjustSliders = !isOn || localIsHost;
  STAGES.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
     const hVoted = isOn ? hostStageVote === s.id : stageId === s.id;
    const gVoted = isOn && guestStageVote === s.id;
    b.className = "stage-card" + ((hVoted || gVoted) ? " active-stage" : "");
    const cv = document.createElement("canvas");
    cv.width = 300; cv.height = 68;
    paintStageThumb(cv, s);
    if (isOn && (hVoted || gVoted)) {
      const vb = document.createElement("div");
      vb.className = "stage-vote-badges";
      if (hVoted) {
        const c1 = document.createElement("span");
        c1.className = "vote-chip host"; c1.textContent = "HOST";
        vb.appendChild(c1);
      }
      if (gVoted) {
        const c2 = document.createElement("span");
        c2.className = "vote-chip guest"; c2.textContent = "INVITADO";
        vb.appendChild(c2);
      }
      b.appendChild(vb);
    }
        const lb = document.createElement("span");
    lb.textContent = s.name;
    b.append(cv, lb);
    b.onclick = () => {
      sfxUiClick();
      if (isOn) {
        if (localIsHost) hostStageVote = s.id;
        else guestStageVote = s.id;
        net.send({ type: "stage_vote", role: localIsHost ? "host" : "guest", stageId: s.id });
      } else {
        stageId = s.id;
        hostStageVote = s.id;
      }
      renderRosterSelectors();
      updateOnlineUI();
    };
    stageCards.appendChild(b);
  });
    $("punch-limit-slider").disabled = !canAdjustSliders;
  $("kick-limit-slider").disabled = !canAdjustSliders;
  $("guard-limit-slider").disabled = !canAdjustSliders;
  document.querySelectorAll("[data-budget]").forEach((btn) => { btn.disabled = !canAdjustSliders; });
  const [f1, f2] = getEffectiveFighters();
  const st = STAGES.find((x) => x.id === (isOn ? hostStageVote : stageId)) || STAGES[0];
  $("prev-p1-name").textContent = f1 ? f1.name : "Sin elegir";
  $("prev-p1-ult").textContent = f1 ? `Ulti: ${f1.ultName} · HP ${f1.maxHp}` : (selectRevealed ? "Preselecciona un dios" : "Pulsa una tecla");
  $("prev-p1-badge").textContent = f1 ? (f1.playerBadge || "P1") : "P1";
  $("prev-p2-name").textContent = gameMode === "story" ? "Escalera Historia (Jefe: Ignis)" : (f2 ? f2.name : "Sin elegir");
  $("prev-p2-ult").textContent = gameMode === "story"
    ? `${FIGHTERS.length - 1} combates · Jefe final más fuerte`
    : (f2 ? `Ulti: ${f2.ultName} · HP ${f2.maxHp}` : "—");
  $("prev-p2-badge").textContent = gameMode === "story" ? "JEFE" : (f2 ? (f2.playerBadge || "P2") : "P2");
  const n1 = f1 ? f1.shortName : "P1";
  const n2 = gameMode === "story" ? "Escalera" : (f2 ? f2.shortName : "P2");
  $("vs-summary").innerHTML = `<strong style="color:#fff6df">${n1}</strong> <span style="color:var(--gold)">VS</span> <strong style="color:#fca5a5">${n2}</strong> · Arena: <em>${isOn ? "Votación aleatoria" : st.name}</em> · <strong>${punchLimit}P / ${kickLimit}K / ${guardLimit}🛡</strong>`;
  updateOnlineUI();
  }



                                                    // ---- CANVAS SETUP ----
function getGfx() {
  return GRAPHICS_PRESETS[gfxQuality] || GRAPHICS_PRESETS.medium;
}
function setupCanvasDPR(canvasEl, logicalW, logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, getGfx().dprCap);
  const pxW = Math.round(logicalW * dpr);
  const pxH = Math.round(logicalH * dpr);
  if (canvasEl.width !== pxW || canvasEl.height !== pxH) {
    canvasEl.width = pxW; canvasEl.height = pxH;
  }
  const c = canvasEl.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return c;
}

                                                    // ---- FIGHT STATE ----
let state = null;
let introSeq = null;
let actionSeq = null;
let activeUlt = null;
let banner = null;
let stageDamage = createStageDamage();
let particles = [];
let armorPieces = [];
let shockwaves = [];
let smearArcs = [];
let floatingTexts = [];
let ghosts = [];
let tick = 0;
let hitstopTimer = 0;
let timeScale = 1;
let screenFlash = null;
let letterbox = 0;
let cam = { zoom: 1, x: WORLD_W / 2, y: H / 2, shake: 0 };
let lastTime = performance.now();
let fpsAccum = 0, fpsFrames = 0;


                                          // Live combo buffer (pure P/K + SP toggle) & 10s turn timer
let comboBuffer = [];
let comboSpBoost = false;
let comboTimer = 0;
let counterWindow = 0; // real-time Parry counter-combo window
let lastComboSig = "";
const COMBO_WINDOW = 1.35;
let turnTimer = TURN_TIME_LIMIT;
let lastTimerSec = TURN_TIME_LIMIT;
function resetTurnTimer() {
  turnTimer = TURN_TIME_LIMIT;
  lastTimerSec = TURN_TIME_LIMIT;
  updateTurnTimerUI();
}
function updateTurnTimerUI() {
  if (!ui.turnTimerVal) return;
  const active = state && (state.turn === "p1" || state.turn === "p2") && !(introSeq && introSeq.active) && !activeUlt && !actionSeq;
  const sec = Math.max(0, Math.ceil(turnTimer));
  ui.turnTimerVal.textContent = `${sec}s`;
  ui.turnTimerVal.classList.toggle("urgent", active && sec <= 3);
  ui.turnTimerVal.classList.toggle("dim", !active);
}
function showUltDialogue(speaker, text, color = "#facc15") {
  if (!ui.ultDialogueBox) return;
  ui.ultDlgSpeaker.textContent = speaker;
  ui.ultDlgSpeaker.style.color = color;
  ui.ultDlgText.textContent = text;
  ui.ultDialogueBox.style.borderColor = color;
  ui.ultDialogueBox.classList.remove("hidden");
}
function hideUltDialogue() {
  if (!ui.ultDialogueBox) return;
  ui.ultDialogueBox.classList.add("hidden");
}
function createFighterState(template, side, isAI = false, saved = {}) {
  const styled = applyCosmeticsToFighter(template, saved.cosmetics || null);
  const diff = DIFFICULTY[getEffectiveDiff()];
  const scaleStats = isAI && !isOnlineActive();
  const tierScale = (scaleStats && gameMode === "story" && activeStoryNode) ? (1 + (activeStoryNode.tier || 0) * 0.08) : 1;
  const maxHp = scaleStats ? Math.round(styled.maxHp * diff.aiHpMult * tierScale) : styled.maxHp;
  const startX = saved.x !== undefined ? saved.x : (side === 1 ? P1_HOME : P2_HOME);
  const idlePose = getIdlePose(styled.style);
  const aiExtraP = scaleStats ? (diff.aiExtraPunches || 0) : 0;
  const aiExtraK = scaleStats ? (diff.aiExtraKicks || 0) : 0;
  return {
      ...styled,
    maxHp,
    lightDmg: scaleStats ? Math.round(styled.lightDmg * diff.aiDmgMult * tierScale) : styled.lightDmg,
    kickDmg: scaleStats ? Math.round(styled.kickDmg * diff.aiDmgMult * tierScale) : styled.kickDmg,
    comboDmg: scaleStats ? Math.round(styled.comboDmg * diff.aiDmgMult * tierScale) : styled.comboDmg,
    heavyDmg: scaleStats ? Math.round(styled.heavyDmg * diff.aiDmgMult * tierScale) : styled.heavyDmg,
    side,
    x: startX,
    y: GROUND_Y,
    vx: 0, vy: 0,
    hp: maxHp,
    sp: saved.sp || 0,
    armorIntegrity: saved.armor !== undefined ? saved.armor : 100,
    armorParts: saved.armorParts ? { ...saved.armorParts } : createDefaultArmorParts(),
    punchesLeft: (saved.punches !== undefined ? saved.punches : punchLimit) + aiExtraP,
    kicksLeft: (saved.kicks !== undefined ? saved.kicks : kickLimit) + aiExtraK,
    guardsLeft: saved.guards !== undefined ? saved.guards : guardLimit,
    guarding: false,
    parrying: false,
    provoked: false,
    turnedBack: false,
    defeated: false,
    inRage: false,
    rageFlashTimer: 0,
      flash: 0,
    hitstun: 0,
    scaleOverride: 1,
    frozen: false,
    frozenCracked: false,
    burning: false,
    wipingBlood: false,
    pendingCounter: false,
    isCounterAttacking: false,
    idlePose,
    pose: clonePose(idlePose),
    targetPose: idlePose
  };
}
function triggerBanner(text, sub = "", color = "#facc15", duration = 1.3) {
  banner = { text, sub, color, life: duration, maxLife: duration };
}
function addFloatingText(x, y, text, color = "#fde047", big = false) {
  if (floatingTexts.length >= 10) floatingTexts.shift();
  const nearby = floatingTexts.filter((ft) => Math.abs(ft.x - x) < 130 && ft.life > 0.45).length;
  floatingTexts.push({ x: x + (nearby % 2 ? 28 : -28) * (nearby > 0 ? 1 : 0), y: y - nearby * 34, text, color, life: 1.0, vy: big ? -1.1 : -1.45, big });
}
function spawnSparks(x, y, color, count = 12, speed = 7, big = false) {
  const gfx = getGfx();
  shockwaves.push({ x, y, r: 8, maxR: big ? 115 : 58, color, life: 1.0, lw: big ? 6.5 : 3.8 });
  if (shockwaves.length > 6) shockwaves.shift();
  const actual = Math.max(2, Math.round(count * gfx.sparkScale));
  for (let i = 0; i < actual; i++) {
     const a = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random()) * speed;
    particles.push({
      x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - (big ? 2.2 : 1.0),
      size: big ? 2.8 + Math.random() * 3.8 : 2.0 + Math.random() * 2.6,
      color: i % 3 === 0 ? "#ffffff" : color,
      life: 0.65 + Math.random() * 0.35, gravity: 0.22
    });
  }
  while (particles.length > gfx.maxParticles) particles.shift();
}
function spawnDust(x, y, dir = 1, count = 5) {
  const gfx = getGfx();
  for (let i = 0; i < Math.max(2, Math.round(count * gfx.sparkScale)); i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 24, y: y - 4 - Math.random() * 5,
      vx: -dir * (1 + Math.random() * 2.4), vy: -0.5 - Math.random() * 1.5,
      size: 5 + Math.random() * 6, color: "rgba(214,202,188,0.5)",
      life: 0.52 + Math.random() * 0.25, gravity: -0.02, smoke: true
    });
  }
  while (particles.length > gfx.maxParticles) particles.shift();
}
function spawnSmear(x, y, dir, color, r = 68, aStart = -1.2, aEnd = 0.8) {
  smearArcs.push({ x, y, dir, color, r, aStart, aEnd, life: 1.0 });
  while (smearArcs.length > getGfx().maxSmears) smearArcs.shift();
}
function spawnGhost(f) {
  ghosts.push({ f: { ...f, pose: clonePose(f.pose) }, x: f.x, y: f.y, alpha: 0.45 });
  while (ghosts.length > getGfx().maxGhosts) ghosts.shift();
}
function applyArmorDamage(defender, amount) {
  // Slow, deliberate 6-piece armor destruction (pauldrons, chest, pants, knees, shins, helmet)
  if (!defender.armorParts) defender.armorParts = createDefaultArmorParts();
  const intact = ARMOR_PART_KEYS.filter((k) => defender.armorParts[k] > 0);
  if (intact.length === 0) return;
  const scaled = Math.max(1, amount * 1.15);
  // Pick a weighted intact piece (outer pieces like pauldrons/chest/shins take hits first, helmet last)
  const targetPart = intact[Math.floor(Math.random() * intact.length)];
  const prev = defender.armorParts[targetPart];
  defender.armorParts[targetPart] = Math.max(0, prev - scaled);
  const avg = Math.round(ARMOR_PART_KEYS.reduce((acc, k) => acc + defender.armorParts[k], 0) / ARMOR_PART_KEYS.length);
  defender.armorIntegrity = avg;
  if (defender === state.p1) { state.p1Armor = avg; state.p1ArmorParts = { ...defender.armorParts }; }
  if (defender === state.p2) { state.p2Armor = avg; state.p2ArmorParts = { ...defender.armorParts }; }
  if (prev > 0 && defender.armorParts[targetPart] <= 0) {
    sfxArmorBreak();
    armorPieces.push(createArmorPartDrop(defender, targetPart));
    while (armorPieces.length > 6) armorPieces.shift();
    cam.shake = Math.max(cam.shake, 10);
    const labelMap = { pauldrons: "¡HOMBRERA!", chest: "¡PETO!", pants: "¡PANTALÓN!", knees: "¡RODILLERA!", shins: "¡PANTORRILLA!", helmet: "¡CASCO!" };
    addFloatingText(defender.x, defender.y - 165, labelMap[targetPart] || "¡ARMADURA!", "#fde68a", false);
  }
}
function checkAndApplyRage(f) {
  if (!f || f.defeated || f.hp <= 0) return;
  const pct = f.hp / f.maxHp;
  if (pct < RAGE_THRESHOLD && !f.inRage) {
    f.inRage = true;
    f.rageFlashTimer = 1.6;
    const isAgent = f.style === "agent";
    addFloatingText(f.x, f.y - 165, isAgent ? "MODO SILENCIO +45%" : "¡FURIA +45%!", isAgent ? "#e2e8f0" : f.glowColor, !isAgent);
    if (!isAgent) spawnSparks(f.x, f.y - 90, f.glowColor, 16, 8, true);
  }
}
function updateFacingSides() {
  if (!state) return;
  if (state.p1.x <= state.p2.x) {
    state.p1.side = 1;
    state.p2.side = -1;
  } else {
    state.p1.side = -1;
    state.p2.side = 1;
  }
  }


                                               // ---- INTRO SEQUENCE ----
function updateIntroUI() {
  if (!introSeq || !introSeq.active || introSeq.phase !== "dialogue") {
    ui.storyIntroBox.classList.add("hidden");
    return;
  }
  const [speaker, fullText] = introSeq.lines[introSeq.lineIdx] || ["", ""];
  ui.introSpeaker.textContent = speaker;
  ui.introLine.textContent = `"${fullText.slice(0, introSeq.typedChars)}"`;
  ui.storyIntroBox.classList.remove("hidden");
}
function startIntroSequence(p1, p2, presetLines = null) {
  const lines = presetLines || getStoryDialogue(p1, p2);
  p1.x = P1_HOME - 380;
  p2.x = P2_HOME + 380;
  p1.targetPose = POSES.walk;
  p2.targetPose = POSES.walk;
introSeq = { active: true, phase: "pan", t: 0, lines, lineIdx: 0, typedChars: 0, typeTimer: 0 };
  state.turn = "animating";
  ui.hudOverlay.classList.add("dimmed");
  syncUI();
  updateIntroUI();
}
function finishIntroSequence() {
  if (!introSeq) return;
  introSeq.active = false;
  introSeq.phase = "done";
  if (state) {
    state.p1.x = P1_HOME;
    state.p2.x = P2_HOME;
    updateFacingSides();
    state.p1.targetPose = state.p1.idlePose;
    state.p2.targetPose = state.p2.idlePose;
  }
  ui.storyIntroBox.classList.add("hidden");
  ui.hudOverlay.classList.remove("dimmed");
  cam.zoom = 1;
  cam.x = WORLD_W / 2;
   cam.y = H / 2;
  sfxRoundStart();
  triggerBanner(`RONDA ${state.round}`, "¡A PELEAR!", "#facc15", 1.2);
  schedule(() => {
    if (state && state.turn === "animating") {
      state.turn = "p1";
      resetTurnTimer();
      syncUI();
    }
  }, 600);
}


                                            // ---- MATCH & ROUND LIFECYCLE ----
function initMatch(resetStory = true, presetDialogue = null, stageNote = "") {
  clearAllTimers();
  pmHostVote = null;
  pmGuestVote = null;
  let f1 = FIGHTERS.find((f) => f.id === p1Id) || FIGHTERS[0];
  let f2 = FIGHTERS.find((f) => f.id === p2Id) || FIGHTERS[5];
  let extraEnemyTemplates = [];
  let isStoryFiller = false;
  let isStoryGolemBoss = false;
  ui.btnNext.classList.add("hidden");
  if (gameMode === "story") {
    const node = activeStoryNode || STORY_MAP_NODES[0];
    activeStoryNode = node;
    // Protagonist is ALWAYS Voltaris (real Dios del Rayo — normal head & lightning armor!)
    const baseHero = FIGHTERS.find((f) => f.id === "voltaris") || FIGHTERS[4];
    const arm = getEquippedArmorObj();
    const skillSp = hasStorySkill("paso_relampago") ? 15 : 0;
    const skillDmg = hasStorySkill("chispa_mortal") ? 1.12 : 1.0;
    const skillSpec = hasStorySkill("tormenta_ascendente") ? 1.18 : 1.0;
    const effDiff = getEffectiveDiff();
    const pDmgMult = (DIFFICULTY[effDiff] && DIFFICULTY[effDiff].playerDmgMult) || 1.0;
    const heroUlt = Math.max(24, Math.round(baseHero.heavyDmg * arm.dmgMult * skillSpec * pDmgMult));
    f1 = {
      ...baseHero,
      ...arm.override,
      name: `Voltaris · ${arm.shortName}`,
      shortName: "Voltaris",
      maxHp: baseHero.maxHp + arm.hpBonus,
      lightDmg: Math.max(3, Math.round(baseHero.lightDmg * arm.dmgMult * skillDmg * pDmgMult)),
      kickDmg: Math.max(5, Math.round(baseHero.kickDmg * arm.dmgMult * skillDmg * pDmgMult)),
      comboDmg: Math.min(Math.round(heroUlt * 0.64), Math.max(12, Math.round(baseHero.comboDmg * arm.dmgMult * skillSpec * pDmgMult))),
      heavyDmg: heroUlt,
      capeStyle: arm.cape,
      auraStyle: arm.aura,
      storyDefMult: arm.defMult,
      storyStartSp: arm.spStart + skillSp,
      storyExtraGuards: (hasStorySkill("paso_relampago") ? 1 : 0) + ((storySave && storySave.golemBonusUnlocked) ? 1 : 0)
    };
    const clearTier = Math.min(3, getNodeClearCount(node.id) + 1);
    if (node.enemies && node.enemies.length > 0) {
      isStoryFiller = true;
      isStoryGolemBoss = node.enemies.length === 1 && node.enemies[0] === "golem";
      const baseE = STORY_ENEMIES[node.enemies[0]] || STORY_ENEMIES.guardia;
      const repHpMult = clearTier === 3 ? 1.42 : (clearTier === 2 ? 1.22 : 1.0);
      const repDmgMult = clearTier === 3 ? 1.22 : (clearTier === 2 ? 1.12 : 1.0);
      f2 = {
        ...baseE,
        maxHp: Math.round(baseE.maxHp * repHpMult),
        lightDmg: Math.round(baseE.lightDmg * repDmgMult),
        kickDmg: Math.round(baseE.kickDmg * repDmgMult),
        comboDmg: Math.round(baseE.comboDmg * repDmgMult),
        heavyDmg: Math.round(baseE.heavyDmg * repDmgMult),
        reviveOnce: clearTier >= 3
      };
      extraEnemyTemplates = node.enemies.slice(1).map((k) => {
        const t = STORY_ENEMIES[k];
        if (!t) return null;
        return {
          ...t,
          maxHp: Math.round(t.maxHp * repHpMult),
          lightDmg: Math.round(t.lightDmg * repDmgMult),
          kickDmg: Math.round(t.kickDmg * repDmgMult),
          comboDmg: Math.round(t.comboDmg * repDmgMult),
          heavyDmg: Math.round(t.heavyDmg * repDmgMult)
        };
      }).filter(Boolean);
      // On Replay Tier II+, lone non-golem enemies call a companion!
      if (clearTier >= 2 && extraEnemyTemplates.length === 0 && !isStoryGolemBoss && !node.iceAmbush) {
        extraEnemyTemplates.push({ ...STORY_ENEMIES.guardia, maxHp: Math.round(STORY_ENEMIES.guardia.maxHp * 0.9) });
      }
    } else {
      const baseBoss = FIGHTERS.find((f) => f.id === (node.bossFighterId || "solarius")) || FIGHTERS[1];
      f2 = {
        ...baseBoss,
        maxHp: Math.round(baseBoss.maxHp * 1.25 * (clearTier >= 2 ? 1.15 : 1)),
        lightDmg: Math.round(baseBoss.lightDmg * 1.12),
        kickDmg: Math.round(baseBoss.kickDmg * 1.12),
        comboDmg: Math.round(baseBoss.comboDmg * 1.15),
        heavyDmg: Math.round(baseBoss.heavyDmg * 1.18),
        reviveOnce: clearTier >= 3
      };
    }
    ui.storyIndicator.classList.remove("hidden");
    ui.storyIndicator.textContent = isStoryGolemBoss
      ? `${node.title} · Jefe Golem`
      : isStoryFiller
        ? `${node.title} · ${1 + extraEnemyTemplates.length} Enemigo${extraEnemyTemplates.length > 0 ? "s" : ""}${clearTier > 1 ? ` · Nv.${clearTier}` : ""}`
        : `JEFE FINAL · ${f2.name}`;
  } else {
    ui.storyIndicator.classList.add("hidden");
  }
  const c1 = gameMode === "story"
    ? { tint: "default", aura: f1.auraStyle || "classic", cape: f1.capeStyle || "short", badge: "RAYO" }
    : (isOnlineActive() ? (localIsHost ? myCosmetics : remoteCosmetics) : myCosmetics);
  const c2 = isOnlineActive()
    ? (localIsHost ? remoteCosmetics : myCosmetics)
    : (gameMode === "story" ? { tint: "default", aura: "classic", cape: f2.capeStyle || "short", badge: isStoryFiller ? "ENEMIGO" : "DIOS" } : p2LocalCosmetics);
  const st = STAGES.find((s) => s.id === stageId) || STAGES[0];
  ui.stageLabel.textContent = `Arena: ${st.name}${stageNote ? ` (${stageNote})` : ""}`;
  ui.budgetLabel.textContent = `👊${punchLimit} · 🦵${kickLimit} · 🛡${guardLimit} · ⏱${TURN_TIME_LIMIT}s`;
  startAmbience(stageId);
  stageDamage = createStageDamage();
  voidAbsorbed = false;
  provokesThisTurn = 0;
  provokeZoom = null;
  lastRoundWinnerKey = "p1";
  armorPieces = [];
  const p1Saved = gameMode === "story"
    ? { cosmetics: c1, sp: f1.storyStartSp || 0, guards: guardLimit + (f1.storyExtraGuards || 0), armor: 100 }
    : { cosmetics: c1 };
  const p1State = createFighterState(f1, 1, false, p1Saved);
  if (gameMode === "story") {
    p1State.isUnarmored = false;
    p1State.storyDefMult = f1.storyDefMult || 1;
  }
  const extraEnemies = extraEnemyTemplates.map((tpl, idx) =>
    createFighterState(tpl, -1, true, { cosmetics: c2, x: P2_HOME + 94 * (idx + 1) })
  );
  const p2State = createFighterState(f2, -1, !isOnlineActive(), { cosmetics: c2 });
  if (f2.reviveOnce) { p2State.reviveOnce = true; p2State.hasRevived = false; }
  state = {
    p1: p1State,
    p2: p2State,
    extraEnemies,
    isStoryFiller,
    isStoryGolemBoss,
    golemEnraged: false,
    golemCarryP1Hp: null,
    p1Armor: p1State.armorIntegrity,
    p2Armor: 100,
    p1ArmorParts: createDefaultArmorParts(),
    p2ArmorParts: createDefaultArmorParts(),
    p1Wins: 0,
    p2Wins: 0,
    round: 1,
    turn: "animating",
    winner: null,
    matchOver: false
  };
  particles = []; shockwaves = []; smearArcs = []; floatingTexts = []; ghosts = [];
  screenFlash = null; hitstopTimer = 0; timeScale = 1;
  cam = { zoom: 1.08, x: WORLD_W / 2, y: 230, shake: 0 };
  resetTurnTimer();
  ui.combatLog.textContent = isStoryFiller
    ? `¡${activeStoryNode.title}! Enfrentas a ${1 + extraEnemies.length} enemigo${extraEnemies.length > 0 ? "s" : ""}.`
    : `¡Nuevo combate! ${punchLimit}P / ${kickLimit}K / ${guardLimit}🛡 · ${TURN_TIME_LIMIT}s por turno · ${stageNote || st.name}`;
  startIntroSequence(state.p1, state.p2, presetDialogue);
}
function startNextRound() {
  state.round++;
  let f1T = FIGHTERS.find((f) => f.id === state.p1.id) || FIGHTERS[4];
  let f2T = (gameMode === "story" && state.isStoryFiller)
    ? (STORY_ENEMIES[(activeStoryNode && activeStoryNode.enemies[0]) || "golem"] || STORY_ENEMIES.golem)
    : (FIGHTERS.find((f) => f.id === state.p2.id) || FIGHTERS[1]);
  let c1 = isOnlineActive() ? (localIsHost ? myCosmetics : remoteCosmetics) : myCosmetics;
  const c2 = isOnlineActive() ? (localIsHost ? remoteCosmetics : myCosmetics) : (gameMode === "story" ? { tint: "default", aura: "classic", cape: f2T.capeStyle || "none", badge: state.isStoryGolemBoss ? "TITÁN" : "DIOS" } : p2LocalCosmetics);
  const triggerGolemPhase2 = !!(gameMode === "story" && state.isStoryGolemBoss && state.p1Wins >= 1 && !state.golemEnraged);
  if (gameMode === "story") {
    const baseHero = FIGHTERS.find((f) => f.id === "voltaris") || FIGHTERS[4];
    const arm = getEquippedArmorObj();
    const skillDmg = hasStorySkill("chispa_mortal") ? 1.15 : 1.0;
    const skillSpec = hasStorySkill("tormenta_ascendente") ? 1.25 : 1.0;
    f1T = {
      ...baseHero,
      ...arm.override,
      name: `Voltaris · ${arm.shortName}`,
      shortName: "Voltaris",
      maxHp: baseHero.maxHp + arm.hpBonus,
      lightDmg: Math.max(4, Math.round(baseHero.lightDmg * arm.dmgMult * skillDmg)),
      kickDmg: Math.max(6, Math.round(baseHero.kickDmg * arm.dmgMult * skillDmg)),
      comboDmg: Math.max(14, Math.round(baseHero.comboDmg * arm.dmgMult * skillSpec)),
      heavyDmg: Math.max(26, Math.round(baseHero.heavyDmg * arm.dmgMult * skillSpec)),
      capeStyle: arm.cape,
      auraStyle: arm.aura,
      storyDefMult: arm.defMult
    };
    c1 = { tint: "default", aura: f1T.auraStyle || "classic", cape: f1T.capeStyle || "short", badge: "RAYO" };
  }
  if (triggerGolemPhase2) {
    state.golemEnraged = true;
    f2T = {
      ...f2T,
      name: "Golem Gigante de Basalto",
      shortName: "Golem Gigante",
      maxHp: Math.round(f2T.maxHp * 1.15),
      lightDmg: Math.round(f2T.lightDmg * 1.3),
      kickDmg: Math.round(f2T.kickDmg * 1.3),
      comboDmg: Math.round(f2T.comboDmg * 1.3),
      heavyDmg: Math.round(f2T.heavyDmg * 1.3)
    };
  }
  state.p1 = createFighterState(f1T, 1, false, {
    cosmetics: c1, armor: state.p1Armor, armorParts: state.p1ArmorParts, punches: state.p1.punchesLeft, kicks: state.p1.kicksLeft,
    guards: state.p1.guardsLeft
  });
  if (gameMode === "story") {
    state.p1.isUnarmored = false;
    state.p1.storyDefMult = f1T.storyDefMult || 1;
    // Keep the SAME player HP between rounds when fighting the Golem!
    if (state.isStoryGolemBoss && state.golemCarryP1Hp !== null) {
      state.p1.hp = Math.max(1, Math.min(state.p1.maxHp, state.golemCarryP1Hp));
    }
  }
  state.p2 = createFighterState(f2T, -1, !isOnlineActive(), {
    cosmetics: c2, armor: state.p2Armor, armorParts: state.p2ArmorParts, punches: state.p2.punchesLeft, kicks: state.p2.kicksLeft,
    guards: state.p2.guardsLeft
  });
  if (state.golemEnraged && state.isStoryGolemBoss) {
    state.p2.scaleOverride = 1.92;
    state.p2.wideBody = true;
    state.p2.inRage = true;
    state.p2.isGiantGolemPhase2 = true;
    storyCamZoomOverride = 0.70;
  }
  state.turn = "animating";
  state.winner = null;
  activeUlt = null; actionSeq = null;
  hideUltDialogue();
  comboBuffer = []; comboSpBoost = false; comboTimer = 0; counterWindow = 0; lastComboSig = "";
  particles = []; shockwaves = []; smearArcs = []; ghosts = [];
  timeScale = 1; screenFlash = null;
  cam = { zoom: triggerGolemPhase2 ? 0.96 : 1, x: WORLD_W / 2, y: H / 2, shake: 0 };
  ui.comboBar.classList.add("hidden");

  sfxRoundStart();
  if (triggerGolemPhase2) {
    // Extended cinematic: Voltaris walks slowly away giving his back, 3s "LAS ROCAS SE MUEVEN...", rocks stack, 2x Golem shouts "HUMANOS!!!!"
    showCinemaBars(true);
    state.p2.defeated = true;
    state.p2.targetPose = POSES.ko;
    state.p1.turnedBack = true;
    state.p1.vx = -1.6;
    showUltDialogue("...", "LAS ROCAS SE MUEVEN...");
    triggerBanner("LAS ROCAS SE MUEVEN...", "NO LE DES LA ESPALDA...", "#f59e0b", 3.0);
    ui.combatLog.textContent = "Las rocas del suelo empiezan a moverse una sobre otra...";
    golemRisingRocks = Array.from({ length: 18 }, (_, i) => ({
      x: state.p2.x + (Math.random() - 0.5) * 190,
      y: GROUND_Y + 10 + Math.random() * 14,
      tx: state.p2.x + (Math.random() - 0.5) * 72,
      ty: GROUND_Y - 22 - i * 11,
      s: 14 + Math.random() * 16,
      rot: Math.random() * Math.PI,
      progress: 0
    }));
    schedule(() => {
      if (!state || state.matchOver) return;
      state.p1.vx = 0;
      state.p1.turnedBack = false;
      state.p2.defeated = false;
      state.p2.targetPose = state.p2.idlePose;
      golemRisingRocks = [];
      cam.shake = 28;
      screenFlash = { color: "#f59e0b", alpha: 0.52 };
      sfxColossusGrow();
      addStageImpact(stageDamage, stageId, state.p2.x, 2.2, GROUND_Y, getGfx().maxDebris);
      spawnSparks(state.p2.x, state.p2.y - 110, "#fbbf24", 32, 10, true);
      showUltDialogue("Golem Gigante", "HUMANOS!!!!");
      addFloatingText(state.p2.x, state.p2.y - 250, "HUMANOS!!!!", "#fde047", true);
      triggerBanner("¡GOLEM GIGANTE!", "HUMANOS!!!!", "#ef4444", 1.8);
      ui.combatLog.textContent = `¡El Golem se rearma al doble de su tamaño! Tu HP sigue en ${state.p1.hp}/${state.p1.maxHp}.`;
      syncUI();
    }, 3000);
  } else {
    const isFinal = state.p1Wins === 1 && state.p2Wins === 1;
    triggerBanner(isFinal ? "RONDA FINAL" : `RONDA ${state.round}`, "¡PELEEN!", isFinal ? "#ef4444" : "#facc15", 1.25);
  }
  resetTurnTimer();
  syncUI();
  schedule(() => {
    hideUltDialogue();
    showCinemaBars(false);
    if (activeScreen === "fight" && state && !state.matchOver && state.turn === "animating") {
      provokesThisTurn = 0;
      state.turn = lastRoundWinnerKey || "p1";
      resetTurnTimer();
      syncUI();
      if (!isOnlineActive() && state.turn === "p2") schedule(executeEnemyTurn, 480);
    }
  }, triggerGolemPhase2 ? 4900 : 900);
}
                                                  // ---- HUD & COMBO BAR ----
function renderDots(el, count) {
  el.querySelectorAll(".dot").forEach((d, idx) => d.classList.toggle("won", idx < count));
}
function updateComboBarUI() {
  const myKey = mySideKey();
  const active = state && (comboBuffer.length > 0 || counterWindow > 0) && state.turn === myKey;
  if (!active) {
    if (!ui.comboBar.classList.contains("hidden")) ui.comboBar.classList.add("hidden");
    lastComboSig = "";
    return;
  }
  ui.comboBar.classList.remove("hidden");
  const sig = `${comboBuffer.join("")}|${comboSpBoost ? "SP" : ""}|${counterWindow > 0 ? "CT" : ""}`;
  if (sig !== lastComboSig) {
    lastComboSig = sig;
    const me = state[myKey];
    const parts = comboBuffer.map((k) => {
      if (k === "P") return `<span class="combo-pip punch">👊 P</span>`;
      return `<span class="combo-pip kick">🦵 K</span>`;
    });
     if (comboSpBoost) parts.push(`<span class="combo-pip sp">⚡ +SP</span>`);
    ui.comboSeq.innerHTML = parts.length ? parts.join('<span class="combo-arrow">›</span>') : `<span class="combo-pip empty">¡TIRA TU COMBO!</span>`;
    const match = me.combos && me.combos[comboBuffer.join("")];
    const prefix = counterWindow > 0 ? "⚡ CONTRAATAQUE · " : "";
    ui.comboName.textContent = match
      ? `${prefix}${match.name}${comboSpBoost ? " (POTENCIADO +45%)" : ""}`
      : `${prefix}Pulsa [Enter] para lanzar o encadena más golpes`;
  }
  const denom = counterWindow > 0 ? 3.5 : COMBO_WINDOW;
  const val = counterWindow > 0 ? counterWindow : comboTimer;
  ui.comboTimerFill.style.width = `${Math.max(0, Math.min(100, (val / denom) * 100))}%`;
}
function updateHpRageClasses(f, frameEl, tagEl) {
  const allRage = ["rage-fire", "rage-sun", "rage-ice", "rage-wind", "rage-lightning", "rage-titan", "rage-earth", "rage-void", "rage-agent"];
  if (f.inRage && f.hp > 0) {
    if (!frameEl.classList.contains(f.rageClass)) {
      frameEl.classList.remove(...allRage);
      frameEl.classList.add(f.rageClass);
    }
     tagEl.classList.remove("hidden");
    tagEl.textContent = f.style === "agent" ? "SIGILO +45%" : "FURIA +45%";
  } else {
    frameEl.classList.remove(...allRage);
    tagEl.classList.add("hidden");
  }
}
function syncUI() {
  if (!state) return;
  const { p1, p2, turn, round, p1Wins, p2Wins } = state;
  const myKey = mySideKey();
  const me = state[myKey];
  ui.p1Name.textContent = p1.shortName;
  ui.p2Name.textContent = p2.shortName;
  ui.p1BadgeHud.textContent = p1.playerBadge || "";
  ui.p1BadgeHud.classList.toggle("hidden", !p1.playerBadge);
  ui.p2BadgeHud.textContent = p2.playerBadge || "";
  ui.p2BadgeHud.classList.toggle("hidden", !p2.playerBadge);
    renderDots(ui.p1Dots, p1Wins);
  renderDots(ui.p2Dots, p2Wins);
  ui.roundLabel.textContent = `Ronda ${round} · Primero a 2`;
  ui.centerRoundTxt.textContent = `Ronda ${round}`;
  const p1Pct = Math.max(0, (p1.hp / p1.maxHp) * 100);
  const p2Pct = Math.max(0, (p2.hp / p2.maxHp) * 100);
  ui.p1HpText.textContent = `${Math.max(0, Math.round(p1.hp))} / ${p1.maxHp}`;
  ui.p2HpText.textContent = `${Math.max(0, Math.round(p2.hp))} / ${p2.maxHp}`;
  ui.p1HpBar.style.width = `${p1Pct}%`;
  ui.p2HpBar.style.width = `${p2Pct}%`;
  ui.p1HpTrail.style.width = `${p1Pct}%`;
  ui.p2HpTrail.style.width = `${p2Pct}%`;
  ui.p1HpBar.classList.toggle("danger", p1Pct < 35);
  ui.p2HpBar.classList.toggle("danger", p2Pct < 35);
  updateHpRageClasses(p1, ui.p1HpFrame, ui.p1RageTag);
  updateHpRageClasses(p2, ui.p2HpFrame, ui.p2RageTag);
  ui.p1SpBar.style.width = `${Math.min(100, (p1.sp / MAX_SP) * 100)}%`;
  ui.p2SpBar.style.width = `${Math.min(100, (p2.sp / MAX_SP) * 100)}%`;
  ui.p1SpBar.classList.toggle("ult-ready", p1.sp >= ULT_COST);
  ui.p2SpBar.classList.toggle("ult-ready", p2.sp >= ULT_COST);
  ui.p1SpText.textContent = `${Math.round(p1.sp)} SP`;
  ui.p2SpText.textContent = `${Math.round(p2.sp)} SP`;
    ui.p1AmmoText.textContent = `👊${p1.punchesLeft} 🦵${p1.kicksLeft} 🛡${p1.guardsLeft}`;
  ui.p2AmmoText.textContent = `👊${p2.punchesLeft} 🦵${p2.kicksLeft} 🛡${p2.guardsLeft}`;
  const usedP = comboBuffer.filter((k) => k === "P").length;
  const usedK = comboBuffer.filter((k) => k === "K").length;
  const availP = Math.max(0, me.punchesLeft - usedP);
  const availK = Math.max(0, me.kicksLeft - usedK);
  const availG = Math.max(0, me.guardsLeft);
  ui.countLight.textContent = String(availP);
  ui.countLight.className = "act-count" + (availP === 0 ? " empty" : availP <= 5 ? " low" : "");
  ui.countKick.textContent = String(availK);
  ui.countKick.className = "act-count" + (availK === 0 ? " empty" : availK <= 5 ? " low" : "");
  ui.countGuard.textContent = String(availG);
  ui.countGuard.className = "act-count" + (availG === 0 ? " empty" : availG <= 2 ? " low" : "");
  ui.countParry.textContent = String(availG);
   ui.countParry.className = "act-count" + (availG === 0 ? " empty" : availG <= 2 ? " low" : "");
  ui.btnCombo.classList.toggle("queued-active", comboSpBoost);
  ui.metaLight.textContent = availP > 0 ? `${me.lightDmg} daño` : "AGOTADO";
  ui.metaKick.textContent = availK > 0 ? `${me.kickDmg} daño` : "AGOTADO";
  ui.titleCombo.textContent = comboBuffer.length > 0 ? (comboSpBoost ? "SP ACTIVO ✓" : "+SP al Combo") : me.specialName;
  ui.metaCombo.textContent = comboBuffer.length > 0 ? `${SPECIAL_COMBO_COST} SP · +2 Hits Épicos` : `${SPECIAL_COST} SP · Especial`;
  ui.titleHeavy.textContent = me.ultName;
  ui.metaHeavy.textContent = `${ULT_COST} SP · Ultimate`;
  ui.turnIndicator.className = "center-turn";
  if (turn === "gameover") { ui.turnIndicator.textContent = "K.O."; ui.turnIndicator.classList.add("enemy"); }
  else if (counterWindow > 0 && turn === myKey) { ui.turnIndicator.textContent = "¡CONTRA!"; ui.turnIndicator.classList.add("ult"); }
  else if (turn === myKey) { ui.turnIndicator.textContent = "TU TURNO"; ui.turnIndicator.classList.add("player"); }
  else if (turn === oppSideKey()) { ui.turnIndicator.textContent = isOnlineActive() ? "RIVAL" : "TURNO IA"; ui.turnIndicator.classList.add("enemy"); }
  else { ui.turnIndicator.textContent = activeUlt ? "ULTIMATE" : "ACCIÓN"; ui.turnIndicator.classList.add("ult"); }
    const myTurn = turn === myKey;
  ui.btnLight.disabled = !myTurn || availP <= 0;
  ui.btnKick.disabled = !myTurn || availK <= 0;
  const reqSp = comboBuffer.length > 0 ? SPECIAL_COMBO_COST : SPECIAL_COST;
  ui.btnCombo.disabled = !myTurn || (me.sp < reqSp && !comboSpBoost);
  ui.btnCombo.classList.toggle("ready", myTurn && me.sp >= SPECIAL_COST);
  ui.btnHeavy.disabled = !myTurn || me.sp < ULT_COST || comboBuffer.length > 0;
  ui.btnHeavy.classList.toggle("ready", myTurn && me.sp >= ULT_COST && comboBuffer.length === 0);
  ui.btnGuard.disabled = !myTurn || availG <= 0 || comboBuffer.length > 0;
  ui.btnParry.disabled = !myTurn || availG <= 0 || comboBuffer.length > 0;
  const provLeft = Math.max(0, getStoryProvokeMax() - provokesThisTurn);
  if (ui.countCharge) { ui.countCharge.textContent = String(provLeft); ui.countCharge.className = "act-count" + (provLeft === 0 ? " empty" : provLeft === 1 ? " low" : ""); }
  ui.btnCharge.disabled = !myTurn || comboBuffer.length > 0 || provLeft <= 0;
  // Update minimap markers
  ui.mmP1.style.left = `${((p1.x - 0) / WORLD_W) * 100}%`;
  ui.mmP2.style.left = `${((p2.x - 0) / WORLD_W) * 100}%`;
  updateTurnTimerUI();
  updateComboBarUI();
}
// ---- DAMAGE & RAGE (+45% BELOW 35% HP!) ----
function dealDamage(attacker, defender, rawDmg, spGainDef, opts = {}) {
  const blocked = defender.guarding;
  const parried = defender.parrying;
  const provoked = defender.provoked;
  let mult = 1;
  if (opts.breakGuard && blocked) mult = 0.72;
  else if (blocked) mult = (gameMode === "story" && defender === state.p1 && hasStorySkill("muro_voluntad")) ? 0.25 : 0.35;
  else if (parried) mult = 0.48;
  else if (provoked) mult = 0.9;
  if (defender.storyDefMult && defender.storyDefMult !== 1) mult *= defender.storyDefMult;
  // Elemental Rage bonus (gentler multiplier so damage stays consistent!)
  if (attacker.inRage) mult *= RAGE_DMG_MULT;
  if (attacker.isCounterAttacking) mult *= PARRY_COUNTER_MULT;
  if (opts.damageMult !== undefined) mult *= opts.damageMult;
  let dmg = Math.max(1, Math.round(rawDmg * mult));
  if (opts.isUlt && !blocked && !parried && !opts.partMult) {
    dmg = Math.max(dmg, Math.round(attacker.heavyDmg * 0.88 * (defender.storyDefMult || 1)));
  }
  defender.hp = Math.max(0, defender.hp - dmg);
  if (blocked && gameMode === "story" && defender === state.p1 && hasStorySkill("muro_voluntad") && defender.hp > 0) {
    defender.hp = Math.min(defender.maxHp, defender.hp + 4);
  }
  defender.sp = Math.min(MAX_SP, defender.sp + (blocked ? spGainDef + 4 : spGainDef));
  if (opts.spGainAtt) attacker.sp = Math.min(MAX_SP, attacker.sp + opts.spGainAtt);
  defender.provoked = false;
    defender.flash = opts.isUlt ? 16 : 8;
  defender.hitstun = opts.isUlt ? 26 : 14;
  if (!opts.keepPose) defender.targetPose = opts.launch ? POSES.hitAir : POSES.hit;
  defender.vx = -defender.side * (opts.knockX || 5.2);
  if (opts.launch) defender.vy = -opts.launch;
  hitstopTimer = opts.hitstop || 0.05;
  cam.shake = Math.max(cam.shake, opts.shake || 9);
  if (opts.flashColor) screenFlash = { color: opts.flashColor, alpha: opts.isUlt ? 0.48 : 0.22 };
  applyArmorDamage(defender, (opts.armorDmg || 4) * (blocked ? 0.45 : 1));
  if (opts.stageImpact) {
    const imp = addStageImpact(stageDamage, stageId, defender.x, opts.stageImpact, GROUND_Y, getGfx().maxDebris);
    if (imp && (imp.pillarBroken || opts.stageImpact >= 1.4)) sfxMapBreak(opts.stageImpact);
  }
  checkAndApplyRage(defender);
  const hitX = defender.x;
  const hitY = defender.y - 88;
  if (blocked && !opts.breakGuard) {
    sfxBlocked();
     spawnSparks(hitX - attacker.side * 16, hitY, "#2dd4bf", 10, 6, false);
    addFloatingText(hitX, hitY - 46, `-${dmg} BLOQ`, "#5eead4", false);
  } else if (parried) {
    sfxBlocked();
    spawnSparks(hitX - attacker.side * 16, hitY, "#fde047", 14, 7, true);
    addFloatingText(hitX, hitY - 52, `-${dmg} ¡PARRY!`, "#fde047", true);
  } else {
    if (opts.customSfx) opts.customSfx();
    spawnSparks(hitX, hitY, opts.color || attacker.ultColor, opts.isUlt ? 22 : 12, opts.isUlt ? 10 : 6.5, !!opts.isUlt);
    addFloatingText(hitX, hitY - 52, opts.label ? `-${dmg} ${opts.label}` : `-${dmg}`, opts.isUlt ? "#fde047" : (attacker.inRage ? "#fb923c" : "#fff0a8"), !!opts.isUlt || !!opts.big);
  }
  if (parried && defender.hp > 0 && !opts.isCounter) {
    defender.pendingCounter = true;
    defender.parrying = false;
  }
  syncUI();
  return dmg;
}
// ---- POST-MATCH VOTING & NAVIGATION (NO DISCONNECT!) ----
function voteLabel(v) {
  if (v === "rematch") return "Revancha";
  if (v === "chars") return "Personajes";
  if (v === "menu") return "Menú";
  return "Sin votar";
}
function updatePostmatchVotesUI() {
  const isOn = isOnlineActive();
  ui.pmVotesRow.classList.toggle("hidden", !isOn);
  if (isOn) {
    const hLabel = localIsHost ? (playerName || "Host") : remotePlayerName;
    const gLabel = localIsHost ? remotePlayerName : (playerName || "Invitado");
    ui.pmHostVote.textContent = `${hLabel}: ${voteLabel(pmHostVote)}`;
    ui.pmGuestVote.textContent = `${gLabel}: ${voteLabel(pmGuestVote)}`;
  }
}
function handlePostmatchButton(choice) {
  sfxUiClick();
  if (isOnlineActive()) {
    if (localIsHost) {
        pmHostVote = choice;
      const f1 = FIGHTERS.find((x) => x.id === p1Id) || FIGHTERS[0];
      const f2 = FIGHTERS.find((x) => x.id === p2Id) || FIGHTERS[5];
      const lines = choice === "rematch" ? getStoryDialogue(f1, f2) : null;
      net.send({ type: "postmatch_exec", choice, dialogueLines: lines });
      execPostmatchChoice(choice, lines, true);
    } else {
      pmGuestVote = choice;
      net.send({ type: "postmatch_vote", role: "guest", choice });
      updatePostmatchVotesUI();
    }
  } else {
    execPostmatchChoice(choice, null, true);
  }
}
function execPostmatchChoice(choice, presetLines = null) {
  ui.postmatchOverlay.classList.add("hidden");
  if (choice === "rematch") {
    showScreen("fight");
    initMatch(true, presetLines);
  } else if (choice === "chars") {
    clearAllTimers();
    if (gameMode === "story") {
      const wonNode = state && state.p1Wins >= (state.isStoryFiller ? 1 : 2);
      const pendingComic = (wonNode && activeStoryNode && activeStoryNode.comicAfter && (!storySave || !storySave.seenComics.includes(activeStoryNode.comicAfter)))
        ? activeStoryNode.comicAfter
        : null;
      const goMap = () => {
        showScreen("storyMap");
        renderStoryMap();
      };
      if (pendingComic) playStoryComic(pendingComic, goMap);
      else goMap();
      return;
    }
    p1Confirmed = false;
    p2Confirmed = false;
    guestConfirmed = false;
    showScreen("select");
    goToMenuPage(2, false);
    if (isOnlineActive()) sendLobbySync();
  } else {
    clearAllTimers();
    guestConfirmed = false;
    if (isOnlineActive()) {
      showScreen("select");
      goToMenuPage(1, false);
    } else {
      openStartMenu();
    }
  }
}
function finishRound(p1Won) {
  state.turn = "gameover";
  counterWindow = 0;
  ui.comboBar.classList.add("hidden");
  const loser = p1Won ? state.p2 : state.p1;
  const winner = p1Won ? state.p1 : state.p2;
  state.winner = winner;
  lastRoundWinnerKey = p1Won ? "p1" : "p2";
  loser.defeated = true; loser.guarding = false; loser.parrying = false;
  loser.targetPose = POSES.ko;
  loser.vx = -loser.side * 8; loser.vy = -8.5;
  winner.targetPose = (winner.victoryAnim === 1) ? POSES.victoryAlt : POSES.victory;
  if (p1Won) state.p1Wins++; else state.p2Wins++;
  timeScale = 0.3;
  screenFlash = { color: "#dc2626", alpha: 0.42 };
  sfxKO();
  triggerBanner("K.O.", `${winner.shortName} GANA LA RONDA`, "#ef4444", 1.8);
  addStageImpact(stageDamage, stageId, loser.x, 1.8, GROUND_Y, getGfx().maxDebris);
  schedule(() => { timeScale = 1; }, 620);
  schedule(() => { sfxVictory(p1Won === (mySideKey() === "p1")); }, 520);
  syncUI();
  const winsNeeded = (gameMode === "story" && state.isStoryFiller && !state.isStoryGolemBoss) ? 1 : 2;
  if (gameMode === "story" && state.isStoryGolemBoss && p1Won && !state.golemEnraged) {
    state.golemCarryP1Hp = Math.max(1, state.p1.hp);
  }
  if (state.p1Wins >= winsNeeded || state.p2Wins >= winsNeeded) {
    state.matchOver = true;
    const didIWin = winner === state[mySideKey()];
    if (gameMode === "story") {
      if (didIWin) completeStoryNodeVictory();
      else addProfileReward(8, 12);
      ui.btnPmChars.textContent = didIWin ? "Mapa Historia →" : "Volver al Mapa";
      ui.btnPmRematch.textContent = didIWin ? "Repetir nivel" : "Reintentar";
      ui.pmBadge.textContent = activeStoryNode ? `MODO HISTORIA · ${activeStoryNode.title}` : "MODO HISTORIA";
    } else {
      ui.btnPmChars.textContent = "Selección de Personajes";
      ui.btnPmRematch.textContent = "Revancha";
      ui.pmBadge.textContent = `${state.p1Wins} - ${state.p2Wins} · COMBATE FINALIZADO`;
      if (didIWin) { addProfileReward(30, 40); showNetToast("🪙 +30 Monedas · +40 EXP por ganar!"); }
      else { addProfileReward(8, 12); }
    }
    ui.pmTitle.textContent = didIWin ? "¡VICTORIA!" : "DERROTA";
    ui.pmSub.textContent = isOnlineActive()
      ? (localIsHost ? "Elige la siguiente pantalla (tú decides como Host, sin desconectarte)." : "Vota qué hacer ahora (la decisión del Host es final).")
      : (gameMode === "story" && didIWin && activeStoryNode && activeStoryNode.id === "n5_solaris"
        ? "¡Derrotaste a Solarius, el último dios protegido! La leyenda del rayo ha nacido."
        : `${winner.name} se alza con la victoria.`);
    pmHostVote = null; pmGuestVote = null;
    updatePostmatchVotesUI();
    schedule(() => {
      if (activeScreen === "fight" && state && state.matchOver) {
        ui.postmatchOverlay.classList.remove("hidden");
      }
    }, 1150);
  } else {
    if (gameMode === "story" && state.isStoryGolemBoss && p1Won && !state.golemEnraged) {
      ui.combatLog.textContent = `¡El Golem cae en pedazos... pero algo tiembla bajo las piedras!`;
      triggerBanner("¡CAYÓ...!", "LAS ROCAS SE MUEVEN...", "#f59e0b", 1.7);
    } else {
      ui.combatLog.textContent = `¡${winner.name} gana Ronda ${state.round}! (${state.p1Wins}-${state.p2Wins})`;
    }
    schedule(() => {
      if (activeScreen === "fight" && state && !state.matchOver) startNextRound();
    }, (gameMode === "story" && state.isStoryGolemBoss && p1Won && !state.golemEnraged) ? 2000 : 2400);
  }
}

                                // ---- TURN TIMEOUT (10s LIMIT!) ----
function handleTurnTimeout(actorKey, broadcast = true) {
  if (!state || state.turn !== actorKey || actionSeq || activeUlt) return;
  comboBuffer = [];
  comboSpBoost = false;
  comboTimer = 0;
  counterWindow = 0;
  lastComboSig = "";
    updateComboBarUI();
  const actor = state[actorKey];
  if (broadcast && isOnlineActive()) net.send({ type: "timeout", actor: actorKey });
  sfxTurnLost();
  addFloatingText(actor.x, actor.y - 165, "¡TIEMPO AGOTADO!", "#f87171", true);
  ui.combatLog.textContent = `⏱ ${actor.shortName} agotó los ${TURN_TIME_LIMIT}s y pierde su turno.`;
  const nextTurnKey = actorKey === "p1" ? "p2" : "p1";
  provokesThisTurn = 0;
  state.turn = nextTurnKey;
  resetTurnTimer();
  syncUI();
  if (!isOnlineActive() && nextTurnKey === "p2") {
    schedule(executeEnemyTurn, 480);
  }
}
// ---- AUTOMATIC 3-STEP MINIMUM SPACING & TURN HANDOFF ----
function finalizeTurnSwitch(lastAtt) {
  if (!state || state.turn === "gameover") return;
  updateFacingSides();
  if (lastAtt !== state.p1 && state.pendingBackupAttacks && state.pendingBackupAttacks.length > 0) {
    const queue = state.pendingBackupAttacks.splice(0);
    state.turn = "animating";
    syncUI();
    runSequentialBackupEnemyAttacks(queue, 0);
    return;
  }
  const nextTurnKey = lastAtt === state.p1 ? "p2" : "p1";
  provokesThisTurn = 0;
  state.turn = nextTurnKey;
  resetTurnTimer();
  syncUI();
  if (!isOnlineActive() && nextTurnKey === "p2") {
    schedule(executeEnemyTurn, 440);
  }
}
function getFighterBaseScale(f) {
  return (gameMode === "story" && state && state.isStoryGolemBoss && state.golemEnraged && f === state.p2) ? 1.92 : 1;
}
function autoSpaceAndFinish(attacker, defender) {
  if (!state || state.turn === "gameover") return;
  attacker.isCounterAttacking = false;
  attacker.turnedBack = false;
  attacker.scaleOverride = getFighterBaseScale(attacker);
  attacker.burning = false;
  attacker.frozen = false;
  attacker.frozenCracked = false;
  attacker.wipingBlood = false;
  defender.turnedBack = false;
  defender.scaleOverride = getFighterBaseScale(defender);
  defender.burning = false;
  defender.frozen = false;
  defender.frozenCracked = false;
  defender.wipingBlood = false;
  const dist = Math.abs(defender.x - attacker.x);
  if (dist < MIN_AUTO_DIST - 8) {
    // Automatically walk back to at least 3 steps distance (MIN_AUTO_DIST)!
    const need = MIN_AUTO_DIST - dist;
    let targetAttX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, attacker.x - attacker.side * need));
    let targetDefX = defender.x;
    const achieved = Math.abs(targetDefX - targetAttX);
    if (achieved < MIN_AUTO_DIST - 8) {
      const rem = MIN_AUTO_DIST - achieved;
      targetDefX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, defender.x + defender.side * -rem));
    }
    actionSeq = {
      attacker, defender, type: "autoSpace",
      startAttX: attacker.x, targetAttX,
      startDefX: defender.x, targetDefX,
      t: 0, dur: 0.42,
      onDone: () => finalizeTurnSwitch(attacker)
    };
    return;
  }
  attacker.targetPose = attacker.idlePose;
  defender.targetPose = defender.guarding ? POSES.guard : (defender.parrying ? POSES.parry : defender.idlePose);
  finalizeTurnSwitch(attacker);
}


                                              // ---- MOVE EXECUTION ----
function executeTurnMove(attacker, defender, type, opts = {}) {
  attacker.guarding = false;
  attacker.parrying = false;
  attacker.turnedBack = false;
  attacker.pendingCounter = false;
  attacker.isCounterAttacking = !!opts.isCounterAttack;
  hideUltDialogue();
  updateFacingSides();
  const afterMove = () => autoSpaceAndFinish(attacker, defender);
  if (type === "guard") {
    attacker.guardsLeft = Math.max(0, attacker.guardsLeft - 1);
    attacker.guarding = true;
    const isMine = attacker === state[mySideKey()];
    if (isMine) {
      attacker.targetPose = POSES.guard;
      sfxGuardUp();
      spawnSparks(attacker.x + attacker.side * 24, attacker.y - 82, "#2dd4bf", 10, 5, false);
      addFloatingText(attacker.x, attacker.y - 155, `GUARDIA (${attacker.guardsLeft})`, "#5eead4", false);
      ui.combatLog.textContent = `${attacker.shortName} activa Guardia secreta (-65% daño · quedan ${attacker.guardsLeft}).`;
    } else {
      attacker.targetPose = attacker.idlePose;
      ui.combatLog.textContent = `${attacker.shortName} se prepara en silencio...`;
    }
    syncUI();
    schedule(() => afterMove(), 420);
    return;
  }
  if (type === "parry") {
    attacker.guardsLeft = Math.max(0, attacker.guardsLeft - 1);
    attacker.parrying = true;
    attacker.sp = Math.min(MAX_SP, attacker.sp + 6);
    const isMine = attacker === state[mySideKey()];
    if (isMine) {
      attacker.targetPose = POSES.parry;
      sfxGuardUp();
      spawnSparks(attacker.x + attacker.side * 26, attacker.y - 88, "#fde047", 12, 5.5, false);
      addFloatingText(attacker.x, attacker.y - 155, `CONTRAATAQUE (${attacker.guardsLeft})`, "#fde047", false);
      ui.combatLog.textContent = `${attacker.shortName} prepara Contraataque secreto.`;
    } else {
      attacker.targetPose = attacker.idlePose;
      ui.combatLog.textContent = `${attacker.shortName} observa tu siguiente movimiento...`;
    }
    syncUI();
    schedule(() => afterMove(), 420);
    return;
  }
  if (type === "charge") {
    const isMyProvoke = attacker === state[mySideKey()];
    if (isMyProvoke) provokesThisTurn = Math.min(getStoryProvokeMax(), provokesThisTurn + 1);
    attacker.provoked = true;
    attacker.sp = Math.min(MAX_SP, attacker.sp + 14);
    attacker.punchesLeft += PROVOKE_PUNCH_GAIN;
    attacker.kicksLeft += PROVOKE_KICK_GAIN;
    const realHeal = Math.min(PROVOKE_HEAL_FLAT, attacker.maxHp - attacker.hp);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + realHeal);
    if (attacker.hp / attacker.maxHp > TIRED_HP_THRESHOLD) attacker.inRage = false;
    attacker.targetPose = POSES.beckon;
    provokeZoom = { target: attacker, timer: 0.88 };
    const phrase = PROVOKE_PHRASES[Math.floor(Math.random() * PROVOKE_PHRASES.length)];
    sfxProvoke();
    spawnSparks(attacker.x + attacker.side * 26, attacker.y - 88, "#4ade80", 12, 5.5, false);
    addFloatingText(attacker.x, attacker.y - 172, phrase, "#fef08a", true);
    addFloatingText(attacker.x, attacker.y - 138, `+14 SP · +${realHeal} HP · +2P/+2K`, "#86efac", false);
    ui.combatLog.textContent = `${attacker.shortName}: "${phrase}" (+14 SP, +${realHeal} HP, +2P/+2K)`;
    const attKey = attacker === state.p1 ? "p1" : "p2";
    const defKey = attKey === "p1" ? "p2" : "p1";
    // Si el jugador provoca 3 veces en el mismo turno, 60% de probabilidad de enfurecer al rival y recibir combo automático!
    const triggerEnragedInterrupt = !isOnlineActive() && isMyProvoke && attKey === "p1" && provokesThisTurn === 3 && defender.hp > 0 && Math.random() < 0.6;
    syncUI();
    if (triggerEnragedInterrupt) {
      const rageQuotes = ["Ya basta!!", "Toma si tanto quieres"];
      const rageLine = rageQuotes[Math.floor(Math.random() * rageQuotes.length)];
      schedule(() => {
        if (!state || state.turn === "gameover") return;
        attacker.targetPose = (attacker.hp / attacker.maxHp <= TIRED_HP_THRESHOLD) ? POSES.tiredIdle : attacker.idlePose;
        defender.targetPose = POSES.beckon;
        provokeZoom = { target: defender, timer: 2.0 };
        cam.shake = Math.max(cam.shake, 14);
        sfxColossusGrow();
        spawnSparks(defender.x, defender.y - 90, "#ef4444", 18, 7, true);
        addFloatingText(defender.x, defender.y - 176, rageLine, "#fca5a5", true);
        triggerBanner("¡FURIOSO!", rageLine.toUpperCase(), "#ef4444", 1.8);
        ui.combatLog.textContent = `😠 ${defender.shortName}: "${rageLine}" — ¡Se enfurece y te lanza un combo!`;
        schedule(() => {
          if (!state || state.turn === "gameover") return;
          provokesThisTurn = 0;
          state.turn = defKey;
          resetTurnTimer();
          syncUI();
          executeEnemyTurn(false, { forceCombo: true });
        }, 1900);
      }, 620);
      return;
    }
    schedule(() => {
      if (!state || state.turn === "gameover") return;
      attacker.targetPose = (attacker.hp / attacker.maxHp <= TIRED_HP_THRESHOLD) ? POSES.tiredIdle : attacker.idlePose;
      // Provoke keeps the turn for the SAME player (max 4 per turn)!
      state.turn = attKey;
      resetTurnTimer();
      syncUI();
      if (!isOnlineActive() && attKey === "p2") schedule(executeEnemyTurn, 420);
    }, 860);
    return;
  }
  // Consume budgets
  if (type === "light") attacker.punchesLeft = Math.max(0, attacker.punchesLeft - 1);
  if (type === "kick") attacker.kicksLeft = Math.max(0, attacker.kicksLeft - 1);
  if (type === "chain" && opts.seq) {
    opts.seq.forEach((k) => {
      if (k === "P") attacker.punchesLeft = Math.max(0, attacker.punchesLeft - 1);
      else if (k === "K") attacker.kicksLeft = Math.max(0, attacker.kicksLeft - 1);
    });
      }
  const neededSp = opts.spBoost && type === "chain" ? SPECIAL_COMBO_COST : SPECIAL_COST;
  const spBoosted = !!opts.spBoost && attacker.sp >= neededSp;
  if (spBoosted) attacker.sp = Math.max(0, attacker.sp - SPECIAL_COMBO_COST);
  else if (type === "combo") attacker.sp = Math.max(0, attacker.sp - SPECIAL_COST);
  if (type === "heavy") attacker.sp = Math.max(0, attacker.sp - ULT_COST);
  syncUI();
  const meleeX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, defender.x - attacker.side * (attacker.wideBody || defender.wideBody ? 104 : 88)));
  if (type === "chain") {
    const rawSeq = opts.seq || ["P", "P", "K"];
    const seq = spBoosted ? [...rawSeq, "P", "K"] : rawSeq;
    const comboDef = (attacker.combos && attacker.combos[seq.join("")]) || null;
    actionSeq = {
      attacker, defender, type: "chain", meleeX,
      seq, comboDef, spBoost: spBoosted,
      t: 0, stepsDone: {}, totalDmg: 0,
      onDone: afterMove, ghostAcc: 0
    };
    return;
  }
    actionSeq = {
    attacker, defender, type, meleeX, spBoost: spBoosted,
    t: 0, stepsDone: {}, totalDmg: 0, onDone: afterMove, ghostAcc: 0
  };
  if (type === "heavy") {
    sfxUltCharge(attacker.style);
    activeUlt = {
      style: attacker.style,
      attacker, defender,
      t: 0, stage: 0, marks: {},
      spentSp: 0, dmgMult: 1.0,
      startAttX: attacker.x, startDefX: defender.x,
      camTargetX: (attacker.x + defender.x) * 0.5,
      camTargetY: H / 2,
      camTargetZoom: 1.1,
      sun: { x: 0, y: 0, r: 0, active: false },
      titanFists: [],
      titanFistIdx: 0,
       titanFistTimer: 0,
      titanFistTotal: 11 + (Math.random() < 0.5 ? 1 : 0),
      fireCone: { active: false, len: 0, width: 120 },
      tornado: { active: false, h: 0 },
      earthPillars: { active: false, offset: 150, height: 0, monolith: false },
      voidOrb: { active: false, r: 0 },
      crosshair: { active: false, r: 80 },
      recovering: false
    };
    triggerBanner(attacker.ultName.toUpperCase(), attacker.shortName, attacker.ultColor, 1.0);
  }
}
function finishActionOrCounter(att, def, cb) {
  if (def.hp <= 0) {
    // Replay Tier III: rival refuses to stay down once!
    if (gameMode === "story" && def === state.p2 && def.reviveOnce && !def.hasRevived) {
      def.hasRevived = true;
      def.hp = Math.round(def.maxHp * 0.35);
      def.defeated = false;
      def.targetPose = def.idlePose;
      def.inRage = true;
      sfxColossusGrow();
      spawnSparks(def.x, def.y - 80, "#f87171", 22, 8, true);
      addFloatingText(def.x, def.y - 165, "¡SE LEVANTA!", "#f87171", true);
      triggerBanner("¡AÚN NO!", `${def.shortName.toUpperCase()} SE LEVANTA`, "#ef4444", 1.35);
      ui.combatLog.textContent = `¡${def.shortName} se niega a caer y se levanta furioso!`;
      syncUI();
      if (cb) cb();
      return;
    }
    // Paso Helado special ambush: enemy falls -> cinema bars -> Voltaris looks both ways -> 4 Ice Men drop from above!
    if (gameMode === "story" && def === state.p2 && activeStoryNode && activeStoryNode.iceAmbush && !iceAmbushTriggered) {
      iceAmbushTriggered = true;
      const fallen = state.p2;
      fallen.defeated = true;
      fallen.targetPose = POSES.ko;
      sfxKO();
      showCinemaBars(true);
      state.turn = "animating";
      triggerBanner("¡SILENCIO...!", "MIRA A AMBOS LADOS...", "#7dd3fc", 1.9);
      ui.combatLog.textContent = "El centinela cae... pero algo se aproxima en la tormenta.";
      // Voltaris looks left and right
      schedule(() => { if (state && !state.matchOver) state.p1.turnedBack = true; }, 450);
      schedule(() => { if (state && !state.matchOver) state.p1.turnedBack = false; }, 1100);
      schedule(() => { if (state && !state.matchOver) state.p1.turnedBack = true; }, 1650);
      schedule(() => {
        if (!state || state.matchOver) return;
        state.p1.turnedBack = false;
        sfxIceFreeze();
        const iceTpl = STORY_ENEMIES.hombre_hielo;
        const cIce = { tint: "default", aura: "classic", cape: "none", badge: "HIELO" };
        const spawned = [0, 1, 2, 3].map((i) => {
          const e = createFighterState(iceTpl, -1, true, { cosmetics: cIce, x: P2_HOME + i * 74 });
          e.y = -110 - i * 35;
          e.vy = 14;
          return e;
        });
        state.p2 = spawned[0];
        state.extraEnemies = spawned.slice(1);
        state.p2Armor = state.p2.armorIntegrity;
        state.p2ArmorParts = { ...state.p2.armorParts };
        cam.shake = 18;
        spawnSparks(state.p2.x, GROUND_Y - 50, "#bae6fd", 28, 9, true);
        triggerBanner("¡EMBOSCADA!", "¡4 HOMBRES DE HIELO!", "#38bdf8", 1.6);
        ui.combatLog.textContent = `¡Caen 4 Hombres de Hielo del cielo! Tu vida sigue en ${state.p1.hp}/${state.p1.maxHp}.`;
        showCinemaBars(false);
        state.turn = "p1";
        resetTurnTimer();
        syncUI();
      }, 2250);
      return;
    }
    if (gameMode === "story" && def === state.p2 && state.extraEnemies && state.extraEnemies.some((e) => e.hp > 0)) {
      const nextIdx = state.extraEnemies.findIndex((e) => e.hp > 0);
      if (nextIdx >= 0) {
        const nextEnemy = state.extraEnemies[nextIdx];
        const fallen = state.p2;
        fallen.defeated = true;
        fallen.targetPose = POSES.ko;
        sfxKO();
        spawnSparks(fallen.x, fallen.y - 80, "#fde047", 18, 8, true);
        addFloatingText(fallen.x, fallen.y - 140, "¡DERROTADO!", "#fde047", true);
        state.extraEnemies.splice(nextIdx, 1);
        nextEnemy.x = Math.max(state.p1.x + MIN_AUTO_DIST, Math.min(WORLD_MAX_X, fallen.x));
        nextEnemy.targetPose = nextEnemy.idlePose;
        state.p2 = nextEnemy;
        state.p2Armor = nextEnemy.armorIntegrity;
        state.p2ArmorParts = { ...nextEnemy.armorParts };
        const rem = 1 + state.extraEnemies.length;
        ui.combatLog.textContent = `¡${fallen.shortName} cae! Quedan ${rem} enemigo${rem > 1 ? "s" : ""} — entra ${nextEnemy.shortName}.`;
        triggerBanner("¡SIGUIENTE!", `${nextEnemy.shortName.toUpperCase()} SE ACERCA`, "#f59e0b", 1.15);
        syncUI();
        if (cb) cb();
        return;
      }
    }
    finishRound(def === state.p2);
    return;
  }
  if (def.pendingCounter) {
    def.pendingCounter = false;
    updateFacingSides();
    const defKey = def === state.p1 ? "p1" : "p2";
    state.turn = defKey;
    resetTurnTimer();
    triggerBanner("¡CONTRAATAQUE!", "¡TIRA TU COMBO EN TIEMPO REAL!", "#fde047", 1.15);
    addFloatingText(def.x, def.y - 165, "¡COMBO LIBRE +25%!", "#fde047", true);
    if (!isOnlineActive() && defKey === "p2") {
      schedule(() => executeEnemyTurn(true), 420);
    } else if (defKey === mySideKey()) {
      comboBuffer = []; comboSpBoost = false;
      counterWindow = 3.5;
      syncUI();
    }
    return;
  }
  if (cb) cb();
}
function finishUltWithRecovery(u, a, dt) {
  const att = u.attacker;
  const def = u.defender;
  if (!u.recovering) {
    u.recovering = true;
    u.recT = 0;
    hideUltDialogue();
    att.scaleOverride = getFighterBaseScale(att);
    att.turnedBack = false;
    def.frozen = false;
    def.frozenCracked = false;
    def.burning = false;
    def.turnedBack = false;
    u.fireCone.active = false;
    u.tornado.active = false;
    u.earthPillars.active = false;
    u.voidOrb.active = false;
    u.crosshair.active = false;
    u.sun.active = false;
    if (def.hp <= 0) {
      att.targetPose = att.idlePose;
      activeUlt = null;
      const cb = a.onDone;
      actionSeq = null;
       finishActionOrCounter(att, def, cb);
      return;
    }


    // Universal post-ultimate recovery: land knocked down on the ground, then rise slowly tired!
    att.targetPose = (att.hp / att.maxHp <= TIRED_HP_THRESHOLD) ? POSES.tiredIdle : att.idlePose;
    def.targetPose = POSES.ko;
    def.wipingBlood = true;
    spawnDust(def.x, GROUND_Y, def.side, 8);
    addFloatingText(def.x, def.y - 145, "*Cae agotado*", "#fca5a5", false);
    return;
  }
  u.recT += dt;
  def.y += (GROUND_Y - def.y) * Math.min(1, dt * 10);
  att.y += (GROUND_Y - att.y) * Math.min(1, dt * 10);
  if (u.recT >= 0.65 && u.recT < 1.35) {
    def.targetPose = POSES.riseTired;
  }
  if (u.recT >= 1.55) {
    def.wipingBlood = false;
    def.targetPose = (def.hp / def.maxHp <= TIRED_HP_THRESHOLD) ? POSES.tiredIdle : def.idlePose;
    att.targetPose = att.idlePose;
    activeUlt = null;
    const cb = a.onDone;
 actionSeq = null;
    finishActionOrCounter(att, def, cb);
  }
}
function applyUltFinalDamage(u, opts = {}) {
  const att = u.attacker;
  const def = u.defender;
  const dmg = dealDamage(att, def, att.heavyDmg * (opts.partMult || 1), opts.spGain || 18, {
    isUlt: true,
    damageMult: u.dmgMult,
    armorDmg: opts.armorDmg || 18,
    hitstop: opts.hitstop || 0.14,
    shake: opts.shake || 28,
    knockX: opts.knockX !== undefined ? opts.knockX : 10,
    launch: opts.launch || 7.5,
    color: opts.color || att.beamColor || att.ultColor,
    flashColor: opts.flashColor || `${att.beamColor || att.ultColor}aa`,
    customSfx: opts.sfx || (() => sfxUltImpact(att.style)),
    stageImpact: opts.stageImpact || 2.5,
    keepPose: !!opts.keepPose,
    label: "¡ULTIMATE!"
  });
  ui.combatLog.textContent = `💥 ¡${att.shortName} desata ${att.ultName} (${dmg} daño)!`;
  return dmg;
}
function updateUltSequence(a, dt) {
  const u = activeUlt;
  const att = u.attacker;
  const def = u.defender;
  u.t += dt;
  const t = u.t;
  const mark = (k) => { if (u.marks[k]) return false; u.marks[k] = true; return true; };
  if (u.recovering) {
    finishUltWithRecovery(u, a, dt);
    return;
  }
  // ---- 1. SOLARIUS: Fly, "Sol...", growing sun, enemy steps back, "¡QUÉMALO!", throw sun, 2s real-time SP defense, supernova! ----
  if (u.style === "sun") {
    if (t < 0.75) {
      // Flies upward into sky
      const p = t / 0.75;
       att.targetPose = POSES.raiseSun;
      att.y = GROUND_Y - p * 125;
      u.camTargetX = att.x;
      u.camTargetY = H / 2 - 42;
      u.camTargetZoom = 1.24;
      if (mark("solDlg1")) {
        sfxSunCharge();
        showUltDialogue(att.shortName, "Sol...", "#fde047");
      }
      u.sun.active = true;
      u.sun.x = att.x + att.side * 12;
      u.sun.y = att.y - 160;
      u.sun.r = 12 + p * 38;
    } else if (t < 1.65) {
      // Growing sun rapidly
      const p = (t - 0.75) / 0.9;
      att.targetPose = POSES.raiseSun;
      att.y = GROUND_Y - 125 + Math.sin(t * 6) * 5;
      u.sun.x = att.x + att.side * 12;
      u.sun.y = att.y - 168 - p * 26;
      u.sun.r = 50 + p * 74;
      u.camTargetX = att.x + att.side * 40;
      u.camTargetY = H / 2 - 65;
      u.camTargetZoom = 1.05;
      if (tick % 3 === 0) spawnSparks(u.sun.x, u.sun.y, "#fde047", 4, 5, false);
    } else if (t < 2.45) {
       // Cut to enemy stepping back in awe/fear!
      const p = (t - 1.65) / 0.8;
      u.camTargetX = def.x;
      u.camTargetY = H / 2 - 8;
      u.camTargetZoom = 1.22;
      def.targetPose = POSES.fearStep;
      const targetBack = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, u.startDefX + att.side * 96));
      def.x += (targetBack - def.x) * Math.min(1, dt * 6);
      if (mark("solStepDust")) {
        spawnDust(def.x, GROUND_Y, att.side, 6);
        hideUltDialogue();
      }
      u.sun.r = 124 + Math.sin(p * 12) * 5;
    } else if (t < 4.45) {
      // Back to Solarius: "¡QUÉMALO!" and throws the sun! REAL-TIME 2.0s SP defense window opens here!
      if (mark("solThrow")) {
        showUltDialogue(att.shortName, "¡QUÉMALO!", "#fb923c");
        sfxSunThrow();
        u.sunStartX = u.sun.x;
        u.sunStartY = u.sun.y;
      }
        att.targetPose = POSES.throwSun;
      const p = (t - 2.45) / 2.0;
      const ease = p * p * (3 - 2 * p);
      u.sun.x = u.sunStartX + (def.x - u.sunStartX) * ease;
      u.sun.y = u.sunStartY + (def.y - 84 - u.sunStartY) * ease;
      u.sun.r = 124 - p * 18;
      u.camTargetX = (u.sun.x + def.x) * 0.5;
      u.camTargetY = H / 2 - 30;
      u.camTargetZoom = 1.02;
      if (tick % 2 === 0) spawnSparks(u.sun.x, u.sun.y, "#f97316", 4, 6, false);
    } else if (t < 5.25) {
      if (mark("solBoom")) {
        u.sun.active = false;
        hideUltDialogue();
        applyUltFinalDamage(u, {
          sfx: sfxSunExplosion,
          color: "#fde047",
          flashColor: "#fffbeb",
          shake: 36,
          launch: 9,
          knockX: 12,
          stageImpact: 2.8
        });
          spawnSparks(def.x, def.y - 76, "#fde047", 36, 15, true);
        spawnSparks(def.x, def.y - 76, "#f97316", 28, 12, true);
        spawnDust(def.x, GROUND_Y, -def.side, 16);
      }
      att.y += (GROUND_Y - att.y) * Math.min(1, dt * 7);
      att.targetPose = att.idlePose;
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
  // ---- 2. VOLTARIS: Dash close, flurry, crouch uppercut, teleport air slam, teleport final dive punch ----
  if (u.style === "lightning") {
    const closeX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x - att.side * 86));
    if (t < 0.35) {
      att.targetPose = POSES.walk;
      att.x += (closeX - att.x) * Math.min(1, dt * 18);
      u.camTargetX = def.x; u.camTargetZoom = 1.2;
    } else if (t < 1.15) {
      // Rapid lightning punches & kicks!
      att.x = closeX;
      u.camTargetX = def.x; u.camTargetZoom = 1.22;
      const step = Math.floor((t - 0.35) / 0.16);
      if (mark(`vh${step}`)) {
        att.targetPose = step % 2 === 0 ? POSES.jab : (step === 3 ? POSES.kick : POSES.hook);
        def.targetPose = POSES.hit;
        def.flash = 6;
        sfxLightningCombo();
        spawnSparks(def.x, def.y - 84, "#fde047", 10, 7, false);
        spawnSmear(att.x + att.side * 38, att.y - 86, att.side, "#e879f9", 64, -0.8, 0.6);
        cam.shake = Math.max(cam.shake, 9);
      }
    } else if (t < 1.45) {
      // Crouches briefly to wind up uppercut!
      att.targetPose = POSES.crouchSpring;
      def.targetPose = POSES.hit;
    } else if (t < 2.05) {
      // Explosive uppercut sends enemy flying high!
      if (mark("voltUp")) {
        att.targetPose = POSES.uppercut;
        def.targetPose = POSES.hitAir;
        sfxThunderCrack();
        spawnSparks(def.x, def.y - 94, "#fde047", 18, 10, true);
        u.defAirY = GROUND_Y - 190;
      }
       const p = (t - 1.45) / 0.6;
      def.y = GROUND_Y - Math.sin(p * Math.PI * 0.5) * 195;
      u.camTargetX = def.x;
      u.camTargetY = H / 2 - 65;
      u.camTargetZoom = 1.06;
    } else if (t < 2.7) {
      // Teleports above with enemy and slams them straight into the ground!
      if (mark("voltTpTop")) {
        spawnGhost(att); sfxDashBlink();
        att.x = def.x - att.side * 42;
        att.y = def.y - 46;
        att.targetPose = POSES.diveSlam;
        showUltDialogue(att.shortName, "¡CAE!", "#fde047");
      }
      const p = (t - 2.05) / 0.65;
      const slamEase = p * p;
      def.y = (GROUND_Y - 195) + slamEase * 195;
      att.y = def.y - 36;
      if (p > 0.9 && mark("voltGround")) {
        sfxMapBreak(2.2);
        sfxThunderCrack();
        addStageImpact(stageDamage, stageId, def.x, 2.2, GROUND_Y, getGfx().maxDebris);
        spawnDust(def.x, GROUND_Y, att.side, 12);
        cam.shake = Math.max(cam.shake, 22);
      }
       } else if (t < 3.5) {
      // Teleports downward landing right on top with devastating final dive punch!
      if (mark("voltFinal")) {
        hideUltDialogue();
        spawnGhost(att);
        att.x = def.x - att.side * 16;
        att.y = GROUND_Y - 96;
        att.targetPose = POSES.diveSlam;
        def.y = GROUND_Y;
        applyUltFinalDamage(u, {
          sfx: sfxThunderCrack,
          color: "#fde047",
          flashColor: "#a855f7",
          shake: 32,
          knockX: 8,
          launch: 6,
          stageImpact: 2.6
        });
      }
      att.y += (GROUND_Y - att.y) * Math.min(1, dt * 12);
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
   // ---- 3. REY DE TITANES: Turns back & walks away, turns to look, "¡PUÑO DE TITÁN!!", 10-12 giant fists raining down with bouncing physics! ----
  if (u.style === "titan_king") {
    if (t < 1.0) {
      // Turns back and walks away slowly!
      att.turnedBack = true;
      att.targetPose = POSES.walk;
      const p = t / 1.0;
      const walkBackX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, u.startAttX - att.side * 135));
      att.x = u.startAttX + (walkBackX - u.startAttX) * p;
      u.camTargetX = att.x; u.camTargetZoom = 1.24;
      if (mark("tkStep1")) sfxHeavyStep();
      if (t > 0.48 && mark("tkStep2")) sfxHeavyStep();
    } else if (t < 2.15) {
      // Turns back to look at rival & declares "¡PUÑO DE TITÁN!!"
      if (mark("tkLook")) {
        att.turnedBack = false;
        att.targetPose = POSES.lookBack;
        showUltDialogue(att.shortName, "¡PUÑO DE TITÁN!!", "#facc15");
        sfxUltCharge("titan_king");
      }
      u.camTargetX = (att.x + def.x) * 0.5;
      u.camTargetZoom = 1.02;
    } else if (t < 4.35) {
        // Rapid barrage of 11-12 giant marble fists falling from the sky!
      if (mark("tkBarrageStart")) {
        hideUltDialogue();
        u.camTargetX = def.x;
        u.camTargetZoom = 1.04;
      }
      u.titanFistTimer -= dt;
      if (u.titanFistIdx < u.titanFistTotal && u.titanFistTimer <= 0) {
        u.titanFistIdx++;
        u.titanFistTimer = 0.14;
        u.titanFists.push({
          x: def.x + (Math.random() - 0.5) * 145,
          y: GROUND_Y - 380 - Math.random() * 90,
          vy: 24 + Math.random() * 6,
          scale: 0.95 + Math.random() * 0.5,
          rot: (Math.random() - 0.5) * 0.25,
          hit: false,
          life: 0.55
        });
      }
      // Update falling giant fists & realistic bounce physics on enemy!
      u.titanFists.forEach((ft) => {
        ft.y += ft.vy * (dt * 60) * 0.65;
          if (!ft.hit && ft.y >= GROUND_Y - 26) {
          ft.hit = true;
          ft.y = GROUND_Y - 26;
          sfxTitanFist();
          spawnDust(ft.x, GROUND_Y, 1, 7);
          spawnSparks(ft.x, GROUND_Y - 28, "#facc15", 8, 7, false);
          cam.shake = Math.max(cam.shake, 16);
          addStageImpact(stageDamage, stageId, ft.x, 1.35, GROUND_Y, getGfx().maxDebris);
          // Enemy bounces like a physics ragdoll!
          def.vy = -(7.5 + Math.random() * 4.5);
          def.vx = (Math.random() - 0.5) * 7;
          def.targetPose = POSES.hitAir;
          def.flash = 6;
        }
        if (ft.hit) ft.life -= dt;
      });
      u.titanFists = u.titanFists.filter((ft) => ft.life > 0);
      // Keep enemy inside arena
      def.x += def.vx * (dt * 60) * 0.35;
      def.x = Math.max(WORLD_MIN_X + 60, Math.min(WORLD_MAX_X - 60, def.x));
    } else if (t < 4.9) {
      if (mark("tkFinalDmg")) {
        applyUltFinalDamage(u, {
          sfx: () => { sfxTitanFist(); sfxMapBreak(2.6); },
          color: "#facc15",
            flashColor: "#fef08a",
          shake: 34,
          launch: 6,
          knockX: 7,
          stageImpact: 2.6
        });
      }
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
  // ---- 4. IGNIS: Heavy camera-tracking run, gut punch bending rival, grows MASSIVE, breathes roaring fire, crushes while burning, shrinks back, rival extinguishes & wipes face! ----
  if (u.style === "skeleton_boss") {
    const gutX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x - att.side * 92));
    if (t < 0.85) {
      // Heavy running charge with camera tracking closely!
      att.targetPose = POSES.walk;
      const p = t / 0.85;
        att.x = u.startAttX + (gutX - u.startAttX) * (p * p);
      u.camTargetX = att.x;
      u.camTargetZoom = 1.24;
      if (Math.floor(t * 5) > (u.lastStep || -1)) {
        u.lastStep = Math.floor(t * 5);
        sfxHeavyStep();
        spawnDust(att.x, GROUND_Y, att.side, 5);
        cam.shake = Math.max(cam.shake, 7);
      }
    } else if (t < 1.35) {
      // Gut punch bending enemy forward!
      if (mark("igGut")) {
        att.x = gutX;
        att.targetPose = POSES.jab;
        def.targetPose = POSES.gutHit;
        sfxKick();
        spawnSparks(def.x - att.side * 12, def.y - 68, "#f97316", 18, 9, true);
        cam.shake = Math.max(cam.shake, 20);
      }
      u.camTargetX = (att.x + def.x) * 0.5;
      u.camTargetZoom = 1.28;
    } else if (t < 2.25) {
           // Ignis grows HUGE (cinematic colossal scale towering across the arena!)
      if (mark("igGrow")) {
        sfxColossusGrow();
        showUltDialogue(att.shortName, "¡ARDE ANTE MÍ!", "#f97316");
      }
      const p = (t - 1.35) / 0.9;
      att.scaleOverride = 1 + p * 3.1; // huge dramatic visual gigantification!
      att.x = def.x - att.side * (92 + p * 180);
      att.targetPose = POSES.fireBreath;
      u.camTargetX = (att.x + def.x) * 0.5;
      u.camTargetY = H / 2 - 48;
      u.camTargetZoom = 0.86;
    } else if (t < 3.45) {
      // Breathes roaring hellfire cone while enemy burns!
      if (mark("igFire")) {
        sfxFireBreath();
        def.burning = true;
        hideUltDialogue();
      }
        att.scaleOverride = 4.1;
      att.targetPose = POSES.fireBreath;
      u.fireCone.active = true;
      u.fireCone.len = Math.abs(def.x - att.x) + 120;
      u.fireCone.width = 165;
      cam.shake = Math.max(cam.shake, 14);
      if (tick % 2 === 0) spawnSparks(def.x, def.y - 72, "#f97316", 5, 7, false);
    } else if (t < 4.15) {
      // Colossal stomp / crush while flames roar!
      u.fireCone.active = false;
      if (mark("igCrush")) {
        att.targetPose = POSES.groundSlam;
        applyUltFinalDamage(u, {
          sfx: () => { sfxMapBreak(2.6); sfxHeavyStep(); },
          color: "#f97316",
          flashColor: "#dc2626",
          shake: 36,
          launch: 5,
          knockX: 8,
          stageImpact: 2.8,
          keepPose: true
        });
        def.targetPose = POSES.ko;
      }
          const p = (t - 3.45) / 0.7;
      att.scaleOverride = 4.1 - p * 3.1;
    } else if (t < 4.6) {
      // Shrink back & extinguish enemy flames with smoke
      att.scaleOverride = 1;
      if (mark("igExt")) {
        def.burning = false;
        spawnDust(def.x, def.y - 40, -def.side, 12);
      }
      def.targetPose = POSES.hit;
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }


    // ---- 5. GLACIUS: Epic ice combo, turns his back, rival strikes back -> FREEZES SOLID, Glacius shatters ONLY the ice block! ----
  if (u.style === "ice") {
    const closeX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x - att.side * 86));
    if (t < 1.1) {
      // Epic frost combo flurry!
      att.x += (closeX - att.x) * Math.min(1, dt * 16);
      u.camTargetX = def.x; u.camTargetZoom = 1.22;
      const step = Math.floor(t / 0.22);
      if (mark(`ic${step}`)) {
        att.targetPose = step % 2 === 0 ? POSES.jab : POSES.kick;
        def.targetPose = POSES.hit;
        sfxJab();
        spawnSparks(def.x, def.y - 84, "#7dd3fc", 10, 7, false);
        spawnSmear(att.x + att.side * 42, att.y - 82, att.side, "#38bdf8", 68, -1.1, 0.7);
      }
    } else if (t < 1.9) {
      // Glacius turns his back to the enemy!
      if (mark("icTurn")) {
        att.turnedBack = true;
        att.targetPose = POSES.idle;
        showUltDialogue(att.shortName, "No toques mi espalda.", "#7dd3fc");
      }
      u.camTargetX = (att.x + def.x) * 0.5;
      u.camTargetZoom = 1.08;
    } else if (t < 2.65) {
      // Enemy rushes in to hit Glacius's back... AND INSTANTLY FREEZES!
      const p = (t - 1.9) / 0.75;
      const strikeX = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, att.x + att.side * 66));
      def.x += (strikeX - def.x) * Math.min(1, dt * 12);
      def.targetPose = POSES.jab;
      if (p > 0.55 && mark("icFreeze")) {
        def.frozen = true;
        def.frozenCracked = false;
        sfxIceFreeze();
        hideUltDialogue();
          spawnSparks(def.x, def.y - 80, "#e0f2fe", 22, 9, true);
        addFloatingText(def.x, def.y - 170, "¡CONGELADO!", "#7dd3fc", true);
        cam.shake = Math.max(cam.shake, 14);
      }
    } else if (t < 3.45) {
      // Glacius turns calmly around and shatters ONLY the ice block with one clean punch!
      att.turnedBack = false;
      att.targetPose = t < 3.0 ? POSES.windupJab : POSES.hook;
      if (t >= 3.0 && mark("icCrack")) {
        def.frozenCracked = true;
      }
      if (t >= 3.15 && mark("icShatter")) {
        def.frozen = false;
        def.frozenCracked = false;
        applyUltFinalDamage(u, {
          sfx: sfxIceShatter,
          color: "#7dd3fc",
          flashColor: "#e0f2fe",
          shake: 28,
          knockX: 11,
          launch: 6.5,
          stageImpact: 2.0
        });
        spawnSparks(def.x, def.y - 80, "#e0f2fe", 32, 13, true);
      }
          } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
  // ---- 6. ZEPHYRUS: Tornado pulls rival into sky, wind slashes, diving hurricane kick! ----
  if (u.style === "wind") {
    if (t < 1.1) {
      if (mark("wdStart")) {
        sfxWindVortex();
        showUltDialogue(att.shortName, "¡Nadie escapa del viento!", "#6ee7b7");
        u.tornado.active = true;
      }
      const p = t / 1.1;
      u.tornado.h = 60 + p * 230;
      def.y = GROUND_Y - p * 165;
      def.targetPose = POSES.hitAir;
      att.targetPose = POSES.ultCast;
      u.camTargetX = def.x; u.camTargetZoom = 1.05;
    } else if (t < 2.2) {
            hideUltDialogue();
      const s = Math.floor((t - 1.1) / 0.25);
      if (mark(`ws${s}`)) {
        sfxWhoosh();
        spawnSmear(def.x, def.y - 78, s % 2 === 0 ? 1 : -1, "#34d399", 84, -1.2, 1.0);
        spawnSparks(def.x, def.y - 78, "#d1fae5", 10, 8, false);
        cam.shake = Math.max(cam.shake, 10);
      }
      u.tornado.h = 290;
    } else if (t < 3.0) {
      u.tornado.active = false;
      if (mark("wdDive")) {
        att.x = def.x - att.side * 55;
        att.y = def.y - 60;
        att.targetPose = POSES.diveSlam;
      }
      const p = (t - 2.2) / 0.8;
      def.y = (GROUND_Y - 165) + p * p * 165;
      att.y = def.y - 40;
      if (p > 0.85 && mark("wdHit")) {
        applyUltFinalDamage(u, {
          sfx: () => { sfxKick(); sfxMapBreak(2.3); },
           color: "#34d399",
          flashColor: "#10b981",
          shake: 30,
          launch: 7,
          knockX: 10,
          stageImpact: 2.3
        });
      }
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
  // ---- 7. AGENTE: Lights out, tactical crosshair lock, 6 angle-blink strikes, delayed shockwave detonation! ----
  if (u.style === "agent") {
    if (t < 0.95) {
      if (mark("agLock")) {
            showUltDialogue(att.shortName, "Objetivo fijado.", "#e2e8f0");
        u.crosshair.active = true;
      }
      u.crosshair.r = 120 - (t / 0.95) * 48;
      u.camTargetX = def.x; u.camTargetZoom = 1.24;
    } else if (t < 2.25) {
      u.crosshair.active = false;
      hideUltDialogue();
      const s = Math.floor((t - 0.95) / 0.2);
      if (mark(`agBlink${s}`)) {
        spawnGhost(att);
        sfxDashBlink();
        const ang = (s / 6) * Math.PI * 2;
        att.x = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x + Math.cos(ang) * 78));
        att.y = Math.min(GROUND_Y, GROUND_Y - Math.max(0, Math.sin(ang) * 85));
        att.side = att.x <= def.x ? 1 : -1;
        att.targetPose = s % 2 === 0 ? POSES.jab : POSES.kick;
        def.targetPose = POSES.hit;
        def.flash = 6;
        spawnSparks(def.x, def.y - 82, "#f8fafc", 10, 9, false);
        cam.shake = Math.max(cam.shake, 11);
           }
    } else if (t < 3.0) {
      if (mark("agDet")) {
        att.x = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x - def.side * 96));
        att.y = GROUND_Y;
        att.side = att.x <= def.x ? 1 : -1;
        applyUltFinalDamage(u, {
          sfx: () => { sfxThunderCrack(); sfxMapBreak(2.0); },
          color: "#f8fafc",
          flashColor: "#e2e8f0",
          shake: 30,
          knockX: 14,
          launch: 7,
          stageImpact: 2.1
        });
      }
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }



                      // ---- 8. TERRAK: Ground slam, twin stone pillars crush inward, giant monolith erupts launching rival! ----
  if (u.style === "earth") {
    if (t < 0.85) {
      att.targetPose = POSES.groundSlam;
      if (mark("trStart")) {
        showUltDialogue(att.shortName, "¡La montaña reclama!", "#bef264");
        sfxHeavyStep();
        sfxMapBreak(2.0);
        u.earthPillars.active = true;
      }
      u.earthPillars.height = Math.min(185, (t / 0.85) * 185);
      u.earthPillars.offset = 175;
      u.camTargetX = def.x; u.camTargetZoom = 1.05;
    } else if (t < 1.85) {
      hideUltDialogue();
      const p = (t - 0.85) / 1.0;
      u.earthPillars.offset = Math.max(42, 175 - p * 145);
      if (p > 0.72 && mark("trCrush")) {
        sfxTitanFist();
        sfxMapBreak(2.2);
        def.targetPose = POSES.hit;
        def.flash = 8;
        spawnSparks(def.x, def.y - 82, "#a3e635", 20, 10, true);
        cam.shake = Math.max(cam.shake, 22);
 }
    } else if (t < 2.85) {
      if (mark("trMono")) {
        u.earthPillars.monolith = true;
        applyUltFinalDamage(u, {
          sfx: () => sfxMapBreak(2.6),
          color: "#a3e635",
          flashColor: "#84cc16",
          shake: 34,
          launch: 10.5,
          knockX: 8,
          stageImpact: 2.6
        });
      }
    } else {
      finishUltWithRecovery(u, a, dt);
    }
    return;
  }
    // ---- 9. NYX: Singularity sphere pulls rival inward, astral slashes, dark-nova collapse explosion! ----
  if (u.style === "void") {
    if (t < 1.2) {
      if (mark("nxStart")) {
        showUltDialogue(att.shortName, "Todo vuelve a la nada.", "#f472b6");
        sfxUltCharge("void");
        u.voidOrb.active = true;
      }
      const p = t / 1.2;
      u.voidOrb.r = 16 + p * 68;
      def.y = GROUND_Y - p * 75;
      def.targetPose = POSES.hitAir;
      att.targetPose = POSES.ultCast;
      u.camTargetX = def.x; u.camTargetZoom = 1.12;
      if (tick % 3 === 0) spawnSparks(def.x, def.y - 80, "#f472b6", 4, 6, false);
    } else if (t < 2.2) {
      hideUltDialogue();
      const s = Math.floor((t - 1.2) / 0.24);
      if (mark(`nxCut${s}`)) {
        sfxDashBlink();
             spawnSmear(def.x, def.y - 80, s % 2 ? 1 : -1, "#fbcfe8", 92, -1.6, 0.8);
      }
      u.voidOrb.r = 84 - ((t - 1.2) / 1.0) * 52;
    } else if (t < 3.0) {
      if (mark("nxPop")) {
        u.voidOrb.active = false;
        voidAbsorbed = true;
        applyUltFinalDamage(u, {
          sfx: sfxVoidCollapse,
          color: "#f472b6",
          flashColor: "#db2777",
          shake: 36,
          launch: 8.5,
          knockX: 11,
          stageImpact: 2.5
        });
        spawnSparks(def.x, def.y - 76, "#fbcfe8", 34, 14, true);
      }
    } else {
      finishUltWithRecovery(u, a, dt);
    }
  }
}
function updateActionSeq(dt) {
  if (!actionSeq) return;
  const a = actionSeq;
  const att = a.attacker;
  const def = a.defender;
  a.t += dt;
  const t = a.t;
  const mark = (k) => { if (a.stepsDone[k]) return false; a.stepsDone[k] = true; return true; };
  if (a.type === "autoSpace") {
    const p = Math.min(1, t / a.dur);
    const ease = 1 - Math.pow(1 - p, 2);
    att.targetPose = POSES.retreat;
    def.targetPose = def.guarding ? POSES.guard : (def.parrying ? POSES.parry : POSES.retreat);
    att.x = a.startAttX + (a.targetAttX - a.startAttX) * ease;
    def.x = a.startDefX + (a.targetDefX - a.startDefX) * ease;
    if (p >= 1) {
      att.targetPose = att.idlePose;
      def.targetPose = def.guarding ? POSES.guard : (def.parrying ? POSES.parry : def.idlePose);
      updateFacingSides();
      const cb = a.onDone; actionSeq = null;
      if (cb) cb();
      }
    return;
  }
  if (a.type === "light" || a.type === "kick") {
    const isKick = a.type === "kick";
    if (t < 0.12) att.targetPose = isKick ? POSES.windupKick : POSES.windupJab;
    else if (t < 0.25) {
      att.targetPose = POSES.walk;
      att.x += (a.meleeX - att.x) * Math.min(1, dt * 16);
      if (isKick && mark("jmp")) { att.vy = -5.6; sfxWhoosh(); }
      a.ghostAcc += dt; if (a.ghostAcc > 0.05) { a.ghostAcc = 0; spawnGhost(att); }
    } else if (t < 0.56) {
      if (mark("hit")) {
        att.x = a.meleeX;
        att.targetPose = isKick ? POSES.kick : POSES.jab;
        spawnSmear(att.x + att.side * 42, att.y - (isKick ? 78 : 86), att.side, isKick ? "#38bdf8" : att.ultColor, isKick ? 76 : 58, isKick ? -1.4 : -0.5, 0.5);
        a.totalDmg = dealDamage(att, def, isKick ? att.kickDmg : att.lightDmg, isKick ? 8 : 6, {
          spGainAtt: isKick ? 6 : 5, armorDmg: isKick ? 5 : 3, hitstop: 0.06, shake: isKick ? 12 : 8,
          knockX: isKick ? 7.5 : 4.5, launch: isKick ? 5.5 : 0,
          customSfx: isKick ? sfxKick : sfxJab, color: isKick ? "#38bdf8" : att.ultColor, big: isKick
        });
        ui.combatLog.textContent = `${att.shortName} conecta ${isKick ? "Patada" : "Puño"} (${a.totalDmg} daño).`;
          }
    } else if (t < 0.80) {
      att.targetPose = att.idlePose;
      def.targetPose = def.guarding ? POSES.guard : (def.parrying ? POSES.parry : def.idlePose);
    } else {
      att.targetPose = att.idlePose;
      const cb = a.onDone; actionSeq = null;
      finishActionOrCounter(att, def, cb);
    }
    return;
  }
  if (a.type === "chain") {
    const len = a.seq.length;
    const stepDur = 0.24;
    const dashEnd = 0.20;
    const hitsEnd = dashEnd + len * stepDur;
    if (t < 0.08) att.targetPose = POSES.windupJab;
    else if (t < dashEnd) {
      att.targetPose = POSES.walk;
      att.x += (a.meleeX - att.x) * Math.min(1, dt * 18);
      a.ghostAcc += dt; if (a.ghostAcc > 0.035) { a.ghostAcc = 0; spawnGhost(att); }
    } else if (t < hitsEnd) {
      const idx = Math.min(len - 1, Math.floor((t - dashEnd) / stepDur));
      if (mark(`ch${idx}`)) {
        const mv = a.seq[idx];
          const prevMv = idx > 0 ? a.seq[idx - 1] : null;
        const isLast = idx === len - 1;
        // AGENTE PASSIVE: golpe + golpe (P -> P) teleports behind opponent!
        if (att.teleportOnDoublePunch && mv === "P" && prevMv === "P" && !a.stepsDone.agentTp) {
          a.stepsDone.agentTp = true;
          spawnGhost(att);
          sfxDashBlink();
          spawnSparks(att.x, att.y - 84, "#e2e8f0", 14, 9, true);
          att.x = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, def.x - def.side * 96));
          updateFacingSides();
          addFloatingText(att.x, att.y - 165, "¡PARPADEO DETRÁS!", "#e2e8f0", true);
          spawnSparks(att.x, att.y - 84, "#e2e8f0", 12, 8, false);
        }
          const comboColor = a.spBoost ? "#f472b6" : ((a.comboDef && a.comboDef.color) || att.ultColor);
        att.targetPose = mv === "P" ? (isLast ? POSES.uppercut : (idx % 2 ? POSES.hook : POSES.jab)) : (isLast ? POSES.roundhouse : POSES.kick);
        if (att.style === "lightning") sfxLightningCombo();
        spawnSmear(att.x + att.side * 40, att.y - 84, att.side, comboColor, isLast ? 86 : 62, mv === "K" ? -1.4 : -0.6, 0.55);
        // Presupuesto fijo por combo: SIEMPRE menor que la Ultimate y sin saltos locos de daño!
        const ultCap = Math.max(18, att.heavyDmg || 30);
        const totalComboBudget = a.spBoost
          ? Math.min(Math.round(ultCap * 0.72), Math.max(14, Math.round(att.comboDmg * 1.08)))
          : Math.min(Math.round(ultCap * 0.54), Math.max(10, Math.round(att.comboDmg * 0.86)));
        const weight = isLast ? 1.35 : 0.92;
        const weightSum = (len - 1) * 0.92 + 1.35;
        const fixedHitDmg = Math.max(2, Math.round(totalComboBudget * (weight / weightSum)));
        const d = dealDamage(att, def, fixedHitDmg, isLast ? 6 : 2, {
          spGainAtt: a.spBoost ? 0 : (isLast ? 5 : 2),
          armorDmg: isLast ? 6 : 2,
          hitstop: isLast ? 0.08 : 0.035,
          shake: isLast ? (a.spBoost ? 18 : 13) : 7,
          knockX: isLast ? 8 : 2,
          launch: isLast && (mv === "K" || (a.comboDef && a.comboDef.launch)) ? 7.0 : 0,
          breakGuard: a.spBoost || (isLast && !!(a.comboDef && a.comboDef.breakGuard)),
          customSfx: mv === "K" ? sfxKick : sfxJab,
          color: comboColor, big: isLast || a.spBoost,
          stageImpact: isLast ? 1.35 : 0,
                    label: a.spBoost && isLast ? "¡SP COMBO!" : (isLast ? `${len} HITS` : `${idx + 1} HIT`)
        });
        a.totalDmg += d;
        if (isLast) {
          const title = a.spBoost ? (EPIC_SPECIAL_NAMES[att.style] || "Combo Épico") : (a.comboDef ? a.comboDef.name : `Combo ${a.seq.join("-")}`);
          ui.combatLog.textContent = `🔥 ${att.shortName}: ${title}${a.spBoost ? " +SP" : ""} (${a.totalDmg} daño)`;
        }
      }
    } else if (t < hitsEnd + 0.30) {
      att.targetPose = att.idlePose;
      def.targetPose = def.guarding ? POSES.guard : (def.parrying ? POSES.parry : def.idlePose);
    } else {
      att.targetPose = att.idlePose;
      const cb = a.onDone; actionSeq = null;
      finishActionOrCounter(att, def, cb);
    }
    return;
  }
    if (a.type === "combo") {
    const base = Math.min(att.comboDmg, Math.round((att.heavyDmg || 30) * 0.64));
    if (t < 0.12) att.targetPose = POSES.windupJab;
    else if (t < 0.25) {
      att.targetPose = POSES.walk;
      att.x += (a.meleeX - att.x) * Math.min(1, dt * 18);
    } else if (t < 0.44 && mark("h1")) {
      att.x = a.meleeX; att.targetPose = POSES.jab;
      a.totalDmg += dealDamage(att, def, Math.round(base * 0.28), 3, { armorDmg: 3, customSfx: sfxJab, color: att.ultColor, label: "1 HIT" });
    } else if (t < 0.64 && mark("h2")) {
      att.vy = -5; att.targetPose = POSES.uppercut;
      a.totalDmg += dealDamage(att, def, Math.round(base * 0.32), 3, { armorDmg: 3, launch: 5, customSfx: sfxKick, color: "#f472b6", label: "2 HITS" });
    } else if (t < 0.94 && mark("h3")) {
      att.targetPose = POSES.roundhouse;
      a.totalDmg += dealDamage(att, def, Math.round(base * 0.4), 6, {
        armorDmg: 6, shake: 16, launch: 7.5, big: true, stageImpact: 1.5,
        customSfx: sfxKick, color: "#fde047", label: "ESPECIAL!"
      });
      ui.combatLog.textContent = `⚡ ${att.shortName} ejecuta ${att.specialName} (${a.totalDmg} daño)`;
    } else if (t >= 1.2) {
      att.targetPose = att.idlePose;
      const cb = a.onDone; actionSeq = null;
      finishActionOrCounter(att, def, cb);
    }
    return;
     }
  if (a.type === "heavy" && activeUlt) {
    updateUltSequence(a, dt);
  }
}
// Giant 2x Golem Phase 2 ONLY attacks by slamming the floor OR throwing a giant boulder!
function executeGiantGolemAttack(golem) {
  const isRockThrow = Math.random() < 0.5;
  state.turn = "animating";
  syncUI();
  if (isRockThrow) {
    golem.targetPose = POSES.uppercut;
    ui.combatLog.textContent = "🗿 ¡El Golem Gigante arranca una roca del suelo y te la lanza!";
    addFloatingText(golem.x, golem.y - 230, "¡LANZA ROCA!", "#fbbf24", true);
    storyRockProjectile = {
      x: golem.x - 45,
      y: golem.y - 170,
      vx: (state.p1.x - (golem.x - 45)) / 36,
      vy: -6.5,
      r: 34,
      rot: 0,
      active: true,
      dmg: Math.round(golem.heavyDmg * 0.92),
      golem
    };
  } else {
    golem.targetPose = POSES.slam || POSES.heavy || POSES.roundhouse;
    ui.combatLog.textContent = "🗿 ¡El Golem Gigante golpea brutalmente el suelo!";
    addFloatingText(golem.x, golem.y - 230, "¡GOLPE AL PISO!", "#ef4444", true);
    schedule(() => {
      if (!state || state.matchOver) return;
      cam.shake = 26;
      sfxMapBreak(1.8);
      addStageImpact(stageDamage, stageId, (golem.x + state.p1.x) * 0.5, 2.2, GROUND_Y, getGfx().maxDebris);
      spawnSparks(state.p1.x, GROUND_Y - 12, "#fbbf24", 26, 9, true);
      dealDamage(golem, state.p1, Math.round(golem.comboDmg * 1.15), 10, { armorDmg: 8, launch: 8, shake: 20, label: "TERREMOTO!", big: true });
      if (state.p1.hp <= 0) { finishRound(false); return; }
      golem.targetPose = golem.idlePose;
      finalizeTurnSwitch(golem);
    }, 620);
  }
}

// Sequential multi-enemy attack chain: each living enemy hits with FULL normal damage or a combo (by difficulty)!
function runSequentialBackupEnemyAttacks(helpers, idx = 0) {
  if (!state || state.matchOver || state.p1.hp <= 0) return;
  if (idx >= helpers.length) {
    state.p1.guarding = false;
    state.p1.parrying = false;
    provokesThisTurn = 0;
    state.turn = "p1";
    resetTurnTimer();
    syncUI();
    return;
  }
  const h = helpers[idx];
  if (!h || h.hp <= 0) {
    runSequentialBackupEnemyAttacks(helpers, idx + 1);
    return;
  }
  const effDiff = getEffectiveDiff();
  const comboChance = effDiff === "god" ? 0.75 : (effDiff === "normal" ? 0.42 : 0.16);
  const doesCombo = Math.random() < comboChance;
  const labelEnemy = doesCombo ? `${h.shortName} (COMBO)` : h.shortName;
  openMultiDefenseWindow(labelEnemy, state.p1.guardsLeft, (choice) => {
    if (!state || state.matchOver || state.p1.hp <= 0) return;
    state.p1.guarding = false;
    state.p1.parrying = false;
    if (choice === "guard" && state.p1.guardsLeft > 0) {
      state.p1.guardsLeft = Math.max(0, state.p1.guardsLeft - 1);
      state.p1.guarding = true;
      sfxGuardUp();
      addFloatingText(state.p1.x, state.p1.y - 148, "¡CUBIERTO!", "#5eead4", false);
    } else if (choice === "parry" && state.p1.guardsLeft > 0) {
      state.p1.guardsLeft = Math.max(0, state.p1.guardsLeft - 1);
      state.p1.parrying = true;
      sfxGuardUp();
      addFloatingText(state.p1.x, state.p1.y - 148, "¡PARRY!", "#fde047", false);
    }
    const baseNormal = Math.max(5, Math.round(h.lightDmg || 7));
    const hits = doesCombo ? (effDiff === "god" ? 3 : 2) : 1;
    let totalDealt = 0;
    const hitCap = doesCombo ? Math.min(Math.round((h.comboDmg || baseNormal * 1.9)), Math.round((h.heavyDmg || baseNormal * 2.6) * 0.72)) : baseNormal;
    for (let k = 0; k < hits; k++) {
      if (state.p1.hp <= 0) break;
      const perHit = doesCombo ? Math.max(3, Math.round(hitCap / hits)) : baseNormal;
      totalDealt += dealDamage(h, state.p1, perHit, k === hits - 1 ? 5 : 2, {
        armorDmg: 3, shake: doesCombo ? 9 : 7,
        customSfx: k === hits - 1 && doesCombo ? sfxKick : sfxJab,
        label: doesCombo ? `${h.shortName.toUpperCase()} ${k + 1}/${hits}` : `${h.shortName.toUpperCase()}!`
      });
    }
    ui.combatLog.textContent = `${h.shortName} ${doesCombo ? `desata combo de ${hits} golpes` : "golpea"} (${totalDealt} daño). ${idx + 1 < helpers.length ? "¡Prepárate para el siguiente!" : "Tu turno."}`;
    state.p1.guarding = false;
    state.p1.parrying = false;
    if (state.p1.hp <= 0) { finishRound(false); return; }
    syncUI();
    schedule(() => runSequentialBackupEnemyAttacks(helpers, idx + 1), doesCombo ? 560 : 460);
  });
}

function executeEnemyTurn(isCounter = false, opts = {}) {
  if (!state || state.turn !== "p2" || isOnlineActive()) return;
  const effDiff = getEffectiveDiff();
  const diff = DIFFICULTY[effDiff];
  const ai = state.p2;
  // Giant 2x Golem Phase 2: ONLY Ground Slam or Rock Throw!
  if (gameMode === "story" && ai.isGiantGolemPhase2 && !isCounter && !opts.forceCombo) {
    executeGiantGolemAttack(ai);
    return;
  }
  const storyTier = (gameMode === "story" && activeStoryNode) ? (activeStoryNode.tier || 0) : 0;
  const smartBoost = Math.min(0.28, storyTier * 0.045);
  let move = "charge";
  const extra = { isCounterAttack: isCounter };
  const lowAmmo = ai.punchesLeft <= 1 && ai.kicksLeft <= 1;
  const playerThreat = state.p1.sp >= ULT_COST || state.p1.sp >= SPECIAL_COMBO_COST;
  const provokeRoll = diff.provokeChance || 0.22;

  const basePools = ai.teleportOnDoublePunch
    ? [["P","P","K","P"], ["P","P","K"], ["P","P","P"], ["P","K","P"]]
    : [["P","P","K","P"], ["P","K","P","K"], ["K","P","K","P"], ["P","P","K"], ["P","K","P"], ["K","P","K"], ["K","K","P"]];
  const validCombos = basePools.filter((sq) => sq.filter((x) => x === "P").length <= ai.punchesLeft && sq.filter((x) => x === "K").length <= ai.kicksLeft);

  if (opts.forceCombo) {
    if (validCombos.length > 0) {
      move = "chain";
      extra.seq = validCombos[Math.floor(Math.random() * validCombos.length)];
      if (ai.sp >= SPECIAL_COMBO_COST) extra.spBoost = true;
    } else if (ai.sp >= SPECIAL_COST) {
      move = "combo";
    } else if (ai.kicksLeft > 0) {
      move = "kick";
    } else {
      move = "light";
    }
  } else if (lowAmmo && Math.random() < 0.8) {
    move = "charge";
  } else if (ai.sp >= ULT_COST && Math.random() < Math.min(0.95, diff.ultChance + smartBoost * 0.5) && !isCounter) {
    move = "heavy";
  } else if (!ai.provoked && ai.sp < ULT_COST && gameMode === "story" && Math.random() < provokeRoll && !isCounter) {
    // Los enemigos del modo historia provocan más a menudo!
    move = "charge";
  } else if (playerThreat && ai.guardsLeft > 0 && Math.random() < Math.min(0.48, diff.parryChance + 0.14)) {
    move = Math.random() < 0.52 ? "parry" : "guard";
  } else if ((ai.punchesLeft > 0 || ai.kicksLeft > 0) && (isCounter || effDiff === "god" || Math.random() < Math.min(0.96, diff.comboChance + smartBoost))) {
    // En Dificultad Dios los enemigos hacen combos casi todo el tiempo!
    if (validCombos.length > 0) {
      move = "chain";
      extra.seq = validCombos[Math.floor(Math.random() * validCombos.length)];
      if (ai.sp >= SPECIAL_COMBO_COST && Math.random() < (effDiff === "god" ? 0.82 : 0.48)) extra.spBoost = true;
    } else if (ai.sp >= SPECIAL_COST) move = "combo";
    else if (ai.kicksLeft > 0) move = "kick";
    else if (ai.punchesLeft > 0) move = "light";
  } else if (ai.guardsLeft > 0 && Math.random() < diff.parryChance + smartBoost * 0.4) {
    move = "parry";
  } else if (ai.guardsLeft > 0 && Math.random() < diff.guardChance + smartBoost * 0.4) {
    move = "guard";
  }
  state.turn = "animating";
  syncUI();
  const helpers = (gameMode === "story" && state.extraEnemies && !isCounter)
    ? state.extraEnemies.filter((e) => e.hp > 0)
    : [];
  if (helpers.length > 0) {
    state.pendingBackupAttacks = helpers;
    executeTurnMove(ai, state.p1, move === "charge" || move === "guard" || move === "parry" ? "light" : move, extra);
    return;
  }
  state.pendingBackupAttacks = [];
  executeTurnMove(ai, state.p1, move, extra);
}
// ---- PLAYER INPUT & COMBO BUFFER ----
function dispatchMyMove(moveType, extra = {}) {
  const myKey = mySideKey();
  const oppKey = oppSideKey();
  if (!state || state.turn !== myKey) return;
  const wasCounter = counterWindow > 0;
  counterWindow = 0;
  if (wasCounter) extra.isCounterAttack = true;
  state.turn = "animating";
  syncUI();
    if (isOnlineActive()) net.send({ type: "move", actor: myKey, moveType, extra });
  executeTurnMove(state[myKey], state[oppKey], moveType, extra);
}
function flushComboBuffer() {
  const myKey = mySideKey();
  if (!state || state.turn !== myKey) return;
  if (comboBuffer.length === 0) return;
  const seq = [...comboBuffer];
  const spBoost = comboSpBoost;
  comboBuffer = []; comboSpBoost = false; comboTimer = 0; lastComboSig = "";
  updateComboBarUI();
  if (seq.length === 1 && !spBoost && (seq[0] === "P" || seq[0] === "K")) {
    dispatchMyMove(seq[0] === "P" ? "light" : "kick");
  } else {
    dispatchMyMove("chain", { seq, spBoost });
  }
}
function pushComboToken(tok) {
  const myKey = mySideKey();
  if (!state || state.turn !== myKey || (introSeq && introSeq.active) || actionSeq) return;
  const me = state[myKey];
  const usedP = comboBuffer.filter((k) => k === "P").length;
  const usedK = comboBuffer.filter((k) => k === "K").length;
  if (tok === "P" && usedP >= me.punchesLeft) { ui.combatLog.textContent = "⚠️ Sin puños restantes."; return; }
  if (tok === "K" && usedK >= me.kicksLeft) { ui.combatLog.textContent = "⚠️ Sin patadas restantes."; return; }
  sfxUiClick();
  const maxLen = me.maxComboLen || 4;
  comboBuffer.push(tok);
  comboTimer = COMBO_WINDOW;
  updateComboBarUI();
  syncUI();
  if (comboBuffer.length >= maxLen) flushComboBuffer();
}
function onPlayerAction(type) {
  const myKey = mySideKey();
    if (!state || state.turn !== myKey || (introSeq && introSeq.active) || actionSeq) return;
  if (type === "light") { pushComboToken("P"); return; }
  if (type === "kick") { pushComboToken("K"); return; }
  const me = state[myKey];
  if (type === "combo") {
    if (comboBuffer.length > 0) {
      if (me.sp >= SPECIAL_COMBO_COST) {
        sfxUiClick();
        comboSpBoost = !comboSpBoost;
        comboTimer = COMBO_WINDOW;
        syncUI();
      }
      return;
    }
    if (me.sp < SPECIAL_COST) return;
  }
  if (type === "heavy" && (me.sp < ULT_COST || comboBuffer.length > 0)) return;
  if ((type === "guard" || type === "parry") && (me.guardsLeft <= 0 || comboBuffer.length > 0)) return;
  if (type === "charge" && (comboBuffer.length > 0 || provokesThisTurn >= getStoryProvokeMax())) return;
  sfxUiClick();
  dispatchMyMove(type);
  }
// ---- PHYSICS & LOOP ----
function updateFighterPhysics(f, dt) {
  const skipGravity = activeUlt && !activeUlt.recovering && (
    activeUlt.style === "sun" && f === activeUlt.attacker ||
    activeUlt.style === "lightning" ||
    activeUlt.style === "wind" ||
    activeUlt.style === "void" ||
    activeUlt.style === "agent" && f === activeUlt.attacker
  );
  if (f.hitstun > 0 || f.defeated) {
    f.x += f.vx * (dt * 60);
    f.vx *= Math.pow(0.84, dt * 60);
    f.x = Math.max(WORLD_MIN_X, Math.min(WORLD_MAX_X, f.x));
  } else {
    f.vx *= Math.pow(0.75, dt * 60);
  }
  if (!skipGravity && (f.y < GROUND_Y || f.vy !== 0)) {
    f.vy += 24 * dt;
    f.y += f.vy * (dt * 60) * 0.36;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      const isTitanBounce = activeUlt && activeUlt.style === "titan_king" && f === activeUlt.defender;
      if ((f.defeated || isTitanBounce) && Math.abs(f.vy) > 3.6) {
        f.vy = -f.vy * (isTitanBounce ? 0.52 : 0.35);
           spawnDust(f.x, GROUND_Y, f.side, 6);
        cam.shake = Math.max(cam.shake, 8);
      } else {
        if (f.vy > 4.5) spawnDust(f.x, GROUND_Y, f.side, 4);
        f.vy = 0;
      }
    }
  }
  if (f.flash > 0) f.flash--;
  if (f.hitstun > 0) f.hitstun--;
  if (f.rageFlashTimer > 0) f.rageFlashTimer = Math.max(0, f.rageFlashTimer - dt);
  if (!f.defeated && !actionSeq && f.hitstun <= 0 && !f.guarding && !f.parrying && f.hp > 0 && f.hp / f.maxHp <= TIRED_HP_THRESHOLD) {
    f.targetPose = POSES.tiredIdle;
  }
  lerpPose(f.pose, f.targetPose, Math.min(1, (f.hitstun > 0 ? 0.34 : 0.22) * (dt * 60)));
}
function renderMoveListModal() {
  const me = (state && state[mySideKey()]) || FIGHTERS.find((x) => x.id === p1Id) || FIGHTERS[0];
  $("movelist-title").textContent = `Movimientos · ${me.name}`;
  const grid = $("movelist-grid");
  grid.innerHTML = "";
  (me.moves || []).forEach((m) => {
    const row = document.createElement("div");
    row.className = "move-row";
    row.innerHTML = `<span class="move-key">${m.key}</span><div class="move-body"><strong>${m.name}</strong><span class="move-type">${m.type}</span><p>${m.info}</p></div>`;
    grid.appendChild(row);
      });
}
// Brillo de las chispas: un solo dibujo por color en vez de un degradado nuevo por chispa
const emberGlows = {};
function emberGlow(col) {
  if (emberGlows[col]) return emberGlows[col];
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = s.getContext("2d"), rg = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  rg.addColorStop(0, `rgba(${col},1)`);
  rg.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 64);
  return (emberGlows[col] = s);
}
function renderLoop(now) {
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  tick++;
  fpsAccum += rawDt; fpsFrames++;
  if (fpsAccum >= 0.5) {
    if (activeScreen === "fight") ui.headerFps.textContent = `${Math.round(fpsFrames / fpsAccum)} FPS`;
    fpsAccum = 0; fpsFrames = 0;
  }
  // 10-second turn timer countdown!
  if (activeScreen === "fight" && state && !(introSeq && introSeq.active) && !activeUlt && !actionSeq && (state.turn === "p1" || state.turn === "p2")) {
    turnTimer -= rawDt;
    const sec = Math.max(0, Math.ceil(turnTimer));
    if (sec !== lastTimerSec) {
      lastTimerSec = sec;
      if (sec <= 3 && sec > 0 && state.turn === mySideKey()) sfxTimerTick(true);
    }
    updateTurnTimerUI();
    if (turnTimer <= 0 && (state.turn === mySideKey() || (!isOnlineActive() && state.turn === "p2"))) {
      handleTurnTimeout(state.turn, isOnlineActive());
    }
  }
  // Real-time Parry counter-combo window countdown
  if (activeScreen === "fight" && state && state.turn === mySideKey() && counterWindow > 0 && !actionSeq) {
    counterWindow -= rawDt;
    updateComboBarUI();
    if (counterWindow <= 0) {
      counterWindow = 0;
      if (comboBuffer.length > 0) flushComboBuffer();
      else syncUI();
    }
  } else if (activeScreen === "fight" && state && state.turn === mySideKey() && comboBuffer.length > 0) {
    comboTimer -= rawDt;
    updateComboBarUI();
    if (comboTimer <= 0) flushComboBuffer();
  }
  // Live atmospheric backdrop + cinematic drifting particles on Start / Title screen
  if (activeScreen === "portal" && ui.startBgCanvas) {
    const sc = setupCanvasDPR(ui.startBgCanvas, 1120, 540);
    const pan = 560 + Math.sin(tick * 0.0022) * 140;
    sc.save();
    sc.scale(1120 / WORLD_W, 540 / H);
    drawStageScene(sc, "forest", tick, pan, WORLD_W, H, GROUND_Y, null, 0.14, { ambientGlow: true });
    drawWeather(sc, "forest", tick, WORLD_W, GROUND_Y, getGfx().weatherCount);
    sc.restore();

    // Foreground glowing embers, golden stardust & interactive breeze particles
    const maxP = gfxQuality === "low" ? 32 : gfxQuality === "medium" ? 56 : startParticles.length;
    sc.save();
    for (let i = 0; i < maxP; i++) {
      const sp = startParticles[i];
      sp.x += sp.vx + Math.sin(tick * 0.018 + sp.ph) * 0.35;
      sp.y += sp.vy;
      if (startPointer.active) {
        const dx = sp.x - startPointer.x;
        const dy = sp.y - startPointer.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 16 && distSq < 19000) {
          const push = (1 - distSq / 19000) * 0.85;
          sp.x += (dx / Math.sqrt(distSq)) * push;
          sp.y += (dy / Math.sqrt(distSq)) * push;
        }
      }
      if (sp.y < -18) { sp.y = 556; sp.x = Math.random() * 1120; }
      if (sp.x < -18) sp.x = 1138;
      if (sp.x > 1138) sp.x = -18;
      const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tick * 0.055 + sp.ph * 2));
      const a = sp.alpha * pulse;
      const col = sp.kind === "ember" ? "251,191,36" : sp.kind === "gold" ? "254,240,138" : "190,242,100";
      if (gfxQuality !== "low") {
        const gr = sp.r * 5.2;
        sc.globalAlpha = a * 0.55;
        sc.drawImage(emberGlow(col), sp.x - gr, sp.y - gr, gr * 2, gr * 2);
        sc.globalAlpha = 1;
      }
      sc.fillStyle = `rgba(255,251,235,${Math.min(1, a * 1.1)})`;
      sc.beginPath(); sc.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); sc.fill();
    }
    sc.restore();
  }
  // Animated Fighter Select Preview: walk-in entrance, constant breathing, periodic head/shoulder warmup!
  if (activeScreen === "select" && menuPage === 2) {
    const pc = setupCanvasDPR(ui.previewCanvas, 1120, 285);
    const [f1, f2] = getEffectiveFighters();
    pc.save();
    pc.beginPath(); pc.rect(0, 0, 560, 285); pc.clip();
    drawElementalBackdrop(pc, f1, 560, 285, tick);
    pc.restore();
    pc.save();
    pc.translate(560, 0);
    pc.beginPath(); pc.rect(0, 0, 560, 285); pc.clip();
    drawElementalBackdrop(pc, f2, 560, 285, tick);
    pc.restore();

    const drawSlotFighter = (fighter, anim, slotSide, offsetX) => {
      if (!fighter) return;
      if (anim.id !== fighter.id) {
        anim.id = fighter.id;
        anim.walkP = 0;
        anim.warmT = 2.4 + Math.random() * 1.4;
        anim.warmDur = 0;
      }
      if (anim.walkP < 1) {
        anim.walkP = Math.min(1, anim.walkP + rawDt * 1.75);
      } else {
        anim.warmT -= rawDt;
        if (anim.warmT <= 0 && anim.warmDur <= 0) {
          anim.warmDur = 0.92;
          anim.warmType = (anim.warmType + 1) % 2; // 0: head crack, 1: shoulder roll
          anim.warmT = 3.2 + Math.random() * 1.8;
        }
        if (anim.warmDur > 0) anim.warmDur = Math.max(0, anim.warmDur - rawDt);
      }
      const ease = 1 - Math.pow(1 - anim.walkP, 3);
      const startX = slotSide === 1 ? -110 : 670;
      const targetX = slotSide === 1 ? 305 : 255;
      const fx = startX + (targetX - startX) * ease;
      const isWalking = anim.walkP < 0.98;
      const stride = isWalking ? Math.sin(tick * 0.28) * 18 : 0;
      const breath = Math.sin(tick * 0.065 + (slotSide === 1 ? 0 : 1.7));
      const basePose = clonePose(isWalking ? POSES.walk : getIdlePose(fighter.style));
      if (isWalking) {
        basePose.frontFoot[0] += stride;
        basePose.backFoot[0] -= stride;
        basePose.hipY += Math.abs(Math.sin(tick * 0.28)) * 4;
      } else {
        // Constant breathing motion
        basePose.squashY = 1 + breath * 0.025;
        basePose.squashX = 1 - breath * 0.015;
        basePose.hipY += breath * 2.2;
        basePose.frontHand[1] += breath * 2.8;
        basePose.backHand[1] += breath * 2.2;
        // Periodic head / shoulder warmup adjustment
        if (anim.warmDur > 0) {
          const wp = Math.sin((anim.warmDur / 0.92) * Math.PI);
          if (anim.warmType === 0) {
            basePose.torsoLean += wp * 0.14;
            basePose.bodyRot += wp * 0.07 * slotSide;
          } else {
            basePose.frontHand[1] -= wp * 18;
            basePose.backHand[1] -= wp * 10;
            basePose.squashX += wp * 0.04;
          }
        }
      }

      pc.save();
      pc.translate(offsetX, 0);
      pc.beginPath(); pc.rect(0, 0, 560, 285); pc.clip();
      const actor = {
        ...fighter,
        side: slotSide,
        x: fx,
        y: 256,
        scaleOverride: 1.55,
        pose: basePose,
        flash: 0,
        hitstun: 0,
        turnedBack: false
      };
      pc.fillStyle = "rgba(0,0,0,0.42)";
      pc.beginPath(); pc.ellipse(fx, 262, fighter.wideBody ? 58 : 42, 10, 0, 0, Math.PI * 2); pc.fill();
      drawWarriorBody(pc, actor, fx, 256, tick, { rimColor: getStageRimColor(isOnlineActive() ? hostStageVote : stageId) });
      pc.restore();
    };

    drawSlotFighter(f1, previewAnim.p1, 1, 0);
    drawSlotFighter(f2, previewAnim.p2, -1, 560);
    pc.strokeStyle = "rgba(246,196,69,0.55)"; pc.lineWidth = 2;
    pc.beginPath(); pc.moveTo(560, 0); pc.lineTo(560, 285); pc.stroke();
  }
  if (activeScreen === "fight" && state) {
    if (hitstopTimer > 0) {
      hitstopTimer -= rawDt;
    } else {
      const gfx = getGfx();
      const dt = rawDt * timeScale;
      let targetZoom = 1.0, targetY = H / 2, targetLB = 0, darkness = 0;
      const midX = (state.p1.x + state.p2.x) * 0.5;
      const dist = Math.abs(state.p1.x - state.p2.x);
      let targetX = Math.max(VIEW_W / 2, Math.min(WORLD_W - VIEW_W / 2, midX));
      if (introSeq && introSeq.active) {
        introSeq.t += dt;
        targetLB = 32;
          if (introSeq.phase === "pan") {
          targetZoom = 1.06;
          if (introSeq.t > 0.7) { introSeq.phase = "p1"; introSeq.t = 0; }
        } else if (introSeq.phase === "p1") {
          state.p1.x += (P1_HOME - state.p1.x) * Math.min(1, dt * 8);
          targetZoom = 1.22; targetX = state.p1.x + 80; targetY = 248;
          if (Math.abs(state.p1.x - P1_HOME) < 8 && introSeq.t > 0.35) {
            state.p1.x = P1_HOME; state.p1.targetPose = state.p1.idlePose;
            introSeq.phase = "p2"; introSeq.t = 0;
          }
        } else if (introSeq.phase === "p2") {
          state.p2.x += (P2_HOME - state.p2.x) * Math.min(1, dt * 8);
          targetZoom = 1.22; targetX = state.p2.x - 80; targetY = 248;
          if (Math.abs(state.p2.x - P2_HOME) < 8 && introSeq.t > 0.35) {
            state.p2.x = P2_HOME; state.p2.targetPose = state.p2.idlePose;
            if (introSeq.lines.length > 0) { introSeq.phase = "dialogue"; introSeq.typedChars = 0; introSeq.typeTimer = 0; updateIntroUI(); }
            else finishIntroSequence();
          }
                  } else if (introSeq.phase === "dialogue") {
          const cur = introSeq.lines[introSeq.lineIdx] || ["", ""];
          const isP1 = cur[0] === state.p1.shortName || cur[0] === state.p1.name;
          targetZoom = 1.18; targetX = isP1 ? state.p1.x + 90 : state.p2.x - 90; targetY = 242;
          if (introSeq.typedChars < cur[1].length) {
            introSeq.typeTimer += dt;
            if (introSeq.typeTimer > 0.02) { introSeq.typeTimer = 0; introSeq.typedChars += 2; updateIntroUI(); }
          }
        }
      } else if (activeUlt) {
        targetLB = 40;
        darkness = activeUlt.style === "agent" ? 0.84 : 0.62;
        targetX = activeUlt.camTargetX || midX;
        targetY = activeUlt.camTargetY || H / 2;
        targetZoom = activeUlt.camTargetZoom || 1.08;
      } else if (state.turn === "gameover" && state.winner) {
        targetLB = state.winner.victoryAnim === 1 ? 42 : 28;
        targetZoom = state.winner.victoryAnim === 1 ? 1.32 : 1.22;
        targetX = state.winner.x; targetY = 236; darkness = state.winner.victoryAnim === 1 ? 0.34 : 0.16;
      } else if (provokeZoom && provokeZoom.timer > 0) {
        provokeZoom.timer -= rawDt;
        targetZoom = 1.24;
        targetX = provokeZoom.target.x;
        targetY = 232;
        if (provokeZoom.timer <= 0) provokeZoom = null;
      } else {
        targetZoom = storyCamZoomOverride || Math.max(0.84, Math.min(1.08, 920 / Math.max(600, dist + 280)));
      }
            cam.zoom += (targetZoom - cam.zoom) * Math.min(1, rawDt * 6);
      const halfVisW = (VIEW_W / 2) / cam.zoom;
      const clampedTargetX = Math.max(halfVisW - 20, Math.min(WORLD_W - halfVisW + 20, targetX));
      cam.x += (clampedTargetX - cam.x) * Math.min(1, rawDt * 6);
      cam.y += (targetY - cam.y) * Math.min(1, rawDt * 6);
      letterbox += (targetLB - letterbox) * Math.min(1, rawDt * 8);
      updateActionSeq(dt);
      updateFighterPhysics(state.p1, dt);
      updateFighterPhysics(state.p2, dt);
      const c = setupCanvasDPR(ui.arenaCanvas, VIEW_W, H);
      const sx = cam.shake > 0.2 ? (Math.random() - 0.5) * cam.shake : 0;
      const sy = cam.shake > 0.2 ? (Math.random() - 0.5) * cam.shake : 0;
      cam.shake *= Math.pow(0.84, rawDt * 60);
      const rim = getStageRimColor(stageId);
      c.clearRect(0, 0, VIEW_W, H);
      c.save();
      c.translate(VIEW_W / 2 + sx, H / 2 + sy);
      c.scale(cam.zoom, cam.zoom);
      c.translate(-cam.x, -cam.y);
            drawStageScene(c, stageId, tick, cam.x, WORLD_W, H, GROUND_Y, null, darkness, {
        stageDamage, dt, ambientGlow: gfx.ambientGlow, voidAbsorbed
      });
      if (gfx.reflections) {
        drawWarriorBody(c, state.p1, state.p1.x, GROUND_Y + 6, tick, { isReflection: true, alpha: 0.14, rimColor: rim });
        drawWarriorBody(c, state.p2, state.p2.x, GROUND_Y + 6, tick, { isReflection: true, alpha: 0.14, rimColor: rim });
      }
      [state.p1, state.p2].forEach((f) => {
        const airFade = Math.max(0.2, 1 - (GROUND_Y - f.y) / 260);
        c.fillStyle = `rgba(0,0,0,${0.54 * airFade})`;
        c.beginPath(); c.ellipse(f.x, GROUND_Y + 4, (f.wideBody ? 56 : 36) * (f.scaleOverride || 1) * airFade, 9 * airFade, 0, 0, Math.PI * 2); c.fill();
      });
      const pStep = dt * 60;
      for (let i = 0; i < armorPieces.length; i++) {
        const sh = armorPieces[i];
        if (!sh.settled) {
          sh.x += sh.vx * pStep; sh.y += sh.vy * pStep; sh.vy += 0.42 * pStep; sh.rot += sh.vrot * pStep;
          if (sh.y > GROUND_Y + 3) {
                      sh.y = GROUND_Y + 3;
            if (Math.abs(sh.vy) > 1.8) { sh.vy *= -0.34; sh.vx *= 0.68; sh.vrot *= 0.55; }
            else { sh.vy = 0; sh.vx = 0; sh.vrot = 0; sh.settled = true; }
          }
        }
        drawDroppedArmorPiece(c, sh);
      }
      // Rising rocks stacking one over another during Golem Phase 2 reassembly cinematic
      if (golemRisingRocks.length > 0) {
        golemRisingRocks.forEach((rk) => {
          rk.progress = Math.min(1, rk.progress + rawDt * 0.42);
          const ease = rk.progress * rk.progress * (3 - 2 * rk.progress);
          const rx = rk.x + (rk.tx - rk.x) * ease;
          const ry = rk.y + (rk.ty - rk.y) * ease;
          rk.rot += rawDt * 1.8;
          c.save();
          c.translate(rx, ry);
          c.rotate(rk.rot);
          c.fillStyle = "#57534e";
          c.strokeStyle = "#fbbf24";
          c.lineWidth = 1.6;
          c.fillRect(-rk.s * 0.5, -rk.s * 0.45, rk.s, rk.s * 0.9);
          c.strokeRect(-rk.s * 0.5, -rk.s * 0.45, rk.s, rk.s * 0.9);
          c.restore();
        });
      }
      // Giant boulder projectile hurled by 2x Golem Phase 2
      if (storyRockProjectile && storyRockProjectile.active) {
        const rp = storyRockProjectile;
        rp.x += rp.vx * pStep;
        rp.y += rp.vy * pStep;
        rp.vy += 0.34 * pStep;
        rp.rot += 0.14 * pStep;
        c.save();
        c.translate(rp.x, rp.y);
        c.rotate(rp.rot);
        c.fillStyle = "#44403c";
        c.strokeStyle = "#f59e0b";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-rp.r, -rp.r * 0.4); c.lineTo(-rp.r * 0.4, -rp.r);
        c.lineTo(rp.r * 0.7, -rp.r * 0.8); c.lineTo(rp.r, rp.r * 0.2);
        c.lineTo(rp.r * 0.3, rp.r * 0.9); c.lineTo(-rp.r * 0.8, rp.r * 0.6);
        c.closePath(); c.fill(); c.stroke();
        c.restore();
        if (rp.x <= state.p1.x + 28 || rp.y >= GROUND_Y) {
          rp.active = false;
          storyRockProjectile = null;
          cam.shake = 22;
          sfxMapBreak(1.6);
          spawnSparks(state.p1.x, state.p1.y - 70, "#fbbf24", 24, 9, true);
          dealDamage(rp.golem, state.p1, rp.dmg, 10, { armorDmg: 8, launch: 7, shake: 18, label: "¡ROCA!", big: true });
          if (state.p1.hp <= 0) { finishRound(false); }
          else {
            rp.golem.targetPose = rp.golem.idlePose;
            finalizeTurnSwitch(rp.golem);
          }
        }
      }
      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i];
        g.alpha -= rawDt * 2.2;
        if (g.alpha <= 0) { ghosts.splice(i, 1); continue; }
        drawWarriorBody(c, g.f, g.x, g.y, tick, { isGhost: true, alpha: g.alpha, rimColor: rim });
      }
      // Earth pillars back layer if active
      if (activeUlt && activeUlt.earthPillars && activeUlt.earthPillars.active) {
        drawEarthPillars(c, activeUlt.defender.x, GROUND_Y, activeUlt.earthPillars.offset, activeUlt.earthPillars.height, activeUlt.earthPillars.monolith);
      }
      // Story Mode 1v2 / 1v3 backup enemies rendered staggered in depth behind lead enemy
      if (state.extraEnemies && state.extraEnemies.length > 0) {
        state.extraEnemies.forEach((ex, idx) => {
          if (ex.y < GROUND_Y || ex.vy < 0) {
            ex.y += (ex.vy || 0) * pStep;
            ex.vy = (ex.vy || 0) + 0.55 * pStep;
            if (ex.y >= GROUND_Y) {
              ex.y = GROUND_Y;
              ex.vy = 0;
              spawnSparks(ex.x, GROUND_Y - 12, "#bae6fd", 8, 5, false);
            }
          }
          const exScale = Math.max(0.76, 0.88 - idx * 0.045);
          const airFade = Math.max(0.2, 1 - (GROUND_Y - ex.y) / 260);
          c.fillStyle = `rgba(0,0,0,${0.44 * airFade})`;
          c.beginPath(); c.ellipse(ex.x, GROUND_Y + 4, 30 * exScale, 7.5, 0, 0, Math.PI * 2); c.fill();
          drawWarriorBody(c, ex, ex.x, ex.y, tick, { rimColor: rim, scaleMult: exScale, alpha: 0.9, hideDefenseVisuals: true });
          // Compact overhead HP bar for backup enemy
          const bw = 54, bx = ex.x - bw / 2, by = ex.y - 142 * exScale;
          c.fillStyle = "rgba(0,0,0,0.72)";
          c.fillRect(bx - 1, by - 1, bw + 2, 7);
          c.fillStyle = "#ef4444";
          c.fillRect(bx, by, bw * Math.max(0, ex.hp / ex.maxHp), 5);
          c.font = "bold 10px sans-serif";
          c.textAlign = "center";
          c.fillStyle = "#fef08a";
          c.fillText(ex.shortName, ex.x, by - 4);
        });
      }
      if (actionSeq && actionSeq.attacker === state.p1) {
        drawWarriorBody(c, state.p2, state.p2.x, state.p2.y, tick, { rimColor: rim, hideDefenseVisuals: mySideKey() !== "p2" });
        drawWarriorBody(c, state.p1, state.p1.x, state.p1.y, tick, { rimColor: rim, hideDefenseVisuals: mySideKey() !== "p1" });
      } else {
        drawWarriorBody(c, state.p1, state.p1.x, state.p1.y, tick, { rimColor: rim, hideDefenseVisuals: mySideKey() !== "p1" });
        drawWarriorBody(c, state.p2, state.p2.x, state.p2.y, tick, { rimColor: rim, hideDefenseVisuals: mySideKey() !== "p2" });
      }




                                          // ---- UNIQUE CINEMATIC ULTIMATE VFX ----
      if (activeUlt) {
        const u = activeUlt;
        if (u.sun && u.sun.active) {
          drawGiantSun(c, u.sun.x, u.sun.y, u.sun.r, tick, gfx.bloom);
        }
        if (u.titanFists && u.titanFists.length > 0) {
          u.titanFists.forEach((ft) => drawTitanFist(c, ft.x, ft.y, ft.scale, ft.rot, gfx.bloom));
        }
        if (u.fireCone && u.fireCone.active) {
                drawFireBreathCone(c, u.attacker.x + u.attacker.side * 46 * (u.attacker.scaleOverride || 1) * 0.4, u.attacker.y - 108 * (u.attacker.scaleOverride || 1) * 0.85, u.attacker.side, u.fireCone.len, u.fireCone.width, tick, gfx.bloom);
        }
        if (u.tornado && u.tornado.active) {
          drawTornadoVortex(c, u.defender.x, GROUND_Y, u.tornado.h, 88, tick);
        }
        if (u.voidOrb && u.voidOrb.active) {
          drawVoidSingularity(c, u.defender.x, u.defender.y - 84, u.voidOrb.r, tick, gfx.bloom);
        }
        if (u.crosshair && u.crosshair.active) {
          drawTacticalCrosshair(c, u.defender.x, u.defender.y - 82, u.crosshair.r, tick);
        }
        if (u.style === "lightning" && tick % 4 === 0 && !u.recovering) {
          drawLightningBolt(c, u.defender.x + (Math.random() - 0.5) * 180, GROUND_Y - 340, u.defender.x, u.defender.y - 70, 28, "#fde047", 2.4, 1);
        }
      }
      for (let i = smearArcs.length - 1; i >= 0; i--) {
        const sm = smearArcs[i];
        sm.life -= rawDt * 5.6;
           if (sm.life <= 0) { smearArcs.splice(i, 1); continue; }
        c.save(); c.globalAlpha = sm.life; c.translate(sm.x, sm.y); c.scale(sm.dir, 1);
        c.strokeStyle = sm.color; c.lineWidth = 12 * sm.life; c.lineCap = "round";
        c.beginPath(); c.arc(0, 0, sm.r, sm.aStart, sm.aEnd); c.stroke();
        c.strokeStyle = "#fff"; c.lineWidth = 3.5 * sm.life; c.stroke();
        c.restore();
      }
      drawWeather(c, stageId, tick, WORLD_W, GROUND_Y, gfx.weatherCount, voidAbsorbed);
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.r += (sw.maxR - sw.r) * Math.min(1, rawDt * 12);
        sw.life -= rawDt * 3.0;
        if (sw.life <= 0) { shockwaves.splice(i, 1); continue; }
        c.globalAlpha = sw.life; c.strokeStyle = sw.color; c.lineWidth = sw.lw * sw.life;
        c.beginPath(); c.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
           p.x += p.vx * pStep; p.y += p.vy * pStep; p.vy += p.gravity * pStep;
        p.life -= rawDt * (p.smoke ? 1.25 : 1.55);
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        c.globalAlpha = Math.max(0, Math.min(1, p.life)); c.fillStyle = p.color;
        const sz = p.smoke ? p.size * (1.3 - p.life * 0.3) : p.size;
        c.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
      }
      c.globalAlpha = 1;
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const ft = floatingTexts[i];
        ft.y += ft.vy * (rawDt * 60); ft.vy *= Math.pow(0.95, rawDt * 60); ft.life -= rawDt * 1.1;
        if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
        c.globalAlpha = Math.min(1, ft.life * 1.5);
        c.font = ft.big ? "900 30px 'Trebuchet MS', sans-serif" : "900 21px 'Trebuchet MS', sans-serif";
        c.textAlign = "center"; c.strokeStyle = "#090405"; c.lineWidth = 4.5;
        c.strokeText(ft.text, ft.x, ft.y); c.fillStyle = ft.color; c.fillText(ft.text, ft.x, ft.y);
      }
      c.globalAlpha = 1;
      c.restore();
            // Cinematic speedlines on medium/high graphics during ultimates!
      if (activeUlt && !activeUlt.recovering && gfx.speedlines) {
        drawSpeedLines(c, VIEW_W, H, activeUlt.attacker.ultColor, tick, gfx.postFx ? 22 : 14);
      }
      // Subtle cinematic vignette on high graphics!
      if (gfx.postFx) {
        const vg = c.createRadialGradient(VIEW_W * 0.5, H * 0.5, VIEW_W * 0.32, VIEW_W * 0.5, H * 0.5, VIEW_W * 0.68);
        vg.addColorStop(0, "rgba(0,0,0,0)");
        vg.addColorStop(1, activeUlt ? "rgba(0,0,0,0.58)" : "rgba(0,0,0,0.28)");
        c.fillStyle = vg;
        c.fillRect(0, 0, VIEW_W, H);
      }
      if (screenFlash) {
        c.globalAlpha = Math.max(0, screenFlash.alpha); c.fillStyle = screenFlash.color;
        c.fillRect(0, 0, VIEW_W, H); c.globalAlpha = 1;
        screenFlash.alpha -= rawDt * 2.8;
        if (screenFlash.alpha <= 0) screenFlash = null;
      }
      if (letterbox > 0.5) {
        c.fillStyle = "#030204";
        c.fillRect(0, 0, VIEW_W, letterbox); c.fillRect(0, H - letterbox, VIEW_W, letterbox);
           }
      if (banner) {
        banner.life -= rawDt;
        if (banner.life <= 0) banner = null;
        else {
          const p = 1 - banner.life / banner.maxLife;
          const slamScale = p < 0.14 ? 1.7 - (p / 0.14) * 0.7 : 1.0;
          const alpha = p > 0.78 ? (1 - p) / 0.22 : Math.min(1, p * 8);
          c.save(); c.globalAlpha = Math.max(0, alpha);
          c.translate(VIEW_W / 2, H / 2 - 12); c.scale(slamScale, slamScale); c.textAlign = "center";
          c.fillStyle = "rgba(0,0,0,0.62)"; c.fillRect(-VIEW_W, -42, VIEW_W * 2, 84);
          c.fillStyle = banner.color; c.fillRect(-VIEW_W, -42, VIEW_W * 2, 3); c.fillRect(-VIEW_W, 39, VIEW_W * 2, 3);
          c.font = "900 italic 54px 'Trebuchet MS', Impact, sans-serif";
          c.lineWidth = 7; c.strokeStyle = "#160708"; c.strokeText(banner.text, 0, 12);
          c.fillStyle = "#fff8dc"; c.fillText(banner.text, 0, 12);
          if (banner.sub) { c.font = "900 17px 'Trebuchet MS', sans-serif"; c.fillStyle = banner.color; c.fillText(banner.sub, 0, 33); }
          c.restore();
        }
          }
    }
  }
  requestAnimationFrame(renderLoop);
}


                                                  // ---- EVENTS ----
function syncStartScreenState() {
  if (ui.startPressWrap) ui.startPressWrap.classList.toggle("hidden", startUnlocked);
  if (ui.startMenuWrap) ui.startMenuWrap.classList.toggle("hidden", !startUnlocked);
  
}
function openStartMenu() {
  startUnlocked = true;
  syncStartScreenState();
  showScreen("portal");
}
function toggleSettingsDropdown(forceState) {
  if (!ui.settingsDropdown || !ui.btnSettingsGear) return;
  const open = typeof forceState === "boolean"
    ? forceState
    : ui.settingsDropdown.classList.contains("hidden");
  ui.settingsDropdown.classList.toggle("hidden", !open);
  ui.btnSettingsGear.classList.toggle("open", open);
  ui.btnSettingsGear.setAttribute("aria-expanded", String(open));
}
if (ui.btnSettingsGear) {
  ui.btnSettingsGear.addEventListener("click", (e) => {
    e.stopPropagation();
    sfxUiClick();
    toggleSettingsDropdown();
  });
}
if (ui.settingsDropdown) {
  ui.settingsDropdown.addEventListener("click", (e) => e.stopPropagation());
}
document.addEventListener("click", (e) => {
  if (ui.settingsWrap && !ui.settingsWrap.contains(e.target)) {
    toggleSettingsDropdown(false);
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && ui.settingsDropdown && !ui.settingsDropdown.classList.contains("hidden")) {
    toggleSettingsDropdown(false);
    return;
  }
  if (activeScreen === "portal" && !startUnlocked) {
    if (ui.nameModal && !ui.nameModal.classList.contains("hidden")) return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;
    e.preventDefault();
    sfxUiClick();
    openStartMenu();
  }
});

$("btn-press-start").addEventListener("click", () => { sfxUiClick(); openStartMenu(); });
$("nav-story").addEventListener("click", () => {
  sfxUiClick();
  gameMode = "story";
  openStoryEntry();
});

// Story Mode: Save / Continue modal
document.querySelectorAll("[data-story-diff]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const val = btn.dataset.storyDiff;
    if (!["easy", "normal", "god"].includes(val)) return;
    sfxUiClick();
    pendingStoryNewDiff = val;
    syncStoryDiffPickerUI();
  });
});
if (ui.btnStoryContinue) {
  ui.btnStoryContinue.addEventListener("click", () => {
    sfxUiClick();
    storySave = loadStorySave() || createInitialStorySave("normal");
    ui.storySaveModal.classList.add("hidden");
    showScreen("storyMap");
    renderStoryMap();
  });
}
if (ui.btnStoryNew) {
  ui.btnStoryNew.addEventListener("click", () => {
    sfxUiClick();
    const chosenDiff = ["easy", "normal", "god"].includes(pendingStoryNewDiff) ? pendingStoryNewDiff : "normal";
    clearStorySave();
    storySave = createInitialStorySave(chosenDiff);
    persistStorySave(storySave);
    selectedStoryNodeId = "n0_aldea";
    ui.storySaveModal.classList.add("hidden");
    showNetToast(`Nueva Partida creada · Dificultad bloqueada: ${DIFF_LABELS[chosenDiff] || "Normal"}`, 3400);
    playStoryComic("intro", () => {
      showScreen("storyMap");
      renderStoryMap();
    });
  });
}
if (ui.btnStoryCancel) ui.btnStoryCancel.addEventListener("click", () => { sfxUiClick(); ui.storySaveModal.classList.add("hidden"); });
if (ui.btnStorySaveClose) ui.btnStorySaveClose.addEventListener("click", () => { sfxUiClick(); ui.storySaveModal.classList.add("hidden"); });

// Story Mode: Greek mural comic overlay (press ANY key or click to continue when ready!)
if (ui.btnStoryComicContinue) ui.btnStoryComicContinue.addEventListener("click", () => advanceStoryComic(false));
if (ui.btnStoryComicSkip) ui.btnStoryComicSkip.addEventListener("click", () => advanceStoryComic(true));
if (ui.storyComicOverlay) {
  ui.storyComicOverlay.addEventListener("click", (e) => {
    if (e.target.closest("#btn-story-comic-skip") || e.target.closest("#btn-story-comic-continue")) return;
    if (storyComicState && storyComicState.ready) advanceStoryComic(false);
  });
}
document.addEventListener("keydown", (e) => {
  if (!storyComicState) return;
  if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;
  if (storyComicState.ready) {
    e.preventDefault();
    advanceStoryComic(false);
  }
});

// Story Mode: Map controls
if (ui.btnStoryMapMenu) ui.btnStoryMapMenu.addEventListener("click", () => { sfxUiClick(); openStartMenu(); });
if (ui.btnStoryWatchIntro) {
  ui.btnStoryWatchIntro.addEventListener("click", () => {
    sfxUiClick();
    playStoryComic("intro", () => { showScreen("storyMap"); renderStoryMap(); });
  });
}
if (ui.btnStoryEnterNode) {
  ui.btnStoryEnterNode.addEventListener("click", () => {
    const node = STORY_MAP_NODES.find((n) => n.id === selectedStoryNodeId);
    if (!node || !storySave || !storySave.unlockedNodes.includes(node.id)) return;
    sfxUiClick();
    startStoryNodeBattle(node);
  });
}
$("nav-free").addEventListener("click", () => {
  sfxUiClick();
  gameMode = "free";
  resetAllCustomizations();
  resetCharacterSelectState();
  renderCosmeticsUI();
  renderRosterSelectors();
  goToMenuPage(2, false);
  showScreen("select");
});
$("nav-multiplayer").addEventListener("click", () => {
  sfxUiClick();
  gameMode = "online";
  resetAllCustomizations();
  renderCosmeticsUI();
  renderRosterSelectors();
  goToMenuPage(1, false);
  showScreen("select");
});
$("nav-settings").addEventListener("click", (e) => { e.stopPropagation(); sfxUiClick(); toggleSettingsDropdown(true); });
$("nav-back-portal").addEventListener("click", () => { sfxUiClick(); returnToPortalWithCrt(); });

ui.btnExitPortal.addEventListener("click", () => { sfxUiClick(); returnToPortalWithCrt(); });

// Player name modal & profile pill
if (ui.nameForm) {
  ui.nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const cleaned = (ui.nameInput.value || "").trim().replace(/\s+/g, " ").slice(0, 16);
    if (cleaned.length < 2) {
      if (ui.nameErr) ui.nameErr.textContent = "Escribe al menos 2 caracteres.";
      return;
    }
    playerName = cleaned;
    try { localStorage.setItem(STORAGE_PLAYER_NAME_KEY, playerName); } catch {}
    myCosmetics.badge = playerName.toUpperCase().slice(0, 12);
    const badgeInput = $("input-player-badge");
    if (badgeInput) badgeInput.value = myCosmetics.badge;
    syncPlayerProfileUI();
    ui.nameModal.classList.add("hidden");
    sfxUiClick();
    resumePortalMusicIfNeeded();
    if (isOnlineActive()) {
      net.send({ type: "player_join", role: localIsHost ? "host" : "guest", playerName });
      sendLobbySync();
    }
  });
}
if (ui.headerPlayerBadge) ui.headerPlayerBadge.addEventListener("click", () => { sfxUiClick(); openNameModal(true); });
if (ui.btnChangeName) ui.btnChangeName.addEventListener("click", () => { sfxUiClick(); toggleSettingsDropdown(false); openNameModal(true); });

// Unified Music ON/OFF & volume controls inside gear dropdown
if (ui.btnMusic) {
  ui.btnMusic.addEventListener("click", (e) => {
    e.stopPropagation();
    musicOn = !musicOn;
    writePref(STORAGE_MUSIC_ON, musicOn ? "1" : "0");
    syncMusicButtonsUI();
    applyMusicStateForScreen(activeScreen);
  });
}
if (ui.musicVolume) {
  ui.musicVolume.addEventListener("input", () => {
    const v = Math.max(0, Math.min(100, Number(ui.musicVolume.value)));
    musicVol = v / 100;
    writePref(STORAGE_MUSIC_VOL, String(musicVol));
    if (v === 0 && musicOn) musicOn = false;
    else if (v > 0 && !musicOn) musicOn = true;
    syncMusicButtonsUI();
    applyMusicStateForScreen(activeScreen);
  });
}

// Gentle interactive breeze for START screen particles
if (ui.portalScreen) {
  ui.portalScreen.addEventListener("pointermove", (e) => {
    const rect = ui.portalScreen.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    startPointer.x = ((e.clientX - rect.left) / rect.width) * 1120;
    startPointer.y = ((e.clientY - rect.top) / rect.height) * 540;
    startPointer.active = true;
  });
  ui.portalScreen.addEventListener("pointerleave", () => { startPointer.active = false; });
  ui.portalScreen.addEventListener("click", (e) => {
    if (activeScreen === "portal" && !startUnlocked) {
      if (e.target.closest("#btn-press-start")) return;
      if (ui.nameModal && !ui.nameModal.classList.contains("hidden")) return;
      sfxUiClick();
      openStartMenu();
    }
  });
}

// Auto-unlock audio cleanly on first gesture if browser suspended autoplay initially
const unlockAudioOnce = () => {
  resumePortalMusicIfNeeded();
  if (bridge.inPalitos && musicOn && bridge.musicEl && bridge.musicEl.paused) {
    const pr = bridge.musicEl.play();
    if (pr && typeof pr.catch === "function") pr.catch(() => {});
  }
};
document.addEventListener("pointerdown", unlockAudioOnce, { passive: true });
document.addEventListener("keydown", unlockAudioOnce, { passive: true });
const goBackToMenuOrMap = () => {
  clearAllTimers();
  showCinemaBars(false);
  storyCamZoomOverride = null;
  storyRockProjectile = null;
  golemRisingRocks = [];
  if (multiDefState && multiDefState.active) resolveMultiDefense("skip");
  sfxUiClick();
  if (isOnlineActive()) { renderRosterSelectors(); goToMenuPage(1, true); showScreen("select"); }
  else openStartMenu();
};
ui.btnGameMenu.addEventListener("click", goBackToMenuOrMap);
if (ui.btnHeaderMenu) ui.btnHeaderMenu.addEventListener("click", goBackToMenuOrMap);

// Clash-style giant enemy taunt overlay (any key or click advances)
if (ui.btnStoryTauntNext) ui.btnStoryTauntNext.addEventListener("click", advanceStoryTaunt);
if (ui.storyTauntOverlay) ui.storyTauntOverlay.addEventListener("click", advanceStoryTaunt);

// Dialogue-only replay intro (Tier II / III)
if (ui.btnStoryReplayNext) ui.btnStoryReplayNext.addEventListener("click", advanceStoryReplayIntro);
if (ui.storyReplayOverlay) ui.storyReplayOverlay.addEventListener("click", advanceStoryReplayIntro);

// Reactive multi-enemy defense bar buttons
if (ui.btnMdefGuard) ui.btnMdefGuard.addEventListener("click", () => resolveMultiDefense("guard"));
if (ui.btnMdefParry) ui.btnMdefParry.addEventListener("click", () => resolveMultiDefense("parry"));
if (ui.btnMdefSkip) ui.btnMdefSkip.addEventListener("click", () => resolveMultiDefense("skip"));

document.addEventListener("keydown", (e) => {
  if (multiDefState && multiDefState.active) {
    const k = e.key.toLowerCase();
    if (k === "z" || e.key === "5") { e.preventDefault(); resolveMultiDefense("guard"); }
    else if (k === "x" || e.key === "6") { e.preventDefault(); resolveMultiDefense("parry"); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); resolveMultiDefense("skip"); }
    return;
  }
  if (storyTauntState) {
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;
    e.preventDefault();
    advanceStoryTaunt();
    return;
  }
  if (storyReplayState) {
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(e.key)) return;
    e.preventDefault();
    advanceStoryReplayIntro();
  }
});
$("btn-back-start-from-1").addEventListener("click", () => { sfxUiClick(); openStartMenu(); });

$("btn-to-page-2").addEventListener("click", () => { sfxUiClick(); goToMenuPage(2, true); });
$("btn-to-page-3").addEventListener("click", () => {
  if (!canProceedToArena()) return;
  sfxUiClick(); goToMenuPage(3, true);
});
const handleBackFromPage2 = () => {
  sfxUiClick();
  if (gameMode === "online") goToMenuPage(1, true);
  else if (gameMode === "free" && freePickPhase === "p2") {
    freePickPhase = "p1";
    localPickSlot = "p1";
    renderCosmeticsUI();
    renderRosterSelectors();
    updateOnlineUI();
  } else openStartMenu();
};
$("btn-back-to-1").addEventListener("click", handleBackFromPage2);
$("btn-back-to-1b").addEventListener("click", handleBackFromPage2);
$("btn-back-to-2").addEventListener("click", () => { sfxUiClick(); goToMenuPage(2, true); });
// Roster reveal via curtain click or ANY key on page 2
if (ui.rosterLockCurtain) {
  ui.rosterLockCurtain.addEventListener("click", () => { sfxUiClick(); triggerSelectReveal(); });
}
document.addEventListener("keydown", (e) => {
  if (activeScreen === "select" && menuPage === 2 && !selectRevealed) {
    if (e.key === "Escape") return;
    if (ui.nameModal && !ui.nameModal.classList.contains("hidden")) return;
    triggerSelectReveal();
  }
});

// Dual P1 / P2 slot selector (both in roster view & cosmetics view)
const switchLocalSlot = (slot) => {
  sfxUiClick();
  localPickSlot = slot;
  renderCosmeticsUI();
  renderRosterSelectors();
  updateOnlineUI();
};
ui.pickSlotP1.addEventListener("click", () => switchLocalSlot("p1"));
ui.pickSlotP2.addEventListener("click", () => switchLocalSlot("p2"));
if (ui.cosSlotP1) ui.cosSlotP1.addEventListener("click", () => switchLocalSlot("p1"));
if (ui.cosSlotP2) ui.cosSlotP2.addEventListener("click", () => switchLocalSlot("p2"));

// Double confirmation button for BOTH players -> swaps Roster to Cosmetics!
if (ui.btnSlotConfirm) {
  ui.btnSlotConfirm.addEventListener("click", () => {
    const slot = activeSlotKey();
    const chosenId = slot === "p1" ? p1Id : p2Id;
    if (!chosenId) return;
    sfxUiClick();
    if (slot === "p1") p1Confirmed = true;
    else { p2Confirmed = true; if (isOnlineActive()) guestConfirmed = true; }
    if (isOnlineActive()) sendLobbySync();
    renderCosmeticsUI();
    renderRosterSelectors();
    updateOnlineUI();
  });
}

// Confirm style button -> in Duelo Libre P1, automatically advances to selecting the enemy (P2)!
if (ui.btnCosmeticsConfirm) {
  ui.btnCosmeticsConfirm.addEventListener("click", () => {
    const slot = activeSlotKey();
    sfxUiClick();
    if (slot === "p1") p1CosConfirmed = true;
    else { p2CosConfirmed = true; if (isOnlineActive()) guestCosConfirmed = true; }
    if (isOnlineActive()) sendLobbySync();
    if (gameMode === "free" && !isOnlineActive() && slot === "p1") {
      freePickPhase = "p2";
      localPickSlot = "p2";
      showNetToast("Ahora elige a tu enemigo");
      renderCosmeticsUI();
    }
    renderRosterSelectors();
    updateOnlineUI();
  });
}
if (ui.btnCloseProfile) {
  ui.btnCloseProfile.addEventListener("click", () => { sfxUiClick(); ui.nameModal.classList.add("hidden"); });
}
if (ui.btnChangeGod) {
  ui.btnChangeGod.addEventListener("click", () => {
    const slot = activeSlotKey();
    sfxUiClick();
    if (slot === "p1") { p1Confirmed = false; p1CosConfirmed = false; }
    else { p2Confirmed = false; p2CosConfirmed = false; if (isOnlineActive()) { guestConfirmed = false; guestCosConfirmed = false; } }
    if (isOnlineActive()) sendLobbySync();
    renderRosterSelectors();
    updateOnlineUI();
  });
}
// Post-match voting & navigation buttons
ui.btnPmRematch.addEventListener("click", () => handlePostmatchButton("rematch"));
ui.btnPmChars.addEventListener("click", () => handlePostmatchButton("chars"));
ui.btnPmMenu.addEventListener("click", () => handlePostmatchButton("menu"));
// Mode is selected directly from the vertical Start menu
document.querySelectorAll("[data-gfx]").forEach((btn) => {
  btn.addEventListener("click", () => {
    sfxUiClick(); gfxQuality = btn.dataset.gfx;
    document.querySelectorAll("[data-gfx]").forEach((b) => b.classList.toggle("active", b === btn));
        writePref(STORAGE_GFX, gfxQuality);
    $("gfx-label-accent").textContent = GRAPHICS_PRESETS[gfxQuality].label;
    renderRosterSelectors();
  });
});
$("input-player-badge").addEventListener("input", (e) => {
  getSlotCosmetics(activeSlotKey()).badge = e.target.value.toUpperCase().slice(0, 12);
  renderRosterSelectors(); sendLobbySync();
});
function syncBudgetSliders(p, k, g) {
  if (gameMode === "story") {
    punchLimit = DEFAULT_PUNCH_LIMIT;
    kickLimit = DEFAULT_KICK_LIMIT;
  } else {
    punchLimit = Math.max(5, Math.min(40, Number(p)));
    kickLimit = Math.max(5, Math.min(40, Number(k)));
  }
  guardLimit = Math.max(MIN_GUARD_LIMIT, Math.min(MAX_GUARD_LIMIT, Number(g)));
  syncLimitInputsOnly();
  document.querySelectorAll("[data-budget]").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.budget) === punchLimit && Number(b.dataset.budget) === kickLimit);
  });
  renderRosterSelectors(); sendLobbySync();
}
$("punch-limit-slider").addEventListener("input", (e) => syncBudgetSliders(e.target.value, kickLimit, guardLimit));
$("kick-limit-slider").addEventListener("input", (e) => syncBudgetSliders(punchLimit, e.target.value, guardLimit));
$("guard-limit-slider").addEventListener("input", (e) => syncBudgetSliders(punchLimit, kickLimit, e.target.value));
document.querySelectorAll("[data-budget]").forEach((btn) => {
  btn.addEventListener("click", () => { sfxUiClick(); const v = 
    Number(btn.dataset.budget); syncBudgetSliders(v, v, guardLimit); });
});
// Online lobby wiring
$("net-tab-code").addEventListener("click", () => { sfxUiClick(); $("net-tab-code").classList.add("active"); $("net-tab-manual").classList.remove("active"); $("net-panel-code").classList.remove("hidden"); $("net-panel-manual").classList.add("hidden"); });
$("net-tab-manual").addEventListener("click", () => { sfxUiClick(); $("net-tab-manual").classList.add("active"); $("net-tab-code").classList.remove("active"); $("net-panel-manual").classList.remove("hidden"); $("net-panel-code").classList.add("hidden"); });
$("btn-net-create").addEventListener("click", async () => {
  ui.netErrorMsg.textContent = "";
  try {
    const code = await net.createRoom();
    localIsHost = true;
    ui.roomCodeDisplay.textContent = code;
    ui.roomCodeDisplay.classList.remove("hidden");
    ui.btnNetCopy.classList.remove("hidden");
  } catch (err) { ui.netErrorMsg.textContent = `${err.message} — Prueba la pestaña P2P Manual.`; }
});
ui.btnNetCopy.addEventListener("click", () => {
  navigator.clipboard?.writeText(ui.roomCodeDisplay.textContent).catch(() => {});
  ui.btnNetCopy.textContent = "¡Copiado!";
  setTimeout(() => { ui.btnNetCopy.textContent = "Copiar"; }, 1200);
});
$("btn-net-join").addEventListener("click", async () => {
  ui.netErrorMsg.textContent = "";
  try { await net.joinRoom($("input-room-code").value); localIsHost = false; }
  catch (err) { ui.netErrorMsg.textContent = err.message; }
});
ui.btnNetDisconnect.addEventListener("click", () => {
  net.disconnect();
  ui.roomCodeDisplay.classList.add("hidden");
  ui.btnNetCopy.classList.add("hidden");
});
$("btn-sdp-offer").addEventListener("click", async () => {
  try { $("sdp-offer-out").value = await net.createManualOffer(); localIsHost = true; }
  catch (err) { ui.netErrorMsg.textContent = err.message; }
});
$("btn-sdp-answer").addEventListener("click", async () => {
  try { $("sdp-answer-out").value = await net.acceptManualOfferAndCreateAnswer($("sdp-offer-in").value); localIsHost = false; }
  catch (err) { ui.netErrorMsg.textContent = err.message; }
});
$("btn-sdp-finish").addEventListener("click", async () => {
  try { await net.acceptManualAnswer($("sdp-answer-in").value); }
  catch (err) { ui.netErrorMsg.textContent = err.message; }
});
// Start fight with RANDOM Stage Pick between Host & Guest votes!
$("btn-start-fight").addEventListener("click", () => {
  if (gameMode === "online" && (!net.connected || !localIsHost)) return;
  sfxUiClick();
  let stagePickNote = "";
  if (isOnlineActive()) {
    if (hostStageVote === guestStageVote) {
      stageId = hostStageVote;
      stagePickNote = "Consenso";
    } else {
      const pickedHost = Math.random() < 0.5;
      stageId = pickedHost ? hostStageVote : guestStageVote;
      stagePickNote = pickedHost ? "Voto del Host" : "Voto del Invitado";
    }
  }
  const f1 = FIGHTERS.find((x) => x.id === p1Id) || FIGHTERS[0];
  const f2 = gameMode === "story" ? null : (FIGHTERS.find((x) => x.id === p2Id) || FIGHTERS[5]);
  const lines = f2 ? getStoryDialogue(f1, f2) : null;
  if (isOnlineActive()) {
    net.send({
      type: "start_match", p1Id, p2Id, stageId, stagePickNote,
      punchLimit, kickLimit, guardLimit,
      p1Cosmetics: myCosmetics, p2Cosmetics: remoteCosmetics, dialogueLines: lines
    });
  }
  startRealmLoadingAndMatch(() => {
    showScreen("fight");
    initMatch(true, lines, stagePickNote);
  });
});
$("btn-intro-next").addEventListener("click", () => {
  if (!introSeq || !introSeq.active) return;
  sfxUiClick();
  const cur = introSeq.lines[introSeq.lineIdx] || ["", ""];
  if (introSeq.typedChars < cur[1].length) { introSeq.typedChars = cur[1].length; updateIntroUI(); return; }
  introSeq.lineIdx++; introSeq.typedChars = 0;
  if (introSeq.lineIdx >= introSeq.lines.length) finishIntroSequence();
  else updateIntroUI();
});
$("btn-intro-skip").addEventListener("click", () => { sfxUiClick(); finishIntroSequence(); });
$("btn-movelist").addEventListener("click", () => { sfxUiClick(); renderMoveListModal(); ui.moveModal.classList.toggle("hidden"); });
$("btn-close-movelist").addEventListener("click", () => { sfxUiClick(); ui.moveModal.classList.add("hidden"); });
ui.btnLight.addEventListener("click", () => onPlayerAction("light"));
ui.btnKick.addEventListener("click", () => onPlayerAction("kick"));
ui.btnCombo.addEventListener("click", () => onPlayerAction("combo"));
ui.btnHeavy.addEventListener("click", () => onPlayerAction("heavy"));
ui.btnGuard.addEventListener("click", () => onPlayerAction("guard"));
ui.btnParry.addEventListener("click", () => onPlayerAction("parry"));
ui.btnCharge.addEventListener("click", () => onPlayerAction("charge"));
ui.btnRematch.addEventListener("click", () => handlePostmatchButton("rematch"));
ui.btnNext.addEventListener("click", () => {
    if (gameMode === "story" && storyStage < storyQueue.length - 1) { sfxUiClick(); storyStage++; initMatch(false); }
});
$("difficulty-select").addEventListener("change", (e) => {
  if (isStoryDiffLocked() || isOnlineActive()) {
    syncDifficultyLockUI();
    return;
  }
  difficulty = e.target.value;
  writePref(STORAGE_DIFF, difficulty);
});
$("sound-toggle").addEventListener("click", (e) => {
  const next = !e.currentTarget.classList.contains("active");
  sfxEnabled = next;
  writePref(STORAGE_SFX, next ? "1" : "0");
  setSoundEnabled(next);
  e.currentTarget.classList.toggle("active", next);
  e.currentTarget.setAttribute("aria-pressed", String(next));
  e.currentTarget.textContent = next ? "ON" : "OFF";
});
window.addEventListener("keydown", (e) => {
  if (activeScreen !== "fight") return;
  if (introSeq && introSeq.active && introSeq.phase === "dialogue") {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("btn-intro-next").click(); }
    if (e.key === "Escape") { e.preventDefault(); finishIntroSequence(); }
    return;
  }

  const k = e.key.toLowerCase();
  if (k === "m") { sfxUiClick(); renderMoveListModal(); ui.moveModal.classList.toggle("hidden"); return; }
  if (e.key === "Escape" && !ui.moveModal.classList.contains("hidden")) { ui.moveModal.classList.add("hidden"); return; }
  if (e.key === "Enter" && comboBuffer.length > 0) { flushComboBuffer(); return; }
  if (e.key === "1" || k === "j") onPlayerAction("light");
  else if (e.key === "2" || k === "k") onPlayerAction("kick");
  else if (e.key === "3" || k === "e") onPlayerAction("combo");
  else if (e.key === "4" || k === "u") onPlayerAction("heavy");
  else if (e.key === "5" || k === "z") onPlayerAction("guard");
  else if (e.key === "6" || k === "x") onPlayerAction("parry");
  else if (e.key === "7" || k === "t") onPlayerAction("charge");
  else if (k === "r" && (!isOnlineActive() || localIsHost)) handlePostmatchButton("rematch");
});

syncPlayerProfileUI();
syncMusicButtonsUI();
// Sync saved SFX / GFX / Difficulty controls into gear menu
const sfxBtn = $("sound-toggle");
if (sfxBtn) { sfxBtn.textContent = sfxEnabled ? "ON" : "OFF"; sfxBtn.classList.toggle("active", sfxEnabled); sfxBtn.setAttribute("aria-pressed", String(sfxEnabled)); }
const gfxLbl = $("gfx-label-accent");
if (gfxLbl && GRAPHICS_PRESETS[gfxQuality]) gfxLbl.textContent = GRAPHICS_PRESETS[gfxQuality].label;
document.querySelectorAll("[data-gfx]").forEach((b) => b.classList.toggle("active", b.dataset.gfx === gfxQuality));
const diffSel = $("difficulty-select");
if (diffSel) diffSel.value = difficulty;

syncStartScreenState();
renderCosmeticsUI();
renderRosterSelectors();
showScreen("portal");
handleIncomingCrtBoot();
window.__PW_BOOTED__ = true;
requestAnimationFrame(renderLoop);