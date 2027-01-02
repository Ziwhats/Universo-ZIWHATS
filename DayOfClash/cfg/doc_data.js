// ============================================================================
// DAY OF CLASH · DATOS (aquí se cambia el balance, sin tocar el motor)
// Distancias en casillas, tiempos en segundos.
// ============================================================================

export const SIZE = 12;      // el campo mide 12 x 12 casillas
export const LIVES = 20;
export const SELL_RATE = 0.7;

// ---- ESTRUCTURAS ----
// cost: construir, mejora a nivel 2, a nivel 3... · levels: [daño, alcance, recarga] por nivel
export const TOWERS = {
  cannon: {
    name: "Cañón", desc: "Golpea a una tropa", cost: [60, 50, 75, 115, 170, 250, 360],
    levels: [[15, 2.6, 0.95], [23, 2.7, 0.92], [35, 2.8, 0.9], [52, 2.9, 0.86], [77, 3, 0.82], [112, 3.1, 0.78], [165, 3.3, 0.74]]
  },
  archers: {
    name: "Arqueros", desc: "Llegan muy lejos", cost: [70, 65, 105, 165, 250],
    levels: [[6, 4.4, 0.6], [10, 4.7, 0.57], [16, 5, 0.54], [25, 5.3, 0.5], [39, 5.7, 0.46]]
  },
  gods: {
    name: "Torre de los dioses", desc: "Rayo que salta a 3 más", cost: [130, 110, 165, 245, 350],
    levels: [[15, 3.1, 1.5], [24, 3.2, 1.45], [38, 3.35, 1.4], [59, 3.5, 1.35], [92, 3.7, 1.3]], jumps: 3, jumpPower: 0.7, jumpRange: 1.7
  },
  ice: {
    name: "Dragón de hielo", desc: "Frena y daña en área", cost: [90, 75, 115, 175, 260],
    levels: [[6, 1.85, 1.05], [10, 1.95, 1], [16, 2.05, 0.96], [25, 2.15, 0.92], [39, 2.3, 0.88]], area: 1.15, slow: [0.62, 0.57, 0.52, 0.47, 0.42], slowTime: 1.6
  },
  hut: {
    name: "Choza de tropas", desc: "Guerreros que bloquean", cost: [80, 70, 110, 170, 250],
    // [daño, alcance, recarga] de cada guerrero, su vida y lo que tarda en volver
    levels: [[5, 1.7, 1], [8, 1.7, 0.96], [13, 1.8, 0.92], [20, 1.9, 0.88], [32, 2, 0.84]], hp: [75, 125, 205, 330, 530], respawn: [11, 10.5, 10, 9.5, 9], troops: 3
  }
};
export const TOWER_IDS = Object.keys(TOWERS);

// ---- EJÉRCITO ----  armor: se resta a cada golpe · lives: vidas que quita al llegar
export const ENEMIES = {
  raider: { name: "Saqueador", hp: 52, speed: 0.85, gold: 5, dmg: 7, rate: 1, lives: 1 },
  thief: { name: "Ladrón", hp: 27, speed: 1.9, gold: 5, dmg: 4, rate: 0.7, lives: 1 },
  golem: { name: "Gólem", hp: 330, speed: 0.44, gold: 18, dmg: 20, rate: 1.6, lives: 3, armor: 4 },
  ghost: { name: "Fantasma", hp: 66, speed: 0.8, gold: 8, dmg: 7, rate: 1, lives: 1, hide: 3, show: 3.5 },
  cyclops: { name: "Cíclope", hp: 1500, speed: 0.3, gold: 110, dmg: 75, rate: 1.8, lives: 10, armor: 4, boss: true, slam: 4, stun: 1.3 },
  queen: { name: "Reina espectral", hp: 1150, speed: 0.38, gold: 110, dmg: 45, rate: 1.2, lives: 10, armor: 2, boss: true, veil: 7, veilTime: 3, veilRange: 2.2 }
};
// Cada nivel del enemigo: más vida, más daño y un poco más de oro
export const hpAt = (kind, lv) => Math.round(ENEMIES[kind].hp * 1.27 ** (lv - 1));
export const dmgAt = (kind, lv) => ENEMIES[kind].dmg * 1.17 ** (lv - 1);
export const goldAt = (kind, lv) => Math.round(ENEMIES[kind].gold * (1 + 0.1 * (lv - 1)));
export const tierOf = (lv) => (lv < 5 ? 0 : lv < 9 ? 1 : 2); // aspecto: bronce, plata, oro
const GAP = { raider: 0.95, thief: 0.5, golem: 2.4, ghost: 0.95, cyclops: 6, queen: 6 };

// ---- NIVELES ----
// paths: esquinas del camino en casillas; la última es el castillo. Varios caminos = varias entradas.
// waves: "12r 6t" = 12 saqueadores y luego 6 ladrones (r saqueador, t ladrón, g gólem, f fantasma, c cíclope, q reina)
//        "+" hace que el grupo salga a la vez que el anterior
// lv: nivel de los enemigos en la primera oleada · step: cuánto sube por oleada
export const LEVELS = [
  { name: "Claro del Roble", biome: "prado", gold: 220, lv: 1, step: 0.4, paths: [[[-1, 3], [8, 3], [8, 9]]],
    waves: ["8r", "12r", "8r 8t", "14r +8t", "16r 3g +6t"] },
  { name: "Río Seco", biome: "prado", gold: 220, lv: 1.8, step: 0.45, paths: [[[-1, 1], [9, 1], [9, 5], [3, 5], [3, 9]]],
    waves: ["10r", "10r 10t", "14r 2g", "18t +10r", "16r 4g +10t"] },
  { name: "Cueva del Ojo", biome: "prado", gold: 230, lv: 2.5, step: 0.45, paths: [[[2, -1], [2, 9], [6, 9], [6, 2], [9, 2], [9, 9]]],
    waves: ["12r", "14r 10t", "8f", "14r 4g", "12f +14t", "14r 3g 1c"] },
  { name: "Cruce del Cactus", biome: "desierto", gold: 380, lv: 3, step: 0.5, paths: [[[-1, 2], [6, 2], [6, 9]], [[12, 5], [6, 5], [6, 9]]],
    waves: ["12r", "14t", "10r +6f", "4g +10r", "12f +12t", "16r 5g +10t"] },
  { name: "Espiral de Arena", biome: "desierto", gold: 480, lv: 3.5, step: 0.5, paths: [[[-1, 0], [11, 0], [11, 11], [0, 11], [0, 4], [6, 4], [6, 7]]],
    waves: ["14r", "18t +6r", "5g 10r", "14f +10r", "8g +16t", "12f 1c +14r"] },
  { name: "Paso Helado", biome: "nieve", gold: 620, lv: 4, step: 0.5, paths: [[[1, -1], [1, 3], [5, 3], [5, 6], [9, 6], [9, 9]]],
    waves: ["12r +6t", "12f", "4g +12r", "22t +6f", "6g +10f", "18r +12t", "12f 1q +10r"] },
  { name: "Dos Ventiscas", biome: "nieve", gold: 1100, lv: 4.6, step: 0.5, paths: [[[-1, 1], [4, 1], [4, 5], [1, 5], [1, 9], [6, 9]], [[12, 1], [8, 1], [8, 5], [11, 5], [11, 9], [6, 9]]],
    waves: ["16r", "24t", "14f +10r", "7g +12t", "18f +16t", "10g +12r", "16f 1q +16t"] },
  { name: "Nudo Glaciar", biome: "nieve", gold: 540, lv: 5.2, step: 0.5, paths: [[[-1, 6], [9, 6], [9, 2], [4, 2], [4, 9]]],
    waves: ["16r +8t", "14f", "7g", "26t +8f", "9g +12r", "18f +16t", "16r 1c +7g"] },
  { name: "Río de Lava", biome: "volcan", gold: 1320, lv: 5.5, step: 0.5, paths: [[[3, -1], [3, 3], [9, 3], [9, 7], [2, 7], [2, 10]], [[12, 5], [9, 5], [9, 7], [2, 7], [2, 10]]],
    waves: ["16r +8t", "14f +8r", "8g +10t", "30t", "11g +12f", "22r +16f", "1c +20t 7g", "8g +14f 1q"] },
  { name: "Trono del Cíclope", biome: "volcan", gold: 1780, lv: 5.6, step: 0.45, paths: [[[-1, 2], [5, 2], [5, 5], [1, 5], [1, 9], [8, 9]], [[12, 0], [8, 0], [8, 3], [11, 3], [11, 7], [8, 7], [8, 9]]],
    waves: ["18r +8t", "12f +6r", "6g +12t", "34t +8f", "9g +14r", "1c +16f", "6g +18t 1q", "12f 1c +16f 1q"] }
];
const CODE = { r: "raider", t: "thief", g: "golem", f: "ghost", c: "cyclops", q: "queen" };
// Convierte una oleada en lista de salidas: [{ kind, at }]
export function expandWave(text) {
  const out = [];
  let start = 0, end = 0;
  for (const part of text.split(" ")) {
    const [, plus, n, c] = part.match(/^(\+?)(\d+)(\w)$/), kind = CODE[c];
    if (!plus) start = end;
    for (let i = 0; i < n; i++) out.push({ kind, at: start + i * GAP[kind] });
    end = Math.max(end, start + n * GAP[kind]);
  }
  return out.sort((a, b) => a.at - b.at);
}
export const enemyLevel = (level, wave) => Math.max(1, Math.floor(level.lv + level.step * wave));
// Pausa antes de una oleada: de 5 a 10 segundos según lo que viene
export function breakBefore(level, wave) {
  const danger = (w) => expandWave(level.waves[w]).reduce((t, e) => t + hpAt(e.kind, enemyLevel(level, w)), 0);
  const all = level.waves.map((_, i) => danger(i)), list = expandWave(level.waves[wave]);
  const type = list.some((e) => ENEMIES[e.kind].boss) ? 2 : list.some((e) => e.kind === "golem") ? 1 : 0;
  return Math.max(5, Math.min(10, Math.round(5 + 3 * all[wave] / Math.max(...all) + type)));
}
