// ============================================================================
// A-Z · SUPERVIVENCIA: LABORATORIO DE SELECCIÓN (1 O 2 JUGADORES)
// ----------------------------------------------------------------------------
// Una sola pantalla: se elige cápsula (Gabo o Jose), skin y modo de juego.
//   data-state="pick" -> eligiendo     data-state="room" -> dentro de una sala
// Aquí solo vive la pantalla; el juego en red está en az.js y la sala en az_lobby.js.
// ============================================================================

// Estadísticas de nivel 1. Aquí se ajusta el equilibrio entre personajes:
//   salud / energia -> puntos reales      defensa -> reduce el daño (ver getCharacterStats)
//   velocidad       -> 90 es la velocidad base del juego
//   recuperacion    -> multiplicador de estamina recuperada
//   golpeVel / golpeDmg -> velocidad y daño cuerpo a cuerpo
// Las habilidades especiales solo se muestran (en mantenimiento).
export const CHARACTERS = {
  gabo: {
    id: "gabo", name: "Gabo",
    stats: { salud: 100, energia: 100, defensa: 35, velocidad: 90 },
    recuperacion: 1, golpeVel: 1.35, golpeDmg: 1,
    trait: "Golpea 35% más rápido",
    skill: { name: "Furia Oscura", desc: "Aumenta el daño durante 10 segundos." }
  },
  jose: {
    id: "jose", name: "Jose",
    stats: { salud: 110, energia: 96, defensa: 30, velocidad: 100 },
    recuperacion: 0.75, golpeVel: 1, golpeDmg: 1.35,
    trait: "Golpea 35% más fuerte · Se recupera 25% más lento",
    skill: { name: "Carga Rápida", desc: "Aumenta la velocidad por 8 segundos." }
  }
};
export const CHARACTER_IDS = Object.keys(CHARACTERS);

// Lo que suma cada nivel (hasta MAX_BONUS_LEVEL)
const PER_LEVEL = { salud: 2, energia: 1, defensa: 1, velocidad: 0.5 };
const GOLPE_PER_LEVEL = 0.01;
const MAX_BONUS_LEVEL = 20;
const BASE_SPEED = 90;

// Nivel del perfil del portal: 100 de experiencia por nivel
export function getProfileLevel() {
  let exp = 0;
  try { exp = Math.max(0, Math.floor(Number(localStorage.getItem(STORAGE_EXP))) || 0); } catch {}
  return { level: Math.floor(exp / 100) + 1, exp: exp % 100 };
}
export function getCharacterStats(id, level = getProfileLevel().level) {
  const c = CHARACTERS[id] || CHARACTERS.gabo;
  const up = Math.max(0, Math.min(MAX_BONUS_LEVEL, level) - 1);
  const s = {};
  Object.keys(c.stats).forEach((k) => { s[k] = c.stats[k] + PER_LEVEL[k] * up; });
  return {
    ...s,
    speedMult: s.velocidad / BASE_SPEED,
    damageTaken: 200 / (200 + s.defensa), // 35 de defensa = 15% menos daño
    staminaRegen: c.recuperacion,
    meleeSpeed: c.golpeVel + GOLPE_PER_LEVEL * up,
    meleeDamage: c.golpeDmg + GOLPE_PER_LEVEL * up
  };
}

// Para habilitar una skin: cambiar `ready` a true y ponerle nombre
export const SKINS = [
  { name: "Clásica", ready: true },
  { name: "Skin 2", ready: false },
  { name: "Skin 3", ready: false },
  { name: "Skin 4", ready: false }
];

const MODES = [
  { id: "create", name: "Crear sala", action: "Crear partida", hint: "Invita a un compañero con un código" },
  { id: "join", name: "Unirse a sala", action: "Unirse a partida", hint: "Escribe el código de tu compañero" },
  { id: "solo", name: "Jugar solo", action: "Iniciar solo", hint: "Un jugador, sin sala" }
];

const STORAGE_CHAR = "ziwhats_az_character";
const STORAGE_EXP = "ziwhats_exp_v1"; // Experiencia del perfil del portal

export function getSavedCharacter() {
  try {
    const c = localStorage.getItem(STORAGE_CHAR);
    if (CHARACTERS[c]) return c;
  } catch {}
  return "gabo";
}
export function charName(id) { return (CHARACTERS[id] || CHARACTERS.gabo).name; }

export class StorySetup {
  // cb: { getName, onSolo(charId), onStart(), onClose(), onSettings(), onFullscreen() }
  constructor(root, lobby, cb) {
    this.root = root;
    this.lobby = lobby;
    this.cb = cb;
    this.char = getSavedCharacter();
    this.skin = { gabo: 0, jose: 0 };
    this.mode = 0;
    this.hadPartner = false;
    const $ = (id) => document.getElementById(id);
    this.el = {
      title: $("az-lab-title"), sub: $("az-lab-sub"),
      go: $("az-lab-go"), goTxt: $("az-lab-go-txt"), back: $("az-lab-back-txt"),
      mode: $("az-lab-mode"), code: $("az-lab-code"), room: $("az-lab-room-code"), copy: $("az-lab-copy")
    };
    this.pods = [...root.querySelectorAll("[data-pod]")];
    this.cards = [...root.querySelectorAll("[data-card]")];

    this.cards.forEach((card) => {
      const c = CHARACTERS[card.dataset.card];
      card.querySelector("[data-trait]").textContent = c.trait;
      card.querySelector("[data-skill-name]").textContent = c.skill.name;
      card.querySelector("[data-skill-desc]").textContent = c.skill.desc;
    });

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) this.act(b.dataset.act, b.dataset.val, b);
      else {
        const card = e.target.closest("[data-card]");
        if (card) this.pick(card.dataset.card);
      }
    });
    this.el.code.addEventListener("input", () => {
      this.el.code.value = this.el.code.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    });
    window.addEventListener("keydown", (e) => this.onKey(e));
  }

  get isOpen() { return !this.root.classList.contains("hidden"); }
  get inRoom() { return this.root.dataset.state === "room"; }

  open() {
    const { level, exp } = getProfileLevel();
    this.cards.forEach((card) => {
      const stats = getCharacterStats(card.dataset.card, level);
      card.querySelectorAll("[data-stat]").forEach((n) => { n.textContent = Math.round(stats[n.dataset.stat]); });
      card.querySelector("[data-level]").textContent = level;
      card.querySelector("[data-exp]").textContent = `${exp} / 100`;
      card.querySelector("[data-exp-fill]").style.width = `${exp}%`;
    });
    this.root.classList.remove("hidden");
    this.toPick();
  }
  close() { this.root.classList.add("hidden"); }

  toPick() {
    this.root.dataset.state = "pick";
    this.el.title.textContent = "Crear partida";
    this.el.sub.textContent = "Selecciona tu personaje";
    this.el.back.textContent = "Volver";
    this.renderPick();
  }
  pick(id) {
    if (this.inRoom || !CHARACTERS[id]) return;
    this.char = id;
    try { localStorage.setItem(STORAGE_CHAR, id); } catch {}
    this.renderPick();
  }

  act(name, val, btn) {
    if (name === "pick") this.pick(val);
    else if (name === "skin") {
      const id = btn.closest("[data-card]").dataset.card;
      this.pick(id);
      this.skin[id] = (this.skin[id] + Number(val) + SKINS.length) % SKINS.length;
      this.renderPick();
    } else if (name === "mode") {
      this.mode = (this.mode + Number(val) + MODES.length) % MODES.length;
      this.renderPick();
      this.el.sub.textContent = MODES[this.mode].hint;
      // En celular no se abre el teclado solo: taparía la pantalla
      const touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (MODES[this.mode].id === "join" && !touch) this.el.code.focus();
      else this.el.code.blur();
    } else if (name === "go") this.go();
    else if (name === "back") this.back();
    else if (name === "close") { if (this.inRoom) this.lobby.leave(); this.close(); this.cb.onClose(); }
    else if (name === "copy") this.copyCode();
    else if (name === "settings") this.cb.onSettings();
    else if (name === "fullscreen") this.cb.onFullscreen();
  }
  back() {
    if (this.inRoom) { this.lobby.leave(); this.toPick(); }
    else { this.close(); this.cb.onClose(); }
  }
  go() {
    if (this.inRoom) {
      if (this.lobby.isHost && this.lobby.players.length === 2) this.cb.onStart();
      return;
    }
    const mode = MODES[this.mode].id;
    if (mode === "solo") { this.cb.onSolo(this.char); return; }
    const code = this.el.code.value;
    if (mode === "join" && code.length !== 7) {
      this.el.sub.textContent = "El código tiene 7 letras exactas";
      this.el.code.focus();
      return;
    }
    this.hadPartner = false;
    this.lobby.localChar = this.char;
    this.root.dataset.state = "room";
    this.el.back.textContent = "Salir";
    if (document.activeElement) document.activeElement.blur();
    if (mode === "join") this.lobby.joinRoom(this.cb.getName(), code);
    else this.lobby.createRoom(this.cb.getName());
  }

  onKey(e) {
    if (!this.isOpen || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    // Con otra ventana encima (ajustes) esta pantalla no responde
    if ([...document.querySelectorAll(".az-overlay:not(.hidden)")].some((o) => o !== this.root)) return;
    const typing = document.activeElement === this.el.code, k = e.key.toLowerCase();
    if (k === "escape") { e.preventDefault(); this.back(); }
    else if (k === "enter" && (typing || document.activeElement === document.body)) { e.preventDefault(); this.go(); }
    else if (!this.inRoom && (k === "arrowup" || (k === "w" && !typing))) { e.preventDefault(); this.act("mode", "-1"); }
    else if (!this.inRoom && (k === "arrowdown" || (k === "s" && !typing))) { e.preventDefault(); this.act("mode", "1"); }
    else if (typing) return;
    else if (k === "arrowleft" || k === "a") { e.preventDefault(); this.pick("gabo"); }
    else if (k === "arrowright" || k === "d") { e.preventDefault(); this.pick("jose"); }
  }

  copyCode() {
    const code = this.lobby.roomCode;
    if (!code) return;
    const done = (ok) => {
      this.el.copy.textContent = ok ? "¡Copiado!" : "Cópialo a mano";
      setTimeout(() => { this.el.copy.textContent = "Copiar código"; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => done(true), () => done(false));
    else done(false);
  }

  // tags: { gabo: texto, jose: texto } bajo cada cápsula; lit: cápsulas encendidas
  paint(selected, lit, tags) {
    this.pods.forEach((p) => {
      const id = p.dataset.pod;
      p.classList.toggle("on", lit.includes(id));
      p.classList.toggle("mine", id === selected);
      p.setAttribute("aria-pressed", String(id === selected));
      p.querySelector("[data-tag]").textContent = tags[id] || "";
    });
    this.cards.forEach((c) => c.classList.toggle("on", c.dataset.card === selected));
  }
  renderPick() {
    if (this.inRoom) return;
    const mode = MODES[this.mode];
    this.root.dataset.mode = mode.id;
    this.el.mode.textContent = mode.name;
    this.el.goTxt.textContent = mode.action;
    this.el.go.disabled = false;
    this.paint(this.char, [this.char], { [this.char]: "Seleccionado" });
    this.cards.forEach((card) => {
      const skin = SKINS[this.skin[card.dataset.card]];
      card.querySelector("[data-skin]").textContent = skin.name;
      card.querySelector("[data-skin-note]").textContent = skin.ready ? "Equipada" : "En mantenimiento";
    });
  }

  // Lo llama la sala cada vez que cambia algo
  renderRoom() {
    if (!this.inRoom) return;
    const { lobby, el } = this, players = lobby.players, full = players.length === 2;
    const me = players.find((p) => p.isLocal);
    el.room.textContent = lobby.roomCode || "";
    const tags = {};
    players.forEach((p) => { tags[p.char] = p.isLocal ? `${p.name} (tú)` : p.name; });
    const free = CHARACTER_IDS.find((c) => !tags[c]);
    if (free) tags[free] = "Esperando jugador...";
    this.paint(me?.char, players.map((p) => p.char), tags);

    if (full) this.hadPartner = true;
    let msg;
    if (full && me && me.char !== this.char) msg = `${charName(this.char)} ya estaba elegido: juegas como ${charName(me.char)}`;
    else if (full) msg = lobby.isHost ? "Tu compañero está aquí" : "Esperando a que el anfitrión empiece";
    else if (this.hadPartner) msg = lobby.isHost ? "Tu compañero salió de la sala" : "El anfitrión cerró la sala";
    else msg = lobby.netStatus || "Conectando...";
    el.title.textContent = lobby.isHost ? "Tu sala" : "Sala";
    el.sub.textContent = msg;
    el.go.disabled = !(lobby.isHost && full);
    el.goTxt.textContent = lobby.isHost ? (full ? "Iniciar partida" : "Falta un jugador") : (full ? "Espera al anfitrión" : "Conectando");
  }
}
