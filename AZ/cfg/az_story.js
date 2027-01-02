// ============================================================================
// A-Z · SUPERVIVENCIA: SALA DE GABO Y JOSE (1 O 2 JUGADORES)
// ----------------------------------------------------------------------------
// Una sola pantalla: se elige personaje y skin, y se juega solo o en sala.
//   data-state="pick" -> eligiendo     data-state="room" -> dentro de una sala
// El dibujo es la misma escena de las rondas (az_lab.js); el juego en red está en az.js
// y la sala en az_lobby.js.
// ============================================================================
import { LabScene, SPRITE_OF, drawWheel } from "./az_lab.js?v=20270101a";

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
  // cb: { getName, setName(name), paintCrew(...), onSolo(charId), onStart(), onClose() }
  constructor(root, lobby, cb) {
    this.root = root;
    this.lobby = lobby;
    this.cb = cb;
    this.char = getSavedCharacter();
    this.skin = { gabo: 0, jose: 0 };
    this.hint = "";
    this.hadPartner = false;
    this.spinning = false; // Sorteo de personajes en curso
    this.spinTimers = [];
    this.light = { gabo: 0.3, jose: 0.3 };
    const $ = (id) => document.getElementById(`az-st-${id}`);
    this.el = {
      room: $("room"), count: $("count"), skin: $("skin"), create: $("create"), codeBox: $("code-box"), code: $("code"),
      join: $("join"), input: $("input"), status: $("status"), copy: $("copy"), players: $("players"), stats: $("stats"),
      trait: $("trait"), skill: $("skill"), skillDesc: $("skill-desc"), chatForm: $("chat-form"), chatInput: $("chat-input"),
      back: $("back"), go: $("go"), goTxt: $("go-txt"), name: $("name"),
      roulette: $("roulette"), wheel: $("wheel"), rlTop: $("rl-top"), rlMsg: $("rl-msg")
    };
    // Aquí solo van las estadísticas iniciales; el nivel se ve dentro de la partida
    this.el.stats.querySelectorAll("[data-stat]").forEach((n) => {
      n.textContent = Math.round(getCharacterStats(n.dataset.col, 1)[n.dataset.stat]);
    });
    this.scene = new LabScene(root, {
      onPick: (id) => this.pick(id),
      onArrow: (dir) => this.changeSkin(dir)
    });

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) this.act(b.dataset.act, b.dataset.val);
    });
    this.el.join.addEventListener("submit", (e) => { e.preventDefault(); this.join(); });
    this.el.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.lobby.sendChat(this.el.chatInput.value);
      this.el.chatInput.value = "";
    });
    this.el.input.addEventListener("input", () => {
      this.el.input.value = this.el.input.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    });
    this.el.name.addEventListener("input", () => { this.cb.setName(this.el.name.value); this.render(); });
    window.addEventListener("keydown", (e) => this.onKey(e));
  }

  get isOpen() { return !this.root.classList.contains("hidden"); }
  get inRoom() { return this.root.dataset.state === "room"; }

  open() {
    this.root.classList.remove("hidden");
    this.el.name.value = this.cb.getName();
    this.light = { gabo: 0.3, jose: 0.3 };
    this.toPick();
    this.loop();
  }
  close() { this.stopRoulette(); this.root.classList.add("hidden"); }

  toPick() {
    this.root.dataset.state = "pick";
    this.hint = "Juega solo o crea una sala";
    this.render();
  }
  pick(id) {
    if (this.spinning || !CHARACTERS[id]) return;
    this.char = id;
    try { localStorage.setItem(STORAGE_CHAR, id); } catch {}
    if (this.inRoom) this.lobby.setChar(id);
    this.render();
  }
  changeSkin(dir) {
    if (this.spinning) return;
    this.skin[this.char] = (this.skin[this.char] + dir + SKINS.length) % SKINS.length;
    this.render();
  }

  act(name, val) {
    if (name === "pick") this.pick(val);
    else if (name === "skin") this.changeSkin(Number(val));
    else if (name === "create") this.enterRoom(null);
    else if (name === "go") this.go();
    else if (name === "back") this.back();
    else if (name === "copy") this.copyCode();
  }
  back() {
    if (this.inRoom) { this.stopRoulette(); this.lobby.leave(); this.toPick(); }
    else { this.close(); this.cb.onClose(); }
  }
  join() {
    if (this.inRoom) return;
    const code = this.el.input.value;
    if (code.length !== 7) { this.hint = "El código tiene 7 letras exactas"; this.render(); this.el.input.focus(); return; }
    this.enterRoom(code);
    this.el.input.value = "";
  }
  enterRoom(code) {
    if (this.inRoom) return;
    this.hadPartner = false;
    this.lobby.localChar = this.char;
    this.root.dataset.state = "room";
    if (document.activeElement) document.activeElement.blur();
    if (code) this.lobby.joinRoom(this.cb.getName(), code);
    else this.lobby.createRoom(this.cb.getName());
  }
  // Botón grande: solo sin sala, o salir en pareja si soy el anfitrión
  go() {
    if (!this.inRoom) { this.cb.onSolo(this.char); return; }
    const [a, b] = this.lobby.players;
    if (!this.lobby.isHost || !b || this.spinning) return;
    if (a.char === b.char) this.hostRoulette();
    else this.cb.onStart();
  }

  onKey(e) {
    if (!this.isOpen || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    // Con otra ventana encima (ajustes) esta pantalla no responde
    if ([...document.querySelectorAll(".az-overlay:not(.hidden)")].some((o) => o !== this.root)) return;
    const typing = document.activeElement && document.activeElement.tagName === "INPUT", k = e.key.toLowerCase();
    if (k === "escape") { e.preventDefault(); if (typing) document.activeElement.blur(); else this.back(); }
    else if (typing) return;
    else if (k === "enter" && document.activeElement === document.body) { e.preventDefault(); this.go(); }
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

  // ---- ESCENA ----
  loop() {
    if (this.raf) return;
    let last = 0;
    const step = (now) => {
      if (!this.isOpen) { this.raf = null; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.scene.draw(now / 1000, this.pods(dt));
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }
  crew() {
    return this.inRoom ? this.lobby.players : [{ name: this.cb.getName(), isLocal: true, char: this.char }];
  }
  pods(dt) {
    const crew = this.crew();
    return CHARACTER_IDS.map((id) => {
      const who = crew.filter((p) => p.char === id), mine = this.char === id;
      const goal = who.length ? 1 : 0.42;
      const l = this.light[id];
      this.light[id] = l < goal ? Math.min(goal, l + dt * 2.2) : Math.max(goal, l - dt * 2.2);
      return {
        sprite: SPRITE_OF[id], plate: charName(id).toUpperCase(), me: mine, light: this.light[id],
        name: who.length > 1 ? "Los dos" : who.length ? who[0].name : (this.inRoom && crew.length < 2 ? "Esperando..." : ""),
        ready: this.inRoom && crew.length === 2 && who.length === 1,
        pick: id, label: `Elegir a ${charName(id)}`, arrows: mine && !this.spinning, arrowLabel: "Skin"
      };
    });
  }

  render() {
    const { el, lobby } = this, room = this.inRoom, crew = this.crew(), full = crew.length === 2;
    const c = CHARACTERS[this.char], skin = SKINS[this.skin[this.char]];
    this.root.querySelectorAll("[data-act=pick]").forEach((b) => {
      b.classList.toggle("active", b.dataset.val === this.char);
      b.setAttribute("aria-pressed", String(b.dataset.val === this.char));
    });
    el.stats.querySelectorAll("[data-col]").forEach((n) => n.classList.toggle("on", n.dataset.col === this.char));
    el.skin.textContent = skin.ready ? skin.name : `${skin.name} · En mantenimiento`;
    el.trait.textContent = c.trait;
    el.skill.textContent = c.skill.name;
    el.skillDesc.textContent = c.skill.desc;
    el.count.firstElementChild.textContent = `${crew.length}/2`;
    el.room.textContent = room ? lobby.roomCode || "" : "Sin sala";
    el.code.textContent = lobby.roomCode || "";
    el.codeBox.classList.toggle("hidden", !room);
    el.create.classList.toggle("hidden", room);
    el.copy.disabled = !room;
    el.join.querySelectorAll("input,button").forEach((n) => { n.disabled = room; });
    this.root.querySelectorAll("[data-lab-mode]").forEach((n) => { n.disabled = room; });
    el.back.textContent = room ? "Abandonar" : "Volver";
    this.cb.paintCrew(el.players, crew.map((p) => ({ ...p, tag: charName(p.char) })), 2, (p) => SPRITE_OF[p.char]);

    let msg = this.hint;
    if (room) {
      if (full && crew[0].char === crew[1].char) msg = `Ambos eligieron a ${charName(crew[0].char)}: se sortea`;
      else if (full) msg = lobby.isHost ? "Tu compañero está aquí" : "Espera a que el anfitrión empiece";
      else if (this.hadPartner) msg = lobby.isHost ? "Tu compañero salió de la sala" : "El anfitrión cerró la sala";
      else msg = lobby.netStatus || "Conectando...";
    }
    el.status.textContent = msg;
    el.go.disabled = room && (!(lobby.isHost && full) || this.spinning);
    el.goTxt.textContent = !room ? "Jugar solo" : lobby.isHost ? (full ? "Salir al exterior" : "Falta un jugador") : (full ? "Espera al anfitrión" : "Conectando");
  }

  // Lo llama la sala cada vez que cambia algo
  renderRoom() {
    if (!this.inRoom) return;
    const { lobby } = this, full = lobby.players.length === 2;
    if (this.spinning) {
      if (full) return;
      this.stopRoulette(); // Alguien salió en pleno sorteo
      lobby.charsLocked = false;
    }
    const me = lobby.players.find((p) => p.isLocal);
    if (me) this.char = me.char;
    if (full) this.hadPartner = true;
    this.render();
  }

  // ---- RULETA: los dos eligieron el mismo personaje ----
  // La ruleta decide el del jugador 1 (anfitrión); el otro recibe el que queda.
  hostRoulette() {
    const seg = Math.floor(Math.random() * 8), off = Math.round((Math.random() - 0.5) * 28);
    this.lobby.charsLocked = true;
    this.lobby.broadcast({ type: "roulette", id: this.lobby.localId, seg, off });
    this.playRoulette(seg, off, () => {
      this.lobby.assignChars(CHARACTER_IDS[seg % 2]);
      this.cb.onStart();
    });
  }
  playRoulette(seg, off, onDone) {
    if (!this.inRoom) return;
    this.stopRoulette();
    this.spinning = true;
    const { el } = this, players = this.lobby.players;
    const p1 = players[0]?.name || "Jugador 1", p2 = players[1]?.name || "Jugador 2";
    const c1 = CHARACTER_IDS[seg % 2], c2 = CHARACTER_IDS[(seg + 1) % 2];
    const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = 2200, spin = calm ? 300 : 4200;
    // El centro del casillero elegido termina bajo la flecha (con un pequeño desvío para que no sea siempre exacto)
    const goal = (calm ? 0 : 360 * 6) - (seg * 45 + 22.5) + off;
    el.rlTop.textContent = `Los dos eligieron a ${charName(players[0]?.char)}. Se entregará un personaje aleatorio a cada uno.`;
    el.rlMsg.textContent = `Jugador 1: ${p1}`;
    el.roulette.classList.remove("hidden", "done");
    el.go.disabled = true;
    const t0 = performance.now(), id = this.spinId = {};
    const frame = (now) => {
      if (this.spinId !== id) return;
      const k = Math.max(0, Math.min(1, (now - t0 - wait) / spin)), done = k >= 1;
      drawWheel(el.wheel, goal * (1 - (1 - k) ** 4), done);
      if (!done) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    const later = (ms, fn) => this.spinTimers.push(setTimeout(fn, ms));
    later(wait + spin + 250, () => {
      el.roulette.classList.add("done");
      el.rlMsg.textContent = `${p1} es ${charName(c1)} · ${p2} es ${charName(c2)}`;
    });
    later(wait + spin + 3000, () => { if (onDone) onDone(); });
  }
  stopRoulette() {
    this.spinTimers.forEach(clearTimeout);
    this.spinTimers = [];
    this.spinId = null;
    this.spinning = false;
    this.el.roulette.classList.add("hidden");
  }
}
