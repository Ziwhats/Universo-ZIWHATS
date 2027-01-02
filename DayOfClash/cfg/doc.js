// ============================================================================
// DAY OF CLASH · PANTALLA Y CONTROLES
//   doc_data.js  -> torres, enemigos y niveles (balance)
//   doc_game.js  -> reglas
//   doc_art.js   -> suelo y piezas · doc_atlas.js -> dónde está cada dibujo
// ============================================================================
import { TOWERS, TOWER_IDS, ENEMIES, LEVELS, LIVES, expandWave, enemyLevel, tierOf } from "./doc_data.js?v=20270102c";
import { Game } from "./doc_game.js?v=20270102c";
import { MAP_NODES } from "./doc_atlas.js?v=20270102c";
import { W, H, HW, HH, BIOMES, sx, sy, toCell, loadArt, put, icon, towerId, unitId, facing, scenery, buildGround } from "./doc_art.js?v=20270102c";

const $ = (id) => document.getElementById(id);
const ACCESS_KEY = "DOC 2027", AUTH = "ziwhats_doc_auth", SFX_PREF = "ziwhats_sfx_on_v1", PROGRESS = "ziwhats_doc_progress_v1";
const TAU = Math.PI * 2, R2 = Math.SQRT2;
const read = (store, k) => { try { return store.getItem(k); } catch { return null; } };
const write = (store, k, v) => { try { store.setItem(k, v); } catch {} };
const svg = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${id}"/></svg>`;

let game = null, index = 0, extra = null;
let paused = false, speed = 1;
let pick = null;      // estructura de la tienda lista para colocar
let chosen = null;    // estructura ya construida que se está mirando
let hover = null;     // casilla bajo el mouse
let fx = [], shake = 0, castleHit = 0;

// ---- PROGRESO ----
let stars = [];
try { stars = JSON.parse(read(localStorage, PROGRESS)) || []; } catch {}
if (!Array.isArray(stars)) stars = [];
const ALL_OPEN = new URLSearchParams(location.search).has("todo"); // doc.html?todo abre todos los niveles para probarlos
const isOpen = (i) => ALL_OPEN || i === 0 || stars[i - 1] > 0;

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
  cannon: () => tone(150, 45, 0.2, "square", 0.07),
  archers: () => tone(760, 420, 0.07, "triangle", 0.045),
  gods: () => { tone(1100, 120, 0.18, "sawtooth", 0.05); tone(90, 45, 0.3, "triangle", 0.08, 0.03); },
  ice: () => tone(1250, 1900, 0.14, "sine", 0.045),
  clash: () => tone(1500, 900, 0.05, "square", 0.018),
  build: () => { tone(240, 380, 0.09, "square", 0.05); tone(380, 620, 0.1, "square", 0.05, 0.08); },
  upgrade: () => [520, 660, 880].forEach((f, i) => tone(f, f * 1.02, 0.13, "triangle", 0.09, i * 0.07)),
  sell: () => { tone(900, 1200, 0.07, "triangle", 0.07); tone(1200, 1500, 0.09, "triangle", 0.07, 0.06); },
  kill: () => tone(430, 170, 0.1, "triangle", 0.045),
  fallen: () => tone(300, 110, 0.2, "triangle", 0.06),
  slam: () => { tone(85, 30, 0.5, "sawtooth", 0.15); tone(60, 28, 0.6, "triangle", 0.2); },
  veil: () => tone(500, 1400, 0.5, "sine", 0.06),
  breach: () => tone(210, 60, 0.35, "sawtooth", 0.1),
  wave: () => { tone(330, 330, 0.16, "square", 0.05); tone(440, 440, 0.3, "square", 0.05, 0.17); },
  clear: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.16, "triangle", 0.08, i * 0.09)),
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

// ---- AVISOS (inicio, nivel, pausa y final comparten la misma hoja) ----
let onMain = null, onAlt = null;
function showScreen({ title, text, main, act, alt = null, actAlt = null, art = [], won = 0, portal = false }) {
  $("screen-title").textContent = title;
  $("screen-text").textContent = text;
  $("screen-main").textContent = main; $("screen-main").disabled = false;
  $("screen-alt").classList.toggle("hidden", !alt); $("screen-alt").textContent = alt || "";
  $("screen-portal").classList.toggle("hidden", !portal);
  $("screen-stars").classList.toggle("hidden", !won);
  $("screen-stars").innerHTML = won ? [1, 2, 3].map((n) => svg("i-star").replace("<svg", `<svg class="${n > won ? "off" : ""}"`)).join("") : "";
  onMain = act; onAlt = actAlt;
  $("screen-art").replaceChildren(...art.map(([id, size, label]) => {
    const f = document.createElement("figure"), c = icon(id, size * 2, 0.98);
    c.style.width = `${size}px`;
    f.append(c);
    if (label) { const t = document.createElement("figcaption"); t.textContent = label; f.append(t); }
    return f;
  }));
  $("screen").classList.remove("hidden");
  $("screen-main").focus({ preventScroll: true });
}
const closeScreen = () => $("screen").classList.add("hidden");
const screenOpen = () => !$("screen").classList.contains("hidden");
$("screen-main").addEventListener("click", () => onMain?.());
$("screen-alt").addEventListener("click", () => onAlt?.());
document.querySelectorAll("[data-portal]").forEach((a) => a.addEventListener("click", () => write(sessionStorage, "ziwhats_crt_boot", "return")));

// ---- MAPA DE NIVELES ----
const kindsIn = (level) => [...new Set(level.waves.flatMap((w) => expandWave(w).map((e) => e.kind)))];
function showWorld() {
  game = null; paused = false;
  $("app").classList.add("hidden"); $("world").classList.remove("hidden");
  closeScreen();
  const now = LEVELS.findIndex((_, i) => isOpen(i) && !stars[i]);
  $("island").querySelectorAll(".doc-node").forEach((n) => n.remove());
  let focus = null;
  LEVELS.forEach((level, i) => {
    const b = document.createElement("button"), open = isOpen(i), got = stars[i] || 0;
    b.type = "button";
    b.className = `doc-node${open ? "" : " locked"}${i === now ? " now" : ""}${kindsIn(level).some((k) => ENEMIES[k].boss) ? " boss" : ""}`;
    b.style.left = `${MAP_NODES[i][0]}%`; b.style.top = `${MAP_NODES[i][1]}%`;
    b.setAttribute("aria-label", `Nivel ${i + 1}: ${level.name}${open ? `, ${got} de 3 estrellas` : ", bloqueado"}`);
    b.innerHTML = `<b>${i + 1}</b>${got ? `<i>${[1, 2, 3].map((n) => svg("i-star").replace("<svg", `<svg class="${n > got ? "off" : ""}"`)).join("")}</i>` : ""}`;
    b.addEventListener("click", () => openLevel(i));
    $("island").append(b);
    if (i === now || (!focus && open)) focus = b;
  });
  $("w-stars").textContent = `${stars.reduce((a, b) => a + (b || 0), 0)}/${LEVELS.length * 3}`;
  const w = $("world");
  if (focus) w.scrollTo(focus.offsetLeft - w.clientWidth / 2, focus.offsetTop - w.clientHeight / 2);
}
function openLevel(i) {
  const level = LEVELS[i];
  if (!isOpen(i)) { play("no"); showScreen({ title: `Nivel ${i + 1}`, text: `Gana el nivel ${i} para abrir ${level.name}.`, main: "Entendido", act: closeScreen }); return; }
  const a = enemyLevel(level, 0), b = enemyLevel(level, level.waves.length - 1);
  showScreen({
    title: level.name, text: `Nivel ${i + 1} · ${level.waves.length} oleadas · ${level.paths.length > 1 ? `${level.paths.length} entradas · ` : ""}Enemigos nivel ${a === b ? a : `${a} a ${b}`}`,
    art: kindsIn(level).map((k) => [unitId(k, tierOf(b), "f", "w1"), ENEMIES[k].boss ? 92 : 68, ENEMIES[k].name]), won: stars[i] || 0,
    main: "¡A la batalla!", act: () => startLevel(i), alt: "Volver al mapa", actAlt: closeScreen
  });
}

// ---- PARTIDA ----
function startLevel(i) {
  index = i;
  game = new Game(i);
  extra = scenery(game, i + 1);
  fx = []; shake = castleHit = 0; pick = chosen = hover = null; paused = false;
  $("world").classList.add("hidden"); $("app").classList.remove("hidden");
  $("app").style.setProperty("--ground", BIOMES[game.level.biome].out);
  closeScreen();
  ground = null; resize(); syncNext(); syncUI(); start();
}
const resume = () => { paused = false; closeScreen(); start(); };
function pause() {
  if (!game || paused || game.over) return;
  paused = true;
  showScreen({ title: "Pausa", text: `${game.level.name} · Oleada ${Math.max(1, game.wave)} de ${game.waves}`, main: "Seguir", act: resume, alt: "Salir al mapa", actAlt: showWorld });
}
function finish(won) {
  const s = won ? game.stars : 0;
  if (won) { stars[index] = Math.max(stars[index] || 0, s); for (let i = 0; i < index; i++) stars[i] = stars[i] || 0; write(localStorage, PROGRESS, JSON.stringify(stars)); }
  const last = index === LEVELS.length - 1;
  if (won) showScreen({ title: last ? "¡Isla liberada!" : "¡Victoria!", text: `${game.level.name} · ${game.lives} vidas de ${LIVES} · ${game.kills} enemigos caídos`, won: s, main: last ? "Ver el mapa" : "Siguiente nivel", act: () => { showWorld(); if (!last) openLevel(index + 1); }, alt: "Repetir", actAlt: () => startLevel(index) });
  else showScreen({ title: "Cayó el castillo", text: `Resististe ${game.wave - 1} de ${game.waves} oleadas.`, art: [[unitId("cyclops", 0, "f", "a1"), 110]], main: "Intentar otra vez", act: () => startLevel(index), alt: "Volver al mapa", actAlt: showWorld });
}

// ---- LIENZO ----
const view = $("view"), ctx = view.getContext("2d", { alpha: false });
let scale = 1, ground = null;
function resize() {
  const w = view.clientWidth;
  if (!w || !game) return;
  const s = Math.min(2, Math.max(0.6, w * Math.min(2, devicePixelRatio || 1) / W));
  if (ground && Math.abs(s - scale) < 0.001) return;
  scale = s;
  view.width = Math.round(W * s); view.height = Math.round(H * s);
  ground = buildGround(game, extra, s);
  draw();
}

// ---- TIENDA ----
const cards = {};
function buildShop() {
  TOWER_IDS.forEach((id, i) => {
    const T = TOWERS[id], b = document.createElement("button"), text = document.createElement("span");
    b.type = "button"; b.className = "doc-card"; b.title = `${T.desc} [${i + 1}]`;
    text.innerHTML = `<strong>${T.name}</strong><small>${T.desc}</small><em>${svg("i-coin")}${T.cost[0]}</em>`;
    b.append(icon(towerId(id, 0, 0.3), 128, 1), text);
    b.addEventListener("click", () => setPick(pick === id ? null : id));
    $("shop").insertBefore(b, $("btn-go"));
    cards[id] = b;
  });
}
function setPick(id) {
  if (!game) return;
  if (id && game.gold < TOWERS[id].cost[0]) { play("no"); bump("st-gold"); id = null; }
  pick = id;
  if (id) chosen = null;
  syncUI();
}
function setChosen(t) { chosen = t; if (t) pick = null; syncUI(); }

// ---- INTERFAZ ----
function bump(id) { const e = $(id); e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); }
const text = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
const html = (id, v) => { const e = $(id); if (e.dataset.v !== v) { e.dataset.v = v; e.innerHTML = v; } };
function syncUI() {
  if (!game) return;
  text("v-wave", `${Math.max(1, game.wave)}/${game.waves}`);
  text("v-hp", String(game.lives));
  text("v-gold", String(game.gold));
  $("st-hp").classList.toggle("ouch", game.lives <= LIVES * 0.3);
  for (const id of TOWER_IDS) {
    cards[id].classList.toggle("on", pick === id);
    cards[id].classList.toggle("poor", game.gold < TOWERS[id].cost[0]);
    cards[id].setAttribute("aria-pressed", String(pick === id));
  }
  $("btn-go").disabled = game.phase !== "ready" && game.phase !== "break";
  html("btn-go", game.phase === "ready" ? "¡Empezar!" : game.phase === "break" ? `Oleada en ${Math.ceil(game.timer)}<small>Llamar ya</small>` : `Quedan ${game.left}`);
  syncPop();
}
// Qué viene en la próxima oleada
function syncNext() {
  const box = $("next");
  box.replaceChildren();
  if (game.wave >= game.waves) return;
  const count = {}, lv = enemyLevel(game.level, game.wave);
  for (const e of expandWave(game.level.waves[game.wave])) count[e.kind] = (count[e.kind] || 0) + 1;
  const head = document.createElement("span");
  head.textContent = `Viene · nivel ${lv}`;
  box.append(head, ...Object.entries(count).map(([k, n]) => { const d = document.createElement("div"); d.append(icon(unitId(k, tierOf(lv), "f", "w1"), 64, 1), `x${n}`); return d; }));
}
const num = (n) => String(Math.round(n * 10) / 10);
function syncPop() {
  const pop = $("pop");
  pop.classList.toggle("hidden", !chosen);
  if (!chosen) return;
  const T = TOWERS[chosen.kind], l = chosen.level, a = T.levels[l], b = T.levels[l + 1], cost = game.upgradeCost(chosen);
  const row = (label, x, y) => `${label} ${num(x)}${y !== undefined && num(x) !== num(y) ? ` <b>→ ${num(y)}</b>` : ""}`;
  const rows = chosen.kind === "hut"
    ? [row("Vida de tropa", T.hp[l], T.hp[l + 1]), row("Daño de tropa", a[0], b?.[0]), row("Regresan en", T.respawn[l], T.respawn[l + 1]) + " s"]
    : [row("Daño", a[0], b?.[0]), row("Alcance", a[1], b?.[1]), row("Golpes/s", 1 / a[2], b && 1 / b[2])];
  if (chosen.kind === "ice") rows.push(row("Frena %", (1 - T.slow[l]) * 100, b && (1 - T.slow[l + 1]) * 100));
  text("pop-name", `${T.name} · Nv ${l + 1}/${T.levels.length}`);
  html("pop-info", rows.join("<br>"));
  $("pop-up").disabled = cost === null || game.gold < cost;
  text("pop-up", cost === null ? "Nivel máximo" : `Mejorar ${cost}`);
  text("pop-sell", `Vender ${game.sellValue(chosen)}`);
  const f = $("field"), k = f.clientWidth / W, pw = pop.offsetWidth, ph = pop.offsetHeight, px = sx(chosen.cx, chosen.cy) * k, py = sy(chosen.cx, chosen.cy) * k;
  pop.style.left = `${Math.max(6, px + 52 * k + pw > f.clientWidth - 6 ? px - 52 * k - pw : px + 52 * k)}px`;
  pop.style.top = `${Math.max(6, Math.min(f.clientHeight - ph - 6, py - ph * 0.6))}px`;
}
function banner(msg, bad = false) { const b = $("banner"); b.textContent = msg; b.classList.toggle("bad", bad); b.classList.remove("show"); void b.offsetWidth; b.classList.add("show"); }

function callWave() { if (!game || paused) return; if (game.phase === "ready" || game.phase === "break") { game.nextWave(); syncUI(); } }
function toggleSpeed() { speed = speed === 1 ? 2 : 1; $("btn-speed").textContent = `x${speed}`; $("btn-speed").setAttribute("aria-pressed", String(speed === 2)); }
function syncSound() { $("btn-sound").setAttribute("aria-pressed", String(soundOn)); $("btn-sound").textContent = soundOn ? "Sonido" : "Mudo"; }
function toggleSound() { soundOn = !soundOn; write(localStorage, SFX_PREF, soundOn ? "1" : "0"); syncSound(); play("sell"); }
$("btn-go").addEventListener("click", callWave);
$("btn-speed").addEventListener("click", toggleSpeed);
$("btn-sound").addEventListener("click", toggleSound);
$("btn-pause").addEventListener("click", pause);
$("pop-up").addEventListener("click", () => { if (chosen && !game.upgrade(chosen)) play("no"); syncUI(); });
$("pop-sell").addEventListener("click", () => { if (chosen) { game.sell(chosen); setChosen(null); } });

// ---- MOUSE, TÁCTIL Y TECLADO ----
const pointAt = (e) => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
// Casilla útil más cercana al toque: con el dedo no hace falta ser exacto
function cellNear(px, py, ok, max) {
  let best = null, score = max;
  for (const k of game.build) {
    const [x, y] = k.split(",").map(Number);
    if (!ok(x, y)) continue;
    const d = Math.hypot(sx(x + 0.5, y + 0.5) - px, (sy(x + 0.5, y + 0.5) - py) * 1.6);
    if (d < score) { score = d; best = { x, y }; }
  }
  return best;
}
function towerNear(px, py) { // se puede tocar el cuerpo de la torre, no solo su base
  return game.towers.filter((t) => { const x = sx(t.cx, t.cy), y = sy(t.cx, t.cy); return Math.abs(px - x) < 30 && py < y + 16 && py > y - 66; }).sort((a, b) => b.cx + b.cy - a.cx - a.cy)[0] || null;
}
view.addEventListener("pointermove", (e) => { hover = e.pointerType === "touch" || !game ? null : pointAt(e); });
view.addEventListener("pointerleave", () => { hover = null; });
view.addEventListener("click", (e) => {
  if (!game || paused || game.over) return;
  const [px, py] = pointAt(e);
  if (pick) {
    const c = cellNear(px, py, (x, y) => game.canBuild(x, y), 46);
    if (!c) { play("no"); pick = null; syncUI(); return; }
    game.place(pick, c.x, c.y);
    if (game.gold < TOWERS[pick].cost[0]) pick = null; // sigue elegida mientras alcance el oro
    syncUI();
    return;
  }
  const t = towerNear(px, py);
  setChosen(t === chosen ? null : t);
});
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !game) return;
  const k = e.key.toLowerCase(), n = Number(k);
  if (screenOpen()) { if (paused && (k === "escape" || k === "p")) resume(); return; }
  if (n >= 1 && n <= TOWER_IDS.length) setPick(pick === TOWER_IDS[n - 1] ? null : TOWER_IDS[n - 1]);
  else if (k === " ") { if (document.activeElement?.tagName !== "BUTTON") { e.preventDefault(); callWave(); } }
  else if (k === "escape") { if (pick || chosen) { pick = null; setChosen(null); } else pause(); }
  else if (k === "p") pause();
  else if (k === "f") toggleSpeed();
  else if (k === "s") toggleSound();
});
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

// ---- EFECTOS ----
const TOP = { cannon: 24, archers: 62, gods: 74, ice: 46, hut: 40 }; // altura desde donde dispara cada torre
const BITS = { raider: "#c9694c", thief: "#3e7a72", golem: "#8f8a80", ghost: "#cfeaff", cyclops: "#e39a58", queen: "#b59cff" };
function burst(x, y, color, n, power = 90) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = power * (0.4 + Math.random()); fx.push({ kind: "bit", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 60, r: 1.8 + Math.random() * 3, color, t: 0, life: 0.4 + Math.random() * 0.3 }); }
}
function readEvents() {
  const list = game.events;
  game.events = [];
  for (const e of list) {
    const x = sx(e.x || 0, e.y || 0), y = sy(e.x || 0, e.y || 0);
    play(e.type === "fire" ? e.kind : e.type);
    if (e.type === "build" || e.type === "sell") burst(x, y, "#e9dcc0", 12);
    else if (e.type === "upgrade") { burst(x, y - 24, "#ffd84d", 18, 120); fx.push({ kind: "ring", x, y, r: 46, color: "255,216,77", t: 0, life: 0.4 }); }
    else if (e.type === "hit" && e.kind === "cannon") burst(x, y - 12, "#ffb347", 5, 70);
    else if (e.type === "bolt") fx.push({ kind: "bolt", pts: [[sx(e.from.cx, e.from.cy) + 17, sy(e.from.cx, e.from.cy) - TOP.gods], ...e.pts.map((p) => [sx(p.x, p.y), sy(p.x, p.y) - 18])], seed: Math.random() * 99, t: 0, life: 0.2 });
    else if (e.type === "frost") fx.push({ kind: "frost", ax: sx(e.from.cx, e.from.cy), ay: sy(e.from.cx, e.from.cy) - TOP.ice, x, y, r: e.r * HW * R2, t: 0, life: 0.42 });
    else if (e.type === "kill") { const boss = ENEMIES[e.kind].boss; burst(x, y - 16, BITS[e.kind], boss ? 40 : 9, boss ? 200 : 90); fx.push({ kind: "text", text: `+${e.gold}`, x, y: y - 36, t: 0, life: 0.8 }); if (boss) shake = 9; }
    else if (e.type === "fallen") burst(x, y - 12, "#7db4ff", 7);
    else if (e.type === "slam") { shake = 11; fx.push({ kind: "ring", x, y, r: 300, color: "255,170,80", t: 0, life: 0.55 }, { kind: "ring", x, y, r: 130, color: "255,240,200", t: 0, life: 0.35 }); burst(x, y, "#b59a78", 22, 170); }
    else if (e.type === "veil") fx.push({ kind: "ring", x, y, r: e.r * HW * R2, color: "190,150,255", t: 0, life: 0.7 });
    else if (e.type === "breach") { castleHit = 0.3; shake = Math.max(shake, 4 + e.lives); bump("st-hp"); }
    else if (e.type === "wave") { banner(e.boss ? `Oleada ${e.wave}: ¡viene un jefe!` : `Oleada ${e.wave}`, e.boss); syncNext(); }
    else if (e.type === "boss") banner(e.name, true);
    else if (e.type === "clear") { banner(`+${e.bonus} de oro`); bump("st-gold"); }
    else if (e.type === "won") finish(true);
    else if (e.type === "lost") finish(false);
  }
  return list.length > 0;
}

// ---- DIBUJO ----
function oval(x, y, r, fill, stroke, dash) {
  ctx.beginPath(); ctx.ellipse(x, y, r, r / 2, 0, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { if (dash) ctx.setLineDash(dash); ctx.lineWidth = 2.5; ctx.strokeStyle = stroke; ctx.stroke(); ctx.setLineDash([]); }
}
const drawRange = (x, y, tiles) => oval(sx(x, y), sy(x, y), tiles * HW * R2, "rgba(255,255,255,.2)", "#fff", [8, 6]);
function diamond(x, y, color, pad = 0.07) {
  const p = [[x + pad, y + pad], [x + 1 - pad, y + pad], [x + 1 - pad, y + 1 - pad], [x + pad, y + 1 - pad]];
  ctx.beginPath(); p.forEach(([a, b], i) => ctx[i ? "lineTo" : "moveTo"](sx(a, b), sy(a, b))); ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function bar(x, y, w, k, color, lv) {
  ctx.fillStyle = "#141a30"; ctx.beginPath(); ctx.roundRect(x - w / 2 - 1.5, y - 1.5, w + 3, 7, 2.5); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - w / 2, y, Math.max(1, w * Math.max(0, k)), 4, 1.5); ctx.fill();
  if (lv) { // nivel del enemigo
    ctx.fillStyle = ["#a5602b", "#8f9bb3", "#e0a21a"][tierOf(lv)]; ctx.strokeStyle = "#141a30"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x - w / 2 - 6, y + 2, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = '10px "Lilita One","Trebuchet MS",sans-serif'; ctx.textAlign = "center"; ctx.fillText(lv, x - w / 2 - 6, y + 5.6);
  }
}
const SPEC = { raider: [1, 42, 11, 24], thief: [1, 38, 10, 20], golem: [1, 66, 21, 34], ghost: [1, 44, 11, 24], cyclops: [1.08, 92, 27, 62], queen: [1.05, 74, 20, 56] }; // tamaño, alto de la barra, sombra, ancho de barra
function drawEnemy(e) {
  const x = sx(e.x, e.y), y = sy(e.x, e.y), [k, top, sh, bw] = SPEC[e.kind], swing = (game.time - e.swing) / 0.42;
  const [dir, flip] = facing(e.dx, e.dy);
  const frame = swing < 1 ? `a${Math.min(2, Math.floor(swing * 3))}` : e.held ? "w0" : `w${Math.floor((e.kind === "ghost" || e.kind === "queen" ? game.time * 1.3 : e.d * (e.kind === "golem" || e.kind === "cyclops" ? 1.15 : 1.9)) * 6 + e.id) % 6}`;
  const id = unitId(e.kind, tierOf(e.lv), dir, frame), a = e.hidden ? 0.3 : 1;
  ctx.globalAlpha = a * 0.3; oval(x, y, sh, "#1c1030");
  ctx.globalAlpha = a; put(ctx, id, x, y, k, flip);
  const flash = 1 - (game.time - e.hitAt) / 0.12;
  if (flash > 0) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = flash * 0.55; put(ctx, id, x, y, k, flip); ctx.globalCompositeOperation = "source-over"; }
  ctx.globalAlpha = 1;
  if (e.slowT > 0) { ctx.globalAlpha = 0.75; oval(x, y, sh + 3, "rgba(140,225,255,.55)", "#e6fbff"); ctx.globalAlpha = 1; }
  if (e.hidden) oval(x, y, sh + 2, null, "rgba(255,255,255,.75)", [3, 4]);
  bar(x + 4, y - top, bw, e.hp / e.max, e.hp / e.max > 0.4 ? "#6fd03a" : "#f0503f", e.lv);
}
function drawTroop(s) {
  const x = sx(s.x, s.y), y = sy(s.x, s.y), swing = (game.time - s.swing) / 0.36, [dir, flip] = facing(s.dx, s.dy);
  const frame = swing < 1 ? `a${Math.min(2, Math.floor(swing * 3))}` : s.moving ? `w${Math.floor(game.time * 11 + s.id) % 6}` : "w0";
  ctx.globalAlpha = 0.3; oval(x, y, 10, "#1c1030"); ctx.globalAlpha = 1;
  put(ctx, unitId("soldier", s.hut.level + 1, dir, frame), x, y, 1, flip);
  if (s.hp < s.max) bar(x, y - 36, 20, s.hp / s.max, "#4fa8ff");
}
function drawTower(t) {
  const x = sx(t.cx, t.cy), y = sy(t.cx, t.cy), age = game.time - t.born, pop = age < 0.25 ? 1 + Math.sin(age / 0.25 * Math.PI) * 0.14 : 1, kick = Math.max(0, 1 - (game.time - t.fired) / 0.14);
  const a = t.kind === "cannon" ? t.aim : 0, back = t.kind === "cannon" ? kick * 3.5 : 0;
  put(ctx, towerId(t.kind, t.level, t.aim), x - (Math.cos(a) - Math.sin(a)) * back, y - (Math.cos(a) + Math.sin(a)) * back / 2, pop);
  if (kick > 0 && t.kind === "cannon") { const mx = x + (Math.cos(a) - Math.sin(a)) * 22, my = y - TOP.cannon + (Math.cos(a) + Math.sin(a)) * 11; ctx.globalAlpha = kick; ctx.fillStyle = "#fff1b8"; ctx.beginPath(); ctx.arc(mx, my, 9 * kick + 3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  if (game.time < game.stun) for (let i = 0; i < 3; i++) { const b = game.time * 5 + i * TAU / 3; star(x + Math.cos(b) * 19, y - TOP[t.kind] - 18 + Math.sin(b) * 6, 5.5); }
}
function star(x, y, r) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath();
  ctx.fillStyle = "#ffd84d"; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = "#7a4a00"; ctx.stroke();
}
function drawShot(s) {
  const total = Math.hypot(s.tx - s.from.cx, s.ty - s.from.cy) || 1, k = Math.min(1, 1 - Math.hypot(s.tx - s.x, s.ty - s.y) / total);
  const arc = s.kind === "archers" ? 16 : 7, at = (q) => { const gx = s.from.cx + (s.tx - s.from.cx) * q, gy = s.from.cy + (s.ty - s.from.cy) * q; return [sx(gx, gy), sy(gx, gy) - TOP[s.kind] * (1 - q) - 14 * q - Math.sin(q * Math.PI) * arc]; };
  const [x, y] = at(k);
  if (s.kind === "archers") {
    const [a, b] = at(Math.max(0, k - 0.05)), an = Math.atan2(y - b, x - a), c = Math.cos(an) * 8, d = Math.sin(an) * 8;
    ctx.lineCap = "round"; ctx.lineWidth = 3.6; ctx.strokeStyle = "#3a2718"; ctx.beginPath(); ctx.moveTo(x - c, y - d); ctx.lineTo(x + c, y + d); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#ffe9c2"; ctx.stroke();
    return;
  }
  const hot = s.level >= 5, r = 5 + s.level * 0.35;
  if (hot) { ctx.globalAlpha = 0.45; ctx.fillStyle = s.level === 6 ? "#ff8a2b" : "#b47bff"; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.fillStyle = "#23263a"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU); ctx.fill();
}
function drawFx(f) {
  const k = f.t / f.life;
  if (f.kind === "bit") { ctx.globalAlpha = 1 - k * k; ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - k * 0.5), 0, TAU); ctx.fill(); }
  else if (f.kind === "ring") { ctx.globalAlpha = 1 - k; const q = 1 - (1 - k) ** 3; ctx.lineWidth = 9 * (1 - k) + 2; ctx.strokeStyle = `rgb(${f.color})`; ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * q, f.r * q / 2, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = (1 - k) * 0.16; ctx.fillStyle = `rgb(${f.color})`; ctx.fill(); }
  else if (f.kind === "bolt") {
    ctx.globalAlpha = 1 - k * 0.6; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath();
    f.pts.forEach(([x, y], i) => {
      if (!i) { ctx.moveTo(x, y); return; }
      const [a, b] = f.pts[i - 1], n = 5;
      for (let j = 1; j <= n; j++) { const off = j < n ? Math.sin(f.seed + i * 7 + j * 5) * 9 : 0; ctx.lineTo(a + (x - a) * j / n + off, b + (y - b) * j / n - off * 0.6); }
    });
    ctx.lineWidth = 9; ctx.strokeStyle = "rgba(60,150,255,.55)"; ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = "#8fe0ff"; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
  } else if (f.kind === "frost") { // aliento helado
    ctx.globalAlpha = (1 - k) * 0.5; const q = Math.min(1, k * 2.4), ex = f.ax + (f.x - f.ax) * q, ey = f.ay + (f.y - 8 - f.ay) * q, an = Math.atan2(ey - f.ay, ex - f.ax) + Math.PI / 2, w = f.r * 0.5 * q;
    ctx.fillStyle = "#d9f7ff"; ctx.beginPath(); ctx.moveTo(f.ax, f.ay); ctx.lineTo(ex + Math.cos(an) * w, ey + Math.sin(an) * w * 0.6); ctx.lineTo(ex - Math.cos(an) * w, ey - Math.sin(an) * w * 0.6); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1 - k; oval(f.x, f.y, f.r * q, "rgba(150,228,255,.4)", "#f2fdff");
  } else if (f.kind === "text") { ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2; ctx.font = '17px "Lilita One","Trebuchet MS",sans-serif'; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "#3a2200"; ctx.strokeText(f.text, f.x, f.y - k * 24); ctx.fillStyle = "#ffd84d"; ctx.fillText(f.text, f.x, f.y - k * 24); }
  ctx.globalAlpha = 1;
}
function draw() {
  if (!ground || !game) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(ground, 0, 0);
  ctx.setTransform(scale, 0, 0, scale, (Math.random() - 0.5) * shake * scale, (Math.random() - 0.5) * shake * scale);

  let ghostCell = null;
  if (pick) {
    const blink = 0.3 + Math.sin(performance.now() / 260) * 0.12;
    for (const k of game.build) { const [x, y] = k.split(",").map(Number); if (game.canBuild(x, y)) diamond(x, y, `rgba(190,255,120,${blink})`); }
    if (hover) ghostCell = cellNear(hover[0], hover[1], (x, y) => game.canBuild(x, y), 46);
    if (ghostCell) { diamond(ghostCell.x, ghostCell.y, "rgba(255,255,255,.6)"); drawRange(ghostCell.x + 0.5, ghostCell.y + 0.5, TOWERS[pick].levels[0][1]); }
  }
  if (chosen) {
    diamond(chosen.x, chosen.y, "rgba(255,255,255,.6)");
    const r = TOWERS[chosen.kind].levels[chosen.level][1];
    if (chosen.post) drawRange(chosen.post.x, chosen.post.y, r); else drawRange(chosen.cx, chosen.cy, r);
  }
  // De atrás hacia adelante
  const list = extra.inside.map((o) => [o.x + o.y, () => put(ctx, o.id, sx(o.x, o.y), sy(o.x, o.y), o.s)]);
  for (const p of game.paths) { const q = p.at(0.15); list.push([q.x + q.y - 0.4, () => put(ctx, "gate", sx(q.x, q.y), sy(q.x, q.y), 0.92, q.dy !== 0)]); }
  const cx = game.castle.x + 0.5, cy = game.castle.y + 0.5;
  list.push([cx + cy + 0.5, () => put(ctx, "castle", sx(cx, cy) + (castleHit > 0 ? Math.sin(castleHit * 70) * 3 : 0), sy(cx, cy), 0.8)]);
  for (const t of game.towers) list.push([t.cx + t.cy, () => drawTower(t)]);
  for (const s of game.troops) if (s.hp > 0) list.push([s.x + s.y, () => drawTroop(s)]);
  for (const e of game.enemies) list.push([e.x + e.y, () => drawEnemy(e)]);
  list.sort((a, b) => a[0] - b[0]);
  for (const [, f] of list) f();
  for (const s of game.shots) drawShot(s);
  for (const f of fx) drawFx(f);
  if (ghostCell) { ctx.globalAlpha = 0.75; put(ctx, towerId(pick, 0, 0.3), sx(ghostCell.x + 0.5, ghostCell.y + 0.5), sy(ghostCell.x + 0.5, ghostCell.y + 0.5)); ctx.globalAlpha = 1; }
  view.style.cursor = pick || (hover && towerNear(hover[0], hover[1])) ? "pointer" : "default";
}

// ---- CICLO ----
let last = 0, raf = 0, uiIn = 0;
function start() { last = 0; if (!raf) raf = requestAnimationFrame(loop); }
function loop(now) {
  raf = 0;
  if (!game) return;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  for (let i = 0; i < speed; i++) game.update(dt);
  shake = Math.max(0, shake - dt * 26); castleHit = Math.max(0, castleHit - dt);
  for (const f of fx) { f.t += dt; if (f.kind === "bit") { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 330 * dt; } }
  fx = fx.filter((f) => f.t < f.life);
  uiIn -= dt;
  if (readEvents() || uiIn <= 0) { uiIn = 0.2; syncUI(); }
  draw();
  if (!paused && !game.over) raf = requestAnimationFrame(loop);
}

// ---- ARRANQUE ----
new ResizeObserver(() => { resize(); syncPop(); }).observe(view);
syncSound();
const artReady = loadArt();
const intro = () => {
  $("gate").classList.add("hidden");
  showScreen({ title: "Day of Clash", text: "Construye en los bordes del camino y defiende el castillo en toda la isla.", art: [["castle", 190]], main: "Ver el mapa", act: closeScreen, portal: true });
};
artReady.then(() => {
  buildShop(); showWorld();
  if (read(sessionStorage, AUTH) === "1") { intro(); return; }
  // Entrada directa a la página: pide la misma clave que el portal
  const check = () => {
    if ($("gate-input").value !== ACCESS_KEY) { $("gate-err").textContent = "Clave incorrecta. Respeta mayúsculas y el espacio."; play("no"); return; }
    write(sessionStorage, AUTH, "1");
    intro();
  };
  showScreen({ title: "Day of Clash", text: "", art: [["castle", 150]], main: "Entrar", act: check, portal: true });
  $("gate").classList.remove("hidden");
  $("gate").addEventListener("submit", (e) => { e.preventDefault(); check(); });
  $("gate-input").focus();
}, () => { $("screen-text").textContent = "No se pudieron cargar los dibujos. Recarga la página."; });
