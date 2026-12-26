let soundEnabled = true;
let musicEnabled = true;
let portalMusicVol = 0.25;
let portalMusicWant = false;
let portalMusicTimer = null;
let portalGain = null;
let portalChordIdx = 0;

let audioCtx = null;
let masterGain = null;
let reverbSend = null;
let noiseBuf = null;
let ambientNodes = null;
let currentStageAmbience = null;

function ensureBaseAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 6;
    comp.attack.value = 0.005;
    comp.release.value = 0.16;
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.85;
    masterGain.connect(comp);
    comp.connect(audioCtx.destination);
    portalGain = audioCtx.createGain();
    portalGain.gain.value = musicEnabled ? portalMusicVol * 0.65 : 0;
    portalGain.connect(comp);
    try {
      const rate = audioCtx.sampleRate;
      const len = Math.floor(rate * 1.45);
      const imp = audioCtx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = imp.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const env = Math.pow(1 - i / len, 2.7);
          d[i] = (Math.random() * 2 - 1) * env * 0.45;
        }
      }
      const conv = audioCtx.createConvolver();
      conv.buffer = imp;
      const revGain = audioCtx.createGain();
      revGain.gain.value = 0.28;
      conv.connect(revGain);
      revGain.connect(masterGain);
      reverbSend = conv;
    } catch {
      reverbSend = null;
    }
    const nLen = Math.floor(audioCtx.sampleRate * 2.5);
    noiseBuf = audioCtx.createBuffer(1, nLen, audioCtx.sampleRate);
    const nd = noiseBuf.getChannelData(0);
    for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function ensureAudio() {
  if (!soundEnabled) return null;
  return ensureBaseAudio();
}

export function setSoundEnabled(enabled) {
  soundEnabled = !!enabled;
  if (!soundEnabled) stopAmbience(false);
  else if (currentStageAmbience) startAmbience(currentStageAmbience);
}

export function setMusicEnabled(enabled) {
  musicEnabled = !!enabled;
  if (portalGain && audioCtx) {
    const t = audioCtx.currentTime;
    portalGain.gain.cancelScheduledValues(t);
    portalGain.gain.setTargetAtTime(musicEnabled && portalMusicWant ? portalMusicVol * 0.65 : 0, t, 0.14);
  }
  if (musicEnabled && portalMusicWant && !portalMusicTimer) {
    startPortalMusic();
  }
}

export function setPortalMusicVolume(vol01) {
  portalMusicVol = Math.max(0, Math.min(1, Number(vol01) || 0));
  if (portalGain && audioCtx) {
    const t = audioCtx.currentTime;
    portalGain.gain.cancelScheduledValues(t);
    portalGain.gain.setTargetAtTime(musicEnabled && portalMusicWant ? portalMusicVol * 0.65 : 0, t, 0.08);
  }
}

function connectOut(node, c, reverbAmount = 0) {
  node.connect(masterGain || c.destination);
  if (reverbAmount > 0 && reverbSend) {
    const sg = c.createGain();
    sg.gain.value = reverbAmount;
    node.connect(sg);
    sg.connect(reverbSend);
  }
}

function synthTone(freqStart, freqEnd, duration, opts = {}) {
  const c = ensureAudio();
  if (!c) return;
  const {
    type = "sine",
    vol = 0.16,
    delay = 0,
    attack = 0.01,
    reverb = 0.12,
    filterFreq = 0,
    filterType = "lowpass"
  } = opts;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(18, freqStart), t);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(18, freqEnd), t + duration);
  }
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + Math.min(attack, duration * 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  let tail = gain;
  if (filterFreq > 0) {
    const f = c.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(filterFreq, t);
    osc.connect(f);
    f.connect(gain);
  } else {
    osc.connect(gain);
  }
  connectOut(tail, c, reverb);
  osc.start(t);
  osc.stop(t + duration + 0.04);
}

function synthNoise(duration, opts = {}) {
  const c = ensureAudio();
  if (!c || !noiseBuf) return;
  const {
    filterType = "bandpass",
    freqStart = 900,
    freqEnd = 900,
    q = 1.0,
    vol = 0.16,
    delay = 0,
    attack = 0.006,
    reverb = 0.22
  } = opts;
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(Math.max(20, freqStart), t);
  if (freqEnd !== freqStart) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
  }
  filter.Q.value = q;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.linearRampToValueAtTime(vol, t + Math.min(attack, duration * 0.35));
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(filter);
  filter.connect(gain);
  connectOut(gain, c, reverb);
  src.start(t);
  src.stop(t + duration + 0.02);
}

// Wrappers compatibles con todas las llamadas sfx*
const tone = (f1, f2, dur, type = "sine", vol = 0.16, delay = 0) =>
  synthTone(f1, f2, dur, { type, vol, delay });

const noiseBurst = (dur, freq = 900, q = 1.0, vol = 0.16, delay = 0) =>
  synthNoise(dur, { freqStart: freq, freqEnd: freq, q, vol, delay });

let ambientChimeTimer = null;

export function startAmbience(stageId) {
  currentStageAmbience = stageId || null;
  stopAmbience(false);
  const c = ensureAudio();
  if (!c || !noiseBuf) return;
  try {
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = stageId === "desert" ? "bandpass" : "lowpass";
    if (stageId === "eclipse") filter.frequency.value = 210;
    else if (stageId === "peak") filter.frequency.value = 460;
    else if (stageId === "desert") { filter.frequency.value = 520; filter.Q.value = 1.4; }
    else if (stageId === "forest") filter.frequency.value = 390;
    else filter.frequency.value = 300;
    const gain = c.createGain();
    gain.gain.value = stageId === "forest" ? 0.024 : stageId === "desert" ? 0.022 : 0.018;
    src.connect(filter);
    filter.connect(gain);
    connectOut(gain, c, 0.24);
    src.start();
    ambientNodes = { src, gain, filter };

    // Extra layered organic ambience for Bosque Ancestral
    if (stageId === "forest") {
      ambientChimeTimer = setInterval(() => {
        if (!soundEnabled || currentStageAmbience !== "forest") return;
        const notes = [880, 1046, 1174, 1318, 1568];
        const f = notes[Math.floor(Math.random() * notes.length)];
        synthTone(f, f * (Math.random() > 0.5 ? 1.06 : 0.94), 0.22, {
          type: "sine",
          vol: 0.018,
          reverb: 0.45,
          attack: 0.04
        });
        if (Math.random() > 0.45) {
          synthTone(f * 1.12, f * 1.25, 0.16, {
            type: "sine",
            vol: 0.014,
            delay: 0.14,
            reverb: 0.45,
            attack: 0.03
          });
        }
      }, 3400);
    }
  } catch {
    ambientNodes = null;
  }
}

export function stopAmbience(clearStage = true) {
  if (clearStage) currentStageAmbience = null;
  if (ambientChimeTimer) {
    clearInterval(ambientChimeTimer);
    ambientChimeTimer = null;
  }
  if (ambientNodes) {
    try { ambientNodes.src.stop(); } catch {}
    try { ambientNodes.src.disconnect(); } catch {}
    try { ambientNodes.gain.disconnect(); } catch {}
    ambientNodes = null;
  }
}

export function sfxUiClick() {
  tone(640, 420, 0.055, "triangle", 0.08);
}

export function sfxWhoosh() {
  noiseBurst(0.11, 1400, 1.8, 0.07);
}

export function sfxJab() {
  tone(210, 62, 0.11, "triangle", 0.2);
  noiseBurst(0.07, 1100, 1.1, 0.11);
}

export function sfxKick() {
  tone(175, 42, 0.18, "sawtooth", 0.18);
  noiseBurst(0.11, 750, 0.9, 0.14);
}

export function sfxBlocked() {
  tone(520, 290, 0.1, "square", 0.08);
  tone(980, 640, 0.09, "triangle", 0.07, 0.01);
}

export function sfxGuardUp() {
  tone(280, 560, 0.16, "triangle", 0.1);
  tone(420, 740, 0.14, "sine", 0.07, 0.03);
}

export function sfxProvoke() {
  tone(180, 320, 0.16, "sawtooth", 0.09);
  tone(270, 540, 0.22, "triangle", 0.09, 0.09);
}

export function sfxRoundStart() {
  tone(140, 95, 0.35, "sawtooth", 0.16);
  tone(220, 146, 0.42, "triangle", 0.16, 0.08);
  noiseBurst(0.25, 500, 0.7, 0.09, 0.02);
}

export function sfxKO() {
  tone(190, 36, 0.65, "sawtooth", 0.24);
  noiseBurst(0.42, 420, 0.6, 0.18);
  tone(110, 32, 0.55, "square", 0.12, 0.08);
}

export function sfxVictory(won) {
  if (won) {
    tone(330, 330, 0.15, "triangle", 0.13, 0);
    tone(440, 440, 0.15, "triangle", 0.13, 0.12);
    tone(554, 554, 0.18, "triangle", 0.14, 0.24);
    tone(660, 660, 0.42, "triangle", 0.16, 0.36);
  } else {
    tone(294, 247, 0.22, "sawtooth", 0.11, 0);
    tone(220, 165, 0.36, "sawtooth", 0.12, 0.2);
  }
}

export function sfxUltCharge(style) {
  if (style === "sun") {
    tone(160, 680, 0.9, "sine", 0.14);
    tone(90, 340, 0.85, "triangle", 0.12, 0.08);
    noiseBurst(0.65, 1600, 1.8, 0.06, 0.1);
  } else if (style === "ice") {
    tone(720, 1180, 0.55, "sine", 0.11);
    tone(420, 960, 0.55, "triangle", 0.09, 0.08);
  } else if (style === "lightning") {
    noiseBurst(0.32, 2600, 1.4, 0.12);
    tone(640, 1280, 0.28, "sawtooth", 0.1, 0.04);
  } else if (style === "titan_king") {
    tone(95, 58, 0.55, "sawtooth", 0.18);
    tone(140, 72, 0.45, "triangle", 0.16, 0.12);
  } else {
    tone(180, 520, 0.65, "sawtooth", 0.12);
    noiseBurst(0.38, 1000, 1.0, 0.08, 0.06);
  }
}

export function sfxUltImpact(style) {
  if (style === "titan_king") {
    tone(115, 28, 0.22, "sawtooth", 0.2);
    noiseBurst(0.16, 480, 0.8, 0.18);
    return;
  }
  if (style === "sun") {
    tone(150, 26, 0.65, "sawtooth", 0.26);
    tone(620, 110, 0.5, "triangle", 0.16, 0.02);
    noiseBurst(0.55, 650, 0.55, 0.22);
    return;
  }
  tone(160, 34, 0.42, "sawtooth", 0.22);
  noiseBurst(0.32, 720, 0.8, 0.18);
}

export function sfxArmorBreak() {
  tone(1420, 540, 0.12, "square", 0.12);
  tone(2100, 920, 0.15, "triangle", 0.1, 0.02);
  noiseBurst(0.18, 2800, 2.2, 0.14);
}

export function sfxQteTick() {
  tone(780, 980, 0.055, "triangle", 0.09);
}

export function sfxQteDodge() {
  tone(420, 1040, 0.18, "sine", 0.14);
  noiseBurst(0.12, 1800, 1.5, 0.1);
}

export function sfxTitanFist() {
  tone(135, 32, 0.19, "sawtooth", 0.22);
  noiseBurst(0.14, 420, 0.85, 0.18);
}

export function sfxLightningCombo() {
  tone(520, 980, 0.09, "sawtooth", 0.12);
  noiseBurst(0.08, 3200, 1.9, 0.1);
}

// Exportaciones adicionales requeridas por main.js / main_2.js
export function sfxMapBreak() {
  tone(120, 30, 0.35, "sawtooth", 0.22);
  noiseBurst(0.28, 380, 0.7, 0.2);
}

export function sfxTimerTick() {
  tone(880, 660, 0.05, "triangle", 0.07);
}

export function sfxTurnLost() {
  tone(320, 180, 0.2, "sawtooth", 0.12);
}

export function sfxSunCharge() {
  tone(180, 720, 0.7, "sine", 0.14);
}

export function sfxSunThrow() {
  noiseBurst(0.25, 1200, 1.2, 0.14);
  tone(420, 160, 0.25, "triangle", 0.14);
}

export function sfxSunExplosion() {
  tone(140, 24, 0.7, "sawtooth", 0.26);
  noiseBurst(0.6, 520, 0.5, 0.24);
}

export function sfxHeavyStep() {
  tone(90, 38, 0.16, "triangle", 0.2);
  noiseBurst(0.1, 240, 0.8, 0.12);
}

export function sfxColossusGrow() {
  tone(80, 180, 0.45, "sawtooth", 0.16);
}

export function sfxFireBreath() {
  noiseBurst(0.55, 650, 0.8, 0.18);
  tone(130, 70, 0.5, "sawtooth", 0.1);
}

export function sfxThunderCrack() {
  noiseBurst(0.22, 2400, 1.4, 0.2);
  tone(480, 90, 0.18, "sawtooth", 0.16);
}

export function sfxIceFreeze() {
  tone(920, 1480, 0.25, "sine", 0.11);
  tone(640, 1120, 0.28, "triangle", 0.09, 0.04);
}

export function sfxIceShatter() {
  noiseBurst(0.22, 3200, 2.0, 0.16);
  tone(1600, 600, 0.14, "square", 0.08);
}

export function sfxWindVortex() {
  noiseBurst(0.45, 900, 1.2, 0.14);
}

export function sfxDashBlink() {
  tone(600, 1400, 0.1, "sine", 0.12);
  noiseBurst(0.08, 2200, 1.5, 0.08);
}

export function sfxVoidCollapse() {
  tone(220, 28, 0.65, "sawtooth", 0.22);
  noiseBurst(0.45, 320, 0.7, 0.16);
}

// ---- CRT TV TRANSITION SFX ----
export function sfxCrtOff() {
  const c = ensureAudio();
  if (!c) return;
  synthTone(1450, 95, 0.34, { type: "sine", vol: 0.12, reverb: 0.15 });
  synthTone(220, 48, 0.26, { type: "triangle", vol: 0.18, reverb: 0.1 });
  synthNoise(0.24, { filterType: "bandpass", freqStart: 1800, freqEnd: 260, q: 1.8, vol: 0.09, reverb: 0.12 });
}

export function sfxCrtOn() {
  const c = ensureAudio();
  if (!c) return;
  synthTone(58, 320, 0.65, { type: "sine", vol: 0.14, attack: 0.08, reverb: 0.25 });
  synthTone(440, 880, 0.42, { type: "triangle", vol: 0.09, delay: 0.12, attack: 0.06, reverb: 0.4 });
  synthTone(659.25, 659.25, 0.55, { type: "sine", vol: 0.08, delay: 0.24, attack: 0.08, reverb: 0.45 });
  synthNoise(0.22, { filterType: "highpass", freqStart: 1200, freqEnd: 3200, q: 1.2, vol: 0.045, reverb: 0.1 });
}

// ---- CHILL AMBIENT PORTAL MUSIC (procedurally generated, zero external files) ----
const CHILL_CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 174.61, 220.0, 261.63], // Dm7
  [130.81, 164.81, 196.0, 246.94]  // Cmaj7
];
const CHILL_PLUCKS = [
  [523.25, 659.25, 783.99, 659.25],
  [493.88, 587.33, 783.99, 587.33],
  [440.0, 523.25, 659.25, 523.25],
  [392.0, 493.88, 659.25, 587.33]
];

function playChillChordBar() {
  if (!portalMusicWant || !musicEnabled || !audioCtx || !portalGain) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  const c = audioCtx;
  const now = c.currentTime;
  const idx = portalChordIdx % CHILL_CHORDS.length;
  const chord = CHILL_CHORDS[idx];
  const plucks = CHILL_PLUCKS[idx];
  portalChordIdx++;

  // Warm low-pass pad chord (4.4s lush swell)
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(640, now);
  lp.Q.value = 0.8;
  lp.connect(portalGain);

  chord.forEach((freq, i) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = i === 0 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime((i - 1.5) * 4.5, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.085, now + 0.9);
    g.gain.setValueAtTime(i === 0 ? 0.12 : 0.075, now + 2.8);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);
    osc.connect(g);
    g.connect(lp);
    osc.start(now);
    osc.stop(now + 4.48);
  });

  // Gentle soft sub-bass pulse
  const bass = c.createOscillator();
  const bg = c.createGain();
  bass.type = "sine";
  bass.frequency.setValueAtTime(chord[0] * 0.5, now);
  bg.gain.setValueAtTime(0.0001, now);
  bg.gain.linearRampToValueAtTime(0.16, now + 0.35);
  bg.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
  bass.connect(bg);
  bg.connect(portalGain);
  bass.start(now);
  bass.stop(now + 3.7);

  // Dreamy Rhodes-like pentatonic arpeggio notes
  plucks.forEach((freq, i) => {
    const t = now + 0.35 + i * 0.95;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.068, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.55);
    osc.connect(g);
    g.connect(portalGain);
    if (reverbSend) {
      const rg = c.createGain();
      rg.gain.value = 0.28;
      g.connect(rg);
      rg.connect(reverbSend);
    }
    osc.start(t);
    osc.stop(t + 1.62);
  });
}

export function startPortalMusic() {
  portalMusicWant = true;
  const c = ensureBaseAudio();
  if (!c) return;
  if (portalGain) {
    const t = c.currentTime;
    portalGain.gain.cancelScheduledValues(t);
    portalGain.gain.setTargetAtTime(musicEnabled ? portalMusicVol * 0.65 : 0, t, 0.28);
  }
  if (portalMusicTimer) return;
  playChillChordBar();
  portalMusicTimer = setInterval(playChillChordBar, 4000);
}

export function stopPortalMusic() {
  portalMusicWant = false;
  if (portalMusicTimer) {
    clearInterval(portalMusicTimer);
    portalMusicTimer = null;
  }
  if (portalGain && audioCtx) {
    const t = audioCtx.currentTime;
    portalGain.gain.cancelScheduledValues(t);
    portalGain.gain.setTargetAtTime(0, t, 0.18);
  }
}

export function resumePortalMusicIfNeeded() {
  if (portalMusicWant && audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  } else if (portalMusicWant && !audioCtx) {
    startPortalMusic();
  }
}