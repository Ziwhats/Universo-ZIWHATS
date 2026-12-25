// Peer-to-peer WebRTC multiplayer manager with short invite codes (PeerJS)
// + offline-capable manual SDP offer/answer fallback.

const PEERJS_CDN = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
const ROOM_PREFIX = "palitos-war-pe-";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" }
];

function genRoomCode(len = 5) {
  let out = "";
  for (let i = 0; i < len; i++) {
    out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return out;
}

function loadPeerJS() {
  if (window.Peer) return Promise.resolve(window.Peer);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-peerjs="1"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Peer));
      existing.addEventListener("error", () => reject(new Error("No se pudo cargar PeerJS")));
      return;
    }
    const s = document.createElement("script");
    s.src = PEERJS_CDN;
    s.async = true;
    s.dataset.peerjs = "1";
    s.onload = () => {
      if (window.Peer) resolve(window.Peer);
      else reject(new Error("PeerJS no disponible"));
    };
    s.onerror = () => reject(new Error("No se pudo conectar al servidor de señalización"));
    document.head.appendChild(s);
  });
}

function encodeSDP(desc) {
  const json = JSON.stringify({ type: desc.type, sdp: desc.sdp });
  return btoa(unescape(encodeURIComponent(json)));
}

function decodeSDP(code) {
  const cleaned = code.trim().replace(/\s+/g, "");
  const json = decodeURIComponent(escape(atob(cleaned)));
  const obj = JSON.parse(json);
  if (!obj.type || !obj.sdp) throw new Error("Código SDP inválido");
  return obj;
}

function waitIceComplete(pc, timeoutMs = 4500) {
  if (pc.iceGatheringState === "complete") return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, timeoutMs);
    const handler = () => {
      if (pc.iceGatheringState === "complete") {
        clearTimeout(timer);
        pc.removeEventListener("icegatheringstatechange", handler);
        resolve();
      }
    };
    pc.addEventListener("icegatheringstatechange", handler);
  });
}

export class OnlineManager {
  constructor({ onStatus, onMessage, onPing }) {
    this.onStatus = onStatus || (() => {});
    this.onMessage = onMessage || (() => {});
    this.onPing = onPing || (() => {});
    this.mode = null; // "peerjs" | "manual"
    this.role = null; // "host" | "guest"
    this.roomCode = "";
    this.connected = false;
    this.peer = null;
    this.conn = null;
    this.pc = null;
    this.dc = null;
    this.pingTimer = null;
    this.latencyMs = null;
  }

  _setStatus(state, text) {
    this.onStatus(state, text);
  }

  _startPing() {
    this._stopPing();
    this.pingTimer = setInterval(() => {
      if (this.connected) {
        this.send({ type: "ping", ts: performance.now() });
      }
    }, 3000);
  }

  _stopPing() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  _handleRaw(data) {
    let msg = data;
    if (typeof data === "string") {
      try {
        msg = JSON.parse(data);
      } catch {
        return;
      }
    }
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "ping") {
      this.send({ type: "pong", ts: msg.ts });
      return;
    }
    if (msg.type === "pong") {
      this.latencyMs = Math.max(1, Math.round(performance.now() - msg.ts));
      this.onPing(this.latencyMs);
      return;
    }
    this.onMessage(msg);
  }

  disconnect() {
    this._stopPing();
    this.connected = false;
    this.latencyMs = null;
    try { if (this.conn) this.conn.close(); } catch {}
    try { if (this.peer) this.peer.destroy(); } catch {}
    try { if (this.dc) this.dc.close(); } catch {}
    try { if (this.pc) this.pc.close(); } catch {}
    this.conn = null;
    this.peer = null;
    this.dc = null;
    this.pc = null;
    this.role = null;
    this.roomCode = "";
    this.mode = null;
    this._setStatus("idle", "Sin conexión");
  }

  send(payload) {
    if (!this.connected) return false;
    const raw = JSON.stringify(payload);
    try {
      if (this.mode === "peerjs" && this.conn && this.conn.open) {
        this.conn.send(raw);
        return true;
      }
      if (this.mode === "manual" && this.dc && this.dc.readyState === "open") {
        this.dc.send(raw);
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  async createRoom() {
    this.disconnect();
    this.mode = "peerjs";
    this.role = "host";
    this._setStatus("connecting", "Creando sala...");

    const PeerCtor = await loadPeerJS();
    const code = genRoomCode(5);
    this.roomCode = code;
    const fullId = ROOM_PREFIX + code;

    return new Promise((resolve, reject) => {
      let settled = false;
      const peer = new PeerCtor(fullId, {
        debug: 0,
        config: { iceServers: ICE_SERVERS }
      });
      this.peer = peer;

      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnect();
          reject(new Error("Tiempo agotado al crear la sala"));
        }
      }, 10000);

      peer.on("open", () => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          this._setStatus("waiting", `Sala ${code} lista. Esperando rival...`);
          resolve(code);
        }
      });

      peer.on("connection", (conn) => {
        if (this.conn && this.conn.open) {
          conn.close();
          return;
        }
        this.conn = conn;
        this._bindPeerConn(conn);
      });

      peer.on("error", (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          this.disconnect();
          reject(err || new Error("Error de red al crear sala"));
        } else if (err && err.type !== "peer-unavailable") {
          this._setStatus("error", `Error: ${err.type || "conexión"}`);
        }
      });

      peer.on("disconnected", () => {
        if (!this.connected) {
          this._setStatus("error", "Desconectado del servidor de sala");
        }
      });
    });
  }

  async joinRoom(rawCode) {
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) throw new Error("Ingresa un código válido (ej: K7M9P)");

    this.disconnect();
    this.mode = "peerjs";
    this.role = "guest";
    this.roomCode = code;
    this._setStatus("connecting", `Conectando a ${code}...`);

    const PeerCtor = await loadPeerJS();

    return new Promise((resolve, reject) => {
      let settled = false;
      const peer = new PeerCtor(undefined, {
        debug: 0,
        config: { iceServers: ICE_SERVERS }
      });
      this.peer = peer;

      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnect();
          reject(new Error("No se encontró la sala o el host no respondió"));
        }
      }, 12000);

      peer.on("open", () => {
        const conn = peer.connect(ROOM_PREFIX + code, { reliable: true, serialization: "raw" });
        this.conn = conn;
        this._bindPeerConn(conn, () => {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            resolve(code);
          }
        }, (err) => {
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            reject(err || new Error("Error al conectar con la sala"));
          }
        });
      });

      peer.on("error", (err) => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          this.disconnect();
          const msg = err && err.type === "peer-unavailable"
            ? `No existe la sala "${code}"`
            : `Error de conexión (${(err && err.type) || "red"})`;
          reject(new Error(msg));
        }
      });
    });
  }

  _bindPeerConn(conn, onOpenCb, onErrCb) {
    conn.on("open", () => {
      this.connected = true;
      this._startPing();
      this._setStatus("connected", `Enlazado · Sala ${this.roomCode}`);
      this.send({ type: "ping", ts: performance.now() });
      if (onOpenCb) onOpenCb();
    });
    conn.on("data", (d) => this._handleRaw(d));
    conn.on("close", () => {
      this._stopPing();
      this.connected = false;
      this._setStatus("disconnected", "El rival se desconectó");
      this.onMessage({ type: "_peer_closed" });
    });
    conn.on("error", (e) => {
      this._setStatus("error", "Error en enlace P2P");
      if (onErrCb) onErrCb(e);
    });
  }

  // ---- Manual SDP Fallback (100% serverless WebRTC copy/paste) ----
  async createManualOffer() {
    this.disconnect();
    this.mode = "manual";
    this.role = "host";
    this.roomCode = "SDP";
    this._setStatus("connecting", "Generando código directo...");

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.pc = pc;
    const dc = pc.createDataChannel("palitos-war", { ordered: true });
    this.dc = dc;
    this._bindDataChannel(dc);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await waitIceComplete(pc);

    this._setStatus("waiting", "Envía tu código Oferta al rival");
    return encodeSDP(pc.localDescription);
  }

  async acceptManualOfferAndCreateAnswer(offerCode) {
    this.disconnect();
    this.mode = "manual";
    this.role = "guest";
    this.roomCode = "SDP";
    this._setStatus("connecting", "Procesando código Oferta...");

    const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
    this.pc = pc;
    pc.ondatachannel = (ev) => {
      this.dc = ev.channel;
      this._bindDataChannel(ev.channel);
    };

    const desc = decodeSDP(offerCode);
    await pc.setRemoteDescription(new RTCSessionDescription(desc));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await waitIceComplete(pc);

    this._setStatus("waiting", "Devuelve tu código Respuesta al host");
    return encodeSDP(pc.localDescription);
  }

  async acceptManualAnswer(answerCode) {
    if (!this.pc || this.role !== "host") {
      throw new Error("Primero genera un código Oferta");
    }
    const desc = decodeSDP(answerCode);
    await this.pc.setRemoteDescription(new RTCSessionDescription(desc));
    this._setStatus("connecting", "Finalizando enlace directo...");
  }

  _bindDataChannel(dc) {
    dc.onopen = () => {
      this.connected = true;
      this._startPing();
      this._setStatus("connected", "Enlazado (P2P Directo)");
      this.send({ type: "ping", ts: performance.now() });
    };
    dc.onmessage = (ev) => this._handleRaw(ev.data);
    dc.onclose = () => {
      this._stopPing();
      this.connected = false;
      this._setStatus("disconnected", "Enlace P2P cerrado");
      this.onMessage({ type: "_peer_closed" });
    };
  }
}
