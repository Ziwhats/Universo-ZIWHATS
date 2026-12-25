export const POSES = {
  idle: {
    torsoLean: 0.14, hipY: 6, bodyRot: 0, squashX: 1.02, squashY: 0.97,
    backHand: [-18, 16], frontHand: [36, -8],
    backElbow: [-24, 6], frontElbow: [20, 12],
    backFoot: [-28, 56], frontFoot: [28, 56],
    backKnee: [-16, 26], frontKnee: [22, 26]
  },
  walk: {
    torsoLean: 0.2, hipY: -2, bodyRot: 0, squashX: 1.02, squashY: 0.98,
    backHand: [-30, 8], frontHand: [30, -10],
    backElbow: [-26, 8], frontElbow: [18, 10],
    backFoot: [-32, 56], frontFoot: [30, 56],
    backKnee: [-18, 26], frontKnee: [24, 24]
  },
  retreat: {
    torsoLean: -0.18, hipY: 2, bodyRot: -0.04, squashX: 0.98, squashY: 1.01,
    backHand: [-28, -8], frontHand: [32, -20],
    backElbow: [-22, 8], frontElbow: [18, 4],
    backFoot: [-32, 58], frontFoot: [24, 58],
    backKnee: [-20, 30], frontKnee: [18, 28]
  },
  crouch: {
    torsoLean: 0.22, hipY: 22, bodyRot: 0.04, squashX: 1.1, squashY: 0.88,
    backHand: [-24, 4], frontHand: [32, -6],
    backElbow: [-22, 10], frontElbow: [18, 10],
    backFoot: [-28, 42], frontFoot: [26, 42],
    backKnee: [-18, 22], frontKnee: [24, 20]
  },
  crouchPunch: {
    torsoLean: 0.3, hipY: 20, bodyRot: 0.04, squashX: 1.12, squashY: 0.88,
    backHand: [-28, 10], frontHand: [72, -38],
    backElbow: [-22, 10], frontElbow: [36, -12],
    backFoot: [-30, 44], frontFoot: [28, 44],
    backKnee: [-18, 22], frontKnee: [26, 20]
  },
  sweep: {
    torsoLean: -0.3, hipY: 28, bodyRot: -0.1, squashX: 1.15, squashY: 0.84,
    backHand: [-36, 18], frontHand: [20, 6],
    backElbow: [-24, 10], frontElbow: [14, 12],
    backFoot: [-14, 38], frontFoot: [84, 32],
    backKnee: [-12, 22], frontKnee: [46, 34]
  },
  jumpAttack: {
    torsoLean: 0.28, hipY: -12, bodyRot: 0.2, squashX: 0.96, squashY: 1.06,
    backHand: [-34, -18], frontHand: [60, 12],
    backElbow: [-24, -4], frontElbow: [32, 6],
    backFoot: [-28, 38], frontFoot: [58, 12],
    backKnee: [-18, 18], frontKnee: [34, 8]
  },
  windupJab: {
    torsoLean: -0.18, hipY: 3, bodyRot: 0, squashX: 1.04, squashY: 0.96,
    backHand: [-34, -14], frontHand: [18, -6],
    backElbow: [-32, 6], frontElbow: [10, 10],
    backFoot: [-26, 62], frontFoot: [20, 62],
    backKnee: [-16, 30], frontKnee: [18, 28]
  },
  jab: {
    torsoLean: 0.32, hipY: 2, bodyRot: 0, squashX: 1.06, squashY: 0.95,
    backHand: [-30, 12], frontHand: [82, -16],
    backElbow: [-26, 6], frontElbow: [44, -8],
    backFoot: [-34, 62], frontFoot: [32, 62],
    backKnee: [-20, 32], frontKnee: [28, 28]
  },
  hook: {
    torsoLean: 0.38, hipY: 4, bodyRot: 0.04, squashX: 1.09, squashY: 0.94,
    backHand: [-26, 10], frontHand: [76, -24],
    backElbow: [-22, 6], frontElbow: [42, -6],
    backFoot: [-34, 62], frontFoot: [34, 62],
    backKnee: [-18, 32], frontKnee: [30, 28]
  },
  windupKick: {
    torsoLean: -0.22, hipY: 8, bodyRot: -0.08, squashX: 1.05, squashY: 0.94,
    backHand: [-28, -8], frontHand: [26, -24],
    backElbow: [-22, 6], frontElbow: [16, -2],
    backFoot: [-18, 62], frontFoot: [12, 34],
    backKnee: [-12, 34], frontKnee: [22, 16]
  },
  kick: {
    torsoLean: -0.42, hipY: -12, bodyRot: -0.14, squashX: 0.95, squashY: 1.07,
    backHand: [-36, -8], frontHand: [30, -28],
    backElbow: [-26, 2], frontElbow: [18, -4],
    backFoot: [-10, 64], frontFoot: [80, -24],
    backKnee: [-6, 32], frontKnee: [44, -14]
  },
  roundhouse: {
    torsoLean: -0.52, hipY: -18, bodyRot: -0.22, squashX: 0.94, squashY: 1.09,
    backHand: [-40, -2], frontHand: [26, -34],
    backElbow: [-28, 4], frontElbow: [14, -8],
    backFoot: [-12, 64], frontFoot: [86, -40],
    backKnee: [-8, 32], frontKnee: [46, -26]
  },
  uppercut: {
    torsoLean: 0.14, hipY: -20, bodyRot: -0.06, squashX: 0.92, squashY: 1.12,
    backHand: [-30, 14], frontHand: [40, -76],
    backElbow: [-24, 8], frontElbow: [28, -36],
    backFoot: [-18, 64], frontFoot: [24, 46],
    backKnee: [-12, 34], frontKnee: [28, 22]
  },
  groundSlam: {
    torsoLean: 0.5, hipY: 12, bodyRot: 0.08, squashX: 1.12, squashY: 0.9,
    backHand: [-18, 32], frontHand: [56, 32],
    backElbow: [-20, 16], frontElbow: [34, 12],
    backFoot: [-30, 62], frontFoot: [30, 62],
    backKnee: [-16, 36], frontKnee: [26, 32]
  },
  guard: {
    torsoLean: -0.06, hipY: 8, bodyRot: 0, squashX: 1.04, squashY: 0.96,
    backHand: [-10, -24], frontHand: [32, -26],
    backElbow: [-22, 6], frontElbow: [14, 4],
    backFoot: [-28, 62], frontFoot: [24, 62],
    backKnee: [-18, 34], frontKnee: [22, 32]
  },
  parry: {
    torsoLean: -0.14, hipY: 6, bodyRot: -0.04, squashX: 1.02, squashY: 0.98,
    backHand: [-16, -34], frontHand: [40, -18],
    backElbow: [-24, -4], frontElbow: [16, 8],
    backFoot: [-26, 62], frontFoot: [28, 62],
    backKnee: [-16, 34], frontKnee: [24, 30]
  },
  taunt: {
    torsoLean: -0.14, hipY: -4, bodyRot: 0, squashX: 1.04, squashY: 1.04,
    backHand: [-36, -54], frontHand: [38, -56],
    backElbow: [-28, -22], frontElbow: [28, -24],
    backFoot: [-26, 62], frontFoot: [26, 62],
    backKnee: [-16, 30], frontKnee: [16, 30]
  },
  ultCast: {
    torsoLean: -0.16, hipY: -6, bodyRot: 0, squashX: 0.98, squashY: 1.06,
    backHand: [-38, -58], frontHand: [42, -58],
    backElbow: [-30, -26], frontElbow: [30, -26],
    backFoot: [-28, 62], frontFoot: [28, 62],
    backKnee: [-16, 30], frontKnee: [18, 30]
  },
  beamCharge: {
    torsoLean: -0.22, hipY: 6, bodyRot: -0.03, squashX: 1.06, squashY: 0.95,
    backHand: [-36, -2], frontHand: [-6, 12],
    backElbow: [-28, 12], frontElbow: [8, 22],
    backFoot: [-34, 62], frontFoot: [28, 62],
    backKnee: [-20, 34], frontKnee: [22, 32]
  },
  beamFire: {
    torsoLean: 0.28, hipY: 6, bodyRot: 0.03, squashX: 1.08, squashY: 0.94,
    backHand: [26, -12], frontHand: [62, -14],
    backElbow: [-4, 4], frontElbow: [28, 2],
    backFoot: [-38, 62], frontFoot: [36, 62],
    backKnee: [-22, 34], frontKnee: [30, 32]
  },
  hit: {
    torsoLean: -0.36, hipY: 4, bodyRot: -0.1, squashX: 1.08, squashY: 0.92,
    backHand: [-36, -28], frontHand: [24, -18],
    backElbow: [-26, -4], frontElbow: [10, 6],
    backFoot: [-30, 62], frontFoot: [22, 60],
    backKnee: [-20, 32], frontKnee: [16, 30]
  },
  hitAir: {
    torsoLean: -0.52, hipY: -16, bodyRot: -0.5, squashX: 1.03, squashY: 0.97,
    backHand: [-38, -26], frontHand: [22, -40],
    backElbow: [-28, -4], frontElbow: [12, -12],
    backFoot: [-16, 56], frontFoot: [26, 48],
    backKnee: [-12, 28], frontKnee: [22, 22]
  },
  victory: {
    torsoLean: -0.04, hipY: -2, bodyRot: 0, squashX: 1.02, squashY: 1.02,
    backHand: [-30, 12], frontHand: [28, -68],
    backElbow: [-24, 2], frontElbow: [26, -32],
    backFoot: [-24, 62], frontFoot: [24, 62],
    backKnee: [-14, 30], frontKnee: [16, 30]
  },
  ko: {
    torsoLean: -0.2, hipY: 6, bodyRot: -1.48, squashX: 1.05, squashY: 0.95,
    backHand: [-30, 10], frontHand: [32, -4],
    backElbow: [-18, 0], frontElbow: [18, 2],
    backFoot: [-14, 60], frontFoot: [26, 62],
    backKnee: [-8, 32], frontKnee: [18, 32]
  },
  wipeFace: {
    torsoLean: -0.05, hipY: 4, bodyRot: -0.03, squashX: 1.02, squashY: 0.98,
    backHand: [-26, 16], frontHand: [14, -46],
    backElbow: [-24, 4], frontElbow: [26, -12],
    backFoot: [-24, 62], frontFoot: [22, 62],
    backKnee: [-14, 32], frontKnee: [18, 30]
  },
  gutHit: {
    torsoLean: 0.56, hipY: 16, bodyRot: 0.12, squashX: 1.12, squashY: 0.88,
    backHand: [-24, 8], frontHand: [12, 16],
    backElbow: [-18, 12], frontElbow: [22, 6],
    backFoot: [-24, 60], frontFoot: [16, 60],
    backKnee: [-12, 34], frontKnee: [14, 30]
  },
  raiseSun: {
    torsoLean: -0.1, hipY: -10, bodyRot: -0.04, squashX: 0.96, squashY: 1.08,
    backHand: [-28, -22], frontHand: [22, -88],
    backElbow: [-24, 2], frontElbow: [20, -48],
    backFoot: [-18, 56], frontFoot: [22, 46],
    backKnee: [-10, 26], frontKnee: [20, 20]
  },
  throwSun: {
    torsoLean: 0.42, hipY: -4, bodyRot: 0.08, squashX: 1.06, squashY: 0.96,
    backHand: [-36, -4], frontHand: [84, -22],
    backElbow: [-26, 8], frontElbow: [44, -8],
    backFoot: [-26, 56], frontFoot: [32, 52],
    backKnee: [-14, 28], frontKnee: [22, 24]
  },
  lookBack: {
    torsoLean: -0.14, hipY: 0, bodyRot: 0, squashX: 1.02, squashY: 1.0,
    backHand: [-28, 22], frontHand: [24, 18],
    backElbow: [-24, 6], frontElbow: [20, 4],
    backFoot: [-22, 62], frontFoot: [24, 62],
    backKnee: [-12, 30], frontKnee: [16, 30]
  },
  crouchSpring: {
    torsoLean: 0.32, hipY: 24, bodyRot: 0.05, squashX: 1.14, squashY: 0.84,
    backHand: [-28, 8], frontHand: [28, 16],
    backElbow: [-22, 12], frontElbow: [20, 6],
    backFoot: [-30, 40], frontFoot: [26, 40],
    backKnee: [-20, 20], frontKnee: [24, 18]
  },
  diveSlam: {
    torsoLean: 0.62, hipY: -8, bodyRot: 0.32, squashX: 0.94, squashY: 1.12,
    backHand: [-34, -24], frontHand: [58, 34],
    backElbow: [-26, -6], frontElbow: [34, 12],
    backFoot: [-34, 30], frontFoot: [18, 42],
    backKnee: [-22, 16], frontKnee: [16, 18]
  },
  fireBreath: {
    torsoLean: 0.32, hipY: 6, bodyRot: 0.05, squashX: 1.1, squashY: 0.93,
    backHand: [-38, 2], frontHand: [36, 4],
    backElbow: [-28, 14], frontElbow: [22, 14],
    backFoot: [-36, 62], frontFoot: [34, 62],
    backKnee: [-22, 32], frontKnee: [28, 30]
  },
  fearStep: {
    torsoLean: -0.28, hipY: 8, bodyRot: -0.05, squashX: 1.04, squashY: 0.95,
    backHand: [-12, -26], frontHand: [38, -32],
    backElbow: [-22, 2], frontElbow: [18, 0],
    backFoot: [-30, 62], frontFoot: [16, 62],
    backKnee: [-18, 34], frontKnee: [16, 30]
  },
  tiredIdle: {
    torsoLean: 0.34, hipY: 16, bodyRot: 0.06, squashX: 1.04, squashY: 0.91,
    backHand: [-22, 28], frontHand: [26, 26],
    backElbow: [-18, 14], frontElbow: [20, 12],
    backFoot: [-24, 46], frontFoot: [24, 46],
    backKnee: [-18, 22], frontKnee: [22, 22]
  },
  riseTired: {
    torsoLean: 0.48, hipY: 28, bodyRot: 0.14, squashX: 1.08, squashY: 0.85,
    backHand: [-16, 34], frontHand: [30, 32],
    backElbow: [-16, 18], frontElbow: [18, 16],
    backFoot: [-26, 38], frontFoot: [22, 38],
    backKnee: [-18, 18], frontKnee: [20, 18]
  },
  beckon: {
    torsoLean: -0.08, hipY: 2, bodyRot: 0, squashX: 1.01, squashY: 1.01,
    backHand: [-28, 16], frontHand: [52, -26],
    backElbow: [-24, 6], frontElbow: [28, -2],
    backFoot: [-26, 62], frontFoot: [26, 62],
    backKnee: [-14, 30], frontKnee: [18, 28]
  },
  victoryAlt: {
    torsoLean: -0.14, hipY: -4, bodyRot: -0.04, squashX: 1.0, squashY: 1.04,
    backHand: [-36, -42], frontHand: [40, -46],
    backElbow: [-28, -14], frontElbow: [28, -16],
    backFoot: [-24, 62], frontFoot: [24, 62],
    backKnee: [-12, 30], frontKnee: [18, 30]
  }
};
export const IDLE_POSES = {
  skeleton_boss: { // Ignis: menacing low brawler stance, rear fist cocked, heavy lead fist forward
    torsoLean: 0.22, hipY: 10, bodyRot: 0.03, squashX: 1.06, squashY: 0.94,
    backHand: [-26, 22], frontHand: [42, 4],
    backElbow: [-28, 8], frontElbow: [24, 14],
    backFoot: [-32, 54], frontFoot: [32, 54],
    backKnee: [-20, 26], frontKnee: [26, 24]
  },
  sun: { // Solarius: poised duelist combat guard, golden lead palm at chest level
    torsoLean: 0.12, hipY: 4, bodyRot: 0.01, squashX: 1.0, squashY: 0.99,
    backHand: [-20, 14], frontHand: [38, -6],
    backElbow: [-24, 8], frontElbow: [22, 12],
    backFoot: [-24, 58], frontFoot: [26, 56],
    backKnee: [-14, 28], frontKnee: [22, 26]
  },
  ice: { // Glacius: sharp low martial-arts guard, ready to parry & counter
    torsoLean: 0.08, hipY: 8, bodyRot: 0, squashX: 1.02, squashY: 0.96,
    backHand: [-16, 10], frontHand: [42, -2],
    backElbow: [-24, 8], frontElbow: [20, 14],
    backFoot: [-30, 56], frontFoot: [28, 56],
    backKnee: [-18, 28], frontKnee: [24, 24]
  },
  wind: { // Zephyrus: low coiled striker stance ready to dash
    torsoLean: 0.28, hipY: 12, bodyRot: 0.05, squashX: 1.03, squashY: 0.93,
    backHand: [-28, 20], frontHand: [38, -2],
    backElbow: [-28, 6], frontElbow: [20, 12],
    backFoot: [-34, 52], frontFoot: [34, 52],
    backKnee: [-22, 24], frontKnee: [28, 22]
  },
  lightning: { // Voltaris: tight kinetic boxing stance, rear fist tucked, lead jab ready
    torsoLean: 0.18, hipY: 8, bodyRot: 0.02, squashX: 1.01, squashY: 0.96,
    backHand: [-12, 8], frontHand: [36, -12],
    backElbow: [-22, 12], frontElbow: [18, 10],
    backFoot: [-28, 56], frontFoot: [30, 56],
    backKnee: [-16, 28], frontKnee: [24, 26]
  },
  titan_king: { // Rey de Titanes: heavy grounded powerhouse stance, massive fists ready
    torsoLean: 0.1, hipY: 8, bodyRot: 0.01, squashX: 1.07, squashY: 0.95,
    backHand: [-26, 24], frontHand: [38, 10],
    backElbow: [-26, 8], frontElbow: [22, 14],
    backFoot: [-34, 56], frontFoot: [34, 56],
    backKnee: [-22, 28], frontKnee: [26, 26]
  },
  agent: { // Agente: compact tactical close-quarters combat stance
    torsoLean: 0.22, hipY: 12, bodyRot: 0.03, squashX: 0.99, squashY: 0.94,
    backHand: [-14, 12], frontHand: [36, -8],
    backElbow: [-22, 10], frontElbow: [18, 10],
    backFoot: [-28, 52], frontFoot: [28, 52],
    backKnee: [-18, 26], frontKnee: [24, 24]
  },
  earth: { // Terrak: wide immovable wrestler/monolith guard
    torsoLean: 0.16, hipY: 14, bodyRot: 0.01, squashX: 1.1, squashY: 0.91,
    backHand: [-30, 20], frontHand: [42, 8],
    backElbow: [-28, 8], frontElbow: [24, 16],
    backFoot: [-36, 52], frontFoot: [36, 52],
    backKnee: [-24, 26], frontKnee: [28, 24]
  },
  void: { // Nyx: sleek hovering duelist stance, lead hand forward at mid-height
    torsoLean: 0.08, hipY: -2, bodyRot: 0, squashX: 0.98, squashY: 1.01,
    backHand: [-22, 12], frontHand: [38, -8],
    backElbow: [-24, 8], frontElbow: [20, 10],
    backFoot: [-22, 58], frontFoot: [22, 54],
    backKnee: [-14, 28], frontKnee: [18, 24]
  }
};
export function getIdlePose(style) {
  return IDLE_POSES[style] || POSES.idle;
}

// Heroic posing stances for the Plano Americano portraits in Character Select!
export const PORTRAIT_POSES = {
  skeleton_boss: { // Ignis: imposing wide-chested conqueror raising burning hand
    torsoLean: -0.08, hipY: 2, bodyRot: 0, squashX: 1.03, squashY: 1.0,
    backHand: [-34, 20], frontHand: [40, -38],
    backElbow: [-28, 2], frontElbow: [26, -6],
    backFoot: [-26, 62], frontFoot: [24, 62],
    backKnee: [-16, 30], frontKnee: [18, 28]
  },
  sun: { // Solarius: proud pointing forward, radiant stance
    torsoLean: 0.05, hipY: 0, bodyRot: 0, squashX: 1.0, squashY: 1.02,
    backHand: [-28, 24], frontHand: [46, -24],
    backElbow: [-24, 6], frontElbow: [24, -4],
    backFoot: [-22, 62], frontFoot: [24, 62],
    backKnee: [-12, 30], frontKnee: [18, 28]
  },
  ice: { // Glacius: poised defensive martial stance, icy calm
    torsoLean: -0.06, hipY: 2, bodyRot: 0, squashX: 1.0, squashY: 1.0,
    backHand: [-18, -18], frontHand: [32, -8],
    backElbow: [-26, 6], frontElbow: [20, 8],
    backFoot: [-24, 62], frontFoot: [22, 62],
    backKnee: [-14, 30], frontKnee: [18, 28]
  },
  wind: { // Zephyrus: agile leaning forward ready to sprint
    torsoLean: 0.2, hipY: 2, bodyRot: 0.03, squashX: 0.99, squashY: 1.02,
    backHand: [-36, 12], frontHand: [36, -30],
    backElbow: [-26, 2], frontElbow: [20, -4],
    backFoot: [-26, 62], frontFoot: [28, 62],
    backKnee: [-16, 30], frontKnee: [22, 28]
  },
  lightning: { // Voltaris: electric cocked fist + surging sky arm
    torsoLean: 0.12, hipY: 0, bodyRot: 0, squashX: 1.0, squashY: 1.02,
    backHand: [-30, -40], frontHand: [38, -8],
    backElbow: [-28, -8], frontElbow: [24, 10],
    backFoot: [-24, 62], frontFoot: [24, 62],
    backKnee: [-14, 30], frontKnee: [18, 28]
  },
  titan_king: { // Rey de Titanes: regal heavy emperor stance
    torsoLean: -0.08, hipY: 0, bodyRot: 0, squashX: 1.02, squashY: 1.02,
    backHand: [-32, 24], frontHand: [32, 10],
    backElbow: [-26, 6], frontElbow: [22, 8],
    backFoot: [-26, 62], frontFoot: [26, 62],
    backKnee: [-14, 30], frontKnee: [18, 28]
  },
  agent: { // Agente: cool tactical stance
    torsoLean: 0.04, hipY: 2, bodyRot: 0, squashX: 0.98, squashY: 1.02,
    backHand: [-22, 22], frontHand: [26, -26],
    backElbow: [-22, 6], frontElbow: [22, 0],
    backFoot: [-20, 62], frontFoot: [20, 62],
    backKnee: [-12, 30], frontKnee: [16, 28]
  },
  earth: { // Terrak: grounded boulder-breaker fists low & wide
    torsoLean: 0.08, hipY: 4, bodyRot: 0, squashX: 1.05, squashY: 0.98,
    backHand: [-36, 20], frontHand: [40, 12],
    backElbow: [-28, 4], frontElbow: [26, 6],
    backFoot: [-28, 62], frontFoot: [28, 62],
    backKnee: [-18, 32], frontKnee: [22, 30]
  },
  void: { // Nyx: mystical levitating palm raised with eclipse aura
    torsoLean: -0.08, hipY: -4, bodyRot: -0.02, squashX: 0.98, squashY: 1.03,
    backHand: [-30, -18], frontHand: [36, -34],
    backElbow: [-26, 6], frontElbow: [22, -6],
    backFoot: [-18, 62], frontFoot: [18, 62],
    backKnee: [-10, 30], frontKnee: [14, 28]
  }
};

export function clonePose(p) {
  return {
    torsoLean: p.torsoLean, hipY: p.hipY, bodyRot: p.bodyRot,
    squashX: p.squashX, squashY: p.squashY,
    backHand: [...p.backHand], frontHand: [...p.frontHand],
    backElbow: [...p.backElbow], frontElbow: [...p.frontElbow],
    backFoot: [...p.backFoot], frontFoot: [...p.frontFoot],
    backKnee: [...p.backKnee], frontKnee: [...p.frontKnee]
  };
}

export function lerpPose(cur, target, t) {
  cur.torsoLean += (target.torsoLean - cur.torsoLean) * t;
  cur.hipY += (target.hipY - cur.hipY) * t;
  cur.bodyRot += (target.bodyRot - cur.bodyRot) * t;
  cur.squashX += (target.squashX - cur.squashX) * t;
  cur.squashY += (target.squashY - cur.squashY) * t;
  cur.backHand[0] += (target.backHand[0] - cur.backHand[0]) * t;
  cur.backHand[1] += (target.backHand[1] - cur.backHand[1]) * t;
  cur.frontHand[0] += (target.frontHand[0] - cur.frontHand[0]) * t;
  cur.frontHand[1] += (target.frontHand[1] - cur.frontHand[1]) * t;
  cur.backElbow[0] += (target.backElbow[0] - cur.backElbow[0]) * t;
  cur.backElbow[1] += (target.backElbow[1] - cur.backElbow[1]) * t;
  cur.frontElbow[0] += (target.frontElbow[0] - cur.frontElbow[0]) * t;
  cur.frontElbow[1] += (target.frontElbow[1] - cur.frontElbow[1]) * t;
  cur.backFoot[0] += (target.backFoot[0] - cur.backFoot[0]) * t;
  cur.backFoot[1] += (target.backFoot[1] - cur.backFoot[1]) * t;
  cur.frontFoot[0] += (target.frontFoot[0] - cur.frontFoot[0]) * t;
  cur.frontFoot[1] += (target.frontFoot[1] - cur.frontFoot[1]) * t;
  cur.backKnee[0] += (target.backKnee[0] - cur.backKnee[0]) * t;
  cur.backKnee[1] += (target.backKnee[1] - cur.backKnee[1]) * t;
  cur.frontKnee[0] += (target.frontKnee[0] - cur.frontKnee[0]) * t;
  cur.frontKnee[1] += (target.frontKnee[1] - cur.frontKnee[1]) * t;
}

export const ARMOR_PART_KEYS = ["pauldrons", "chest", "pants", "knees", "shins", "helmet"];

export function createDefaultArmorParts() {
  return { pauldrons: 100, chest: 100, pants: 100, knees: 100, shins: 100, helmet: 100 };
}

export function createArmorPartDrop(f, partKey) {
  const dir = f.side || 1;
  const x = f.x;
  const y = f.y;
  const specs = {
    helmet:    { ox: 2,  oy: -128, w: 24, h: 18, color: f.armorColor, trim: f.trimColor },
    pauldrons: { ox: -12, oy: -98, w: 24, h: 15, color: f.armorColor, trim: f.trimColor },
    chest:     { ox: 0,  oy: -82,  w: 28, h: 24, color: f.armorColor, trim: f.trimColor },
    pants:     { ox: -6, oy: -56,  w: 22, h: 16, color: f.armorDark,  trim: f.trimColor },
    knees:     { ox: 12, oy: -38,  w: 12, h: 12, color: f.trimColor,  trim: f.armorDark },
    shins:     { ox: 14, oy: -20,  w: 14, h: 22, color: f.armorColor, trim: f.trimColor }
  };
  const sp = specs[partKey] || specs.chest;
  return {
    kind: partKey,
    x: x + sp.ox * dir,
    y: y + sp.oy,
    vx: -dir * (3.2 + Math.random() * 2.6) + (Math.random() - 0.5) * 1.6,
    vy: -(5.2 + Math.random() * 2.4),
    rot: (Math.random() - 0.5) * 0.4,
    vrot: -dir * (0.14 + Math.random() * 0.14),
    w: sp.w, h: sp.h, color: sp.color, trim: sp.trim,
    settled: false, life: 999
  };
}

export function getArmorStage(integrity = 100) {
  if (integrity >= 75) return 0;
  if (integrity >= 50) return 1;
  if (integrity >= 25) return 2;
  return 3;
}

export function createArmorPieceDrops(f, newStage) {
  const dir = f.side;
  const x = f.x;
  const y = f.y;
  const pieces = [];
  const make = (kind, ox, oy, w, h, color, trim, speedMul = 1) => ({
    kind,
    x: x + ox * dir,
    y: y + oy,
    vx: (-dir * (2.8 + Math.random() * 4.5) + (Math.random() - 0.5) * 3) * speedMul,
    vy: -(4.2 + Math.random() * 5.2) * speedMul,
    rot: (Math.random() - 0.5) * 0.5,
    vrot: (Math.random() - 0.5) * 0.34,
    w, h, color, trim, settled: false, life: 999
  });

  if (newStage === 1) {
    pieces.push(make("shard", 6, -112, 10, 7, f.armorHi || "#e2e8f0", f.trimColor, 0.9));
    pieces.push(make("shard", -10, -86, 12, 8, f.armorColor, f.trimColor, 1.0));
    pieces.push(make("crest", 4, -128, 12, 14, f.trimColor, f.armorDark, 1.05));
  } else if (newStage === 2) {
    pieces.push(make("pauldron", -14, -98, 24, 16, f.armorColor, f.trimColor, 1.1));
    pieces.push(make("crest", 8, -126, 14, 18, f.trimColor, f.armorDark, 1.2));
    pieces.push(make("tasset", 10, -56, 14, 16, f.armorColor, f.trimColor, 0.95));
  } else if (newStage === 3) {
    pieces.push(make("pauldron", 14, -98, 20, 14, f.armorDark, f.trimColor, 1.15));
    pieces.push(make("chestplate", 0, -82, 22, 18, f.armorColor, f.trimColor, 1.25));
    pieces.push(make("tasset", -12, -56, 14, 15, f.armorColor, f.trimColor, 1.0));
    pieces.push(make("greave", 16, -28, 12, 22, f.armorColor, f.trimColor, 0.9));
  }
  return pieces;
}

export function drawDroppedArmorPiece(c, sh) {
  c.save();
  c.translate(sh.x, sh.y);
  c.rotate(sh.rot);
  c.fillStyle = sh.color;
  c.strokeStyle = "#09070c";
  c.lineWidth = 1.8;

  if (sh.kind === "helmet") {
    c.beginPath();
    c.arc(0, 2, sh.w * 0.5, Math.PI, 0, false);
    c.lineTo(sh.w * 0.46, sh.h * 0.42);
    c.lineTo(-sh.w * 0.46, sh.h * 0.42);
    c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = sh.trim;
    c.fillRect(-3, -sh.h * 0.5, 6, sh.h * 0.72);
  } else if (sh.kind === "pauldrons" || sh.kind === "pauldron") {
    c.beginPath();
    c.ellipse(0, 0, sh.w * 0.55, sh.h * 0.52, -0.15, Math.PI, 0, false);
    c.lineTo(sh.w * 0.5, sh.h * 0.32);
    c.lineTo(-sh.w * 0.5, sh.h * 0.32);
    c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = sh.trim;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(-sh.w * 0.42, 0); c.lineTo(sh.w * 0.42, 0); c.stroke();
  } else if (sh.kind === "chest" || sh.kind === "chestplate") {
    c.beginPath();
    c.moveTo(-sh.w * 0.5, -sh.h * 0.45);
    c.lineTo(sh.w * 0.5, -sh.h * 0.45);
    c.lineTo(sh.w * 0.38, sh.h * 0.42);
    c.lineTo(0, sh.h * 0.55);
    c.lineTo(-sh.w * 0.38, sh.h * 0.42);
    c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = sh.trim;
    c.beginPath(); c.arc(0, -2, 4.5, 0, Math.PI * 2); c.fill();
  } else if (sh.kind === "pants" || sh.kind === "tasset") {
    c.fillRect(-sh.w * 0.48, -sh.h * 0.42, sh.w * 0.96, sh.h * 0.84);
    c.strokeRect(-sh.w * 0.48, -sh.h * 0.42, sh.w * 0.96, sh.h * 0.84);
    c.fillStyle = sh.trim;
    c.fillRect(-sh.w * 0.48, -sh.h * 0.42, sh.w * 0.96, 4);
  } else if (sh.kind === "knees") {
    c.beginPath();
    c.moveTo(0, -sh.h * 0.52);
    c.lineTo(sh.w * 0.52, 0);
    c.lineTo(0, sh.h * 0.52);
    c.lineTo(-sh.w * 0.52, 0);
    c.closePath();
    c.fill(); c.stroke();
  } else {
    // shins / greave
    c.beginPath();
    c.moveTo(-sh.w * 0.44, -sh.h * 0.48);
    c.lineTo(sh.w * 0.44, -sh.h * 0.42);
    c.lineTo(sh.w * 0.36, sh.h * 0.48);
    c.lineTo(-sh.w * 0.36, sh.h * 0.48);
    c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = sh.trim;
    c.fillRect(-2, -sh.h * 0.36, 4, sh.h * 0.72);
  }
  c.restore();
}

export function drawLightningBolt(c, x1, y1, x2, y2, disp, color, width = 3, branches = 1) {
  c.save();
  c.lineCap = "round";
  c.lineJoin = "round";
  const segs = [];
  function build(ax, ay, bx, by, d, w, depth) {
    if (d < 8 || depth > 4) {
      segs.push([ax, ay, bx, by, w]);
      return;
    }
    const mx = (ax + bx) * 0.5 + (Math.random() - 0.5) * d;
    const my = (ay + by) * 0.5 + (Math.random() - 0.5) * d * 0.35;
    build(ax, ay, mx, my, d * 0.54, w, depth + 1);
    build(mx, my, bx, by, d * 0.54, w, depth + 1);
    if (branches > 0 && depth < 2 && Math.random() < 0.4) {
      build(mx, my, mx + (Math.random() - 0.5) * d * 1.6, my + Math.random() * d * 1.2, d * 0.35, w * 0.55, depth + 2);
    }
  }
  build(x1, y1, x2, y2, disp, width, 0);

  c.strokeStyle = color;
  c.globalAlpha = 0.32;
  c.lineWidth = width * 2.8;
  c.beginPath();
  for (let i = 0; i < segs.length; i++) { c.moveTo(segs[i][0], segs[i][1]); c.lineTo(segs[i][2], segs[i][3]); }
  c.stroke();

  c.globalAlpha = 0.95;
  c.lineWidth = width;
  c.stroke();

  c.strokeStyle = "#ffffff";
  c.lineWidth = Math.max(1, width * 0.4);
  c.stroke();
  c.restore();
}

function drawArmorCracks(c, paths, glowColor, stage) {
  c.save();
  c.strokeStyle = "#07040a";
  c.lineWidth = stage >= 3 ? 2.4 : 1.7;
  c.lineCap = "round";
  c.lineJoin = "round";
  c.beginPath();
  for (let p = 0; p < paths.length; p++) {
    const pts = paths[p];
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) c.moveTo(pts[i][0], pts[i][1]);
      else c.lineTo(pts[i][0], pts[i][1]);
    }
  }
  c.stroke();
  c.strokeStyle = glowColor;
  c.lineWidth = stage >= 3 ? 1.2 : 0.85;
  c.stroke();
  c.restore();
}

// Sleek stick-figure hand/fist with subtle elemental accent (NO boxy cubes!)
function drawSleekHand(c, f, x, y, tick, isFront, wide, armorStage) {
  const r = (isFront ? 6.0 : 5.0) * Math.min(1.22, wide);
  const auraStyle = f.auraStyle || "classic";
  c.save();
  c.translate(x, y);

  if (auraStyle !== "off" && f.style !== "agent") {
    const pulse = 1 + Math.sin(tick * 0.25 + (isFront ? 0 : 2)) * 0.14;
    c.globalAlpha = auraStyle === "intense" ? 0.34 : 0.2;
    c.fillStyle = f.glowColor;
    c.beginPath();
    c.arc(0, 0, r * 2.0 * pulse, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
  }

  // Compact rounded stickman fist (wrapped with bracer color)
  c.fillStyle = armorStage >= 3 ? f.skinColor : (f.style === "agent" ? "#1e293b" : f.armorDark);
  c.strokeStyle = "#09070c";
  c.lineWidth = 1.6;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();

  // Small colored knuckle highlight / glint
  c.fillStyle = f.trimColor;
  c.beginPath();
  c.arc(r * 0.32, -r * 0.24, r * 0.34, 0, Math.PI * 2);
  c.fill();

  // Tiny elemental spark on front hand
  if (isFront && auraStyle !== "off") {
    if (f.style === "skeleton_boss") {
      c.fillStyle = "#f97316";
      const fh = 7 + Math.sin(tick * 0.35) * 3;
      c.beginPath();
      c.moveTo(-4, -r * 0.4); c.lineTo(0, -r * 0.4 - fh); c.lineTo(4, -r * 0.4);
      c.closePath(); c.fill();
    } else if (f.style === "sun") {
      c.strokeStyle = "#fef08a";
      c.lineWidth = 1.3;
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = tick * 0.12 + (i * Math.PI) / 2;
        c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        c.lineTo(Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.9);
      }
      c.stroke();
    } else if (f.style === "ice") {
      c.fillStyle = "#e0f2fe";
      c.beginPath();
      c.moveTo(r * 0.6, -r * 0.6); c.lineTo(r * 1.9, 0); c.lineTo(r * 0.6, r * 0.6);
      c.closePath(); c.fill();
    } else if (f.style === "void") {
      c.strokeStyle = "#f472b6";
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(0, 0, r * 1.55, tick * 0.2, tick * 0.2 + 2.4); c.stroke();
    } else if (f.style === "lightning") {
      c.strokeStyle = "#fef08a";
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(-r, -r); c.lineTo(r * 1.4, -r * 0.1); c.lineTo(-r * 0.2, r * 1.2); c.stroke();
    }
  }
  c.restore();
}

function drawLimb(c, ax, ay, kx, ky, bx, by, thick1, thick2, baseColor, armorColor, trimColor, rimColor, armorStage, isLeg = false, style = "sun", parts = null) {
  c.lineCap = "round";
  c.lineJoin = "round";

  // Dark silhouette outline
  c.strokeStyle = "rgba(0,0,0,0.8)";
  c.lineWidth = thick1 + 3.4;
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.stroke();
  c.lineWidth = thick2 + 3.4;
  c.beginPath(); c.moveTo(kx, ky); c.lineTo(bx, by); c.stroke();

  // Upper stick limb
  c.strokeStyle = baseColor;
  c.lineWidth = thick1;
  c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.stroke();

  const showPants = !parts || parts.pants > 0;
  const showKnees = !parts || parts.knees > 0;
  const showShins = !parts || parts.shins > 0;

  // Thigh pant armor overlay on legs
  if (isLeg && showPants) {
    c.strokeStyle = armorColor;
    c.lineWidth = thick1 + 1.6;
    c.beginPath();
    c.moveTo(ax + (kx - ax) * 0.08, ay + (ky - ay) * 0.08);
    c.lineTo(ax + (kx - ax) * 0.86, ay + (ky - ay) * 0.86);
    c.stroke();
  }

  // Lower stick limb with sleek colored bracer / greave wrap
  c.strokeStyle = (isLeg ? showShins : armorStage < 3) ? (isLeg ? armorColor : baseColor) : baseColor;
  c.lineWidth = thick2;
  c.beginPath(); c.moveTo(kx, ky); c.lineTo(bx, by); c.stroke();

  if (isLeg ? showShins : true) {
    // Sleek armored bracer / greave sleeve covering 70% of lower limb
    const mx1 = kx + (bx - kx) * (isLeg ? 0.14 : 0.22);
    const my1 = ky + (by - ky) * (isLeg ? 0.14 : 0.22);
    const mx2 = kx + (bx - kx) * 0.88;
    const my2 = ky + (by - ky) * 0.88;
    c.strokeStyle = armorColor;
    c.lineWidth = isLeg ? thick2 + 1.8 : thick2 + 2.0;
    c.beginPath(); c.moveTo(mx1, my1); c.lineTo(mx2, my2); c.stroke();

    // Accent trim band
    c.strokeStyle = trimColor;
    c.lineWidth = Math.max(1.4, thick2 * 0.28);
    c.beginPath();
    c.moveTo(kx + (bx - kx) * 0.24, ky + (by - ky) * 0.24);
    c.lineTo(kx + (bx - kx) * 0.82, ky + (by - ky) * 0.82);
    c.stroke();

    // Ignis gets jagged arm spikes!
    if (style === "skeleton_boss" && !isLeg) {
      c.fillStyle = trimColor;
      const dx = bx - kx, dy = by - ky;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const sx = kx + dx * 0.55, sy = ky + dy * 0.55;
      c.beginPath();
      c.moveTo(sx - dx * 0.1, sy - dy * 0.1);
      c.lineTo(sx + nx * 8, sy + ny * 8);
      c.lineTo(sx + dx * 0.1, sy + dy * 0.1);
      c.closePath();
      c.fill();
    }
  }

  if (rimColor) {
    c.strokeStyle = rimColor;
    c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(ax - 1.2, ay - 1.2); c.lineTo(kx - 1.2, ky - 1.2); c.stroke();
  }

  // Knee pad / elbow joint guard
  if (isLeg ? showKnees : true) {
    c.fillStyle = armorColor;
    c.beginPath(); c.arc(kx, ky, thick2 * 0.48, 0, Math.PI * 2); c.fill();
    c.fillStyle = trimColor;
    c.beginPath(); c.arc(kx, ky, thick2 * 0.22, 0, Math.PI * 2); c.fill();
  }

  if (isLeg) {
    c.fillStyle = armorStage >= 3 ? baseColor : armorColor;
    c.strokeStyle = "#09070c";
    c.lineWidth = 1.5;
    c.beginPath();
    c.ellipse(bx + 4, by + 2, thick2 * 0.95, thick2 * 0.46, 0, 0, Math.PI * 2);
    c.fill(); c.stroke();
  }
}

// Unique torso breastplate shapes per god!
function drawUniqueTorso(c, f, wide, armorMain, armorDark, armorHi, trim, armorStage, isFlash, isDetailPortrait = false) {
  c.lineWidth = isDetailPortrait ? 2.4 : 2.0;
  c.strokeStyle = isFlash ? "#fff" : "#09070c";

  if (f.isUnarmored) {
    c.fillStyle = f.skinColor || "#e4b990";
    c.beginPath();
    c.moveTo(-13, -42); c.lineTo(13, -42); c.lineTo(11, -3); c.lineTo(-11, -3);
    c.closePath(); c.fill();
    c.fillStyle = isFlash ? "#ffffff" : "#d6c5a3";
    c.strokeStyle = "#5c4d36";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-13, -40); c.lineTo(3, -38); c.lineTo(12, -22); c.lineTo(11, -2); c.lineTo(-12, -2);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#6b4f2b";
    c.fillRect(-12, -13, 24, 4);
    return;
  }

  if (f.style === "skeleton_boss") {
    // IGNIS: Massive complex multi-tiered infernal juggernaut armor!
    // Outer jagged carapace collar
    c.fillStyle = armorDark;
    c.beginPath();
    c.moveTo(-25 * wide, -44); c.lineTo(-16 * wide, -52); c.lineTo(0, -45);
    c.lineTo(16 * wide, -52); c.lineTo(25 * wide, -44); c.lineTo(18 * wide, -18);
    c.lineTo(14 * wide, 0); c.lineTo(-14 * wide, 0); c.lineTo(-18 * wide, -18);
    c.closePath(); c.fill(); c.stroke();

    // Inner layered crimson rib-cuirass
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-20 * wide, -40); c.lineTo(21 * wide, -40);
    c.lineTo(17 * wide, -22); c.lineTo(13 * wide, -2);
    c.lineTo(0, 4); c.lineTo(-13 * wide, -2); c.lineTo(-17 * wide, -22);
    c.closePath(); c.fill(); c.stroke();

    // Articulated glowing furnace ribs
    c.strokeStyle = "#fde047";
    c.lineWidth = 2.0;
    for (let r = -33; r <= -13; r += 6.5) {
      const rw = (13 - Math.abs(r + 22) * 0.25) * wide;
      c.beginPath();
      c.moveTo(-rw, r - 2); c.lineTo(0, r + 3); c.lineTo(rw, r - 2);
      c.stroke();
    }
    // Blazing chest core furnace
    c.fillStyle = "#f97316";
    c.beginPath(); c.arc(0, -23, 8.2 * Math.min(1.15, wide), 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fef08a";
    c.beginPath(); c.arc(0, -23, 4.4 * Math.min(1.15, wide), 0, Math.PI * 2); c.fill();
    // Armor rib plates over side
    c.strokeStyle = trim;
    c.lineWidth = 1.8;
    c.strokeRect(-18 * wide, -38, 8 * wide, 20);
    c.strokeRect(10 * wide, -38, 8 * wide, 20);
  } else if (f.style === "sun") {
    // Solarius: Sleek curved royal breastplate with solar medallion
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-17, -40); c.quadraticCurveTo(0, -45, 18, -40);
    c.lineTo(13, -6); c.quadraticCurveTo(0, 2, -12, -6);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = armorHi; c.globalAlpha = 0.35;
    c.beginPath(); c.moveTo(-13, -38); c.lineTo(0, -41); c.lineTo(2, -10); c.lineTo(-9, -12); c.closePath(); c.fill();
    c.globalAlpha = 1;
    // Solar disc emblem
    c.fillStyle = trim;
    c.beginPath(); c.arc(1, -24, 7.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = f.eyeColor;
    c.beginPath(); c.arc(1, -24, 3.6, 0, Math.PI * 2); c.fill();
  } else if (f.style === "ice") {
    // Glacius: Sharp faceted crystal diamond armor
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-19, -41); c.lineTo(0, -44); c.lineTo(20, -40);
    c.lineTo(15, -18); c.lineTo(0, 2); c.lineTo(-14, -18);
    c.closePath(); c.fill(); c.stroke();
    // Facet highlight planes
    c.fillStyle = "#e0f2fe"; c.globalAlpha = 0.42;
    c.beginPath(); c.moveTo(0, -44); c.lineTo(18, -39); c.lineTo(0, -21); c.closePath(); c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = "#e0f2fe"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, -39); c.lineTo(9, -22); c.lineTo(0, -4); c.lineTo(-9, -22); c.closePath(); c.stroke();
  } else if (f.style === "wind") {
    // Zephyrus: Agile V-wrapped asymmetric sash vest
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-15, -39); c.lineTo(17, -40); c.lineTo(11, -3); c.lineTo(-11, -3);
    c.closePath(); c.fill(); c.stroke();
    // Diagonal flowing wind sash
    c.fillStyle = trim;
    c.beginPath();
    c.moveTo(-15, -38); c.lineTo(-6, -38); c.lineTo(12, -4); c.lineTo(4, -4);
    c.closePath(); c.fill();
  } else if (f.style === "lightning") {
    // Voltaris: Segmented V-conduit lightning plate
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-20, -41); c.lineTo(21, -41); c.lineTo(12, -2); c.lineTo(-11, -2);
    c.closePath(); c.fill(); c.stroke();
    // Glowing electric chevron
    c.strokeStyle = "#fde047"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-13, -32); c.lineTo(0, -19); c.lineTo(13, -32); c.stroke();
    c.beginPath(); c.moveTo(-9, -21); c.lineTo(0, -11); c.lineTo(9, -21); c.stroke();
  } else if (f.style === "titan_king") {
    // Rey de Titanes: Grand architectural marble-and-gold emperor cuirass
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-22 * wide, -42); c.lineTo(22 * wide, -42);
    c.lineTo(18 * wide, -2); c.lineTo(-18 * wide, -2);
    c.closePath(); c.fill(); c.stroke();
    // Gold vertical emperor rib tabard
    c.fillStyle = trim;
    c.fillRect(-5 * wide, -40, 10 * wide, 38);
    c.strokeStyle = "#78350f"; c.lineWidth = 1.6;
    c.strokeRect(-16 * wide, -34, 8 * wide, 14);
    c.strokeRect(8 * wide, -34, 8 * wide, 14);
  } else if (f.style === "agent") {
    // Agente: Sleek matte tactical stealth coat with high collar & straps
    c.fillStyle = armorStage >= 3 ? "#0f172a" : armorMain;
    c.beginPath();
    c.moveTo(-15, -40); c.lineTo(15, -40); c.lineTo(13, -1); c.lineTo(-13, -1);
    c.closePath(); c.fill(); c.stroke();
    // High stealth collar
    c.fillStyle = armorDark;
    c.beginPath(); c.moveTo(-13, -44); c.lineTo(13, -44); c.lineTo(15, -36); c.lineTo(-15, -36); c.closePath(); c.fill(); c.stroke();
    // Minimal silver tactical harness
    c.strokeStyle = trim; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-10, -39); c.lineTo(-8, -3); c.moveTo(10, -39); c.lineTo(8, -3); c.stroke();
    c.fillStyle = trim; c.fillRect(-9, -24, 18, 2.2);
  } else if (f.style === "earth") {
    // Terrak: Heavy octagonal stone-slab cuirass with emerald crystal core
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-20 * wide, -38); c.lineTo(-11 * wide, -44); c.lineTo(11 * wide, -44);
    c.lineTo(20 * wide, -38); c.lineTo(17 * wide, -6); c.lineTo(10 * wide, 0);
    c.lineTo(-10 * wide, 0); c.lineTo(-17 * wide, -6);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = trim;
    c.beginPath(); c.moveTo(0, -33); c.lineTo(9 * wide, -21); c.lineTo(0, -9); c.lineTo(-9 * wide, -21); c.closePath(); c.fill();
  } else if (f.style === "void") {
    // Nyx: Sleek hourglass astral carapace with glowing eclipse core
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-16, -42); c.lineTo(16, -42); c.lineTo(9, -20); c.lineTo(15, -1); c.lineTo(-15, -1); c.lineTo(-9, -20);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = trim; c.lineWidth = 2.0;
    c.beginPath(); c.arc(0, -23, 7, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "#090710";
    c.beginPath(); c.arc(2, -23, 5.4, 0, Math.PI * 2); c.fill();
  } else if (f.isUnarmored) {
    // Mortal protagonist (NO armor): bare shoulder + draped linen training tunic + rope belt
    c.fillStyle = f.skinColor || "#e4b990";
    c.beginPath();
    c.moveTo(-13, -42); c.lineTo(13, -42); c.lineTo(11, -3); c.lineTo(-11, -3);
    c.closePath(); c.fill();
    c.fillStyle = isFlash ? "#ffffff" : "#d6c5a3";
    c.strokeStyle = "#5c4d36";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(-13, -40); c.lineTo(3, -38); c.lineTo(12, -22); c.lineTo(11, -2); c.lineTo(-12, -2);
    c.closePath(); c.fill(); c.stroke();
    // Rope sash
    c.fillStyle = "#6b4f2b";
    c.fillRect(-12, -13, 24, 4);
  } else if (f.style === "soldier") {
    // Castle Guard: classic bronze Greek hoplite cuirass
    c.fillStyle = armorStage >= 3 ? armorDark : armorMain;
    c.beginPath();
    c.moveTo(-15, -42); c.lineTo(15, -42); c.lineTo(13, -5); c.lineTo(8, 0); c.lineTo(-8, 0); c.lineTo(-13, -5);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = trim; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-10, -24); c.lineTo(10, -24); c.stroke();
    c.fillStyle = "#7f1d1d";
    c.fillRect(-13, -6, 26, 6);
  } else if (f.style === "bandit") {
    // Ash Bandit: ragged dark leather vest + scarf
    c.fillStyle = armorDark;
    c.beginPath();
    c.moveTo(-14, -40); c.lineTo(14, -40); c.lineTo(11, -2); c.lineTo(-11, -2);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = trim; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(-12, -32); c.lineTo(10, -6); c.stroke();
    c.fillStyle = "#52525b";
    c.fillRect(-12, -12, 24, 4);
  }
}

// Unique pauldrons per god!
function drawUniquePauldron(c, f, x, y, wide, armorMain, armorDark, trim, isBack, armorStage) {
  if (f.isUnarmored) return;
  if (isBack && armorStage >= 3) return;
  if (!isBack && armorStage >= 2) {
    c.fillStyle = armorDark;
    c.strokeStyle = f.glowColor;
    c.lineWidth = 1.2;
    c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill(); c.stroke();
    return;
  }
  c.save();
  c.translate(x, y);
  c.fillStyle = isBack ? armorDark : armorMain;
  c.strokeStyle = trim;
  c.lineWidth = 1.7;

  if (f.style === "skeleton_boss") {
    // Massive tiered horned infernal pauldrons!
    const dir = isBack ? 1 : -1;
    c.beginPath();
    c.ellipse(0, 0, 15 * wide, 11, dir * 0.25, 0, Math.PI * 2);
    c.fill(); c.stroke();
    c.fillStyle = "#f97316";
    c.beginPath();
    c.moveTo(dir * 2, -9); c.lineTo(dir * 12, -24); c.lineTo(dir * 10, -4); c.closePath(); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(-dir * 4, -8); c.lineTo(-dir * 2, -19); c.lineTo(dir * 4, -6); c.closePath(); c.fill();
  } else if (f.style === "ice") {
    c.beginPath();
    c.moveTo(-11, 6); c.lineTo(-4, -14); c.lineTo(5, -6); c.lineTo(12, -16); c.lineTo(11, 6);
    c.closePath(); c.fill(); c.stroke();
  } else if (f.style === "lightning") {
    c.beginPath();
    c.moveTo(-11, 5); c.lineTo(-14, -8); c.lineTo(0, -14); c.lineTo(14, -6); c.lineTo(10, 6);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#fde047";
    c.beginPath(); c.moveTo(0, -14); c.lineTo(-3, -24); c.lineTo(6, -11); c.closePath(); c.fill();
  } else if (f.style === "earth") {
    c.fillRect(-13 * wide, -10, 26 * wide, 18);
    c.strokeRect(-13 * wide, -10, 26 * wide, 18);
  } else if (f.style === "agent") {
    // Sleek minimal low-profile shoulder pad
    c.beginPath(); c.ellipse(0, 0, 8.5, 5.5, isBack ? 0.2 : -0.2, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (f.style === "void") {
    // Floating crescent shard shoulder
    c.beginPath(); c.arc(0, -2, 10, Math.PI * 0.9, Math.PI * 0.1, false); c.lineTo(0, 6); c.closePath(); c.fill(); c.stroke();
  } else {
    c.beginPath(); c.ellipse(0, 0, 12 * wide, 8.5, isBack ? 0.3 : -0.3, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  c.restore();
}

function drawHead(c, f, x, y, tick, armorStage, isXray) {
  c.save();
  c.translate(x, y);

  if (isXray) {
    c.fillStyle = "rgba(12, 22, 34, 0.92)";
    c.strokeStyle = "#38bdf8"; c.lineWidth = 2;
    c.beginPath(); c.arc(0, -1, 13.5, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#e0f2fe";
    c.beginPath(); c.arc(4, -2, 3.2, 0, Math.PI * 2); c.fill();
    c.restore();
    return;
  }

  if (f.style === "skeleton_boss") {
    // Towering horned flame skull-helm!
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(tick * 0.22 + i * 1.4) * 5;
      const h = 32 + Math.cos(tick * 0.28 + i * 2) * 7 - Math.abs(i) * 4;
      c.fillStyle = i === 0 ? "#fde047" : (Math.abs(i) === 1 ? "#f97316" : "#dc2626");
      c.beginPath();
      c.moveTo(i * 5 - 6, -6); c.lineTo(i * 5 + sway, -h - 10); c.lineTo(i * 5 + 6, -6);
      c.closePath(); c.fill();
    }
    // Sweeping demonic horns
    c.fillStyle = "#450a0a"; c.strokeStyle = "#fb923c"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-24, -18, -22, -32); c.quadraticCurveTo(-15, -20, -6, -12); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(10, -8); c.quadraticCurveTo(24, -18, 22, -32); c.quadraticCurveTo(15, -20, 6, -12); c.closePath(); c.fill(); c.stroke();

    c.fillStyle = "#e7e5e4"; c.strokeStyle = "#1c1917"; c.lineWidth = 2.0;
    c.beginPath();
    c.arc(0, -3, 14.5, Math.PI * 0.9, Math.PI * 0.1, false);
    c.lineTo(10, 7); c.lineTo(7, 13); c.lineTo(-4, 13); c.lineTo(-8, 7);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#09070a";
    c.beginPath(); c.ellipse(5, -2, 4.4, 3.6, -0.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(-3, -2, 3.4, 3.2, 0.15, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fb923c";
    c.beginPath(); c.arc(6, -2, 2.3, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(-2, -2, 1.8, 0, Math.PI * 2); c.fill();
    c.restore();
    return;
  }

  // Head core
  c.fillStyle = armorStage >= 3 ? "#231d2b" : f.armorDark;
  c.strokeStyle = "#09070c"; c.lineWidth = 1.8;
  c.beginPath(); c.arc(0, 0, 12.6, 0, Math.PI * 2); c.fill(); c.stroke();

  if (f.style === "agent") {
    // Sleek stealth helmet + horizontal tactical visor slit
    c.fillStyle = "#0f172a";
    c.beginPath(); c.arc(1, 0, 11.4, -Math.PI * 0.5, Math.PI * 0.5); c.fill();
    c.fillStyle = "#e2e8f0";
    c.fillRect(0, -3.5, 12.2, 3.2);
    c.fillStyle = "rgba(148,163,184,0.35)";
    c.fillRect(-10, -5, 12, 2.2);
    c.restore();
    return;
  }

  if (f.isUnarmored) {
    c.fillStyle = "#1e1b18";
    c.beginPath(); c.arc(-1, -2, 12.6, Math.PI * 0.72, Math.PI * 0.15, false); c.closePath(); c.fill();
    c.fillStyle = f.skinColor || "#e4b990";
    c.beginPath(); c.arc(2.6, 1.4, 9.6, -Math.PI * 0.45, Math.PI * 0.6); c.fill();
    c.fillStyle = "#92400e";
    c.fillRect(-11.5, -5.5, 22, 3.2);
    c.beginPath(); c.moveTo(-11, -4); c.lineTo(-24, 1 + Math.sin(tick * 0.18) * 2.5); c.lineTo(-22, 5); c.lineTo(-10, -1); c.closePath(); c.fill();
    c.fillStyle = "#fef9c3";
    c.beginPath(); c.moveTo(4, -1.5); c.lineTo(11, -2.5); c.lineTo(8, 1.2); c.closePath(); c.fill();
    c.restore();
    return;
  }

  c.fillStyle = f.skinColor;
  c.beginPath(); c.arc(2.4, 1.4, 9.4, -Math.PI * 0.42, Math.PI * 0.58); c.fill();
  c.fillStyle = f.eyeColor;
  c.beginPath(); c.moveTo(3.5, -2); c.lineTo(12, -3.5); c.lineTo(8.2, 1.2); c.closePath(); c.fill();

  if (f.style === "sun") {
    c.fillStyle = f.armorColor; c.strokeStyle = f.trimColor; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, -1, 13.6, Math.PI * 0.95, Math.PI * 0.08, false);
    c.lineTo(9, 8); c.lineTo(4, 2); c.lineTo(-10, 4); c.closePath(); c.fill(); c.stroke();
    for (let r = -2; r <= 2; r++) {
      if (armorStage >= 2 && Math.abs(r) === 2) continue;
      const ang = -Math.PI / 2 + r * 0.34;
      c.fillStyle = r % 2 === 0 ? "#fde047" : "#f97316";
      c.beginPath();
      c.moveTo(Math.cos(ang - 0.12) * 12, Math.sin(ang - 0.12) * 12 - 1);
      c.lineTo(Math.cos(ang) * (r === 0 ? 28 : 23), Math.sin(ang) * (r === 0 ? 28 : 23) - 1);
      c.lineTo(Math.cos(ang + 0.12) * 12, Math.sin(ang + 0.12) * 12 - 1);
      c.closePath(); c.fill();
    }
  } else if (f.style === "ice") {
    c.fillStyle = f.armorDark; c.strokeStyle = "#e0f2fe"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-13, 2); c.lineTo(-15, -15); c.lineTo(-6, -9); c.lineTo(0, -26);
    c.lineTo(6, -10); c.lineTo(14, -17); c.lineTo(12, 2); c.closePath(); c.fill(); c.stroke();
  } else if (f.style === "wind") {
    c.fillStyle = f.armorDark; c.strokeStyle = f.trimColor; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, -1, 13, Math.PI * 0.85, Math.PI * 0.15, false); c.lineTo(8, 3); c.lineTo(-12, 3); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = f.trimColor;
    c.beginPath(); c.moveTo(-6, -8); c.lineTo(-30, -19 + Math.sin(tick * 0.2) * 3.5); c.lineTo(-12, -3); c.closePath(); c.fill();
  } else if (f.style === "lightning") {
    c.fillStyle = f.armorColor; c.strokeStyle = "#fef08a"; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, -1, 13, Math.PI * 0.9, Math.PI * 0.1, false); c.lineTo(10, 4); c.lineTo(-11, 5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#fde047";
    c.beginPath(); c.moveTo(-7, -10); c.lineTo(-20, -28); c.lineTo(-2, -12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(5, -10); c.lineTo(20, -30); c.lineTo(10, -8); c.closePath(); c.fill();
  } else if (f.style === "titan_king") {
    c.fillStyle = "#cbd5e1"; c.strokeStyle = "#334155"; c.lineWidth = 1.7;
    c.beginPath(); c.arc(0, -1, 14, Math.PI * 0.95, Math.PI * 0.05, false);
    c.lineTo(12, 10); c.lineTo(5, 10); c.lineTo(3, 1); c.lineTo(-12, 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#facc15"; c.strokeStyle = "#92400e"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-13, -10); c.lineTo(-15, -23); c.lineTo(-6, -15); c.lineTo(0, -31); c.lineTo(6, -15); c.lineTo(15, -23); c.lineTo(13, -10); c.closePath(); c.fill(); c.stroke();
  } else if (f.style === "earth") {
    c.fillStyle = f.armorColor; c.strokeStyle = f.trimColor; c.lineWidth = 1.7;
    c.fillRect(-13, -12, 26, 15); c.strokeRect(-13, -12, 26, 15);
    c.fillStyle = "#bef264";
    c.beginPath(); c.moveTo(-12, -10); c.lineTo(-22, -26); c.lineTo(-6, -12); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(12, -10); c.lineTo(22, -26); c.lineTo(6, -12); c.closePath(); c.fill();
  } else if (f.isUnarmored) {
    // Bare mortal head with dark hair and simple cloth headband
    c.fillStyle = "#1e1b18";
    c.beginPath(); c.arc(-1, -2, 12.6, Math.PI * 0.72, Math.PI * 0.15, false); c.closePath(); c.fill();
    c.fillStyle = f.skinColor || "#e4b990";
    c.beginPath(); c.arc(2.6, 1.4, 9.6, -Math.PI * 0.45, Math.PI * 0.6); c.fill();
    c.fillStyle = "#92400e";
    c.fillRect(-11.5, -5.5, 22, 3.2);
    c.beginPath(); c.moveTo(-11, -4); c.lineTo(-24, 1 + Math.sin(tick * 0.18) * 2.5); c.lineTo(-22, 5); c.lineTo(-10, -1); c.closePath(); c.fill();
    c.fillStyle = "#fef9c3";
    c.beginPath(); c.moveTo(4, -1.5); c.lineTo(11, -2.5); c.lineTo(8, 1.2); c.closePath(); c.fill();
  } else if (f.style === "soldier") {
    // Corinthian bronze helmet with crimson plume
    c.fillStyle = f.armorColor; c.strokeStyle = "#451a03"; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, -1, 13.4, Math.PI * 0.85, Math.PI * 0.15, false);
    c.lineTo(11, 8); c.lineTo(4, 2); c.lineTo(-11, 6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#991b1b";
    c.beginPath(); c.moveTo(-4, -13); c.quadraticCurveTo(0, -29, 12, -16); c.lineTo(8, -10); c.lineTo(-16, -11); c.closePath(); c.fill();
  } else if (f.style === "bandit") {
    // Hooded ash bandit silhouette
    c.fillStyle = "#27272a"; c.strokeStyle = "#52525b"; c.lineWidth = 1.5;
    c.beginPath(); c.arc(0, -1, 13.6, Math.PI * 0.8, Math.PI * 0.25, false);
    c.lineTo(-16, 4); c.closePath(); c.fill(); c.stroke();
  } else if (f.style === "void") {
    c.fillStyle = "#090710"; c.strokeStyle = "#f472b6"; c.lineWidth = 1.7;
    c.beginPath(); c.arc(0, -1, 13.5, Math.PI * 0.9, Math.PI * 0.1, false); c.lineTo(10, 6); c.lineTo(-10, 6); c.closePath(); c.fill(); c.stroke();
    // Twin crescent halo horns
    c.strokeStyle = "#fbcfe8"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, -16, 14, Math.PI * 0.15, Math.PI * 0.85, true); c.stroke();
  }

  if (armorStage >= 1) {
    drawArmorCracks(c, [[[-8, -9], [-2, -4], [4, -7]]], f.glowColor, armorStage);
  }
  c.restore();
}

export function drawWarriorBody(c, f, x, y, tick, opts = {}) {
  const p = f.pose || getIdlePose(f.style);
  const dir = f.turnedBack ? -f.side : f.side;
  const scale = (f.scale || 1) * (f.scaleOverride || 1) * (opts.scaleMult || 1);
  const wide = (f.wideBody || (f.bodyWidth && f.bodyWidth > 1.15)) ? 1.25 : 1.0;
  const isFlash = f.flash > 0 && !opts.isGhost && !opts.isReflection;
  const isXray = !!opts.xray;
  const armorStage = f.isUnarmored ? 3 : getArmorStage(f.armorIntegrity !== undefined ? f.armorIntegrity : 100);
  const auraStyle = f.isUnarmored ? "off" : (f.auraStyle || "classic");
  const capeStyle = f.isUnarmored ? "none" : (f.capeStyle || "long");

  const baseColor = isXray ? "#0f172a" : isFlash ? "#ffffff" : (f.style === "skeleton_boss" ? "#d6d3d1" : "#18141f");
  const armorMain = isXray ? "#1e293b" : isFlash ? "#ffffff" : f.armorColor;
  const armorDark = isXray ? "#090f1a" : isFlash ? "#fde68a" : f.armorDark;
  const armorHi = isXray ? "#38bdf8" : isFlash ? "#ffffff" : (f.armorHi || "#ffffff");
  const trim = isXray ? "#7dd3fc" : isFlash ? "#ffffff" : f.trimColor;
  const rim = isXray ? "#38bdf8" : (opts.rimColor || "rgba(255,240,180,0.42)");

   // Distinct per-god idle rhythm and breathing motion!
  let bob = 0;
  let breathLean = 0;
  if (!f.defeated && !opts.noBob && !f.frozen) {
    const ph = f.side * 1.4;
    if (f.hp > 0 && f.maxHp > 0 && f.hp / f.maxHp <= 0.35 && !opts.isPortrait) {
      bob = Math.sin(tick * 0.14 + ph) * 4.5;
      breathLean = Math.sin(tick * 0.14 + ph) * 0.055;
    } else if (f.style === "sun") {
      bob = -6 + Math.sin(tick * 0.065 + ph) * 6.5;
      breathLean = Math.sin(tick * 0.045 + ph) * 0.025;
    } else if (f.style === "void") {
      bob = -9 + Math.sin(tick * 0.055 + ph) * 8.0;
      breathLean = Math.cos(tick * 0.04 + ph) * 0.035;
       } else if (f.style === "wind") {
      bob = Math.abs(Math.sin(tick * 0.14 + ph)) * -5.5;
      breathLean = Math.sin(tick * 0.12 + ph) * 0.04;
    } else if (f.style === "lightning") {
      bob = Math.sin(tick * 0.16 + ph) * 3.0;
      breathLean = Math.sin(tick * 0.22 + ph) * 0.028;
    } else if (f.style === "titan_king" || f.style === "earth") {
      bob = Math.sin(tick * 0.055 + ph) * 2.2;
      breathLean = Math.sin(tick * 0.05 + ph) * 0.018;
    } else if (f.style === "skeleton_boss") {
      bob = Math.sin(tick * 0.075 + ph) * 3.8;
        breathLean = Math.sin(tick * 0.065 + ph) * 0.032;
    } else if (f.style === "agent") {
      bob = Math.sin(tick * 0.09 + ph) * 2.0;
      breathLean = Math.sin(tick * 0.07 + ph) * 0.016;
    } else {
      bob = Math.sin(tick * 0.08 + ph) * 2.8;
      breathLean = Math.sin(tick * 0.06 + ph) * 0.022;
    }
  }



  c.save();
  if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
  if (opts.isReflection) {
    c.translate(x, y);
    c.scale(dir * scale, -scale * 0.45);
  } else {
    c.translate(x, y + (f.defeated ? 0 : bob));
    if (f.defeated) {
      c.rotate(f.side * p.bodyRot);
    } else {
      c.scale(dir * scale * p.squashX, scale * p.squashY);
      c.rotate(p.bodyRot);
    }
  }
  if (f.defeated) c.scale(dir * scale, scale);

  const hipY = -62 + p.hipY;

  // Elemental Rage aura (<35% HP). Agente only briefly glints once then stays stealth!
  if (f.inRage && !opts.isGhost && !opts.isReflection && !isXray) {
    if (f.style === "agent") {
      if ((f.rageFlashTimer || 0) > 0) {
        c.save();
        c.globalAlpha = Math.min(0.42, (f.rageFlashTimer / 1.4) * 0.42);
        c.strokeStyle = "#f8fafc";
        c.lineWidth = 3;
        c.beginPath(); c.ellipse(0, hipY - 12, 40, 68, 0, 0, Math.PI * 2); c.stroke();
        c.restore();
      }
    } else {
      c.save();
      const pulse = 1 + Math.sin(tick * 0.28) * 0.1;
      c.globalAlpha = 0.24 + Math.sin(tick * 0.22) * 0.1;
      c.fillStyle = f.glowColor;
      c.beginPath(); c.ellipse(0, hipY - 8, 42 * wide * pulse, 68 * pulse, 0, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 0.55;
      c.strokeStyle = f.trimColor;
      c.lineWidth = 2.5;
      c.beginPath(); c.ellipse(0, hipY + 56, 44 * pulse, 11, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
  }

  // Flowing cape (Agente NEVER wears a cape!)
  if (!opts.isGhost && !isXray && capeStyle !== "none" && f.style !== "agent") {
    const wave1 = Math.sin(tick * 0.14 + f.side) * 8.5;
    const wave2 = Math.cos(tick * 0.11 + f.side * 2) * 13;
    const drag = Math.max(-36, Math.min(36, -(f.vx || 0) * 3.2));
    const baseLen = capeStyle === "short" ? 32 : (f.style === "agent" ? 42 : 58);
    const capeLen = armorStage >= 3 ? Math.round(baseLen * 0.65) : baseLen;

    c.fillStyle = isFlash ? "#fef08a" : f.capeColor;
    c.beginPath();
    c.moveTo(-8 * wide, hipY - 38);
    c.quadraticCurveTo(-32 + wave1 + drag * 0.6, hipY + 4, -44 + wave2 + drag, hipY + capeLen);
    c.lineTo(-14 + wave2 * 0.5 + drag * 0.5, hipY + capeLen + 4);
    c.quadraticCurveTo(-12 + wave1 * 0.5, hipY + 12, 3, hipY - 32);
    c.closePath();
    c.fill();
    c.strokeStyle = f.capeTrim;
    c.lineWidth = 1.8;
    c.stroke();
  }

  // Signature divine aura halo
  if (!opts.isGhost && !opts.isReflection && !isXray && auraStyle !== "off" && f.style !== "agent") {
    const auraAlpha = auraStyle === "intense" ? 0.72 : auraStyle === "subtle" ? 0.25 : 0.45;
    c.save();
    c.globalAlpha = auraAlpha;
    if (f.style === "sun") {
      c.translate(-2, hipY - 40);
      c.rotate(tick * 0.025);
      c.strokeStyle = f.trimColor; c.lineWidth = 2.2;
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.stroke();
    } else if (f.style === "void") {
      c.translate(0, hipY - 30);
      c.strokeStyle = "#f472b6"; c.lineWidth = 2.2;
      c.beginPath(); c.ellipse(0, 0, 36, 12, -0.35 + Math.sin(tick * 0.04) * 0.1, 0, Math.PI * 2); c.stroke();
    } else if (f.style === "titan_king") {
      c.translate(0, hipY - 40);
      c.rotate(-tick * 0.015);
      c.strokeStyle = f.trimColor; c.lineWidth = 2.2;
      c.setLineDash([10, 7]);
      c.beginPath(); c.arc(0, 0, 42, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
    c.restore();
  }

// Burning flames overlay (for Ignis ultimate!)
  if (f.burning && !opts.isGhost && !opts.isReflection) {
    c.save();
    for (let i = -2; i <= 2; i++) {
      const fx = i * 11;
      const fh = 26 + Math.sin(tick * 0.45 + i * 2.1) * 14;
      c.fillStyle = i % 2 === 0 ? "rgba(249,115,22,0.82)" : "rgba(253,224,71,0.78)";
      c.beginPath();
      c.moveTo(fx - 9, hipY + 34);
      c.quadraticCurveTo(fx + Math.sin(tick * 0.3 + i) * 8, hipY - fh * 0.5, fx, hipY - 56 - fh);
      c.quadraticCurveTo(fx - Math.cos(tick * 0.3 + i) * 8, hipY - fh * 0.3, fx + 9, hipY + 34);
      c.closePath();
        c.fill();
    }
    c.restore();
  }
  // Wiping blood/dust gesture glint!
  if (f.wipingBlood && !opts.isGhost && !opts.isReflection) {
    c.save();
    c.fillStyle = "#ef4444";
    c.globalAlpha = 0.85;
    c.beginPath(); c.arc(10, hipY - 48, 2.8, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(16, hipY - 42, 2.0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
   // Frozen crystal prism encasing the fighter (for Glacius ultimate!)
  if (f.frozen && !opts.isGhost && !opts.isReflection) {
    drawIcePrison(c, 0, hipY - 2, f.frozenCracked ? 1 : 0, tick);
  }


  // Mathematically aligned torso rotation & hip/shoulder sockets
  const lean = p.torsoLean + breathLean;
  const sinL = Math.sin(lean);
  const cosL = Math.cos(lean);
  const shSpan = 12.5 * wide;
  const shCX = sinL * 35;
  const shCY = hipY - cosL * 35;
  const backShX = shCX - cosL * shSpan;
  const backShY = shCY - sinL * shSpan;
  const frontShX = shCX + cosL * shSpan;
  const frontShY = shCY + sinL * shSpan;
  const armReach = 0.72 + 0.28 * wide;

  const ap = f.armorParts || null;
  const hasPauldrons = !ap || ap.pauldrons > 0;
  const hasChest = !ap || ap.chest > 0;
  const hasPants = !ap || ap.pants > 0;
  const hasHelmet = !ap || ap.helmet > 0;

  // 1. Back leg (rear hip socket)
  drawLimb(c, -7 * wide, hipY, p.backKnee[0], hipY + p.backKnee[1], p.backFoot[0], hipY + p.backFoot[1], 8.4 * wide, 7.5 * wide, baseColor, armorDark, trim, null, armorStage, true, f.style, ap);

  // 2. Back arm (anchored cleanly to rear shoulder socket behind chestplate)
  const bElX = backShX + p.backElbow[0] * armReach;
  const bElY = backShY + p.backElbow[1];
  const bhX = backShX + p.backHand[0] * armReach;
  const bhY = backShY + p.backHand[1];
  drawLimb(c, backShX, backShY, bElX, bElY, bhX, bhY, 6.2 * wide, 5.5 * wide, baseColor, armorDark, trim, null, armorStage, false, f.style);
  if (!opts.isGhost && !isXray) drawSleekHand(c, f, bhX, bhY, tick, false, wide, armorStage);

  // 3. Torso (rear pauldron behind chest -> breastplate -> cracks -> belt/tassets -> head)
  c.save();
  c.translate(0, hipY);
  c.rotate(lean);

  if (!isXray) {
    if (hasPauldrons) drawUniquePauldron(c, f, -12.5 * wide, -36, wide, armorMain, armorDark, trim, true, 0);
    if (hasChest) {
      drawUniqueTorso(c, f, wide, armorMain, armorDark, armorHi, trim, 0, isFlash, !!opts.isPortrait);
    } else {
      // Exposed inner core/under-suit when chestplate breaks off!
      c.fillStyle = baseColor;
      c.strokeStyle = "#09070c";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-11 * wide, -38); c.lineTo(11 * wide, -38);
      c.lineTo(9 * wide, -2); c.lineTo(-9 * wide, -2);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = f.glowColor; c.globalAlpha = 0.45;
      c.beginPath(); c.arc(0, -22, 4.5, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
    }
    if (armorStage >= 1) drawArmorCracks(c, [[[-10 * wide, -33], [-3 * wide, -25], [-7 * wide, -16]]], f.glowColor, armorStage);
    if (armorStage >= 3) {
      c.fillStyle = "rgba(8, 4, 14, 0.85)";
      c.beginPath(); c.moveTo(-9 * wide, -30); c.lineTo(6 * wide, -26); c.lineTo(3 * wide, -12); c.lineTo(-7 * wide, -14); c.closePath(); c.fill();
      c.strokeStyle = f.glowColor; c.lineWidth = 1.5; c.stroke();
    }
  } else {
    c.strokeStyle = "#e0f2fe"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -4); c.stroke();
    for (let ry = -34; ry <= -16; ry += 6) {
      c.beginPath(); c.moveTo(-11 * wide, ry + 1); c.quadraticCurveTo(0, ry - 2, 11 * wide, ry + 1); c.stroke();
    }
  }

  // Belt & tassets
  c.fillStyle = armorDark; c.strokeStyle = trim; c.lineWidth = 1.5;
  c.fillRect(-13 * wide, -4, 26 * wide, 8.5);
  c.strokeRect(-13 * wide, -4, 26 * wide, 8.5);
  if (hasPants && !isXray && f.style !== "agent") {
    c.fillStyle = armorMain;
    c.beginPath(); c.moveTo(-13 * wide, 4); c.lineTo(-5 * wide, 16); c.lineTo(0, 4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(13 * wide, 4); c.lineTo(5 * wide, 16); c.lineTo(0, 4); c.closePath(); c.fill(); c.stroke();
  }

  c.restore();

  // 4. Front leg (front hip socket)
  drawLimb(c, 7 * wide, hipY, p.frontKnee[0], hipY + p.frontKnee[1], p.frontFoot[0], hipY + p.frontFoot[1], 9.0 * wide, 8.1 * wide, baseColor, armorMain, trim, rim, armorStage, true, f.style, ap);

  // 5. Front arm (anchored cleanly to front shoulder socket)
  const fElX = frontShX + p.frontElbow[0] * armReach;
  const fElY = frontShY + p.frontElbow[1];
  const fxHand = frontShX + p.frontHand[0] * armReach;
  const fyHand = frontShY + p.frontHand[1];
  drawLimb(c, frontShX, frontShY, fElX, fElY, fxHand, fyHand, 6.8 * wide, 5.9 * wide, baseColor, armorMain, trim, rim, armorStage, false, f.style);

  // 6. Front pauldron capping the outer front shoulder joint, then head on top so jaw/face stay crisp!
  c.save();
  c.translate(0, hipY);
  c.rotate(lean);
  if (!isXray && hasPauldrons) drawUniquePauldron(c, f, 14 * wide, -34, wide, armorMain, armorDark, trim, false, 0);
  drawHead(c, f, 2, -53, tick, hasHelmet ? 0 : 3, isXray);
  c.restore();
  if (!opts.isGhost && !isXray) drawSleekHand(c, f, fxHand, fyHand, tick, true, wide, armorStage);

  if (f.style === "lightning" && !opts.isGhost && !opts.isReflection && !isXray && auraStyle !== "off" && tick % 6 < 2) {
    drawLightningBolt(c, -18, hipY - 38, 28, hipY - 12, 16, "#e879f9", 1.7, 0);
  }

  // Guard shield
  if (f.guarding && !opts.isGhost && !opts.isReflection && !opts.hideDefenseVisuals) {
    c.save();
    c.translate(38, hipY - 16);
    c.fillStyle = "rgba(45, 212, 191, 0.22)";
    c.strokeStyle = "#5eead4"; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 0, 44, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
    c.restore();
  }

  // Golden Parry Ring
  if (f.parrying && !opts.isGhost && !opts.isReflection && !opts.hideDefenseVisuals) {
    c.save();
    c.translate(34, hipY - 18);
    c.strokeStyle = "#fde047"; c.lineWidth = 3;
    const pr = 34 + Math.sin(tick * 0.25) * 4;
    c.beginPath(); c.arc(0, 0, pr, 0, Math.PI * 2); c.stroke();
    c.setLineDash([8, 6]);
    c.beginPath(); c.arc(0, 0, pr + 9, tick * 0.06, tick * 0.06 + Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  // Provoke aura
  if (f.provoked && !opts.isGhost && !opts.isReflection) {
    c.save();
    c.strokeStyle = "rgba(74, 222, 128, 0.85)"; c.lineWidth = 2.6;
    const r = 38 + Math.sin(tick * 0.16) * 4;
    c.beginPath(); c.ellipse(0, hipY + 56, r, 10, 0, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  c.restore();
}

// High-detail Plano Americano (mid-thigh up posing portrait) for Character Select!
export function drawAmericanoPortrait(c, f, w, h, tick = 0, opts = {}) {
  const side = opts.side || 1;
  c.save();
  // Rich elemental radial backdrop
  const grad = c.createRadialGradient(w * 0.5, h * 0.42, 6, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
  grad.addColorStop(0, `${f.glowColor}66`);
  grad.addColorStop(0.55, `${f.armorDark}cc`);
  grad.addColorStop(1, "#07050b");
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);

  // Subtle diagonal cinematic light slash
  c.save();
  c.globalAlpha = 0.12;
  c.fillStyle = f.trimColor;
  c.beginPath();
  c.moveTo(w * 0.15, 0); c.lineTo(w * 0.42, 0); c.lineTo(w * 0.12, h); c.lineTo(-w * 0.1, h);
  c.closePath(); c.fill();
  c.restore();

  // Emblematic framing ring behind the god
  c.save();
  c.globalAlpha = 0.25;
  c.strokeStyle = f.trimColor;
  c.lineWidth = 2;
  c.beginPath();
  c.arc(w * 0.5, h * 0.44, Math.min(w, h) * 0.36, 0, Math.PI * 2);
  c.stroke();
  c.restore();

  // Draw warrior framed in Plano Americano (mid-thigh/knees up!)
  const pose = PORTRAIT_POSES[f.style] || POSES.idle;
  const mock = {
    ...f,
    side,
    turnedBack: false,
    guarding: false,
    parrying: false,
    provoked: false,
    flash: 0,
    defeated: false,
    vx: 0,
    armorIntegrity: 100,
    pose
  };
  const scaleBase = Math.min(w / 106, h / 132);
  const scaleMult = (f.style === "skeleton_boss" ? 0.9 : 0.98) * scaleBase * (opts.zoom || 1.0);
  // Position feet below canvas bottom so framing cuts at mid-thigh (plano americano) with full headroom for horns/crowns
  drawWarriorBody(c, mock, w * (side === 1 ? 0.48 : 0.52), h * 1.44, tick, {
    scaleMult,
    noBob: true,
    isPortrait: true,
    rimColor: f.trimColor
  });

  // Subtle bottom vignette for crisp name contrast
  const vig = c.createLinearGradient(0, h * 0.72, 0, h);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(5,3,8,0.86)");
  c.fillStyle = vig;
  c.fillRect(0, h * 0.72, w, h * 0.28);
  c.restore();
}

// Draw elemental energy beam clash!
export function drawBeamClash(c, att, def, progress, hasDefBeam, clashT, tick) {
  const ax = att.x + att.side * 42;
  const ay = att.y - 84;
  const dx = def.x + def.side * 42;
  const dy = def.y - 84;

  // Collision sphere shifts steadily toward defender (defender loses!)
  const clashX = ax + (dx - ax) * (0.28 + progress * 0.70);
  const clashY = ay + (dy - ay) * (0.28 + progress * 0.70);
  const wobble = Math.sin(tick * 0.8) * 5;
  const attThickness = 26 + progress * 14 + Math.sin(tick * 0.7) * 4;
  const defThickness = hasDefBeam ? Math.max(8, 22 * (1 - progress * 0.45) + Math.cos(tick * 0.8) * 3) : 0;

  c.save();
  // Attacker beam
  drawEnergyBeam(c, ax, ay, clashX, clashY + wobble, attThickness, att.beamColor || att.ultColor, att.beamCore || "#ffffff", tick);
  // Defender counter-beam (if they spent SP!)
  if (hasDefBeam) {
    drawEnergyBeam(c, dx, dy, clashX, clashY + wobble, defThickness, def.beamColor || def.ultColor, def.beamCore || "#ffffff", tick + 5);
  }
  // Collision energy orb
  const orbR = (hasDefBeam ? 38 : 24) + Math.sin(tick * 0.9) * 8 + progress * 18;
  c.globalAlpha = 0.42;
  c.fillStyle = att.beamColor || att.ultColor;
  c.beginPath(); c.arc(clashX, clashY + wobble, orbR * 1.65, 0, Math.PI * 2); c.fill();
  c.globalAlpha = 0.95;
  c.fillStyle = hasDefBeam ? "#fef08a" : (att.beamColor || att.ultColor);
  c.beginPath(); c.arc(clashX, clashY + wobble, orbR, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#ffffff";
  c.beginPath(); c.arc(clashX, clashY + wobble, orbR * 0.55, 0, Math.PI * 2); c.fill();
  // Lightning arcs around clash point
  if (tick % 2 === 0) {
    const ang = Math.random() * Math.PI * 2;
    drawLightningBolt(
      c, clashX, clashY + wobble,
      clashX + Math.cos(ang) * (orbR * 2.1),
      clashY + wobble + Math.sin(ang) * (orbR * 2.1),
      20, hasDefBeam ? def.beamCore || "#fff" : att.beamCore || "#fff", 2.2, 0
    );
  }
  c.restore();
}

function drawEnergyBeam(c, x1, y1, x2, y2, thickness, color, core, tick) {
  c.save();
  c.lineCap = "round";
  // Outer glow
  c.globalAlpha = 0.36;
  c.strokeStyle = color;
  c.lineWidth = thickness * 1.9;
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  // Main elemental stream
  c.globalAlpha = 0.92;
  c.lineWidth = thickness;
  c.stroke();
  // Inner blazing core
  c.strokeStyle = core;
  c.lineWidth = Math.max(4, thickness * 0.45);
  c.stroke();
  // Origin flare
  const flareR = thickness * (0.95 + Math.sin(tick * 0.7) * 0.12);
  c.fillStyle = core;
  c.beginPath(); c.arc(x1, y1, flareR, 0, Math.PI * 2); c.fill();
  c.restore();
}

// ---- CINEMATIC ULTIMATE VISUALS ----
export function drawIcePrison(c, x, y, cracked, tick) {
  c.save();
  c.translate(x, y);
  // Translucent faceted ice monolith
  c.fillStyle = "rgba(56, 189, 248, 0.42)";
  c.strokeStyle = "#e0f2fe";
  c.lineWidth = 2.6;
  c.beginPath();
  c.moveTo(-36, 66);
  c.lineTo(-44, 10);
  c.lineTo(-32, -62);
  c.lineTo(-6, -86);
  c.lineTo(28, -72);
  c.lineTo(44, -14);
  c.lineTo(36, 66);
  c.closePath();
  c.fill();
  c.stroke();

   // Internal glossy facets
  c.fillStyle = "rgba(224, 242, 254, 0.34)";
  c.beginPath();
  c.moveTo(-32, -62); c.lineTo(-6, -86); c.lineTo(4, 0); c.lineTo(-36, 20);
  c.closePath();
  c.fill();
  c.beginPath();
  c.moveTo(28, -72); c.lineTo(44, -14); c.lineTo(14, 18); c.lineTo(10, -40);
  c.closePath();
  c.fill();

  // Shimmer sparkle
  const sp = 0.5 + Math.sin(tick * 0.25) * 0.5;
  c.fillStyle = `rgba(255,255,255,${0.4 + sp * 0.4})`;
  c.beginPath(); c.arc(-14, -44, 5, 0, Math.PI * 2); c.fill();
  if (cracked) {
    c.strokeStyle = "#ffffff";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-22, -40); c.lineTo(2, -10); c.lineTo(-10, 28);
    c.moveTo(2, -10); c.lineTo(28, 12);
    c.moveTo(2, -10); c.lineTo(18, -50);
    c.stroke();
 }
  c.restore();

}
export function drawGiantSun(c, x, y, r, tick, bloom = true) {
  if (r <= 1) return;
  c.save();
  c.translate(x, y);
  if (bloom) {
    const outer = c.createRadialGradient(0, 0, r * 0.35, 0, 0, r * 2.5);
    outer.addColorStop(0, "rgba(254, 240, 138, 0.92)");
    outer.addColorStop(0.32, "rgba(249, 115, 22, 0.52)");
    outer.addColorStop(0.68, "rgba(220, 38, 38, 0.16)");
    outer.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = outer;
    c.beginPath(); c.arc(0, 0, r * 2.5, 0, Math.PI * 2); c.fill();
  }

// Rotating solar corona spikes
  c.save();
  c.rotate(tick * 0.04);
  const rays = 14;
  c.fillStyle = "rgba(251, 146, 60, 0.72)";
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const len = r * (1.28 + Math.sin(tick * 0.28 + i * 1.9) * 0.2);
    c.beginPath();
    c.moveTo(Math.cos(a - 0.14) * r * 0.85, Math.sin(a - 0.14) * r * 0.85);
    c.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    c.lineTo(Math.cos(a + 0.14) * r * 0.85, Math.sin(a + 0.14) * r * 0.85);
    c.closePath();
    c.fill();
  }
  c.restore();


  // Molten core sphere
  const core = c.createRadialGradient(-r * 0.18, -r * 0.18, r * 0.1, 0, 0, r);
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.38, "#fef08a");
  core.addColorStop(0.75, "#f97316");
  core.addColorStop(1, "#dc2626");
  c.fillStyle = core;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();

// Swirling surface plasma ring
  c.strokeStyle = "rgba(255, 251, 235, 0.65)";
  c.lineWidth = Math.max(2, r * 0.05);
  c.beginPath(); c.arc(0, 0, r * 0.78, tick * 0.08, tick * 0.08 + Math.PI * 1.15); c.stroke();
  c.restore();
}
export function drawTitanFist(c, x, y, scale = 1, rot = 0, bloom = true) {
  c.save();

   c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);


  // Speed streaks above falling fist
  c.strokeStyle = "rgba(253, 224, 71, 0.52)";
  c.lineWidth = 4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-22, -98); c.lineTo(-22, -32);
  c.moveTo(0, -118); c.lineTo(0, -38);
  c.moveTo(22, -92); c.lineTo(22, -32);
  c.stroke();
  if (bloom) {
c.globalAlpha = 0.28;
    c.fillStyle = "#facc15";
    c.beginPath(); c.arc(0, 4, 48, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1;
  }

  // Heavy wrist cuff (marble + gold)
  c.fillStyle = "#475569";
  c.strokeStyle = "#facc15";
  c.lineWidth = 2.6;
  c.fillRect(-20, -44, 40, 22);
  c.strokeRect(-20, -44, 40, 22);

  // Main clenched fist silhouette
  c.fillStyle = "#e2e8f0";
  c.strokeStyle = "#0f172a";
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-26, -24);
  c.lineTo(26, -24);
  c.quadraticCurveTo(34, -8, 28, 20);
  c.lineTo(18, 30);
  c.lineTo(-18, 30);
 c.quadraticCurveTo(-32, 22, -30, -4);
  c.closePath();
  c.fill();
  c.stroke();

  // Four knuckle ridges
  c.strokeStyle = "#334155";
  c.lineWidth = 2.4;
  for (let kx = -15; kx <= 15; kx += 10) {
    c.beginPath();
    c.moveTo(kx, -8);
    c.lineTo(kx, 26);
    c.stroke();
  }

  // Golden knuckle plating
  c.fillStyle = "#facc15";
  c.fillRect(-24, 14, 48, 8);
  c.strokeRect(-24, 14, 48, 8);

  // Thumb wrapping across top
  c.fillStyle = "#cbd5e1";
  c.strokeStyle = "#0f172a";
  c.lineWidth = 2.2;
  c.beginPath();
  c.roundRect(-28, -14, 34, 16, 6);
  c.fill();
   c.stroke();
  c.restore();
}
export function drawFireBreathCone(c, x, y, dir, len, width, tick, bloom = true) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  if (bloom) {
    const glow = c.createLinearGradient(0, 0, len, width * 0.6);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.7)");
    glow.addColorStop(0.45, "rgba(249, 115, 22, 0.42)");
    glow.addColorStop(1, "rgba(220, 38, 38, 0)");
    c.fillStyle = glow;
    c.beginPath();
    c.moveTo(0, -14);
    c.lineTo(len * 1.08, -width * 0.72);
     c.lineTo(len * 1.08, width * 0.92);
    c.lineTo(0, 16);
    c.closePath();
    c.fill();
  }
  // Roaring layered flame tongues
  const layers = [
    { col: "#dc2626", wMul: 0.72, lMul: 1.0 },
    { col: "#f97316", wMul: 0.52, lMul: 0.92 },
    { col: "#fde047", wMul: 0.28, lMul: 0.78 }
  ];
  layers.forEach((ly, idx) => {
    const wob = Math.sin(tick * 0.55 + idx * 1.7) * 14;
    c.fillStyle = ly.col;
    c.globalAlpha = 0.85;
    c.beginPath();
    c.moveTo(0, -6);
    c.quadraticCurveTo(len * 0.45, -width * ly.wMul * 0.6 + wob, len * ly.lMul, -width * ly.wMul * 0.35 - wob * 0.6);
    c.lineTo(len * ly.lMul, width * ly.wMul * 0.65 + wob * 0.5);
     c.quadraticCurveTo(len * 0.45, width * ly.wMul * 0.6 - wob, 0, 8);
    c.closePath();
    c.fill();
  });
  c.restore();
}

export function drawTornadoVortex(c, x, y, h, w, tick) {
  c.save();
  c.translate(x, y);
  const bands = 11;
  for (let i = 0; i < bands; i++) {
    const p = i / (bands - 1);
    const by = -p * h;
     const bw = w * (0.28 + p * 0.95);
    const sway = Math.sin(tick * 0.22 + i * 0.9) * (6 + p * 16);
    c.strokeStyle = i % 2 === 0 ? "rgba(52, 211, 153, 0.78)" : "rgba(209, 250, 229, 0.65)";
    c.lineWidth = 4 + (1 - p) * 3;
    c.beginPath();
    c.ellipse(sway, by, bw, 9 + p * 12, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}
export function drawEarthPillars(c, centerX, groundY, offset, height, showMonolith) {
  c.save();
  // Left & Right crushing stone walls
  [-1, 1].forEach((side) => {
    const px = centerX + side * offset;
    c.fillStyle = "#57534e";
    c.strokeStyle = "#1c1917";
    c.lineWidth = 3;
     c.beginPath();
    c.moveTo(px - 38, groundY + 4);
    c.lineTo(px - 26, groundY - height);
    c.lineTo(px + 28, groundY - height + 18);
    c.lineTo(px + 38, groundY + 4);
    c.closePath();
    c.fill(); c.stroke();
    // Jade glowing vein
    c.strokeStyle = "#a3e635";
    c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(px - side * 8, groundY - 20);
    c.lineTo(px + side * 4, groundY - height * 0.55);
    c.lineTo(px - side * 6, groundY - height * 0.85);
    c.stroke();
  });
  if (showMonolith) {
    const mh = height * 1.45;
    c.fillStyle = "#44403c";
    c.strokeStyle = "#84cc16";
    c.lineWidth = 2.8;
    c.beginPath();
     c.moveTo(centerX - 42, groundY + 6);
    c.lineTo(centerX - 18, groundY - mh * 0.86);
    c.lineTo(centerX + 2, groundY - mh);
    c.lineTo(centerX + 26, groundY - mh * 0.78);
    c.lineTo(centerX + 44, groundY + 6);
    c.closePath();
    c.fill(); c.stroke();
  }
  c.restore();
}
export function drawVoidSingularity(c, x, y, r, tick, bloom = true) {
  if (r <= 1) return;
  c.save();
  c.translate(x, y);
  if (bloom) {
    const g = c.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 2.6);
    g.addColorStop(0, "rgba(236, 72, 153, 0.85)");
    g.addColorStop(0.45, "rgba(131, 24, 67, 0.38)");
     g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, r * 2.6, 0, Math.PI * 2); c.fill();
  }
  // Swirling tilted accretion ring
  c.save();
  c.rotate(-0.28 + Math.sin(tick * 0.04) * 0.06);
  c.strokeStyle = "#f472b6";
  c.lineWidth = Math.max(3, r * 0.14);
  c.beginPath(); c.ellipse(0, 0, r * 1.9, r * 0.48, 0, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = "#fdf2f8";
  c.lineWidth = Math.max(1.5, r * 0.05);
  c.beginPath(); c.ellipse(0, 0, r * 1.6, r * 0.36, 0, tick * 0.14, tick * 0.14 + Math.PI * 1.1); c.stroke();
  c.restore();
  // Event horizon black core
  c.fillStyle = "#040108";
  c.strokeStyle = "#fbcfe8";
  c.lineWidth = 2.4;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
  }
export function drawTacticalCrosshair(c, x, y, r, tick) {
  c.save();
  c.translate(x, y);
  c.rotate(tick * 0.03);
  c.strokeStyle = "#e2e8f0";
  c.lineWidth = 2.4;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = "#ef4444";
  c.lineWidth = 2.0;
  c.beginPath(); c.arc(0, 0, r * 0.62, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    c.beginPath();
    c.moveTo(Math.cos(a) * (r * 0.4), Math.sin(a) * (r * 0.4));
    c.lineTo(Math.cos(a) * (r * 1.25), Math.sin(a) * (r * 1.25));
    c.stroke();
     }
  c.restore();
}
export function drawDefenderShieldAura(c, def, strength, tick) {
  if (!def || strength <= 0) return;
  c.save();
  c.translate(def.x, def.y - 78);
  const r = 64 + Math.sin(tick * 0.4) * 5;
  c.strokeStyle = def.beamCore || "#fef08a";
  c.globalAlpha = 0.88;
  c.lineWidth = 4 + strength * 4;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
  c.fillStyle = def.glowColor || "#38bdf8";
  c.globalAlpha = 0.22 + strength * 0.14;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.restore();
}
export function drawSpeedLines(c, w, h, color, tick, count = 18) {
  c.save();
  c.strokeStyle = color;
  c.globalAlpha = 0.22;
  c.lineWidth = 2;
  const cx = w * 0.5, cy = h * 0.5;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + (tick % 6) * 0.17;
    const r1 = 210 + ((i * 53 + tick * 7) % 120);
    const r2 = Math.max(w, h) * 0.72;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    c.stroke();
  }
  c.restore();
}


// Custom animated elemental backdrop per god for Character Select preview
export function drawElementalBackdrop(c, f, w, h, tick = 0) {
  if (!f) {
    c.fillStyle = "rgba(8, 6, 12, 0.85)";
    c.fillRect(0, 0, w, h);
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, h);
  const st = f.style;
  if (st === "skeleton_boss") {
    g.addColorStop(0, "#1a0404"); g.addColorStop(0.58, "#52100a"); g.addColorStop(1, "#9a2a0b");
  } else if (st === "sun") {
    g.addColorStop(0, "#1f1203"); g.addColorStop(0.55, "#78350f"); g.addColorStop(1, "#d97706");
  } else if (st === "ice") {
    g.addColorStop(0, "#041628"); g.addColorStop(0.58, "#0c4a6e"); g.addColorStop(1, "#0284c7");
  } else if (st === "wind") {
    g.addColorStop(0, "#031b16"); g.addColorStop(0.58, "#065f46"); g.addColorStop(1, "#059669");
  } else if (st === "lightning") {
    g.addColorStop(0, "#120421"); g.addColorStop(0.58, "#4c1d95"); g.addColorStop(1, "#7e22ce");
  } else if (st === "titan_king") {
    g.addColorStop(0, "#11161f"); g.addColorStop(0.6, "#334155"); g.addColorStop(1, "#713f12");
  } else if (st === "agent") {
    g.addColorStop(0, "#05070c"); g.addColorStop(0.6, "#1e293b"); g.addColorStop(1, "#0f172a");
  } else if (st === "earth") {
    g.addColorStop(0, "#14120c"); g.addColorStop(0.6, "#292524"); g.addColorStop(1, "#3f6212");
  } else {
    g.addColorStop(0, "#090212"); g.addColorStop(0.58, "#3b074c"); g.addColorStop(1, "#831843");
  }
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  // Subtle floor plane
  c.fillStyle = "rgba(0,0,0,0.42)";
  c.fillRect(0, h - 34, w, 34);

  c.save();
  if (st === "skeleton_boss") {
    // Rising embers & lava glow
    for (let i = 0; i < 18; i++) {
      const ex = (i * 41 + Math.sin(tick * 0.04 + i) * 18) % w;
      const ey = h - ((tick * 1.4 + i * 29) % h);
      c.fillStyle = i % 2 === 0 ? "rgba(251,146,60,0.65)" : "rgba(254,240,138,0.5)";
      c.beginPath(); c.arc(ex, ey, 2 + (i % 3), 0, Math.PI * 2); c.fill();
    }
  } else if (st === "sun") {
    const cx = w * 0.5, cy = h * 0.36;
    const rg = c.createRadialGradient(cx, cy, 12, cx, cy, 180);
    rg.addColorStop(0, "rgba(254,249,195,0.72)"); rg.addColorStop(1, "rgba(251,191,36,0)");
    c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, 180, 0, Math.PI * 2); c.fill();
    c.translate(cx, cy); c.rotate(tick * 0.008);
    c.fillStyle = "rgba(254,240,138,0.12)";
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -220); c.lineTo(18, -220); c.closePath(); c.fill();
    }
  } else if (st === "ice") {
    for (let i = 0; i < 20; i++) {
      const sx = (i * 37 + tick * 0.4) % w;
      const sy = (i * 23 + tick * 1.2) % h;
      c.fillStyle = "rgba(224,242,254,0.65)";
      c.beginPath(); c.arc(sx, sy, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = "rgba(186,230,253,0.28)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(90, h); c.lineTo(135, 110); c.lineTo(175, h); c.stroke();
    c.beginPath(); c.moveTo(w - 150, h); c.lineTo(w - 110, 95); c.lineTo(w - 70, h); c.stroke();
  } else if (st === "wind") {
    c.strokeStyle = "rgba(167,243,208,0.34)"; c.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const wy = 48 + i * 44;
      const wx = ((tick * (2.6 + i * 0.3) + i * 110) % (w + 180)) - 90;
      c.beginPath();
      c.moveTo(wx - 80, wy);
      c.quadraticCurveTo(wx, wy + Math.sin(tick * 0.08 + i) * 14, wx + 80, wy);
      c.stroke();
    }
  } else if (st === "lightning") {
    if (tick % 14 < 3) drawLightningBolt(c, w * (0.25 + (tick % 3) * 0.25), 0, w * 0.5, h - 40, 26, "#f0abfc", 2.2, 1);
    c.strokeStyle = "rgba(253,224,71,0.22)"; c.lineWidth = 2;
    c.beginPath(); c.arc(w * 0.5, h * 0.5, 92 + Math.sin(tick * 0.1) * 6, 0, Math.PI * 2); c.stroke();
  } else if (st === "titan_king") {
    c.fillStyle = "rgba(255,255,255,0.08)";
    c.fillRect(62, 0, 38, h - 34); c.fillRect(w - 100, 0, 38, h - 34);
    c.strokeStyle = "rgba(250,204,21,0.35)"; c.lineWidth = 2;
    c.beginPath(); c.arc(w * 0.5, h * 0.45, 96, 0, Math.PI * 2); c.stroke();
  } else if (st === "agent") {
    c.strokeStyle = "rgba(148,163,184,0.18)"; c.lineWidth = 1;
    const scanY = (tick * 2.2) % h;
    c.fillStyle = "rgba(226,232,240,0.14)";
    c.fillRect(0, scanY, w, 3);
    for (let x = 40; x < w; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 40; y < h; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  } else if (st === "earth") {
    c.fillStyle = "rgba(41,37,36,0.9)";
    c.fillRect(46, 120, 44, h - 120); c.fillRect(w - 94, 96, 52, h - 96);
    c.strokeStyle = "rgba(163,230,53,0.45)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(68, 130); c.lineTo(58, 190); c.lineTo(74, 240); c.stroke();
  } else if (st === "void") {
    const cx = w * 0.5, cy = h * 0.46;
    c.fillStyle = "#fdf2f8";
    for (let i = 0; i < 24; i++) {
      c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(tick * 0.04 + i));
      c.fillRect((i * 53) % w, (i * 31) % (h - 40), 2, 2);
    }
    c.globalAlpha = 0.42;
    c.strokeStyle = "#f472b6"; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(cx, cy, 94, 34, tick * 0.015, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}
