/* Treinos: cada item aponta para um exercício do catálogo (js/exercises.js) pelo ID
   e define a prescrição daquele treino. { sec } = título de seção, pair = bi-set.
   ex com lista de IDs = variações à escolha no card (cada uma com carga e histórico próprios).
   Rotação A → B → C por dia de academia: com 3 dias/semana cada músculo cai 2× na semana. */
const ABS = "Abdômen";
const D = {
  a: {
    tab: "Treino A", title: "Pernas, peito e costas", time: "~60 min",
    items: [
      { ex: "leg-press-45", sets: "3 × 8–12", rest: "2–3 min", int: "RIR 1" },
      { ex: "supino-inclinado-halteres", sets: "3 × 6–10", rest: "2–3 min", int: "RIR 1–2" },
      { ex: "puxada-frontal", sets: "3 × 8–12", rest: "2 min", int: "RIR 1–2" },
      { ex: "flexora-sentada", sets: "2 × 8–12", rest: "1,5 min", int: "Falha" },
      { ex: "cadeira-extensora", sets: "2 × 12–15", rest: "1,5 min", int: "Falha" },
      { ex: "pullover-polia", sets: "2 × 12–15", rest: "1,5 min", int: "Falha" },
      { ex: "panturrilha-leg-press", sets: "2 × 10–15", rest: "1 min", int: "Falha" },
      { sec: ABS },
      { ex: "roda-abdominal", sets: "3 × 8–12", rest: "1,5 min", int: "RIR 1" },
      { ex: "lenhador-polia", sets: "2 × 12 / lado", rest: "1 min", int: "RIR 1" }
    ]
  },
  b: {
    tab: "Treino B", title: "Peito, costas, ombro e braços", time: "~60 min",
    items: [
      { ex: ["supino-reto-maquina", "supino-reto-barra"], sets: "3 × 6–10", rest: "2–3 min", int: "RIR 1" },
      { ex: "remada-apoiada", sets: "3 × 8–12", rest: "2 min", int: "RIR 1" },
      { ex: "desenvolvimento-halteres", sets: "3 × 6–10", rest: "2–3 min", int: "RIR 1–2" },
      { ex: ["crucifixo-peck-deck", "crucifixo-polia"], sets: "2 × 10–15", rest: "1,5 min", int: "Falha" },
      { ex: "elevacao-lateral-polia", sets: "2 × 10–15", rest: "1,5 min", int: "Falha" },
      { pair: 1, ex: "rosca-inclinada", sets: "3 × 8–12", rest: "—", int: "RIR 1" },
      { pair: 1, ex: "triceps-frances-polia", sets: "3 × 8–12", rest: "1,5–2 min", int: "RIR 1" },
      { sec: ABS },
      { ex: "abdominal-polia", sets: "3 × 10–15", rest: "1,5 min", int: "RIR 1" }
    ]
  },
  c: {
    tab: "Treino C", title: "Pernas, ombro e braços", time: "~60 min",
    items: [
      { ex: "leg-press-unilateral", sets: "2 × 8–12 / perna", rest: "2 min", int: "RIR 1" },
      { ex: "hip-thrust", sets: "2–3 × 8–12", rest: "2 min", int: "RIR 1" },
      { ex: "flexora-sentada", sets: "2 × 8–12", rest: "1,5 min", int: "Falha" },
      { ex: "elevacao-lateral-polia", sets: "2 × 10–15", rest: "1,5 min", int: "Falha" },
      { pair: 1, ex: "rosca-scott", sets: "2 × 10–15", rest: "—", int: "Falha" },
      { pair: 1, ex: "triceps-corda", sets: "2 × 10–15", rest: "1,5 min", int: "Falha" },
      { ex: "crucifixo-invertido", sets: "2 × 12–15", rest: "1 min", int: "Falha" },
      { ex: "adutora", sets: "2 × 10–15", rest: "1 min", int: "Falha" },
      { ex: "panturrilha-leg-press", sets: "2 × 10–15", rest: "1 min", int: "Falha" },
      { sec: ABS },
      { ex: "elevacao-pernas-pendurado", sets: "3 × 10–15", rest: "1,5 min", int: "Falha" }
    ]
  }
};
