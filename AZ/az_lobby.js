// A-Z · Lobby del Laboratorio Verde — MULTIJUGADOR REAL (SIN BOTS)
// 4 cápsulas con líquido verde brillante donde flotan dormidos los supervivientes (piel trigueña cálida),
// sincronización real por código de sala (BroadcastChannel entre pestañas + WebRTC P2P directo opcional).

export const MAX_LOBBY_PLAYERS = 4;

function makeRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

export class GreenLabLobby {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks || {};
    this.running = false;
    this.rafId = null;
    this.eyesOpen = false;
    this.localId = `p_${Math.random().toString(36).slice(2, 8)}`;
    this.localName = "Superviviente";
    this.roomCode = "LIMA";
    this.players = [];
    this.chatLog = [];
    this.channel = null;
    this.peerConns = []; // WebRTC DataChannels activos (multijugador entre distintos equipos!)
    this.pendingPc = null;

    this.bubbles = Array.from({ length: 42 }, () => ({
      cap: Math.floor(Math.random() * 4),
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 145,
      r: 1.5 + Math.random() * 3,
      spd: 20 + Math.random() * 32
    }));
  }

  openChannel(code) {
    if (this.channel) {
      try { this.channel.close(); } catch {}
      this.channel = null;
    }
    this.roomCode = (code || makeRoomCode()).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "LIMA";
    try {
      if (typeof BroadcastChannel !== "undefined") {
        this.channel = new BroadcastChannel(`ziwhats_az_room_${this.roomCode}`);
        this.channel.onmessage = (ev) => this.handleNet(ev.data);
      }
    } catch {}
  }

  enter(name, roomCode = "LIMA") {
    this.localName = (name || "Superviviente").slice(0, 16);
    this.eyesOpen = false;
    this.openChannel(roomCode);
    this.players = [{
      id: this.localId, name: this.localName, isLocal: true, ready: true, tint: 0,
      points: 0, kills: 0, downed: false
    }];
    this.chatLog = [];
    this.addChat(`Sala ${this.roomCode} lista. Esperando otros supervivientes...`);
    this.broadcast({ type: "join", id: this.localId, name: this.localName, tint: 0 });
    this.broadcast({ type: "ping", id: this.localId, name: this.localName });
    this.syncUI();
    this.running = true;
    if (!this.rafId) this.rafId = requestAnimationFrame((now) => this.render(now));
  }

  switchRoom(newCode) {
    this.broadcast({ type: "leave", id: this.localId });
    this.enter(this.localName, newCode);
  }

  leaveLobbyVisual() {
    this.running = false;
    if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  }

  leave() {
    this.leaveLobbyVisual();
    this.broadcast({ type: "leave", id: this.localId });
    this.peerConns.forEach((dc) => { try { dc.close(); } catch {} });
    this.peerConns = [];
    if (this.pendingPc) { try { this.pendingPc.close(); } catch {} this.pendingPc = null; }
  }

  // ---- WebRTC P2P directo (sin servidor, intercambiando código de invitación!) ----
  async createOfferCode() {
    if (typeof RTCPeerConnection === "undefined") throw new Error("WebRTC no soportado");
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    this.pendingPc = pc;
    const dc = pc.createDataChannel("az-game");
    this.attachDataChannel(dc);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await this.waitIceComplete(pc);
    return btoa(unescape(encodeURIComponent(JSON.stringify(pc.localDescription))));
  }

  async acceptOfferAndCreateAnswer(encodedOffer) {
    if (typeof RTCPeerConnection === "undefined") throw new Error("WebRTC no soportado");
    const desc = JSON.parse(decodeURIComponent(escape(atob(encodedOffer.trim()))));
    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    this.pendingPc = pc;
    pc.ondatachannel = (ev) => this.attachDataChannel(ev.channel);
    await pc.setRemoteDescription(desc);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await this.waitIceComplete(pc);
    return btoa(unescape(encodeURIComponent(JSON.stringify(pc.localDescription))));
  }

  async acceptAnswerCode(encodedAnswer) {
    if (!this.pendingPc) throw new Error("Crea primero una oferta");
    const desc = JSON.parse(decodeURIComponent(escape(atob(encodedAnswer.trim()))));
    await this.pendingPc.setRemoteDescription(desc);
    this.pendingPc = null;
  }

  waitIceComplete(pc) {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === "complete") { resolve(); return; }
      const timer = setTimeout(resolve, 2400);
      pc.onicegatheringstatechange = () => {
        if (pc.iceGatheringState === "complete") { clearTimeout(timer); resolve(); }
      };
    });
  }

  attachDataChannel(dc) {
    dc.onopen = () => {
      if (!this.peerConns.includes(dc)) this.peerConns.push(dc);
      this.addChat("¡Conexión P2P establecida con otro superviviente!");
      this.broadcast({ type: "join", id: this.localId, name: this.localName });
      this.syncUI();
    };
    dc.onmessage = (ev) => {
      try { this.handleNet(JSON.parse(ev.data)); } catch {}
    };
    dc.onclose = () => {
      this.peerConns = this.peerConns.filter((c) => c !== dc);
    };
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
    if (this.chatLog.length > 28) this.chatLog.shift();
  }

  triggerEyesOpen() {
    this.eyesOpen = true;
    this.broadcast({
      type: "start_match",
      id: this.localId,
      players: this.players.map((p) => ({ id: p.id, name: p.name, tint: p.tint }))
    });
  }

  sendGamePacket(payload) {
    this.broadcast({ ...payload, _game: true, id: this.localId, name: this.localName });
  }

  broadcast(msg) {
    if (this.channel) {
      try { this.channel.postMessage(msg); } catch {}
    }
    const raw = JSON.stringify(msg);
    for (let i = 0; i < this.peerConns.length; i++) {
      const dc = this.peerConns[i];
      if (dc.readyState === "open") {
        try { dc.send(raw); } catch {}
      }
    }
  }

  handleNet(msg) {
    if (!msg || msg.id === this.localId) return;
    if (msg._game) {
      if (this.callbacks.onGamePacket) this.callbacks.onGamePacket(msg);
      return;
    }
    if (msg.type === "join" || msg.type === "ping") {
      if (!this.players.some((p) => p.id === msg.id) && this.players.length < MAX_LOBBY_PLAYERS) {
        this.players.push({
          id: msg.id, name: msg.name, isLocal: false, ready: true, tint: this.players.length,
          points: 0, kills: 0, downed: false
        });
        if (msg.type === "join") this.addChat(`${msg.name} se ha conectado a la sala`);
        this.broadcast({ type: "ping", id: this.localId, name: this.localName });
        this.syncUI();
      }
    } else if (msg.type === "leave") {
      this.players = this.players.filter((p) => p.id !== msg.id);
      this.addChat("Un superviviente abandonó la sala");
      this.syncUI();
    } else if (msg.type === "chat") {
      this.addChat(`${msg.name}: ${msg.text}`);
      this.syncUI();
    } else if (msg.type === "start_match" && this.callbacks.onRemoteStart) {
      this.eyesOpen = true;
      this.callbacks.onRemoteStart(this.players);
    }
  }

  syncUI() {
    if (this.callbacks.onUpdate) {
      this.callbacks.onUpdate({
        roomCode: this.roomCode,
        players: this.players,
        chatLog: this.chatLog
      });
    }
  }

  render(now) {
    if (!this.running) { this.rafId = null; return; }
    const g = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = now * 0.001;

    // Fondo industrial oscuro verde bio-lab
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#040d07");
    bg.addColorStop(0.55, "#06160b");
    bg.addColorStop(1, "#020704");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.fillStyle = "#0b1a10";
    for (let x = 24; x < w; x += 48) g.fillRect(x, 0, 6, h);
    g.fillStyle = "#102819";
    for (let y = 24; y < h; y += 56) g.fillRect(0, y, w, 4);

    // Foco circular verde del techo
    const topLight = g.createRadialGradient(w / 2, 16, 10, w / 2, 34, 240);
    topLight.addColorStop(0, "rgba(134, 239, 172, 0.5)");
    topLight.addColorStop(0.45, "rgba(34, 197, 94, 0.16)");
    topLight.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = topLight;
    g.fillRect(0, 0, w, 240);
    g.fillStyle = "#0f2416";
    g.beginPath(); g.ellipse(w / 2, 18, 64, 12, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#86efac";
    g.beginPath(); g.ellipse(w / 2, 20, 44, 6, 0, 0, Math.PI * 2); g.fill();

    g.fillStyle = "#051008";
    g.fillRect(0, h - 78, w, 78);
    g.fillStyle = "rgba(34, 197, 94, 0.12)";
    for (let x = 0; x < w; x += 42) g.fillRect(x, h - 78, 2, 78);

    // 4 CÁPSULAS DE CONTENCIÓN (EXP 01 .. 04)
    const capW = 92, capH = 194, gap = 28;
    const totalW = capW * 4 + gap * 3;
    const startX = Math.round((w - totalW) / 2);
    const topY = 82;

    for (let i = 0; i < 4; i++) {
      const cx = startX + i * (capW + gap);
      const occupant = this.players[i] || null;
      const isLit = !!occupant;

      // Luz indicadora por cada jugador real conectado
      g.fillStyle = isLit ? "#4ade80" : "#1f2937";
      g.beginPath(); g.arc(cx + capW - 8, topY - 12, 6, 0, Math.PI * 2); g.fill();
      if (isLit) {
        const lg = g.createRadialGradient(cx + capW - 8, topY - 12, 2, cx + capW - 8, topY - 12, 20);
        lg.addColorStop(0, "rgba(74, 222, 128, 0.7)");
        lg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = lg;
        g.fillRect(cx + capW - 28, topY - 32, 40, 40);
        const fg = g.createRadialGradient(cx + capW / 2, topY + capH + 14, 6, cx + capW / 2, topY + capH + 14, 68);
        fg.addColorStop(0, "rgba(74, 222, 128, 0.48)");
        fg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = fg;
        g.fillRect(cx - 24, topY + capH - 12, capW + 48, 72);
      }

      // Tapas metálicas
      g.fillStyle = "#0e1912";
      g.fillRect(cx - 6, topY - 22, capW + 12, 28);
      g.fillRect(cx - 8, topY + capH - 4, capW + 16, 26);
      g.fillStyle = "#1d3324";
      g.fillRect(cx - 2, topY - 18, capW + 4, 8);
      g.fillRect(cx - 4, topY + capH, capW + 8, 8);

      g.fillStyle = "#07110a";
      g.fillRect(cx + 12, topY - 14, capW - 24, 16);
      g.fillStyle = isLit ? "#bbf7d0" : "#4b5563";
      g.font = "bold 9px monospace";
      g.textAlign = "center";
      g.fillText(`EXP 0${i + 1}`, cx + capW / 2, topY - 3);

      // Líquido verde interior
      const liq = g.createLinearGradient(cx, topY + 6, cx, topY + capH - 4);
      if (isLit) {
        liq.addColorStop(0, "#14532d");
        liq.addColorStop(0.5, "#16a34a");
        liq.addColorStop(1, "#4ade80");
      } else {
        liq.addColorStop(0, "#09130c");
        liq.addColorStop(1, "#0d1f14");
      }
      g.fillStyle = liq;
      g.fillRect(cx + 8, topY + 6, capW - 16, capH - 10);

      if (occupant) {
        const bob = Math.sin(t * 2.1 + i * 1.4) * 5;
        const px = cx + capW / 2;
        const py = topY + 102 + bob;
        // Silueta humana con PIEL TRIGUEÑA cálida!
        g.fillStyle = "#0a1710";
        g.fillRect(px - 10, py - 24, 20, 42);
        g.fillRect(px - 18, py - 20, 8, 34);
        g.fillRect(px + 10, py - 20, 8, 34);
        g.fillRect(px - 9, py + 18, 8, 36);
        g.fillRect(px + 1, py + 18, 8, 36);
        const jacketCols = ["#1e4e5c", "#5c324a", "#6e4e2a", "#2d4c3e"];
        g.fillStyle = jacketCols[occupant.tint % jacketCols.length];
        g.fillRect(px - 8, py - 22, 16, 38);
        g.fillRect(px - 16, py - 18, 6, 26);
        g.fillRect(px + 10, py - 18, 6, 26);
        // Manos piel trigueña
        g.fillStyle = "#c88e5c";
        g.fillRect(px - 16, py + 6, 6, 5);
        g.fillRect(px + 10, py + 6, 6, 5);
        // Cabeza piel trigueña cálida (NO gris!)
        g.fillStyle = "#cf9663";
        g.fillRect(px - 8, py - 44, 16, 18);
        g.fillStyle = "#9c663a";
        g.fillRect(px - 8, py - 29, 16, 3);
        // Corte honguito
        g.fillStyle = "#17141c";
        g.fillRect(px - 10, py - 48, 20, 9);
        // Ojos: cerrados mientras duermen, ¡abiertos al salir al exterior!
        if (this.eyesOpen) {
          g.fillStyle = "#ffffff";
          g.fillRect(px - 5, py - 35, 3, 3);
          g.fillRect(px + 2, py - 35, 3, 3);
          g.fillStyle = "#1e120a";
          g.fillRect(px - 4, py - 34, 1, 1);
          g.fillRect(px + 3, py - 34, 1, 1);
        } else {
          g.fillStyle = "#3a2212";
          g.fillRect(px - 5, py - 34, 3, 1);
          g.fillRect(px + 2, py - 34, 3, 1);
        }

        g.fillStyle = "#dcfce7";
        g.font = "bold 10px monospace";
        g.fillText(occupant.name.slice(0, 11), px, topY + capH + 14);
      } else {
        g.fillStyle = "rgba(134, 239, 172, 0.25)";
        g.font = "bold 9px monospace";
        g.fillText("VACÍA", cx + capW / 2, topY + capH / 2);
      }

      if (isLit) {
        g.fillStyle = "rgba(220, 252, 231, 0.65)";
        this.bubbles.forEach((b) => {
          if (b.cap !== i) return;
          const by = topY + capH - 12 - ((b.y + t * b.spd) % (capH - 28));
          const bx = cx + capW / 2 + b.x + Math.sin(t * 2 + b.r) * 3;
          g.fillRect(Math.round(bx), Math.round(by), Math.round(b.r), Math.round(b.r));
        });
      }

      g.fillStyle = "rgba(255, 255, 255, 0.14)";
      g.fillRect(cx + 12, topY + 6, 4, capH - 10);
      g.strokeStyle = isLit ? "rgba(134, 239, 172, 0.62)" : "rgba(55, 65, 81, 0.6)";
      g.lineWidth = 2;
      g.strokeRect(cx + 8, topY + 6, capW - 16, capH - 10);
    }
    g.textAlign = "left";

    this.rafId = requestAnimationFrame((n) => this.render(n));
  }
}
