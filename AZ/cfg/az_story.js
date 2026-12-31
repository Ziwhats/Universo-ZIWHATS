// ============================================================================
// A-Z · SUPERVIVENCIA: PREPARAR PARTIDA (1 O 2 JUGADORES)
// ----------------------------------------------------------------------------
// Pasos: personaje -> skin -> cómo jugar (solo / crear sala / unirse) -> sala.
// Aquí solo vive la pantalla; el juego en red está en az.js y la sala en az_lobby.js.
// ============================================================================

export const CHARACTERS = {
  gabo: { id: "gabo", name: "Gabo" },
  jose: { id: "jose", name: "José" }
};
export const CHARACTER_IDS = Object.keys(CHARACTERS);

// Para habilitar una skin: cambiar `ready` a true y ponerle nombre
export const SKINS = [
  { id: "classic", name: "Clásica", ready: true },
  { id: "skin2", name: "Skin 2", ready: false },
  { id: "skin3", name: "Skin 3", ready: false },
  { id: "skin4", name: "Skin 4", ready: false }
];

const STORAGE_CHAR = "ziwhats_az_character";

export function getSavedCharacter() {
  try {
    const c = localStorage.getItem(STORAGE_CHAR);
    if (CHARACTERS[c]) return c;
  } catch {}
  return "gabo";
}
export function charName(id) { return (CHARACTERS[id] || CHARACTERS.gabo).name; }

export class StorySetup {
  // cb: { getName, onSolo(charId), onStart(), onClose() }
  constructor(root, sprites, lobby, cb) {
    this.root = root;
    this.lobby = lobby;
    this.cb = cb;
    this.char = getSavedCharacter();
    this.hadPartner = false;
    const $ = (id) => document.getElementById(id);
    this.steps = [...root.querySelectorAll("[data-step]")];
    this.el = {
      skinTitle: $("az-story-skin-title"), skinNote: $("az-story-skin-note"),
      modeTitle: $("az-story-mode-title"),
      form: $("az-story-join-form"), code: $("az-story-code"), joinNote: $("az-story-join-note"),
      room: $("az-story-room-code"), status: $("az-story-room-status"),
      slots: [$("az-story-slot-1"), $("az-story-slot-2")],
      copy: $("az-story-copy"), start: $("az-story-start")
    };

    // Retratos de cada personaje
    root.querySelectorAll("canvas[data-portrait]").forEach((c) => {
      const img = sprites.players[c.dataset.portrait].down.idle[0], g = c.getContext("2d");
      g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0, img.width, img.height, 0, 0, c.width, c.height);
    });

    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-act]");
      if (b) this.act(b.dataset.act, b.dataset.val);
    });
    this.el.form.addEventListener("submit", (e) => { e.preventDefault(); this.join(); });
    this.el.code.addEventListener("input", () => {
      this.el.code.value = this.el.code.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    });
  }

  open() {
    this.root.classList.remove("hidden");
    this.go("char");
  }
  close() { this.root.classList.add("hidden"); }
  get isOpen() { return !this.root.classList.contains("hidden"); }

  go(step) {
    this.step = step;
    if (step === "skin") {
      this.el.skinTitle.textContent = `Skin de ${charName(this.char)}`;
      this.el.skinNote.textContent = "Por ahora solo la clásica está lista";
    } else if (step === "mode") {
      this.el.modeTitle.textContent = `Juegas como ${charName(this.char)}`;
    } else if (step === "join") {
      this.el.joinNote.textContent = "Pide el código de 7 letras a tu compañero";
    }
    this.steps.forEach((s) => s.classList.toggle("hidden", s.dataset.step !== step));
    if (step === "join") this.el.code.focus();
    else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  }

  act(name, val) {
    if (name === "char") {
      this.char = val;
      try { localStorage.setItem(STORAGE_CHAR, val); } catch {}
      this.go("skin");
    } else if (name === "skin") {
      const skin = SKINS.find((s) => s.id === val);
      if (skin && skin.ready) this.go("mode");
      else this.el.skinNote.textContent = `${skin ? skin.name : "Esa skin"} está en mantenimiento`;
    } else if (name === "back") {
      if (this.step === "char") { this.close(); this.cb.onClose(); }
      else if (this.step === "skin") this.go("char");
      else if (this.step === "mode") this.go("skin");
      else { this.lobby.leave(); this.go("mode"); }
    } else if (name === "solo") {
      this.cb.onSolo(this.char);
    } else if (name === "create") {
      this.enterRoom();
      this.lobby.createRoom(this.cb.getName());
    } else if (name === "join") {
      this.go("join");
    } else if (name === "copy") {
      this.copyCode();
    } else if (name === "start") {
      if (this.lobby.isHost && this.lobby.players.length === 2) this.cb.onStart();
    }
  }

  enterRoom() {
    this.hadPartner = false;
    this.lobby.localChar = this.char;
    this.go("room");
  }
  join() {
    const code = this.el.code.value;
    if (code.length !== 7) { this.el.joinNote.textContent = "El código tiene 7 letras exactas"; return; }
    this.enterRoom();
    this.lobby.joinRoom(this.cb.getName(), code);
  }
  copyCode() {
    const code = this.lobby.roomCode;
    if (!code) return;
    const done = (ok) => {
      this.el.copy.textContent = ok ? "¡Código copiado!" : `Cópialo a mano: ${code}`;
      setTimeout(() => { this.el.copy.textContent = "Copiar código"; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(() => done(true), () => done(false));
    else done(false);
  }

  // Lo llama la sala cada vez que cambia algo
  renderRoom() {
    if (this.step !== "room") return;
    const { lobby, el } = this, players = lobby.players, full = players.length === 2;
    const me = players.find((p) => p.isLocal);
    el.room.textContent = lobby.roomCode || "";
    el.slots.forEach((s, i) => {
      const p = players[i];
      s.textContent = p ? `${i + 1}. ${charName(p.char)} · ${p.name}${p.isLocal ? " (tú)" : ""}` : `${i + 1}. Esperando jugador...`;
    });
    if (full) this.hadPartner = true;
    let msg;
    if (full && me && me.char !== this.char) msg = `${charName(this.char)} ya estaba elegido: juegas como ${charName(me.char)}`;
    else if (full) msg = lobby.isHost ? "Tu compañero está aquí. ¡Empieza cuando quieras!" : "Esperando a que el anfitrión empiece";
    else if (this.hadPartner) msg = lobby.isHost ? "Tu compañero salió de la sala" : "El anfitrión cerró la sala";
    else msg = lobby.netStatus || "Conectando...";
    el.status.textContent = msg;
    el.start.classList.toggle("hidden", !lobby.isHost);
    el.start.setAttribute("aria-disabled", String(!full));
  }
}
