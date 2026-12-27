// Universo Ziwhats · Sistema compartido de Amigos e Invitaciones Directas (Portal + A-Z)
// - Código único persistente ZW-XXXXX (sin necesidad de escribir códigos de 7 letras de sala).
// - Transporte dual no bloqueante: BroadcastChannel (instantáneo en el mismo navegador / offline)
//   + PeerJS WebRTC opcional (se carga bajo demanda para no bloquear ni ralentizar el inicio en Chrome/Brave).

export const STORAGE_FRIEND_CODE = "ziwhats_friend_code_v1";
export const STORAGE_FRIENDS = "ziwhats_friends_v1";
export const STORAGE_FRIEND_REQS = "ziwhats_friend_reqs_v1";
export const STORAGE_FRIEND_OUT = "ziwhats_friend_out_v1";
export const FRIENDS_BC_NAME = "ziwhats_friends_bus_v1";

const PEERJS_CDN = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
const PEER_PREFIX = "ziwhats-fr-";
const NAME_PEER_PREFIX = "ziwhats-nm-";
const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" }
];
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function nameToPeerId(rawName) {
  const s = String(rawName || "").trim();
  if (!s) return "";
  let hex = "";
  for (let i = 0; i < s.length; i++) {
    hex += s.charCodeAt(i).toString(16).padStart(4, "0");
  }
  return `${NAME_PEER_PREFIX}${hex}`;
}

function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : parsed;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function safeReadStr(key, fallback = "") {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

function safeWriteStr(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch {}
}

export function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function generateFriendCode() {
  let suffix = "";
  for (let i = 0; i < 5; i++) {
    suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return `ZW-${suffix}`;
}

export function normalizeFriendCode(raw) {
  const cleaned = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (cleaned.startsWith("ZW") && cleaned.length === 7) {
    return `ZW-${cleaned.slice(2)}`;
  }
  if (cleaned.length === 5) {
    return `ZW-${cleaned}`;
  }
  return "";
}

function cleanPeerKey(code) {
  return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function loadPeerJSOnce() {
  if (typeof window === "undefined") return Promise.reject(new Error("Sin navegador"));
  if (window.Peer) return Promise.resolve(window.Peer);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-peerjs="1"]');
    if (existing) {
      const onLoad = () => (window.Peer ? resolve(window.Peer) : reject(new Error("PeerJS vacío")));
      const onErr = () => reject(new Error("Sin acceso a señalización"));
      existing.addEventListener("load", onLoad, { once: true });
      existing.addEventListener("error", onErr, { once: true });
      setTimeout(() => (window.Peer ? resolve(window.Peer) : reject(new Error("Tiempo agotado"))), 6000);
      return;
    }
    const s = document.createElement("script");
    s.src = PEERJS_CDN;
    s.async = true;
    s.dataset.peerjs = "1";
    const timer = setTimeout(() => reject(new Error("Tiempo agotado")), 6500);
    s.onload = () => {
      clearTimeout(timer);
      if (window.Peer) resolve(window.Peer);
      else reject(new Error("PeerJS no disponible"));
    };
    s.onerror = () => {
      clearTimeout(timer);
      reject(new Error("No se pudo cargar servidor de amigos"));
    };
    document.head.appendChild(s);
  });
}

export class FriendsService {
  constructor(options = {}) {
    this.onChange = typeof options.onChange === "function" ? options.onChange : () => {};
    this.onInvite = typeof options.onInvite === "function" ? options.onInvite : () => {};
    this.onRequest = typeof options.onRequest === "function" ? options.onRequest : () => {};
    this.onToast = typeof options.onToast === "function" ? options.onToast : () => {};

    let savedCode = normalizeFriendCode(safeReadStr(STORAGE_FRIEND_CODE, ""));
    if (!savedCode) {
      savedCode = generateFriendCode();
      safeWriteStr(STORAGE_FRIEND_CODE, savedCode);
    }
    this.myCode = savedCode;
    this.myName = String(options.name || "Jugador").trim().slice(0, 16) || "Jugador";
    this.presence = {
      status: options.status || "online",
      roomCode: "",
      mapId: "mansion"
    };

    const storedFriends = safeReadJson(STORAGE_FRIENDS, []);
    this.friends = Array.isArray(storedFriends)
      ? storedFriends
          .filter((f) => f && normalizeFriendCode(f.code) && normalizeFriendCode(f.code) !== this.myCode)
          .map((f) => ({
            code: normalizeFriendCode(f.code),
            name: String(f.name || f.code).slice(0, 16),
            addedAt: Number(f.addedAt) || Date.now(),
            lastSeen: Number(f.lastSeen) || 0,
            status: f.status || "offline",
            roomCode: f.roomCode || "",
            mapId: f.mapId || "mansion"
          }))
      : [];

    const storedReqs = safeReadJson(STORAGE_FRIEND_REQS, []);
    this.requests = Array.isArray(storedReqs)
      ? storedReqs
          .filter((r) => r && normalizeFriendCode(r.code) && normalizeFriendCode(r.code) !== this.myCode)
          .map((r) => ({
            code: normalizeFriendCode(r.code),
            name: String(r.name || r.code).slice(0, 16),
            ts: Number(r.ts) || Date.now()
          }))
      : [];

    const storedOut = safeReadJson(STORAGE_FRIEND_OUT, []);
    this.outgoing = Array.isArray(storedOut)
      ? storedOut.filter((o) => o && o.name).map((o) => ({ name: String(o.name).trim().slice(0, 16), ts: Number(o.ts) || Date.now() }))
      : [];

    this.bc = null;
    this.peer = null;
    this.namePeer = null;
    this.peerConnecting = false;
    this.onlineReady = false;
    this.heartbeatId = null;
    this.pruneId = null;
    this.seenInvites = new Set();
    this.started = false;
  }

  start(name) {
    if (name) this.myName = String(name).trim().slice(0, 16) || this.myName;
    if (this.started) {
      this._emitChange();
      this._broadcastLocal({ type: "ping", fromCode: this.myCode, fromName: this.myName, ...this.presence, ts: Date.now() });
      return;
    }
    this.started = true;

    try {
      if (typeof BroadcastChannel !== "undefined") {
        this.bc = new BroadcastChannel(FRIENDS_BC_NAME);
        this.bc.onmessage = (ev) => this._handleMessage(ev.data, "bc");
      }
    } catch {}

    this._broadcastLocal({ type: "ping", fromCode: this.myCode, fromName: this.myName, ...this.presence, ts: Date.now() });

    this.heartbeatId = setInterval(() => {
      this._broadcastLocal({ type: "ping", fromCode: this.myCode, fromName: this.myName, ...this.presence, ts: Date.now() });
    }, 6000);

    this.pruneId = setInterval(() => {
      const now = Date.now();
      let changed = false;
      this.friends.forEach((f) => {
        if (f.status !== "offline" && now - (f.lastSeen || 0) > 20000) {
          f.status = "offline";
          f.roomCode = "";
          changed = true;
        }
      });
      if (changed) this._emitChange();
    }, 7000);

    this._emitChange();
  }

  stop() {
    if (this.heartbeatId) { clearInterval(this.heartbeatId); this.heartbeatId = null; }
    if (this.pruneId) { clearInterval(this.pruneId); this.pruneId = null; }
    if (this.bc) {
      this._broadcastLocal({ type: "bye", fromCode: this.myCode, ts: Date.now() });
      try { this.bc.close(); } catch {}
      this.bc = null;
    }
    if (this.peer) { try { this.peer.destroy(); } catch {} this.peer = null; }
    if (this.namePeer) { try { this.namePeer.destroy(); } catch {} this.namePeer = null; }
    this.onlineReady = false;
    this.peerConnecting = false;
    this.started = false;
  }

  _bindNamePeer() {
    if (typeof window === "undefined" || !window.Peer || !this.myName || this.myName === "Jugador") return;
    const desiredId = nameToPeerId(this.myName);
    if (!desiredId) return;
    if (this.namePeer && this.namePeer.id === desiredId) return;
    if (this.namePeer) { try { this.namePeer.destroy(); } catch {} this.namePeer = null; }
    try {
      const np = new window.Peer(desiredId, { config: { iceServers: ICE_SERVERS } });
      this.namePeer = np;
      np.on("connection", (conn) => {
        conn.on("data", (data) => this._handleMessage(data, "peer"));
      });
      np.on("error", () => {});
    } catch {}
  }

  async connectOnline() {
    if (this.onlineReady || this.peerConnecting) return this.onlineReady;
    this.peerConnecting = true;
    this._emitChange();
    try {
      const Peer = await loadPeerJSOnce();
      if (this.peer) {
        this._bindNamePeer();
        this.peerConnecting = false;
        return true;
      }
      return await new Promise((resolve) => {
        let settled = false;
        const done = (ok) => {
          if (settled) return;
          settled = true;
          this.peerConnecting = false;
          this.onlineReady = ok;
          this._emitChange();
          resolve(ok);
        };
        const peer = new Peer(`${PEER_PREFIX}${cleanPeerKey(this.myCode)}`, {
          config: { iceServers: ICE_SERVERS }
        });
        this.peer = peer;
        const timer = setTimeout(() => done(false), 6000);
        peer.on("open", () => {
          clearTimeout(timer);
          this._bindNamePeer();
          done(true);
          // Pide presencia a los amigos guardados (sin bloquear si no están)
          this.friends.forEach((f) => {
            this._sendPeer(f.code, {
              type: "ping",
              toCode: f.code,
              fromCode: this.myCode,
              fromName: this.myName,
              ...this.presence,
              ts: Date.now()
            }).catch(() => {});
          });
        });
        peer.on("connection", (conn) => {
          conn.on("data", (data) => this._handleMessage(data, "peer"));
        });
        peer.on("error", () => {
          clearTimeout(timer);
          done(false);
        });
      });
    } catch {
      this.peerConnecting = false;
      this.onlineReady = false;
      this._emitChange();
      return false;
    }
  }

  setName(name) {
    const cleaned = String(name || "").trim().slice(0, 16);
    if (!cleaned) return;
    this.myName = cleaned;
    if (this.onlineReady) this._bindNamePeer();
    this._broadcastLocal({ type: "ping", fromCode: this.myCode, fromName: this.myName, ...this.presence, ts: Date.now() });
  }

  setPresence({ status, roomCode, mapId } = {}) {
    if (status) this.presence.status = status;
    if (roomCode !== undefined) this.presence.roomCode = String(roomCode || "").toUpperCase();
    if (mapId) this.presence.mapId = mapId === "mall" ? "mall" : "mansion";
    this._broadcastLocal({ type: "ping", fromCode: this.myCode, fromName: this.myName, ...this.presence, ts: Date.now() });
  }

  getState() {
    const sorted = this.friends.slice().sort((a, b) => {
      const aOn = a.status !== "offline" ? 1 : 0;
      const bOn = b.status !== "offline" ? 1 : 0;
      if (aOn !== bOn) return bOn - aOn;
      return a.name.localeCompare(b.name);
    });
    return {
      myCode: this.myCode,
      myName: this.myName,
      onlineReady: this.onlineReady,
      peerConnecting: this.peerConnecting,
      friends: sorted,
      onlineFriends: sorted.filter((f) => f.status !== "offline"),
      requests: this.requests.slice().sort((a, b) => b.ts - a.ts),
      outgoing: this.outgoing.slice().sort((a, b) => b.ts - a.ts),
      pendingCount: this.requests.length
    };
  }

  _persist() {
    safeWriteJson(STORAGE_FRIENDS, this.friends);
    safeWriteJson(STORAGE_FRIEND_REQS, this.requests);
    safeWriteJson(STORAGE_FRIEND_OUT, this.outgoing);
  }

  _emitChange() {
    try { this.onChange(this.getState()); } catch {}
  }

  _broadcastLocal(msg) {
    if (!this.bc || !msg) return;
    try { this.bc.postMessage(msg); } catch {}
  }

  _sendPeerById(peerId, msg) {
    return new Promise((resolve) => {
      if (!this.peer || !this.onlineReady || !peerId) { resolve(false); return; }
      try {
        const conn = this.peer.connect(peerId, { reliable: true });
        let done = false;
        const finish = (ok) => {
          if (done) return;
          done = true;
          setTimeout(() => { try { conn.close(); } catch {} }, 350);
          resolve(ok);
        };
        const t = setTimeout(() => finish(false), 4500);
        conn.on("open", () => {
          clearTimeout(t);
          try { conn.send(msg); finish(true); } catch { finish(false); }
        });
        conn.on("error", () => {
          clearTimeout(t);
          finish(false);
        });
      } catch {
        resolve(false);
      }
    });
  }

  _sendPeer(targetCode, msg) {
    return this._sendPeerById(`${PEER_PREFIX}${cleanPeerKey(targetCode)}`, msg);
  }

  async _sendTo(targetCode, msg) {
    const payload = { ...msg, toCode: targetCode, fromCode: this.myCode, fromName: this.myName, ts: Date.now() };
    this._broadcastLocal(payload);
    let peerOk = false;
    if (this.peer && this.onlineReady) {
      peerOk = await this._sendPeer(targetCode, payload);
    } else {
      // Intenta conectar online en segundo plano sin bloquear el UI
      this.connectOnline().then((ok) => {
        if (ok) this._sendPeer(targetCode, payload).catch(() => {});
      });
    }
    return { sentLocal: !!this.bc, sentOnline: peerOk };
  }

  sendFriendRequestByName(rawName) {
    const targetName = String(rawName || "").trim().slice(0, 16);
    if (targetName.length < 2) return { ok: false, error: "Escribe el nombre exacto del jugador (mín. 2 letras)." };
    if (targetName === this.myName) return { ok: false, error: "No puedes enviarte una solicitud a ti mismo." };
    if (this.friends.some((f) => f.name === targetName)) {
      return { ok: false, error: `${targetName} ya está en tu lista de amigos.` };
    }
    // Si ya te envió solicitud con ese nombre exacto, acéptala directamente
    const incoming = this.requests.find((r) => r.name === targetName);
    if (incoming) {
      this.acceptRequest(incoming.code);
      return { ok: true, accepted: true, name: targetName };
    }
    const existingOut = this.outgoing.find((o) => o.name === targetName);
    if (!existingOut) {
      this.outgoing.push({ name: targetName, ts: Date.now() });
    } else {
      existingOut.ts = Date.now();
    }
    this._persist();
    this._emitChange();
    const payload = {
      type: "friend_req_by_name",
      targetName,
      fromCode: this.myCode,
      fromName: this.myName,
      ...this.presence,
      ts: Date.now()
    };
    this._broadcastLocal(payload);
    const targetPeerId = nameToPeerId(targetName);
    if (targetPeerId) {
      if (this.peer && this.onlineReady) {
        this._sendPeerById(targetPeerId, payload).catch(() => {});
      } else {
        this.connectOnline().then((ok) => {
          if (ok) this._sendPeerById(targetPeerId, payload).catch(() => {});
        });
      }
    }
    this.onToast(`📨 Solicitud enviada a ${targetName}`);
    return { ok: true, sent: true, name: targetName };
  }

  cancelOutgoingRequest(rawName) {
    const targetName = String(rawName || "").trim();
    const before = this.outgoing.length;
    this.outgoing = this.outgoing.filter((o) => o.name !== targetName);
    if (this.outgoing.length !== before) {
      this._persist();
      this._emitChange();
      return true;
    }
    return false;
  }

  addFriendByCode(rawCode, optionalAlias = "") {
    const code = normalizeFriendCode(rawCode);
    if (!code) return { ok: false, error: "Formato inválido. Usa ZW-XXXXX." };
    if (code === this.myCode) return { ok: false, error: "No puedes añadirte a ti mismo." };

    const existing = this.friends.find((f) => f.code === code);
    if (existing) {
      if (optionalAlias && optionalAlias.trim()) {
        existing.name = optionalAlias.trim().slice(0, 16);
        this._persist();
        this._emitChange();
      }
      this._sendTo(code, { type: "ping", ...this.presence });
      return { ok: true, already: true, friend: existing };
    }

    const reqIdx = this.requests.findIndex((r) => r.code === code);
    if (reqIdx >= 0) {
      const req = this.requests[reqIdx];
      this.requests.splice(reqIdx, 1);
      const fr = {
        code,
        name: (optionalAlias && optionalAlias.trim()) ? optionalAlias.trim().slice(0, 16) : req.name,
        addedAt: Date.now(),
        lastSeen: Date.now(),
        status: "online",
        roomCode: "",
        mapId: "mansion"
      };
      this.friends.push(fr);
      this._persist();
      this._emitChange();
      this._sendTo(code, { type: "friend_accept", ...this.presence });
      return { ok: true, accepted: true, friend: fr };
    }

    const fr = {
      code,
      name: (optionalAlias && optionalAlias.trim()) ? optionalAlias.trim().slice(0, 16) : code,
      addedAt: Date.now(),
      lastSeen: 0,
      status: "offline",
      roomCode: "",
      mapId: "mansion"
    };
    this.friends.push(fr);
    this._persist();
    this._emitChange();
    this._sendTo(code, { type: "friend_req", ...this.presence });
    this.onToast(`✓ ${fr.name} añadido · Solicitud enviada`);
    return { ok: true, friend: fr };
  }

  acceptRequest(rawCode) {
    const code = normalizeFriendCode(rawCode);
    const idx = this.requests.findIndex((r) => r.code === code);
    if (idx < 0) return false;
    const req = this.requests[idx];
    this.requests.splice(idx, 1);
    this.outgoing = this.outgoing.filter((o) => o.name !== req.name);
    if (!this.friends.some((f) => f.code === code)) {
      this.friends.push({
        code,
        name: req.name,
        addedAt: Date.now(),
        lastSeen: Date.now(),
        status: "online",
        roomCode: "",
        mapId: "mansion"
      });
    }
    this._persist();
    this._emitChange();
    this._sendTo(code, { type: "friend_accept", ...this.presence });
    this.onToast(`✓ Ahora eres amigo de ${req.name}`);
    return true;
  }

  rejectRequest(rawCode) {
    const code = normalizeFriendCode(rawCode);
    const idx = this.requests.findIndex((r) => r.code === code);
    if (idx < 0) return false;
    const req = this.requests[idx];
    this.requests.splice(idx, 1);
    this._persist();
    this._emitChange();
    this._sendTo(code, { type: "friend_reject", targetName: req.name });
    return true;
  }

  removeFriend(rawCode) {
    const code = normalizeFriendCode(rawCode);
    const idx = this.friends.findIndex((f) => f.code === code);
    if (idx < 0) return false;
    this.friends.splice(idx, 1);
    this._persist();
    this._emitChange();
    return true;
  }

  async inviteFriend(rawCode, { roomCode, mapId = "mansion", game = "az" } = {}) {
    const code = normalizeFriendCode(rawCode);
    const cleanRoom = String(roomCode || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    if (!code || cleanRoom.length !== 7) return { ok: false, error: "No hay sala activa." };
    const inviteId = `${this.myCode}_${cleanRoom}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const res = await this._sendTo(code, {
      type: "invite",
      inviteId,
      roomCode: cleanRoom,
      mapId: mapId === "mall" ? "mall" : "mansion",
      game
    });
    const fr = this.friends.find((f) => f.code === code);
    this.onToast(`📨 Invitación enviada a ${fr ? fr.name : code}`);
    return { ok: true, ...res };
  }

  _handleMessage(data) {
    if (!data || typeof data !== "object") return;
    const fromCode = normalizeFriendCode(data.fromCode);
    if (!fromCode || fromCode === this.myCode) return;
    if (data.toCode && normalizeFriendCode(data.toCode) !== this.myCode) return;
    const fromName = String(data.fromName || fromCode).trim().slice(0, 16) || fromCode;

    if (data.type === "bye") {
      const fr = this.friends.find((f) => f.code === fromCode);
      if (fr) {
        fr.status = "offline";
        fr.roomCode = "";
        this._emitChange();
      }
      return;
    }

    if (data.type === "ping" || data.type === "pong") {
      const fr = this.friends.find((f) => f.code === fromCode);
      if (fr) {
        let changed = false;
        const newStatus = data.status || "online";
        const newRoom = String(data.roomCode || "").toUpperCase();
        const newMap = data.mapId === "mall" ? "mall" : "mansion";
        if (fr.name !== fromName && fromName !== fromCode) { fr.name = fromName; changed = true; }
        if (fr.status !== newStatus || fr.roomCode !== newRoom || fr.mapId !== newMap) {
          fr.status = newStatus;
          fr.roomCode = newRoom;
          fr.mapId = newMap;
          changed = true;
        }
        fr.lastSeen = Date.now();
        if (changed) { this._persist(); this._emitChange(); }
        if (data.type === "ping") {
          this._broadcastLocal({
            type: "pong",
            toCode: fromCode,
            fromCode: this.myCode,
            fromName: this.myName,
            ...this.presence,
            ts: Date.now()
          });
        }
      }
      return;
    }

    if (data.type === "friend_req" || data.type === "friend_req_by_name") {
      if (data.type === "friend_req_by_name") {
        const target = String(data.targetName || "").trim();
        if (!target || target !== this.myName) return;
      }
      const existing = this.friends.find((f) => f.code === fromCode);
      if (existing) {
        existing.name = fromName;
        existing.lastSeen = Date.now();
        existing.status = data.status || "online";
        this._persist();
        this._emitChange();
        this._sendTo(fromCode, { type: "friend_accept", ...this.presence });
        return;
      }
      if (!this.requests.some((r) => r.code === fromCode)) {
        const reqObj = { code: fromCode, name: fromName, ts: Date.now() };
        this.requests.push(reqObj);
        this._persist();
        this._emitChange();
        this.onRequest(reqObj);
        this.onToast(`👥 Solicitud de amistad de ${fromName}`);
      }
      return;
    }

    if (data.type === "friend_reject") {
      this.outgoing = this.outgoing.filter((o) => o.name !== fromName);
      this._persist();
      this._emitChange();
      return;
    }

    if (data.type === "friend_accept") {
      this.requests = this.requests.filter((r) => r.code !== fromCode);
      this.outgoing = this.outgoing.filter((o) => o.name !== fromName);
      const fr = this.friends.find((f) => f.code === fromCode);
      if (fr) {
        fr.name = fromName;
        fr.lastSeen = Date.now();
        fr.status = data.status || "online";
        fr.roomCode = String(data.roomCode || "").toUpperCase();
      } else {
        this.friends.push({
          code: fromCode,
          name: fromName,
          addedAt: Date.now(),
          lastSeen: Date.now(),
          status: data.status || "online",
          roomCode: String(data.roomCode || "").toUpperCase(),
          mapId: data.mapId === "mall" ? "mall" : "mansion"
        });
      }
      this._persist();
      this._emitChange();
      this.onToast(`✓ ${fromName} aceptó tu solicitud`);
      return;
    }

    if (data.type === "invite") {
      const roomCode = String(data.roomCode || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
      if (roomCode.length !== 7) return;
      const key = data.inviteId || `${fromCode}_${roomCode}`;
      if (this.seenInvites.has(key)) return;
      this.seenInvites.add(key);
      if (this.seenInvites.size > 40) {
        const first = this.seenInvites.values().next().value;
        this.seenInvites.delete(first);
      }
      const fr = this.friends.find((f) => f.code === fromCode);
      if (fr) {
        fr.name = fromName;
        fr.lastSeen = Date.now();
        fr.status = "lobby";
        fr.roomCode = roomCode;
        fr.mapId = data.mapId === "mall" ? "mall" : "mansion";
        this._persist();
        this._emitChange();
      }
      this.onInvite({
        fromCode,
        fromName,
        roomCode,
        mapId: data.mapId === "mall" ? "mall" : "mansion",
        game: data.game || "az",
        ts: Date.now()
      });
    }
  }
}
