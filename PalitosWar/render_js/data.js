export const W = 1120;
export const VIEW_W = 1120;
export const WORLD_W = 2200;
export const H = 460;
export const GROUND_Y = 398;
export const P1_HOME = 890;
export const P2_HOME = 1310;
export const WORLD_MIN_X = 125;
export const WORLD_MAX_X = WORLD_W - 125;
export const AUTO_STEP_DIST = 110;
export const MIN_AUTO_DIST = 330; // 3 pasos mínimos automáticos entre dioses
export const TURN_TIME_LIMIT = 10; // segundos por turno antes de perderlo

export const MAX_SP = 100;
export const ULT_COST = 100;
export const SPECIAL_COST = 35;
export const SPECIAL_COMBO_COST = 50;

export const DEFAULT_PUNCH_LIMIT = 20;
export const DEFAULT_KICK_LIMIT = 20;
export const MIN_HIT_LIMIT = 5;
export const MAX_HIT_LIMIT = 40;

export const DEFAULT_GUARD_LIMIT = 6;
export const MIN_GUARD_LIMIT = 4;
export const MAX_GUARD_LIMIT = 8;

export const RAGE_THRESHOLD = 0.35;
export const RAGE_DMG_MULT = 1.18;
export const SP_COMBO_MULT = 1.16;
export const PROVOKE_HEAL_FLAT = 6;
export const PROVOKE_PUNCH_GAIN = 2;
export const PROVOKE_KICK_GAIN = 2;
export const PROVOKE_MAX_PER_TURN = 4;
export const PROVOKE_PHRASES = ["Ven y pelea!", "¿Eso es todo?", "¡Muéstrame tu fuerza!", "Te espero aquí."];
export const TIRED_HP_THRESHOLD = 0.35;
export const PARRY_COUNTER_MULT = 1.15;

export const GRAPHICS_PRESETS = {
  low: {
    label: "Fluida (Ultra)",
    dprCap: 1,
    weatherCount: 12,
    maxParticles: 34,
    maxGhosts: 4,
    maxSmears: 3,
    maxShards: 16,
    maxDebris: 10,
    sparkScale: 0.45,
    reflections: false,
    ambientGlow: false,
    bloom: false,
    speedlines: false,
    postFx: false
  },
  medium: {
    label: "Equilibrada",
    dprCap: 1.25,
    weatherCount: 28,
    maxParticles: 72,
    maxGhosts: 8,
    maxSmears: 6,
    maxShards: 30,
    maxDebris: 22,
    sparkScale: 0.8,
    reflections: false,
    ambientGlow: true,
    bloom: true,
    speedlines: true,
    postFx: false
  },
  high: {
    label: "Detallada",
    dprCap: 1.5,
    weatherCount: 48,
    maxParticles: 120,
    maxGhosts: 12,
    maxSmears: 8,
    maxShards: 44,
    maxDebris: 34,
    sparkScale: 1.15,
    reflections: true,
    ambientGlow: true,
    bloom: true,
    speedlines: true,
    postFx: true
  }
};

export const ARMOR_TINTS = [
  { id: "default", label: "Original", swatch: "linear-gradient(135deg,#facc15,#38bdf8)" },
  { id: "obsidian", label: "Obsidiana", swatch: "linear-gradient(135deg,#334155,#0f172a)", override: { armorColor: "#475569", armorDark: "#0f172a", armorHi: "#cbd5e1", trimColor: "#94a3b8", capeColor: "#020617", capeTrim: "#64748b" } },
  { id: "imperial", label: "Imperial", swatch: "linear-gradient(135deg,#fde047,#92400e)", override: { armorColor: "#eab308", armorDark: "#713f12", armorHi: "#fef9c3", trimColor: "#ffffff", capeColor: "#450a0a", capeTrim: "#facc15" } },
  { id: "crimson", label: "Carmesí", swatch: "linear-gradient(135deg,#ef4444,#450a0a)", override: { armorColor: "#dc2626", armorDark: "#450a0a", armorHi: "#fecaca", trimColor: "#fbbf24", capeColor: "#1f0607", capeTrim: "#ef4444" } },
  { id: "spectral", label: "Espectral", swatch: "linear-gradient(135deg,#34d399,#064e3b)", override: { armorColor: "#10b981", armorDark: "#064e3b", armorHi: "#d1fae5", trimColor: "#a7f3d0", capeColor: "#022c22", capeTrim: "#6ee7b7" } },
  { id: "arctic", label: "Ártico", swatch: "linear-gradient(135deg,#e0f2fe,#0284c7)", override: { armorColor: "#38bdf8", armorDark: "#0c4a6e", armorHi: "#f0f9ff", trimColor: "#bae6fd", capeColor: "#082f49", capeTrim: "#e0f2fe" } }
];

export const AURA_STYLES = [
  { id: "classic", label: "Clásica" },
  { id: "subtle", label: "Sutil" },
  { id: "intense", label: "Intensa" },
  { id: "off", label: "Apagada" }
];

export const CAPE_STYLES = [
  { id: "long", label: "Larga" },
  { id: "short", label: "Corta" },
  { id: "none", label: "Sin capa" }
];

export const BADGE_TITLES = [
  "CAMPEÓN",
  "LEYENDA",
  "ETERNO",
  "INVICTO",
  "SOMBRA",
  "CENTELLA",
  "TITÁN"
];

export function applyCosmeticsToFighter(fighter, cosmetics) {
  if (!cosmetics) return fighter;
  const tint = ARMOR_TINTS.find((t) => t.id === cosmetics.tint);
  const out = { ...fighter };
  if (tint && tint.override) {
    Object.assign(out, tint.override);
  }
  out.auraStyle = cosmetics.aura || "classic";
  out.capeStyle = out.style === "agent" ? "none" : (cosmetics.cape || "long");
  out.victoryAnim = cosmetics.victoryAnim === 1 ? 1 : 0;
  out.playerBadge = (cosmetics.badge || "").slice(0, 14);
  return out;
}

export const STAGES = [
  {
    id: "ruins",
    name: "Ruinas de Piedra",
    skyTop: "#090c18",
    skyMid: "#18213a",
    skyHorizon: "#2d2838",
    starColor: "#fef3c7",
    pillar: "#262d42",
    pillarHi: "#4d597a",
    torch: "#f97316",
    groundTop: "#2b2f40",
    groundBot: "#0e1018",
    ambient: "rgba(251, 191, 36, 0.14)",
    rimLight: "rgba(254, 243, 199, 0.65)",
    rayColor: "rgba(254, 243, 199, 0.08)",
    weather: "dust"
  },
  {
    id: "eclipse",
    name: "Eclipse Volcánico",
    skyTop: "#0b0204",
    skyMid: "#360a0d",
    skyHorizon: "#6d1b12",
    starColor: "#fde047",
    pillar: "#2e0d0f",
    pillarHi: "#6e221e",
    torch: "#fb923c",
    groundTop: "#2a1212",
    groundBot: "#0d0405",
    ambient: "rgba(239, 68, 68, 0.2)",
    rimLight: "rgba(253, 186, 116, 0.72)",
    rayColor: "rgba(251, 146, 60, 0.09)",
    weather: "ash"
  },
  {
    id: "peak",
    name: "Cima Boreal",
    skyTop: "#041121",
    skyMid: "#0d3556",
    skyHorizon: "#1e5b7d",
    starColor: "#e0f2fe",
    pillar: "#173c58",
    pillarHi: "#5da6cf",
    torch: "#38bdf8",
    groundTop: "#1a425e",
    groundBot: "#071522",
    ambient: "rgba(56, 189, 248, 0.2)",
    rimLight: "rgba(186, 230, 253, 0.78)",
    rayColor: "rgba(125, 211, 252, 0.1)",
    weather: "snow"
  },
  {
    id: "desert",
    name: "Desierto Solar",
    skyTop: "#1c0e06",
    skyMid: "#5c2a10",
    skyHorizon: "#c26d2a",
    starColor: "#fef3c7",
    pillar: "#7c4722",
    pillarHi: "#c98b4e",
    torch: "#fbbf24",
    groundTop: "#b87638",
    groundBot: "#42220d",
    ambient: "rgba(251, 191, 36, 0.22)",
    rimLight: "rgba(254, 240, 138, 0.76)",
    rayColor: "rgba(253, 224, 71, 0.12)",
    weather: "sand"
  },
  {
    id: "forest",
    name: "Bosque Ancestral",
    skyTop: "#031410",
    skyMid: "#0b3328",
    skyHorizon: "#235c40",
    starColor: "#d9f99d",
    pillar: "#263322",
    pillarHi: "#4d6b42",
    torch: "#a3e635",
    groundTop: "#203824",
    groundBot: "#08120a",
    ambient: "rgba(132, 204, 22, 0.22)",
    rimLight: "rgba(217, 249, 157, 0.78)",
    rayColor: "rgba(254, 249, 195, 0.13)",
    weather: "leaves"
  }
];

export const DIFFICULTY = {
  easy: {
    aiHpMult: 0.92,
    aiDmgMult: 0.85,
    playerDmgMult: 1.0,
    aiExtraPunches: 0,
    aiExtraKicks: 0,
    ultChance: 0.45,
    guardChance: 0.16,
    parryChance: 0.08,
    comboChance: 0.32,
    provokeChance: 0.14,
    moveChance: 0.22,
    clashChance: 0.55
  },
  normal: {
    aiHpMult: 1.08,
    aiDmgMult: 1.02,
    playerDmgMult: 0.92,
    aiExtraPunches: 2,
    aiExtraKicks: 2,
    ultChance: 0.74,
    guardChance: 0.24,
    parryChance: 0.16,
    comboChance: 0.6,
    provokeChance: 0.24,
    moveChance: 0.32,
    clashChance: 0.78
  },
  god: {
    aiHpMult: 1.78,
    aiDmgMult: 1.42,
    playerDmgMult: 0.78,
    aiExtraPunches: 8,
    aiExtraKicks: 8,
    ultChance: 0.92,
    guardChance: 0.38,
    parryChance: 0.3,
    comboChance: 0.94,
    provokeChance: 0.34,
    moveChance: 0.44,
    clashChance: 0.95
  }
};

function buildExtendedCombos(base) {
  return {
    PP: base.PP || { name: "Doble Impacto", mult: 1.04, color: "#fde68a" },
    PK: base.PK || { name: "Cruce Veloz", mult: 1.05, color: "#7dd3fc" },
    KP: base.KP || { name: "Contra-Puño", mult: 1.05, color: "#fb923c" },
    KK: base.KK || { name: "Doble Patada", mult: 1.06, launch: true, color: "#facc15" },
    ...base
  };
}

export const FIGHTERS = [
  {
    id: "ignis",
    name: "Ignis (Dios del Inframundo)",
    victoryAnims: [{ id: 0, name: "Trono de Ceniza" }, { id: 1, name: "Corona Infernal" }],
    shortName: "Ignis",
    title: "Rey Supremo del Averno",
    style: "skeleton_boss",
    elementName: "Fuego Infernal",
    hasUlt: true,
    ultName: "Furia del Coloso Infernal",
    ultDesc: "Carga brutalmente, crece a tamaño colosal, escupe fuego y aplasta al rival.",
    specialName: "Puño Infernal",
    maxHp: 179,
    lightDmg: 12,
    kickDmg: 15,
    comboDmg: 34,
    heavyDmg: 58,
    scale: 1.18,
    wideBody: true,
    armorColor: "#dc2626",
    armorDark: "#450a0a",
    armorHi: "#fca5a5",
    trimColor: "#fb923c",
    capeColor: "#2a0809",
    capeTrim: "#f97316",
    skinColor: "#e7e5e4",
    eyeColor: "#fb923c",
    glowColor: "#f97316",
    beamColor: "#ef4444",
    beamCore: "#fef08a",
    ultColor: "#f97316",
    rageClass: "rage-fire",
    combos: buildExtendedCombos({
      PPK: { name: "Ceniza Cruel", mult: 1.08, launch: true, color: "#fb923c" },
      PKP: { name: "Mandíbula de Brasa", mult: 1.16, breakGuard: true, color: "#ef4444" },
      KPK: { name: "Furia de Azufre", mult: 1.12, launch: true, color: "#f97316" },
      PPP: { name: "Puños del Averno", mult: 1.08, color: "#fca5a5" },
      KKP: { name: "Salto Volcánico", mult: 1.16, launch: true, color: "#dc2626" },
      KKK: { name: "Tango de Brasas", mult: 1.1, launch: true, color: "#f97316" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete de Brasa", type: "Básico", info: "Golpe colosal envuelto en fuego." },
      { key: "2 / K", name: "Patada Infernal", type: "Básico", info: "Patada llameante que eleva al rival." },
      { key: "3 / E (en combo)", name: "Potenciador SP", type: "Especial (35 SP)", info: "Infúndele SP a cualquier combo (+45% daño)." },
      { key: "P → K → P", name: "Mandíbula de Brasa", type: "Combo", info: "Rompe escudos con calor del abismo." },
      { key: "K → K → P", name: "Salto Volcánico", type: "Combo", info: "Secuencia infernal devastadora." },
      { key: "4 / U", name: "Furia del Coloso Infernal", type: "Ultimate (100 SP)", info: "Carrera pesada, golpe al abdomen, transformación gigante, aliento ígneo y aplastamiento." },
      { key: "5 / Z", name: "Guardia de Obsidiana", type: "Bloqueo (limitado)", info: "-65% daño recibido, +SP al bloquear." },
      { key: "6 / X", name: "Contraataque Ígneo", type: "Contraataque (limitado)", info: "Al bloquear, abre ventana de combo en tiempo real." }
   ]
  },
  {
    id: "solarius",
    name: "Solarius (Dios del Sol)",
    victoryAnims: [{ id: 0, name: "Alba Eterna" }, { id: 1, name: "Zenit Dorado" }],
    shortName: "Solarius",
    title: "Dios del Sol",
    style: "sun",
    elementName: "Luz Solar",
    hasUlt: true,
    ultName: "Sol... ¡QUÉMALO!",
    ultDesc: "Vuela al cielo, hace crecer un sol abrasador y lo arroja contra su rival.",specialName: "Puño Supernova",
    maxHp: 155,
    lightDmg: 9,
    kickDmg: 12,
    comboDmg: 26,
    heavyDmg: 51,
    scale: 1.01,
    wideBody: false,
    armorColor: "#f59e0b",
    armorDark: "#78350f",
    armorHi: "#fef08a",
    trimColor: "#fde047",
    capeColor: "#9a3412",
    capeTrim: "#facc15",
    skinColor: "#33221a",
    eyeColor: "#fffbeb",
    glowColor: "#facc15",
    beamColor: "#f59e0b",
    beamCore: "#fffbeb",
    ultColor: "#facc15",
    rageClass: "rage-sun",
    combos: buildExtendedCombos({
      PPK: { name: "Destello Ascendente", mult: 1.04, launch: true, color: "#fde047" },
      PKP: { name: "Martillo Solar", mult: 1.1, breakGuard: true, color: "#fb923c" },
      KPK: { name: "Órbita Ardiente", mult: 1.08, launch: true, color: "#facc15" },
      PPP: { name: "Tríada del Alba", mult: 1.02, color: "#fef08a" },
      KKP: { name: "Corona Partida", mult: 1.12, launch: true, color: "#f97316" },
      KKK: { name: "Danza del Mediodía", mult: 1.06, launch: true, color: "#fde047" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete Solar", type: "Básico", info: "Golpe veloz de luz (inicia cadena)." },
      { key: "2 / K", name: "Patada Radiante", type: "Básico", info: "Patada alta que eleva al rival." },
      { key: "3 / E (en combo)", name: "Combo Supernova", type: "35 SP", info: "Potencia cualquier combo con +45% de daño." },
      { key: "P → P → K", name: "Destello Ascendente", type: "Combo", info: "Doble puño + patada dorada." },
      { key: "4 / U", name: "Sol... ¡QUÉMALO!", type: "Ultimate (100 SP)", info: "Eleva una estrella solar creciente y la lanza en explosión cataclísmica." },
      { key: "5 / Z", name: "Égida Solar", type: "Bloqueo (limitado)", info: "Guardia firme (-65% daño, +12 SP)." },
      { key: "6 / X", name: "Reflejo de Alba", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }
    ]
  },
  {
    id: "glacius",
    name: "Glacius (Dios del Hielo)",
    victoryAnims: [{ id: 0, name: "Soberano Glacial" }, { id: 1, name: "Cristal Silente" }],
    shortName: "Glacius",
    title: "Dios del Hielo",
    style: "ice",
    elementName: "Escarcha Polar",
    hasUlt: true,
    ultName: "Prisión Glacial",
    ultDesc: "Combo helado épico, da la espalda para congelar al atacante y quiebra el hielo.",
    specialName: "Puño Glacial",
    maxHp: 162,
    lightDmg: 9,
    kickDmg: 11,
    comboDmg: 25,
    heavyDmg: 47,
    scale: 1.02,
    wideBody: false,
    armorColor: "#0ea5e9",
    armorDark: "#0c4a6e",
    armorHi: "#e0f2fe",
    trimColor: "#bae6fd",
    capeColor: "#082f49",
    capeTrim: "#7dd3fc",
    skinColor: "#1a2838",
    eyeColor: "#e0f2fe",
    glowColor: "#38bdf8",
    beamColor: "#0ea5e9",
    beamCore: "#f0f9ff",
    ultColor: "#38bdf8",
    rageClass: "rage-ice",
    combos: buildExtendedCombos({
      PPK: { name: "Escarcha Triple", mult: 1.04, launch: true, color: "#7dd3fc" },
      PKP: { name: "Quiebra-Témpano", mult: 1.12, breakGuard: true, color: "#38bdf8" },
      KPK: { name: "Vendaval Polar", mult: 1.08, launch: true, color: "#bae6fd" },
      PPP: { name: "Nudillos Bajo Cero", mult: 1.02, color: "#e0f2fe" },
      KKP: { name: "Avalancha de Cristal", mult: 1.12, launch: true, color: "#0ea5e9" },
      KKK: { name: "Ciclo Helado", mult: 1.07, launch: true, color: "#7dd3fc" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete Helado", type: "Básico", info: "Golpe rápido de escarcha." },
      { key: "2 / K", name: "Patada Glacial", type: "Básico", info: "Patada ascendente helada." },
      { key: "3 / E (en combo)", name: "Combo Glacial", type: "35 SP", info: "Potencia tu combo (+45% daño)." },
      { key: "P → K → P", name: "Quiebra-Témpano", type: "Combo", info: "Rompe la guardia con hielo polar." },
      { key: "4 / U", name: "Prisión Glacial", type: "Ultimate (100 SP)", info: "Quien golpea su espalda se congela; luego destroza el hielo de un impacto." },
      { key: "5 / Z", name: "Muro de Hielo", type: "Bloqueo (limitado)", info: "Guardia criogénica (-65% daño)." },
      { key: "6 / X", name: "Contra-Escarcha", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }
    ]
  },
  {
    id: "zephyrus",
    name: "Zephyrus (Dios del Viento)",
    victoryAnims: [{ id: 0, name: "Vuelo de Céfiro" }, { id: 1, name: "Calma en la Tormenta" }],
    shortName: "Zephyrus",
    title: "Dios del Viento",
    style: "wind",
    elementName: "Viento Divino",
    hasUlt: true,
    ultName: "Tornado Divino",
    ultDesc: "Lanza un haz ciclónico esmeralda de presión cortante.",
    specialName: "Puño Huracán",
    maxHp: 136,
    lightDmg: 10,
    kickDmg: 13,
    comboDmg: 28,
    heavyDmg: 45,
    scale: 0.99,
    wideBody: false,
    armorColor: "#10b981",
    armorDark: "#064e3b",
    armorHi: "#d1fae5",
    trimColor: "#6ee7b7",
    capeColor: "#065f46",
    capeTrim: "#a7f3d0",
    skinColor: "#192d27",
    eyeColor: "#ecfdf5",
    glowColor: "#34d399",
    beamColor: "#10b981",
    beamCore: "#ecfdf5",
    ultColor: "#34d399",
    rageClass: "rage-wind",
    combos: buildExtendedCombos({
      PPK: { name: "Ráfaga Céfiro", mult: 1.05, launch: true, color: "#6ee7b7" },
      PKP: { name: "Golpe de Ciclón", mult: 1.12, breakGuard: true, color: "#34d399" },
      KPK: { name: "Torbellino Doble", mult: 1.09, launch: true, color: "#a7f3d0" },
      PPP: { name: "Lluvia de Ráfagas", mult: 1.04, color: "#d1fae5" },
      KKP: { name: "Ascenso Aéreo", mult: 1.14, launch: true, color: "#10b981" },
      KKK: { name: "Tres Vientos", mult: 1.09, launch: true, color: "#6ee7b7" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete Ráfaga", type: "Básico", info: "Puño veloz de viento." },
      { key: "2 / K", name: "Patada Céfiro", type: "Básico", info: "Patada ascendente acrobática." },
      { key: "3 / E (en combo)", name: "Combo Huracán", type: "35 SP", info: "Potencia tu combo (+45% daño)." },
      { key: "K → P → K", name: "Torbellino Doble", type: "Combo", info: "Ráfaga veloz de viento cortante." },
      { key: "4 / U", name: "Ojo del Huracán", type: "Ultimate (100 SP)", info: "Eleva al rival en un tornado esmeralda y remata en picada." },
      { key: "5 / Z", name: "Velo de Brisa", type: "Bloqueo (limitado)", info: "Guardia aerodinámica." },
      { key: "6 / X", name: "Desvío Aéreo", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }  
    ]
  },
  {
    id: "voltaris",
    name: "Voltaris (Dios del Rayo)",
    victoryAnims: [{ id: 0, name: "Trueno Ascendente" }, { id: 1, name: "Rayo Fulminante" }],
    shortName: "Voltaris",
    title: "Dios del Rayo",
    style: "lightning",
    elementName: "Relámpago",
    hasUlt: true,
    ultName: "Tormenta Divina",
    ultDesc: "Combo relámpago, eleva al rival, lo estrella y cae con teletransporte final.", 
    specialName: "Cadena de Trueno",
    maxHp: 146,
    lightDmg: 9,
    kickDmg: 12,
    comboDmg: 29,
    heavyDmg: 49,
    maxComboLen: 4,
    scale: 1.01,
    wideBody: false,
    armorColor: "#9333ea",
    armorDark: "#3b0764",
    armorHi: "#f5d0fe",
    trimColor: "#fde047",
    capeColor: "#4c1d95",
    capeTrim: "#facc15",
    skinColor: "#241932",
    eyeColor: "#fef08a",
    glowColor: "#e879f9",
    beamColor: "#a855f7",
    beamCore: "#fef9c3",
    ultColor: "#fde047",
    rageClass: "rage-lightning",
    combos: buildExtendedCombos({
      PPK: { name: "Chispa Ascendente", mult: 1.06, launch: true, color: "#fde047" },
      PKP: { name: "Puño Voltaje", mult: 1.12, breakGuard: true, color: "#e879f9" },
      KPK: { name: "Arco Eléctrico", mult: 1.1, launch: true, color: "#facc15" },
      PPP: { name: "Ráfaga Estática", mult: 1.05, color: "#f5d0fe" },
      KKP: { name: "Trueno Bajo", mult: 1.1, launch: true, color: "#c084fc" },
      KKK: { name: "Salto Ionizado", mult: 1.08, launch: true, color: "#fde047" },
      PPPP: { name: "4x Puños del Relámpago", mult: 1.32, launch: true, breakGuard: true, color: "#fef08a" },
      PPKP: { name: "4x Sobrecarga Total", mult: 1.36, launch: true, color: "#e879f9" },
      PKPK: { name: "4x Tormenta Perfecta", mult: 1.4, launch: true, breakGuard: true, color: "#facc15" },
      KPKP: { name: "4x Paso del Rayo", mult: 1.35, launch: true, color: "#d8b4fe" },
      KKPK: { name: "4x Tempestad Astral", mult: 1.38, launch: true, color: "#fde047" },
      PKKP: { name: "4x Impacto Voltaico", mult: 1.34, breakGuard: true, color: "#c084fc" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete Voltaico", type: "Básico", info: "Inicia cadenas de hasta 4 golpes." },
      { key: "2 / K", name: "Patada Relámpago", type: "Básico", info: "Patada eléctrica ultrarrápida." },
      { key: "P→P→P→P", name: "4x Puños del Relámpago", type: "Combo 4x", info: "Exclusivo de Voltaris." },
      { key: "3 / E (en combo)", name: "Sobrecarga SP", type: "35 SP", info: "Potencia cualquier combo (+45% daño)." },
      { key: "4 / U", name: "Tormenta Divina", type: "Ultimate (100 SP)", info: "Ráfaga de golpes, uppercut aéreo, azote contra el suelo y teletransporte descendente." },
      { key: "5 / Z", name: "Escudo Faraday", type: "Bloqueo (limitado)", info: "Guardia eléctrica (-65% daño)." },
      { key: "6 / X", name: "Contra-Descarga", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }
    ]
  },
  {
    id: "titan-king",
    name: "Rey de Titanes",
    victoryAnims: [{ id: 0, name: "Saludo del Rey" }, { id: 1, name: "Sello Sísmico" }],
    shortName: "Titán",
    title: "Titán Primordial",
    style: "titan_king",
    elementName: "Mármol Dorado",
    hasUlt: true,
    ultName: "¡Puño de Titán!",
    ultDesc: "Da la espalda, mira al rival y desata una lluvia imparable de puños titánicos.",specialName: "Impacto Sísmico",
    maxHp: 185,
    lightDmg: 10,
    kickDmg: 13,
    comboDmg: 29,
    heavyDmg: 55,
    scale: 1.09,
    wideBody: true,
    armorColor: "#e2e8f0",
    armorDark: "#475569",
    armorHi: "#ffffff",
    trimColor: "#facc15",
    capeColor: "#1e293b",
    capeTrim: "#facc15",
    skinColor: "#334155",
    eyeColor: "#fde047",
    glowColor: "#facc15",
    beamColor: "#eab308",
    beamCore: "#ffffff",
    ultColor: "#facc15",
    rageClass: "rage-titan",
    combos: buildExtendedCombos({
      PPK: { name: "Derrumbe Real", mult: 1.06, launch: true, color: "#facc15" },
      PKP: { name: "Mazo de Mármol", mult: 1.14, breakGuard: true, color: "#fef08a" },
      KPK: { name: "Temblor del Trono", mult: 1.1, launch: true, color: "#e2e8f0" },
      PPP: { name: "Trío Colosal", mult: 1.08, color: "#fde047" },
      KKP: { name: "Caída del Olimpo", mult: 1.15, launch: true, color: "#f59e0b" },
      KKK: { name: "Marcha de Piedra", mult: 1.08, launch: true, color: "#cbd5e1" }
    }),
    moves: [
      { key: "1 / J", name: "Puñete Colosal", type: "Básico", info: "Golpe de mármol pesado." },
      { key: "2 / K", name: "Patada Sísmica", type: "Básico", info: "Patada que sacude el suelo." },
      { key: "3 / E (en combo)", name: "Combo Soberano", type: "35 SP", info: "Potencia tu combo (+45% daño)." },
      { key: "P → K → P", name: "Mazo de Mármol", type: "Combo", info: "Impacto real que quiebra guardias." },
      { key: "4 / U", name: "¡Puño de Titán!", type: "Ultimate (100 SP)", info: "Camina dando la espalda, voltea y desata 12 puños gigantes desde el cielo." },
      { key: "5 / Z", name: "Muralla de Mármol", type: "Bloqueo (limitado)", info: "Guardia soberana." },
      { key: "6 / X", name: "Contra-Titán", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }  
    ]
  },
  {
    id: "agente",
    name: "Agente (Sombra Táctica)",
    victoryAnims: [{ id: 0, name: "Misión Cumplida" }, { id: 1, name: "Desvanecimiento" }],
    shortName: "Agente",
    title: "Operativo Cero",
    style: "agent",
    elementName: "Pulso Táctico",
    hasUlt: true,
    ultName: "Protocolo Fantasma",
    ultDesc: "Apaga la arena y ejecuta teletransportes de precisión desde todos los ángulos.",
    specialName: "Emboscada Cero",
    maxHp: 140,
    lightDmg: 10,
    kickDmg: 12,
    comboDmg: 27,
    heavyDmg: 47,
    scale: 0.99,
    wideBody: false,
    armorColor: "#334155",
    armorDark: "#0f172a",
    armorHi: "#94a3b8",
    trimColor: "#e2e8f0",
    capeColor: "#0f172a",
    capeTrim: "#64748b",
    skinColor: "#1e293b",
    eyeColor: "#e2e8f0",
    glowColor: "#cbd5e1",
    beamColor: "#64748b",
    beamCore: "#f8fafc",
    ultColor: "#cbd5e1",
    rageClass: "rage-agent",
    teleportOnDoublePunch: true,
    combos: buildExtendedCombos({
      PP: { name: "Parpadeo Detrás", mult: 1.12, breakGuard: true, teleportBehind: true, color: "#e2e8f0" },
      PPK: { name: "Parpadeo Letal", mult: 1.18, launch: true, teleportBehind: true, color: "#cbd5e1" },
      PPP: { name: "Sombra Triple", mult: 1.15, breakGuard: true, teleportBehind: true, color: "#f8fafc" },
      PKP: { name: "Ángulo Ciego", mult: 1.12, breakGuard: true, color: "#94a3b8" },
      KPK: { name: "Extracción Letal", mult: 1.1, launch: true, color: "#cbd5e1" },
      KKP: { name: "Desarme Rápido", mult: 1.1, launch: true, color: "#e2e8f0" },
      KKK: { name: "Triple Barrida", mult: 1.08, launch: true, color: "#94a3b8" }
    }),
    moves: [
      { key: "P → P (pasiva)", name: "Parpadeo Detrás", type: "Pasiva Única", info: "¡Golpe + Golpe teletransporta a Agente detrás del rival!" },
      { key: "P → P → K", name: "Parpadeo Letal", type: "Combo Teletransporte", info: "Se teletransporta atrás y remata con patada." },
      { key: "3 / E (en combo)", name: "Sobrecarga Táctica", type: "35 SP", info: "Potencia cualquier combo (+45% daño)." },
      { key: "4 / U", name: "Protocolo Fantasma", type: "Ultimate (100 SP)", info: "Fija objetivo en oscuridad y golpea 6 veces en parpadeo." },
      { key: "5 / Z", name: "Cobertura", type: "Bloqueo (limitado)", info: "Guardia evasiva (-65% daño)." },
      { key: "6 / X", name: "Contra-Inversión", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }  
    ]
  },
  {
    id: "terrak",
    name: "Terrak (Dios de la Tierra)",
    victoryAnims: [{ id: 0, name: "Altar de Roca" }, { id: 1, name: "Pulso Tectónico" }],
    shortName: "Terrak",
    title: "Señor de los Monolitos",
    style: "earth",
    elementName: "Roca Ancestral",
    hasUlt: true,
    ultName: "Terremoto Ancestral",
    ultDesc: "Dispara un torrente de lava y piedra tectónica.",
    specialName: "Falla Tectónica",
    maxHp: 175,
    lightDmg: 10,
    kickDmg: 13,
    comboDmg: 28,
    heavyDmg: 49,
    scale: 1.07,
    wideBody: true,
    armorColor: "#78716c",
    armorDark: "#292524",
    armorHi: "#d6d3d1",
    trimColor: "#84cc16",
    capeColor: "#1c1917",
    capeTrim: "#a3e635",
    skinColor: "#44403c",
    eyeColor: "#bef264",
    glowColor: "#a3e635",
    beamColor: "#65a30d",
    beamCore: "#fef08a",
    ultColor: "#84cc16",
    rageClass: "rage-earth",
    combos: buildExtendedCombos({
      PPK: { name: "Derrumbe de Jade", mult: 1.08, launch: true, color: "#a3e635" },
      PKP: { name: "Martillo de Granito", mult: 1.15, breakGuard: true, color: "#d6d3d1" },
      KPK: { name: "Grieta Tectónica", mult: 1.12, launch: true, color: "#84cc16" },
      PPP: { name: "Golpe de Cordillera", mult: 1.08, color: "#bef264" },
      KKP: { name: "Avalancha", mult: 1.14, launch: true, color: "#65a30d" },
      KKK: { name: "Marcha Sísmica", mult: 1.08, launch: true, color: "#a3e635" }
    }),
    moves: [
      { key: "1 / J", name: "Puño de Granito", type: "Básico", info: "Impacto sólido con armadura de roca." },
      { key: "2 / K", name: "Patada Tectónica", type: "Básico", info: "Patada pesada que abre grietas." },
      { key: "3 / E (en combo)", name: "Combo Sísmico", type: "35 SP", info: "Potencia tu combo (+45% daño)." },
      { key: "P → K → P", name: "Martillo de Granito", type: "Combo", info: "Rompe la defensa con fuerza sísmica." },
      { key: "4 / U", name: "Juicio de la Cordillera", type: "Ultimate (100 SP)", info: "Dos muros de roca cierran sobre el rival antes de la erupción central." },
      { key: "5 / Z", name: "Bastión de Piedra", type: "Bloqueo (limitado)", info: "Guardia rocosa firme." },
      { key: "6 / X", name: "Contra-Avalancha", type: "Contraataque", info: "Abre ventana de combo en tiempo real." } 
    ]
  },
  {
    id: "nyx",
    name: "Nyx (Diosa del Vacío)",
    victoryAnims: [{ id: 0, name: "Eclipse Silente" }, { id: 1, name: "Reina Estelar" }],
    shortName: "Nyx",
    title: "Reina de la Singularidad",
    style: "void",
    elementName: "Vacío Astral",
    hasUlt: true,
    ultName: "Eclipse del Abismo",
    ultDesc: "Abre una singularidad que atrae al rival, corta el espacio y estalla.",
    specialName: "Corte Umbral",
    maxHp: 138,
    lightDmg: 10,
    kickDmg: 13,
    comboDmg: 29,
    heavyDmg: 48,
    scale: 0.99,
    wideBody: false,
    armorColor: "#1f2937",
    armorDark: "#090710",
    armorHi: "#f472b6",
    trimColor: "#f472b6",
    capeColor: "#0f0719",
    capeTrim: "#ec4899",
    skinColor: "#111827",
    eyeColor: "#fbcfe8",
    glowColor: "#ec4899",
    beamColor: "#db2777",
    beamCore: "#fdf2f8",
    ultColor: "#f472b6",
    rageClass: "rage-void",
    combos: buildExtendedCombos({
      PPK: { name: "Velo Nocturno", mult: 1.07, launch: true, color: "#f472b6" },
      PKP: { name: "Horizonte de Sucesos", mult: 1.15, breakGuard: true, color: "#ec4899" },
      KPK: { name: "Órbita Vacía", mult: 1.12, launch: true, color: "#fbcfe8" },
      PPP: { name: "Eco del Abismo", mult: 1.06, color: "#f472b6" },
      KKP: { name: "Eclipse Invertido", mult: 1.14, launch: true, color: "#db2777" },
      KKK: { name: "Danza de Sombras", mult: 1.1, launch: true, color: "#fbcfe8" }
    }),
    moves: [
      { key: "1 / J", name: "Puño Umbral", type: "Básico", info: "Golpe oscuro de vacío." },
      { key: "2 / K", name: "Patada Astral", type: "Básico", info: "Patada giratoria estelar." },
      { key: "3 / E (en combo)", name: "Combo Singular", type: "35 SP", info: "Potencia tu combo (+45% daño)." },
      { key: "P → K → P", name: "Horizonte de Sucesos", type: "Combo", info: "Corte astral que rompe escudos." },
      { key: "4 / U", name: "Eclipse del Abismo", type: "Ultimate (100 SP)", info: "Atrae al rival a una esfera de vacío, lo corta y la hace colapsar." },
      { key: "5 / Z", name: "Manto de Umbra", type: "Bloqueo (limitado)", info: "Guardia astral (-65% daño)." },
      { key: "6 / X", name: "Contra-Vacío", type: "Contraataque", info: "Abre ventana de combo en tiempo real." }  
    ]
  }
];

const PAIR_DIALOGUES = {
  "solarius:ignis": [
    [["Solarius", "Tus llamas son ceniza comparadas con el verdadero sol."], ["Ignis", "¡El eclipse tragará tu luz y tus huesos arderán!"]],
    [["Ignis", "El abismo lleva siglos esperando que tu estrella se apague."], ["Solarius", "Entonces ven y prueba la furia de un mediodía eterno."]]
  ],
  "agente:voltaris": [
    [["Agente", "Objetivo localizado. Velocidad registrada."], ["Voltaris", "Veamos si tu teletransporte supera al rayo."]],
    [["Voltaris", "Un parpadeo y ya estoy encima."], ["Agente", "Dos golpes... y ya estoy detrás de ti."]]
  ],
  "ignis:titan-king": [
    [["Ignis", "He venido por tu trono de mármol, Rey de Titanes."], ["Rey de Titanes", "Tu fuego no funde la piedra primordial."]],
    [["Rey de Titanes", "Regresa al abismo antes de que caigan mis puños."], ["Ignis", "Soy el más fuerte aquí. Mis llamas partirán tu corona en dos."]]
  ],
  "terrak:glacius": [
    [["Terrak", "La roca resiste mil inviernos."], ["Glacius", "El hielo parte hasta la montaña más antigua."]]
  ],
  "nyx:solarius": [
    [["Nyx", "Incluso las estrellas se extinguen en mi vacío."], ["Solarius", "Mientras arda, tu oscuridad no ganará."]]
  ]
};

const CHAR_OPENERS = {
  solarius: [
    "Que la luz solar guíe mis puños.",
    "La arena entera me alimenta con su brillo."
  ],
  glacius: [
    "La calma del glaciar precede a la fractura.",
    "Tu armadura se quebrará como vidrio helado."
  ],
  zephyrus: [
    "El viento siempre golpea primero.",
    "Hoy bailaremos sobre el filo de la tormenta."
  ],
  voltaris: [
    "Uno, dos, tres, cuatro... ¿sigues en pie?",
    "Soy el trueno puro: rápido, impredecible y sin piedad."
  ],
  ignis: [
    "El inframundo reclama tu espíritu y tu armadura.",
    "Nadie iguala mi poder ni el tamaño de mi ira."
  ],
  "titan-king": [
    "Fui forjado antes de que los dioses aprendieran a pelear.",
    "Tu armadura caerá pieza por pieza ante el Rey."
  ],
  agente: [
    "Misión iniciada. Sin ruido, sin errores.",
    "Doble golpe y ya estoy a tu espalda."
  ],
  terrak: [
    "La tierra no retrocede ante ningún dios.",
    "Sentirás el peso de toda una montaña."
  ],
  nyx: [
    "El vacío recuerda cada golpe que fallaste.",
    "La oscuridad siempre reclama su turno."
  ]
};

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const EPIC_SPECIAL_NAMES = {
  skeleton_boss: "Cataclismo del Abismo",
  sun: "Lanza del Mediodía",
  ice: "Ventisca Imperial",
  wind: "Ciclón Infinito",
  lightning: "Tormenta Hexagonal",
  titan_king: "Juicio de Mármol",
  agent: "Ejecución Fantasma",
  earth: "Fractura Continental",
  void: "Singularity Nova"
};

export function getStoryDialogue(p1, p2) {
  const k1 = `${p1.id}:${p2.id}`;
  const k2 = `${p2.id}:${p1.id}`;
  if (PAIR_DIALOGUES[k1]) return pick(PAIR_DIALOGUES[k1]);
  if (PAIR_DIALOGUES[k2]) return pick(PAIR_DIALOGUES[k2]);
  if (p1.id === p2.id) {
    return pick([
      [[p1.shortName, "¿Un reflejo? Solo puede existir un dios verdadero."], [p2.shortName, "Entonces demostraré quién es la copia."]],
      [[p1.shortName, "Conozco cada uno de tus trucos."], [p2.shortName, "Y yo sé exactamente cómo romper tu guardia."]]
    ]);
  }
  const l1 = pick(CHAR_OPENERS[p1.id] || [`Demuestra tu valor, ${p2.shortName}.`]);
  const l2 = pick(CHAR_OPENERS[p2.id] || [`No subestimes mi poder, ${p1.shortName}.`]);
  return pick([
    [[p1.shortName, l1], [p2.shortName, l2]],
    [[p2.shortName, l2], [p1.shortName, l1]]
  ]);
}
