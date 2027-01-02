// A-Z · Salas en red (Rondas infinitas y Supervivencia). El dibujo está en az_lab.js
// Multijugador REAL con código aleatorio de 7 letras:
// - PeerJS WebRTC automático (conecta distintos dispositivos, navegadores y redes sin copiar ofertas).
// - Respaldo instantáneo con BroadcastChannel para pestañas del mismo navegador u offline.
// - La cápsula brilla del todo en 2.7s al confirmar "Listo"; entonces el personaje despierta y golpea el cristal.

export const MAX_LOBBY_PLAYERS = 4;
const READY_FADE_SEC = 2.7;
const PEERJS_CDN = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
const PEER_PREFIX = "ziwhats-az-room-";
const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" }
];

// Dificultad de las rondas: vida y cantidad de zombies, y qué tan seguido corren
export const DIFFICULTIES = {
  facil: { name: "Fácil", hp: 0.75, count: 0.75, run: 0.5 },
  normal: { name: "Normal", hp: 1, count: 1, run: 1 },
  dificil: { name: "Difícil", hp: 1.35, count: 1.3, run: 1.6 }
};
export const DIFFICULTY_IDS = Object.keys(DIFFICULTIES);

const SUIT_COUNT = 4;
const STORAGE_SUIT = "ziwhats_az_suit";
const validSuit = (n) => (Number.isInteger(n) && n >= 0 && n < SUIT_COUNT ? n : 0);
function loadSuit() {
  try { return validSuit(Number(localStorage.getItem(STORAGE_SUIT) || 0)); } catch { return 0; }
}

export function generateRoomCode7() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 7; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

function loadPeerJS() {
  if (window.Peer) return Promise.resolve(window.Peer);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-peerjs="1"]`);
    if (existing) {
      existing.addEventListener("load", () => (window.Peer ? resolve(window.Peer) : reject(new Error("PeerJS vacío"))));
      existing.addEventListener("error", () => reject(new Error("Sin acceso a señalización")));
      return;
    }
    const s = document.createElement("script");
    s.src = PEERJS_CDN;
    s.async = true;
    s.dataset.peerjs = "1";
    s.onload = () => (window.Peer ? resolve(window.Peer) : reject(new Error("PeerJS no disponible")));
    s.onerror = () => reject(new Error("No se pudo conectar al servidor online"));
    document.head.appendChild(s);
  });
}

export class GreenLabLobby {
  // opts: { max, kind, chars }. Sin escena funciona solo como sala de red (modo Supervivencia de 2).
  constructor(scene, callbacks, opts = {}) {
    this.scene = scene;
    this.maxPlayers = opts.max || MAX_LOBBY_PLAYERS;
    this.chars = opts.chars || null; // Personajes únicos por sala (["gabo", "jose"])
    this.localChar = this.chars ? this.chars[0] : null;
    this.localSuit = loadSuit();     // Traje de las rondas (0..3), único por sala
    this.difficulty = "normal";
    this.peerPrefix = opts.kind ? `ziwhats-az-${opts.kind}-` : PEER_PREFIX;
    this.channelPrefix = opts.kind ? `ziwhats_az_${opts.kind}7_` : "ziwhats_az_room7_";
    this.locked = false;    // La partida ya empezó: no entra nadie más
    this.rejected = false;  // El anfitrión nos rechazó (sala llena o en partida)
    this.packetSeq = 0;
    this.seenPackets = new Set();
    this.callbacks = callbacks || {};
    this.running = false;
    this.rafId = null;
    this.lastNow = null;

    this.localId = `p_${Math.random().toString(36).slice(2, 9)}`;
    this.localName = "Superviviente";
    this.roomCode = "";
    this.inRoom = false;
    this.isHost = false;
    this.selectedMap = "mansion";
    this.netStatus = "Crea o únete a una sala";
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1;
    this.shutdownTimer = 0;
    this.overheadLight = 1;

    this.players = [];
    this.chatLog = [];
    this.channel = null;

    // PeerJS star topology (host mantiene conexiones a invitados; invitados conectan al host)
    this.peer = null;
    this.guestConns = new Map(); // host: peerId -> DataConnection
    this.hostConn = null;        // guest: DataConnection hacia host
    this.seenJoinIds = new Set();

    this.bangState = [0, 1, 2, 3].map((i) => ({
      timer: 0.4 + i * 0.37,
      slam: 0,
      rings: []
    }));
  }

  _setStatus(text) {
    this.netStatus = text;
    this.syncUI();
  }

  _teardownNet() {
    if (this.channel) { try { this.channel.close(); } catch {} this.channel = null; }
    if (this.hostConn) { try { this.hostConn.close(); } catch {} this.hostConn = null; }
    this.guestConns.forEach((c) => { try { c.close(); } catch {} });
    this.guestConns.clear();
    if (this.peer) { try { this.peer.destroy(); } catch {} this.peer = null; }
    this.isHost = false;
    this.locked = false;
    this.charsLocked = false; // Sorteo de personajes en curso
    this.rejected = false;
    this.seenPackets.clear();
    this.seenJoinIds.clear();
  }

  _openLocalChannel(code) {
    try {
      if (typeof BroadcastChannel !== "undefined") {
        this.channel = new BroadcastChannel(`${this.channelPrefix}${code}`);
        this.channel.onmessage = (ev) => this.handleNet(ev.data, "bc");
      }
    } catch {}
  }

  openPreview(name) {
    this.localName = (name || "Superviviente").slice(0, 16);
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1;
    this.overheadLight = 1;
    if (!this.inRoom) {
      this.roomCode = "";
      this.players = [{
        id: this.localId, name: this.localName, isLocal: true,
        char: this.localChar, suit: this.localSuit, ready: false, lightLevel: 0.3, tint: 0, points: 0, kills: 0, downed: false
      }];
      this.chatLog = ["Crea una sala o pega un código de 7 letras para unirte."];
      this.netStatus = "Crea o únete a una sala";
    }
    this.syncUI();
    this.startLoop();
  }

  async createRoom(name) {
    const code = generateRoomCode7();
    this.localName = (name || "Superviviente").slice(0, 16);
    if (this.inRoom) this.broadcast({ type: "leave", id: this.localId });
    this._teardownNet();
    this.roomCode = code;
    this.inRoom = true;
    this.isHost = true;
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1;
    this.overheadLight = 1;
    this.players = [{
      id: this.localId, name: this.localName, isLocal: true,
      char: this.localChar, suit: this.localSuit, ready: false, lightLevel: 0.3, tint: 0, points: 0, kills: 0, downed: false
    }];
    this.chatLog = [`Sala ${code} creada. Comparte el código de 7 letras.`];
    this._openLocalChannel(code);
    this._setStatus("Conectando sala online...");
    this.startLoop();

    try {
      const Peer = await loadPeerJS();
      if (this.roomCode !== code || !this.inRoom) return code;
      const peer = new Peer(`${this.peerPrefix}${code}`, { config: { iceServers: ICE_SERVERS } });
      this.peer = peer;
      peer.on("open", () => {
        if (this.peer !== peer) return;
        this._setStatus("Sala lista online");
        this.broadcast({ type: "ping", id: this.localId, name: this.localName, ready: false });
      });
      peer.on("connection", (conn) => {
        if (this.locked || this.players.length >= this.maxPlayers) {
          conn.on("open", () => { conn.send({ type: "full", started: this.locked }); setTimeout(() => conn.close(), 400); });
          return;
        }
        this.guestConns.set(conn.peer, conn);
        conn.on("open", () => {
          conn.send(this._rosterMsg());
        });
        conn.on("data", (data) => this.handleNet(data, "peer", conn));
        conn.on("close", () => {
          this.guestConns.delete(conn.peer);
          if (conn._playerId) {
            this.players = this.players.filter((p) => p.id !== conn._playerId);
            this.addChat("Un superviviente salió");
            this.broadcast(this._rosterMsg());
            this.syncUI();
          }
        });
      });
      peer.on("error", (err) => {
        if (this.peer !== peer) return;
        if (err.type === "unavailable-id") this._setStatus("Código ocupado · Crea otro");
        else this._setStatus("Solo pestañas locales (sin red)");
      });
    } catch {
      this._setStatus("Modo local (mismo navegador)");
    }
    return code;
  }

  async joinRoom(name, rawCode) {
    const code = (rawCode || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    if (code.length !== 7) return false;
    this.localName = (name || "Superviviente").slice(0, 16);
    if (this.inRoom) this.broadcast({ type: "leave", id: this.localId });
    this._teardownNet();
    this.roomCode = code;
    this.inRoom = true;
    this.isHost = false;
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1;
    this.overheadLight = 1;
    this.players = [{
      id: this.localId, name: this.localName, isLocal: true,
      char: this.localChar, suit: this.localSuit, ready: false, lightLevel: 0.3, tint: 0, points: 0, kills: 0, downed: false
    }];
    this.chatLog = [`Buscando sala ${code}...`];
    this._openLocalChannel(code);
    // Anuncio inmediato por BroadcastChannel por si están en el mismo navegador
    this.broadcast({ type: "join", id: this.localId, name: this.localName, char: this.localChar, suit: this.localSuit, ready: false });
    this._setStatus(`Conectando a ${code}...`);
    this.startLoop();

    try {
      const Peer = await loadPeerJS();
      if (this.roomCode !== code || !this.inRoom) return true;
      const peer = new Peer(undefined, { config: { iceServers: ICE_SERVERS } });
      this.peer = peer;
      let joinedOnline = false;
      const timeout = setTimeout(() => {
        if (!joinedOnline && this.peer === peer && this.players.length <= 1) {
          this._setStatus("Sala no encontrada online");
          this.addChat("No se encontró anfitrión online (verifica el código).");
          this.syncUI();
        }
      }, 6500);

      peer.on("open", () => {
        if (this.peer !== peer) return;
        const conn = peer.connect(`${this.peerPrefix}${code}`, { reliable: true });
        this.hostConn = conn;
        conn.on("open", () => {
          joinedOnline = true;
          clearTimeout(timeout);
          this.addChat(`¡Conectado a la sala ${code}!`);
          this._setStatus("Conectado online");
          conn.send({ type: "join", id: this.localId, name: this.localName, char: this.localChar, suit: this.localSuit, ready: false });
        });
        conn.on("data", (data) => this.handleNet(data, "peer", conn));
        conn.on("close", () => {
          if (this.hostConn === conn) {
            this.hostConn = null;
            if (this.callbacks.onHostLost) this.callbacks.onHostLost();
            if (!this.shuttingDown && !this.rejected) {
              this.addChat("Se perdió conexión con la sala.");
              this._setStatus("Desconectado");
            }
          }
        });
        conn.on("error", () => {
          clearTimeout(timeout);
          this._setStatus("No se pudo conectar");
        });
      });
      peer.on("error", (err) => {
        clearTimeout(timeout);
        if (this.peer !== peer) return;
        if (err.type === "peer-unavailable" && this.players.length <= 1) {
          this._setStatus("Sala no encontrada");
          this.addChat(`La sala ${code} no existe o está cerrada.`);
          this.syncUI();
        }
      });
    } catch {
      this._setStatus("Modo local (mismo navegador)");
    }
    return true;
  }

  _publicRoster() {
    return this.players.map((p, idx) => ({
      id: p.id, name: p.name, char: p.char || null, suit: p.suit, ready: !!p.ready, tint: idx
    }));
  }

  _applyRoster(list) {
    if (!Array.isArray(list)) return;
    const prevById = new Map(this.players.map((p) => [p.id, p]));
    const next = list.slice(0, this.maxPlayers).map((item, idx) => {
      const old = prevById.get(item.id);
      const isLocal = item.id === this.localId;
      return {
        id: item.id,
        name: item.name,
        char: item.char || old?.char || null,
        suit: validSuit(item.suit ?? old?.suit ?? idx),
        isLocal,
        ready: !!item.ready,
        lightLevel: old ? old.lightLevel : 0.3,
        tint: idx,
        points: old ? old.points : 0,
        kills: old ? old.kills : 0,
        downed: old ? old.downed : false
      };
    });
    const mine = next.find((p) => p.isLocal);
    if (mine) this.localSuit = mine.suit;
    if (!next.some((p) => p.isLocal)) {
      const me = prevById.get(this.localId);
      if (me) next.unshift(me);
    }
    this.players = next;
    this.syncUI();
  }

  _rosterMsg() {
    return { type: "roster", id: this.localId, mapId: this.selectedMap, diff: this.difficulty, players: this._publicRoster() };
  }

  // Trajes de las rondas: nadie repite
  _freeSuit(want, exceptId = null, dir = 1) {
    const used = this.players.filter((p) => p.id !== exceptId).map((p) => p.suit);
    for (let i = 0, s = validSuit(want); i < SUIT_COUNT; i++, s = (s + dir + SUIT_COUNT) % SUIT_COUNT) if (!used.includes(s)) return s;
    return validSuit(want);
  }
  cycleSuit(dir) {
    const me = this.players.find((p) => p.isLocal);
    if (!me || me.ready || this.shuttingDown) return;
    me.suit = this.localSuit = this._freeSuit((me.suit + dir + SUIT_COUNT) % SUIT_COUNT, me.id, dir);
    try { localStorage.setItem(STORAGE_SUIT, String(me.suit)); } catch {}
    if (this.isHost) this.broadcast(this._rosterMsg());
    else if (this.inRoom) this.broadcast({ type: "suit", id: this.localId, suit: me.suit });
    this.syncUI();
  }
  setDifficulty(id) {
    if (!DIFFICULTIES[id] || this.difficulty === id) return;
    this.difficulty = id;
    this.addChat(`Dificultad: ${DIFFICULTIES[id].name}`);
    if (this.inRoom) this.broadcast({ type: "diff", id: this.localId, diff: id });
    this.syncUI();
  }

  _validChar(c) { return this.chars ? (this.chars.includes(c) ? c : this.chars[0]) : null; }

  // Cambiar de personaje dentro de la sala. Pueden coincidir: se sortea al empezar (ver az_story.js)
  setChar(char) {
    const me = this.players.find((p) => p.isLocal);
    if (!me || !this.inRoom || this.charsLocked) return;
    me.char = this.localChar = this._validChar(char);
    if (this.isHost) this.broadcast(this._rosterMsg());
    else this.broadcast({ type: "char", id: this.localId, char: me.char });
    this.syncUI();
  }
  // Solo anfitrión: fija el personaje de cada jugador
  assignChars(hostChar) {
    const other = this.chars.find((c) => c !== hostChar);
    this.players.forEach((p) => { p.char = p.isLocal ? hostChar : other; });
    this.localChar = hostChar;
    this.broadcast(this._rosterMsg());
  }

  // Inicio directo (sin animación de cápsulas): avisa a todos con los datos de la partida
  startDirect(extra = {}) {
    if (!this.inRoom || !this.isHost) return false;
    this.locked = true;
    this.broadcast({ type: "start_match", id: this.localId, mapId: this.selectedMap, players: this._publicRoster(), ...extra });
    return true;
  }

  toggleReady() {
    const me = this.players.find((p) => p.isLocal);
    if (!me || this.shuttingDown) return false;
    me.ready = !me.ready;
    this.addChat(me.ready ? `${me.name} está listo` : `${me.name} canceló listo`);
    this.broadcast({ type: "ready", id: this.localId, name: this.localName, ready: me.ready });
    if (this.isHost) this.broadcast(this._rosterMsg());
    this.syncUI();
    return me.ready;
  }

  setLocalName(name) {
    const clean = (name || "").trim().slice(0, 16) || "Superviviente";
    this.localName = clean;
    const me = this.players.find((p) => p.isLocal);
    if (me) me.name = clean;
    if (this.inRoom) this.broadcast({ type: "rename", id: this.localId, name: clean });
    this.syncUI();
  }

  setMap(mapId) {
    const next = mapId === "mall" ? "mall" : "mansion";
    if (this.selectedMap === next) return;
    this.selectedMap = next;
    this.addChat(`Mapa: ${next === "mall" ? "Centro comercial (2 pisos)" : "La mansión (8 zonas)"}`);
    if (this.inRoom) this.broadcast({ type: "map", id: this.localId, mapId: next });
    this.syncUI();
  }

  startLoop() {
    if (!this.scene) return;
    this.running = true;
    this.lastNow = null;
    if (!this.rafId) this.rafId = requestAnimationFrame((now) => this.render(now));
  }

  leaveLobbyVisual() {
    this.running = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }

  leave() {
    this.leaveLobbyVisual();
    if (this.inRoom) this.broadcast({ type: "leave", id: this.localId });
    this.inRoom = false;
    this.roomCode = "";
    this._teardownNet();
  }

  sendChat(text) {
    const clean = (text || "").trim().slice(0, 80);
    if (!clean) return;
    this.addChat(`${this.localName}: ${clean}`);
    this.broadcast({ type: "chat", id: this.localId, name: this.localName, text: clean });
    this.syncUI();
  }

  addChat(line) {
    this.chatLog.push(line);
    if (this.chatLog.length > 26) this.chatLog.shift();
  }

  beginShutdown(broadcast = true) {
    if (this.shuttingDown) return;
    this.shuttingDown = true;
    this.eyesOpen = true;
    this.shutdownStep = 0;
    this.shutdownTimer = 0.42;
    if (broadcast && this.inRoom) {
      this.broadcast({
        type: "start_match",
        id: this.localId,
        mapId: this.selectedMap,
        players: this._publicRoster()
      });
    }
  }

  sendGamePacket(payload) {
    this.broadcast({ ...payload, _game: true, _n: ++this.packetSeq, id: this.localId, name: this.localName });
  }

  // Envío a BroadcastChannel + PeerJS (si soy host envío a todos los invitados; si soy invitado envío al host)
  broadcast(msg, excludeConn = null) {
    if (this.channel && !excludeConn) {
      try { this.channel.postMessage(msg); } catch {}
    }
    if (this.isHost) {
      this.guestConns.forEach((conn) => {
        if (conn !== excludeConn && conn.open) {
          try { conn.send(msg); } catch {}
        }
      });
    } else if (this.hostConn && this.hostConn.open && this.hostConn !== excludeConn) {
      try { this.hostConn.send(msg); } catch {}
    }
  }

  handleNet(msg, source = "peer", fromConn = null) {
    if (!msg || typeof msg !== "object") return;
    if (msg.id === this.localId) return;
    // En el mismo navegador cada paquete llega por dos canales (pestañas + online): procesar solo uno
    if (msg._game && msg._n) {
      const key = `${msg.id}:${msg._n}`;
      if (this.seenPackets.has(key)) return;
      this.seenPackets.add(key);
      if (this.seenPackets.size > 3000) {
        this.seenPackets = new Set([...this.seenPackets].slice(-1500));
      }
    }

    // Si soy host y llegó de un invitado, reenviar a los demás invitados manteniendo msg.id intacto
    if (this.isHost && source === "peer" && fromConn && msg.type !== "roster") {
      this.broadcast(msg, fromConn);
    }

    if (msg._game) {
      if (this.callbacks.onGamePacket) this.callbacks.onGamePacket(msg);
      return;
    }

    if (msg.type === "full") {
      if (msg.to && msg.to !== this.localId) return;
      if (this.isHost || this.players.length > 1) return;
      this.rejected = true;
      this.addChat(msg.started ? "La partida de esa sala ya empezó." : `La sala está llena (máximo ${this.maxPlayers} jugadores).`);
      this._setStatus(msg.started ? "La partida ya empezó" : "Sala llena");
      return;
    }
    if (msg.type === "roster") {
      if (msg.mapId) this.selectedMap = msg.mapId === "mall" ? "mall" : "mansion";
      if (DIFFICULTIES[msg.diff]) this.difficulty = msg.diff;
      this._applyRoster(msg.players);
      return;
    }
    if (msg.type === "join" || msg.type === "ping") {
      if (fromConn && !fromConn._playerId) fromConn._playerId = msg.id;
      let existing = this.players.find((p) => p.id === msg.id);
      const noRoom = this.locked || this.players.length >= this.maxPlayers;
      if (!existing && noRoom && this.isHost && msg.type === "join") {
        this.broadcast({ type: "full", id: this.localId, to: msg.id, started: this.locked });
      }
      if (!existing && !noRoom) {
        existing = {
          id: msg.id, name: msg.name, isLocal: false, char: this._validChar(msg.char),
          suit: this._freeSuit(msg.suit), ready: !!msg.ready, lightLevel: 0.3,
          tint: this.players.length, points: 0, kills: 0, downed: false
        };
        this.players.push(existing);
        if (msg.type === "join" && !this.seenJoinIds.has(msg.id)) {
          this.seenJoinIds.add(msg.id);
          this.addChat(`${msg.name} se conectó`);
        }
        if (this.isHost) {
          this.broadcast(this._rosterMsg());
        } else if (source === "bc") {
          const me = this.players.find((p) => p.isLocal);
          this.broadcast({ type: "ping", id: this.localId, name: this.localName, ready: !!me?.ready });
        }
        this.syncUI();
      } else if (existing && typeof msg.ready === "boolean" && existing.ready !== msg.ready) {
        existing.ready = msg.ready;
        this.syncUI();
      }
    } else if (msg.type === "ready") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p) {
        p.ready = !!msg.ready;
        this.addChat(p.ready ? `${p.name} está listo` : `${p.name} canceló listo`);
        if (this.isHost) this.broadcast(this._rosterMsg());
        this.syncUI();
      }
    } else if (msg.type === "char") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p && this.isHost && !this.charsLocked) {
        p.char = this._validChar(msg.char);
        this.broadcast(this._rosterMsg());
        this.syncUI();
      }
    } else if (msg.type === "suit") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p && this.isHost) {
        p.suit = this._freeSuit(msg.suit, p.id);
        this.broadcast(this._rosterMsg());
        this.syncUI();
      }
    } else if (msg.type === "diff" && DIFFICULTIES[msg.diff]) {
      this.difficulty = msg.diff;
      this.addChat(`Dificultad: ${DIFFICULTIES[msg.diff].name}`);
      this.syncUI();
    } else if (msg.type === "roulette" && !this.isHost) {
      this.charsLocked = true;
      if (this.callbacks.onRoulette) this.callbacks.onRoulette(msg);
    } else if (msg.type === "rename") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p) {
        p.name = msg.name;
        if (this.isHost) this.broadcast(this._rosterMsg());
        this.syncUI();
      }
    } else if (msg.type === "leave") {
      this.players = this.players.filter((p) => p.id !== msg.id);
      this.addChat("Un superviviente salió");
      if (this.isHost) this.broadcast(this._rosterMsg());
      this.syncUI();
    } else if (msg.type === "chat") {
      this.addChat(`${msg.name}: ${msg.text}`);
      this.syncUI();
    } else if (msg.type === "map") {
      const next = msg.mapId === "mall" ? "mall" : "mansion";
      this.selectedMap = next;
      this.addChat(`Mapa: ${next === "mall" ? "Centro comercial (2 pisos)" : "La mansión (8 zonas)"}`);
      this.syncUI();
    } else if (msg.type === "start_match" && this.callbacks.onRemoteStart) {
      if (msg.mapId) this.selectedMap = msg.mapId === "mall" ? "mall" : "mansion";
      if (Array.isArray(msg.players)) this._applyRoster(msg.players);
      this.eyesOpen = true;
      this.callbacks.onRemoteStart(this.players, this.selectedMap, msg);
    }
  }

  syncUI() {
    if (this.callbacks.onUpdate) {
      this.callbacks.onUpdate({
        inRoom: this.inRoom,
        roomCode: this.roomCode,
        netStatus: this.netStatus,
        mapId: this.selectedMap,
        difficulty: this.difficulty,
        players: this.players,
        chatLog: this.chatLog
      });
    }
  }

  render(now) {
    if (!this.running) { this.rafId = null; return; }
    if (this.lastNow === null) this.lastNow = now;
    const dt = Math.max(0, Math.min(0.05, (now - this.lastNow) / 1000));
    this.lastNow = now;
    const t = now * 0.001;

    if (this.shuttingDown) {
      this.shutdownTimer -= dt;
      if (this.shutdownTimer <= 0) {
        this.shutdownStep++;
        this.shutdownTimer = this.shutdownStep === 4 ? 0.55 : 0.4;
        if (this.callbacks.onLightStep) this.callbacks.onLightStep(this.shutdownStep);
        if (this.shutdownStep >= 5 && this.callbacks.onShutdownDone) {
          const cb = this.callbacks.onShutdownDone;
          this.callbacks.onShutdownDone = null;
          cb();
        }
      }
      if (this.shutdownStep >= 4) this.overheadLight = Math.max(0, this.overheadLight - dt * 2.2);
    }

    for (let i = 0; i < 4; i++) {
      const occupant = this.players[i] || null;
      const bs = this.bangState[i];
      if (occupant) {
        if (this.shuttingDown) {
          if (i < this.shutdownStep) occupant.lightLevel = Math.max(0, occupant.lightLevel - dt * 4.5);
        } else {
          const target = occupant.ready ? 1.0 : 0.93;
          if (occupant.lightLevel < target) occupant.lightLevel = Math.min(target, occupant.lightLevel + dt * (occupant.ready ? 0.07 / READY_FADE_SEC : 0.7));
          else occupant.lightLevel = Math.max(target, occupant.lightLevel - dt * 0.85);
        }
        if (occupant.ready && !this.shuttingDown) {
          bs.timer -= dt;
          if (bs.timer <= 0) {
            bs.timer = 0.72 + Math.random() * 0.65;
            bs.slam = 1.0;
            bs.rings.push({ r: 4, life: 0.45 });
            bs.rings.push({ r: 10, life: 0.35 });
          }
        }
      }
      if (bs.slam > 0) bs.slam = Math.max(0, bs.slam - dt * 3.8);
      for (let k = bs.rings.length - 1; k >= 0; k--) {
        bs.rings[k].r += dt * 52;
        bs.rings[k].life -= dt;
        if (bs.rings[k].life <= 0) bs.rings.splice(k, 1);
      }
    }

    // Dibujo: la escena de az_lab.js recibe una cápsula por jugador
    this.scene.draw(t, this.players.slice(0, this.maxPlayers).map((p, i) => ({
      sprite: p.suit, plate: `EXP 0${i + 1}`, name: p.name || "Superviviente", me: p.isLocal, ready: p.ready && !this.shuttingDown,
      light: p.lightLevel, arrows: p.isLocal && !p.ready && !this.shuttingDown,
      slam: this.bangState[i].slam, rings: this.bangState[i].rings
    })), this.overheadLight);
    this.rafId = requestAnimationFrame((n) => this.render(n));
  }
}
