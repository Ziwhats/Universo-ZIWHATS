// ============================================================================
// A-Z · PANTALLAS DE ESTÁTICA (menú de inicio + pantalla de carga)
// ----------------------------------------------------------------------------
// Televisor viejo con estática verdosa, manos que se apoyan del otro lado del
// vidrio y texto dibujado como sombra dentro de la señal (WebGL).
//
// Se activa solo: cada pantalla con [data-tv] se anima mientras no tenga .hidden.
//   data-s       -> el texto del elemento se dibuja como sombra
//   data-label   -> dibuja este texto en lugar del contenido (p. ej. iconos)
//   data-item    -> opción navegable (mouse, táctil, flechas o W/S); aria-disabled la atenúa
//   data-back    -> opción que se activa con Escape
//   data-cursor  -> línea con ">" y cursor parpadeante fijo
//   data-bar     -> barra de progreso (usa el ancho en % de su primer hijo, o el valor de su <input range>)
//   data-key     -> dibuja el texto entre corchetes, como una tecla
//   data-check   -> casilla "[X]" cuando el elemento tiene la clase .active
//   data-item-for-> texto de una opción cuyo control es otro elemento (id)
//   data-scroll  -> lista con desplazamiento: lo que queda fuera no se dibuja
// Sin WebGL, queda el mismo diseño en HTML sobre fondo plano.
// ============================================================================

const FRAG = `
precision highp float;
uniform sampler2D T,H;      // T: texto (r nítido, g halo)   H: manos (alfa)
uniform vec2 R; uniform float t,k,g;   // k: densidad de píxel, g: glitch
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y), u=p/R;
  float fr=mod(floor(t*24.),997.);
  // desgarro horizontal de la señal
  float row=floor(p.y/(7.*k));
  float tear=step(1.-g*.45,h(vec2(row,fr)))*(h(vec2(row+9.,fr))-.5)*.09*g;
  float wob=sin(u.y*9.+t*.8)*.0006;
  // grano: celdas anchas como líneas de barrido
  vec2 c=floor(p/(vec2(4.,2.)*k));
  float n=h(c+fr*vec2(17.,31.)), n2=h(floor(c/vec2(5.,1.))+fr*vec2(13.,7.));
  float grain=n*.72+n2*.28;
  // manchas lentas, como moho detrás del vidrio
  vec2 a=vec2(u.x*R.x/R.y,u.y);
  float mold=v(a*2.6+vec2(t*.05,-t*.03))*.6+v(a*6.+vec2(-t*.07,t*.04)+4.)*.4;
  float bar=smoothstep(.16,0.,abs(fract(u.y-t*.045)-.5));
  float vig=1.-smoothstep(.3,1.05,length((u-.5)*vec2(1.25,1.15)));
  float L=(.30+.34*mold+.07*bar)*(.2+.9*vig);
  // el borde de cada sombra lo muerde el grano
  vec2 j=(vec2(n,n2)-.5)*vec2(3.,1.6)*k/R;
  vec2 q=u+vec2(tear+wob,0.);
  vec4 x=texture2D(T,q+j*.35);
  float hand=texture2D(H,q+j*3.).a;
  L=mix(L,max(L,.52),min(1.,x.g*1.5)*.85);
  L*=mix(.38+grain*1.24, .72+grain*.56, min(1.,x.g*1.4));
  L*=1.-hand*.88;
  L*=1.-x.r*.94;
  L*=.93+.07*sin(p.y/k*3.14159);
  L+=g*.05*grain;
  vec3 col=mix(vec3(.012,.026,.016),vec3(.33,.415,.30),smoothstep(0.,.5,L));
  col=mix(col,vec3(.76,.84,.66),smoothstep(.42,1.,L));
  gl_FragColor=vec4(col,1.);
}`;

const FONT = '"Courier Prime","Courier New",Courier,monospace';
const still = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd = (a, b) => a + Math.random() * (b - a);
const FRAME_MS = 30;      // ~30 cuadros por segundo: el grano cambia 24 veces por segundo, más no se nota
let quality = 1;          // baja sola si el equipo no alcanza a dibujar la estática a tiempo
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function mk(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

// ---- MANOS (se dibujan una sola vez y las comparten las dos pantallas) ----
const SW = 680, SH = 900;
// Cada dedo: [x, y, ángulo, largo, grosor, curvatura]
const HANDS = [
  [[178, 318, -.27, 205, 46, .07], [236, 292, -.07, 238, 48, -.05], [296, 300, .11, 216, 46, .09], [346, 338, .36, 166, 38, -.1], [178, 452, -.98, 186, 54, .3]],
  // A esta le falta medio dedo
  [[178, 318, -.4, 196, 45, .2], [236, 292, -.12, 232, 47, .1], [296, 300, .07, 104, 46, 0], [346, 338, .46, 172, 37, -.22], [178, 452, -1.15, 178, 53, .36]]
];
function blurred(src, b, al = 1) {
  const c = mk(SW, SH), x = c.getContext("2d");
  x.globalAlpha = al; x.shadowColor = "#000"; x.shadowBlur = b * 2; x.shadowOffsetX = SW;
  x.drawImage(src, -SW, 0);
  return c;
}
function buildHand(fingers) {
  const s = mk(SW, SH), x = s.getContext("2d");
  const c = mk(SW, SH), y = c.getContext("2d");
  for (const q of [x, y]) { q.translate(80, 60); q.lineCap = q.lineJoin = "round"; }
  const pad = (px, py, a, l, w, al = 1) => {
    y.save(); y.globalAlpha = al; y.translate(px, py); y.rotate(a);
    y.beginPath(); y.ellipse(0, 0, w, l, 0, 0, 7); y.fill(); y.restore();
  };
  // Palma y antebrazo
  x.beginPath(); x.moveTo(158, 325);
  x.quadraticCurveTo(260, 262, 368, 340); x.quadraticCurveTo(384, 430, 348, 520);
  x.quadraticCurveTo(330, 590, 322, 640); x.lineTo(212, 640);
  x.quadraticCurveTo(206, 570, 168, 500); x.quadraticCurveTo(140, 420, 158, 325); x.fill();
  x.lineWidth = 106; x.beginPath(); x.moveTo(267, 610); x.lineTo(280, 900); x.stroke();
  for (const [bx, by, a0, len, w, bend] of fingers) {
    let px = bx, py = by, a = a0;
    const parts = len < 120 ? [1] : [.42, .31, .27];
    parts.forEach((f, i) => {
      const l = len * f, nx = px + Math.sin(a) * l, ny = py - Math.cos(a) * l, ww = w * (1 - .11 * i);
      x.lineWidth = ww * .98; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke();
      x.beginPath(); x.arc(px, py, ww * .57, 0, 7); x.fill(); // nudillo marcado
      const last = i === parts.length - 1;
      pad((px + nx) / 2 + (last ? Math.sin(a) * l * .18 : 0), (py + ny) / 2 - (last ? Math.cos(a) * l * .18 : 0),
        a, l * (last ? .64 : .36), ww * (last ? .64 : .4), last ? 1 : .85);
      px = nx; py = ny; a += bend;
    });
  }
  [[190, 335], [240, 315], [294, 320], [340, 352]].forEach(([a, b]) => pad(a, b, .1, 30, 30, .95));
  pad(208, 480, -.45, 88, 42); pad(326, 475, .18, 98, 36); pad(268, 560, 1.5, 56, 24, .8);
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "destination-out";
  const gr = x.createLinearGradient(0, 640, 0, 880);
  gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "#000");
  x.fillStyle = gr; x.fillRect(0, 600, SW, SH);
  return { far: blurred(s, 34, .75), near: blurred(s, 9, .62), touch: blurred(c, 5) };
}
let handSprites = null;
const getHands = () => handSprites || (handSprites = HANDS.map(buildHand));

// ---- UNA PANTALLA DE TELEVISOR ----
class TvScreen {
  constructor(root) {
    this.root = root;
    this.canvas = root.querySelector(".az-tv-canvas");
    this.box = root.querySelector("[data-tv-box]");
    this.items = [...root.querySelectorAll("[data-item]")];
    this.sel = 0;
    this.glitch = 0;
    this.k = 1;
    this.dirty = true;
    this.running = false;
    this.last = 0;
    this.blink = -1;
    this.hands = [];
    this.nextHand = 0;
    this.side = Math.random() < .5;
    this.tc = mk(2, 2); this.tx = this.tc.getContext("2d");
    this.base = mk(2, 2); this.cursors = []; // texto ya dibujado, sin el cursor que parpadea
    this.hc = mk(2, 2); this.hx = this.hc.getContext("2d");
    this.frame = this.frame.bind(this);

    this.items.forEach((b, i) => {
      b.addEventListener("pointerenter", () => this.pick(i));
      b.addEventListener("focus", () => this.pick(i));
    });
    if (this.items.length) this.items[0].classList.add("on");

    this.gl = this.canvas.getContext("webgl", { antialias: false, alpha: false });
    if (this.gl) {
      this.initGL();
      root.classList.add("gl");
      this.canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
      this.canvas.addEventListener("webglcontextrestored", () => { this.initGL(); this.redraw(); });
      window.addEventListener("resize", () => this.size());
    }
    root.addEventListener("input", () => this.redraw());
    root.addEventListener("scroll", () => this.redraw(), true);
    // El juego solo cambia textos, % y .hidden: aquí se detecta y se redibuja
    new MutationObserver(() => { this.sync(); this.redraw(); })
      .observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "aria-disabled"] });
    this.sync();
  }

  // Opciones que se ven ahora mismo (las pantallas por pasos ocultan las demás)
  get shown() { return this.items.filter((b) => b.getClientRects().length); }

  get visible() { return !this.root.classList.contains("hidden"); }

  sync() {
    // Si la opción marcada quedó oculta al cambiar de paso, marcar la primera visible
    const cur = this.items[this.sel];
    if (cur && this.visible && !cur.getClientRects().length) {
      const first = this.shown[0];
      if (first) this.pick(this.items.indexOf(first));
    }
    if (!this.gl || this.visible === this.running) return;
    this.running = this.visible;
    if (!this.running) return;
    const now = performance.now() / 1000;
    this.hands = [];
    this.glitch = 1; // la señal "sintoniza" al entrar
    this.nextHand = now + 1.1;
    this.last = now;
    this.slow = { t0: now + 1.5, n: 0, sum: 0 };
    this.size();
    if (still) { this.addHand(0); this.addHand(0); }
    requestAnimationFrame(this.frame);
  }
  redraw() {
    this.dirty = true;
    if (still && this.running) requestAnimationFrame(this.frame);
  }
  pick(i) {
    if (i === this.sel) return;
    this.items[this.sel].classList.remove("on");
    this.sel = (i + this.items.length) % this.items.length;
    this.items[this.sel].classList.add("on");
    this.glitch = Math.max(this.glitch, .16);
    this.redraw();
  }

  // ---- Manos ----
  addHand(now, delay = 0) {
    const W = this.W, H = this.H;
    const m = this.box.getBoundingClientRect(), h = Math.min(H * .62, W * .75), w = h * .56;
    this.side = !this.side;
    let x, y;
    if (m.left > w * .8) { // pantalla ancha: a los lados del texto
      x = rnd(w * .3, Math.max(w * .32, m.left - w * .5));
      if (this.side) x = W - x;
      y = rnd(.3, .68) * H;
    } else { // celular: arriba y abajo
      x = rnd(.2, .8) * W;
      y = this.side ? H * .07 : H * .97;
    }
    this.hands.push({
      x, y, h, r: rnd(-.32, .32), flip: Math.random() < .5 ? -1 : 1,
      s: getHands()[Math.random() < .7 ? 0 : 1], t0: now + delay,
      hold: rnd(1.6, 3.2), slide: Math.random() < .55 ? rnd(.06, .16) * h : 0, hit: false
    });
  }
  drawHands(now) {
    const hx = this.hx, q = this.hc.width / this.W;
    hx.setTransform(1, 0, 0, 1, 0, 0);
    hx.clearRect(0, 0, this.hc.width, this.hc.height);
    for (const a of this.hands) {
      const T = now - a.t0;
      if (T < 0) continue;
      const come = ease(T / 1.1), hit = still ? 1 : ease((T - 1.1) / .09), go = ease((T - 1.2 - a.hold) / 1.5);
      if (hit > 0 && !a.hit) { a.hit = true; this.glitch = Math.max(this.glitch, .45); }
      if (go >= 1) { a.dead = true; continue; }
      const sl = a.slide * ease((T - 1.7) / a.hold);
      const sc = (.86 + .14 * come - .08 * go) * a.h / SH * (1 + .05 * hit * (1 - go));
      const put = (img, al, dy) => {
        if (al <= .004) return;
        hx.globalAlpha = al;
        hx.setTransform(q, 0, 0, q, a.x * q, (a.y + dy) * q);
        hx.rotate(a.r); hx.scale(sc * a.flip, sc);
        hx.drawImage(img, -SW / 2, -SH * .46);
      };
      put(a.s.far, come * (1 - hit * .55) * (1 - go), sl);
      put(a.s.near, hit * (1 - ease(go * 1.6)), sl);
      if (sl > 2) for (let i = 0; i < 7; i++) put(a.s.touch, .07 * hit * (1 - go), sl * i / 7); // rastro al resbalar
      put(a.s.touch, .92 * hit * (1 - go), sl);
    }
    this.hands = this.hands.filter((a) => !a.dead);
  }

  // ---- Texto como sombra ----
  // Devuelve las líneas tal como las partió el navegador: [{ s, x, y }]
  lines(el) {
    const upper = getComputedStyle(el).textTransform === "uppercase", out = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), range = document.createRange();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (const m of n.data.matchAll(/\S+/g)) {
        range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const r = range.getBoundingClientRect(), y = r.top + r.height / 2, prev = out[out.length - 1];
        const word = upper ? m[0].toUpperCase() : m[0];
        if (prev && Math.abs(prev.y - y) < 3) prev.s += " " + word;
        else out.push({ s: word, x: r.left, y });
      }
    }
    return out;
  }
  say(s, x, y, f, al) {
    const c = this.tx, tc = this.tc, k = this.k;
    c.setTransform(k, 0, 0, k, 0, 0); c.font = `700 ${f}px ${FONT}`;
    c.shadowColor = "rgb(0,255,0)"; c.shadowBlur = Math.min(40, f * .9) * k; c.shadowOffsetX = tc.width * 2; c.fillStyle = "#0f0";
    c.fillText(s, x - tc.width * 2 / k, y); c.fillText(s, x - tc.width * 2 / k, y);
    c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = 0;
    c.fillStyle = c.strokeStyle = `rgb(${255 * al | 0},0,0)`; c.fillText(s, x, y);
    c.globalCompositeOperation = "lighten"; c.lineWidth = f * .022; c.strokeText(s, x, y);
    c.globalCompositeOperation = "lighter";
  }
  drawText() {
    const c = this.tx, tc = this.tc, k = this.k, say = this.say.bind(this);
    this.cursors = [];
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over";
    c.fillStyle = "#000"; c.fillRect(0, 0, tc.width, tc.height);
    c.globalCompositeOperation = "lighter"; c.textBaseline = "middle"; c.lineJoin = "round";
    for (const e of this.root.querySelectorAll("[data-s]")) {
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (!r.width || cs.visibility === "hidden") continue;
      const sc = e.closest("[data-scroll]");
      if (sc) {
        const b = sc.getBoundingClientRect(), mid = r.top + r.height / 2;
        if (mid < b.top + 6 || mid > b.bottom - 6) continue;
      }
      const f = parseFloat(cs.fontSize);
      const i = this.items.indexOf(e.dataset.itemFor ? document.getElementById(e.dataset.itemFor) : e);
      if (e.dataset.label) { say(e.dataset.label, r.left + parseFloat(cs.paddingLeft), r.top + r.height / 2, f, .85); continue; }
      const ls = this.lines(e), cursor = "cursor" in e.dataset, on = cursor || i === this.sel;
      const key = "key" in e.dataset;
      const al = e.getAttribute("aria-disabled") === "true" ? .64 : (i < 0 || on || key ? 1 : .86);
      if (key) ls.forEach((l) => { l.s = `[${l.s}]`; });
      ls.forEach((l) => say(l.s, l.x, l.y + f * .04, f, al));
      if ("check" in e.dataset && ls.length) say(e.classList.contains("active") ? "[X]" : "[ ]", ls[0].x - f * 2.3, ls[0].y + f * .04, f, al);
      if ((i >= 0 || cursor) && on && ls.length) {
        const l = ls[ls.length - 1];
        say(">", r.left, ls[0].y + f * .04, f, 1);
        c.font = `700 ${f}px ${FONT}`;
        this.cursors.push(["█", l.x + c.measureText(l.s).width + f * .15, l.y + f * .04, f * .86, 1]);
      }
    }
    for (const e of this.root.querySelectorAll("[data-bar]")) {
      const r = e.getBoundingClientRect(), range = e.querySelector("input[type=range]");
      if (!r.width) continue;
      const pct = range ? (range.value - range.min) / (range.max - range.min) * 100 : parseFloat(e.firstElementChild?.style.width) || 0;
      const b = Math.max(2, r.height * .1), g = b * 2;
      c.setTransform(k, 0, 0, k, 0, 0);
      // Halo claro detrás para que la barra resalte de la estática
      c.shadowColor = "rgb(0,255,0)"; c.shadowBlur = r.height * k; c.shadowOffsetX = tc.width * 2; c.fillStyle = "#0f0";
      c.fillRect(r.left - tc.width * 2 / k, r.top, r.width, r.height);
      c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetX = 0;
      c.strokeStyle = c.fillStyle = "#f00"; c.lineWidth = b;
      c.strokeRect(r.left + b / 2, r.top + b / 2, r.width - b, r.height - b);
      c.fillRect(r.left + g, r.top + g, Math.max(0, (r.width - g * 2) * Math.min(100, pct) / 100), r.height - g * 2);
    }
    const b = this.base.getContext("2d");
    b.globalCompositeOperation = "copy"; b.drawImage(tc, 0, 0);
  }
  // Repone el texto guardado y, si toca, le suma el cursor
  drawCursor(now) {
    const c = this.tx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "copy";
    c.drawImage(this.base, 0, 0);
    c.globalCompositeOperation = "lighter";
    if (still || now % 1 < .55) this.cursors.forEach((a) => this.say(...a));
  }

  // ---- WebGL ----
  initGL() {
    const gl = this.gl, P = gl.createProgram();
    const sh = (type, src) => {
      const o = gl.createShader(type);
      gl.shaderSource(o, src); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      gl.attachShader(P, o);
    };
    sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
    sh(gl.FRAGMENT_SHADER, FRAG);
    gl.bindAttribLocation(P, 0, "a"); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.U = Object.fromEntries(["T", "H", "R", "t", "k", "g"].map((n) => [n, gl.getUniformLocation(P, n)]));
    [0, 1].forEach((i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    });
    gl.uniform1i(this.U.T, 0); gl.uniform1i(this.U.H, 1);
  }
  send(i, c) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  size() {
    if (!this.running) return;
    this.W = window.innerWidth || 1; this.H = window.innerHeight || 1;
    this.k = Math.min(window.devicePixelRatio || 1, 1.5) * quality;
    this.canvas.width = this.base.width = this.tc.width = Math.round(this.W * this.k);
    this.canvas.height = this.base.height = this.tc.height = Math.round(this.H * this.k);
    const q = Math.min(1, 900 / Math.max(this.W, this.H));
    this.hc.width = Math.ceil(this.W * q); this.hc.height = Math.ceil(this.H * q);
    this.handsShown = true;
    this.redraw();
  }
  // Si 12 cuadros seguidos salen lentos, baja la resolución de la estática (hasta la mitad)
  checkSpeed(now, gap) {
    const s = this.slow;
    if (now < s.t0 || gap > .5) return;
    s.n++; s.sum += gap;
    if (s.n < 12) return;
    if (s.sum / s.n > .05 && quality > .5) { quality = Math.max(.5, quality - .25); this.size(); }
    this.slow = { t0: now + .3, n: 0, sum: 0 };
  }
  frame(ms) {
    if (!this.running) return;
    // Tapada por otra pantalla de estática (los ajustes sobre el menú): no gastar en dibujarla
    if (!still && screens.indexOf(this) < screens.length - 1 && screens.slice(screens.indexOf(this) + 1).some((s) => s.running)) {
      requestAnimationFrame(this.frame);
      return;
    }
    if (!still && ms / 1000 - this.last < FRAME_MS / 1000 && ms / 1000 >= this.last) { requestAnimationFrame(this.frame); return; }
    if (!still) this.checkSpeed(ms / 1000, ms / 1000 - this.last);
    const gl = this.gl, now = ms / 1000, dt = Math.max(0, Math.min(.1, now - this.last));
    this.last = now;
    if (!still) {
      if (now > this.nextHand) {
        this.addHand(now);
        if (Math.random() < .45) this.addHand(now, rnd(.15, .7));
        this.nextHand = now + rnd(4.5, 9);
      }
      if (Math.random() < dt * .12) this.glitch = Math.max(this.glitch, .35);
      this.glitch = Math.max(0, this.glitch - dt * 1.4);
      const b = now % 1 < .55;
      if (b !== this.blink) { this.blink = b; this.blinked = true; }
    }
    if (this.dirty) this.drawText();
    if (this.dirty || this.blinked) { this.drawCursor(now); this.send(0, this.tc); this.dirty = this.blinked = false; }
    const hands = this.hands.length > 0;
    if (hands || this.handsShown) { this.drawHands(still ? 1.5 : now); this.send(1, this.hc); this.handsShown = hands; }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.U.R, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.U.t, still ? 3 : now % 4000);
    gl.uniform1f(this.U.k, this.k);
    gl.uniform1f(this.U.g, still ? 0 : this.glitch);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still) requestAnimationFrame(this.frame);
  }
}

// ---- ARRANQUE ----
const screens = [];
document.querySelectorAll("[data-tv]").forEach((root) => {
  // Si algo falla aquí, el juego sigue con la versión HTML de la pantalla
  try { screens.push(new TvScreen(root)); }
  catch (err) { root.classList.remove("gl"); console.warn("[AZ] Estática no disponible:", err); }
});
if (document.fonts && document.fonts.load) {
  document.fonts.load('700 20px "Courier Prime"').then(() => screens.forEach((s) => s.redraw()), () => {});
}

// Flechas o WASD para moverse por el menú, Enter para elegir, Escape para volver
window.addEventListener("keydown", (e) => {
  const s = [...screens].reverse().find((x) => x.visible && x.items.length);
  if (!s || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.querySelector("[data-bind].listening")) return; // Esperando la tecla nueva de un control
  // Con otra ventana encima (clave, amigos...) esta pantalla no responde
  const z = (el) => Number(getComputedStyle(el).zIndex) || 0;
  if ([...document.querySelectorAll(".az-overlay:not(.hidden)")].some((o) => o !== s.root && z(o) >= z(s.root))) return;
  const typing = document.activeElement && document.activeElement.tagName === "INPUT", shown = s.shown;
  const d = typing ? { ArrowDown: 1, ArrowUp: -1 }[e.key]
    : { ArrowDown: 1, ArrowRight: 1, s: 1, S: 1, d: 1, D: 1, ArrowUp: -1, ArrowLeft: -1, w: -1, W: -1, a: -1, A: -1 }[e.key];
  if (d && shown.length) {
    e.preventDefault();
    shown[(shown.indexOf(s.items[s.sel]) + d + shown.length) % shown.length].focus();
  } else if (e.key === "Escape") {
    const back = shown.find((b) => "back" in b.dataset);
    if (back) { e.preventDefault(); e.stopImmediatePropagation(); back.click(); }
  } else if (e.key === "Enter" && document.activeElement === document.body) {
    e.preventDefault();
    s.items[s.sel].click();
  }
});
