// A-Z · Motor de Audio con fade-in/fade-out >= 0.1s en TODOS los sonidos
// - Mapea los archivos de AZ/audio/:
//   * Disparo.mpeg          -> "disparo" (pistola, revólver, francotirador)
//   * ametralladora.mpeg    -> armas automáticas (smg, burst, rifle, lmg)
//   * escopeta.mpeg         -> escopetas (shotgun, autoshot)
//   * completaste ronda.mp3 -> al completar ronda
//   * Menu start en AZ.mp3  -> música del menú start y lobby de AZ
//   * PASOS.mp3             -> "pasos" (audio tal cual, sin delay ni ralentización)
//   * ZOMBIE 1/2/3.mp3      -> voces aleatorias de zombies normales (throttle global + máx. 2 en paralelo)
//   * DEMONIO.mp3 / ZOMBIE ESPECIAL.mp3 -> voces de demonio y especiales
//   * SHUTDOWN.mp3          -> animación de apagado tras "Salir al exterior"
//   * RECARGA ESCOPETA/PISTOLA.mp3 -> recarga con duración sincronizada al audio
//   * BALA PARED.mp3        -> impacto de bala en pared sin golpear antes a un zombie
//   * RECOGER BALAS CAJA.mp3 -> primeros 3s al recoger balas de una caja
//   * HEADSHOT.mp3 / AVISO.mp3 -> headshot y aviso de lesión en rayos X
//   * Ambiente_rondas.*     -> música ambiente en partida multijugador

export const MIN_FADE = 0.12;          // >= 0.1s fade-in y fade-out garantizado
export const FOOTSTEP_VOLUME = 0.3125; // 25% base + 25% = 31.25%
export const SHOTGUN_VOLUME = 0.338;   // 0.52 - 35% = 0.338
export const SHOTGUN_REVERB = 0.12;    // Reverb muy sutil (antes 0.48)
export const MENU_START_OFFSET = 3.0;  // Omite los 3 primeros segundos de Menu start en AZ.mp3
export const MAX_PARALLEL_GROWLS = 2;
export const GROWL_COOLDOWN_MIN = 3.2;
export const GROWL_COOLDOWN_MAX = 5.2;

const SFX_CANDIDATES = {
  disparo: ["audio/Disparo.mpeg"],
  ametralladora: ["audio/ametralladora.mpeg"],
  escopeta: ["audio/escopeta.mpeg"],
  completaste_ronda: ["audio/completaste ronda.mp3"],
  pasos: ["audio/PASOS.mp3", "audio/pasos.mp3"],
  shutdown: ["audio/SHUTDOWN.mp3", "audio/shutdown.mp3"],
  zombie_1: ["audio/ZOMBIE 1.mp3", "audio/zombie 1.mp3"],
  zombie_2: ["audio/ZOMBIE 2.mp3", "audio/zombie 2.mp3"],
  zombie_3: ["audio/ZOMBIE 3.mp3", "audio/zombie 3.mp3"],
  demonio: ["audio/DEMONIO.mp3", "audio/demonio.mp3"],
  zombie_especial: ["audio/ZOMBIE ESPECIAL.mp3", "audio/zombie especial.mp3"],
  recarga_escopeta: ["audio/RECARGA ESCOPETA.mp3", "audio/recarga escopeta.mp3"],
  recarga_pistola: ["audio/RECARGA PISTOLA.mp3", "audio/recarga pistola.mp3"],
  bala_pared: ["audio/BALA A PARED.mp3", "audio/BALA PARED.mp3", "audio/bala pared.mp3", "audio/Bala pared.mp3"],
  recoger_balas_caja: ["audio/RECOGER BALAS CAJA.mp3", "audio/recoger balas caja.mp3"],
  headshot: ["audio/HEADSHOT.mp3", "audio/headshot.mp3"],
  aviso: ["audio/AVISO.mp3", "audio/aviso.mp3"],
  zombie_death: ["audio/ZOMBIE DEATH.mp3", "audio/zombie death.mp3"],
  zombie_death_2: ["audio/ZOMBIE DEATH 2.mp3", "audio/zombie death 2.mp3"],
  player_death: ["audio/PLAYER DEATH.mp3", "audio/player death.mp3"],
  granade: ["audio/GRANADE.mp3", "audio/granade.mp3", "audio/grenade.mp3"],
  escavar: ["audio/ESCAVAR.mp3", "audio/escavar.mp3", "audio/excavar.mp3"],
  coloso_1: ["audio/Coloso.mp3", "audio/COLOSO.mp3", "audio/coloso.mp3"],
  coloso_2: ["audio/COLOSO 2.mp3", "audio/coloso 2.mp3"]
};

const MENU_MUSIC_CANDIDATES = [
  "audio/Menu start en AZ.mp3"
];

const ROUNDS_MUSIC_CANDIDATES = [
  "audio/Ambiente_rondas.mp3",
  "Ambiente_rondas.mp3"
];

function encodePath(p) {
  return p.includes("%") ? p : encodeURI(p);
}

export class AzAudioEngine {
  constructor(menuAudioEl, roundsAudioEl) {
    this.ctx = null;
    this.buffers = new Map();
    this.missing = new Set();
    this.loading = new Map();
    this.preloadStarted = false;

    // Música con fade suave >= 0.1s
    this.menuEl = menuAudioEl || null;
    this.roundsEl = roundsAudioEl || null;
    this.menuIdx = 0;
    this.roundsIdx = 0;
    this.menuTargetVol = 0.78;
    this.roundsTargetVol = 0.34;
    this.musicMuted = false;
    this.activeTrack = null; // "menu" | "rounds" | null
    this.fadeTimers = new WeakMap();
    this.shotBus = null;

    // Footsteps directos (sin eco/delay ni ralentización)
    this.stepSource = null;
    this.stepGain = null;
    this.stepActive = false;
    this.stepStopTimer = null;

    // Posición del oyente para audio posicional por proximidad (y estéreo!)
    this.listener = { x: 0, y: 0, floor: 0 };

    // Loop de excavación (ESCAVAR.mp3)
    this.digSource = null;
    this.digGain = null;
    this.digPan = null;
    this.digActive = false;
    this.digStopTimer = null;

    // Throttle y seguimiento por zombie de voces activas (para cortarlas al morir!)
    this.activeGrowls = 0;
    this.nextGrowlAt = 0;
    this.zombieVoices = new Map();

    // Límite de disparos en paralelo para no saturar
    this.activeShots = 0;

    this._initMusicElement(this.menuEl, MENU_MUSIC_CANDIDATES, () => this.menuIdx, (v) => { this.menuIdx = v; }, "menu");
    this._initMusicElement(this.roundsEl, ROUNDS_MUSIC_CANDIDATES, () => this.roundsIdx, (v) => { this.roundsIdx = v; }, "rounds");
  }

  _initMusicElement(el, list, getIdx, setIdx, key) {
    if (!el) return;
    const isMenu = key === "menu";
    const startOffset = isMenu ? MENU_START_OFFSET : 0;
    el.loop = !isMenu; // En menú loopeamos manualmente desde 3.0s para nunca oír los 3 primeros segundos
    el.volume = 0;
    el.src = encodePath(list[0]);
    if (isMenu) {
      el.addEventListener("loadedmetadata", () => {
        if (el.duration > startOffset + 0.5 && el.currentTime < startOffset) {
          try { el.currentTime = startOffset; } catch {}
        }
      });
      el.addEventListener("ended", () => {
        if (this.activeTrack === "menu" && !this.musicMuted) {
          try { el.currentTime = startOffset; } catch {}
          this._playMusicWithFade(el, this.menuTargetVol, 0.25, startOffset);
        }
      });
      el.addEventListener("timeupdate", () => {
        if (el.duration > startOffset + 0.8 && el.currentTime >= el.duration - 0.14 && this.activeTrack === "menu" && !this.musicMuted) {
          try { el.currentTime = startOffset; } catch {}
        }
      });
    }
    el.addEventListener("error", () => {
      const next = getIdx() + 1;
      setIdx(next);
      if (next < list.length) {
        el.src = encodePath(list[next]);
        if (this.activeTrack === key && !this.musicMuted) {
          this._playMusicWithFade(el, isMenu ? this.menuTargetVol : this.roundsTargetVol, 0.25, startOffset);
        }
      }
    });
  }

  _fadeElementVolume(el, toVol, durSec = MIN_FADE, onDone = null) {
    if (!el) { if (onDone) onDone(); return; }
    const prev = this.fadeTimers.get(el);
    if (prev) cancelAnimationFrame(prev);
    const fromVol = Number.isFinite(el.volume) ? el.volume : 0;
    const durMs = Math.max(MIN_FADE, durSec) * 1000;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.max(0, Math.min(1, (now - start) / durMs));
      el.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * t));
      if (t < 1) {
        this.fadeTimers.set(el, requestAnimationFrame(tick));
      } else {
        this.fadeTimers.delete(el);
        if (onDone) onDone();
      }
    };
    this.fadeTimers.set(el, requestAnimationFrame(tick));
  }

  _playMusicWithFade(el, targetVol, fadeSec = 0.25, startOffset = 0) {
    if (!el || this.musicMuted) return;
    try {
      if (startOffset > 0 && el.currentTime < startOffset) {
        try {
          if (!el.duration || el.duration > startOffset + 0.5) el.currentTime = startOffset;
        } catch {}
      }
      if (el.paused) {
        el.volume = 0;
        const p = el.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (startOffset > 0 && el.currentTime < startOffset && (!el.duration || el.duration > startOffset + 0.5)) {
              try { el.currentTime = startOffset; } catch {}
            }
            this._fadeElementVolume(el, targetVol, Math.max(MIN_FADE, fadeSec));
          }).catch(() => {});
        } else {
          this._fadeElementVolume(el, targetVol, Math.max(MIN_FADE, fadeSec));
        }
      } else {
        this._fadeElementVolume(el, targetVol, Math.max(MIN_FADE, fadeSec));
      }
    } catch {}
  }

  _stopMusicWithFade(el, resetTime = false, fadeSec = 0.2, resetOffset = 0) {
    if (!el) return;
    if (el.paused) {
      if (resetTime) { try { el.currentTime = resetOffset; } catch {} }
      return;
    }
    this._fadeElementVolume(el, 0, Math.max(MIN_FADE, fadeSec), () => {
      try {
        el.pause();
        if (resetTime) el.currentTime = resetOffset;
      } catch {}
    });
  }

  setMusicMuted(muted) {
    this.musicMuted = !!muted;
    if (this.musicMuted) {
      this._stopMusicWithFade(this.menuEl, false, MIN_FADE, MENU_START_OFFSET);
      this._stopMusicWithFade(this.roundsEl, false, MIN_FADE, 0);
    } else if (this.activeTrack === "menu") {
      this.startMenuMusic();
    } else if (this.activeTrack === "rounds") {
      this.startRoundsMusic();
    }
  }

  startMenuMusic() {
    this.activeTrack = "menu";
    this._stopMusicWithFade(this.roundsEl, true, 0.2, 0);
    if (this.musicMuted || !this.menuEl || this.menuIdx >= MENU_MUSIC_CANDIDATES.length) return;
    this._playMusicWithFade(this.menuEl, this.menuTargetVol, 0.35, MENU_START_OFFSET);
  }

  stopMenuMusic(resetTime = false) {
    if (this.activeTrack === "menu") this.activeTrack = null;
    this._stopMusicWithFade(this.menuEl, resetTime, 0.22, MENU_START_OFFSET);
  }

  startRoundsMusic() {
    this.activeTrack = "rounds";
    this._stopMusicWithFade(this.menuEl, false, 0.22, MENU_START_OFFSET);
    if (this.musicMuted || !this.roundsEl || this.roundsIdx >= ROUNDS_MUSIC_CANDIDATES.length) return;
    this._playMusicWithFade(this.roundsEl, this.roundsTargetVol, 0.35, 0);
  }

  stopRoundsMusic(resetTime = true) {
    if (this.activeTrack === "rounds") this.activeTrack = null;
    this._stopMusicWithFade(this.roundsEl, resetTime, 0.22, 0);
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.preloadStarted) {
      this.preloadStarted = true;
      this.preloadAll();
    }
    return this.ctx;
  }

  async _fetchAndDecode(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    if (this.missing.has(key)) return null;
    if (this.loading.has(key)) return this.loading.get(key);
    const list = SFX_CANDIDATES[key];
    if (!list || !this.ctx) return null;

    const job = (async () => {
      for (let i = 0; i < list.length; i++) {
        try {
          const res = await fetch(encodePath(list[i]));
          if (!res.ok) continue;
          const arr = await res.arrayBuffer();
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
          return buf;
        } catch {
          // Intentar siguiente candidato silenciosamente
        }
      }
      this.missing.add(key);
      return null;
    })();
    this.loading.set(key, job);
    const res = await job;
    this.loading.delete(key);
    return res;
  }

  preloadAll() {
    // De a 3 a la vez: cargar y decodificar todo junto congelaba el primer clic
    const keys = Object.keys(SFX_CANDIDATES);
    const next = () => { const k = keys.shift(); if (k) this._fetchAndDecode(k).catch(() => {}).then(next); };
    for (let i = 0; i < 3; i++) next();
  }

  _getShotgunReverbNode() {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (!this.shotgunReverbBuf) {
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * 0.55);
      const ir = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const decay = Math.pow(1 - i / len, 3.6);
          const n = (Math.random() * 2 - 1) * decay;
          lp = lp * 0.62 + n * 0.38;
          data[i] = lp;
        }
      }
      this.shotgunReverbBuf = ir;
    }
    const conv = ctx.createConvolver();
    conv.buffer = this.shotgunReverbBuf;
    return conv;
  }

  setListenerPos(x, y, floor = 0) {
    this.listener.x = Number.isFinite(x) ? x : 0;
    this.listener.y = Number.isFinite(y) ? y : 0;
    this.listener.floor = floor || 0;
  }

  _calcSpatial(pos, maxDist = 860) {
    if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) {
      return { gain: 1, pan: 0, dist: 0 };
    }
    const dx = pos.x - this.listener.x;
    const dy = pos.y - this.listener.y;
    const dist = Math.hypot(dx, dy);
    const sameFloor = (pos.fl ?? pos.floor ?? 0) === (this.listener.floor || 0);
    const effMax = sameFloor ? maxDist : maxDist * 0.65;
    if (dist >= effMax) return { gain: 0, pan: 0, dist };
    const ratio = Math.max(0, Math.min(1, 1 - dist / effMax));
    const gain = Math.max(0.05, Math.pow(ratio, 1.35)) * (sameFloor ? 1 : 0.45);
    const pan = Math.max(-0.82, Math.min(0.82, dx / 420));
    return { gain, pan, dist };
  }

  _getShotBus() {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (this.shotBus) return this.shotBus;
    if (typeof ctx.createDynamicsCompressor === "function") {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-10, ctx.currentTime);
      comp.knee.setValueAtTime(12, ctx.currentTime);
      comp.ratio.setValueAtTime(6, ctx.currentTime);
      comp.attack.setValueAtTime(0.003, ctx.currentTime);
      comp.release.setValueAtTime(0.14, ctx.currentTime);
      comp.connect(ctx.destination);
      this.shotBus = comp;
    } else {
      this.shotBus = ctx.destination;
    }
    return this.shotBus;
  }

  // Reproducir cualquier AudioBuffer con fades suaves (>= 0.12s por defecto; ataque rápido solo en disparos para no taparlos)
  _playBufferWithFades(buf, opts = {}) {
    const ctx = this.ctx;
    if (!ctx || !buf) return null;
    const t = ctx.currentTime;
    const vol = Math.max(0.001, Math.min(1, opts.volume ?? 0.5));
    const rate = Math.max(0.25, Math.min(2.5, opts.playbackRate ?? 1));
    const minIn = opts.allowFastAttack ? 0.004 : MIN_FADE;
    const minOut = opts.allowFastAttack ? 0.04 : MIN_FADE;
    const fadeIn = Math.max(minIn, opts.fadeIn ?? MIN_FADE);
    const fadeOut = Math.max(minOut, opts.fadeOut ?? MIN_FADE);
    const rawDur = buf.duration / rate;
    const dur = Math.max(fadeIn + fadeOut + 0.015, opts.maxDuration ? Math.min(rawDur, opts.maxDuration) : rawDur);

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.setValueAtTime(rate, t);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    const inEnd = Math.min(fadeIn, dur * 0.35);
    g.gain.linearRampToValueAtTime(vol, t + inEnd);
    const outDur = Math.min(fadeOut, dur * 0.45);
    const fadeOutStart = Math.max(t + inEnd, t + dur - outDur);
    g.gain.setValueAtTime(vol, fadeOutStart);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);

    let chainOut = g;
    if (opts.lowpassHz) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.setValueAtTime(opts.lowpassHz, t);
      src.connect(f).connect(g);
    } else {
      src.connect(g);
    }

    const outNode = opts.dest || ctx.destination;
    let dest = outNode;
    if (typeof opts.pan === "number" && Math.abs(opts.pan) > 0.02 && typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, opts.pan)), t);
      panner.connect(outNode);
      dest = panner;
    }

    if (opts.reverb && opts.reverb > 0) {
      const conv = this._getShotgunReverbNode();
      if (conv) {
        const dryG = ctx.createGain();
        const wetG = ctx.createGain();
        dryG.gain.setValueAtTime(0.94, t);
        wetG.gain.setValueAtTime(opts.reverb, t);
        chainOut.connect(dryG).connect(dest);
        chainOut.connect(conv).connect(wetG).connect(dest);
      } else {
        chainOut.connect(dest);
      }
    } else {
      chainOut.connect(dest);
    }

    src._gainNode = g;
    src.start(t);
    src.stop(t + dur + 0.03);
    if (opts.onEnded) src.onended = opts.onEnded;
    return src;
  }

  // Tono sintetizado siempre con fade-in y fade-out >= 0.1s (sin golpes secos!)
  playTone(type, f1, f2, dur, vol) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const safeDur = Math.max(0.24, dur);
    const fadeIn = Math.max(0.10, Math.min(0.14, safeDur * 0.35));
    const fadeOut = Math.max(0.10, Math.min(0.18, safeDur * 0.42));
    const safeVol = Math.max(0.001, Math.min(0.6, vol));
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f1), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + safeDur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(safeVol, t + fadeIn);
    const outAt = Math.max(t + fadeIn, t + safeDur - fadeOut);
    g.gain.setValueAtTime(safeVol, outAt);
    g.gain.linearRampToValueAtTime(0.0001, t + safeDur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + safeDur + 0.02);
  }

  playGunshot(weaponId = "pistol", pos = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sp = this._calcSpatial(pos, 980);
    if (sp.gain <= 0.01) return;
    if (this.activeShots >= 10) return;

    const isShotgun = weaponId === "shotgun" || weaponId === "autoshot";
    const isAuto = weaponId === "smg" || weaponId === "burst" || weaponId === "rifle" || weaponId === "lmg";
    const key = isShotgun ? "escopeta" : (isAuto ? "ametralladora" : "disparo");
    const buf = this.buffers.get(key);
    const shotDest = this._getShotBus() || ctx.destination;

    if (buf) {
      this.activeShots++;
      const vol = (isShotgun ? SHOTGUN_VOLUME : (isAuto ? 0.36 : 0.44)) * sp.gain;
      const rate = weaponId === "sniper" ? 0.80 : (weaponId === "revolver" ? 0.92 : (weaponId === "smg" ? 1.08 : 1.0));
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        this.activeShots = Math.max(0, this.activeShots - 1);
      };
      this._playBufferWithFades(buf, {
        volume: vol,
        pan: sp.pan,
        playbackRate: rate,
        allowFastAttack: true,
        fadeIn: 0.008,
        fadeOut: 0.08,
        dest: shotDest,
        reverb: isShotgun ? SHOTGUN_REVERB : 0,
        onEnded: release
      });
      setTimeout(release, Math.max(250, Math.round((buf.duration / rate) * 1000) + 120));
      return;
    }
    this._fetchAndDecode(key).catch(() => {});

    // Respaldo sintético consistente con ataque rápido y limitador
    const t = ctx.currentTime;
    const len = isShotgun ? 0.34 : (isAuto ? 0.22 : 0.26);
    const nbuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.26));
    const src = ctx.createBufferSource(); src.buffer = nbuf;
    const f = ctx.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(weaponId === "sniper" ? 1600 : (isShotgun ? 1900 : 2800), t);
    const g = ctx.createGain();
    const sVol = (isShotgun ? 0.30 : (isAuto ? 0.24 : 0.28)) * sp.gain;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(sVol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g);
    if (isShotgun) {
      const conv = this._getShotgunReverbNode();
      if (conv) {
        const dryG = ctx.createGain(); const wetG = ctx.createGain();
        dryG.gain.setValueAtTime(0.94, t); wetG.gain.setValueAtTime(SHOTGUN_REVERB, t);
        g.connect(dryG).connect(shotDest);
        g.connect(conv).connect(wetG).connect(shotDest);
      } else g.connect(shotDest);
    } else g.connect(shotDest);
    src.start(t); src.stop(t + len + 0.02);
  }

  // "Ti-tin" de nueva misión: dos campanas digitales con armónico brillante y un eco corto
  playMissionChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t0 = ctx.currentTime + 0.02, out = ctx.createGain(), echo = ctx.createDelay(0.5), wet = ctx.createGain();
    out.gain.value = 0.2; echo.delayTime.value = 0.16; wet.gain.value = 0.28;
    out.connect(ctx.destination); out.connect(echo); echo.connect(wet); wet.connect(echo); wet.connect(ctx.destination);
    [[1318.5, 0], [1975.5, 0.13]].forEach(([freq, at]) => {
      [[1, 1, 0.55], [2.01, 0.34, 0.3], [4.02, 0.12, 0.14]].forEach(([mul, vol, len]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
        o.type = "sine"; o.frequency.setValueAtTime(freq * mul * 0.985, t); o.frequency.exponentialRampToValueAtTime(freq * mul, t + 0.03);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.25);
        o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.3);
      });
    });
    setTimeout(() => { try { out.disconnect(); echo.disconnect(); wet.disconnect(); } catch {} }, 2500);
  }

  playRoundComplete() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const buf = this.buffers.get("completaste_ronda");
    if (buf) {
      this._playBufferWithFades(buf, { volume: 0.48, fadeIn: 0.15, fadeOut: 0.28 });
      return;
    }
    this._fetchAndDecode("completaste_ronda").then((loaded) => {
      if (loaded) this._playBufferWithFades(loaded, { volume: 0.48, fadeIn: 0.15, fadeOut: 0.28 });
    }).catch(() => {});
  }

  // ---- PASOS ("PASOS.mp3" tal cual el audio, sin delay ni ralentización) ----
  _ensureStepGraph() {
    const ctx = this.ctx;
    if (!ctx || this.stepGain) return;
    this.stepGain = ctx.createGain();
    this.stepGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.stepGain.connect(ctx.destination);
  }

  updateFootsteps({ moving, disabled = false }) {
    if (disabled || !moving) {
      this._stopFootsteps();
      return;
    }
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const buf = this.buffers.get("pasos");
    if (!buf) {
      this._fetchAndDecode("pasos").catch(() => {});
      return;
    }

    this._ensureStepGraph();

    if (this.stepStopTimer) {
      clearTimeout(this.stepStopTimer);
      this.stepStopTimer = null;
    }

    const t = ctx.currentTime;

    if (!this.stepActive || !this.stepSource) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.setValueAtTime(1.0, t);
      src.connect(this.stepGain);
      this.stepGain.gain.cancelScheduledValues(t);
      this.stepGain.gain.setValueAtTime(0.0001, t);
      this.stepGain.gain.linearRampToValueAtTime(FOOTSTEP_VOLUME, t + MIN_FADE);
      src.start(t);
      this.stepSource = src;
      this.stepActive = true;
    } else {
      this.stepGain.gain.setTargetAtTime(FOOTSTEP_VOLUME, t, 0.04);
    }
  }

  _stopFootsteps() {
    if (!this.stepActive || !this.ctx || !this.stepGain) return;
    this.stepActive = false;
    const t = this.ctx.currentTime;
    this.stepGain.gain.cancelScheduledValues(t);
    this.stepGain.gain.setValueAtTime(Math.max(0.0001, this.stepGain.gain.value), t);
    this.stepGain.gain.linearRampToValueAtTime(0.0001, t + 0.08);
    const srcToStop = this.stepSource;
    this.stepSource = null;
    if (this.stepStopTimer) clearTimeout(this.stepStopTimer);
    this.stepStopTimer = setTimeout(() => {
      this.stepStopTimer = null;
      if (srcToStop) { try { srcToStop.stop(); srcToStop.disconnect(); } catch {} }
    }, 105);
  }

  // ---- EXCAVACIÓN DE ESCOMBROS ("ESCAVAR.mp3" en loop con proximidad) ----
  updateDiggingSound(isDigging, pos = null) {
    if (!isDigging) {
      this._stopDigging();
      return;
    }
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const sp = this._calcSpatial(pos, 720);
    if (sp.gain <= 0.02) {
      this._stopDigging();
      return;
    }
    const buf = this.buffers.get("escavar");
    if (!buf) {
      this._fetchAndDecode("escavar").catch(() => {});
      return;
    }
    if (!this.digGain) {
      this.digGain = ctx.createGain();
      this.digGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      if (typeof ctx.createStereoPanner === "function") {
        this.digPan = ctx.createStereoPanner();
        this.digGain.connect(this.digPan).connect(ctx.destination);
      } else {
        this.digGain.connect(ctx.destination);
      }
    }
    if (this.digStopTimer) {
      clearTimeout(this.digStopTimer);
      this.digStopTimer = null;
    }
    const t = ctx.currentTime;
    const targetVol = 0.50 * sp.gain;
    if (this.digPan) this.digPan.pan.setTargetAtTime(sp.pan, t, 0.08);
    if (!this.digActive || !this.digSource) {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.digGain);
      this.digGain.gain.cancelScheduledValues(t);
      this.digGain.gain.setValueAtTime(0.0001, t);
      this.digGain.gain.linearRampToValueAtTime(targetVol, t + MIN_FADE);
      src.start(t);
      this.digSource = src;
      this.digActive = true;
    } else {
      this.digGain.gain.setTargetAtTime(targetVol, t, 0.08);
    }
  }

  _stopDigging() {
    if (!this.digActive || !this.ctx || !this.digGain) return;
    this.digActive = false;
    const t = this.ctx.currentTime;
    this.digGain.gain.cancelScheduledValues(t);
    this.digGain.gain.setValueAtTime(Math.max(0.0001, this.digGain.gain.value), t);
    this.digGain.gain.linearRampToValueAtTime(0.0001, t + 0.10);
    const srcToStop = this.digSource;
    this.digSource = null;
    if (this.digStopTimer) clearTimeout(this.digStopTimer);
    this.digStopTimer = setTimeout(() => {
      this.digStopTimer = null;
      if (srcToStop) { try { srcToStop.stop(); srcToStop.disconnect(); } catch {} }
    }, 125);
  }

  _playKey(key, opts = {}, fallbackFn = null) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const buf = this.buffers.get(key);
    if (buf) {
      this._playBufferWithFades(buf, opts);
      return true;
    }
    this._fetchAndDecode(key).then((loaded) => {
      if (loaded) this._playBufferWithFades(loaded, opts);
      else if (fallbackFn) fallbackFn();
    }).catch(() => {
      if (fallbackFn) fallbackFn();
    });
    return false;
  }

  playShutdown() {
    this._playKey("shutdown", { volume: 0.65, fadeIn: 0.12, fadeOut: 0.25 });
  }

  _getReloadKey(weaponId = "pistol") {
    if (weaponId === "shotgun" || weaponId === "autoshot") return "recarga_escopeta";
    // Todas las pistolas y subfusiles comparten RECARGA PISTOLA.mp3
    if (weaponId === "pistol" || weaponId === "revolver" || weaponId === "smg") return "recarga_pistola";
    return null;
  }

  getReloadDuration(weaponId = "pistol", fallbackDur = 1.05) {
    const key = this._getReloadKey(weaponId);
    if (!key) return fallbackDur;
    const buf = this.buffers.get(key);
    if (buf && Number.isFinite(buf.duration) && buf.duration > 0.2) return buf.duration;
    return fallbackDur;
  }

  playReload(weaponId = "pistol", fallbackFn = null, pos = null) {
    const sp = this._calcSpatial(pos, 720);
    if (sp.gain <= 0.02) return;
    const key = this._getReloadKey(weaponId);
    if (!key) {
      if (fallbackFn && sp.gain > 0.3) fallbackFn();
      return;
    }
    const opts = { volume: 0.56 * sp.gain, pan: sp.pan, fadeIn: 0.10, fadeOut: 0.10 };
    const buf = this.buffers.get(key);
    if (buf) {
      this._playBufferWithFades(buf, opts);
      return;
    }
    this._fetchAndDecode(key).then((loaded) => {
      if (loaded) this._playBufferWithFades(loaded, opts);
      else if (fallbackFn && sp.gain > 0.3) fallbackFn();
    }).catch(() => {
      if (fallbackFn && sp.gain > 0.3) fallbackFn();
    });
  }

  playWallHit(pos = null) {
    const sp = this._calcSpatial(pos, 780);
    if (sp.gain <= 0.02) return;
    const nowMs = performance.now();
    if (this._lastWallHitMs && nowMs - this._lastWallHitMs < 85) return;
    this._lastWallHitMs = nowMs;
    this._playKey("bala_pared", {
      volume: 0.42 * sp.gain,
      pan: sp.pan,
      playbackRate: 0.94 + Math.random() * 0.12,
      fadeIn: 0.10,
      fadeOut: 0.10
    });
  }

  playGrenade(pos = null) {
    // Primeros 4 segundos de GRANADE.mp3 (iniciado 1s antes de la explosión)
    const sp = this._calcSpatial(pos, 1080);
    if (sp.gain <= 0.02) return;
    this._playKey("granade", {
      volume: 0.72 * sp.gain,
      pan: sp.pan,
      maxDuration: 4.0,
      fadeIn: 0.10,
      fadeOut: 0.18
    });
  }

  playExplosion(pos = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sp = this._calcSpatial(pos, 1180);
    if (sp.gain <= 0.02) return;
    const t = ctx.currentTime;
    const len = 0.62;
    const nbuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = nbuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2);
    const src = ctx.createBufferSource(); src.buffer = nbuf;
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(520, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.46 * sp.gain, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    let dest = ctx.destination;
    if (Math.abs(sp.pan) > 0.02 && typeof ctx.createStereoPanner === "function") {
      const pn = ctx.createStereoPanner(); pn.pan.setValueAtTime(sp.pan, t); pn.connect(ctx.destination); dest = pn;
    }
    src.connect(f).connect(g).connect(dest);
    src.start(t); src.stop(t + len + 0.04);
  }

  playCratePickup() {
    // Reproducir únicamente los primeros 3 segundos de RECOGER BALAS CAJA.mp3
    this._playKey("recoger_balas_caja", {
      volume: 0.55,
      maxDuration: 3.0,
      fadeIn: 0.10,
      fadeOut: 0.18
    });
  }

  playHeadshot() {
    const nowMs = performance.now();
    if (this._lastHeadshotMs && nowMs - this._lastHeadshotMs < 75) return;
    this._lastHeadshotMs = nowMs;
    this._playKey("headshot", { volume: 0.56, fadeIn: 0.10, fadeOut: 0.12 });
  }

  playAviso() {
    const nowMs = performance.now();
    if (this._lastAvisoMs && nowMs - this._lastAvisoMs < 400) return;
    this._lastAvisoMs = nowMs;
    this._playKey("aviso", { volume: 0.52, fadeIn: 0.10, fadeOut: 0.16 });
  }

  stopZombieVoice(zombieId) {
    if (!zombieId || !this.zombieVoices.has(zombieId)) return false;
    const entry = this.zombieVoices.get(zombieId);
    this.zombieVoices.delete(zombieId);
    if (!entry || entry.ended) return false;
    entry.ended = true;
    this.activeGrowls = Math.max(0, this.activeGrowls - 1);
    const ctx = this.ctx;
    try {
      if (ctx && entry.gain) {
        const t = ctx.currentTime;
        entry.gain.gain.cancelScheduledValues(t);
        entry.gain.gain.setValueAtTime(Math.max(0.0001, entry.gain.gain.value), t);
        entry.gain.gain.linearRampToValueAtTime(0.0001, t + 0.035);
      }
      if (entry.src) entry.src.stop(ctx ? ctx.currentTime + 0.04 : undefined);
      if (entry.aux) entry.aux.stop(ctx ? ctx.currentTime + 0.04 : undefined);
    } catch {}
    return true;
  }

  playZombieDeath(pos = null) {
    const sp = this._calcSpatial(pos, 760);
    if (sp.gain <= 0.02) return;
    const key = Math.random() < 0.5 ? "zombie_death" : "zombie_death_2";
    this._playKey(key, { volume: 0.52 * sp.gain, pan: sp.pan, fadeIn: 0.10, fadeOut: 0.14 });
  }

  playPlayerDeath(pos = null) {
    const sp = this._calcSpatial(pos, 960);
    if (sp.gain <= 0.02) return;
    this._playKey("player_death", { volume: 0.66 * sp.gain, pan: sp.pan, fadeIn: 0.10, fadeOut: 0.22 });
  }

  playColossusSpawn() {
    const key = Math.random() < 0.5 ? "coloso_1" : "coloso_2";
    this._playKey(key, { volume: 0.68, fadeIn: 0.12, fadeOut: 0.25 }, () => {
      this.playSuspenseBell();
    });
  }

  // ---- VOCES DE ZOMBIES (normal: ZOMBIE 1/2/3 · demon: DEMONIO · especiales: ZOMBIE ESPECIAL +30%) ----
  tryPlayZombieGrowl(distance, maxHearDist = 520, isSpecial = false, zombieType = "normal", zombieId = null, pos = null) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return false;
    const nowSec = performance.now() * 0.001;
    if (nowSec < this.nextGrowlAt || this.activeGrowls >= MAX_PARALLEL_GROWLS) return false;
    if (distance > maxHearDist) return false;

    let key;
    const isDemon = zombieType === "demon";
    if (isDemon) key = "demonio";
    else if (isSpecial) key = "zombie_especial";
    else {
      const normals = ["zombie_1", "zombie_2", "zombie_3"];
      key = normals[Math.floor(Math.random() * normals.length)];
    }

    const falloff = Math.max(0.18, Math.min(1, 1 - distance / maxHearDist));
    // Zombie especial +30% volumen (0.408 * 1.30 = 0.53); ZOMBIE 3.mp3 -30% volumen!
    const sp = pos ? this._calcSpatial(pos, maxHearDist) : { gain: falloff, pan: 0 };
    if (sp.gain <= 0.01) return false;
    let baseVol = isDemon ? 0.36 : (isSpecial ? 0.53 : 0.26);
    if (key === "zombie_3") baseVol *= 0.70;
    const vol = baseVol * sp.gain;

    this.nextGrowlAt = nowSec + GROWL_COOLDOWN_MIN + Math.random() * (GROWL_COOLDOWN_MAX - GROWL_COOLDOWN_MIN);
    this.activeGrowls++;

    if (zombieId && this.zombieVoices.has(zombieId)) this.stopZombieVoice(zombieId);
    const entry = { src: null, aux: null, gain: null, key, ended: false };
    const finish = () => {
      if (entry.ended) return;
      entry.ended = true;
      this.activeGrowls = Math.max(0, this.activeGrowls - 1);
      if (zombieId && this.zombieVoices.get(zombieId) === entry) this.zombieVoices.delete(zombieId);
    };
    if (zombieId) this.zombieVoices.set(zombieId, entry);

    const buf = this.buffers.get(key);
    if (buf) {
      const src = this._playBufferWithFades(buf, {
        volume: vol,
        pan: sp.pan,
        playbackRate: isDemon ? (0.98 + Math.random() * 0.10) : (isSpecial ? (0.94 + Math.random() * 0.10) : (0.92 + Math.random() * 0.16)),
        fadeIn: 0.10,
        fadeOut: 0.14,
        onEnded: finish
      });
      if (src) {
        entry.src = src;
        entry.gain = src._gainNode || null;
      } else {
        finish();
      }
      return true;
    }
    this._fetchAndDecode(key).catch(() => {});

    // Respaldo WebAudio grave tipo gruñido si el archivo no está presente
    const t = ctx.currentTime;
    const dur = isSpecial ? 0.85 : 0.65;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    const baseHz = isDemon ? 110 : (isSpecial ? 68 : (82 + Math.random() * 24));
    osc.frequency.setValueAtTime(baseHz, t);
    osc.frequency.linearRampToValueAtTime(baseHz * 0.72, t + dur);
    lfo.type = "sine";
    lfo.frequency.setValueAtTime(isSpecial ? 14 : 19, t);
    lfoGain.gain.setValueAtTime(12, t);
    lfo.connect(lfoGain).connect(osc.frequency);

    filt.type = "lowpass";
    filt.frequency.setValueAtTime(isSpecial ? 260 : 340, t);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.14);
    g.gain.setValueAtTime(vol * 0.55, t + dur - 0.18);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);

    osc.connect(filt).connect(g).connect(ctx.destination);
    entry.src = osc;
    entry.aux = lfo;
    entry.gain = g;
    osc.start(t); lfo.start(t);
    osc.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
    osc.onended = finish;
    return true;
  }

  playSuspenseBell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [110, 220, 293.6, 466.16, 659.25].forEach((hz, idx) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = idx === 0 ? "sawtooth" : (idx % 2 === 0 ? "triangle" : "sine");
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 0.96, t + 1.2);
      const amp = idx === 0 ? 0.16 : 0.12 / (idx * 0.65 + 1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.11);
      g.gain.setValueAtTime(amp * 0.85, t + 0.35);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (idx === 0 ? 1.2 : 1.05));
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 1.25);
    });
  }

  playRoundBellAndHum() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    [196, 392, 587.33, 880].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i % 2 === 0 ? "sine" : "triangle";
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 0.98, t + 2.1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14 / (i + 1), t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 2.2);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + 2.25);
    });
    const drone = ctx.createOscillator(), dg = ctx.createGain(), df = ctx.createBiquadFilter();
    drone.type = "sawtooth"; drone.frequency.setValueAtTime(58, t); drone.frequency.exponentialRampToValueAtTime(46, t + 2.4);
    df.type = "lowpass"; df.frequency.setValueAtTime(190, t);
    dg.gain.setValueAtTime(0.0001, t);
    dg.gain.linearRampToValueAtTime(0.13, t + 0.25);
    dg.gain.linearRampToValueAtTime(0.0001, t + 2.5);
    drone.connect(df).connect(dg).connect(ctx.destination);
    drone.start(t); drone.stop(t + 2.55);
  }
}
