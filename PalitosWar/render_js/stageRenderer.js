import { STAGES, WORLD_W, GROUND_Y } from "./data.js?v=20261227d";

const SKY_PAD_TOP = 320;
const PAD_X = 220;
const PAD_BOT = 140;
const stageCache = new Map();

const bgStars = Array.from({ length: 78 }, () => ({
  x: Math.random() * (WORLD_W + PAD_X * 2) - PAD_X,
  y: Math.random() * 580 - 300,
  r: 0.9 + Math.random() * 2.0,
  bright: Math.random() > 0.72
}));

const weatherParts = Array.from({ length: 64 }, () => ({
  x: Math.random() * (WORLD_W + 200) - 100,
  y: Math.random() * (GROUND_Y + 40) - 30,
  vx: (Math.random() - 0.5) * 1.4,
  vy: 0.65 + Math.random() * 2.1,
  r: 1.2 + Math.random() * 2.4,
  ph: Math.random() * 12,
  rot: Math.random() * Math.PI * 2
}));

// Ambient entities for Bosque Ancestral (most atmospheric backdrop)
const forestFireflies = Array.from({ length: 34 }, (_, i) => ({
  x: (i / 34) * (WORLD_W + 160) - 80 + Math.random() * 60,
  baseY: GROUND_Y - 38 - Math.random() * 255,
  ampX: 18 + Math.random() * 34,
  ampY: 10 + Math.random() * 22,
  spd: 0.015 + Math.random() * 0.022,
  ph: Math.random() * Math.PI * 2,
  r: 1.6 + Math.random() * 2.2,
  hue: Math.random() > 0.35 ? "#d9f99d" : "#fef08a"
}));

const forestBirds = Array.from({ length: 7 }, (_, i) => ({
  x: (i / 7) * WORLD_W,
  y: 48 + Math.random() * 120,
  vx: 0.45 + Math.random() * 0.55,
  flapSpd: 0.14 + Math.random() * 0.08,
  ph: Math.random() * Math.PI * 2,
  sz: 5 + Math.random() * 4
}));

const forestMotes = Array.from({ length: 12 }, (_, i) => ({
  x: i * (WORLD_W / 12) + 40,
  w: 220 + Math.random() * 180,
  y: GROUND_Y - 36 - Math.random() * 52,
  spd: 0.18 + Math.random() * 0.24
}));

const forestVines = Array.from({ length: 22 }, (_, i) => ({
  x: (i / 22) * (WORLD_W + 180) - 90,
  len: 68 + (i % 4) * 28 + Math.random() * 24,
  ph: Math.random() * Math.PI * 2,
  sway: 6 + Math.random() * 8
}));

const forestFerns = Array.from({ length: 36 }, (_, i) => ({
  x: (i / 36) * (WORLD_W + 220) - 110,
  h: 22 + (i % 3) * 10 + Math.random() * 8,
  lean: (Math.random() - 0.5) * 0.35,
  ph: Math.random() * Math.PI * 2,
  tone: i % 3 === 0 ? "#166534" : i % 3 === 1 ? "#14532d" : "#365314"
}));

const desertWisps = Array.from({ length: 10 }, (_, i) => ({
  x: (i / 10) * WORLD_W,
  y: GROUND_Y - 26 - Math.random() * 90,
  w: 240 + Math.random() * 220,
  spd: 0.9 + Math.random() * 0.8
}));

export function getStageRimColor(stageId) {
  return (STAGES.find((s) => s.id === stageId) || STAGES[0]).rimLight;
}

export function createStageDamage() {
  return {
    cracks: [],
    craters: [],
    pillarDmg: [0, 0, 0, 0],
    debris: []
  };
}

export function addStageImpact(damage, stageId, x, severity = 1, groundY = GROUND_Y, maxDebris = 22) {
  if (!damage) return;
  const clampedX = Math.max(85, Math.min(WORLD_W - 85, x));
  const yBase = groundY + 4 + (Math.random() - 0.5) * 14;
  const st = STAGES.find((s) => s.id === stageId) || STAGES[0];

  if (severity >= 1.2) {
    let craterColor = "#0b0d14";
    let craterRim = "rgba(148,163,184,0.28)";
    if (st.id === "eclipse") { craterColor = "#1c0503"; craterRim = "rgba(251,146,60,0.45)"; }
    else if (st.id === "peak") { craterColor = "#082f49"; craterRim = "rgba(186,230,253,0.4)"; }
    else if (st.id === "desert") { craterColor = "#5c2d0c"; craterRim = "rgba(253,224,71,0.38)"; }
    else if (st.id === "forest") { craterColor = "#102312"; craterRim = "rgba(163,230,53,0.34)"; }
    damage.craters.push({
      x: clampedX, y: yBase,
      rx: 28 + severity * 14 + Math.random() * 14,
      ry: 6 + severity * 3.5,
      color: craterColor,
      rim: craterRim
    });
    if (damage.craters.length > 14) damage.craters.shift();
  }

  const segCount = severity >= 2 ? 4 : 3;
  const branches = [];
  for (let b = 0; b < (severity >= 2 ? 3 : 2); b++) {
    const dir = b === 0 ? -1 : b === 1 ? 1 : (Math.random() > 0.5 ? 1 : -1);
    let cx = clampedX, cy = yBase;
    const pts = [[cx, cy]];
    for (let s = 0; s < segCount; s++) {
      cx += dir * (16 + Math.random() * 24) * (0.75 + severity * 0.25);
      cy = Math.max(groundY - 12, Math.min(groundY + 52, cy + (Math.random() - 0.38) * 18));
      pts.push([cx, cy]);
    }
    branches.push(pts);
  }
  damage.cracks.push({
    branches,
    glow: st.id === "eclipse" ? "#f97316"
      : st.id === "peak" ? "#7dd3fc"
      : st.id === "desert" ? "#f59e0b"
      : st.id === "forest" ? "#84cc16"
      : null,
    width: severity >= 2 ? 2.6 : 1.7
  });
  if (damage.cracks.length > 16) damage.cracks.shift();

  const pillarXs = [190, 740, WORLD_W - 794, WORLD_W - 244];
  let pillarBroken = false;
  pillarXs.forEach((px, idx) => {
    if (Math.abs(clampedX - px) < 220) {
      const prev = Math.floor(damage.pillarDmg[idx] || 0);
      damage.pillarDmg[idx] = Math.min(3, (damage.pillarDmg[idx] || 0) + (severity >= 2 ? 1 : 0.5));
      if (Math.floor(damage.pillarDmg[idx]) > prev) pillarBroken = true;
    }
  });

  const chunkCount = severity >= 2 ? 6 : 3;
  for (let i = 0; i < chunkCount; i++) {
    const ang = -Math.PI * (0.18 + Math.random() * 0.64);
    const spd = 2.6 + Math.random() * (3.2 + severity * 1.4);
    let col = i % 2 === 0 ? "#475569" : "#64748b";
    if (st.id === "eclipse") col = i % 2 === 0 ? "#450a0a" : "#7c2d12";
    else if (st.id === "peak") col = i % 2 === 0 ? "#38bdf8" : "#bae6fd";
    else if (st.id === "desert") col = i % 2 === 0 ? "#b45309" : "#f59e0b";
    else if (st.id === "forest") col = i % 2 === 0 ? "#365314" : "#65a30d";
    damage.debris.push({
      x: clampedX + (Math.random() - 0.5) * 28,
      y: groundY - 2,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 1.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.3,
      w: 5 + Math.random() * 8,
      h: 4 + Math.random() * 5,
      color: col,
      settled: false
    });
  }
  while (damage.debris.length > maxDebris) damage.debris.shift();
  return { pillarBroken, crater: severity >= 1.2 };
}

function getBackdropCanvas(st, targetW, targetH, groundY) {
  const key = `${st.id}:${targetW}:${targetH}:${groundY}`;
  if (stageCache.has(key)) return stageCache.get(key);

  const cw = targetW + PAD_X * 2;
  const ch = targetH + SKY_PAD_TOP + PAD_BOT;
  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const c = off.getContext("2d");
  c.translate(PAD_X, SKY_PAD_TOP);

  const sky = c.createLinearGradient(0, -SKY_PAD_TOP, 0, groundY);
  sky.addColorStop(0, st.id === "desert" ? "#140803" : st.id === "forest" ? "#010b09" : "#03040a");
  sky.addColorStop(0.38, st.skyTop);
  sky.addColorStop(0.75, st.skyMid);
  sky.addColorStop(1, st.skyHorizon);
  c.fillStyle = sky;
  c.fillRect(-PAD_X, -SKY_PAD_TOP, cw, groundY + SKY_PAD_TOP + 20);

  if (st.id !== "desert") {
    c.fillStyle = st.starColor;
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (s.x > targetW + PAD_X) continue;
      c.globalAlpha = st.id === "forest" ? (s.bright ? 0.6 : 0.25) : (s.bright ? 0.85 : 0.42);
      c.fillRect(s.x - s.r * 0.5, s.y - s.r * 0.5, s.r, s.r);
    }
    c.globalAlpha = 1;
  }

  if (st.id === "ruins") {
    const mx = targetW * 0.58;
    const my = 92;
    const mg = c.createRadialGradient(mx, my, 18, mx, my, 210);
    mg.addColorStop(0, "rgba(254,243,199,0.52)");
    mg.addColorStop(0.32, "rgba(251,191,36,0.14)");
    mg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = mg;
    c.beginPath(); c.arc(mx, my, 210, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fef3c7";
    c.beginPath(); c.arc(mx, my, 46, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#11172a";
    c.beginPath(); c.arc(mx + 16, my - 10, 39, 0, Math.PI * 2); c.fill();

    const mtGrad = c.createLinearGradient(0, 130, 0, groundY);
    mtGrad.addColorStop(0, "#1f2942");
    mtGrad.addColorStop(1, "#0f1422");
    c.fillStyle = mtGrad;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 180) {
      const peak = 140 + Math.abs(Math.sin(x * 0.0045)) * 105;
      c.lineTo(x, peak);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath();
    c.fill();

    for (let ax = -120; ax < targetW + 180; ax += 200) {
      c.fillStyle = "#202738";
      c.fillRect(ax, groundY - 150, 36, 150);
      c.fillStyle = "#333d57";
      c.fillRect(ax + 4, groundY - 150, 10, 150);
      if (Math.abs((ax / 200) % 4) !== 2) {
        c.fillStyle = "#202738";
        c.fillRect(ax + 36, groundY - 150, 164, 22);
        c.fillStyle = st.skyMid;
        c.beginPath(); c.arc(ax + 118, groundY - 102, 54, Math.PI, 0); c.fill();
      }
    }
  } else if (st.id === "eclipse") {
    const ex = targetW * 0.5;
    const ey = 126;
    const eg = c.createRadialGradient(ex, ey, 48, ex, ey, 280);
    eg.addColorStop(0, "rgba(254,249,195,0.92)");
    eg.addColorStop(0.2, "rgba(249,115,22,0.58)");
    eg.addColorStop(0.45, "rgba(185,28,28,0.24)");
    eg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = eg;
    c.beginPath(); c.arc(ex, ey, 280, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#060102"; c.strokeStyle = "#fde047"; c.lineWidth = 3.2;
    c.beginPath(); c.arc(ex, ey, 62, 0, Math.PI * 2); c.fill(); c.stroke();

    const vGrad = c.createLinearGradient(0, 120, 0, groundY);
    vGrad.addColorStop(0, "#3b0a0e");
    vGrad.addColorStop(1, "#120305");
    c.fillStyle = vGrad;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 190) {
      const y = 128 + Math.abs(Math.cos(x * 0.0052)) * 135;
      c.lineTo(x, y);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath();
    c.fill();

    for (let sx = 80; sx < targetW - 40; sx += 240) {
      const h = 110 + ((sx / 240) % 3) * 44;
      c.fillStyle = "#22080a";
      c.beginPath();
      c.moveTo(sx - 34, groundY); c.lineTo(sx, groundY - h); c.lineTo(sx + 34, groundY);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(251,146,60,0.32)"; c.lineWidth = 1.4; c.stroke();
    }
  } else if (st.id === "desert") {
    // Blazing desert sun with atmospheric halo
    const sx = targetW * 0.52;
    const sy = Math.min(132, groundY * 0.44);
    const sg = c.createRadialGradient(sx, sy, 20, sx, sy, 310);
    sg.addColorStop(0, "rgba(255,251,235,0.96)");
    sg.addColorStop(0.2, "rgba(253,224,71,0.52)");
    sg.addColorStop(0.5, "rgba(234,88,12,0.22)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = sg;
    c.beginPath(); c.arc(sx, sy, 310, 0, Math.PI * 2); c.fill();

    c.fillStyle = "#fef9c3";
    c.beginPath(); c.arc(sx, sy, 52, 0, Math.PI * 2); c.fill();

    // Distant solar haze rings
    c.strokeStyle = "rgba(254,240,138,0.16)";
    c.lineWidth = 2;
    c.beginPath(); c.arc(sx, sy, 94, 0, Math.PI * 2); c.stroke();

    // Far pyramids silhouetted in golden dust
    const pyramids = [
      { x: targetW * 0.24, w: 230, h: 145 },
      { x: targetW * 0.31, w: 140, h: 92 },
      { x: targetW * 0.72, w: 270, h: 170 },
      { x: targetW * 0.80, w: 155, h: 102 }
    ];
    pyramids.forEach((py) => {
      c.fillStyle = "#6e3312";
      c.beginPath();
      c.moveTo(py.x - py.w * 0.5, groundY);
      c.lineTo(py.x, groundY - py.h);
      c.lineTo(py.x + py.w * 0.5, groundY);
      c.closePath(); c.fill();
      // Sunlit side of pyramid
      c.fillStyle = "#a8561f";
      c.beginPath();
      c.moveTo(py.x, groundY - py.h);
      c.lineTo(py.x + py.w * 0.5, groundY);
      c.lineTo(py.x + py.w * 0.08, groundY);
      c.closePath(); c.fill();
    });

    // Layer 1: Far rolling sand dunes
    const duneFar = c.createLinearGradient(0, groundY - 170, 0, groundY);
    duneFar.addColorStop(0, "#b86122");
    duneFar.addColorStop(1, "#662d0e");
    c.fillStyle = duneFar;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 60) {
      const y = groundY - 96 - Math.sin(x * 0.0034 + 0.6) * 44 - Math.cos(x * 0.0072) * 18;
      c.lineTo(x, y);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath(); c.fill();

    // Sandstone ridge highlight on far dunes
    c.strokeStyle = "rgba(253,224,71,0.34)";
    c.lineWidth = 2;
    c.beginPath();
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 60) {
      const y = groundY - 96 - Math.sin(x * 0.0034 + 0.6) * 44 - Math.cos(x * 0.0072) * 18;
      if (x === -PAD_X) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();

    // Ancient sandstone obelisks rising from mid dunes
    for (let ox = 160; ox < targetW - 80; ox += 380) {
      const oh = 108 + ((ox / 380) % 2) * 42;
      c.fillStyle = "#5b2a0f";
      c.beginPath();
      c.moveTo(ox - 16, groundY);
      c.lineTo(ox - 10, groundY - oh);
      c.lineTo(ox, groundY - oh - 22);
      c.lineTo(ox + 10, groundY - oh);
      c.lineTo(ox + 16, groundY);
      c.closePath(); c.fill();
      c.fillStyle = "#d99247";
      c.beginPath();
      c.moveTo(ox, groundY - oh - 22);
      c.lineTo(ox + 10, groundY - oh);
      c.lineTo(ox + 16, groundY);
      c.lineTo(ox + 2, groundY);
      c.closePath(); c.fill();
    }

    // Layer 2: Closer sculpted dunes with sharp wind crests
    const duneMid = c.createLinearGradient(0, groundY - 90, 0, groundY);
    duneMid.addColorStop(0, "#d18236");
    duneMid.addColorStop(1, "#592b0e");
    c.fillStyle = duneMid;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 50) {
      const y = groundY - 46 - Math.abs(Math.sin(x * 0.0046 + 1.8)) * 38;
      c.lineTo(x, y);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(254,240,138,0.45)";
    c.lineWidth = 1.6;
    c.beginPath();
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 50) {
      const y = groundY - 46 - Math.abs(Math.sin(x * 0.0046 + 1.8)) * 38;
      if (x === -PAD_X) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();

    // Scattered desert rock outcrops & weathered ruins
    for (let rx = 20; rx < targetW + 60; rx += 265) {
      c.fillStyle = "#4d230b";
      c.beginPath();
      c.moveTo(rx - 28, groundY);
      c.lineTo(rx - 14, groundY - 30);
      c.lineTo(rx + 6, groundY - 42);
      c.lineTo(rx + 26, groundY - 18);
      c.lineTo(rx + 36, groundY);
      c.closePath(); c.fill();
    }
  } else if (st.id === "forest") {
    // Rich enchanted emerald forest with deep atmospheric layering!
    // Luminous clearing moon/sun filtering through canopy
    const lx = targetW * 0.48;
    const ly = Math.min(82, groundY * 0.3);
    const lg = c.createRadialGradient(lx, ly, 16, lx, ly, 330);
    lg.addColorStop(0, "rgba(254,249,195,0.68)");
    lg.addColorStop(0.28, "rgba(163,230,53,0.22)");
    lg.addColorStop(0.62, "rgba(16,185,129,0.09)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = lg;
    c.beginPath(); c.arc(lx, ly, 330, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fef9c3";
    c.beginPath(); c.arc(lx, ly, 36, 0, Math.PI * 2); c.fill();

    // Distant misty hills
    const hillG = c.createLinearGradient(0, groundY - 220, 0, groundY);
    hillG.addColorStop(0, "#134e3a");
    hillG.addColorStop(1, "#072017");
    c.fillStyle = hillG;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 80) {
      c.lineTo(x, groundY - 135 - Math.abs(Math.sin(x * 0.0032)) * 88);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath(); c.fill();

    // Far silhouette pine forest row
    for (let px = -PAD_X; px < targetW + PAD_X; px += 46) {
      const th = 140 + Math.abs(Math.sin(px * 0.037)) * 120;
      c.fillStyle = px % 92 === 0 ? "#0a2e22" : "#0c3a2b";
      c.beginPath();
      c.moveTo(px - 28, groundY);
      c.lineTo(px, groundY - th);
      c.lineTo(px + 28, groundY);
      c.closePath(); c.fill();
      // Pine tiers
      c.beginPath();
      c.moveTo(px - 34, groundY - th * 0.3);
      c.lineTo(px, groundY - th * 0.85);
      c.lineTo(px + 34, groundY - th * 0.3);
      c.closePath(); c.fill();
    }

    // Soft teal mist veil separating far trees from ancient giants
    const mist1 = c.createLinearGradient(0, groundY - 190, 0, groundY);
    mist1.addColorStop(0, "rgba(16,185,129,0)");
    mist1.addColorStop(0.65, "rgba(52,211,153,0.16)");
    mist1.addColorStop(1, "rgba(163,230,53,0.08)");
    c.fillStyle = mist1;
    c.fillRect(-PAD_X, groundY - 190, cw, 190);

    // Mid-ground ancient giant oak trunks with roots & sprawling canopy
    for (let tx = -80; tx < targetW + 140; tx += 195) {
      const tw = 34 + (Math.abs(tx) % 3) * 14;
      const trunkGrad = c.createLinearGradient(tx - tw, 0, tx + tw, 0);
      trunkGrad.addColorStop(0, "#0b1a10");
      trunkGrad.addColorStop(0.55, "#1f321e");
      trunkGrad.addColorStop(1, "#09140c");
      c.fillStyle = trunkGrad;

      // Trunk + flared roots
      c.beginPath();
      c.moveTo(tx - tw * 1.45, groundY);
      c.quadraticCurveTo(tx - tw * 0.55, groundY - 40, tx - tw * 0.5, groundY - 260);
      c.lineTo(tx - tw * 0.65, -SKY_PAD_TOP + 240);
      c.lineTo(tx + tw * 0.65, -SKY_PAD_TOP + 240);
      c.lineTo(tx + tw * 0.5, groundY - 260);
      c.quadraticCurveTo(tx + tw * 0.55, groundY - 40, tx + tw * 1.45, groundY);
      c.closePath(); c.fill();

      // Moss rim highlight on sunward side
      c.fillStyle = "rgba(163,230,53,0.2)";
      c.fillRect(tx + tw * 0.12, -SKY_PAD_TOP + 260, tw * 0.25, groundY + SKY_PAD_TOP - 290);

      // Spreading branches
      c.strokeStyle = "#162616";
      c.lineWidth = 10;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(tx, groundY - 210);
      c.quadraticCurveTo(tx + 65, groundY - 245, tx + 115, groundY - 230);
      c.moveTo(tx, groundY - 235);
      c.quadraticCurveTo(tx - 60, groundY - 275, tx - 105, groundY - 262);
      c.stroke();
    }

    // Lush layered overhead canopy leaves
    for (let cx = -PAD_X; cx <= targetW + PAD_X; cx += 95) {
      const cy = Math.sin(cx * 0.015) * 26;
      c.fillStyle = cx % 190 === 0 ? "#062116" : "#0b3622";
      c.beginPath(); c.arc(cx, -10 + cy, 98, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(101,163,13,0.18)";
      c.beginPath(); c.arc(cx + 12, 16 + cy, 62, 0, Math.PI * 2); c.fill();
    }

    // Back undergrowth bushes & glowing mushrooms along horizon
    for (let bx = -120; bx < targetW + 160; bx += 78) {
      const br = 24 + (Math.abs(bx) % 4) * 9;
      c.fillStyle = bx % 156 === 0 ? "#113320" : "#18472a";
      c.beginPath(); c.arc(bx, groundY - 12, br, Math.PI, 0); c.fill();
      if (bx % 234 === 0) {
        // Tiny glowing mushroom cluster
        c.fillStyle = "#bef264";
        c.fillRect(bx + 14, groundY - 20, 4, 8);
        c.beginPath(); c.arc(bx + 16, groundY - 20, 7, Math.PI, 0); c.fill();
        c.fillStyle = "rgba(190,242,100,0.35)";
        c.beginPath(); c.arc(bx + 16, groundY - 20, 14, 0, Math.PI * 2); c.fill();
      }
    }
  } else {
    const pmx = targetW * 0.34;
    const pmy = 84;
    const pmg = c.createRadialGradient(pmx, pmy, 12, pmx, pmy, 160);
    pmg.addColorStop(0, "rgba(224,242,254,0.82)");
    pmg.addColorStop(0.38, "rgba(56,189,248,0.22)");
    pmg.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = pmg;
    c.beginPath(); c.arc(pmx, pmy, 160, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e0f2fe";
    c.beginPath(); c.arc(pmx, pmy, 38, 0, Math.PI * 2); c.fill();

    const pkG = c.createLinearGradient(0, 88, 0, groundY);
    pkG.addColorStop(0, "#154366");
    pkG.addColorStop(1, "#081c30");
    c.fillStyle = pkG;
    c.beginPath();
    c.moveTo(-PAD_X, groundY);
    for (let x = -PAD_X; x <= targetW + PAD_X; x += 210) {
      c.lineTo(x, 102 + Math.abs(Math.sin(x * 0.006)) * 120);
    }
    c.lineTo(targetW + PAD_X, groundY);
    c.closePath();
    c.fill();

    for (let cx = 140; cx < targetW; cx += 280) {
      const chH = 100 + ((cx / 280) % 2) * 52;
      c.fillStyle = "rgba(56,189,248,0.24)";
      c.strokeStyle = "rgba(224,242,254,0.48)"; c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(cx - 22, groundY); c.lineTo(cx - 7, groundY - chH);
      c.lineTo(cx + 20, groundY - chH * 0.72); c.lineTo(cx + 26, groundY);
      c.closePath(); c.fill(); c.stroke();
    }
  }

  // Ground plane
  const fg = c.createLinearGradient(0, groundY - 16, 0, targetH + PAD_BOT);
  fg.addColorStop(0, st.groundTop);
  fg.addColorStop(0.38, st.groundBot);
  fg.addColorStop(1, "#020203");
  c.fillStyle = fg;
  c.fillRect(-PAD_X, groundY - 16, cw, targetH - groundY + PAD_BOT + 16);

  // Stage-specific floor details
  const horizonY = groundY - 16;
  if (st.id === "desert") {
    // Wind-rippled sand ridges
    c.strokeStyle = "rgba(254,240,138,0.26)";
    c.lineWidth = 2;
    [6, 20, 40, 68, 100].forEach((dy, idx) => {
      c.beginPath();
      for (let rx = -PAD_X; rx <= targetW + PAD_X; rx += 55) {
        const wy = horizonY + dy + Math.sin(rx * 0.015 + idx * 1.4) * 4;
        if (rx === -PAD_X) c.moveTo(rx, wy); else c.lineTo(rx, wy);
      }
      c.stroke();
    });
  } else if (st.id === "forest") {
    // Mossy stepping stones & fallen roots
    for (let sx = -100; sx < targetW + 140; sx += 120) {
      c.fillStyle = sx % 240 === 0 ? "#2e4230" : "#223426";
      c.beginPath();
      c.ellipse(sx, horizonY + 26 + (sx % 3) * 8, 36, 10, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(132,204,22,0.26)";
      c.beginPath();
      c.ellipse(sx - 6, horizonY + 23 + (sx % 3) * 8, 16, 4, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Dappled golden forest light pools on the floor
    for (let lx = 180; lx < targetW - 80; lx += 340) {
      const pool = c.createRadialGradient(lx, horizonY + 28, 6, lx, horizonY + 28, 92);
      pool.addColorStop(0, "rgba(217,249,157,0.22)");
      pool.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = pool;
      c.beginPath(); c.ellipse(lx, horizonY + 28, 92, 22, 0, 0, Math.PI * 2); c.fill();
    }
  } else {
    c.strokeStyle = st.id === "eclipse" ? "rgba(249,115,22,0.3)" : st.id === "peak" ? "rgba(186,230,253,0.24)" : "rgba(180,196,220,0.18)";
    c.lineWidth = 1.4;
    for (let tx = -PAD_X; tx <= targetW + PAD_X; tx += 95) {
      const bx = targetW / 2 + (tx - targetW / 2) * 1.45;
      c.beginPath(); c.moveTo(tx, horizonY); c.lineTo(bx, targetH + 120); c.stroke();
    }
    [0, 18, 44, 82].forEach((dy) => {
      c.beginPath(); c.moveTo(-PAD_X, horizonY + dy); c.lineTo(targetW + PAD_X, horizonY + dy); c.stroke();
    });
  }

  // Arena edge warning markers near WORLD boundaries
  c.fillStyle = st.id === "forest" ? "rgba(163, 230, 53, 0.42)" : "rgba(250, 204, 21, 0.35)";
  c.fillRect(68, groundY - 8, 8, 18);
  c.fillRect(targetW - 76, groundY - 8, 8, 18);

  // Horizon edge rim highlight
  c.fillStyle = st.id === "peak" ? "rgba(186,230,253,0.58)"
    : st.id === "eclipse" ? "rgba(251,146,60,0.45)"
    : st.id === "desert" ? "rgba(254,240,138,0.5)"
    : st.id === "forest" ? "rgba(163,230,53,0.42)"
    : "rgba(226,232,240,0.3)";
  c.fillRect(-PAD_X, horizonY, cw, 3);

  const fog = c.createLinearGradient(0, groundY - 72, 0, groundY + 12);
  fog.addColorStop(0, "rgba(0,0,0,0)");
  fog.addColorStop(1, st.ambient);
  c.fillStyle = fog;
  c.fillRect(-PAD_X, groundY - 72, cw, 84);

  stageCache.set(key, off);
  return off;
}

function drawPillars(c, st, tick, targetW, groundY, pillarDmg, ambientGlow) {
  const positions = targetW > 1400
    ? [190, 740, targetW - 794, targetW - 244]
    : [92, targetW - 144];
  for (let pIdx = 0; pIdx < positions.length; pIdx++) {
    const dmg = Math.floor((pillarDmg && pillarDmg[pIdx]) || 0);
    const bx = positions[pIdx];
    const colH = dmg >= 3 ? 190 : dmg === 2 ? 226 : 258;
    const topY = groundY - colH;

    c.fillStyle = st.pillar;
    c.fillRect(bx, topY, 54, colH);
    c.fillStyle = st.pillarHi;
    c.fillRect(bx + 6, topY, 14, colH);
    c.fillStyle = "rgba(0,0,0,0.45)";
    c.fillRect(bx + 38, topY, 16, colH);

    // Extra moss wraps on forest pillars / carved bands on desert pillars
    if (st.id === "forest") {
      c.fillStyle = "rgba(132,204,22,0.52)";
      c.fillRect(bx - 2, topY + 26, 58, 10);
      c.fillRect(bx + 4, topY + 94, 48, 8);
      c.fillRect(bx - 3, groundY - 40, 60, 14);
      // Glowing carved rune
      c.strokeStyle = "rgba(217,249,157,0.75)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx + 27, topY + 52);
      c.lineTo(bx + 18, topY + 70);
      c.lineTo(bx + 27, topY + 86);
      c.lineTo(bx + 36, topY + 70);
      c.closePath();
      c.stroke();
    } else if (st.id === "desert") {
      c.fillStyle = "rgba(253,224,71,0.34)";
      c.fillRect(bx, topY + 34, 54, 6);
      c.fillRect(bx, topY + 76, 54, 6);
      c.fillRect(bx, groundY - 58, 54, 6);
    }

    if (dmg >= 1) {
      c.strokeStyle = st.id === "eclipse" ? "#f97316"
        : st.id === "peak" ? "#7dd3fc"
        : st.id === "forest" ? "#84cc16"
        : st.id === "desert" ? "#451a03"
        : "#0b0e16";
      c.lineWidth = dmg >= 2 ? 2.4 : 1.6;
      c.beginPath();
      c.moveTo(bx + 12, topY + 20);
      c.lineTo(bx + 28, topY + 62);
      c.lineTo(bx + 16, topY + 104);
      c.stroke();
    }

    c.fillStyle = st.pillarHi;
    c.fillRect(bx - 13, groundY - 24, 80, 24);

    if (dmg < 3) {
      c.fillRect(bx - 11, topY - 12, 76, 15);
      const fx = bx + 27;
      const fy = topY - 18;
      const flick = Math.sin(tick * 0.25 + pIdx * 3) * 4.5;
      if (ambientGlow) {
        c.globalAlpha = st.id === "forest" ? 0.18 : 0.14;
        c.fillStyle = st.torch;
        c.beginPath(); c.arc(fx, fy - 8, 72 + flick * 2, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1;
      }
      if (st.id === "forest") {
        // Enchanted glowing lantern orb floating above totem
        c.fillStyle = "#bef264";
        c.beginPath(); c.arc(fx, fy - 12 + flick * 0.6, 11, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#fef9c3";
        c.beginPath(); c.arc(fx, fy - 12 + flick * 0.6, 5.5, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = st.torch;
        c.beginPath(); c.moveTo(fx - 15, fy + 8); c.lineTo(fx, fy - 34 - flick); c.lineTo(fx + 15, fy + 8); c.closePath(); c.fill();
        c.fillStyle = st.id === "peak" ? "#e0f2fe" : "#fef08a";
        c.beginPath(); c.moveTo(fx - 7, fy + 8); c.lineTo(fx, fy - 18 - flick * 0.5); c.lineTo(fx + 7, fy + 8); c.closePath(); c.fill();
      }
    }
  }
}

function drawForestAmbience(c, tick, targetW, groundY, ambientGlow) {
  // 1. Diagonal volumetric golden god rays swaying gently through canopy
  if (ambientGlow) {
    c.save();
    for (let r = 0; r < 6; r++) {
      const rx = 180 + r * 330 + Math.sin(tick * 0.008 + r * 1.3) * 26;
      const rw = 74 + (r % 2) * 38;
      const grad = c.createLinearGradient(rx, -40, rx + 150, groundY + 10);
      grad.addColorStop(0, "rgba(254, 249, 195, 0.2)");
      grad.addColorStop(0.55, "rgba(190, 242, 100, 0.08)");
      grad.addColorStop(1, "rgba(163, 230, 53, 0)");
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(rx - rw * 0.3, -40);
      c.lineTo(rx + rw * 0.5, -40);
      c.lineTo(rx + rw * 1.9, groundY + 10);
      c.lineTo(rx + rw * 0.65, groundY + 10);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  // 2. Swaying hanging vines from overhead canopy
  c.save();
  c.strokeStyle = "#2b5222";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  for (let i = 0; i < forestVines.length; i++) {
    const v = forestVines[i];
    if (v.x > targetW + 120) continue;
    const sw = Math.sin(tick * 0.02 + v.ph) * v.sway;
    c.beginPath();
    c.moveTo(v.x, -12);
    c.quadraticCurveTo(v.x + sw * 0.5, v.len * 0.5, v.x + sw, v.len);
    c.stroke();
    // Little leaves along vine
    c.fillStyle = "#4d7c0f";
    c.beginPath();
    c.ellipse(v.x + sw, v.len, 4, 2.2, 0.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // 3. Drifting emerald mist bands across the forest floor
  c.save();
  for (let i = 0; i < forestMotes.length; i++) {
    const m = forestMotes[i];
    const mx = ((m.x + tick * m.spd) % (targetW + 360)) - 180;
    c.fillStyle = "rgba(167, 243, 208, 0.075)";
    c.beginPath();
    c.ellipse(mx, m.y, m.w * 0.5, 22, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // 4. Silhouetted birds fluttering through upper canopy
  c.save();
  c.strokeStyle = "rgba(5, 24, 17, 0.78)";
  c.lineWidth = 2;
  c.lineCap = "round";
  for (let i = 0; i < forestBirds.length; i++) {
    const b = forestBirds[i];
    const bx = ((b.x + tick * b.vx) % (targetW + 160)) - 80;
    const by = b.y + Math.sin(tick * 0.03 + b.ph) * 10;
    const flap = Math.sin(tick * b.flapSpd + b.ph) * 5;
    c.beginPath();
    c.moveTo(bx - b.sz, by - flap);
    c.quadraticCurveTo(bx - b.sz * 0.35, by - 4, bx, by);
    c.quadraticCurveTo(bx + b.sz * 0.35, by - 4, bx + b.sz, by - flap);
    c.stroke();
  }
  c.restore();

  // 5. Swaying ferns along the ground horizon
  c.save();
  for (let i = 0; i < forestFerns.length; i++) {
    const f = forestFerns[i];
    if (f.x > targetW + 120) continue;
    const sw = Math.sin(tick * 0.025 + f.ph) * 4.5;
    c.fillStyle = f.tone;
    c.beginPath();
    c.moveTo(f.x - 10, groundY - 4);
    c.quadraticCurveTo(f.x + f.lean * 18 + sw, groundY - f.h, f.x + sw * 1.2, groundY - f.h - 4);
    c.quadraticCurveTo(f.x + 12, groundY - f.h * 0.5, f.x + 10, groundY - 4);
    c.closePath();
    c.fill();
  }
  c.restore();

  // 6. Pulsing golden-emerald fireflies floating everywhere
  c.save();
  for (let i = 0; i < forestFireflies.length; i++) {
    const ff = forestFireflies[i];
    if (ff.x > targetW + 120) continue;
    const fx = ff.x + Math.sin(tick * ff.spd + ff.ph) * ff.ampX;
    const fy = ff.baseY + Math.cos(tick * ff.spd * 1.3 + ff.ph) * ff.ampY;
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(tick * 0.08 + ff.ph * 2));
    if (ambientGlow) {
      c.globalAlpha = pulse * 0.28;
      c.fillStyle = ff.hue;
      c.beginPath(); c.arc(fx, fy, ff.r * 5.2, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = pulse * 0.92;
    c.fillStyle = "#fef9c3";
    c.beginPath(); c.arc(fx, fy, ff.r, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function drawDesertAmbience(c, tick, targetW, groundY, ambientGlow) {
  c.save();
  for (let i = 0; i < desertWisps.length; i++) {
    const w = desertWisps[i];
    const wx = ((w.x + tick * w.spd) % (targetW + 360)) - 180;
    c.fillStyle = ambientGlow ? "rgba(253, 224, 71, 0.09)" : "rgba(251, 191, 36, 0.05)";
    c.beginPath();
    c.ellipse(wx, w.y + Math.sin(tick * 0.03 + i) * 4, w.w * 0.5, 11, 0, 0, Math.PI * 2);
    c.fill();
  }
  if (ambientGlow) {
    // Subtle sun heat rays radiating across dunes
    c.globalAlpha = 0.08 + Math.sin(tick * 0.02) * 0.02;
    c.fillStyle = "#fef08a";
    c.beginPath();
    c.moveTo(targetW * 0.52, Math.min(132, groundY * 0.44));
    c.lineTo(targetW * 0.16, groundY);
    c.lineTo(targetW * 0.34, groundY);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(targetW * 0.52, Math.min(132, groundY * 0.44));
    c.lineTo(targetW * 0.68, groundY);
    c.lineTo(targetW * 0.86, groundY);
    c.closePath(); c.fill();
  }
  c.restore();
}

export function drawStageDamage(c, damage, dt) {
  if (!damage) return;
  for (let i = 0; i < damage.craters.length; i++) {
    const cr = damage.craters[i];
    c.fillStyle = cr.color;
    c.globalAlpha = 0.72;
    c.beginPath(); c.ellipse(cr.x, cr.y, cr.rx, cr.ry, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = cr.rim; c.lineWidth = 1.6; c.stroke();
  }
  c.globalAlpha = 1;

  for (let i = 0; i < damage.cracks.length; i++) {
    const ck = damage.cracks[i];
    c.strokeStyle = "#05060a";
    c.lineWidth = ck.width + 1.4;
    c.lineCap = "round"; c.lineJoin = "round";
    for (let b = 0; b < ck.branches.length; b++) {
      const pts = ck.branches[b];
      c.beginPath();
      for (let p = 0; p < pts.length; p++) {
        if (p === 0) c.moveTo(pts[p][0], pts[p][1]);
        else c.lineTo(pts[p][0], pts[p][1]);
      }
      c.stroke();
    }
    if (ck.glow) {
      c.strokeStyle = ck.glow; c.lineWidth = Math.max(1, ck.width * 0.55); c.globalAlpha = 0.7;
      for (let b = 0; b < ck.branches.length; b++) {
        const pts = ck.branches[b];
        c.beginPath();
        for (let p = 0; p < pts.length; p++) {
          if (p === 0) c.moveTo(pts[p][0], pts[p][1]);
          else c.lineTo(pts[p][0], pts[p][1]);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }

  const step = dt * 60;
  for (let i = 0; i < damage.debris.length; i++) {
    const d = damage.debris[i];
    if (!d.settled) {
      d.x += d.vx * step;
      d.y += d.vy * step;
      d.vy += 0.42 * step;
      d.rot += d.vrot * step;
      if (d.y >= GROUND_Y + 3) {
        d.y = GROUND_Y + 3;
        if (Math.abs(d.vy) > 1.8) { d.vy *= -0.32; d.vx *= 0.65; d.vrot *= 0.5; }
        else { d.vy = 0; d.vx = 0; d.vrot = 0; d.settled = true; }
      }
    }
    c.save(); c.translate(d.x, d.y); c.rotate(d.rot);
    c.fillStyle = d.color;
    c.fillRect(-d.w * 0.5, -d.h * 0.5, d.w, d.h);
    c.restore();
  }
}

export function drawStageScene(c, stageIdVal, tick, camX, targetW, targetH, groundY, flashTint = null, darkness = 0, opts = {}) {
  const st = STAGES.find((s) => s.id === stageIdVal) || STAGES[0];

  if (opts.voidAbsorbed) {
    // Deep starry void night sky replacing everything above the horizon
    const night = c.createLinearGradient(0, -SKY_PAD_TOP, 0, groundY);
    night.addColorStop(0, "#020106");
    night.addColorStop(0.55, "#060414");
    night.addColorStop(1, "#0f0a22");
    c.fillStyle = night;
    c.fillRect(-PAD_X, -SKY_PAD_TOP, targetW + PAD_X * 2, groundY + SKY_PAD_TOP + 20);

    // Crisp twinkling stars (static sky absorbed by Nyx)
    c.fillStyle = "#f8fafc";
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (s.x > targetW + PAD_X) continue;
      c.globalAlpha = (s.bright ? 0.92 : 0.48) * (0.72 + 0.28 * Math.sin(tick * 0.03 + i));
      c.fillRect(s.x - s.r * 0.5, s.y - s.r * 0.5, s.r, s.r);
    }
    c.globalAlpha = 1;

    // Keep the exact same map ground plane beneath the starry void
    const fg = c.createLinearGradient(0, groundY - 16, 0, targetH + PAD_BOT);
    fg.addColorStop(0, st.groundTop);
    fg.addColorStop(0.38, st.groundBot);
    fg.addColorStop(1, "#020203");
    c.fillStyle = fg;
    c.fillRect(-PAD_X, groundY - 16, targetW + PAD_X * 2, targetH - groundY + PAD_BOT + 16);

    // Dimmed ground texture lines matching the map
    const horizonY = groundY - 16;
    c.strokeStyle = "rgba(196, 181, 253, 0.14)";
    c.lineWidth = 1.4;
    for (let tx = -PAD_X; tx <= targetW + PAD_X; tx += 95) {
      const bx = targetW / 2 + (tx - targetW / 2) * 1.45;
      c.beginPath(); c.moveTo(tx, horizonY); c.lineTo(bx, targetH + 120); c.stroke();
    }
    [0, 18, 44, 82].forEach((dy) => {
      c.beginPath(); c.moveTo(-PAD_X, horizonY + dy); c.lineTo(targetW + PAD_X, horizonY + dy); c.stroke();
    });
    c.fillStyle = "rgba(196, 181, 253, 0.28)";
    c.fillRect(-PAD_X, horizonY, targetW + PAD_X * 2, 2);

    if (opts.stageDamage) {
      drawStageDamage(c, opts.stageDamage, opts.dt || 0.016);
    }
    if (darkness > 0.01) {
      c.fillStyle = opts.darkColor || `rgba(4, 2, 10, ${Math.min(0.84, darkness)})`;
      c.fillRect(-PAD_X, -SKY_PAD_TOP, targetW + PAD_X * 2, targetH + SKY_PAD_TOP + PAD_BOT);
    }
    if (flashTint) {
      c.fillStyle = flashTint;
      c.fillRect(-PAD_X, -SKY_PAD_TOP, targetW + PAD_X * 2, targetH + SKY_PAD_TOP + PAD_BOT);
    }
    return;
  }

  const bg = getBackdropCanvas(st, targetW, targetH, groundY);
  c.drawImage(bg, -PAD_X, -SKY_PAD_TOP);

  if (st.id === "peak" && opts.ambientGlow !== false) {
    c.save();
    c.globalAlpha = 0.18;
    for (let b = 0; b < 2; b++) {
      c.fillStyle = b === 0 ? "#34d399" : "#38bdf8";
      c.beginPath();
      c.moveTo(-180, 120 + b * 24);
      for (let x = -180; x <= targetW + 180; x += 180) {
        c.lineTo(x, 60 + b * 22 + Math.sin(x * 0.008 + tick * 0.028 + b * 2) * 20);
      }
      c.lineTo(targetW + 180, 150 + b * 24);
      c.closePath(); c.fill();
    }
    c.restore();
  }

  if (st.id === "desert") {
    drawDesertAmbience(c, tick, targetW, groundY, opts.ambientGlow !== false);
  }

  if (st.id === "forest") {
    drawForestAmbience(c, tick, targetW, groundY, opts.ambientGlow !== false);
  }

  drawPillars(
    c, st, tick, targetW, groundY,
    opts.stageDamage ? opts.stageDamage.pillarDmg : null,
    opts.ambientGlow !== false
  );

  if (opts.stageDamage) {
    drawStageDamage(c, opts.stageDamage, opts.dt || 0.016);
  }

  if (darkness > 0.01) {
    c.fillStyle = opts.darkColor || `rgba(4, 2, 10, ${Math.min(0.84, darkness)})`;
    c.fillRect(-PAD_X, -SKY_PAD_TOP, targetW + PAD_X * 2, targetH + SKY_PAD_TOP + PAD_BOT);
  }
  if (flashTint) {
    c.fillStyle = flashTint;
    c.fillRect(-PAD_X, -SKY_PAD_TOP, targetW + PAD_X * 2, targetH + SKY_PAD_TOP + PAD_BOT);
  }
}

export function drawWeather(c, stageIdVal, tick, targetW, groundY, maxCount = 26, voidAbsorbed = false) {
  if (voidAbsorbed) return;
  const st = STAGES.find((s) => s.id === stageIdVal) || STAGES[0];
  const n = Math.min(maxCount, weatherParts.length);
  if (n <= 0) return;

  if (st.weather === "ash") { c.fillStyle = "#fb7185"; c.globalAlpha = 0.5; }
  else if (st.weather === "snow") { c.fillStyle = "#e0f2fe"; c.globalAlpha = 0.68; }
  else if (st.weather === "sand") { c.fillStyle = "#fde68a"; c.globalAlpha = 0.42; }
  else if (st.weather === "leaves") { c.fillStyle = "#a3e635"; c.globalAlpha = 0.72; }
  else { c.fillStyle = "#fde68a"; c.globalAlpha = 0.28; }

  for (let i = 0; i < n; i++) {
    const wp = weatherParts[i];
    if (st.weather === "ash") {
      wp.x += Math.sin(tick * 0.025 + wp.ph) * 0.9;
      wp.y -= wp.vy * 0.72;
      if (wp.y < -30) { wp.y = groundY + 28; wp.x = Math.random() * targetW; }
      const sz = wp.r * 1.7;
      c.fillRect(wp.x, wp.y, sz, sz);
    } else if (st.weather === "snow") {
      wp.x -= wp.vy * 0.85;
      wp.y += wp.vy * 1.15;
      if (wp.y > groundY + 28) { wp.y = -28; wp.x = Math.random() * targetW; }
      const sz = wp.r * 1.7;
      c.fillRect(wp.x, wp.y, sz, sz);
    } else if (st.weather === "sand") {
      wp.x += wp.vy * 2.45 + 0.8;
      wp.y += Math.sin(tick * 0.04 + wp.ph) * 0.45 + 0.15;
      if (wp.x > targetW + 60) { wp.x = -60; wp.y = Math.random() * (groundY - 20); }
      if (wp.y > groundY + 12) wp.y = Math.random() * (groundY - 60);
      c.fillRect(wp.x, wp.y, wp.r * 3.8, Math.max(1.2, wp.r * 0.85));
    } else if (st.weather === "leaves") {
      wp.x += Math.sin(tick * 0.03 + wp.ph) * 1.45 - 0.3;
      wp.y += wp.vy * 0.52;
      wp.rot += 0.035;
      if (wp.y > groundY + 22) { wp.y = -28; wp.x = Math.random() * targetW; }
      if (wp.x < -60) wp.x = targetW + 40;
      c.save();
      c.translate(wp.x, wp.y);
      c.rotate(wp.rot);
      c.fillStyle = i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#84cc16" : "#4ade80";
      c.beginPath();
      c.ellipse(0, 0, wp.r * 2.3, wp.r * 0.95, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    } else {
      wp.x += wp.vx;
      wp.y += wp.vy * 0.35;
      if (wp.y > groundY + 20) { wp.y = -20; wp.x = Math.random() * targetW; }
      const sz = wp.r * 1.7;
      c.fillRect(wp.x, wp.y, sz, sz);
    }
  }
  c.globalAlpha = 1;
}