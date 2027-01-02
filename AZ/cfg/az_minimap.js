// A-Z · Minimapa y mapa grande de Miraflores, dibujados con los mismos datos del GeoJSON que el juego.

import { AREAS, ENTERABLES, ROADS, SEA, SOLIDS, WORLD_H, WORLD_W, toWorld } from "./az_geo.js?v=20270102a";

const COLORS = { land: "#141b22", sea: "#12344f", park: "#2f4a36", plaza: "#3b4650", road: "#64748b", main: "#8796a8", walk: "#7a5548", solid: "#26303a", house: "#4a5d70" };
const corners = (e) => [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]].map(([x, y]) => toWorld(e.o, x, y));

// Dibuja la ciudad. s = píxeles de mapa por píxel de mundo; (ox, oy) = esquina del mundo; w, h en píxeles de mapa
function drawCity(g, s, ox, oy, w, h) {
  const seen = (b) => b.x1 > ox && b.x0 < ox + w / s && b.y1 > oy && b.y0 < oy + h / s;
  const poly = (pts) => { pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath(); };
  const fill = (color, shapes) => { g.beginPath(); shapes.forEach(poly); g.fillStyle = color; g.fill(); };
  g.save();
  g.fillStyle = "#0a0f14"; g.fillRect(0, 0, w, h);
  g.scale(s, s); g.translate(-ox, -oy);
  g.beginPath(); g.rect(0, 0, WORLD_W, WORLD_H); g.clip();
  g.fillStyle = COLORS.land; g.fillRect(0, 0, WORLD_W, WORLD_H);
  fill(COLORS.sea, [SEA]);
  const areas = AREAS.filter((a) => seen(a.bb));
  fill(COLORS.plaza, areas.filter((a) => a.type === "plaza").map((a) => a.pts));
  fill(COLORS.park, areas.filter((a) => a.type === "park").map((a) => a.pts));
  fill(COLORS.solid, SOLIDS.filter((b) => seen(b.bb)).map((b) => b.pts));
  fill(COLORS.house, ENTERABLES.filter((e) => seen(e.bb)).map(corners));
  g.lineCap = g.lineJoin = "round";
  ROADS.filter((r) => seen(r.bb)).forEach((r) => {
    g.beginPath(); r.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.strokeStyle = r.ped ? COLORS.walk : r.type === "residential" ? COLORS.road : COLORS.main;
    g.lineWidth = Math.max(r.half * 1.7, 1.6 / s); g.stroke();
  });
  g.restore();
}

// Símbolos: kind = "goal" | "station" | "item" | "mate"
function drawMarker(g, kind, x, y, k, color) {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.lineWidth = 2; g.strokeStyle = "#090d14";
  g.beginPath();
  if (kind === "goal") { g.moveTo(0, -8); g.lineTo(7, 0); g.lineTo(0, 8); g.lineTo(-7, 0); g.closePath(); g.fillStyle = "#facc15"; }
  else if (kind === "station") { g.rect(-5, -5, 10, 10); g.fillStyle = "#60a5fa"; }
  else if (kind === "item") { g.arc(0, 0, 4, 0, 7); g.fillStyle = "#fb923c"; }
  else { g.arc(0, 0, 5.5, 0, 7); g.fillStyle = color || "#4ade80"; }
  g.fill(); g.stroke(); g.restore();
}
function drawPlayer(g, x, y, angle, k) {
  g.save(); g.translate(x, y); g.rotate(angle); g.scale(k, k);
  g.beginPath(); g.moveTo(10, 0); g.lineTo(-7, -7); g.lineTo(-3, 0); g.lineTo(-7, 7); g.closePath();
  g.fillStyle = "#f8fafc"; g.strokeStyle = "#090d14"; g.lineWidth = 2; g.fill(); g.stroke(); g.restore();
}

const BASE = 1 / 16, MINI_SCALE = 1 / 11; // el minimapa muestra unos 115 m alrededor
export class Minimap {
  // getView() -> { x, y, angle, markers: [{ kind, x, y, color }] }
  constructor({ mini, canvas, getView }) {
    this.mini = mini; this.canvas = canvas; this.getView = getView;
    this.base = null; this.open = false; this.view = { x: 0, y: 0, s: 1 / 20 };
    this.pointers = new Map(); this.next = 0;
    this.bind();
  }
  city() {
    if (this.base) return this.base;
    const c = document.createElement("canvas");
    c.width = Math.ceil(WORLD_W * BASE); c.height = Math.ceil(WORLD_H * BASE);
    drawCity(c.getContext("2d"), BASE, 0, 0, c.width, c.height);
    return (this.base = c);
  }
  // Se llama en cada cuadro: repinta a lo más 15 veces por segundo
  tick(now) {
    if (now < this.next) return;
    this.next = now + 66;
    if (this.open) this.drawFull(); else this.drawMini();
  }
  drawMini() {
    const g = this.mini.getContext("2d"), n = this.mini.width, k = n / 160, s = MINI_SCALE * k, v = this.getView(), half = n / 2;
    g.fillStyle = "#0a0f14"; g.fillRect(0, 0, n, n);
    g.imageSmoothingEnabled = true;
    const span = n / s * BASE;
    g.drawImage(this.city(), v.x * BASE - span / 2, v.y * BASE - span / 2, span, span, 0, 0, n, n);
    v.markers.forEach((m) => {
      let dx = (m.x - v.x) * s, dy = (m.y - v.y) * s;
      const d = Math.hypot(dx, dy), max = half - 11 * k;
      if (d > max) { if (m.kind !== "goal" && m.kind !== "mate") return; dx *= max / d; dy *= max / d; } // objetivo y compañero se pegan al borde
      drawMarker(g, m.kind, half + dx, half + dy, k, m.color);
    });
    drawPlayer(g, half, half, v.angle, k);
  }
  show(open) {
    this.open = open;
    this.pointers.clear();
    if (!open) return;
    const v = this.getView(), goal = v.markers.find((m) => m.kind === "goal");
    this.resize();
    // Encuadra al jugador y su objetivo
    const x = goal ? (v.x + goal.x) / 2 : v.x, y = goal ? (v.y + goal.y) / 2 : v.y;
    const need = goal ? Math.max(Math.abs(goal.x - v.x) / this.canvas.width, Math.abs(goal.y - v.y) / this.canvas.height) * 1.5 : 0;
    this.view = { x, y, s: this.clampScale(need ? Math.min(1 / need, this.dpr / 9) : this.dpr / 12) };
    this.drawFull();
  }
  resize() {
    const r = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.round(r.width * this.dpr)); this.canvas.height = Math.max(1, Math.round(r.height * this.dpr));
  }
  clampScale(s) { return Math.max(Math.min(this.canvas.width / WORLD_W, this.canvas.height / WORLD_H), Math.min(this.dpr / 4, s)); }
  zoom(f, px = this.canvas.width / 2, py = this.canvas.height / 2) {
    const v = this.view, s = this.clampScale(v.s * f), dx = px - this.canvas.width / 2, dy = py - this.canvas.height / 2;
    v.x += dx / v.s - dx / s; v.y += dy / v.s - dy / s; v.s = s;
    this.pan(0, 0);
  }
  pan(dx, dy) {
    const v = this.view;
    v.x = Math.max(0, Math.min(WORLD_W, v.x - dx / v.s)); v.y = Math.max(0, Math.min(WORLD_H, v.y - dy / v.s));
    this.drawFull();
  }
  drawFull() {
    const g = this.canvas.getContext("2d"), w = this.canvas.width, h = this.canvas.height, { x, y, s } = this.view, k = this.dpr * 1.15;
    const ox = x - w / 2 / s, oy = y - h / 2 / s, sx = (a) => (a - ox) * s, sy = (a) => (a - oy) * s;
    drawCity(g, s, ox, oy, w, h);
    // Nombres: los parques siempre; las calles cuando hay espacio
    g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 3 * this.dpr; g.strokeStyle = "#0a0f14";
    const placed = [];
    const label = (text, a, b, size, color) => {
      const px = sx(a), py = sy(b);
      if (px < 0 || py < 0 || px > w || py > h) return;
      g.font = `700 ${size * this.dpr}px "Chakra Petch", monospace`;
      const half = g.measureText(text).width / 2 + 4, tall = size * this.dpr * 0.8;
      if (placed.some((q) => q[4] === text && Math.hypot(q[0] - px, q[1] - py) < 460 * this.dpr)) return; // no repetir la misma calle cerca
      if (placed.some((q) => Math.abs(q[0] - px) < q[2] + half && Math.abs(q[1] - py) < q[3] + tall)) return;
      placed.push([px, py, half, tall, text]);
      g.strokeText(text, px, py); g.fillStyle = color; g.fillText(text, px, py);
    };
    const v = this.getView();
    AREAS.forEach((a) => { if (a.type === "park" && a.name && a.size > 4e5) label(a.name.replace("Franciso", "Francisco").replace(/^Ovalo/, "Óvalo"), a.cx, a.cy, 12, "#bbf7d0"); });
    const wide = s / this.dpr;
    ROADS.forEach((r) => {
      if (!r.name || (wide < 1 / 13 && r.type === "residential") || (wide < 1 / 24 && r.type !== "primary" && r.type !== "secondary")) return;
      const m = r.pts[r.pts.length >> 1], q = r.pts[(r.pts.length >> 1) - 1] || m;
      label(r.name.replace(/^Avenida/, "Av."), (m.x + q.x) / 2, (m.y + q.y) / 2, 11, "#e2e8f0");
    });
    v.markers.forEach((m) => drawMarker(g, m.kind, sx(m.x), sy(m.y), k, m.color));
    drawPlayer(g, sx(v.x), sy(v.y), v.angle, k * 1.15);
  }
  bind() {
    const c = this.canvas, at = (e) => { const r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * this.dpr, y: (e.clientY - r.top) * this.dpr }; };
    c.addEventListener("pointerdown", (e) => { this.pointers.set(e.pointerId, at(e)); try { c.setPointerCapture(e.pointerId); } catch {} });
    c.addEventListener("pointermove", (e) => {
      const old = this.pointers.get(e.pointerId);
      if (!old) return;
      const p = at(e);
      if (this.pointers.size === 1) this.pan(p.x - old.x, p.y - old.y);
      else { // pellizco con dos dedos
        const other = [...this.pointers.entries()].find(([id]) => id !== e.pointerId)[1];
        this.zoom(Math.hypot(p.x - other.x, p.y - other.y) / Math.max(1, Math.hypot(old.x - other.x, old.y - other.y)), (p.x + other.x) / 2, (p.y + other.y) / 2);
      }
      this.pointers.set(e.pointerId, p);
    });
    ["pointerup", "pointercancel"].forEach((t) => c.addEventListener(t, (e) => this.pointers.delete(e.pointerId)));
    c.addEventListener("wheel", (e) => { e.preventDefault(); const p = at(e); this.zoom(e.deltaY < 0 ? 1.25 : 0.8, p.x, p.y); }, { passive: false });
    window.addEventListener("resize", () => { if (this.open) { this.resize(); this.zoom(1); } });
  }
}
