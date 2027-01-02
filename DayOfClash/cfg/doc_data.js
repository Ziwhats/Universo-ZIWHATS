// ============================================================================
// DAY OF CLASH · DATOS (aquí se cambia el balance, sin tocar el motor)
// Distancias en casillas, tiempos en segundos.
// ============================================================================

export const COLS = 16, ROWS = 9, TILE = 60;

// Camino: esquinas en coordenadas de casilla. El castillo está en la última.
export const PATH = [[-1, 2], [3, 2], [3, 6], [7, 6], [7, 2], [11, 2], [11, 6], [14, 6]];

// Adornos: también bloquean la construcción
export const DECOR = [
  ["tree", 0, 0], ["tree", 1, 0], ["rock", 5, 0], ["tree", 9, 0], ["tree", 14, 0], ["tree", 15, 0], ["tree", 15, 1], ["rock", 13, 1],
  ["tree", 0, 5], ["rock", 0, 7], ["tree", 0, 8], ["tree", 1, 8], ["rock", 5, 8], ["tree", 9, 8], ["tree", 12, 8], ["bush", 9, 4], ["bush", 5, 3], ["bush", 15, 3]
];
export const POND = { x: 1, y: 4, w: 1, h: 1 };

// levels: [daño, alcance, recarga] por nivel · cost: construir, mejora 2, mejora 3
export const TOWERS = {
  archer: { name: "Arqueros", desc: "Rápidos, a un solo enemigo", cost: [50, 45, 80], levels: [[10, 2.6, 0.62], [17, 2.8, 0.55], [28, 3.1, 0.48]], shot: "arrow" },
  cannon: { name: "Cañón", desc: "Lento, golpea en área", cost: [90, 80, 130], levels: [[24, 2.3, 1.6], [42, 2.45, 1.5], [72, 2.65, 1.4]], shot: "ball", splash: 0.95 },
  ice: { name: "Cristal", desc: "Frena a los enemigos", cost: [75, 60, 100], levels: [[5, 2.1, 1.1], [9, 2.3, 1], [15, 2.5, 0.9]], shot: "ice", splash: 0.8, slow: [0.55, 0.45, 0.35], slowTime: 1.7 },
  storm: { name: "Bobina", desc: "Rayo que salta entre enemigos", cost: [130, 110, 170], levels: [[18, 2.5, 1.25], [30, 2.65, 1.15], [50, 2.9, 1.05]], shot: "bolt", chain: [3, 4, 5] }
};
export const TOWER_IDS = Object.keys(TOWERS);
export const SELL_RATE = 0.7;

// armor: se resta a cada golpe (las flechas lo sienten más que el cañón)
export const ENEMIES = {
  grunt: { name: "Cascudo", hp: 42, speed: 1, gold: 6, dmg: 1, size: 1 },
  runner: { name: "Zumbón", hp: 30, speed: 1.9, gold: 6, dmg: 1, size: 0.9 },
  brute: { name: "Mazote", hp: 165, speed: 0.62, gold: 15, dmg: 2, size: 1.35, armor: 5 },
  boss: { name: "Rey Bravo", hp: 950, speed: 0.46, gold: 120, dmg: 10, size: 1.9, armor: 7 }
};

export const START_GOLD = 170, CASTLE_HP = 20, LAST_DAY = 10;
export const dayBonus = (day) => 30 + day * 6;
export const hpScale = (day) => 1 + (day - 1) * 0.17 + Math.max(0, day - 5) ** 2 * 0.035;

// Cada día: grupos [enemigo, cantidad, segundos entre uno y otro, espera antes del grupo]
const DAYS = [
  [["grunt", 7, 1.1, 0]],
  [["grunt", 11, 0.9, 0]],
  [["grunt", 6, 0.9, 0], ["runner", 7, 0.6, 2]],
  [["grunt", 10, 0.7, 0], ["brute", 2, 2.5, 2]],
  [["runner", 8, 0.5, 0], ["grunt", 8, 0.7, 1], ["boss", 1, 1, 2]],
  [["grunt", 16, 0.55, 0], ["brute", 4, 2, 1]],
  [["runner", 20, 0.4, 0], ["brute", 3, 1.6, 1]],
  [["brute", 8, 1.5, 0], ["runner", 12, 0.4, 0]],
  [["grunt", 24, 0.4, 0], ["brute", 7, 1.2, 0], ["runner", 12, 0.35, 0]],
  [["brute", 6, 1.2, 0], ["runner", 14, 0.35, 0], ["boss", 2, 5, 1]]
];
// Después del último día el ejército sigue creciendo
export function groupsFor(day) {
  if (day <= DAYS.length) return DAYS[day - 1];
  const n = day - DAYS.length;
  return [["grunt", 16 + n * 3, 0.35, 0], ["runner", 12 + n * 2, 0.3, 0], ["brute", 6 + n, 1, 0], ...(day % 5 === 0 ? [["boss", 2 + Math.floor(n / 5), 4, 1]] : [])];
}
