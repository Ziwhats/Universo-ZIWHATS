// ============================================================================
// A-Z · LABORATORIO EN PIXEL ART (salas de Rondas y de Supervivencia)
// ----------------------------------------------------------------------------
// Las dos salas usan la misma escena: fondo, cápsulas, líquido, burbujas y personajes.
//   --p  -> tamaño en pantalla de 1 píxel del dibujo (lo usa también az_lab.css)
//   Diseño base: 640 x 360. En celular se reacomoda (data-fit = "wide" | "low" | "tall").
// Los personajes están en img/personajes.png: 6 cuadros de 60 x 152.
// ============================================================================

const C = {
  void: "#030805", bg: "#07140c", d1: "#0c2414", d2: "#13391e", g1: "#1c5a2b",
  g2: "#2a8a3a", g3: "#45c44a", hi: "#7df05a", hi2: "#c8ff9a", white: "#f1ffdc"
};
const RAMP = [C.void, C.bg, C.d1, C.d2, C.g1, C.g2, C.g3, C.hi];
const RGB = RAMP.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
export const PIXEL_FONT = "ZIWHATS Pixel";

// Trajes de las rondas y personajes de Supervivencia, en el orden de la hoja
export const SUITS = ["Químico", "Buzo", "Astronauta", "Minero"];
export const SPRITE_OF = { gabo: 4, jose: 5 };
const SP_W = 60, SP_H = 152;
const SHEET_URL = new URL("../img/personajes.png?v=20270101a", import.meta.url).href;
const sheet = new Image();
sheet.src = SHEET_URL;
const sheetReady = () => sheet.complete && sheet.naturalWidth > 0;

const GLASS_W = 68, GLASS_H = 214, GAP = 84; // cristal y separación entre cápsulas
const CAP_H = 268;                            // de la tapa a la base
const LIGHT_STEPS = 12;

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  g.imageSmoothingEnabled = false;
  return [c, g];
}
// Pinta una función de nivel (0..7) con tramado de 4x4
function dither(w, h, level) {
  const [c, g] = makeCanvas(w, h), img = g.createImageData(w, h), d = img.data;
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      const k = RGB[Math.max(0, Math.min(7, Math.floor(level(x, y) + bayer(x, y))))];
      d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return [c, g];
}

const liquidCache = [], spriteCache = new Map();
function liquid(step) {
  if (!liquidCache[step]) {
    const l = step / LIGHT_STEPS;
    liquidCache[step] = dither(GLASS_W - 2, GLASS_H - 2, (x, y) => {
      const ex = Math.abs(x - (GLASS_W - 3) / 2) / (GLASS_W / 2), ends = Math.abs(y - GLASS_H / 2) / (GLASS_H / 2);
      const t = 5.35 + 1.25 * ends * ends - 1.4 * ex ** 2.2 * (1.05 - 0.35 * ends);
      return t * (0.18 + 0.82 * l);
    })[0];
  }
  return liquidCache[step];
}
function spriteAt(idx, step) {
  const key = idx * 100 + step;
  let c = spriteCache.get(key);
  if (!c) {
    const [cv, g] = makeCanvas(SP_W, SP_H);
    g.drawImage(sheet, idx * SP_W, 0, SP_W, SP_H, 0, 0, SP_W, SP_H);
    if (step < LIGHT_STEPS) {
      g.globalCompositeOperation = "source-atop";
      g.globalAlpha = (1 - step / LIGHT_STEPS) * 0.86;
      g.fillStyle = C.bg;
      g.fillRect(0, 0, SP_W, SP_H);
    }
    spriteCache.set(key, c = cv);
  }
  return c;
}

// Cara recortada para listas y ruleta
export function faceStyle(idx) {
  return `background-image:url("${SHEET_URL}");background-position:calc(var(--p) * ${-(idx * SP_W + 20)}) calc(var(--p) * ${idx > 3 ? -18 : -12})`;
}

// Ruleta dibujada a nivel de píxel: las caras quedan siempre derechas
export function drawWheel(canvas, angleDeg, done) {
  const S = 152, r = 70, c = S / 2;
  if (canvas.width !== S) { canvas.width = canvas.height = S; }
  const g = canvas.getContext("2d"), img = g.createImageData(S, S), d = img.data;
  const rot = angleDeg * Math.PI / 180, two = Math.PI * 2;
  const put = (i, k) => { const v = typeof k === "number" ? RGB[k] : k; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; };
  const light = [200, 255, 154];
  const under = (Math.floor((((-rot % two) + two) % two) / (Math.PI / 4))) % 8; // casillero bajo la flecha
  for (let y = 0, i = 0; y < S; y++) {
    for (let x = 0; x < S; x++, i += 4) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, q = Math.hypot(dx, dy);
      if (q > r + 3) continue;
      if (q > r + 1) { put(i, done ? light : 6); continue; }
      if (q > r - 1) { put(i, 0); continue; }
      if (q < 7) { put(i, q < 5 ? 6 : 0); continue; }
      const a = ((Math.atan2(dx, -dy) - rot) % two + two) % two, seg = Math.floor(a / (Math.PI / 4)) % 8;
      const edge = Math.abs(a / (Math.PI / 4) - Math.round(a / (Math.PI / 4))) * q * (Math.PI / 4) < 0.7;
      if (edge) put(i, 0);
      else if (done && seg === under) put(i, 5);
      else put(i, Math.floor((seg % 2 ? 4 : 2) + q / r * 0.7 + bayer(x, y)));
    }
  }
  g.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = false;
  if (sheetReady()) {
    for (let s = 0; s < 8; s++) {
      const a = rot + (s + 0.5) * Math.PI / 4, idx = s % 2 ? SPRITE_OF.jose : SPRITE_OF.gabo;
      const x = Math.round(c + Math.sin(a) * 48 - 15), y = Math.round(c - Math.cos(a) * 48 - 17);
      g.drawImage(sheet, idx * SP_W + 15, 4, 31, 35, x, y, 31, 35);
    }
  }
  // Flecha
  for (let k = 0; k < 8; k++) { g.fillStyle = C.void; g.fillRect(c - 9 + k, k, 18 - k * 2, 2); g.fillStyle = C.white; g.fillRect(c - 7 + k, k, 14 - k * 2, 1); }
}

export class LabScene {
  // hooks: { onPick(id), onArrow(dir, pod) }
  constructor(root, hooks = {}) {
    this.root = root;
    this.hooks = hooks;
    this.canvas = root.querySelector("[data-scene]");
    this.center = root.querySelector("[data-center]");
    this.layer = root.querySelector("[data-pods]");
    this.ctx = this.canvas.getContext("2d");
    this.key = "";
    this.domKey = "";
    this.bubbles = Array.from({ length: 44 }, (_, i) => ({
      pod: i % 4, x: 6 + Math.random() * (GLASS_W - 16), y: Math.random() * GLASS_H,
      size: [1, 1, 3, 4, 4, 5][i % 6], spd: 7 + Math.random() * 12, sway: Math.random() * 6, front: i % 6 > 1 && i % 3 === 0
    }));
    const refit = () => { this.key = ""; this.fit(); };
    window.addEventListener("resize", refit);
    if (document.fonts && document.fonts.load) document.fonts.load(`10px "${PIXEL_FONT}"`).then(refit, () => {});
    this.layer.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.arrow) { if (this.hooks.onArrow) this.hooks.onArrow(Number(b.dataset.arrow), Number(b.dataset.pod)); }
      else if (this.hooks.onPick) this.hooks.onPick(b.dataset.pick);
    });
    this.fit();
  }

  fit() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const tall = vw / vh < 0.85, low = !tall && Math.min(vw / 640, vh / 360) < 1.33;
    const p = tall ? Math.max(1.2, Math.min(vw / 244, vh / 470)) : low ? Math.max(1.2, Math.min(vw / 520, vh / 236)) : Math.min(vw / 640, vh / 360);
    this.p = p;
    this.root.style.setProperty("--p", `${p}px`);
    this.root.dataset.fit = tall ? "tall" : low ? "low" : "wide";
  }

  layout(n) {
    const rw = this.root.clientWidth, rh = this.root.clientHeight;
    if (!rw || !rh) return false;
    const cinema = this.root.classList.contains("cinematic");
    const base = this.root.getBoundingClientRect(), r = this.center.getBoundingClientRect();
    const box = cinema ? { x: 0, y: 0, w: rw, h: rh } : { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    const key = [n, rw, rh, cinema, Math.round(box.x), Math.round(box.y), Math.round(box.w), Math.round(box.h), this.p.toFixed(3)].join();
    if (key === this.key) return true;
    this.key = key;
    this.domKey = "";
    const fitS = Math.min(box.w / (n * GAP + 2), box.h / (CAP_H + 6));
    const s = this.s = cinema ? Math.min(fitS, this.p * 1.35) : Math.min(this.p, fitS);
    const W = this.W = Math.ceil(rw / s), H = this.H = Math.ceil(rh / s);
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const k = this.k = Math.max(1, Math.min(4, Math.ceil(s * dpr - 0.02)));
    this.canvas.width = W * k; this.canvas.height = H * k;
    this.canvas.style.width = `${W * s}px`; this.canvas.style.height = `${H * s}px`;
    this.ctx.imageSmoothingEnabled = false;
    [this.lo, this.g] = makeCanvas(W, H);
    this.foot = Math.round((box.y + (box.h + CAP_H * s) / 2) / s - (box.h / s > CAP_H + 12 ? 8 : 0));
    this.top = this.foot - CAP_H;
    const cx = (box.x + box.w / 2) / s, x0 = Math.round(cx - (n * GAP - (GAP - GLASS_W)) / 2);
    this.xs = Array.from({ length: n }, (_, i) => x0 + i * GAP);
    this.bgKey = "";
    return true;
  }

  // Fondo: pared de losas, resplandor de cada cápsula y piso. Se recalcula solo si cambia la luz
  background(lights) {
    const key = lights.map((l) => Math.round(l * 4)).join();
    if (key === this.bgKey) return;
    this.bgKey = key;
    const { W, H, xs } = this, floor = this.foot - 45, gy = this.foot - 239, mid = W >> 1;
    const glow = (x, y) => {
      let v = 0;
      for (let i = 0; i < xs.length; i++) {
        if (lights[i] < 0.1) continue;
        const dx = Math.max(xs[i] - x, x - xs[i] - GLASS_W, 0), dy = Math.max(gy - y, y - this.foot, 0);
        v = Math.max(v, (1 - Math.hypot(dx, dy * 1.2) / 78) * 1.9 * Math.min(1, lights[i] * 1.1));
      }
      return v;
    };
    const [c, g] = dither(W, H, (x, y) => {
      const v = glow(x, y);
      if (y > floor) {
        const t = (y - floor) / (H - floor + 1), row = (y - floor) % 7 === 0 && t > 0.25;
        return 0.35 + Math.min(0.75, t * 1.5) + v * 0.75 - (row ? 0.5 : 0);
      }
      const tx = ((x - mid) % 40 + 40) % 40, ty = ((y - floor) % 53 + 53) % 53;
      if (tx < 2 || ty < 2) return v > 1.2 ? 1 : 0;
      if (ty === 2 || tx === 2) return 1 + v * 0.8 + ((x + y) & 1 ? 0.5 : 0);
      return 1 + v;
    });
    g.fillStyle = C.g1; g.fillRect(0, floor, W, 1);
    g.fillStyle = C.void; g.fillRect(0, 0, W, 8);
    g.fillStyle = C.d1; g.fillRect(0, 8, W, 1);
    // Líneas del piso en perspectiva
    g.fillStyle = C.void;
    for (let i = -9; i <= 9; i++) {
      for (let y = floor + 26; y < H; y++) g.fillRect(Math.round(mid + i * (34 + (y - floor) * 0.9)), y, 1, 1);
    }
    // Ductos del techo a cada tapa
    xs.forEach((x, i) => {
      const a = x + 14, w = 40, h = this.top + 8;
      if (h <= 0) return;
      g.fillStyle = C.bg; g.fillRect(a, 0, w, h);
      g.fillStyle = C.d1; g.fillRect(a + 2, 0, 3, h); g.fillRect(a + w - 5, 0, 3, h);
      g.fillStyle = C.void; g.fillRect(a, 0, 1, h); g.fillRect(a + w - 1, 0, 1, h); g.fillRect(a + 19, 0, 1, h);
    });
    this.bg = c;
  }

  box(x, y, w, h, line, corner, fill = C.bg) {
    const g = this.g;
    g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2);
    g.fillStyle = line;
    g.fillRect(x + 4, y, w - 8, 1); g.fillRect(x + 4, y + h - 1, w - 8, 1);
    g.fillRect(x, y + 4, 1, h - 8); g.fillRect(x + w - 1, y + 4, 1, h - 8);
    g.fillStyle = corner;
    [[x + 1, y + 1], [x + w - 3, y + 1], [x + 1, y + h - 3], [x + w - 3, y + h - 3]].forEach(([a, b]) => g.fillRect(a, b, 2, 2));
    g.fillStyle = C.d2; g.fillRect(x + 5, y + 2, w - 10, 1);
  }
  text(str, cx, base, color) {
    const g = this.g, w = str.length * 6 - 1;
    g.font = `10px "${PIXEL_FONT}", monospace`;
    g.fillStyle = color;
    g.fillText(str, Math.round(cx - w / 2), base);
  }
  ring(x, y, size) {
    const g = this.g;
    if (size === 1) { g.fillStyle = C.hi; g.fillRect(x, y, 2, 2); return; }
    const s = size, c = size > 3 ? C.hi2 : C.hi;
    g.fillStyle = c;
    g.fillRect(x + 1, y, s - 2, 1); g.fillRect(x + 1, y + s - 1, s - 2, 1);
    g.fillRect(x, y + 1, 1, s - 2); g.fillRect(x + s - 1, y + 1, 1, s - 2);
    g.fillStyle = C.white; g.fillRect(x + 1, y + 1, 1, 1);
  }

  capsule(i, pod, t) {
    const g = this.g, foot = this.foot;
    const shake = pod.slam > 0.05 ? Math.round((Math.random() - 0.5) * 3 * pod.slam) : 0;
    const x = this.xs[i] + shake, gy = foot - 240, lv = pod.light, step = Math.round(lv * LIGHT_STEPS);
    const on = lv > 0.45, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, b, w, h); };
    const edge = on ? C.g2 : C.g1;
    // Tapa
    const T = gy - 27;
    [24, 30, 36, 42].forEach((a) => { R(C.g1, a, T + 1, 1, 4); R(C.void, a + 1, T + 1, 2, 4); });
    R(C.d1, 15, T + 5, 38, 5); R(edge, 15, T + 5, 38, 1); R(C.g1, 15, T + 6, 2, 4); R(C.bg, 50, T + 6, 3, 4);
    [25, 32, 39].forEach((a) => R(pod.ready ? C.white : on ? C.g2 : C.d2, a, T + 7, 4, 1));
    R(C.d1, 6, T + 9, 56, 6); R(edge, 6, T + 9, 56, 1); R(C.g1, 8, T + 10, 3, 5); R(C.bg, 58, T + 10, 4, 5);
    R(C.d1, -1, T + 15, 71, 15); R(edge, -3, T + 15, 75, 1); R(C.g1, -1, T + 16, 3, 14); R(C.bg, 67, T + 16, 3, 14); R(C.g1, 70, T + 16, 1, 14);
    // Líquido
    const Y = gy + 3;
    R(C.void, -1, gy + 1, GLASS_W + 2, GLASS_H + 2);
    g.drawImage(liquid(step), x + 1, Y);
    R(on ? C.hi2 : C.g1, -1, gy, 70, 2);
    R(on ? C.white : C.g1, 3, gy + 2, 62, 1);
    const draw = (front) => {
      if (lv < 0.2) return;
      this.bubbles.forEach((b) => {
        if (b.pod !== i % 4 || b.front !== front) return;
        const by = Y + GLASS_H - 12 - ((b.y + t * b.spd) % (GLASS_H - 22));
        this.ring(Math.round(x + b.x + Math.sin(t * 1.3 + b.sway) * 2), Math.round(by), b.size);
      });
    };
    draw(false);
    if (pod.sprite != null && sheetReady()) {
      const bob = Math.round(Math.sin(t * 1.5 + i * 1.7) * 2.4);
      const dim = pod.ghost ? Math.min(step, 4) : Math.max(0, Math.min(LIGHT_STEPS, step));
      g.drawImage(spriteAt(pod.sprite, dim), x + 4, Y + 20 + bob);
    }
    draw(true);
    // Golpes al cristal
    (pod.rings || []).forEach((rg) => {
      if (rg.life < 0.05) return;
      g.fillStyle = C.white;
      const n = Math.max(12, Math.round(rg.r * 3));
      for (let a = 0; a < n; a += 2) {
        const px = Math.round(x + 34 + Math.cos(a / n * 6.283) * rg.r), py = Math.round(Y + 82 + Math.sin(a / n * 6.283) * rg.r);
        if (px > x + 1 && px < x + GLASS_W - 2) g.fillRect(px, py, 1, 1);
      }
    });
    // Cristal
    R(on ? C.hi2 : C.g1, 0, gy + 2, 1, GLASS_H); R(on ? C.hi : C.g1, GLASS_W - 1, gy + 2, 1, GLASS_H);
    R(on ? C.hi2 : C.g1, 3, gy + 5, 2, GLASS_H - 28); R(on ? C.hi2 : C.g1, GLASS_W - 4, gy + 7, 1, 110);
    R(on ? C.white : C.g1, 1, gy + GLASS_H + 1, GLASS_W - 2, 1);
    // Placa y nombre
    const mine = pod.me && on;
    this.box(x + 10, gy - 17, 48, 15, mine ? C.hi2 : on ? C.g3 : C.g1, mine ? C.hi2 : on ? C.g3 : C.g1);
    this.text(pod.plate, x + 34, gy - 6, mine ? C.white : on ? C.hi2 : C.g2);
    // Base
    const B = gy + GLASS_H + 2;
    R(C.d1, 0, B, 69, 6); R(edge, 0, B, 69, 1); R(C.g1, 1, B + 1, 3, 5); R(C.bg, 65, B + 1, 4, 5);
    R(C.d1, -6, B + 5, 80, 10); R(edge, -6, B + 5, 80, 1); R(C.g1, -5, B + 6, 3, 9); R(C.bg, 70, B + 6, 4, 9);
    R(C.d1, -8, B + 15, 84, 9); R(edge, -8, B + 15, 84, 1); R(C.g1, -7, B + 16, 3, 8); R(C.bg, 72, B + 16, 4, 8);
    R(C.void, -9, B + 23, 86, 2);
    if (pod.name) {
      const name = pod.name.length > 13 ? `${pod.name.slice(0, 12)}…` : pod.name, w = name.length * 6 + 9;
      this.box(Math.round(x + 34 - w / 2), gy + 197, w, 13, pod.me ? C.white : C.bg, pod.me ? C.white : C.g3);
      this.text(name, x + 34, gy + 207, pod.me ? C.white : C.hi2);
    }
    // Monitor de la base
    R(C.void, 17, B + 6, 34, 17); R(C.g1, 18, B + 7, 32, 15); R(C.bg, 19, B + 8, 30, 13);
    if (pod.ready) this.text("OK", x + 34, B + 18, C.white);
    else if (pod.sprite != null && on) {
      const head = Math.floor((t * 16 + i * 9) % 44);
      for (let a = 0; a < 28; a++) {
        const q = a % 14, beat = q === 2 ? -6 : q === 3 ? -3 : q === 4 ? 5 : 0;
        if (a > head || a < head - 26) continue;
        R(C.hi, 20 + a, B + 14 + Math.min(0, beat), 1, Math.abs(beat) + 1);
      }
    }
    if (pod.arrows) {
      for (let k = 0; k < 5; k++) { R(C.hi, 5 + k, B + 14 - k, 1, k * 2 + 1); R(C.hi, 63 - k, B + 14 - k, 1, k * 2 + 1); }
    }
  }

  // Botones reales (invisibles) encima del dibujo: clic, teclado y lectores de pantalla
  syncDom(pods) {
    const key = pods.map((p) => `${p.pick || ""}|${p.arrows ? 1 : 0}|${p.label || ""}|${p.me ? 1 : 0}`).join("/");
    if (key === this.domKey) return;
    this.domKey = key;
    const hadFocus = this.layer.contains(document.activeElement) ? document.activeElement.dataset : null;
    this.layer.textContent = "";
    const add = (x, y, w, h, label, data) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.title = label;
      Object.assign(b.dataset, data);
      Object.assign(b.style, { left: `${x * this.s}px`, top: `${y * this.s}px`, width: `${w * this.s}px`, height: `${h * this.s}px` });
      this.layer.appendChild(b);
      if (hadFocus && hadFocus.arrow === data.arrow && hadFocus.pick === data.pick) b.focus({ preventScroll: true });
    };
    pods.forEach((p, i) => {
      const x = this.xs[i], y = this.foot - 28;
      if (p.pick) { add(x - 2, this.top, GLASS_W + 4, CAP_H - 30, p.label, { pick: p.pick }); this.layer.lastChild.setAttribute("aria-pressed", String(!!p.me)); }
      if (p.arrows) {
        add(x - 7, y, 23, 26, `${p.arrowLabel || "Traje"} anterior`, { arrow: "-1", pod: String(i) });
        add(x + 52, y, 23, 26, `${p.arrowLabel || "Traje"} siguiente`, { arrow: "1", pod: String(i) });
      }
    });
  }

  // pods: [{ sprite, plate, name, me, ready, light, arrows, pick, label, ghost, slam, rings }]
  draw(t, pods, overhead = 1) {
    if (!pods.length || !this.layout(pods.length)) return;
    this.background(pods.map((p) => p.light * overhead));
    this.syncDom(pods);
    this.g.drawImage(this.bg, 0, 0);
    pods.forEach((p, i) => this.capsule(i, p, t));
    if (overhead < 1) { this.g.globalAlpha = 1 - overhead; this.g.fillStyle = "#000"; this.g.fillRect(0, 0, this.W, this.H); this.g.globalAlpha = 1; }
    this.ctx.drawImage(this.lo, 0, 0, this.W * this.k, this.H * this.k);
  }
}
