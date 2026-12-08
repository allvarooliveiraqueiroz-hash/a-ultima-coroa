// PROTOTYPE - NOT FOR PRODUCTION
// Question: Uma versão melhorada e mais difícil de A Última Coroa, com mundo aberto em pixel art
// Date: 2026-12-07
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>.
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  // --- tempo ---
  dayLength: { value: 150, min: 40, max: 600, step: 10 },      // segundos de jogo no mundo por dia (turno)
  threatDays: { value: 2, min: 1, max: 5, step: 1 },           // dias para defender uma cidade atacada
  tideDay: { value: 22, min: 5, max: 60, step: 1 },            // dia em que a Maré Cinzenta desperta
  // --- herói ---
  playerSpeedMul: { value: 1, min: 0.5, max: 2, step: 0.05 },
  rollCost: { value: 28, min: 0, max: 60, step: 1 },           // estamina por rolamento
  rollTime: { value: 0.32, min: 0.1, max: 0.8, step: 0.02 },   // segundos de rolamento (invulnerável)
  staminaRegen: { value: 34, min: 5, max: 100, step: 1 },      // estamina por segundo
  potionHeal: { value: 0.45, min: 0.1, max: 1, step: 0.05 },   // fração da vida por poção
  potionMax: { value: 4, min: 1, max: 10, step: 1 },
  regenOutOfCombat: { value: 0.012, min: 0, max: 0.1, step: 0.002 }, // fração da vida/s fora de combate
  // --- inimigos ---
  enemyHpMul: { value: 1.25, min: 0.3, max: 3, step: 0.05 },
  enemyDmgMul: { value: 1.4, min: 0.3, max: 3, step: 0.05 },
  enemyLvlPerDay: { value: 0.25, min: 0, max: 1, step: 0.05 }, // níveis extras por dia passado
  telegraph: { value: 0.42, min: 0.15, max: 1, step: 0.01 },   // aviso antes do golpe inimigo (s)
  packsNear: { value: 7, min: 0, max: 20, step: 1 },           // grupos de monstros ativos no mundo
  nightMul: { value: 1.25, min: 1, max: 2, step: 0.05 },       // inimigos à noite
  // --- guerra ---
  aiAttackChance: { value: 0.42, min: 0, max: 1, step: 0.02 }, // chance de cada reino atacar por dia
  aiCapture: { value: 0.42, min: 0, max: 1, step: 0.02 },      // chance base de captura entre IAs
  wallsBase: { value: 0.15, min: 0, max: 1, step: 0.05 },      // chance das muralhas aguentarem sem você
  coalitionCities: { value: 7, min: 3, max: 15, step: 1 },     // cidades suas que fazem os reis se aliarem
  incomeBase: { value: 18, min: 0, max: 100, step: 1 },
  incomePerCity: { value: 9, min: 0, max: 50, step: 1 },
  // --- arena ---
  arenaBlessEvery: { value: 5, min: 1, max: 10, step: 1 },
};
