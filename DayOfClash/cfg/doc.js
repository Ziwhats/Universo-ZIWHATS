// ============================================================================
// DAY OF CLASH · PANTALLA Y CONTROLES
//   doc_data.js -> torres, enemigos, días y mapa (balance)
//   doc_game.js -> reglas
//   doc_art.js  -> dibujos
// ============================================================================
import { COLS, ROWS, TILE, TOWERS, TOWER_IDS, CASTLE_HP, LAST_DAY } from "./doc_data.js?v=20270102b";
import { Game } from "./doc_game.js?v=20270102b";
import { buildGround, DECOR_SPRITES, drawTower, put, shadow, sprite, towerIcon } from "./doc_art.js?v=20270102b";

const $ = (id) => document.getElementById(id);
const ACCESS_KEY = "DOC 2027", AUTH = "ziwhats_doc_auth", SFX_PREF = "ziwhats_sfx_on_v1";
const INK = "#2b2547", TAU = Math.PI * 2, W = COLS * TILE, H = ROWS * TILE;
const CASTLE = { x: 14.62 * TILE, y: 6.95 * TILE }, CAMP = { x: 0.52 * TILE, y: 2.3 * TILE };
const read = (store, k) => { try { return store.getItem(k); } catch { return null; } };
const write = (store, k, v) => { try { store.setItem(k, v); } catch {} };

let game = new Game();
let running = false, paused = false, speed = 1;
let pick = null;      // torre de la tienda lista para colocar
let chosen = null;    // torre ya construida que se está mirando
let hover = null;     // casilla bajo el mouse
let fx = [], shake = 0, castleHit = 0;

// ---- SONIDO (tonos simples hasta tener audios propios) ----
let soundOn = read(localStorage, SFX_PREF) !== "0", ac = null;
const lastSound = {};
function tone(f0, f1, dur, type = "triangle", vol = 0.1, at = 0) {
  if (!soundOn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac) { if (!AC) return; ac = new AC(); }
  if (ac.state === "suspended") ac.resume().catch(() => {});
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
}
const SOUNDS = {
  archer: () => tone(760, 420, 0.07, "triangle", 0.05),
  cannon: () => tone(150, 45, 0.22, "square", 0.08),
  ice: () => tone(1250, 1900, 0.12, "sine", 0.05),
  storm: () => tone(900, 130, 0.14, "sawtooth", 0.045),
  build: () => { tone(240, 380, 0.09, "square", 0.05); tone(380, 620, 0.1, "square", 0.05, 0.08); },
  upgrade: () => [520, 660, 880].forEach((f, i) => tone(f, f * 1.02, 0.13, "triangle", 0.09, i * 0.07)),
  sell: () => { tone(900, 1200, 0.07, "triangle", 0.07); tone(1200, 1500, 0.09, "triangle", 0.07, 0.06); },
  kill: () => tone(430, 170, 0.1, "triangle", 0.05),
  breach: () => tone(210, 60, 0.35, "sawtooth", 0.1),
  day: () => { tone(330, 330, 0.16, "square", 0.05); tone(440, 440, 0.3, "square", 0.05, 0.17); },
  dayEnd: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.16, "triangle", 0.09, i * 0.09)),
  won: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.26, "triangle", 0.1, i * 0.13)),
  lost: () => [392, 330, 262].forEach((f, i) => tone(f, f * 0.96, 0.3, "triangle", 0.1, i * 0.2)),
  no: () => tone(190, 150, 0.12, "square", 0.05)
};
function play(name) { // el mismo sonido no se encima
  const now = performance.now();
  if (now - (lastSound[name] || 0) < 55) return;
  lastSound[name] = now;
  SOUNDS[name]?.();
}

// ---- LIENZO ----
const view = $("view"), ctx = view.getContext("2d", { alpha: false });
let scale = 1, ground = null;
function resize() {
  const w = view.clientWidth;
  if (!w) return;
  const s = Math.min(2, Math.max(0.5, w * Math.min(2, devicePixelRatio || 1) / W));
  if (ground && Math.abs(s - scale) < 0.001) return;
  scale = s;
  view.width = Math.round(W * s); view.height = Math.round(H * s);
  ground = buildGround(s);
  draw();
}

// ---- TIENDA ----
const cards = {};
TOWER_IDS.forEach((id, i) => {
  const T = TOWERS[id], b = document.createElement("button");
  b.type = "button"; b.className = "doc-card"; b.title = `${T.desc} [${i + 1}]`;
  b.setAttribute("aria-pressed", "false");
  const text = document.createElement("span");
  text.innerHTML = `<strong>${T.name}</strong><small>${T.desc}</small><em>${T.cost[0]} oro</em>`;
  b.append(towerIcon(id), text);
  b.addEventListener("click", () => setPick(pick === id ? null : id));
  $("shop").insertBefore(b, $("btn-go"));
  cards[id] = b;
});
function setPick(id) {
  if (id && game.gold < TOWERS[id].cost[0]) { play("no"); bump("st-gold"); id = null; }
  pick = id;
  if (id) setChosen(null);
  syncUI();
}
function setChosen(t) {
  chosen = t;
  if (t) pick = null;
  syncUI();
}

// ---- INTERFAZ ----
function bump(id) { const e = $(id); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); }
const put$ = (id, text) => { const e = $(id); if (e.textContent !== text) e.textContent = text; };
function syncUI() {
  put$("v-day", game.endless ? `Día ${game.day}` : `Día ${game.day}/${LAST_DAY}`);
  put$("v-hp", String(game.hp));
  put$("v-gold", String(game.gold));
  $("st-hp").classList.toggle("ouch", game.hp <= CASTLE_HP * 0.3);
  for (const id of TOWER_IDS) {
    cards[id].classList.toggle("on", pick === id);
    cards[id].classList.toggle("poor", game.gold < TOWERS[id].cost[0]);
    cards[id].setAttribute("aria-pressed", String(pick === id));
  }
  $("btn-go").disabled = game.phase !== "prep";
  put$("btn-go", game.phase === "prep" ? `Empezar día ${game.day}` : `Quedan ${game.left}`);
  syncPop();
}
function syncPop() {
  const pop = $("pop");
  pop.classList.toggle("hidden", !chosen);
  if (!chosen) return;
  const T = TOWERS[chosen.kind], [dmg, range, rate] = T.levels[chosen.level], next = T.levels[chosen.level + 1], cost = game.upgradeCost(chosen);
  const num = (n) => String(Math.round(n * 10) / 10), row = (label, a, b) => `${label} ${num(a)}${b !== undefined && b !== a ? ` <b>→ ${num(b)}</b>` : ""}`;
  const info = [row("Daño", dmg, next?.[0]), row("Alcance", range, next?.[1]), row("Golpes/s", 1 / rate, next && 1 / next[2])].join("<br>");
  put$("pop-name", `${T.name} · Nivel ${chosen.level + 1}`);
  if ($("pop-info").innerHTML !== info) $("pop-info").innerHTML = info;
  $("pop-up").disabled = cost === null || game.gold < cost;
  put$("pop-up", cost === null ? "Nivel máximo" : `Mejorar ${cost}`);
  put$("pop-sell", `Vender ${game.sellValue(chosen)}`);
  // Al lado de la torre, siempre dentro del campo
  const f = $("field"), k = f.clientWidth / W, pw = pop.offsetWidth, ph = pop.offsetHeight;
  const x = (chosen.x + 1.15) * TILE * k, left = x + pw > f.clientWidth - 6 ? (chosen.x - 0.15) * TILE * k - pw : x;
  pop.style.left = `${Math.max(6, left)}px`;
  pop.style.top = `${Math.max(6, Math.min(f.clientHeight - ph - 6, (chosen.y + 0.3) * TILE * k - ph / 2))}px`;
}
function banner(text) { const b = $("banner"); b.textContent = text; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); }

// Pantalla de inicio, pausa y final comparten la misma hoja
let onMain = null, onAlt = null;
function showScreen({ title, text, main, alt = null, art = "castle", act, actAlt = null }) {
  $("screen-title").textContent = title;
  $("screen-text").textContent = text;
  $("screen-main").textContent = main;
  $("screen-alt").classList.toggle("hidden", !alt);
  $("screen-alt").textContent = alt || "";
  onMain = act; onAlt = actAlt;
  const g = $("screen-art").getContext("2d");
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 380, 330);
  if (art === "castle") put(g, "prop:castle", 190, 312, 2.2);
  else put(g, "foe:boss", 190, 300, 4);
  $("screen").classList.remove("hidden");
  $("screen-main").focus({ preventScroll: true });
}
const screenOpen = () => !$("screen").classList.contains("hidden");
$("screen-main").addEventListener("click", () => onMain?.());
$("screen-alt").addEventListener("click", () => onAlt?.());
$("screen-portal").addEventListener("click", () => write(sessionStorage, "ziwhats_crt_boot", "return"));

function newGame() {
  game = new Game();
  fx = []; shake = castleHit = 0; pick = chosen = null; paused = false;
  $("screen").classList.add("hidden");
  syncUI();
  start();
}
function resume() { paused = false; $("screen").classList.add("hidden"); start(); }
function pause() {
  if (!running || paused || game.over) return;
  paused = true;
  showScreen({ title: "Pausa", text: `Día ${game.day} · Castillo ${game.hp}/${CASTLE_HP}`, main: "Seguir", act: resume, alt: "Empezar de nuevo", actAlt: newGame });
}
function startDay() {
  if (!running || paused || game.phase !== "prep") return;
  game.startDay();
  syncUI();
}
function toggleSpeed() {
  speed = speed === 1 ? 2 : 1;
  $("btn-speed").textContent = `x${speed}`;
  $("btn-speed").setAttribute("aria-pressed", String(speed === 2));
}
function syncSound() { $("btn-sound").setAttribute("aria-pressed", String(soundOn)); $("btn-sound").textContent = soundOn ? "Sonido" : "Mudo"; }
function toggleSound() { soundOn = !soundOn; write(localStorage, SFX_PREF, soundOn ? "1" : "0"); syncSound(); play("sell"); }

$("btn-go").addEventListener("click", startDay);
$("btn-speed").addEventListener("click", toggleSpeed);
$("btn-sound").addEventListener("click", toggleSound);
$("btn-pause").addEventListener("click", pause);
$("pop-up").addEventListener("click", () => { if (chosen && !game.upgrade(chosen)) play("no"); syncUI(); });
$("pop-sell").addEventListener("click", () => { if (chosen) { game.sell(chosen); setChosen(null); } });

// ---- MOUSE, TÁCTIL Y TECLADO ----
const cellAt = (e) => { const r = view.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / r.width * COLS), y: Math.floor((e.clientY - r.top) / r.height * ROWS) }; };
view.addEventListener("pointermove", (e) => { hover = e.pointerType === "touch" ? null : cellAt(e); });
view.addEventListener("pointerleave", () => { hover = null; });
view.addEventListener("click", (e) => {
  if (!running || paused) return;
  const { x, y } = cellAt(e), t = game.towerAt(x, y);
  if (t) { setChosen(t === chosen ? null : t); return; }
  if (!pick) { setChosen(null); return; }
  if (!game.build(pick, x, y)) { play("no"); return; }
  // Sigue elegida mientras alcance el oro, para colocar varias seguidas
  if (game.gold < TOWERS[pick].cost[0]) pick = null;
  syncUI();
});
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const k = e.key.toLowerCase();
  if (screenOpen()) { if (paused && (k === "escape" || k === "p")) resume(); return; }
  const n = Number(k);
  if (n >= 1 && n <= TOWER_IDS.length) setPick(pick === TOWER_IDS[n - 1] ? null : TOWER_IDS[n - 1]);
  else if (k === " ") { if (document.activeElement?.tagName !== "BUTTON") { e.preventDefault(); startDay(); } }
  else if (k === "escape") { if (pick || chosen) { pick = null; setChosen(null); } else pause(); }
  else if (k === "p") pause();
  else if (k === "f") toggleSpeed();
  else if (k === "s") toggleSound();
});
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

// ---- EFECTOS ----
const COLORS = { grunt: "#9b6be8", runner: "#ff9a3d", brute: "#63b45f", boss: "#e5527a" };
function burst(x, y, color, n, power = 90) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = power * (0.4 + Math.random());
    fx.push({ kind: "bit", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, r: 2.5 + Math.random() * 3.5, color, t: 0, life: 0.45 + Math.random() * 0.25 });
  }
}
function readEvents() {
  for (const e of game.events) {
    const x = (e.x || 0) * TILE, y = (e.y || 0) * TILE;
    play(e.type === "fire" ? e.kind : e.type);
    if (e.type === "build" || e.type === "sell") burst(x, y + 8, "#f3d79c", 9);
    else if (e.type === "upgrade") burst(x, y - 20, "#ffc93c", 14);
    else if (e.type === "blast") fx.push({ kind: "ring", x, y, r: e.r * TILE, color: e.ice ? "#7fe0f7" : "#ff9a3d", t: 0, life: 0.28 });
    else if (e.type === "bolt") fx.push({ kind: "bolt", pts: e.pts.map((p) => [p.x * TILE, p.y * TILE]), seed: Math.random() * 99, t: 0, life: 0.16 });
    else if (e.type === "kill") { burst(x, y - 12, COLORS[e.kind], e.kind === "boss" ? 34 : 8, e.kind === "boss" ? 190 : 90); fx.push({ kind: "text", text: `+${e.gold}`, x, y: y - 30, t: 0, life: 0.75 }); if (e.kind === "boss") shake = 9; }
    else if (e.type === "breach") { castleHit = 0.3; shake = Math.max(shake, 5 + e.dmg); bump("st-hp"); }
    else if (e.type === "day") banner(e.day % 5 === 0 ? `Día ${e.day}: llega el Rey Bravo` : `Día ${e.day}`);
    else if (e.type === "dayEnd") { banner(`Día superado · +${e.bonus} oro`); bump("st-gold"); }
    else if (e.type === "won") showScreen({ title: "¡Victoria!", text: `El castillo resistió ${LAST_DAY} días y derrotaste a ${game.kills} enemigos.`, main: "Seguir sin fin", act: () => { game.continueEndless(); syncUI(); resume(); }, alt: "Jugar de nuevo", actAlt: newGame });
    else if (e.type === "lost") showScreen({ title: "Cayó el castillo", text: `Llegaste al día ${game.day} y derrotaste a ${game.kills} enemigos.`, art: "boss", main: "Intentar otra vez", act: newGame });
  }
  const any = game.events.length > 0;
  game.events.length = 0;
  return any;
}

// ---- DIBUJO ----
function drawRange(x, y, tiles, ok = true) {
  ctx.beginPath(); ctx.arc(x, y, tiles * TILE, 0, TAU);
  ctx.fillStyle = ok ? "rgba(255,255,255,.22)" : "rgba(239,91,76,.2)"; ctx.fill();
  ctx.setLineDash([9, 7]); ctx.lineWidth = 3; ctx.strokeStyle = ok ? "#fff" : "#ef5b4c"; ctx.stroke(); ctx.setLineDash([]);
}
function drawEnemy(e) {
  const x = e.x * TILE, y = e.y * TILE + 12, slow = e.slowT > 0;
  const step = game.time * e.speed * (slow ? e.slow : 1) * 9 + e.id, hop = Math.abs(Math.sin(step)), k = e.size * 0.82;
  const sq = 1 + (0.5 - hop) * 0.12; // se aplasta al pisar
  shadow(ctx, x, y, 17 * e.size - hop * 3);
  put(ctx, `foe:${e.kind}`, x, y - hop * 5, k * e.dir * sq, k / sq);
  const flash = 1 - (game.time - e.hit) / 0.1;
  if (flash > 0) { ctx.globalAlpha = Math.min(1, flash) * 0.75; put(ctx, `hit:${e.kind}`, x, y - hop * 5, k * e.dir * sq, k / sq); ctx.globalAlpha = 1; }
  if (slow) { ctx.globalAlpha = 0.85; ctx.fillStyle = "#7fe0f7"; ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 13 * e.size - 5, y + 3); ctx.lineTo(x + s * 13 * e.size, y - 10); ctx.lineTo(x + s * 13 * e.size + 5, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (e.hp < e.max) {
    const w = 30 * e.size, by = y - 50 * e.size - 8;
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 2, by - 2, w + 4, 8);
    ctx.fillStyle = "#fff"; ctx.fillRect(x - w / 2, by, w, 4);
    ctx.fillStyle = e.hp / e.max > 0.4 ? "#57b657" : "#ef5b4c"; ctx.fillRect(x - w / 2, by, w * Math.max(0, e.hp / e.max), 4);
  }
}
function drawShot(s) {
  const x = s.x * TILE, y = s.y * TILE;
  ctx.lineWidth = 2.5; ctx.strokeStyle = INK; ctx.lineCap = "round";
  if (s.kind === "arrow") {
    const c = Math.cos(s.a) * 11, d = Math.sin(s.a) * 11;
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - c, y - d); ctx.lineTo(x + c, y + d); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.strokeStyle = "#fff3d9"; ctx.stroke();
    return;
  }
  ctx.fillStyle = s.kind === "ball" ? "#454a68" : "#7fe0f7";
  ctx.beginPath(); ctx.arc(x, y, s.kind === "ball" ? 8 : 7, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.arc(x - 2.5, y - 2.5, 2, 0, TAU); ctx.fill();
}
function drawFx(f) {
  const k = f.t / f.life;
  if (f.kind === "bit") { ctx.globalAlpha = 1 - k * k; ctx.fillStyle = f.color; ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - k * 0.5), 0, TAU); ctx.fill(); ctx.stroke(); }
  else if (f.kind === "ring") { const r = f.r * (0.35 + 0.65 * k); ctx.globalAlpha = 1 - k; ctx.fillStyle = f.color; ctx.beginPath(); ctx.ellipse(f.x, f.y, r, r * 0.8, 0, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#fff"; ctx.stroke(); }
  else if (f.kind === "bolt") {
    ctx.globalAlpha = 1 - k * 0.5; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath();
    f.pts.forEach(([x, y], i) => {
      if (!i) { ctx.moveTo(x, y); return; }
      const [a, b] = f.pts[i - 1];
      for (let j = 1; j <= 4; j++) { const off = j < 4 ? Math.sin(f.seed + i * 7 + j * 5) * 9 : 0; ctx.lineTo(a + (x - a) * j / 4 + off, b + (y - b) * j / 4 - off); }
    });
    ctx.lineWidth = 9; ctx.strokeStyle = "#7f4bd6"; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = "#f5eaff"; ctx.stroke();
  } else if (f.kind === "text") {
    ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2; ctx.font = '900 19px "Grandstander","Trebuchet MS",sans-serif'; ctx.textAlign = "center"; ctx.lineJoin = "round";
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.strokeText(f.text, f.x, f.y - k * 26); ctx.fillStyle = "#ffc93c"; ctx.fillText(f.text, f.x, f.y - k * 26);
  }
  ctx.globalAlpha = 1;
}
function draw() {
  if (!ground) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(ground, 0, 0);
  ctx.setTransform(scale, 0, 0, scale, (Math.random() - 0.5) * shake * scale, (Math.random() - 0.5) * shake * scale);

  if (chosen) drawRange((chosen.x + 0.5) * TILE, (chosen.y + 0.5) * TILE, TOWERS[chosen.kind].levels[chosen.level][1]);
  if (pick) { // casillas libres
    ctx.fillStyle = "rgba(255,255,255,.26)";
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (game.canBuild(x, y)) { ctx.beginPath(); ctx.roundRect(x * TILE + 5, y * TILE + 5, TILE - 10, TILE - 10, 9); ctx.fill(); }
  }
  // De atrás hacia adelante
  const list = DECOR_SPRITES.map((d) => [d.y, () => { shadow(ctx, d.x, d.y, 20, 7); put(ctx, d.id, d.x, d.y); }]);
  list.push([CAMP.y, () => put(ctx, "prop:camp", CAMP.x, CAMP.y)]);
  list.push([CASTLE.y, () => { shadow(ctx, CASTLE.x, CASTLE.y, 78, 15); put(ctx, "prop:castle", CASTLE.x + (castleHit > 0 ? Math.sin(castleHit * 70) * 3 : 0), CASTLE.y); }]);
  for (const t of game.towers) list.push([(t.y + 0.72) * TILE, () => {
    const age = game.time - t.born, pop = age < 0.25 ? 1 + Math.sin(age / 0.25 * Math.PI) * 0.16 : 1;
    drawTower(ctx, t.kind, t.level, (t.x + 0.5) * TILE, (t.y + 0.72) * TILE, t.aim, Math.max(0, 1 - (game.time - t.fired) / 0.16), game.time + t.id, pop);
  }]);
  for (const e of game.enemies) list.push([e.y * TILE + 12, () => drawEnemy(e)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, f] of list) f();
  for (const s of game.shots) drawShot(s);
  for (const f of fx) drawFx(f);

  if (pick && hover) {
    const ok = game.canBuild(hover.x, hover.y), x = (hover.x + 0.5) * TILE, y = (hover.y + 0.5) * TILE;
    if (!game.towerAt(hover.x, hover.y)) {
      drawRange(x, y, TOWERS[pick].levels[0][1], ok);
      ctx.globalAlpha = ok ? 0.85 : 0.4; drawTower(ctx, pick, 0, x, y + 0.22 * TILE); ctx.globalAlpha = 1;
    }
  }
  view.style.cursor = pick || (hover && game.towerAt(hover.x, hover.y)) ? "pointer" : "default";
}

// ---- CICLO ----
let last = 0, raf = 0, uiIn = 0;
function start() { running = true; last = 0; if (!raf) raf = requestAnimationFrame(loop); }
function loop(now) {
  raf = 0;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  for (let i = 0; i < speed; i++) game.update(dt);
  if (chosen && !game.towers.includes(chosen)) chosen = null;
  shake = Math.max(0, shake - dt * 26); castleHit = Math.max(0, castleHit - dt);
  for (const f of fx) { f.t += dt; if (f.kind === "bit") { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 330 * dt; } }
  fx = fx.filter((f) => f.t < f.life);
  uiIn -= dt;
  if (readEvents() || uiIn <= 0) { uiIn = 0.2; syncUI(); }
  draw();
  if (!paused && !game.over) raf = requestAnimationFrame(loop);
}

// ---- ARRANQUE ----
new ResizeObserver(resize).observe(view);
window.addEventListener("resize", syncPop);
TOWER_IDS.forEach((id) => { for (let n = 0; n < 3; n++) sprite(`base:${id}:${n}`); });
syncSound();
syncUI();

function showStart() {
  $("gate").classList.add("hidden");
  showScreen({ title: "Day of Clash", text: "Coloca torres junto al camino y no dejes que el ejército llegue al castillo.", main: "Jugar", act: newGame });
}
if (read(sessionStorage, AUTH) === "1") showStart();
else {
  // Entrada directa a la página: pide la misma clave que el portal
  const check = () => {
    if ($("gate-input").value !== ACCESS_KEY) { $("gate-err").textContent = "Clave incorrecta. Respeta mayúsculas y el espacio."; play("no"); return; }
    write(sessionStorage, AUTH, "1");
    showStart();
  };
  showScreen({ title: "Day of Clash", text: "", main: "Entrar", act: check });
  $("gate").classList.remove("hidden");
  $("gate").addEventListener("submit", (e) => { e.preventDefault(); check(); });
  $("gate-input").focus();
}
