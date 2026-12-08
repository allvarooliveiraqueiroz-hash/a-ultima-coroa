// PROTOTYPE - NOT FOR PRODUCTION
// Question: Um RPG de ação roguelite com arte vetorial anime (não pixel) é mais bonito e divertido?
// Date: 2026-12-08
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name>.
window.CONFIG = {
  seed: 7,
  volume: { value: 0.55, min: 0, max: 1, step: 0.05 },
  music: { value: 0.35, min: 0, max: 1, step: 0.05 },
  // --- batalha ---
  battleTime: { value: 80, min: 20, max: 300, step: 5 },        // segundos de ondas antes do rei chegar
  spawnRate: { value: 1.0, min: 0.2, max: 4, step: 0.1 },        // multiplicador de inimigos por segundo
  maxEnemies: { value: 90, min: 10, max: 250, step: 5 },
  enemyHpMul: { value: 1.0, min: 0.2, max: 5, step: 0.05 },
  enemyDmgMul: { value: 0.8, min: 0.2, max: 5, step: 0.05 },
  enemySpdMul: { value: 1.0, min: 0.3, max: 2, step: 0.05 },
  tierScale: { value: 0.32, min: 0, max: 1.5, step: 0.02 },      // quanto cada reino conquistado deixa tudo mais forte
  bossHpMul: { value: 1.0, min: 0.2, max: 5, step: 0.05 },
  eliteChance: { value: 0.05, min: 0, max: 0.5, step: 0.01 },
  // --- herói ---
  playerHpMul: { value: 1.0, min: 0.2, max: 5, step: 0.05 },
  playerDmgMul: { value: 1.0, min: 0.2, max: 5, step: 0.05 },
  playerSpdMul: { value: 1.0, min: 0.5, max: 2, step: 0.05 },
  dashCooldown: { value: 0.9, min: 0.1, max: 4, step: 0.05 },
  dashTime: { value: 0.18, min: 0.05, max: 0.6, step: 0.01 },
  dashSpeed: { value: 820, min: 200, max: 2000, step: 20 },
  hurtInvuln: { value: 0.65, min: 0, max: 2, step: 0.05 },
  potionHeal: { value: 0.4, min: 0.05, max: 1, step: 0.05 },
  startPotions: { value: 2, min: 0, max: 6, step: 1 },
  ultCharge: { value: 1.0, min: 0.1, max: 5, step: 0.1 },        // velocidade de carga do especial
  // --- progressão ---
  xpMul: { value: 1.0, min: 0.2, max: 5, step: 0.1 },
  xpBase: { value: 5, min: 1, max: 40, step: 1 },                // xp do nível 1 para o 2
  xpGrow: { value: 3, min: 0, max: 30, step: 1 },                // xp a mais por nível
  goldMul: { value: 1.0, min: 0.2, max: 5, step: 0.1 },
  magnet: { value: 120, min: 20, max: 400, step: 10 },            // raio para puxar orbes de xp
  finalAfter: { value: 4, min: 1, max: 6, step: 1 },             // reinos conquistados para abrir o Trono de Cinzas
  // --- sensação ---
  hitStop: { value: 0.045, min: 0, max: 0.2, step: 0.005 },
  shake: { value: 1.0, min: 0, max: 3, step: 0.1 },
  zoom: { value: 1.0, min: 0.5, max: 2, step: 0.05 },
};
