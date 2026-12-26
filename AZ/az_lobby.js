// A-Z · Lobby del Laboratorio Verde (La mansión · Rondas infinitas)
// - Abre directo a las cápsulas (sin modales intermedios ni P2P confuso).
// - Salas con código aleatorio de 7 letras (crear o pegar código y listo).
// - Luz de cada cápsula se enciende suavemente en 2.7s al conectarse y confirmar "Listo".
// - Personajes dentro golpean constantemente el vidrio hasta "Salir al exterior".
// - Al iniciar: se oculta toda la interfaz, se apagan las luces una a una y suena la campana.

export const MAX_LOBBY_PLAYERS = 4;
const READY_FADE_SEC = 2.7;

export function generateRoomCode7() {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let code = "";
  for (let i = 0; i < 7; i++) code += letters[Math.floor(Math.random() * letters.length)];
  return code;
}

export class GreenLabLobby {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks || {};
    this.running = false;
    this.rafId = null;
    this.lastNow = null;

    this.localId = `p_${Math.random().toString(36).slice(2, 9)}`;
    this.localName = "Superviviente";
    this.roomCode = "";
    this.inRoom = false;
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1; // 0..3 cápsulas apagándose una a una, 4 techo apagado
    this.shutdownTimer = 0;
    this.overheadLight = 1;

    this.players = [];
    this.chatLog = [];
    this.channel = null;

    // Burbujas animadas
    this.bubbles = Array.from({ length: 46 }, () => ({
      cap: Math.floor(Math.random() * 4),
      x: (Math.random() - 0.5) * 44,
      y: Math.random() * 145,
      r: 1.5 + Math.random() * 3,
      spd: 22 + Math.random() * 34
    }));

    // Estado de golpeo al vidrio por cápsula
    this.bangState = [0, 1, 2, 3].map((i) => ({
      timer: 0.4 + i * 0.37,
      slam: 0,       // 0..1 fuerza del golpe actual
      rings: []      // ondas en el cristal
    }));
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
        ready: false, lightLevel: 0.22, tint: 0,
        points: 0, kills: 0, downed: false
      }];
      this.chatLog = ["Crea una sala o pega un código de 7 letras para unirte."];
    }
    this.syncUI();
    this.startLoop();
  }

  openChannel(code) {
    if (this.channel) { try { this.channel.close(); } catch {} this.channel = null; }
    const clean = (code || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    if (clean.length !== 7) return false;
    this.roomCode = clean;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        this.channel = new BroadcastChannel(`ziwhats_az_room7_${this.roomCode}`);
        this.channel.onmessage = (ev) => this.handleNet(ev.data);
      }
    } catch {}
    return true;
  }

  createRoom(name) {
    const code = generateRoomCode7();
    this.joinRoom(name, code, true);
    return code;
  }

  joinRoom(name, rawCode, created = false) {
    const clean = (rawCode || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 7);
    if (clean.length !== 7) return false;
    this.localName = (name || "Superviviente").slice(0, 16);
    if (this.channel && this.inRoom) this.broadcast({ type: "leave", id: this.localId });
    this.openChannel(clean);
    this.inRoom = true;
    this.eyesOpen = false;
    this.shuttingDown = false;
    this.shutdownStep = -1;
    this.overheadLight = 1;
    this.players = [{
      id: this.localId, name: this.localName, isLocal: true,
      ready: false, lightLevel: 0.22, tint: 0,
      points: 0, kills: 0, downed: false
    }];
    this.chatLog = [
      created
        ? `Sala ${this.roomCode} creada. Comparte el código de 7 letras.`
        : `Conectado a la sala ${this.roomCode}.`
    ];
    this.broadcast({ type: "join", id: this.localId, name: this.localName, ready: false });
    this.broadcast({ type: "ping", id: this.localId, name: this.localName, ready: false });
    this.syncUI();
    this.startLoop();
    return true;
  }

  toggleReady() {
    const me = this.players.find((p) => p.isLocal);
    if (!me || this.shuttingDown) return false;
    me.ready = !me.ready;
    this.addChat(me.ready ? `${me.name} está listo` : `${me.name} canceló listo`);
    this.broadcast({ type: "ready", id: this.localId, name: this.localName, ready: me.ready });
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

  startLoop() {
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
    if (this.channel) { try { this.channel.close(); } catch {} this.channel = null; }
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

  // Inicia la secuencia cinematográfica: ojos abiertos, luces se apagan una por una!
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
        players: this.players.map((p) => ({ id: p.id, name: p.name, tint: p.tint }))
      });
    }
  }

  sendGamePacket(payload) {
    this.broadcast({ ...payload, _game: true, id: this.localId, name: this.localName });
  }

  broadcast(msg) {
    if (!this.channel) return;
    try { this.channel.postMessage(msg); } catch {}
  }

  handleNet(msg) {
    if (!msg || msg.id === this.localId) return;
    if (msg._game) {
      if (this.callbacks.onGamePacket) this.callbacks.onGamePacket(msg);
      return;
    }
    if (msg.type === "join" || msg.type === "ping") {
      let existing = this.players.find((p) => p.id === msg.id);
      if (!existing && this.players.length < MAX_LOBBY_PLAYERS) {
        existing = {
          id: msg.id, name: msg.name, isLocal: false,
          ready: !!msg.ready, lightLevel: msg.ready ? 0.15 : 0.18,
          tint: this.players.length, points: 0, kills: 0, downed: false
        };
        this.players.push(existing);
        if (msg.type === "join") this.addChat(`${msg.name} se conectó`);
        const me = this.players.find((p) => p.isLocal);
        this.broadcast({ type: "ping", id: this.localId, name: this.localName, ready: !!me?.ready });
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
        this.syncUI();
      }
    } else if (msg.type === "rename") {
      const p = this.players.find((item) => item.id === msg.id);
      if (p) { p.name = msg.name; this.syncUI(); }
    } else if (msg.type === "leave") {
      this.players = this.players.filter((p) => p.id !== msg.id);
      this.addChat("Un superviviente salió");
      this.syncUI();
    } else if (msg.type === "chat") {
      this.addChat(`${msg.name}: ${msg.text}`);
      this.syncUI();
    } else if (msg.type === "start_match" && this.callbacks.onRemoteStart) {
      this.callbacks.onRemoteStart(this.players);
    }
  }

  syncUI() {
    if (this.callbacks.onUpdate) {
      this.callbacks.onUpdate({
        inRoom: this.inRoom,
        roomCode: this.roomCode,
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

    // Secuencia de apagado de luces una por una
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

    // Actualizar luz de cápsula (2.7s al confirmar listo!) + golpeo constante al cristal
    for (let i = 0; i < 4; i++) {
      const occupant = this.players[i] || null;
      const bs = this.bangState[i];

      if (occupant) {
        if (this.shuttingDown) {
          if (i < this.shutdownStep) occupant.lightLevel = Math.max(0, occupant.lightLevel - dt * 4.5);
        } else {
          // Si está listo -> se prende suavemente hasta 1.0 en exactamente 2.7 segundos!
          const target = occupant.ready ? 1.0 : 0.24;
          if (occupant.lightLevel < target) occupant.lightLevel = Math.min(target, occupant.lightLevel + dt / READY_FADE_SEC);
          else occupant.lightLevel = Math.max(target, occupant.lightLevel - dt * 0.85);
        }

        // Golpear constantemente el vidrio hasta "Salir al exterior"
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
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Fondo industrial verde bio-lab
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#030a06");
    bg.addColorStop(0.55, "#05140a");
    bg.addColorStop(1, "#010503");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.fillStyle = "#0a170e";
    for (let x = 24; x < w; x += 48) g.fillRect(x, 0, 6, h);
    g.fillStyle = "#0e2416";
    for (let y = 24; y < h; y += 56) g.fillRect(0, y, w, 4);

    // Foco superior verde
    if (this.overheadLight > 0.02) {
      g.save();
      g.globalAlpha = this.overheadLight;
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
      g.restore();
    }

    g.fillStyle = "#040d07";
    g.fillRect(0, h - 78, w, 78);
    g.fillStyle = `rgba(34, 197, 94, ${(0.12 * this.overheadLight).toFixed(3)})`;
    for (let x = 0; x < w; x += 42) g.fillRect(x, h - 78, 2, 78);

    // 4 CÁPSULAS
    const capW = 92, capH = 194, gap = 28;
    const totalW = capW * 4 + gap * 3;
    const startX = Math.round((w - totalW) / 2);
    const topY = 82;

    for (let i = 0; i < 4; i++) {
      const occupant = this.players[i] || null;
      const bs = this.bangState[i];
      const shakeX = bs.slam > 0 ? Math.round((Math.random() - 0.5) * 4 * bs.slam) : 0;
      const cx = startX + i * (capW + gap) + shakeX;
      const lv = occupant ? occupant.lightLevel : 0;

      // Luz indicadora con encendido suave de 2.7s
      g.fillStyle = lv > 0.15
        ? `rgba(74, 222, 128, ${Math.min(1, lv).toFixed(2)})`
        : "#1f2937";
      g.beginPath(); g.arc(cx + capW - 8, topY - 12, 6, 0, Math.PI * 2); g.fill();
      if (lv > 0.08) {
        const lg = g.createRadialGradient(cx + capW - 8, topY - 12, 2, cx + capW - 8, topY - 12, 24);
        lg.addColorStop(0, `rgba(74, 222, 128, ${(0.75 * lv).toFixed(2)})`);
        lg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = lg;
        g.fillRect(cx + capW - 32, topY - 36, 48, 48);

        // Reflejo verde en el suelo
        const fg = g.createRadialGradient(cx + capW / 2, topY + capH + 14, 6, cx + capW / 2, topY + capH + 14, 72);
        fg.addColorStop(0, `rgba(74, 222, 128, ${(0.52 * lv).toFixed(2)})`);
        fg.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = fg;
        g.fillRect(cx - 26, topY + capH - 12, capW + 52, 74);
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
      g.fillStyle = lv > 0.25 ? "#bbf7d0" : "#4b5563";
      g.font = "bold 9px monospace";
      g.textAlign = "center";
      g.fillText(`EXP 0${i + 1}`, cx + capW / 2, topY - 3);

      // Líquido interior oscuro + brillo verde proporcional a lightLevel (2.7s!)
      g.fillStyle = "#060e09";
      g.fillRect(cx + 8, topY + 6, capW - 16, capH - 10);
      if (lv > 0.02) {
        g.save();
        g.globalAlpha = lv;
        const liq = g.createLinearGradient(cx, topY + 6, cx, topY + capH - 4);
        liq.addColorStop(0, "#14532d");
        liq.addColorStop(0.5, "#16a34a");
        liq.addColorStop(1, "#4ade80");
        g.fillStyle = liq;
        g.fillRect(cx + 8, topY + 6, capW - 16, capH - 10);
        g.restore();
      }

      if (occupant) {
        const bob = Math.sin(t * 2.4 + i * 1.4) * 4;
        const lunge = Math.round(bs.slam * 4);
        const px = cx + capW / 2;
        const py = topY + 102 + bob;
        const armLift = Math.round(bs.slam * 18);

        g.save();
        g.globalAlpha = Math.max(0.16, 0.28 + lv * 0.72);
        // Cuerpo humano piel trigueña
        g.fillStyle = "#0a1710";
        g.fillRect(px - 10, py - 24, 20, 42);
        g.fillRect(px - 9, py + 18, 8, 36);
        g.fillRect(px + 1, py + 18, 8, 36);
        const jacketCols = ["#1e4e5c", "#5c324a", "#6e4e2a", "#2d4c3e"];
        g.fillStyle = jacketCols[occupant.tint % jacketCols.length];
        g.fillRect(px - 8, py - 22, 16, 38);

        // Brazos GOLPEANDO el vidrio hacia arriba/afuera
        const lArmY = py - 18 - armLift;
        const rArmY = py - 18 - Math.round(armLift * 0.8);
        g.fillStyle = jacketCols[occupant.tint % jacketCols.length];
        g.fillRect(px - 18 - lunge, lArmY, 8, 22);
        g.fillRect(px + 10 + lunge, rArmY, 8, 22);
        // Puños piel trigueña golpeando el cristal
        g.fillStyle = "#d49862";
        g.fillRect(px - 18 - lunge, lArmY - 6, 8, 8);
        g.fillRect(px + 10 + lunge, rArmY - 6, 8, 8);

        // Cabeza piel trigueña cálida
        g.fillStyle = "#cf9663";
        g.fillRect(px - 8, py - 44, 16, 18);
        g.fillStyle = "#9c663a";
        g.fillRect(px - 8, py - 29, 16, 3);
        // Corte honguito
        g.fillStyle = "#17141c";
        g.fillRect(px - 10, py - 48, 20, 9);

        // Ojos abiertos y urgentes golpeando el vidrio (o abiertos mirando al frente)
        g.fillStyle = "#ffffff";
        g.fillRect(px - 5, py - 35, 3, 3);
        g.fillRect(px + 2, py - 35, 3, 3);
        g.fillStyle = "#1e120a";
        g.fillRect(px - 4, py - 34, 1, 1);
        g.fillRect(px + 3, py - 34, 1, 1);
        if (bs.slam > 0.35 && !this.shuttingDown) {
          // Boca gritando suavemente al golpear
          g.fillStyle = "#451a12";
          g.fillRect(px - 3, py - 29, 6, 3);
        }
        g.restore();

        // Ondas en el cristal cuando golpean!
        bs.rings.forEach((rg) => {
          g.strokeStyle = `rgba(236, 253, 245, ${Math.max(0, rg.life * 1.1).toFixed(2)})`;
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(px, py - 18, rg.r, 0, Math.PI * 2);
          g.stroke();
        });

        // Nombre debajo
        if (!this.shuttingDown) {
          g.fillStyle = occupant.ready ? "#dcfce7" : "#9ca3af";
          g.font = "bold 10px monospace";
          g.fillText(occupant.name.slice(0, 11), px, topY + capH + 14);
        }
      } else if (!this.shuttingDown) {
        g.fillStyle = "rgba(134, 239, 172, 0.2)";
        g.font = "bold 9px monospace";
        g.fillText("VACÍA", cx + capW / 2, topY + capH / 2);
      }

      // Burbujas
      if (lv > 0.08) {
        g.fillStyle = `rgba(220, 252, 231, ${(0.62 * lv).toFixed(2)})`;
        this.bubbles.forEach((b) => {
          if (b.cap !== i) return;
          const by = topY + capH - 12 - ((b.y + t * b.spd) % (capH - 28));
          const bx = cx + capW / 2 + b.x + Math.sin(t * 2 + b.r) * 3;
          g.fillRect(Math.round(bx), Math.round(by), Math.round(b.r), Math.round(b.r));
        });
      }

      // Brillo de cristal
      g.fillStyle = `rgba(255, 255, 255, ${(0.06 + lv * 0.1).toFixed(2)})`;
      g.fillRect(cx + 12, topY + 6, 4, capH - 10);
      g.strokeStyle = lv > 0.2 ? `rgba(134, 239, 172, ${(0.28 + lv * 0.4).toFixed(2)})` : "rgba(55, 65, 81, 0.45)";
      g.lineWidth = 2;
      g.strokeRect(cx + 8, topY + 6, capW - 16, capH - 10);
    }
    g.textAlign = "left";

    // Oscurecer completamente al final de la secuencia de apagado
    if (this.shuttingDown && this.shutdownStep >= 4) {
      g.fillStyle = `rgba(0,0,0,${Math.min(1, (1 - this.overheadLight)).toFixed(2)})`;
      g.fillRect(0, 0, w, h);
    }

    this.rafId = requestAnimationFrame((n) => this.render(n));
  }
}
