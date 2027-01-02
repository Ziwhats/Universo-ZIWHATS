// ============================================================================
// DAY OF CLASH · REGLAS (sin pantalla: solo números)
// La pantalla lee este estado y vacía `events` para dibujar efectos y sonidos.
// ============================================================================
import { COLS, ROWS, PATH, DECOR, POND, TOWERS, ENEMIES, SELL_RATE, START_GOLD, CASTLE_HP, LAST_DAY, dayBonus, hpScale, groupsFor } from "./doc_data.js?v=20270102b";

// Camino en centros de casilla, con la distancia acumulada
const NODES = PATH.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, d: 0 }));
for (let i = 1; i < NODES.length; i++) NODES[i].d = NODES[i - 1].d + Math.hypot(NODES[i].x - NODES[i - 1].x, NODES[i].y - NODES[i - 1].y);
export const PATH_LEN = NODES[NODES.length - 1].d;
export function pointAt(d) {
  let i = 1;
  while (i < NODES.length - 1 && d > NODES[i].d) i++;
  const a = NODES[i - 1], b = NODES[i], t = Math.max(0, (d - a.d) / (b.d - a.d));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dir: Math.sign(b.x - a.x) };
}

const key = (x, y) => `${x},${y}`;
const blocked = new Set(DECOR.map(([, x, y]) => key(x, y)));
for (let y = 0; y < POND.h; y++) for (let x = 0; x < POND.w; x++) blocked.add(key(POND.x + x, POND.y + y));
for (let d = 0; d <= PATH_LEN; d += 0.5) { const p = pointAt(d); blocked.add(key(Math.floor(p.x), Math.floor(p.y))); }
for (let y = 4; y <= 7; y++) for (let x = 13; x < COLS; x++) blocked.add(key(x, y)); // castillo

export class Game {
  constructor() {
    this.gold = START_GOLD;
    this.hp = CASTLE_HP;
    this.day = 1;
    this.phase = "prep"; // prep | fight | won | lost
    this.endless = false;
    this.time = 0;
    this.kills = 0;
    this.towers = [];
    this.enemies = [];
    this.shots = [];
    this.queue = [];
    this.events = [];
    this.uid = 1;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }

  towerAt(x, y) { return this.towers.find((t) => t.x === x && t.y === y) || null; }
  canBuild(x, y) { return x >= 0 && y >= 0 && x < COLS && y < ROWS && !blocked.has(key(x, y)) && !this.towerAt(x, y); }
  build(kind, x, y) {
    const cost = TOWERS[kind].cost[0];
    if (this.over || !this.canBuild(x, y) || this.gold < cost) return null;
    this.gold -= cost;
    const t = { id: this.uid++, kind, x, y, level: 0, spent: cost, cd: 0, aim: 0, fired: -9, born: this.time };
    this.towers.push(t);
    this.emit("build", { x: x + 0.5, y: y + 0.5 });
    return t;
  }
  upgradeCost(t) { return TOWERS[t.kind].cost[t.level + 1] ?? null; }
  upgrade(t) {
    const cost = this.upgradeCost(t);
    if (this.over || cost === null || this.gold < cost) return false;
    this.gold -= cost;
    t.spent += cost;
    t.level++;
    t.born = this.time;
    this.emit("upgrade", { x: t.x + 0.5, y: t.y + 0.5 });
    return true;
  }
  sellValue(t) { return Math.floor(t.spent * SELL_RATE); }
  sell(t) {
    if (this.over) return;
    this.gold += this.sellValue(t);
    this.towers = this.towers.filter((o) => o !== t);
    this.emit("sell", { x: t.x + 0.5, y: t.y + 0.5, gold: this.sellValue(t) });
  }

  get over() { return this.phase === "won" || this.phase === "lost"; }
  get left() { return this.queue.length + this.enemies.length; }

  startDay() {
    if (this.phase !== "prep") return;
    this.phase = "fight";
    let at = this.time + 0.4;
    for (const [kind, count, gap, wait] of groupsFor(this.day)) {
      at += wait;
      for (let i = 0; i < count; i++) { this.queue.push({ kind, at }); at += gap; }
    }
    this.emit("day", { day: this.day });
  }
  continueEndless() {
    if (this.phase !== "won") return;
    this.endless = true;
    this.phase = "prep";
    this.day++;
  }

  update(dt) {
    if (this.over) return;
    this.time += dt;
    while (this.queue.length && this.queue[0].at <= this.time) this.spawn(this.queue.shift().kind);
    for (const e of this.enemies) {
      if (e.slowT > 0) e.slowT -= dt;
      e.d += e.speed * (e.slowT > 0 ? e.slow : 1) * dt;
      Object.assign(e, this.place(e));
      if (e.d >= PATH_LEN - 0.9) {
        e.gone = true;
        this.hp = Math.max(0, this.hp - e.dmg);
        this.emit("breach", { x: e.x, y: e.y, dmg: e.dmg });
      }
    }
    for (const t of this.towers) this.updateTower(t, dt);
    for (const s of this.shots) this.updateShot(s, dt);
    this.shots = this.shots.filter((s) => !s.done);
    this.enemies = this.enemies.filter((e) => !e.gone);

    if (this.hp <= 0) { this.phase = "lost"; this.queue = []; this.emit("lost"); return; }
    if (this.phase === "fight" && !this.left) {
      const bonus = dayBonus(this.day);
      this.gold += bonus;
      if (this.day >= LAST_DAY && !this.endless) { this.phase = "won"; this.emit("won"); return; }
      this.emit("dayEnd", { day: this.day, bonus });
      this.day++;
      this.phase = "prep";
    }
  }
  place(e) {
    const p = pointAt(e.d);
    return { x: p.x, y: p.y + e.lane, dir: p.dir || e.dir };
  }
  spawn(kind) {
    const k = ENEMIES[kind], hp = Math.round(k.hp * hpScale(this.day));
    const e = { id: this.uid++, kind, hp, max: hp, speed: k.speed, dmg: k.dmg, gold: k.gold, size: k.size, armor: k.armor || 0, d: 0, lane: kind === "boss" ? 0 : (Math.random() - 0.5) * 0.34, dir: 1, slow: 1, slowT: 0, hit: -9 };
    Object.assign(e, this.place(e));
    this.enemies.push(e);
  }

  updateTower(t, dt) {
    t.cd -= dt;
    const T = TOWERS[t.kind], [dmg, range, rate] = T.levels[t.level], cx = t.x + 0.5, cy = t.y + 0.5;
    // Apunta al que está más cerca del castillo. El cristal prefiere a quien aún no está frenado.
    let best = null, score = -1;
    for (const e of this.enemies) {
      if (e.gone || Math.hypot(e.x - cx, e.y - cy) > range) continue;
      const s = e.d + (T.slow && e.slowT <= 0 ? 100 : 0);
      if (s > score) { score = s; best = e; }
    }
    if (!best) return;
    t.aim = Math.atan2(best.y - cy, best.x - cx);
    if (t.cd > 0) return;
    t.cd = rate;
    t.fired = this.time;
    this.emit("fire", { kind: t.kind });
    if (T.shot === "bolt") this.chain(t, best, dmg, T.chain[t.level]);
    else this.shots.push({ kind: T.shot, x: cx, y: cy - 0.45, tx: best.x, ty: best.y, target: best, dmg, splash: T.splash || 0, slow: T.slow ? T.slow[t.level] : 0, slowTime: T.slowTime || 0, speed: T.shot === "arrow" ? 11 : 6.5, a: t.aim });
  }
  chain(t, first, dmg, jumps) {
    const pts = [{ x: t.x + 0.5, y: t.y - 0.25 }], seen = new Set();
    let cur = first;
    while (cur && seen.size < jumps) {
      seen.add(cur);
      pts.push({ x: cur.x, y: cur.y - 0.2 });
      this.hurt(cur, dmg * 0.85 ** (seen.size - 1));
      const from = cur;
      cur = this.enemies.filter((e) => !e.gone && !seen.has(e) && Math.hypot(e.x - from.x, e.y - from.y) < 1.5)
        .sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0];
    }
    this.emit("bolt", { pts });
  }
  updateShot(s, dt) {
    if (!s.target.gone) { s.tx = s.target.x; s.ty = s.target.y - 0.15; }
    const dx = s.tx - s.x, dy = s.ty - s.y, dist = Math.hypot(dx, dy), step = s.speed * dt;
    s.a = Math.atan2(dy, dx);
    if (dist > step) { s.x += dx / dist * step; s.y += dy / dist * step; return; }
    s.done = true;
    if (s.splash) {
      for (const e of this.enemies) {
        if (e.gone || Math.hypot(e.x - s.tx, e.y - s.ty) > s.splash) continue;
        if (s.slow) { e.slow = e.slowT > 0 ? Math.min(e.slow, s.slow) : s.slow; if (e.kind === "boss") e.slow = Math.max(e.slow, 0.7); e.slowT = s.slowTime; }
        this.hurt(e, s.dmg);
      }
      this.emit("blast", { x: s.tx, y: s.ty, r: s.splash, ice: !!s.slow });
    } else if (!s.target.gone) this.hurt(s.target, s.dmg);
  }
  hurt(e, dmg) {
    e.hp -= Math.max(1, dmg - e.armor);
    e.hit = this.time;
    if (e.hp > 0 || e.gone) return;
    e.gone = true;
    this.gold += e.gold;
    this.kills++;
    this.emit("kill", { x: e.x, y: e.y, gold: e.gold, kind: e.kind });
  }
}
