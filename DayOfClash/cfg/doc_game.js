// ============================================================================
// DAY OF CLASH · REGLAS (sin pantalla: solo números)
// La pantalla lee este estado y vacía `events` para dibujar efectos y sonidos.
// ============================================================================
import { SIZE, LIVES, SELL_RATE, TOWERS, ENEMIES, LEVELS, hpAt, dmgAt, goldAt, expandWave, enemyLevel, breakBefore } from "./doc_data.js?v=20270102c";

const key = (x, y) => `${x},${y}`, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// ---- CAMINO ----
export class Path {
  constructor(corners) {
    this.nodes = corners.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5, d: 0 }));
    for (let i = 1; i < this.nodes.length; i++) this.nodes[i].d = this.nodes[i - 1].d + dist(this.nodes[i], this.nodes[i - 1]);
    this.len = this.nodes[this.nodes.length - 1].d;
  }
  at(d) {
    const n = this.nodes;
    let i = 1;
    while (i < n.length - 1 && d > n[i].d) i++;
    const a = n[i - 1], b = n[i], t = Math.max(0, Math.min(1, (d - a.d) / (b.d - a.d)));
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dx: Math.sign(b.x - a.x), dy: Math.sign(b.y - a.y) };
  }
}
// Casillas de un nivel: camino, bordes donde se construye y castillo
export function layout(level) {
  const paths = level.paths.map((p) => new Path(p)), road = new Set(), build = new Set();
  paths.forEach((p) => { for (let d = 0; d <= p.len; d += 0.5) { const q = p.at(d); road.add(key(Math.floor(q.x), Math.floor(q.y))); } });
  const [cx, cy] = level.paths[0][level.paths[0].length - 1];
  for (const k of road) {
    const [x, y] = k.split(",").map(Number);
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + i, b = y + j;
      if (a >= 0 && b >= 0 && a < SIZE && b < SIZE && !road.has(key(a, b)) && Math.max(Math.abs(a - cx), Math.abs(b - cy)) > 1) build.add(key(a, b));
    }
  }
  return { paths, road, build, castle: { x: cx, y: cy } };
}

export class Game {
  constructor(index, rand = Math.random) {
    this.level = LEVELS[index];
    this.rand = rand;
    Object.assign(this, layout(this.level));
    this.gold = this.level.gold;
    this.lives = LIVES;
    this.wave = 0;            // oleadas que ya salieron
    this.phase = "ready";     // ready | fight | break | won | lost
    this.timer = 0;           // cuenta atrás entre oleadas
    this.time = 0;
    this.kills = 0;
    this.stun = 0;            // torres aturdidas hasta este momento
    this.towers = []; this.enemies = []; this.troops = []; this.shots = []; this.queue = []; this.events = [];
    this.uid = 1;
  }
  emit(type, data = {}) { this.events.push({ type, ...data }); }
  get over() { return this.phase === "won" || this.phase === "lost"; }
  get left() { return this.queue.length + this.enemies.length; }
  get waves() { return this.level.waves.length; }
  get stars() { return this.lives >= LIVES * 0.9 ? 3 : this.lives >= LIVES * 0.5 ? 2 : 1; }

  // ---- CONSTRUIR ----
  towerAt(x, y) { return this.towers.find((t) => t.x === x && t.y === y) || null; }
  canBuild(x, y) { return this.build.has(key(x, y)) && !this.towerAt(x, y); }
  place(kind, x, y) {
    const cost = TOWERS[kind].cost[0];
    if (this.over || !this.canBuild(x, y) || this.gold < cost) return null;
    this.gold -= cost;
    const t = { id: this.uid++, kind, x, y, cx: x + 0.5, cy: y + 0.5, level: 0, spent: cost, cd: 0, aim: 0.8, fired: -9, born: this.time };
    this.towers.push(t);
    if (kind === "hut") this.openHut(t);
    this.emit("build", { x: t.cx, y: t.cy });
    return t;
  }
  upgradeCost(t) { return TOWERS[t.kind].cost[t.level + 1] ?? null; }
  upgrade(t) {
    const cost = this.upgradeCost(t);
    if (this.over || cost === null || this.gold < cost) return false;
    this.gold -= cost;
    t.spent += cost; t.level++; t.born = this.time;
    // Las tropas mejoran con su choza y quedan curadas
    for (const s of this.troops) if (s.hut === t) { s.max = TOWERS.hut.hp[t.level]; s.hp = s.max; }
    this.emit("upgrade", { x: t.cx, y: t.cy });
    return true;
  }
  sellValue(t) { return Math.floor(t.spent * SELL_RATE); }
  sell(t) {
    if (this.over) return;
    this.gold += this.sellValue(t);
    this.towers = this.towers.filter((o) => o !== t);
    this.troops = this.troops.filter((s) => s.hut !== t);
    this.emit("sell", { x: t.cx, y: t.cy });
  }

  // ---- CHOZA ----
  openHut(t) {
    // Punto de guardia: el lugar del camino más cercano a la choza
    let best = 1e9;
    for (const p of this.paths) for (let d = 0.6; d < p.len - 1.6; d += 0.1) { const q = p.at(d), k = dist(q, { x: t.cx, y: t.cy }); if (k < best - 0.001) { best = k; t.post = q; } }
    for (let i = 0; i < TOWERS.hut.troops; i++) this.troops.push({ id: this.uid++, hut: t, slot: i, x: t.cx, y: t.cy, hp: 0, max: 0, back: 0.3 + i * 0.35, foe: null, cd: 0, hitAt: -9, swing: -9, dx: 1, dy: 0, moving: false });
  }
  postOf(s) { const a = s.slot * 2.1 + 0.5; return { x: s.hut.post.x + Math.cos(a) * 0.33, y: s.hut.post.y + Math.sin(a) * 0.33 }; }
  updateTroop(s, dt) {
    const H = TOWERS.hut, lv = s.hut.level, [dmg, range, rate] = H.levels[lv];
    if (s.hp <= 0) { // esperando volver; aturdida, la choza no entrena
      if (this.time >= this.stun) s.back -= dt;
      if (s.back <= 0) { s.hp = s.max = H.hp[lv]; s.x = s.hut.cx; s.y = s.hut.cy; s.foe = null; }
      return;
    }
    if (s.foe && (s.foe.gone || dist(s.foe, s.hut.post) > range + 0.4)) s.foe = null;
    if (!s.foe) {
      // Primero a quien nadie está deteniendo
      let score = 1e9;
      for (const e of this.enemies) {
        const k = dist(e, s.hut.post);
        if (k > range) continue;
        const v = k + this.holders(e) * 3;
        if (v < score) { score = v; s.foe = e; }
      }
    }
    const reach = s.foe ? 0.34 + (ENEMIES[s.foe.kind].boss ? 0.22 : s.foe.kind === "golem" ? 0.12 : 0) : 0.04;
    const to = s.foe || this.postOf(s), gap = dist(s, to);
    s.moving = gap > reach;
    if (gap > 0.01) { s.dx = to.x - s.x; s.dy = to.y - s.y; }
    if (s.moving) { const step = Math.min(gap - reach, 1.7 * dt); s.x += s.dx / gap * step; s.y += s.dy / gap * step; }
    s.cd -= dt;
    if (s.foe && !s.moving && s.cd <= 0) { s.cd = rate; s.swing = this.time; this.hurt(s.foe, dmg); this.emit("clash"); }
    if (!s.foe) s.hp = Math.min(s.max, s.hp + s.max * 0.06 * dt);
  }
  holders(e) { let n = 0; for (const s of this.troops) if (s.foe === e && s.hp > 0) n++; return n; }

  // ---- OLEADAS ----
  nextWave() { // la primera la llama el jugador; las demás salen solas (o antes, con el botón)
    if (this.over || this.wave >= this.waves || this.phase === "fight") return;
    this.enemyLv = enemyLevel(this.level, this.wave);
    this.queue = expandWave(this.level.waves[this.wave]).map((e, i) => ({ kind: e.kind, at: this.time + 0.3 + e.at, path: i % this.paths.length }));
    this.wave++;
    this.phase = "fight";
    this.emit("wave", { wave: this.wave, boss: this.queue.some((e) => ENEMIES[e.kind].boss) });
  }
  spawn({ kind, path }) {
    const E = ENEMIES[kind], lv = this.enemyLv, hp = hpAt(kind, lv), lane = E.boss || kind === "golem" ? 0 : (this.rand() - 0.5) * 0.42;
    const e = { id: this.uid++, kind, lv, hp, max: hp, speed: E.speed, armor: E.armor || 0, path: this.paths[path], d: 0, lane, slow: 1, slowT: 0, hitAt: -9, swing: -9, cd: 0, born: this.time, next: this.time + (E.slam || E.veil || 0), veil: 0, hidden: false, held: false };
    this.move(e);
    this.enemies.push(e);
    if (E.boss) this.emit("boss", { name: E.name });
  }
  move(e) {
    const p = e.path.at(e.d);
    e.x = p.x + p.dy * e.lane; e.y = p.y + p.dx * e.lane; e.dx = p.dx; e.dy = p.dy;
  }

  update(dt) {
    if (this.over) return;
    this.time += dt;
    if (this.phase === "break") { this.timer -= dt; if (this.timer <= 0) this.nextWave(); }
    while (this.queue.length && this.queue[0].at <= this.time) this.spawn(this.queue.shift());
    for (const s of this.troops) this.updateTroop(s, dt);
    for (const e of this.enemies) this.updateEnemy(e, dt);
    if (this.time >= this.stun) for (const t of this.towers) if (t.kind !== "hut") this.updateTower(t, dt);
    for (const s of this.shots) this.updateShot(s, dt);
    this.shots = this.shots.filter((s) => !s.done);
    this.enemies = this.enemies.filter((e) => !e.gone);

    if (this.lives <= 0) { this.phase = "lost"; this.queue = []; this.emit("lost"); return; }
    if (this.phase === "fight" && !this.left) {
      if (this.wave >= this.waves) { this.phase = "won"; this.emit("won"); return; }
      const bonus = 30 + this.wave * 8;
      this.gold += bonus;
      this.phase = "break";
      this.timer = this.pause = breakBefore(this.level, this.wave);
      this.emit("clear", { bonus });
    }
  }

  // ---- ENEMIGOS ----
  updateEnemy(e, dt) {
    if (e.gone) return;
    const E = ENEMIES[e.kind], age = this.time - e.born;
    if (e.slowT > 0) e.slowT -= dt;
    // Fantasmas: 3 s invisibles para las torres, luego se dejan ver un rato
    e.hidden = this.time < e.veil || (!!E.hide && age % (E.hide + E.show) < E.hide);
    if (E.slam && this.time >= e.next) { e.next += E.slam; e.swing = this.time; this.stun = this.time + E.stun; this.emit("slam", { x: e.x, y: e.y }); }
    if (E.veil && this.time >= e.next) {
      e.next += E.veil; e.swing = this.time;
      for (const o of this.enemies) if (dist(o, e) <= E.veilRange) o.veil = this.time + E.veilTime;
      this.emit("veil", { x: e.x, y: e.y, r: E.veilRange });
    }
    // Si un guerrero lo alcanza, se detiene a pelear
    const foe = this.troops.find((s) => s.foe === e && s.hp > 0 && !s.moving);
    e.held = !!foe;
    e.cd -= dt;
    if (foe) {
      if (e.cd <= 0) {
        e.cd = E.rate; e.swing = this.time; foe.hp -= dmgAt(e.kind, e.lv); foe.hitAt = this.time;
        if (foe.hp <= 0) { foe.back = TOWERS.hut.respawn[foe.hut.level]; this.emit("fallen", { x: foe.x, y: foe.y }); foe.foe = null; }
      }
      return;
    }
    e.d += e.speed * (e.slowT > 0 ? e.slow : 1) * dt;
    this.move(e);
    if (e.d >= e.path.len - 1) { e.gone = true; this.lives = Math.max(0, this.lives - E.lives); this.emit("breach", { x: e.x, y: e.y, lives: E.lives }); }
  }
  hurt(e, dmg) {
    if (e.gone) return;
    e.hp -= Math.max(dmg * 0.3, dmg - e.armor);
    e.hitAt = this.time;
    if (e.hp > 0) return;
    e.gone = true;
    const gold = goldAt(e.kind, e.lv);
    this.gold += gold; this.kills++;
    this.emit("kill", { x: e.x, y: e.y, gold, kind: e.kind });
  }

  // ---- TORRES ----
  updateTower(t, dt) {
    t.cd -= dt;
    const T = TOWERS[t.kind], [dmg, range, rate] = T.levels[t.level], me = { x: t.cx, y: t.cy };
    // Apunta al que está más cerca del castillo; el dragón prefiere a quien aún no está frenado
    let best = null, score = -1e9;
    for (const e of this.enemies) {
      if (e.gone || e.hidden || dist(e, me) > range) continue;
      const s = e.d - e.path.len + (T.slow && e.slowT <= 0.2 ? 50 : 0);
      if (s > score) { score = s; best = e; }
    }
    if (!best) return;
    t.aim = Math.atan2(best.y - me.y, best.x - me.x);
    if (t.cd > 0) return;
    t.cd = rate; t.fired = this.time;
    this.emit("fire", { kind: t.kind });
    if (t.kind === "gods") this.lightning(t, best, dmg);
    else if (t.kind === "ice") {
      for (const e of this.enemies) if (!e.hidden && dist(e, best) <= T.area && dist(e, me) <= range + 0.5) {
        e.slow = ENEMIES[e.kind].boss ? Math.max(0.72, T.slow[t.level]) : e.slowT > 0 ? Math.min(e.slow, T.slow[t.level]) : T.slow[t.level];
        e.slowT = T.slowTime;
        this.hurt(e, dmg);
      }
      this.emit("frost", { from: t, x: best.x, y: best.y, r: T.area });
    } else this.shots.push({ kind: t.kind, level: t.level, from: t, x: t.cx, y: t.cy, t: 0, target: best, tx: best.x, ty: best.y, dmg, speed: t.kind === "archers" ? 9.5 : 8 });
  }
  lightning(t, first, dmg) {
    const T = TOWERS.gods, hit = [first];
    while (hit.length <= T.jumps) {
      const from = hit[hit.length - 1];
      const next = this.enemies.filter((e) => !e.gone && !e.hidden && !hit.includes(e) && dist(e, from) <= T.jumpRange).sort((a, b) => dist(a, from) - dist(b, from))[0];
      if (!next) break;
      hit.push(next);
    }
    this.emit("bolt", { from: t, pts: hit.map((e) => ({ x: e.x, y: e.y })) });
    hit.forEach((e, i) => this.hurt(e, i ? dmg * T.jumpPower : dmg));
  }
  updateShot(s, dt) {
    if (!s.target.gone) { s.tx = s.target.x; s.ty = s.target.y; }
    const gap = Math.hypot(s.tx - s.x, s.ty - s.y), step = s.speed * dt;
    s.t += dt;
    if (gap > step) { s.x += (s.tx - s.x) / gap * step; s.y += (s.ty - s.y) / gap * step; s.left = gap; return; }
    s.done = true;
    if (!s.target.gone) this.hurt(s.target, s.dmg);
    this.emit("hit", { kind: s.kind, x: s.tx, y: s.ty });
  }
}
