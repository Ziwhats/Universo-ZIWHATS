// A-Z · Historia de Supervivencia: diálogos, misiones, recetas y textos del tutorial.
// Aquí solo hay contenido: para cambiar una frase, un objetivo o una receta no hace falta tocar az.js.

// ---- CONVERSACIÓN AL DESPERTAR (2 jugadores) ----
// Sale una al azar. Gabo es el mayor; son hermanos y no se dicen cosas bonitas.
//   ["gabo", "texto"]                -> una línea        { stand: true } -> Gabo se levanta al decirla
//   { who, options: [[texto, [respuestas...]], ...] } -> ese jugador elige qué decir
// {gabo} y {jose} se reemplazan por el nombre visible del personaje.
export const WAKE_TALKS = [
  [
    ["gabo", "Q-qué..."],
    ["gabo", "¿Qué sonó, novato? Me quedé dormido.", { stand: true }],
    ["jose", "Ni idea..."],
    { who: "jose", options: [
      ["Creo que mejor vamos regresando.", [["gabo", "Ya. Por el Kennedy, que ahí siempre hay gente."]]],
      ["Sonó por el Kennedy. ¿Vamos a ver?", [["gabo", "A ver, dice. Camina, que igual es por ahí."]]],
      ["Pensé que eras tú roncando.", [["gabo", "Qué gracioso. Agarra tus cosas, vamos al Kennedy."]]]
    ] },
    { who: "gabo", options: [
      ["No te me pierdas.", [["jose", "El que se pierde siempre eres tú."]]],
      ["Si es un simulacro, te la cobro.", [["jose", "Los simulacros no hacen temblar el piso."]]]
    ] }
  ],
  [
    ["gabo", "Mmm... apaga eso."],
    ["jose", "No es el celular. Algo explotó."],
    ["gabo", "¿Cómo que explotó?", { stand: true }],
    { who: "gabo", options: [
      ["¿Cuánto rato me dejaste dormir?", [["jose", "Una hora. Te hablé y me tiraste un zapato."]]],
      ["¿Y la gente?", [["jose", "No pasa nadie desde el ruido."]]],
      ["Llama a la casa.", [["jose", "No hay señal. Ya probé."]]]
    ] },
    { who: "jose", options: [
      ["Vamos al Kennedy. Alguien sabrá algo.", [["gabo", "Ya. Pero yo voy adelante."]]],
      ["Esto no me gusta. Vámonos.", [["gabo", "¿Miedo, novato? Igual yo tampoco me quedo. Al Kennedy."]]]
    ] }
  ],
  [
    ["gabo", "Cinco minutos más..."],
    ["jose", "Oye, {gabo}. Levántate."],
    ["gabo", "¿Qué hiciste ahora?", { stand: true }],
    { who: "jose", options: [
      ["Yo nada. Mira el humo.", [["gabo", "...Eso no es una parrilla."]]],
      ["Se fue la luz en todo el malecón.", [["gabo", "Es de día, genio. Pero sí, está raro. Vámonos."]]],
      ["Escucha. No hay carros.", [["gabo", "En Miraflores, sin carros. Mala señal."]]]
    ] },
    { who: "gabo", options: [
      ["Regresamos por el Kennedy. Sin correr.", [["jose", "Tú eres el que corre."]]],
      ["Agarra algo por si acaso.", [["jose", "¿Por si acaso qué?"], ["gabo", "Por si acaso. Vamos al Kennedy."]]]
    ] }
  ]
];

// ---- EL POLICÍA DEL PARQUE KENNEDY ---- ("yo" = quien le habló)
export const COP_TALK = [
  ["cop", "¡Alto! ...¿Te mordieron?"],
  ["yo", "No. ¿Qué está pasando?"],
  ["cop", "Los que caen... se vuelven a levantar. Mi compañero también."],
  ["cop", "Toma mi arma. Son pocas balas: no las malgastes."],
  ["cop", "Y cada disparo los llama. Ve a la comisaría, ahí queda munición..."],
  ["yo", "¿Señor? ...Oiga."]
];

// ---- MISIONES, EN ORDEN ---- target: punto del mapa que resuelve az.js ("kennedy" | "cop" | "station" | null)
export const MISSIONS = [
  { id: "kennedy", title: "Llegar al Parque Kennedy", target: "kennedy",
    desc: "No sabes qué pasó, pero en el Kennedy siempre hay gente. Cruza el Malecón Cisneros y avanza al noreste, por Calle Italia o Calle Bellavista, hasta la Av. Diagonal." },
  { id: "officer", title: "Buscar ayuda en el parque", target: "cop",
    desc: "El parque está vacío. Hay un policía herido cerca de la rotonda: habla con él." },
  { id: "horde", title: "Sobrevivir a la horda", target: null,
    desc: "El ruido los atrajo. Aléjate del parque o acaba con ellos. Dispara solo cuando sea necesario." },
  { id: "station", title: "Llegar a la comisaría", target: "station",
    desc: "El policía habló de munición en la comisaría. Está abierta: entra y revisa el armero." },
  { id: "free", title: "Resistir en Miraflores", target: null,
    desc: "Las demás comisarías (puntos azules del mapa) están con llave: solo ceden a balazos. También quedan policías caídos en los cruces grandes y en algunas tiendas." }
];
export const missionIndex = (id) => MISSIONS.findIndex((m) => m.id === id);

// ---- FABRICACIÓN ---- needs: materiales de la mochila · from: arma que se mejora (se consume)
export const RECIPES = [
  { id: "club", needs: { wood: 1, tape: 1 } },
  { id: "spiked", needs: { metal: 2, tape: 1 }, from: "club" },
  { id: "spear", needs: { wood: 2, tape: 1, metal: 1 } }
];

// ---- PRIMER INFECTADO: el encuentro se pausa en cada paso ----
// touch = versión con joystick
export const LESSON = {
  1: { title: "Un infectado", text: "Camina directo hacia ti y no se cansa. Todavía no tienes balas: toca pelear de cerca." },
  2: { title: "Golpear", text: "Apunta con el mouse y haz clic izquierdo cuando lo tengas al alcance.",
       touch: "Apunta hacia él con el joystick derecho: golpeas solo cuando entra en tu alcance." },
  3: { title: "Pega y retrocede", text: "Cada golpe lo empuja, pero gasta estamina. Golpea, da un paso atrás y repite: si te agotas, te alcanza." },
  4: { title: "El ruido importa", text: "Pelear de cerca casi no suena. Un disparo atrae a todos los que estén cerca. Y ojo: las armas improvisadas se rompen con el uso." }
};
