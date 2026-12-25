// Story Mode data: Greek-mural lore, branching world map, armors, skills & filler enemies
// NOTE: Filler enemies exist exclusively inside Story Mode and do NOT appear in Duelo Libre / Online.

export const STORY_SAVE_KEY = "ziwhats_story_save_v1";

export const STORY_ARMORS = [
  {
    id: "none",
    name: "Armadura del Rayo",
    shortName: "Rayo",
    desc: "Tu armadura del Dios del Rayo. Daño equilibrado para escalar hasta Solarius.",
    hpBonus: 0,
    dmgMult: 0.72,
    defMult: 1.0,
    spStart: 0,
    cape: "short",
    aura: "classic",
    override: {
      isUnarmored: false,
      storyArmor: "rayo",
      armorColor: "#9333ea",
      armorDark: "#3b0764",
      armorHi: "#f5d0fe",
      trimColor: "#fde047",
      capeColor: "#4c1d95",
      capeTrim: "#facc15",
      glowColor: "#e879f9"
    }
  },
  {
    id: "bronze",
    name: "Bronce del Errante",
    shortName: "Bronce",
    desc: "+20 HP · +14% daño · -10% daño recibido · +10 SP inicial.",
    hpBonus: 20,
    dmgMult: 0.84,
    defMult: 0.9,
    spStart: 10,
    cape: "short",
    aura: "classic",
    override: {
      isUnarmored: false,
      storyArmor: "bronze",
      armorColor: "#c0843c",
      armorDark: "#6d4418",
      armorHi: "#f3cf96",
      trimColor: "#f5c26b",
      capeColor: "#7f1d1d",
      capeTrim: "#eab308",
      glowColor: "#fbbf24"
    }
  },
  {
    id: "thunder",
    name: "Égida del Trueno",
    shortName: "Égida",
    desc: "+40 HP · +28% daño · -20% daño recibido · +25 SP inicial.",
    hpBonus: 40,
    dmgMult: 0.98,
    defMult: 0.8,
    spStart: 25,
    cape: "long",
    aura: "intense",
    override: {
      isUnarmored: false,
      storyArmor: "thunder",
      armorColor: "#0284c7",
      armorDark: "#0c2d5c",
      armorHi: "#bae6fd",
      trimColor: "#fde047",
      capeColor: "#082f49",
      capeTrim: "#fde047",
      glowColor: "#38bdf8"
    }
  }
];

export const STORY_SKILLS = {
  chispa_mortal: {
    id: "chispa_mortal",
    name: "Chispa del Despertar",
    icon: "⚡",
    desc: "+15% daño en Puño y Patada."
  },
  paso_relampago: {
    id: "paso_relampago",
    name: "Paso de Relámpago",
    icon: "💨",
    desc: "+15 SP al iniciar y +1 Contraataque por combate."
  },
  muro_voluntad: {
    id: "muro_voluntad",
    name: "Muro de Voluntad",
    icon: "🛡️",
    desc: "Guardia reduce 10% extra de daño y sana +4 HP al bloquear."
  },
  tormenta_ascendente: {
    id: "tormenta_ascendente",
    name: "Tormenta Ascendente",
    icon: "🌩️",
    desc: "+25% daño en Especial y Ultimate."
  }
};

export const STORY_ENEMIES = {
  guardia: {
    id: "story_guardia",
    name: "Guardia del Castillo",
    shortName: "Guardia",
    style: "soldier",
    maxHp: 56,
    bodyWidth: 0.98,
    armorColor: "#b48342",
    armorDark: "#5c3e1b",
    armorHi: "#f3d5a5",
    trimColor: "#fde68a",
    capeColor: "#7f1d1d",
    capeTrim: "#f59e0b",
    skinColor: "#e2b895",
    eyeColor: "#fef08a",
    glowColor: "#f59e0b",
    capeStyle: "short",
    lightDmg: 6,
    kickDmg: 8,
    comboDmg: 10,
    heavyDmg: 16,
    ultName: "Carga de Lanza",
    ultQuote: "¡Por la ciudadela!",
    victoryAnims: [{ id: 0, name: "Saludo" }, { id: 1, name: "Guardia" }],
    isFiller: true,
    aiAggression: 0.55
  },
  bandido: {
    id: "story_bandido",
    name: "Bandido de Ceniza",
    shortName: "Bandido",
    style: "bandit",
    maxHp: 48,
    bodyWidth: 0.92,
    armorColor: "#52525b",
    armorDark: "#27272a",
    armorHi: "#a1a1aa",
    trimColor: "#d4d4d8",
    capeColor: "#18181b",
    capeTrim: "#71717a",
    skinColor: "#d4a682",
    eyeColor: "#fca5a5",
    glowColor: "#a1a1aa",
    capeStyle: "short",
    lightDmg: 6,
    kickDmg: 8,
    comboDmg: 11,
    heavyDmg: 15,
    ultName: "Tajo de Ceniza",
    ultQuote: "¡Nada te salvará!",
    victoryAnims: [{ id: 0, name: "Burla" }, { id: 1, name: "Acecho" }],
    isFiller: true,
    aiAggression: 0.65
  },
  golem: {
    id: "story_golem",
    name: "Golem de Basalto",
    shortName: "Golem",
    style: "earth",
    maxHp: 124,
    bodyWidth: 1.32,
    armorColor: "#57534e",
    armorDark: "#292524",
    armorHi: "#a8a29e",
    trimColor: "#fbbf24",
    capeColor: "#292524",
    capeTrim: "#78716c",
    skinColor: "#78716c",
    eyeColor: "#facc15",
    glowColor: "#f59e0b",
    capeStyle: "none",
    lightDmg: 9,
    kickDmg: 12,
    comboDmg: 17,
    heavyDmg: 26,
    ultName: "Aplastar",
    ultQuote: "¡ROCA!",
    victoryAnims: [{ id: 0, name: "Rugido" }, { id: 1, name: "Golpe" }],
    isFiller: true,
    aiAggression: 0.45
  },
  protector: {
    id: "story_protector",
    name: "Protector de Bronce",
    shortName: "Protector",
    style: "titan_king",
    maxHp: 92,
    bodyWidth: 1.15,
    armorColor: "#d97706",
    armorDark: "#78350f",
    armorHi: "#fde68a",
    trimColor: "#fef08a",
    capeColor: "#451a03",
    capeTrim: "#f59e0b",
    skinColor: "#c8a27a",
    eyeColor: "#fef9c3",
    glowColor: "#fbbf24",
    capeStyle: "long",
    lightDmg: 8,
    kickDmg: 11,
    comboDmg: 15,
    heavyDmg: 24,
    ultName: "Muralla Dorada",
    ultQuote: "¡Nadie cruza!",
    victoryAnims: [{ id: 0, name: "Honor" }, { id: 1, name: "Escudo" }],
    isFiller: true,
    aiAggression: 0.55
  },
  centinela: {
    id: "story_centinela",
    name: "Centinela de Escarcha",
    shortName: "Centinela",
    style: "ice",
    maxHp: 68,
    bodyWidth: 0.96,
    armorColor: "#38bdf8",
    armorDark: "#0c4a6e",
    armorHi: "#e0f2fe",
    trimColor: "#bae6fd",
    capeColor: "#082f49",
    capeTrim: "#7dd3fc",
    skinColor: "#cbd5e1",
    eyeColor: "#e0f2fe",
    glowColor: "#38bdf8",
    capeStyle: "short",
    lightDmg: 7,
    kickDmg: 9,
    comboDmg: 13,
    heavyDmg: 20,
    ultName: "Lanza Gélida",
    ultQuote: "¡Congélate!",
    victoryAnims: [{ id: 0, name: "Frío" }, { id: 1, name: "Vigía" }],
    isFiller: true,
    aiAggression: 0.58
  },
  acolito: {
    id: "story_acolito",
    name: "Acólito Solar",
    shortName: "Acólito",
    style: "sun",
    maxHp: 74,
    bodyWidth: 0.96,
    armorColor: "#f59e0b",
    armorDark: "#92400e",
    armorHi: "#fef08a",
    trimColor: "#fffbeb",
    capeColor: "#9a3412",
    capeTrim: "#fde047",
    skinColor: "#e4b990",
    eyeColor: "#fef08a",
    glowColor: "#facc15",
    capeStyle: "short",
    lightDmg: 8,
    kickDmg: 10,
    comboDmg: 14,
    heavyDmg: 22,
    ultName: "Destello Menor",
    ultQuote: "¡Alabado sea Solaris!",
    victoryAnims: [{ id: 0, name: "Rezo" }, { id: 1, name: "Llama" }],
    isFiller: true,
    aiAggression: 0.62
  }
};

export const STORY_COMICS = {
  intro: [
    {
      img: "img/story/greek_01_gods.jpg",
      chapter: "Prólogo · I",
      title: "Los Señores Elementales",
      caption: "Antiguamente, cada dios gobernaba su elemento desde los altos pilares de mármol y bronce."
    },
    {
      img: "img/story/greek_02_humans.jpg",
      chapter: "Prólogo · II",
      title: "El Capricho de los Dioses",
      caption: "Eran libres de hacer y deshacer contra los humanos, desatando fuego, hielo y tormentas sobre nuestras ciudades."
    },
    {
      img: "img/story/greek_03_shadow.jpg",
      chapter: "Prólogo · III",
      title: "El Día del Juicio",
      caption: "Hasta que llegó el juicio para ellos: la Sombra Gigante descendió desde un eclipse negro sobre el cosmos."
    },
    {
      img: "img/story/greek_04_exile.jpg",
      chapter: "Prólogo · IV",
      title: "Expulsados al Vacío",
      caption: "Todos los dioses se unieron para enfrentarla... pero fueron derrotados y arrojados al vacío eterno."
    },
    {
      img: "img/story/greek_05_mortal.jpg",
      chapter: "Prólogo · V",
      title: "El Mortal sin Armadura",
      caption: "Harto de los dioses, pero negándose a servir a la Sombra, un hombre decidió entrenar bajo la tormenta para volverse el mejor."
    }
  ],
  ch_exiles: [
    {
      img: "img/story/greek_06_exiles.jpg",
      chapter: "Capítulo II",
      title: "Los Exiliados del Vacío",
      caption: "Encadenados entre estrellas, los dioses caídos descubren que el eclipse aún vigila... y que un mortal está rompiendo sus murallas."
    }
  ],
  ch_bastion: [
    {
      img: "img/story/greek_07_bastion.jpg",
      chapter: "Capítulo III",
      title: "El Último Bastión del Sol",
      caption: "Solaris, el último dios protegido, se oculta tras golems de basalto y guardias de bronce esperando al retador de la tormenta."
    }
  ],
  ch_storm: [
    {
      img: "img/story/greek_08_storm.jpg",
      chapter: "Capítulo Final",
      title: "El Trueno contra el Sol",
      caption: "Aquel hombre que comenzó sin armadura porta ahora la Égida del Trueno. El destino del mundo se decide frente a Solaris."
    }
  ]
};

export const STORY_MAP_NODES = [
  {
    id: "n0_aldea",
    title: "Senda del Despertar",
    subtitle: "1 Bandido de Ceniza",
    icon: "⚔",
    x: 9, y: 50,
    type: "combat",
    stage: "forest",
    enemies: ["bandido"],
    rewardCoins: 20, rewardExp: 25,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: ["n1_puente", "n1_ruinas"]
  },
  {
    id: "n1_puente",
    title: "Puente del Castillo",
    subtitle: "3 Guardias simultáneos",
    icon: "🛡",
    x: 26, y: 26,
    type: "combat",
    stage: "ruins",
    enemies: ["guardia", "guardia", "guardia"],
    rewardCoins: 35, rewardExp: 45,
    rewardSkill: "paso_relampago",
    rewardArmor: null,
    comicAfter: null,
    next: ["n2_forja", "n2_cripta"]
  },
  {
    id: "n1_ruinas",
    title: "Desfiladero Seco",
    subtitle: "2 Bandidos de Ceniza",
    icon: "🔥",
    x: 26, y: 74,
    type: "combat",
    stage: "desert",
    enemies: ["bandido", "bandido"],
    rewardCoins: 30, rewardExp: 40,
    rewardSkill: "chispa_mortal",
    rewardArmor: null,
    comicAfter: null,
    next: ["n2_cripta", "n2_cumbre"]
  },
  {
    id: "n2_forja",
    title: "Forja del Errante",
    subtitle: "Protector · Armadura 1",
    icon: "⚒",
    x: 44, y: 17,
    type: "elite",
    stage: "lava",
    enemies: ["protector"],
    rewardCoins: 45, rewardExp: 55,
    rewardSkill: null,
    rewardArmor: "bronze",
    comicAfter: "ch_exiles",
    next: ["n3_patio"]
  },
  {
    id: "n2_cripta",
    title: "Cripta del Golem",
    subtitle: "Golem · Armadura 1",
    icon: "🗿",
    x: 44, y: 50,
    type: "elite",
    stage: "ruins",
    enemies: ["golem"],
    rewardCoins: 55, rewardExp: 65,
    rewardSkill: "muro_voluntad",
    rewardArmor: "bronze",
    comicAfter: "ch_exiles",
    next: ["n3_patio", "n3_glaciar"]
  },
  {
    id: "n2_cumbre",
    title: "Cumbre de Escarcha",
    subtitle: "Bandido + Centinela",
    icon: "❄",
    x: 44, y: 83,
    type: "combat",
    stage: "forest",
    enemies: ["bandido", "centinela"],
    rewardCoins: 40, rewardExp: 50,
    rewardSkill: "muro_voluntad",
    rewardArmor: null,
    comicAfter: "ch_exiles",
    next: ["n3_glaciar"]
  },
  {
    id: "n3_patio",
    title: "Muralla Real",
    subtitle: "Guardias + Protector (x3)",
    icon: "🏰",
    x: 62, y: 30,
    type: "combat",
    stage: "ruins",
    enemies: ["guardia", "protector", "guardia"],
    rewardCoins: 60, rewardExp: 70,
    rewardSkill: "chispa_mortal",
    rewardArmor: null,
    comicAfter: null,
    next: ["n4_santuario", "n4_camara"]
  },
  {
    id: "n3_glaciar",
    title: "Paso Helado",
    subtitle: "2 Centinelas de Escarcha",
    icon: "🌨",
    x: 62, y: 70,
    type: "combat",
    stage: "forest",
    enemies: ["centinela", "centinela"],
    rewardCoins: 50, rewardExp: 65,
    rewardSkill: "paso_relampago",
    rewardArmor: null,
    comicAfter: null,
    next: ["n4_camara"]
  },
  {
    id: "n4_santuario",
    title: "Santuario del Trueno",
    subtitle: "Golem + Acólito · Armadura 2",
    icon: "🌩",
    x: 77, y: 30,
    type: "elite",
    stage: "lava",
    enemies: ["golem", "acolito"],
    rewardCoins: 75, rewardExp: 90,
    rewardSkill: "tormenta_ascendente",
    rewardArmor: "thunder",
    comicAfter: "ch_storm",
    next: ["n5_solaris"]
  },
  {
    id: "n4_camara",
    title: "Atrio Solar",
    subtitle: "Acólitos + Guardia · Armadura 2",
    icon: "☀",
    x: 77, y: 70,
    type: "elite",
    stage: "desert",
    enemies: ["acolito", "guardia", "acolito"],
    rewardCoins: 70, rewardExp: 85,
    rewardSkill: "tormenta_ascendente",
    rewardArmor: "thunder",
    comicAfter: "ch_bastion",
    next: ["n5_solaris"]
  },
  {
    id: "n5_solaris",
    title: "Trono de Solaris",
    subtitle: "JEFE FINAL · Último Dios",
    icon: "👑",
    x: 91, y: 50,
    type: "boss",
    stage: "ruins",
    enemies: [],
    bossFighterId: "solarius",
    rewardCoins: 150, rewardExp: 200,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: []
  }
];

export function createInitialStorySave() {
  return {
    version: 1,
    introSeen: false,
    completedNodes: [],
    unlockedNodes: ["n0_aldea"],
    unlockedArmors: ["none"],
    equippedArmor: "none",
    unlockedSkills: [],
    seenComics: [],
    battlesWon: 0,
    storyBeaten: false,
    updatedAt: Date.now()
  };
}

export function loadStorySave() {
  try {
    const raw = localStorage.getItem(STORY_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.unlockedNodes)) return null;
    return { ...createInitialStorySave(), ...parsed };
  } catch {
    return null;
  }
}

export function persistStorySave(save) {
  try {
    save.updatedAt = Date.now();
    localStorage.setItem(STORY_SAVE_KEY, JSON.stringify(save));
  } catch {}
}

export function clearStorySave() {
  try {
    localStorage.removeItem(STORY_SAVE_KEY);
  } catch {}
}
