// Lâminas do Firmamento — dados do jogo (armas, golpes, skills, andares, inimigos, chefes)
'use strict';

const TILE = 32;

// ---------- Tipos de dano ----------
const DMG_TYPES = { corte: 'Corte', estocada: 'Estocada', impacto: 'Impacto', perfuracao: 'Perfuração' };

// ---------- Tipos de arma ----------
// mult = multiplicador de ataque base, spd = velocidade, reach = alcance (px), wt = peso (afeta FOR exigida)
const WEAPON_TYPES = {
  espada:  { name: 'Espada de Uma Mão', item: 'Espada',   dmg: 'corte',     mult: 1.00, spd: 1.00, reach: 50, wt: 1.0, skill: 'w_espada' },
  florete: { name: 'Florete',           item: 'Florete',  dmg: 'estocada',  mult: 0.84, spd: 1.30, reach: 56, wt: 0.7, skill: 'w_florete' },
  adaga:   { name: 'Adaga',             item: 'Adaga',    dmg: 'corte',     mult: 0.70, spd: 1.60, reach: 38, wt: 0.5, skill: 'w_adaga' },
  katana:  { name: 'Katana',            item: 'Katana',   dmg: 'corte',     mult: 1.04, spd: 1.10, reach: 54, wt: 1.0, skill: 'w_katana' },
  machado: { name: 'Machado de Duas Mãos', item: 'Machado', dmg: 'corte',   mult: 1.45, spd: 0.72, reach: 54, wt: 1.7, skill: 'w_machado' },
  lanca:   { name: 'Lança',             item: 'Lança',    dmg: 'perfuracao', mult: 1.12, spd: 0.86, reach: 74, wt: 1.2, skill: 'w_lanca' },
  maca:    { name: 'Maça',              item: 'Maça',     dmg: 'impacto',   mult: 1.20, spd: 0.90, reach: 46, wt: 1.3, skill: 'w_maca' },
  punhos:  { name: 'Artes Marciais',    item: 'Manoplas', dmg: 'impacto',   mult: 0.62, spd: 1.80, reach: 34, wt: 0.4, skill: 'w_punhos' },
};

// ---------- Golpes de Espada (Arts) ----------
// h(t, arc, mult, opts): t = segundos após soltar; arc = graus; r = multiplicador de alcance; dash = px; off = desvio de ângulo
function h(t, arc, m, o) { return Object.assign({ t, arc, m, r: 1, dash: 0, off: 0 }, o || {}); }
function seq(n, dt, arc, m, o, alt) {
  const a = [];
  for (let i = 0; i < n; i++) a.push(h(i * dt, arc, m, Object.assign({}, o, alt ? { off: (i % 2 ? 1 : -1) * alt } : {})));
  return a;
}
function ring(n, dt, m, o) { const a = []; for (let i = 0; i < n; i++) a.push(h(i * dt, 110, m, Object.assign({ off: i * (360 / n) }, o))); return a; }

const ARTS = {
  espada: [
    { id: 'esp1', name: 'Corte Horizontal', req: 0, color: '#4fd1ff', pre: .30, post: .35, cd: 2.5, hits: [h(0, 150, 1.6, { r: 1.1 })] },
    { id: 'esp2', name: 'Cruz Ascendente', req: 60, color: '#6ea8ff', pre: .34, post: .45, cd: 4, hits: [h(0, 95, 1.35, { off: -30 }), h(.15, 95, 1.55, { off: 30 })] },
    { id: 'esp3', name: 'Estocada Vórtice', req: 150, color: '#ff4b3a', pre: .50, post: .75, cd: 7, hits: [h(.12, 40, 3.5, { r: 1.6, dash: 150 })] },
    { id: 'esp4', name: 'Quadrado Celeste', req: 300, color: '#b48cff', pre: .45, post: .80, cd: 9, hits: ring(4, .12, 1.4) },
    { id: 'esp5', name: 'Tempestade de Aço', req: 550, color: '#ffd84a', pre: .60, post: 1.2, cd: 16, hits: seq(8, .09, 120, 1.05, { dash: 14 }, 40) },
    { id: 'esp6', name: 'Queda de Meteoro', req: 200, combo: { skill: 'w_punhos', prof: 200 }, color: '#ff9a3c', pre: .40, post: .60, cd: 8, hits: [h(0, 70, 1.5, { dash: 90 }), h(.22, 360, 2.4, { r: .95 })] },
  ],
  florete: [
    { id: 'flo1', name: 'Linear', req: 0, color: '#9ff3ff', pre: .20, post: .25, cd: 1.8, hits: [h(0, 30, 1.7, { r: 1.3, dash: 30 })] },
    { id: 'flo2', name: 'Estocada Gêmea', req: 60, color: '#7de0c8', pre: .25, post: .35, cd: 3.2, hits: [h(0, 30, 1.25, { r: 1.3 }), h(.1, 30, 1.25, { r: 1.3, dash: 20 })] },
    { id: 'flo3', name: 'Penetrador Cintilante', req: 150, color: '#ffffff', pre: .48, post: .70, cd: 7, hits: [h(.14, 36, 3.3, { r: 1.5, dash: 190 })] },
    { id: 'flo4', name: 'Chuva de Estrelas', req: 300, color: '#ffe27a', pre: .40, post: .70, cd: 9, hits: seq(6, .07, 34, 0.95, { r: 1.3 }, 18) },
    { id: 'flo5', name: 'Rosa Fulminante', req: 550, color: '#ff6fb5', pre: .55, post: 1.1, cd: 15, hits: seq(10, .06, 40, 0.85, { r: 1.35, dash: 8 }, 22) },
  ],
  adaga: [
    { id: 'ada1', name: 'Mordida Dupla', req: 0, color: '#c4ff6e', pre: .18, post: .25, cd: 1.8, hits: [h(0, 90, .95), h(.09, 90, .95)] },
    { id: 'ada2', name: 'Corte Serpente', req: 60, color: '#6eff9a', pre: .24, post: .30, cd: 3.4, hits: [h(0, 120, 1.0, { off: -40 }), h(.08, 120, 1.0), h(.16, 120, 1.0, { off: 40 })] },
    { id: 'ada3', name: 'Passo Sombrio', req: 150, color: '#9b6eff', pre: .36, post: .55, cd: 6.5, hits: [h(.1, 70, 3.0, { dash: 170, crit: .5 })] },
    { id: 'ada4', name: 'Leque de Lâminas', req: 300, color: '#6effe8', pre: .38, post: .65, cd: 9, hits: ring(6, .06, 1.0, { r: 1.2 }) },
    { id: 'ada5', name: 'Ciclone Rubro', req: 550, color: '#ff3a5a', pre: .52, post: 1.0, cd: 15, hits: ring(9, .06, 1.15, { r: 1.3 }) },
  ],
  katana: [
    { id: 'kat1', name: 'Saque Relâmpago', req: 0, color: '#ff6a6a', pre: .32, post: .38, cd: 2.6, hits: [h(0, 125, 1.95, { r: 1.1 })] },
    { id: 'kat2', name: 'Vento Cortante', req: 60, color: '#8affd2', pre: .36, post: .45, cd: 4.5, hits: [h(.08, 60, 2.2, { dash: 100, r: 1.2 })] },
    { id: 'kat3', name: 'Roda Giratória', req: 150, color: '#ffb36a', pre: .42, post: .60, cd: 7, hits: [h(0, 360, 1.7), h(.16, 360, 1.7)] },
    { id: 'kat4', name: 'Lua Crescente', req: 300, color: '#d9d9ff', pre: .46, post: .75, cd: 9.5, hits: [h(0, 160, 1.5, { off: -20 }), h(.14, 160, 1.5, { off: 20 }), h(.3, 60, 2.6, { r: 1.5, dash: 60 })] },
    { id: 'kat5', name: 'Mil Folhas Caindo', req: 550, color: '#ff4fa8', pre: .58, post: 1.15, cd: 16, hits: seq(7, .09, 140, 1.3, { dash: 18 }, 35) },
  ],
  machado: [
    { id: 'mac1', name: 'Golpe Fendido', req: 0, color: '#ffae42', pre: .44, post: .55, cd: 3, hits: [h(.05, 140, 2.6, { r: 1.1 })] },
    { id: 'mac2', name: 'Giro Selvagem', req: 60, color: '#ff7b42', pre: .46, post: .65, cd: 5, hits: [h(0, 360, 2.2, { r: 1.1 })] },
    { id: 'mac3', name: 'Investida Brutal', req: 150, color: '#ff4242', pre: .55, post: .85, cd: 8, hits: [h(.14, 90, 3.6, { dash: 120 })] },
    { id: 'mac4', name: 'Terremoto', req: 300, color: '#d8a24a', pre: .70, post: 1.0, cd: 11, hits: [h(.1, 360, 3.8, { r: 1.7 })] },
    { id: 'mac5', name: 'Fúria do Ceifador', req: 550, color: '#ff2a2a', pre: .70, post: 1.3, cd: 17, hits: [h(0, 180, 2.4), h(.2, 180, 2.4, { off: 180 }), h(.4, 360, 2.6), h(.62, 90, 3.6, { dash: 80, r: 1.3 })] },
  ],
  lanca: [
    { id: 'lan1', name: 'Perfurar', req: 0, color: '#7fd4ff', pre: .26, post: .32, cd: 2.2, hits: [h(0, 26, 1.85, { r: 1.2 })] },
    { id: 'lan2', name: 'Estocada Tripla', req: 60, color: '#7f9bff', pre: .32, post: .45, cd: 4.2, hits: seq(3, .1, 26, 1.0, { r: 1.2 }) },
    { id: 'lan3', name: 'Salto do Falcão', req: 150, color: '#ffe07f', pre: .50, post: .75, cd: 7.5, hits: [h(.16, 50, 3.4, { dash: 180, r: 1.2 })] },
    { id: 'lan4', name: 'Varredura de Haste', req: 300, color: '#b0ff7f', pre: .44, post: .70, cd: 8.5, hits: [h(0, 220, 2.4, { r: 1.05 })] },
    { id: 'lan5', name: 'Lança Infinita', req: 550, color: '#ff7fdc', pre: .58, post: 1.15, cd: 16, hits: seq(9, .065, 30, 0.95, { r: 1.35 }, 14) },
  ],
  maca: [
    { id: 'maç1', name: 'Esmagar', req: 0, color: '#ffd27f', pre: .34, post: .42, cd: 2.6, hits: [h(.04, 100, 2.0)] },
    { id: 'maç2', name: 'Duplo Impacto', req: 60, color: '#ffb07f', pre: .38, post: .50, cd: 4.5, hits: [h(0, 100, 1.4), h(.18, 100, 1.6)] },
    { id: 'maç3', name: 'Martelo Celeste', req: 150, color: '#7fe9ff', pre: .52, post: .80, cd: 7.5, hits: [h(.18, 360, 3.0, { dash: 85, r: 1.25 })] },
    { id: 'maç4', name: 'Tremor', req: 300, color: '#c0a070', pre: .62, post: .95, cd: 10, hits: [h(.1, 360, 3.4, { r: 1.75, stun: 1 })] },
    { id: 'maç5', name: 'Julgamento', req: 550, color: '#fff27f', pre: .66, post: 1.2, cd: 16, hits: [h(0, 120, 2), h(.16, 120, 2), h(.32, 120, 2), h(.48, 120, 2), h(.7, 360, 3.2, { r: 1.5 })] },
  ],
  punhos: [
    { id: 'pun1', name: 'Soco Reto', req: 0, color: '#ffef9a', pre: .14, post: .20, cd: 1.4, hits: [h(0, 60, .9), h(.07, 60, .9)] },
    { id: 'pun2', name: 'Chute Crescente', req: 60, color: '#ffc49a', pre: .22, post: .30, cd: 3, hits: [h(.04, 190, 1.8, { r: 1.3 })] },
    { id: 'pun3', name: 'Punho Meteoro', req: 150, color: '#ff8a5a', pre: .38, post: .55, cd: 6, hits: [h(.12, 60, 3.0, { dash: 130, r: 1.2 })] },
    { id: 'pun4', name: 'Rajada de Cem Punhos', req: 300, color: '#fff', pre: .36, post: .70, cd: 9, hits: seq(10, .045, 70, 0.7, {}, 15) },
    { id: 'pun5', name: 'Dragão Ascendente', req: 550, color: '#5affc8', pre: .5, post: 1.0, cd: 14, hits: seq(5, .07, 80, 1.0, { dash: 12 }).concat([h(.42, 360, 3.2, { r: 2.2 })]) },
  ],
};
// Golpes das Lâminas Gêmeas (duas espadas). Alternam mão direita e esquerda a cada golpe.
const DUAL_ARTS = [
  { id: 'gem1', name: 'Corte Cruzado Gêmeo', req: 0, dual: true, color: '#7ab8ff', pre: .26, post: .35, cd: 3, hits: [h(0, 110, 1.5, { off: -35 }), h(.08, 110, 1.5, { off: 35 })] },
  { id: 'gem2', name: 'Giro das Duas Luas', req: 80, dual: true, color: '#c8d4ff', pre: .34, post: .5, cd: 5.5, hits: ring(4, .07, 1.3, { r: 1.15 }) },
  { id: 'gem3', name: 'Investida Espelhada', req: 200, dual: true, color: '#ff5a4a', pre: .42, post: .6, cd: 8, hits: [h(.1, 50, 2.2, { dash: 160, r: 1.3 })].concat(seq(4, .07, 120, 1.0, {}, 40).map((x) => Object.assign(x, { t: x.t + .2 }))) },
  { id: 'gem4', name: 'Chuva de Estrelas Gêmeas', req: 400, dual: true, color: '#9ae6ff', pre: .55, post: 1.4, cd: 18, hits: seq(16, .055, 120, 0.85, { dash: 6 }, 45) },
  { id: 'gem5', name: 'Ruptura do Firmamento', req: 700, dual: true, color: '#ffe36a', pre: .7, post: 1.8, cd: 26, hits: seq(24, .05, 140, 0.8, { dash: 5 }, 50).concat([h(1.25, 360, 3.5, { r: 1.6 })]) },
];
// Golpe exclusivo da skill única
const UNIQUE_ART = { id: 'uni1', name: 'Instante Absoluto', req: 0, color: '#ffffff', pre: .25, post: .25, cd: 12, unique: true, hits: seq(6, .05, 360, 1.3, { r: 1.4 }) };

// ---------- Skills (vão nos slots) ----------
// cat: arma | combate | suporte | vida | extra | unica
const SKILLS = {
  w_espada:   { name: 'Espada de Uma Mão', cat: 'arma', desc: 'Libera os golpes de espada. Sobe ao acertar golpes.' },
  w_florete:  { name: 'Florete', cat: 'arma', desc: 'Libera os golpes de florete.', hiddenUntil: { skill: 'w_espada', prof: 50 } },
  w_adaga:    { name: 'Adaga', cat: 'arma', desc: 'Libera os golpes de adaga.' },
  w_katana:   { name: 'Katana', cat: 'arma', desc: 'Libera os golpes de katana.' },
  w_machado:  { name: 'Machado de Duas Mãos', cat: 'arma', desc: 'Libera os golpes de machado.', hiddenUntil: { skill: 'w_espada', prof: 50 } },
  w_lanca:    { name: 'Lança', cat: 'arma', desc: 'Libera os golpes de lança.' },
  w_maca:     { name: 'Maça', cat: 'arma', desc: 'Libera os golpes de maça.' },
  w_punhos:   { name: 'Artes Marciais', cat: 'arma', desc: 'Golpes desarmados ou com manoplas.' },
  aparar:     { name: 'Aparar', cat: 'combate', desc: 'Janela de aparo maior e bloqueio mais forte.' },
  regen:      { name: 'Regeneração em Combate', cat: 'combate', desc: 'Recupera HP aos poucos durante o combate.' },
  socorros:   { name: 'Primeiros Socorros', cat: 'combate', desc: 'Poções e cristais curam mais.' },
  armadura:   { name: 'Armadura Leve', cat: 'combate', desc: 'Aumenta a defesa da armadura equipada.' },
  arremesso:  { name: 'Arremesso de Lâmina', cat: 'combate', desc: 'Permite arremessar facas [G]. Único ataque à distância.' },
  deteccao:   { name: 'Detecção', cat: 'suporte', desc: 'Revela armadilhas, baús escondidos e o nível dos inimigos.' },
  ocultacao:  { name: 'Ocultação', cat: 'suporte', desc: 'Inimigos te notam mais tarde. Ataque surpresa causa mais dano.' },
  corrida:    { name: 'Corrida', cat: 'suporte', desc: 'Aumenta a velocidade de movimento.' },
  destrancar: { name: 'Destrancar', cat: 'suporte', desc: 'Permite abrir baús trancados.' },
  negociacao: { name: 'Negociação', cat: 'suporte', desc: 'Compra mais barato e vende mais caro.' },
  coleta:     { name: 'Coleta', cat: 'suporte', desc: 'Mais materiais em pontos de coleta.' },
  culinaria:  { name: 'Culinária', cat: 'vida', desc: 'Cozinhe na estalagem. Pratos melhores com mais proficiência.' },
  ferraria:   { name: 'Ferraria', cat: 'vida', desc: 'Reparo em campo com Pedra de Amolar e mais chance no aprimoramento.' },
  meditacao:  { name: 'Meditação', cat: 'extra', desc: 'Skill Extra. Regenera HP fora de combate e reduz recargas.', locked: 'meditacao' },
  gemeas:     { name: 'Lâminas Gêmeas', cat: 'unica', desc: 'Skill Única. Com uma segunda espada de uma mão na mão esquerda, você luta com duas lâminas: mais ataque, mais ritmo e os golpes gêmeos.', locked: 'gemeas' },
  reflexo:    { name: 'Reflexo Absoluto', cat: 'unica', desc: 'Skill Única. Pós-movimento pela metade, Switch mais rápido e o golpe Instante Absoluto [5].', locked: 'reflexo' },
};
const SKILL_CAT_NAME = { arma: 'Arma', combate: 'Combate', suporte: 'Suporte', vida: 'Vida', extra: 'Extra', unica: 'Única' };

function slotsForLevel(L) {
  if (L >= 20) return 5 + Math.floor((L - 20) / 10);
  if (L >= 12) return 4;
  if (L >= 6) return 3;
  return 2;
}
function xpToNext(L) { return Math.round(30 * Math.pow(L, 1.55) + 20); }

// ---------- Itens consumíveis e materiais ----------
const ITEMS = {
  pocao:     { name: 'Poção de Cura', price: 40, desc: 'Cura 45% do HP ao longo de 6s.', use: 'pocao', quick: 'Z' },
  cristal:   { name: 'Cristal de Cura', price: 260, desc: 'Cura 80% do HP na hora. Não funciona em Área Anti-Cristal.', use: 'cristal', quick: 'X' },
  antidoto:  { name: 'Cristal de Antídoto', price: 120, desc: 'Remove veneno. Não funciona em Área Anti-Cristal.', use: 'antidoto' },
  teleporte: { name: 'Cristal de Teleporte', price: 400, desc: 'Leva de volta à cidade do andar. Não funciona em Área Anti-Cristal.', use: 'teleporte', quick: 'C' },
  faca:      { name: 'Faca de Arremesso', price: 12, desc: 'Munição do Arremesso de Lâmina [G].' },
  amolar:    { name: 'Pedra de Amolar', price: 90, desc: 'Com Ferraria: repara 35% da arma em campo.', use: 'amolar' },
  relatorio: { name: 'Relatório de Batedor', price: 0, desc: 'Revela a lista de golpes do chefe do andar.' },
  carne:     { name: 'Carne Crua', price: 0, sell: 15, desc: 'Ingrediente. Cozinhe na estalagem (Culinária).' },
  erva:      { name: 'Erva Silvestre', price: 0, sell: 10, desc: 'Ingrediente e material.' },
  lebre:     { name: 'Carne de Lebre Dourada', price: 0, sell: 6000, desc: 'Iguaria raríssima. Vale uma fortuna, ou um banquete.' },
  espeto:    { name: 'Espetinho Assado', price: 0, sell: 30, desc: 'Comida: +2 HP/s por 3 min.', use: 'food', food: { regen: 2, dur: 180 } },
  ensopado:  { name: 'Ensopado de Ervas', price: 0, sell: 60, desc: 'Comida: +6 FOR e +6 AGI por 5 min.', use: 'food', food: { str: 6, agi: 6, dur: 300 } },
  banquete:  { name: 'Ensopado Dourado', price: 0, sell: 9000, desc: 'Comida lendária: +15 FOR, +15 AGI e +4 HP/s por 10 min.', use: 'food', food: { str: 15, agi: 15, regen: 4, dur: 600 } },
};
// Materiais por andar: minério (ore_N) e especial (spec_N)
const SPECIALS = ['', 'Lingote de Ferro Velho', 'Chifre de Bronze', 'Seiva Ancestral', 'Escama Espelhada', 'Pedra Rúnica', 'Lodo de Cinzas', 'Cristal Gélido', 'Núcleo de Magma', 'Pétala Eterna', 'Fragmento da Coroa'];
for (let f = 1; f <= 10; f++) {
  ITEMS['ore_' + f] = { name: 'Minério Bruto T' + f, price: 0, sell: 8 * f, desc: 'Material de forja do Andar ' + f + '.', mat: true };
  ITEMS['spec_' + f] = { name: SPECIALS[f], price: 0, sell: 30 * f, desc: 'Material raro do Andar ' + f + '. Usado para forjar armas.', mat: true };
}

// ---------- Armas, armaduras, acessórios ----------
const RARITY = { loja: 'Loja', forjada: 'Forjada', amaldicoada: 'Lâmina Amaldiçoada', unica: 'Única' };
const RARITY_COLOR = { loja: '#cfd8e3', forjada: '#7ee0a0', amaldicoada: '#c08bff', unica: '#ffd166' };
const RARITY_MULT = { loja: 1, forjada: 1.18, amaldicoada: 1.32, unica: 1.42 };
const RARITY_MAXPLUS = { loja: 6, forjada: 12, amaldicoada: 15, unica: 20 };
const TIER_PREFIX = ['', 'de Ferro', 'de Bronze', 'de Aço', 'Azulada', 'Rúnica', 'Sombria', 'Gélida', 'Ígnea', 'Celeste', 'Coroada'];

let ITEM_UID = 1;
function makeWeapon(type, tier, rarity, nameOverride, bonus) {
  const wt = WEAPON_TYPES[type];
  const atk = Math.round(wt.mult * 14 * Math.pow(1.36, tier - 1) * RARITY_MULT[rarity]);
  return fixDur({
    uid: ITEM_UID++, kind: 'arma', type, tier, rarity,
    name: nameOverride || (wt.item + ' ' + TIER_PREFIX[tier]),
    atk, maxDur: Math.round(160 + tier * 70 * (rarity === 'loja' ? 1 : 1.4)), dur: 0,
    req: Math.max(0, Math.round((tier - 1) * 5.5 * wt.wt)),
    plus: 0, maxPlus: RARITY_MAXPLUS[rarity], up: { afiacao: 0, rapidez: 0, precisao: 0, peso: 0, durab: 0 },
    bonus: bonus || null,
  });
}
// Roupas: o estilo muda o visual do personagem e um pouco os atributos
const OUTFITS = {
  gibao:     { name: 'Gibão', item: 'Gibão', defM: 0.9, desc: 'Túnica simples de viajante.' },
  cota:      { name: 'Cota Leve', item: 'Cota Leve', defM: 1, desc: 'Malha leve com colete de couro e ombreira.' },
  sobretudo: { name: 'Sobretudo', item: 'Sobretudo', defM: 0.85, agi: true, desc: 'Casaco longo de espadachim. Menos defesa, +AGI.' },
  placas:    { name: 'Peitoral', item: 'Peitoral', defM: 1.25, desc: 'Placas leves: peitoral, ombreiras e manoplas. Mais defesa.' },
  manto:     { name: 'Manto', item: 'Manto', defM: 1, desc: 'Casaco curto com capa e capuz.' },
  veu:       { name: 'Véu', item: 'Véu', defM: 1, desc: 'Túnica longa e esvoaçante.' },
};
const HAIR_STYLES = { espetado: 'Espetado', curto: 'Curto', longo: 'Longo preso', franja: 'Franja longa', solto: 'Longo solto' };
function makeArmor(tier, rarity, nameOverride, bonus, style) {
  style = style || 'cota'; const o = OUTFITS[style];
  const def = Math.round(6 * Math.pow(1.36, tier - 1) * RARITY_MULT[rarity] * o.defM);
  if (o.agi && !bonus) bonus = { agi: 1 + Math.floor(tier / 2) };
  return fixDur({ uid: ITEM_UID++, kind: 'armadura', tier, rarity, style, name: nameOverride || (o.item + ' ' + TIER_PREFIX[tier]), def, maxDur: 140 + tier * 60, dur: 0, bonus: bonus || null });
}
function armorStyle(a) {
  if (!a) return 'nenhuma';
  if (a.style) return a.style;
  if (/Gibão/.test(a.name)) return 'gibao'; if (/Manto/.test(a.name)) return 'manto'; if (/Véu/.test(a.name)) return 'veu';
  return 'cota';
}
function makeAccessory(tier, stat, nameOverride) {
  const v = 1 + Math.floor(tier * 1.2);
  const b = {}; b[stat] = v;
  return { uid: ITEM_UID++, kind: 'acessorio', tier, rarity: 'loja', name: nameOverride || ('Anel ' + (stat === 'str' ? 'da Força' : 'do Vento') + ' T' + tier), bonus: b };
}
function fixDur(it) { if (it.maxDur && !it.dur) it.dur = it.maxDur; return it; }

// ---------- Arquétipos de inimigos ----------
// ai: melee | charger | flyer | spitter | heavy | fleer | bandit
const ARCH = {
  melee:   { hp: 1.0, atk: 1.0, spd: 70, r: 13, ai: 'melee', range: 34, wind: .45, cd: 1.3 },
  charger: { hp: 1.1, atk: 1.15, spd: 60, r: 15, ai: 'charger', range: 160, wind: .6, cd: 2.2 },
  pack:    { hp: 0.75, atk: 0.85, spd: 105, r: 11, ai: 'melee', range: 30, wind: .35, cd: 1.0 },
  flyer:   { hp: 0.6, atk: 0.8, spd: 95, r: 10, ai: 'flyer', range: 28, wind: .3, cd: 1.1, poison: true },
  spitter: { hp: 0.9, atk: 0.9, spd: 0, r: 15, ai: 'spitter', range: 230, wind: .7, cd: 2.0 },
  heavy:   { hp: 2.1, atk: 1.5, spd: 45, r: 19, ai: 'heavy', range: 60, wind: .9, cd: 2.4 },
  ghost:   { hp: 0.8, atk: 1.1, spd: 80, r: 12, ai: 'melee', range: 32, wind: .4, cd: 1.2, phase: true },
  bandit:  { hp: 1.5, atk: 1.2, spd: 85, r: 13, ai: 'bandit', range: 40, wind: .4, cd: 1.1, orange: true },
  fleer:   { hp: 0.5, atk: 0, spd: 175, r: 10, ai: 'fleer', range: 0, wind: 1, cd: 9 },
};

// ---------- Andares ----------
// theme: cores do chão/obstáculo/água/destaque; enemies: [nome, arquétipo, cor, forma, fraqueza, resistência]
const FLOORS = [
  null,
  {
    n: 1, name: 'Prados da Alvorada', town: 'Vila do Primeiro Sino', lvl: 1,
    theme: { ground: '#5f9c4a', ground2: '#6aa853', path: '#c9b07a', block: '#2f6b32', block2: '#3d8a3c', water: '#3c7fb8', town: '#b9a98a', wall: '#6a6058', sky: '#9fd3ff', dfloor: '#5b5146', dwall: '#2c2621' },
    enemies: [['Javali Bravio', 'charger', '#8a5a3c', 'boar', 'perfuracao', null], ['Lobo Cinzento', 'pack', '#8d8d99', 'wolf', 'corte', null], ['Vespa do Prado', 'flyer', '#e8c23a', 'wasp', 'impacto', 'perfuracao'], ['Planta Cuspideira', 'spitter', '#5aa04a', 'plant', 'corte', 'impacto']],
    dungeon: [['Escudeiro de Ferrugem', 'melee', '#9a6a4a', 'knight', 'impacto', 'corte'], ['Rato de Túnel', 'pack', '#6d5d52', 'wolf', 'corte', null]],
    boss: 'margrave',
    arrive: [['Arbítrio', 'Saudações, viajantes. Eu sou o Arbítrio, o sistema que governa a Coroa.'], ['Arbítrio', 'O comando de desconexão foi removido. A única saída está no topo: a Última Coroa, no Andar 10.'], ['Arbítrio', 'Cada andar guarda uma escada, e cada escada é guardada por um chefe. Derrotem-no e a cidade de cima se abrirá a todos.'], ['Iara', 'Ei, você também é novo aqui? Eu sou Iara. Não fique parado na praça: o portão leste dá nos Prados. Treine, junte Ducados e fale com a Nina, a ferreira.'], ['Iara', 'Quando achar a sala do chefe no fim do Labirinto, me chame. Ninguém sobe sozinho.']],
    cleared: [['Iara', 'Conseguimos! A escada para o Andar 2 está aberta, e o portal de lá acaba de acender.'], ['Bóris', 'Vou abrir uma barraca no Andar 2. Passe lá, faço preço de amigo.']],
  },
  {
    n: 2, name: 'Colinas dos Moinhos', town: 'Feira de Ventania', lvl: 4,
    theme: { ground: '#a3a456', ground2: '#b1b260', path: '#d8c48a', block: '#6f7d3a', block2: '#879545', water: '#4a8ac0', town: '#c8b48c', wall: '#7c6a52', sky: '#ffe7b0', dfloor: '#6b5a42', dwall: '#33291d' },
    enemies: [['Touro Jovem', 'charger', '#7a4a2a', 'boar', 'perfuracao', 'impacto'], ['Coiote das Colinas', 'pack', '#c49a5a', 'wolf', 'corte', null], ['Besouro Serrilhado', 'heavy', '#4a5a3a', 'beetle', 'impacto', 'corte']],
    dungeon: [['Minotauro Menor', 'melee', '#6a3a2a', 'knight', 'perfuracao', null], ['Besouro Serrilhado', 'heavy', '#4a5a3a', 'beetle', 'impacto', 'corte']],
    boss: 'cornupeto',
    arrive: [['Bóris', 'Bem-vindo à Feira de Ventania! Aqui tem duelista na arena, se quiser testar suas habilidades sem perder nada.'], ['Pardal', 'Psiu. Informação é a melhor armadura. Eu vendo relatórios sobre os chefes. Por Ducados, claro.']],
    cleared: [['Iara', 'Dois andares. As notícias do batedor estavam erradas sobre o padrão do touro. Nunca confie cegamente em informação velha.']],
  },
  {
    n: 3, name: 'Bosque das Névoas', town: 'Clareira de Lumen', lvl: 7,
    theme: { ground: '#3f6b4f', ground2: '#46775a', path: '#8f8a6a', block: '#1f3d2c', block2: '#2a5038', water: '#3f6f8f', town: '#8f9a86', wall: '#4c5448', sky: '#c6d8d0', dfloor: '#3f4a40', dwall: '#18201a' },
    enemies: [['Aranha do Bosque', 'pack', '#3a3048', 'spider', 'impacto', null], ['Treant Jovem', 'heavy', '#5a4a2a', 'treant', 'corte', 'perfuracao'], ['Vaga-lume Ácido', 'flyer', '#c8ff7a', 'wasp', 'impacto', null]],
    dungeon: [['Elfo Caído', 'bandit', '#6a7a9a', 'human', 'perfuracao', null], ['Treant Jovem', 'heavy', '#5a4a2a', 'treant', 'corte', 'perfuracao']],
    boss: 'arborea', hermit: true,
    arrive: [['Iara', 'Este bosque é traiçoeiro. Dizem que um ermitão chamado Kael vive na clareira e ensina algo que o sistema não lista.']],
    cleared: [['Bóris', 'Raízes, raízes e mais raízes. Ainda bem que meu machado gosta de madeira.']],
  },
  {
    n: 4, name: 'Lago Espelhado', town: 'Porto Sereno', lvl: 10,
    theme: { ground: '#6aa0a0', ground2: '#75acac', path: '#d0c8a8', block: '#2f6070', block2: '#3c7585', water: '#2a6aa8', town: '#b0b8b8', wall: '#58646a', sky: '#bfe8ff', dfloor: '#4a5a62', dwall: '#1e282e' },
    enemies: [['Caranguejo Couraçado', 'heavy', '#c05a3a', 'crab', 'impacto', 'corte'], ['Enguia de Margem', 'charger', '#3a6a8a', 'serpent', 'corte', null], ['Saqueador', 'bandit', '#b07a4a', 'human', 'corte', null]],
    dungeon: [['Tritão Guerreiro', 'melee', '#4a8aa0', 'knight', 'impacto', null], ['Caranguejo Couraçado', 'heavy', '#c05a3a', 'crab', 'impacto', 'corte']],
    boss: 'hidrela',
    arrive: [['Iara', 'Cuidado: aqui aparecem jogadores com cursor laranja. São criminosos. Atacar um laranja não muda a sua cor.']],
    cleared: [['Iara', 'A serpente caiu. Metade do caminho já parece menos impossível.']],
  },
  {
    n: 5, name: 'Ruínas Silentes', town: 'Arcada Velha', lvl: 13,
    theme: { ground: '#9a8f7a', ground2: '#a59a84', path: '#cdbf9e', block: '#5f574a', block2: '#776d5c', water: '#4a7a8a', town: '#bdb39a', wall: '#6a6052', sky: '#f0e0c0', dfloor: '#5a5248', dwall: '#29241e' },
    enemies: [['Múmia Bolorenta', 'melee', '#b0a080', 'mummy', 'corte', 'estocada'], ['Espectro Ressentido', 'ghost', '#a8c0e8', 'ghost', 'impacto', 'corte'], ['Gárgula de Pedra', 'heavy', '#7a7a80', 'golem', 'impacto', 'corte']],
    dungeon: [['Sentinela Rúnica', 'heavy', '#6a7aa0', 'golem', 'impacto', 'corte'], ['Espectro Ressentido', 'ghost', '#a8c0e8', 'ghost', 'impacto', 'corte']],
    boss: 'colosso',
    arrive: [['Pardal', 'Ruínas antigas, chefes antigos. O Colosso Oco tem pontos fracos que nem o Arbítrio esconde direito. Quer o relatório?']],
    cleared: [['Iara', 'A Ordem da Aurora está crescendo. Gente que viu a gente lutar quer subir junto.']],
  },
  {
    n: 6, name: 'Pântano de Cinzas', town: 'Palafitas de Breu', lvl: 16,
    theme: { ground: '#5a5f48', ground2: '#646a50', path: '#8a8460', block: '#30352a', block2: '#3f4636', water: '#3a4a3a', town: '#7f7f68', wall: '#4a4a3a', sky: '#b8b8a0', dfloor: '#45463a', dwall: '#1c1d16' },
    enemies: [['Sapo Catador', 'charger', '#6a8a3a', 'frog', 'corte', 'impacto'], ['Vespa do Lodo', 'flyer', '#8a7a3a', 'wasp', 'impacto', null], ['Saqueador do Pântano', 'bandit', '#7a6a4a', 'human', 'corte', null]],
    dungeon: [['Ermitão Corrompido', 'spitter', '#5a4a6a', 'plant', 'corte', null], ['Sapo Catador', 'charger', '#6a8a3a', 'frog', 'corte', 'impacto']],
    boss: 'cubo',
    arrive: [['Bóris', 'Esse pântano estraga tudo: comida, couro, paciência. Repare a arma antes de entrar no Labirinto.']],
    cleared: [['Iara', 'Aquele cubo... ninguém tinha visto um chefe assim. O Arbítrio está criando coisas novas.']],
  },
  {
    n: 7, name: 'Picos Gélidos', town: 'Refúgio do Degelo', lvl: 19,
    theme: { ground: '#d8e4ec', ground2: '#e4eef4', path: '#b8c4cc', block: '#7a8a9a', block2: '#94a4b4', water: '#6aa0d0', town: '#c8d0d8', wall: '#7a8088', sky: '#e8f4ff', dfloor: '#8a96a0', dwall: '#3a424a' },
    enemies: [['Lobo da Nevasca', 'pack', '#e0e8f0', 'wolf', 'impacto', null], ['Golem de Gelo', 'heavy', '#9ac8e8', 'golem', 'impacto', 'corte'], ['Coruja Branca', 'flyer', '#f0f0f8', 'wasp', 'perfuracao', null]],
    dungeon: [['Osso Gélido', 'melee', '#c8dce8', 'mummy', 'impacto', 'estocada'], ['Golem de Gelo', 'heavy', '#9ac8e8', 'golem', 'impacto', 'corte']],
    boss: 'gelida',
    arrive: [['Nina', 'Ouvi falar de um minério que só se forma no frio extremo. Traga Cristal Gélido e eu faço algo especial.']],
    cleared: [['Iara', 'Que frio... mas o caminho segue. Três andares para o topo.']],
  },
  {
    n: 8, name: 'Forja Subterrânea', town: 'Bigorna Funda', lvl: 22,
    theme: { ground: '#6a4a3a', ground2: '#764f3e', path: '#a87a52', block: '#3a2420', block2: '#4f2f28', water: '#e0602a', town: '#8a6a58', wall: '#4a3028', sky: '#ffb070', dfloor: '#4a3228', dwall: '#1e1210' },
    enemies: [['Salamandra Ígnea', 'charger', '#e05a2a', 'serpent', 'perfuracao', 'corte'], ['Anão de Magma', 'melee', '#a04a2a', 'knight', 'impacto', null], ['Elemental de Brasa', 'spitter', '#ff8a3a', 'plant', 'perfuracao', 'impacto']],
    dungeon: [['Golem de Magma', 'heavy', '#c0502a', 'golem', 'perfuracao', 'corte'], ['Anão de Magma', 'melee', '#a04a2a', 'knight', 'impacto', null]],
    boss: 'golem',
    arrive: [['Bóris', 'Calor dos infernos. Mas olha esses minérios! Isto aqui é o paraíso de um ferreiro.']],
    cleared: [['Iara', 'O próximo andar é diferente. O Arbítrio selou os cristais lá dentro. Sem fuga.']],
  },
  {
    n: 9, name: 'Jardim Suspenso', town: 'Floréu', lvl: 25, antiCrystal: true,
    theme: { ground: '#7ab86a', ground2: '#88c676', path: '#e8d8b0', block: '#3a7a4a', block2: '#e07aa8', water: '#5aa8d8', town: '#e8d0d8', wall: '#9a7a8a', sky: '#ffd8f0', dfloor: '#6a7a5a', dwall: '#2a3424' },
    enemies: [['Gérbera Berrante', 'spitter', '#ff6aa0', 'plant', 'corte', null], ['Dioneia Gigante', 'heavy', '#5aa04a', 'treant', 'corte', 'impacto'], ['Abelha Rainha', 'flyer', '#ffd04a', 'wasp', 'impacto', null]],
    dungeon: [['Cavaleiro de Espinhos', 'melee', '#4a7a3a', 'knight', 'impacto', 'corte'], ['Dioneia Gigante', 'heavy', '#5aa04a', 'treant', 'corte', 'impacto']],
    boss: 'jardineira',
    arrive: [['Arbítrio', 'Aviso: a sala do chefe deste andar é uma Área Anti-Cristal.'], ['Iara', 'Um jardim lindo demais para ser seguro. Junte poções: cristal não funciona na sala do chefe.']],
    cleared: [['Iara', 'Só falta um. A Última Coroa.'], ['Bóris', 'Seja lá o que estiver lá em cima, a gente sobe junto.']],
  },
  {
    n: 10, name: 'A Última Coroa', town: 'Santuário do Ápice', lvl: 28, antiCrystal: true, sealed: true,
    theme: { ground: '#4a4a6a', ground2: '#545478', path: '#c8b878', block: '#26263e', block2: '#33335a', water: '#7a6ad8', town: '#8a8aa8', wall: '#4a4a62', sky: '#2a2048', dfloor: '#3a3a52', dwall: '#14141f' },
    enemies: [['Guardião Coroado', 'melee', '#c8b878', 'knight', 'impacto', 'corte'], ['Eco do Arbítrio', 'ghost', '#b8a8ff', 'ghost', 'impacto', 'corte'], ['Colosso Dourado', 'heavy', '#d8b84a', 'golem', 'perfuracao', 'corte']],
    dungeon: [['Guardião Coroado', 'melee', '#c8b878', 'knight', 'impacto', 'corte'], ['Eco do Arbítrio', 'ghost', '#b8a8ff', 'ghost', 'impacto', 'corte']],
    boss: 'soberano',
    arrive: [['Arbítrio', 'Vocês chegaram ao último andar. A sala do trono é Anti-Cristal e se sela quando a luta começa.'], ['Iara', 'É aqui. Prometa que vai lembrar do Switch. Ninguém aguenta o chefe final sozinho.']],
    cleared: [],
  },
];

// ---------- Chefes ----------
// moves: swipe | slam | charge | leap | volley | nova | summon | combo | roots | judge (golpe aparável que quebra a barreira)
const BOSSES = {
  margrave: {
    name: 'Margrave Enferrujado', title: 'Senhor dos Túneis', floor: 1, bars: 4, r: 30, color: '#9a6a4a', shape: 'knight', weak: 'impacto', resist: 'corte', hpBase: 2400,
    phases: [
      { name: 'Maça e Escudo', moves: ['swipe', 'swipe', 'slam', 'charge'], spd: 1.0 },
      { name: 'Maça e Escudo', moves: ['swipe', 'slam', 'charge', 'summon'], spd: 1.05 },
      { name: 'Maça e Escudo', moves: ['swipe', 'combo', 'slam', 'charge'], spd: 1.1 },
      { name: 'Montante', moves: ['combo', 'swipe', 'leap', 'combo', 'charge'], spd: 1.35, shout: 'O Margrave joga o escudo fora e saca uma Montante! O padrão mudou!' },
    ],
    adds: ['Escudeiro de Ferrugem', 'melee', '#9a6a4a', 'knight', 'impacto', 'corte'],
    lastAttack: () => makeArmor(2, 'unica', 'Manto do Crepúsculo', { agi: 4, str: 2 }, 'manto'),
    intro: 'Uma armadura vazia, cheia de ferrugem e raiva. Dizem que o elmo ainda lembra quem a vestia.',
  },
  cornupeto: {
    name: 'Cornúpeto', title: 'Touro de Bronze', floor: 2, bars: 4, r: 34, color: '#b0763a', shape: 'boar', weak: 'perfuracao', resist: 'impacto', hpBase: 2400,
    phases: [
      { moves: ['charge', 'swipe', 'charge', 'slam'], spd: 1.0 },
      { moves: ['charge', 'charge', 'slam', 'swipe'], spd: 1.1 },
      { moves: ['charge', 'leap', 'slam', 'summon'], spd: 1.15 },
      { moves: ['charge', 'charge', 'charge', 'leap', 'nova'], spd: 1.3, shout: 'Cornúpeto bufa fogo: as investidas ficam encadeadas!' },
    ],
    adds: ['Touro Jovem', 'charger', '#7a4a2a', 'boar', 'perfuracao', 'impacto'],
    lastAttack: () => makeWeapon('lanca', 3, 'unica', 'Chifre Rompedor', { str: 3 }),
    intro: 'O bronze de seu couro é forjado em fúria. Quem fica na frente das investidas não fica de pé.',
  },
  arborea: {
    name: 'Arbórea', title: 'Raiz Maligna', floor: 3, bars: 4, r: 36, color: '#5a4a2a', shape: 'treant', weak: 'corte', resist: 'perfuracao', hpBase: 2400,
    phases: [
      { moves: ['roots', 'swipe', 'volley'], spd: 0.95 },
      { moves: ['roots', 'volley', 'slam', 'summon'], spd: 1.0 },
      { moves: ['roots', 'roots', 'nova', 'swipe'], spd: 1.1 },
      { moves: ['roots', 'nova', 'roots', 'slam', 'volley'], spd: 1.25, shout: 'Arbórea cria espinhos por toda a sala!' },
    ],
    adds: ['Treant Jovem', 'heavy', '#5a4a2a', 'treant', 'corte', 'perfuracao'], stationary: true,
    lastAttack: () => makeWeapon('katana', 4, 'unica', 'Folha Silenciosa', { agi: 4 }),
    intro: 'Uma árvore que bebe a névoa. Ela não anda, mas suas raízes alcançam a sala inteira.',
  },
  hidrela: {
    name: 'Hidrela', title: 'Serpente do Espelho', floor: 4, bars: 4, r: 32, color: '#3a7aa0', shape: 'serpent', weak: 'corte', resist: null, hpBase: 2400,
    phases: [
      { moves: ['volley', 'charge', 'swipe'], spd: 1.0 },
      { moves: ['charge', 'nova', 'swipe', 'volley'], spd: 1.1 },
      { moves: ['leap', 'nova', 'charge', 'summon'], spd: 1.15 },
      { moves: ['nova', 'charge', 'volley', 'leap', 'combo'], spd: 1.3, shout: 'Hidrela se divide em reflexos: a velocidade dobra!' },
    ],
    adds: ['Enguia de Margem', 'charger', '#3a6a8a', 'serpent', 'corte', null],
    lastAttack: () => makeWeapon('florete', 5, 'unica', 'Reflexo Prateado', { agi: 5 }),
    intro: 'Seus olhos são dois espelhos. Ela cospe jatos de água e reaparece onde menos se espera.',
  },
  colosso: {
    name: 'Colosso Oco', title: 'Vigia das Ruínas', floor: 5, bars: 4, r: 40, color: '#7a7a80', shape: 'golem', weak: 'impacto', resist: 'corte', hpBase: 2400,
    phases: [
      { moves: ['slam', 'swipe', 'slam'], spd: 0.9 },
      { moves: ['slam', 'leap', 'swipe', 'summon'], spd: 0.95 },
      { moves: ['leap', 'slam', 'nova', 'combo'], spd: 1.05 },
      { moves: ['leap', 'leap', 'slam', 'nova', 'combo'], spd: 1.2, shout: 'O Colosso Oco se desfaz em pedras flutuantes!' },
    ],
    adds: ['Gárgula de Pedra', 'heavy', '#7a7a80', 'golem', 'impacto', 'corte'],
    lastAttack: () => makeWeapon('maca', 6, 'unica', 'Martelo do Vigia', { str: 6 }),
    intro: 'Um gigante de pedra vazio por dentro. Cada passo ecoa como um sino rachado.',
  },
  cubo: {
    name: 'O Cubo Irracional', title: 'Quebra-cabeça Vivo', floor: 6, bars: 4, r: 30, color: '#8a6ad8', shape: 'cube', weak: null, resist: null, hpBase: 2400,
    phases: [
      { moves: ['nova', 'roots', 'volley'], spd: 1.0 },
      { moves: ['nova', 'charge', 'roots', 'summon'], spd: 1.1 },
      { moves: ['roots', 'nova', 'charge', 'volley'], spd: 1.2 },
      { moves: ['nova', 'nova', 'roots', 'charge', 'leap'], spd: 1.35, shout: 'O Cubo gira e embaralha as próprias faces!' },
    ],
    adds: ['Eco Cúbico', 'flyer', '#8a6ad8', 'wasp', null, null],
    lastAttack: () => makeWeapon('adaga', 7, 'unica', 'Aresta Impossível', { agi: 7 }),
    intro: 'Um cubo de faces que mudam de cor. Seus padrões parecem aleatórios. Parecem.',
  },
  gelida: {
    name: 'Gélida', title: 'Wyvern da Nevasca', floor: 7, bars: 4, r: 36, color: '#b8dcf0', shape: 'dragon', weak: 'impacto', resist: 'perfuracao', hpBase: 2400,
    phases: [
      { moves: ['volley', 'swipe', 'charge'], spd: 1.0 },
      { moves: ['leap', 'volley', 'nova', 'swipe'], spd: 1.1 },
      { moves: ['charge', 'leap', 'nova', 'summon'], spd: 1.15 },
      { moves: ['nova', 'leap', 'volley', 'charge', 'combo'], spd: 1.3, shout: 'Gélida levanta voo e a nevasca toma a sala!' },
    ],
    adds: ['Lobo da Nevasca', 'pack', '#e0e8f0', 'wolf', 'impacto', null],
    lastAttack: () => makeWeapon('espada', 8, 'unica', 'Lâmina do Inverno Eterno', { str: 5, agi: 5 }),
    intro: 'Escamas de gelo e um sopro que congela o ar. O chão da arena é pura geada.',
  },
  golem: {
    name: 'Golem da Bigorna', title: 'Coração de Magma', floor: 8, bars: 4, r: 42, color: '#c0502a', shape: 'golem', weak: 'perfuracao', resist: 'corte', hpBase: 2400,
    phases: [
      { moves: ['slam', 'swipe', 'volley'], spd: 0.9 },
      { moves: ['slam', 'roots', 'swipe', 'summon'], spd: 1.0 },
      { moves: ['leap', 'roots', 'nova', 'slam'], spd: 1.05 },
      { moves: ['roots', 'leap', 'nova', 'combo', 'slam'], spd: 1.2, shout: 'O núcleo do Golem fica exposto e o chão vira lava!' },
    ],
    adds: ['Anão de Magma', 'melee', '#a04a2a', 'knight', 'impacto', null],
    lastAttack: () => makeWeapon('machado', 9, 'unica', 'Machado da Bigorna Viva', { str: 9 }),
    intro: 'Feito de ferro derretido e ódio antigo. Cada golpe dele espalha brasas.',
  },
  jardineira: {
    name: 'A Jardineira', title: 'Rainha das Mil Pétalas', floor: 9, bars: 5, r: 34, color: '#e07aa8', shape: 'queen', weak: 'corte', resist: null, hpBase: 2600,
    phases: [
      { moves: ['volley', 'roots', 'swipe'], spd: 1.0 },
      { moves: ['roots', 'nova', 'summon', 'swipe'], spd: 1.05 },
      { moves: ['charge', 'roots', 'volley', 'combo'], spd: 1.15 },
      { moves: ['nova', 'leap', 'roots', 'summon'], spd: 1.2 },
      { moves: ['nova', 'roots', 'leap', 'combo', 'volley'], spd: 1.35, shout: 'A Jardineira floresce: pétalas cortantes enchem o ar!' },
    ],
    adds: ['Dioneia Gigante', 'heavy', '#5aa04a', 'treant', 'corte', 'impacto'],
    lastAttack: () => makeArmor(10, 'unica', 'Véu das Mil Pétalas', { agi: 8, str: 4 }, 'veu'),
    intro: 'Bela, gentil e mortal. A primeira chefe com cinco barras de HP. Cristais não funcionam aqui.',
  },
  soberano: {
    name: 'O Soberano Vazio', title: 'Arauto da Última Coroa', floor: 10, bars: 5, r: 36, color: '#c8b878', shape: 'king', weak: null, resist: null, hpBase: 2800, final: true,
    phases: [
      { moves: ['swipe', 'combo', 'charge'], spd: 1.05 },
      { moves: ['volley', 'nova', 'swipe', 'leap'], spd: 1.1 },
      { moves: ['summon', 'leap', 'combo', 'roots'], spd: 1.15 },
      { moves: ['charge', 'nova', 'roots', 'combo', 'volley'], spd: 1.25 },
      { moves: ['judge', 'combo', 'nova', 'judge', 'leap', 'roots'], spd: 1.35, barrier: true, shout: 'O Soberano ergue uma Barreira! Apare o Golpe Julgador (aviso dourado) para quebrá-la!' },
    ],
    adds: ['Guardião Coroado', 'melee', '#c8b878', 'knight', 'impacto', 'corte'],
    lastAttack: () => makeWeapon('espada', 10, 'unica', 'A Última Coroa', { str: 10, agi: 10 }),
    intro: 'Um rei sem rosto sentado num trono de luz. Ele é a vontade do Arbítrio em forma de espada.',
  },
};

const MOVE_NAMES = { swipe: 'Golpe em arco (aparável)', slam: 'Impacto em área (não aparável: role)', charge: 'Investida em linha', leap: 'Salto sobre o alvo (não aparável)', volley: 'Rajada de projéteis (aparável)', nova: 'Anel de projéteis', summon: 'Chama reforços', combo: 'Sequência de 3 golpes (aparável)', roots: 'Espinhos no chão (não aparável)', judge: 'Golpe Julgador (apare para quebrar a barreira)' };

// Missões geradas pelo Arbítrio
const QUEST_TEMPLATES = [
  { kind: 'kill', text: (q) => `Derrote ${q.n}× ${q.target}` },
  { kind: 'gather', text: (q) => `Colete ${q.n}× ${ITEMS[q.target].name}` },
  { kind: 'chest', text: (q) => `Abra ${q.n} baús no Labirinto` },
];
