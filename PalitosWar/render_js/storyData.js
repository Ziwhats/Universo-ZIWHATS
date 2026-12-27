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
  },
  hombre_hielo: {
    id: "story_hombre_hielo",
    name: "Hombre de Hielo",
    shortName: "H. Hielo",
    style: "ice",
    maxHp: 38,
    bodyWidth: 0.90,
    armorColor: "#7dd3fc",
    armorDark: "#0369a1",
    armorHi: "#f0f9ff",
    trimColor: "#e0f2fe",
    capeColor: "#0c4a6e",
    capeTrim: "#bae6fd",
    skinColor: "#e0f2fe",
    eyeColor: "#38bdf8",
    glowColor: "#7dd3fc",
    capeStyle: "none",
    lightDmg: 6,
    kickDmg: 8,
    comboDmg: 11,
    heavyDmg: 16,
    ultName: "Filo Glacial",
    ultQuote: "¡Congélate!",
    victoryAnims: [{ id: 0, name: "Helada" }, { id: 1, name: "Estaca" }],
    isFiller: true,
    aiAggression: 0.68
  }
};

export const REPLAY_DIALOGUES = {
  2: [
    ["Rival", "¿A qué has vuelto, pobre hombre?"],
    ["Voltaris", "A perfeccionar mi tormenta... y tomar más monedas."]
  ],
  3: [
    ["Rival", "Otra vez tú... esta vez no caeré tan fácil."],
    ["Rival", "¡Prepárate para enfrentar mi verdadera ira!"]
  ]
};

export const TAUNT_PORTRAITS = {
  guardia: "img/story/taunts/taunt_guardia.jpg",
  bandido: "img/story/taunts/taunt_guardia.jpg",
  protector: "img/story/taunts/taunt_guardia.jpg",
  golem: "img/story/taunts/taunt_golem.jpg",
  centinela: "img/story/taunts/taunt_ice.jpg",
  hombre_hielo: "img/story/taunts/taunt_ice.jpg",
  acolito: "img/story/taunts/taunt_solarius.jpg",
  solarius: "img/story/taunts/taunt_solarius.jpg"
};

export const LEVEL_TAUNTS = {
  n0_aldea: {
    speaker: "Capitán de la Guardia",
    portrait: TAUNT_PORTRAITS.guardia,
    messages: [
      "¿Crees que vencer a un simple bandido te convierte en amenaza?",
      "En el Puente del Castillo te esperamos tres. ¡Intenta cruzar si puedes!"
    ]
  },
  n1_puente: {
    speaker: "Golem de Basalto",
    portrait: TAUNT_PORTRAITS.golem,
    messages: [
      "Rompiste a los soldados de bronce... pero yo soy la montaña misma."
    ]
  },
  n1_ruinas: {
    speaker: "Centinela de Escarcha",
    portrait: TAUNT_PORTRAITS.centinela,
    messages: [
      "Siento tus pasos desde lejos, Dios del Rayo.",
      "El frío del norte aguardará para sepultarte."
    ]
  },
  n2_forja: {
    speaker: "Capitán de la Guardia",
    portrait: TAUNT_PORTRAITS.guardia,
    messages: [
      "Has tomado el bronce de la forja. Necesitarás monedas para cruzar el Portón de Oro."
    ]
  },
  n2_cripta: {
    speaker: "Centinela de Escarcha",
    portrait: TAUNT_PORTRAITS.centinela,
    messages: [
      "Derribaste al Golem... ahora eres más resistente.",
      "Pero en el Paso Helado no vendrás solo contra uno..."
    ]
  },
  n2_cumbre: {
    speaker: "Centinela de Escarcha",
    portrait: TAUNT_PORTRAITS.centinela,
    messages: [
      "¿Sobreviviste a la cumbre? Veremos cuánto aguantas cuando caiga la emboscada."
    ]
  },
  n3_porton: {
    speaker: "Golem de Basalto",
    portrait: TAUNT_PORTRAITS.golem,
    messages: [
      "El Bastión de Ceniza te espera. ¡HUMANOS!"
    ]
  },
  n3_patio: {
    speaker: "Acólito Solar",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "Has profanado la Muralla Real.",
      "La luz de Solarius te reducirá a ceniza."
    ]
  },
  n3_glaciar: {
    speaker: "Acólito Solar",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "Sobreviviste a los cuatro hombres de hielo... impresionante.",
      "Ahora entrarás en los dominios del último dios."
    ]
  },
  n4_bastion: {
    speaker: "Solarius (Dios del Sol)",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "Sigues acercándote. Paga el tributo de la Puerta del Sol si te atreves."
    ]
  },
  n4_camara: {
    speaker: "Solarius (Dios del Sol)",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "Pronto estaremos frente a frente, Voltaris.",
      "Que el rayo no tiemble ante el mediodía."
    ]
  },
  n4_santuario: {
    speaker: "Solarius (Dios del Sol)",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "Incluso con la Égida del Trueno... no saldrás vivo de mi trono."
    ]
  },
  n4b_puerta: {
    speaker: "Solarius (Dios del Sol)",
    portrait: TAUNT_PORTRAITS.solarius,
    messages: [
      "¡Por fin! Sube los escalones y mira arder tu orgullo."
    ]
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
      title: "El Desafío del Rayo",
      caption: "Harto de los dioses, pero negándose a servir a la Sombra, Voltaris juró entrenar bajo la tormenta hasta vencer al último dios protegido."
    }
  ],
  ch_exiles: [
    {
      img: "img/story/greek_06_exiles.jpg",
      chapter: "Capítulo II",
      title: "Los Exiliados del Vacío",
      caption: "Encadenados entre estrellas, los dioses caídos descubren que el eclipse aún vigila... y que Voltaris está rompiendo sus murallas."
    }
  ],
  ch_bastion: [
    {
      img: "img/story/greek_07_bastion.jpg",
      chapter: "Capítulo III",
      title: "El Último Bastión del Sol",
      caption: "Solarius, el último dios protegido, se oculta tras golems de basalto y guardias de bronce esperando al retador de la tormenta."
    }
  ],
  ch_storm: [
    {
      img: "img/story/greek_08_storm.jpg",
      chapter: "Capítulo Final",
      title: "El Trueno contra el Sol",
      caption: "Con la Égida del Trueno en su pecho, el destino del mundo se decide entre el rayo y el sol."
    }
  ]
};

export const STORY_MAP_NODES = [
  {
    id: "n0_aldea",
    title: "Senda del Despertar",
    subtitle: "1 Bandido de Ceniza",
    icon: "⚔",
    x: 6, y: 50,
    tier: 0,
    coinCost: 0,
    type: "combat",
    stage: "forest",
    enemies: ["bandido"],
    rewardCoins: 30, rewardExp: 25,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: ["n1_puente", "n1_ruinas"]
  },
  {
    id: "n1_puente",
    title: "Puente del Castillo",
    subtitle: "3 Guardias · uno por uno",
    icon: "🛡",
    x: 19, y: 26,
    tier: 1,
    coinCost: 0,
    type: "combat",
    stage: "ruins",
    enemies: ["guardia", "guardia", "guardia"],
    rewardCoins: 45, rewardExp: 45,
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
    x: 19, y: 74,
    tier: 1,
    coinCost: 0,
    type: "combat",
    stage: "desert",
    enemies: ["bandido", "bandido"],
    rewardCoins: 40, rewardExp: 40,
    rewardSkill: "chispa_mortal",
    rewardArmor: null,
    comicAfter: null,
    next: ["n2_cripta", "n2_cumbre"]
  },
  {
    id: "n2_forja",
    title: "Forja del Errante",
    subtitle: "Protector · Armadura Bronce",
    icon: "⚒",
    x: 34, y: 16,
    tier: 2,
    coinCost: 0,
    type: "elite",
    stage: "lava",
    enemies: ["protector"],
    rewardCoins: 55, rewardExp: 55,
    rewardSkill: null,
    rewardArmor: "bronze",
    comicAfter: "ch_exiles",
    next: ["n3_porton", "n3_patio"]
  },
  {
    id: "n2_cripta",
    title: "Cripta del Golem",
    subtitle: "Golem 2 Fases · +2 Provocar / +1 Cubrir",
    icon: "🗿",
    x: 34, y: 50,
    tier: 2,
    coinCost: 0,
    type: "elite",
    stage: "ruins",
    enemies: ["golem"],
    rewardCoins: 65, rewardExp: 70,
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
    x: 34, y: 84,
    tier: 2,
    coinCost: 0,
    type: "combat",
    stage: "forest",
    enemies: ["bandido", "centinela"],
    rewardCoins: 50, rewardExp: 50,
    rewardSkill: "muro_voluntad",
    rewardArmor: null,
    comicAfter: "ch_exiles",
    next: ["n3_glaciar"]
  },
  {
    id: "n3_porton",
    title: "Portón de Oro",
    subtitle: "2 Guardias + Protector",
    icon: "🪙",
    x: 50, y: 14,
    tier: 3,
    coinCost: 50,
    type: "combat",
    stage: "desert",
    enemies: ["guardia", "protector", "guardia"],
    rewardCoins: 80, rewardExp: 80,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: ["n4_bastion"]
  },
  {
    id: "n3_patio",
    title: "Muralla Real",
    subtitle: "Guardias + Protector (x3)",
    icon: "🏰",
    x: 50, y: 44,
    tier: 3,
    coinCost: 0,
    type: "combat",
    stage: "ruins",
    enemies: ["guardia", "protector", "guardia"],
    rewardCoins: 65, rewardExp: 75,
    rewardSkill: "chispa_mortal",
    rewardArmor: null,
    comicAfter: null,
    next: ["n4_santuario", "n4_camara"]
  },
  {
    id: "n3_glaciar",
    title: "Paso Helado",
    subtitle: "Siempre Normal · Emboscada x4 Hielo",
    icon: "🌨",
    x: 50, y: 76,
    tier: 3,
    coinCost: 0,
    forceNormal: true,
    iceAmbush: true,
    type: "combat",
    stage: "forest",
    enemies: ["centinela"],
    rewardCoins: 70, rewardExp: 85,
    rewardSkill: "paso_relampago",
    rewardArmor: null,
    comicAfter: null,
    next: ["n4_camara"]
  },
  {
    id: "n4_bastion",
    title: "Bastión de Ceniza",
    subtitle: "FINAL ANTICIPADO · Protector + Golem",
    icon: "🔥",
    x: 66, y: 18,
    tier: 4,
    coinCost: 90,
    endingId: "bastion",
    type: "boss",
    stage: "lava",
    enemies: ["protector", "golem"],
    rewardCoins: 120, rewardExp: 125,
    rewardSkill: null,
    rewardArmor: "thunder",
    comicAfter: "ch_storm",
    next: []
  },
  {
    id: "n4_santuario",
    title: "Santuario del Trueno",
    subtitle: "Golem + Acólito · Égida",
    icon: "🌩",
    x: 64, y: 48,
    tier: 4,
    coinCost: 90,
    type: "elite",
    stage: "lava",
    enemies: ["golem", "acolito"],
    rewardCoins: 95, rewardExp: 100,
    rewardSkill: "tormenta_ascendente",
    rewardArmor: "thunder",
    comicAfter: "ch_storm",
    next: ["n4b_puerta"]
  },
  {
    id: "n4_camara",
    title: "Atrio Solar",
    subtitle: "Acólitos + Guardia (x3) · Ruta larga",
    icon: "☀",
    x: 61, y: 78,
    tier: 4,
    coinCost: 0,
    type: "elite",
    stage: "desert",
    enemies: ["acolito", "guardia", "acolito"],
    rewardCoins: 85, rewardExp: 95,
    rewardSkill: "tormenta_ascendente",
    rewardArmor: "thunder",
    comicAfter: "ch_bastion",
    next: ["n4_vigia"]
  },
  {
    id: "n4_vigia",
    title: "Vigía del Eclipse",
    subtitle: "Acólito + Golem + Guardia (Ruta larga)",
    icon: "🌑",
    x: 74, y: 80,
    tier: 5,
    coinCost: 0,
    type: "elite",
    stage: "eclipse",
    enemies: ["acolito", "golem", "guardia"],
    rewardCoins: 135, rewardExp: 145,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: "ch_storm",
    next: ["n4b_puerta"]
  },
  {
    id: "n4b_puerta",
    title: "Puerta del Sol",
    subtitle: "2 Acólitos + Protector",
    icon: "🚪",
    x: 82, y: 50,
    tier: 5,
    coinCost: 120,
    type: "elite",
    stage: "desert",
    enemies: ["acolito", "protector", "acolito"],
    rewardCoins: 120, rewardExp: 130,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: ["n5_solaris"]
  },
  {
    id: "n5_solaris",
    title: "Trono de Solarius",
    subtitle: "JEFE FINAL · Último Dios",
    icon: "👑",
    x: 93, y: 50,
    tier: 6,
    coinCost: 0,
    comingSoonLabel: true,
    endingId: "solar",
    type: "boss",
    stage: "ruins",
    enemies: [],
    bossFighterId: "solarius",
    rewardCoins: 200, rewardExp: 260,
    rewardSkill: null,
    rewardArmor: null,
    comicAfter: null,
    next: []
  }
];

const VALID_STORY_DIFFS = ["easy", "normal", "god"];

export function createInitialStorySave(initialDifficulty = "normal") {
  const safeDiff = VALID_STORY_DIFFS.includes(initialDifficulty) ? initialDifficulty : "normal";
  return {
    version: 2,
    difficulty: safeDiff,
    introSeen: false,
    completedNodes: [],
    unlockedNodes: ["n0_aldea"],
    paidNodes: [],
    nodeClears: {},
    golemBonusUnlocked: false,
    unlockedArmors: ["none"],
    equippedArmor: "none",
    unlockedSkills: [],
    seenComics: [],
    battlesWon: 0,
    storyBeaten: false,
    storyEnding: null,
    updatedAt: Date.now()
  };
}

export function loadStorySave() {
  try {
    const raw = localStorage.getItem(STORY_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.unlockedNodes)) return null;
    const safeDiff = VALID_STORY_DIFFS.includes(parsed.difficulty) ? parsed.difficulty : "normal";
    return {
      ...createInitialStorySave(safeDiff),
      ...parsed,
      difficulty: safeDiff,
      paidNodes: Array.isArray(parsed.paidNodes) ? parsed.paidNodes : [],
      nodeClears: parsed.nodeClears && typeof parsed.nodeClears === "object" ? parsed.nodeClears : {}
    };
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
