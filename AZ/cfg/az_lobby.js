// A-Z · Lobby del Laboratorio Verde (La mansión · Rondas infinitas)
// Multijugador REAL con código aleatorio de 7 letras:
// - PeerJS WebRTC automático (conecta distintos dispositivos, navegadores y redes sin copiar ofertas).
// - Respaldo instantáneo con BroadcastChannel para pestañas del mismo navegador u offline.
// - Luz de cada cápsula se enciende en 2.7s al confirmar "Listo".
// - Personajes golpean constantemente el cristal hasta "Salir al exterior".

export const MAX_LOBBY_PLAYERS = 4;
const READY_FADE_SEC = 2.7;
const PEERJS_CDN = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
const PEER_PREFIX = "ziwhats-az-room-";
const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" }
];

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
  // opts: { max, kind, chars }. Sin canvas funciona solo como sala de red (modo Supervivencia de 2).
  constructor(canvas, callbacks, opts = {}) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext("2d") : null;
    if (this.ctx) this.ctx.imageSmoothingEnabled = false;
    this.maxPlayers = opts.max || MAX_LOBBY_PLAYERS;
    this.chars = opts.chars || null; // Personajes únicos por sala (["gabo", "jose"])
    this.localChar = this.chars ? this.chars[0] : null;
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

    this.bubbles = Array.from({ length: 46 }, () => ({
      cap: Math.floor(Math.random() * 4),
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 145,
      r: 1.5 + Math.random() * 3,
      spd: 22 + Math.random() * 34
    }));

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
        char: this.localChar, ready: false, lightLevel: 0.22, tint: 0, points: 0, kills: 0, downed: false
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
      char: this.localChar, ready: false, lightLevel: 0.22, tint: 0, points: 0, kills: 0, downed: false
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
          conn.send({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
        });
        conn.on("data", (data) => this.handleNet(data, "peer", conn));
        conn.on("close", () => {
          this.guestConns.delete(conn.peer);
          if (conn._playerId) {
            this.players = this.players.filter((p) => p.id !== conn._playerId);
            this.addChat("Un superviviente salió");
            this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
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
      char: this.localChar, ready: false, lightLevel: 0.22, tint: 0, points: 0, kills: 0, downed: false
    }];
    this.chatLog = [`Buscando sala ${code}...`];
    this._openLocalChannel(code);
    // Anuncio inmediato por BroadcastChannel por si están en el mismo navegador
    this.broadcast({ type: "join", id: this.localId, name: this.localName, char: this.localChar, ready: false });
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
          conn.send({ type: "join", id: this.localId, name: this.localName, char: this.localChar, ready: false });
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
      id: p.id, name: p.name, char: p.char || null, ready: !!p.ready, tint: idx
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
        isLocal,
        ready: !!item.ready,
        lightLevel: old ? old.lightLevel : (item.ready ? 0.12 : 0.22),
        tint: idx,
        points: old ? old.points : 0,
        kills: old ? old.kills : 0,
        downed: old ? old.downed : false
      };
    });
    if (!next.some((p) => p.isLocal)) {
      const me = prevById.get(this.localId);
      if (me) next.unshift(me);
    }
    this.players = next;
    this.syncUI();
  }

  _validChar(c) { return this.chars ? (this.chars.includes(c) ? c : this.chars[0]) : null; }

  // Cambiar de personaje dentro de la sala. Pueden coincidir: se sortea al empezar (ver az_story.js)
  setChar(char) {
    const me = this.players.find((p) => p.isLocal);
    if (!me || !this.inRoom || this.charsLocked) return;
    me.char = this.localChar = this._validChar(char);
    if (this.isHost) this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
    else this.broadcast({ type: "char", id: this.localId, char: me.char });
    this.syncUI();
  }
  // Solo anfitrión: fija el personaje de cada jugador
  assignChars(hostChar) {
    const other = this.chars.find((c) => c !== hostChar);
    this.players.forEach((p) => { p.char = p.isLocal ? hostChar : other; });
    this.localChar = hostChar;
    this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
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
    if (this.isHost) this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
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
    if (!this.canvas) return;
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
          ready: !!msg.ready, lightLevel: msg.ready ? 0.12 : 0.22,
          tint: this.players.length, points: 0, kills: 0, downed: false
        };
        this.players.push(existing);
        if (msg.type === "join" && !this.seenJoinIds.has(msg.id)) {
          this.seenJoinIds.add(msg.id);
          this.addChat(`${msg.name} se conectó`);
        }
        if (this.isHost) {
          this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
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
        if (this.isHost) this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
        this.syncUI();
      }
    } else if (msg.type === "char") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p && this.isHost && !this.charsLocked) {
        p.char = this._validChar(msg.char);
        this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
        this.syncUI();
      }
    } else if (msg.type === "roulette" && !this.isHost) {
      this.charsLocked = true;
      if (this.callbacks.onRoulette) this.callbacks.onRoulette(msg);
    } else if (msg.type === "rename") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p) {
        p.name = msg.name;
        if (this.isHost) this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
        this.syncUI();
      }
    } else if (msg.type === "leave") {
      this.players = this.players.filter((p) => p.id !== msg.id);
      this.addChat("Un superviviente salió");
      if (this.isHost) this.broadcast({ type: "roster", id: this.localId, mapId: this.selectedMap, players: this._publicRoster() });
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
          const target = occupant.ready ? 1.0 : 0.24;
          if (occupant.lightLevel < target) occupant.lightLevel = Math.min(target, occupant.lightLevel + dt / READY_FADE_SEC);
          else occupant.lightLevel = Math.max(target, occupant.lightLevel - dt * 0.85);
        }
        if (!this.shuttingDown) {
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

    const g = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    const floorY = h - 94;
    const oh = this.overheadLight;

    // 1. Fondo del laboratorio subterráneo oscuro verde-industrial
    const bg = g.createLinearGradient(0, 0, 0, floorY);
    bg.addColorStop(0, "#020704");
    bg.addColorStop(0.32, "#06160c");
    bg.addColorStop(0.75, "#051109");
    bg.addColorStop(1, "#020804");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Vigas, conductos verticales y paneles industriales del fondo
    for (let x = 20; x < w; x += 64) {
      g.fillStyle = "#08140d";
      g.fillRect(x, 0, 12, floorY);
      g.fillStyle = "#0f2217";
      g.fillRect(x + 2, 0, 2, floorY);
      g.fillStyle = "#030905";
      g.fillRect(x + 12, 0, 4, floorY);
    }
    // Pasarelas / tuberías horizontales de pared trasera
    [52, 118, 206, 286].forEach((py, idx) => {
      g.fillStyle = idx % 2 === 0 ? "#09180f" : "#06120b";
      g.fillRect(0, py, w, idx === 1 ? 10 : 6);
      g.fillStyle = "rgba(74, 222, 128, 0.08)";
      g.fillRect(0, py, w, 1);
    });
    // Pequeñas luces LED de techo como en la referencia
    if (oh > 0.08) {
      g.save();
      g.globalAlpha = oh;
      [96, 178, w - 178, w - 96].forEach((lx, i) => {
        const ly = i === 0 || i === 3 ? 34 : 44;
        g.fillStyle = "#bbf7d0";
        g.fillRect(lx - 8, ly, 16, 3);
        const sg = g.createRadialGradient(lx, ly + 1, 2, lx, ly + 1, 24);
        sg.addColorStop(0, "rgba(134, 239, 172, 0.42)");
        sg.addColorStop(1, "rgba(0, 0, 0, 0)");
        g.fillStyle = sg;
        g.fillRect(lx - 26, ly - 22, 52, 46);
      });
      g.restore();
    }

    // Reactor / tragaluz circular verde en el techo central
    if (oh > 0.02) {
      g.save();
      g.globalAlpha = oh;
      const beam = g.createLinearGradient(w / 2, 12, w / 2, floorY + 20);
      beam.addColorStop(0, "rgba(134, 239, 172, 0.34)");
      beam.addColorStop(0.35, "rgba(34, 197, 94, 0.14)");
      beam.addColorStop(1, "rgba(34, 197, 94, 0)");
      g.fillStyle = beam;
      g.beginPath();
      g.moveTo(w / 2 - 58, 22);
      g.lineTo(w / 2 + 58, 22);
      g.lineTo(w / 2 + 230, floorY + 20);
      g.lineTo(w / 2 - 230, floorY + 20);
      g.closePath();
      g.fill();

      const topLight = g.createRadialGradient(w / 2, 20, 8, w / 2, 28, 190);
      topLight.addColorStop(0, "rgba(187, 247, 208, 0.65)");
      topLight.addColorStop(0.38, "rgba(34, 197, 94, 0.24)");
      topLight.addColorStop(1, "rgba(0, 0, 0, 0)");
      g.fillStyle = topLight;
      g.fillRect(w / 2 - 200, 0, 400, 210);

      // Carcasa metálica del reactor
      g.fillStyle = "#0a160f";
      g.beginPath(); g.ellipse(w / 2, 18, 86, 17, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#1f3a29"; g.lineWidth = 3;
      g.beginPath(); g.ellipse(w / 2, 18, 86, 17, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#052e16";
      g.beginPath(); g.ellipse(w / 2, 21, 56, 11, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#86efac";
      g.beginPath(); g.ellipse(w / 2, 22, 42, 7, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#dcfce7";
      g.beginPath(); g.ellipse(w / 2, 22, 22, 3.5, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // 2. Suelo metálico enrejado húmedo con reflejos verdes
    const floorGrad = g.createLinearGradient(0, floorY, 0, h);
    floorGrad.addColorStop(0, "#05120a");
    floorGrad.addColorStop(0.55, "#030b06");
    floorGrad.addColorStop(1, "#010402");
    g.fillStyle = floorGrad;
    g.fillRect(0, floorY, w, h - floorY);

    // Perspectiva de placas metálicas y rejillas
    g.strokeStyle = "rgba(34, 197, 94, 0.11)";
    g.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
      g.beginPath();
      g.moveTo(w / 2 + i * 52, floorY);
      g.lineTo(w / 2 + i * 96, h);
      g.stroke();
    }
    [0.18, 0.42, 0.72].forEach((f) => {
      const ly = Math.round(floorY + (h - floorY) * f);
      g.strokeStyle = "rgba(22, 163, 74, 0.10)";
      g.beginPath(); g.moveTo(0, ly); g.lineTo(w, ly); g.stroke();
    });
    // Sombra de contacto pared-suelo
    const seam = g.createLinearGradient(0, floorY - 6, 0, floorY + 14);
    seam.addColorStop(0, "rgba(0,0,0,0.85)");
    seam.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = seam;
    g.fillRect(0, floorY - 6, w, 20);

    // 3. Cápsulas DINÁMICAS según la cantidad de jugadores que ingresen (1..4)
    const visibleCount = Math.max(1, Math.min(MAX_LOBBY_PLAYERS, this.players.length));
    const capW = visibleCount <= 2 ? 120 : (visibleCount === 3 ? 112 : 104);
    const capH = 224;
    const gap = visibleCount === 1 ? 0 : (visibleCount === 2 ? 54 : (visibleCount === 3 ? 34 : 26));
    const totalW = capW * visibleCount + gap * (visibleCount - 1);
    const startX = Math.round((w - totalW) / 2);
    const topY = floorY - capH - 18;

    for (let i = 0; i < visibleCount; i++) {
      const occupant = this.players[i] || null;
      const bs = this.bangState[i];
      const shakeX = bs.slam > 0 ? Math.round((Math.random() - 0.5) * 5 * bs.slam) : 0;
      const cx = startX + i * (capW + gap) + shakeX;
      const midX = cx + capW / 2;
      const lv = occupant ? occupant.lightLevel : 0;

      // Reflejo verde alargado en el suelo metálico húmedo
      if (lv > 0.04) {
        const refl = g.createRadialGradient(midX, floorY + 26, 6, midX, floorY + 34, capW * 0.92);
        refl.addColorStop(0, `rgba(134, 239, 172, ${(0.50 * lv).toFixed(2)})`);
        refl.addColorStop(0.45, `rgba(34, 197, 94, ${(0.24 * lv).toFixed(2)})`);
        refl.addColorStop(1, "rgba(0, 0, 0, 0)");
        g.fillStyle = refl;
        g.fillRect(midX - capW, floorY - 6, capW * 2, h - floorY + 10);

        const halo = g.createRadialGradient(midX, topY + capH * 0.52, 16, midX, topY + capH * 0.52, capW * 1.15);
        halo.addColorStop(0, `rgba(74, 222, 128, ${(0.26 * lv).toFixed(2)})`);
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        g.fillStyle = halo;
        g.fillRect(midX - capW * 1.2, topY - 10, capW * 2.4, capH + 40);
      }

      // Tuberías / cables gruesos arqueándose desde el techo hacia la cúpula de la cápsula
      const pipeSpread = capW * 0.28;
      [-pipeSpread, -pipeSpread * 0.35, pipeSpread * 0.35, pipeSpread].forEach((off, pi) => {
        const sway = (pi < 2 ? -1 : 1) * (10 + (pi % 2) * 8);
        g.strokeStyle = "#08120c";
        g.lineWidth = pi === 1 || pi === 2 ? 7 : 5;
        g.beginPath();
        g.moveTo(midX + off, topY - 24);
        g.quadraticCurveTo(midX + off + sway, topY - 68, midX + off * 0.75 + sway * 1.4, 0);
        g.stroke();
        g.strokeStyle = pi === 1 || pi === 2 ? "#1e3527" : "#15261c";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(midX + off - 1, topY - 24);
        g.quadraticCurveTo(midX + off + sway - 1, topY - 68, midX + off * 0.75 + sway * 1.4 - 1, 0);
        g.stroke();
      });

      // Tubo cilíndrico de cristal + líquido tóxico verde radiante
      const tubeX = cx + 10;
      const tubeW = capW - 20;
      const tubeY = topY + 24;
      const tubeH = capH - 42;
      g.fillStyle = "#040c07";
      g.fillRect(tubeX, tubeY, tubeW, tubeH);

      if (lv > 0.02) {
        g.save();
        g.globalAlpha = lv;
        const liq = g.createLinearGradient(tubeX, tubeY, tubeX + tubeW, tubeY);
        liq.addColorStop(0, "#052e16");
        liq.addColorStop(0.22, "#15803d");
        liq.addColorStop(0.5, "#4ade80");
        liq.addColorStop(0.78, "#15803d");
        liq.addColorStop(1, "#052e16");
        g.fillStyle = liq;
        g.fillRect(tubeX, tubeY, tubeW, tubeH);

        // Focos luminosos superior e inferior del líquido (como en la referencia)
        const botGlow = g.createRadialGradient(midX, tubeY + tubeH - 8, 4, midX, tubeY + tubeH - 12, tubeW * 0.75);
        botGlow.addColorStop(0, "rgba(236, 253, 245, 0.92)");
        botGlow.addColorStop(0.38, "rgba(134, 239, 172, 0.65)");
        botGlow.addColorStop(1, "rgba(22, 163, 74, 0)");
        g.fillStyle = botGlow;
        g.fillRect(tubeX, tubeY + tubeH - 82, tubeW, 82);

        const topGlow = g.createRadialGradient(midX, tubeY + 6, 4, midX, tubeY + 8, tubeW * 0.72);
        topGlow.addColorStop(0, "rgba(220, 252, 231, 0.85)");
        topGlow.addColorStop(0.45, "rgba(74, 222, 128, 0.45)");
        topGlow.addColorStop(1, "rgba(22, 163, 74, 0)");
        g.fillStyle = topGlow;
        g.fillRect(tubeX, tubeY, tubeW, 64);
        g.restore();
      }

      // Barras hidráulicas laterales exteriores del armazón
      g.fillStyle = "#0b150f";
      g.fillRect(cx + 3, tubeY, 5, tubeH);
      g.fillRect(cx + capW - 8, tubeY, 5, tubeH);
      g.fillStyle = "#203929";
      g.fillRect(cx + 4, tubeY, 2, tubeH);
      g.fillRect(cx + capW - 7, tubeY, 2, tubeH);

      // Superviviente flotando adentro (¡CONSERVA LOS GOLPES CONTRA EL CRISTAL!)
      if (occupant) {
        const bob = Math.sin(t * 2.4 + i * 1.4) * 4;
        const lunge = Math.round(bs.slam * 4.5);
        const px = midX;
        const py = tubeY + tubeH * 0.50 + bob;
        const armLift = Math.round(bs.slam * 20);

        g.save();
        g.globalAlpha = Math.max(0.20, 0.34 + lv * 0.66);
        // Sombra / contorno corporal
        g.fillStyle = "#06110a";
        g.fillRect(px - 11, py - 26, 22, 46);
        g.fillRect(px - 10, py + 20, 9, 40);
        g.fillRect(px + 1, py + 20, 9, 40);
        const jacketCols = ["#1e4e5c", "#5c324a", "#6e4e2a", "#2d4c3e"];
        g.fillStyle = jacketCols[occupant.tint % jacketCols.length];
        g.fillRect(px - 9, py - 24, 18, 42);
        // Brazos y puños golpeando la cápsula
        const lArmY = py - 20 - armLift;
        const rArmY = py - 20 - Math.round(armLift * 0.82);
        g.fillRect(px - 20 - lunge, lArmY, 9, 25);
        g.fillRect(px + 11 + lunge, rArmY, 9, 25);
        g.fillStyle = "#d49862";
        g.fillRect(px - 20 - lunge, lArmY - 6, 9, 8);
        g.fillRect(px + 11 + lunge, rArmY - 6, 9, 8);
        // Cabeza piel trigueña
        g.fillStyle = "#cf9663"; g.fillRect(px - 9, py - 48, 18, 20);
        g.fillStyle = "#9c663a"; g.fillRect(px - 9, py - 31, 18, 3);
        g.fillStyle = "#17141c"; g.fillRect(px - 11, py - 52, 22, 10);
        g.fillStyle = "#ffffff"; g.fillRect(px - 6, py - 39, 3, 3); g.fillRect(px + 3, py - 39, 3, 3);
        g.fillStyle = "#1e120a"; g.fillRect(px - 5, py - 38, 1, 1); g.fillRect(px + 4, py - 38, 1, 1);
        if (bs.slam > 0.35 && !this.shuttingDown) {
          g.fillStyle = "#451a12";
          g.fillRect(px - 3, py - 32, 6, 3);
        }
        g.restore();

        // Ondas de impacto al golpear el cristal desde adentro
        bs.rings.forEach((rg) => {
          g.strokeStyle = `rgba(236, 253, 245, ${Math.max(0, rg.life * 1.15).toFixed(2)})`;
          g.lineWidth = 1.6;
          g.beginPath(); g.arc(px, py - 20, rg.r, 0, Math.PI * 2); g.stroke();
        });
      }

      // Burbujas subiendo por el líquido
      if (lv > 0.08) {
        g.fillStyle = `rgba(220, 252, 231, ${(0.68 * lv).toFixed(2)})`;
        this.bubbles.forEach((b) => {
          if (b.cap !== i) return;
          const by = tubeY + tubeH - 8 - ((b.y + t * b.spd) % (tubeH - 18));
          const bx = midX + b.x * 1.05 + Math.sin(t * 2 + b.r) * 3;
          g.beginPath(); g.arc(bx, by, Math.max(1.2, b.r * 0.7), 0, Math.PI * 2); g.fill();
        });
      }

      // Reflejos curvos del cristal y borde luminoso
      g.fillStyle = `rgba(255, 255, 255, ${(0.08 + lv * 0.14).toFixed(2)})`;
      g.fillRect(tubeX + 5, tubeY + 2, 5, tubeH - 4);
      g.fillStyle = `rgba(220, 252, 231, ${(0.05 + lv * 0.09).toFixed(2)})`;
      g.fillRect(tubeX + tubeW - 9, tubeY + 2, 3, tubeH - 4);
      g.strokeStyle = lv > 0.18 ? `rgba(134, 239, 172, ${(0.35 + lv * 0.45).toFixed(2)})` : "rgba(55, 65, 81, 0.5)";
      g.lineWidth = 1.8;
      g.strokeRect(tubeX, tubeY, tubeW, tubeH);

      // Cúpula blindada superior con placa "EXPERIMENTO 01"
      g.fillStyle = "#0b140e";
      g.beginPath();
      g.ellipse(midX, topY - 4, capW * 0.44, 22, 0, Math.PI, 0);
      g.fill();
      g.fillRect(cx - 4, topY - 6, capW + 8, 32);
      g.fillStyle = "#1d3325";
      g.fillRect(cx - 2, topY - 2, capW + 4, 6);
      g.fillRect(cx + 2, topY + 20, capW - 4, 5);
      // Pantalla de identificación EXPERIMENTO 0X
      g.fillStyle = "#050d08";
      g.fillRect(midX - 31, topY + 1, 62, 21);
      g.strokeStyle = lv > 0.2 ? "rgba(74, 222, 128, 0.55)" : "rgba(75, 85, 99, 0.45)";
      g.lineWidth = 1;
      g.strokeRect(midX - 31, topY + 1, 62, 21);
      g.textAlign = "center";
      g.fillStyle = lv > 0.2 ? "#86efac" : "#64748b";
      g.font = "bold 7px monospace";
      g.fillText("EXPERIMENTO", midX, topY + 9);
      g.fillStyle = lv > 0.2 ? "#dcfce7" : "#94a3b8";
      g.font = "bold 11px monospace";
      g.fillText(`0${i + 1}`, midX, topY + 19);

      // Base blindada inferior con mini monitor CRT verde de constantes vitales
      const baseY = topY + capH - 20;
      g.fillStyle = "#0c1610";
      g.fillRect(cx - 6, baseY, capW + 12, 34);
      g.fillStyle = "#1b3022";
      g.fillRect(cx - 4, baseY + 2, capW + 8, 6);
      g.strokeStyle = "#2b4d37"; g.lineWidth = 1;
      g.strokeRect(cx - 6, baseY, capW + 12, 34);
      // Monitor CRT central en la base
      const scrW = 36, scrH = 16;
      const scrX = midX - scrW / 2, scrY = baseY + 12;
      g.fillStyle = "#040d07";
      g.fillRect(scrX, scrY, scrW, scrH);
      g.strokeStyle = lv > 0.2 ? "#4ade80" : "#374151";
      g.strokeRect(scrX, scrY, scrW, scrH);
      if (lv > 0.2) {
        g.strokeStyle = "#86efac"; g.lineWidth = 1.2;
        g.beginPath();
        for (let sx = 0; sx < scrW - 4; sx += 3) {
          const wave = Math.sin(t * 7 + i * 2 + sx * 0.4) * (bs.slam > 0.2 ? 4.5 : 2.2);
          if (sx === 0) g.moveTo(scrX + 2 + sx, scrY + scrH / 2 + wave);
          else g.lineTo(scrX + 2 + sx, scrY + scrH / 2 + wave);
        }
        g.stroke();
      }
      // Nombre del jugador debajo del pedestal
      if (occupant && !this.shuttingDown) {
        g.fillStyle = occupant.ready ? "#bbf7d0" : "#9ca3af";
        g.font = "bold 10px monospace";
        g.fillText(occupant.name.slice(0, 16), midX, baseY + 46);
      }
    }
    g.textAlign = "left";

    if (this.shuttingDown && this.shutdownStep >= 4) {
      g.fillStyle = `rgba(0,0,0,${Math.min(1, 1 - this.overheadLight).toFixed(2)})`;
      g.fillRect(0, 0, w, h);
    }
    this.rafId = requestAnimationFrame((n) => this.render(n));
  }
}
