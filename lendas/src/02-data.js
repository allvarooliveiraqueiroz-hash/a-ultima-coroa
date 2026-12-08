// PROTOTYPE - NOT FOR PRODUCTION
// ---------- dados: heróis, casas, regiões, inimigos, dons ----------
const CLASSES = {
  guerreiro: { n: 'Guerreiro', d: 'Katana veloz em combos de 3 golpes. Aguenta muito.', hp: 150, spd: 215, dmg: 20, rate: 2.3, kind: 'melee', range: 82, arc: 2.3, color: '#ff4a5a', icon: 'katana',
    skill: { id: 'spin', n: 'Redemoinho', cd: 6, d: 'Gira a katana e corta tudo em volta.', icon: 'spin' }, ult: { id: 'dragon', n: 'Fúria do Dragão', d: 'Ondas de corte carmesim para todos os lados.', icon: 'fire' },
    look: { main: '#2c2838', legs: '#24202e', boots: '#1e1820', sleeve: '#36323f', scarf: '#d8283a', headband: '#2c2838', pads: '#4a4658', padTrim: '#d8283a', cords: '#d8283a', plate: 1, sash: '#d8283a', wpn: 'katana', eye: '#e8202c', glove: '#22202a' },
    def: { hair: '#2a2530', hs: 'spiky', fem: false, skin: '#f4d0b0' } },
  arqueira: { n: 'Arqueira', d: 'Flechas rápidas de longe. Corre mais que todos.', hp: 105, spd: 235, dmg: 13, rate: 3.1, kind: 'arrow', color: '#6ad050', icon: 'bow',
    skill: { id: 'fan', n: 'Leque de Flechas', cd: 5, d: 'Dispara 9 flechas em leque que atravessam.', icon: 'arrows' }, ult: { id: 'rain', n: 'Chuva de Flechas', d: 'Uma tempestade de flechas cai em volta por 4 s.', icon: 'arrows' },
    look: { main: '#3e7a3a', legs: '#4a3a28', boots: '#5a3a22', sleeve: '#3e7a3a', vest: '#7a5232', mantle: '#2f5e2c', quiver: 1, strap: 1, wpn: 'bow', eye: '#3ac060', glove: '#5a3a22', belt: '#5a3a22' },
    def: { hair: '#e8b860', hs: 'pony', fem: true, skin: '#f8dcc0' } },
  mago: { n: 'Mago', d: 'Orbes arcanos que perseguem e explosões de fogo.', hp: 95, spd: 210, dmg: 23, rate: 1.8, kind: 'bolt', color: '#50b8ff', icon: 'staff',
    skill: { id: 'nova', n: 'Nova de Fogo', cd: 6, d: 'Explosão de fogo enorme onde você mira.', icon: 'nova' }, ult: { id: 'meteor', n: 'Chuva de Meteoros', d: 'Meteoros caem sobre os inimigos por 4 s.', icon: 'meteor' },
    look: { main: '#24306e', robe: 1, robeCol: '#24306e', trim: '#e0b040', collar: '#e0b040', rune: '#60d8ff', wpn: 'staff', orb: '#60e0ff', eye: '#40d8ff', circlet: '#60e0ff', sleeve: '#2c3c84', cape: '#18204a', belt: '#e0b040', buckle: '#60e0ff' },
    def: { hair: '#e8eef8', hs: 'long', fem: false, skin: '#f4d0b0' } },
  assassino: { n: 'Assassino', d: 'Duas adagas, rapidíssimo. Críticos fazem o triplo.', hp: 110, spd: 255, dmg: 13, rate: 3.8, kind: 'melee', range: 64, arc: 1.8, crit: 0.2, color: '#b070ff', icon: 'dagger',
    skill: { id: 'shadow', n: 'Passo Sombrio', cd: 4, d: 'Atravessa os inimigos cortando todos no caminho.', icon: 'shadow' }, ult: { id: 'dance', n: 'Dança das Lâminas', d: 'Some e golpeia 12 inimigos em sequência.', icon: 'dagger' },
    look: { main: '#1c1a24', legs: '#16141c', boots: '#0e0c12', sleeve: '#24222e', hood: '#26222f', mask: '#2e2640', scarf: '#7a36d0', sash: '#7a36d0', wpn: 'dagger', weapon2: 'dagger', wcol: '#e8e0ff', eye: '#c070ff', glove: '#16141c' },
    def: { hair: '#2a2440', hs: 'short', fem: false, skin: '#f0ccb0' } },
  paladina: { n: 'Paladina', d: 'Martelo sagrado com escudo. Cura e empurra.', hp: 185, spd: 200, dmg: 27, rate: 1.35, kind: 'melee', range: 88, arc: 2.6, knock: 1, color: '#f0c040', icon: 'hammer',
    skill: { id: 'aegis', n: 'Égide Sagrada', cd: 9, d: 'Escudo de luz por 3 s e cura 25% da vida.', icon: 'shield' }, ult: { id: 'judgment', n: 'Julgamento', d: 'Pilares de luz caem sobre todos os inimigos.', icon: 'holy' },
    look: { main: '#e8e2d4', legs: '#a8a296', boots: '#6a5a44', sleeve: '#d8d0c0', plate: 1, tabard: '#f8f4ea', emblem: '#e0b040', trim: '#e0b040', pads: '#f0e8d8', padTrim: '#e0b040', cape: '#2a4a9a', wpn: 'hammer', shield: '#2a4a9a', eye: '#f0b030', glove: '#c8b880', belt: '#8a6a3a' },
    def: { hair: '#f4d890', hs: 'long', fem: true, skin: '#f8dcc0' } },
};
const CLS_ORDER = ['guerreiro', 'arqueira', 'mago', 'assassino', 'paladina'];
const HAIRS = ['#2a2530', '#5a3a24', '#a8642c', '#e8b860', '#f4f0e8', '#d84040', '#4a6ad8', '#9a58d8', '#e8eef8'];
const SKINS = ['#fbe2cc', '#f4d0b0', '#e0b088', '#b88058', '#7a4e32'];
const HAIRSTYLES = [['spiky', 'Espetado'], ['short', 'Curto'], ['long', 'Longo'], ['pony', 'Rabo']];
// casas: a sua é a casa natal; as outras 6 são reinos rivais para conquistar
const HOUSES = [
  { n: 'Gelvar', t: 'Casa do Lobo de Gelo', color: '#8cc4f0', dark: '#2e5a8a', bonus: '+10% velocidade de ataque', b: { rate: 0.1 } },
  { n: 'Áuria', t: 'Casa do Leão Dourado', color: '#f0c040', dark: '#8a6414', bonus: '+25% de ouro', b: { gold: 0.25 } },
  { n: 'Pyros', t: 'Casa do Dragão de Fogo', color: '#ee5a3a', dark: '#7a2014', bonus: '+10% de dano', b: { dmg: 0.1 } },
  { n: 'Marenha', t: 'Casa da Serpente do Mar', color: '#3ac0a0', dark: '#16604e', bonus: '+10% velocidade', b: { spd: 0.1 } },
  { n: 'Silvânia', t: 'Casa do Cervo', color: '#72c850', dark: '#2e6a1e', bonus: 'Regenera 1% da vida por s', b: { regen: 0.01 } },
  { n: 'Umbra', t: 'Casa do Corvo Sombrio', color: '#b664e6', dark: '#4a2068', bonus: '+8% de crítico', b: { crit: 0.08 } },
  { n: 'Rochedo', t: 'Casa do Urso de Pedra', color: '#d09a5e', dark: '#6a4220', bonus: '+20% de vida', b: { hp: 0.2 } },
];
// regiões (uma por casa + o trono final)
const REGIONS = [
  { n: 'Gelvar', sub: 'Planícies Congeladas', ground: ['#dfe9f0', '#c8d8e6', '#eef4f8'], detail: '#b8cad8', path: '#a8b8c8', props: [['snowpine', 6], ['snowrock', 3], ['dead', 1]], weather: 'snow', tint: [140, 180, 230, 0.12], dark: 0.1,
    foes: [['soldado', 4], ['lobo', 5], ['besteiro', 2], ['bruto', 1]], boss: { n: 'Rei Haldor', t: 'o Lobo de Gelo', pat: ['charge', 'ring', 'summonWolf', 'slam'], look: { main: '#5a7a9a', plate: 1, cape: '#2e5a8a', pads: '#8cc4f0', helm: '#a8c0d8', horns: 1, beard: '#e8eef8', wpn: 'axe', hair: '#e8eef8', angry: 1, eye: '#80d0ff', skin: '#f0d8c8', crown: 1 } } },
  { n: 'Áuria', sub: 'Campos Dourados', ground: ['#8fbc4c', '#7aaa3e', '#a2c858'], detail: '#d8c060', path: '#c8a870', props: [['oak', 5], ['bush', 4], ['banner', 1], ['rock', 1]], weather: 'pollen', tint: [255, 220, 140, 0.08], dark: 0,
    foes: [['soldado', 6], ['lanceiro', 3], ['besteiro', 3], ['bruto', 1]], boss: { n: 'Rei Cássio', t: 'o Leão Dourado', pat: ['charge', 'ring', 'summon', 'spin'], look: { main: '#d8a830', plate: 1, cape: '#a83020', pads: '#f0c840', wpn: 'sword', hair: '#d8a040', hs: 'spiky', angry: 1, eye: '#ffb030', crown: 1, beard: '#c89030', shield: '#a83020' } } },
  { n: 'Pyros', sub: 'Montanha de Brasas', ground: ['#4a3a38', '#3e302e', '#5a4440'], detail: '#ff6a2a', path: '#2e2422', props: [['ashrock', 5], ['dead', 3], ['crystal', 1]], weather: 'embers', tint: [255, 110, 50, 0.14], dark: 0.25,
    foes: [['soldado', 3], ['diabrete', 5], ['xama', 2], ['bruto', 2]], boss: { n: 'Rainha Vaela', t: 'a Dragoa de Fogo', pat: ['spiral', 'ring', 'nova', 'charge'], look: { main: '#8a2018', plate: 1, cape: '#3a1010', pads: '#ee5a3a', wpn: 'spear', hair: '#ff5a3a', hs: 'long', fem: 1, eye: '#ffd040', crown: 1, horns: 0 } } },
  { n: 'Marenha', sub: 'Costa das Serpentes', ground: ['#d8c890', '#c8b878', '#e4d8a8'], detail: '#7ab070', path: '#b8a068', props: [['palm', 5], ['rock', 2], ['bush', 2]], weather: 'mist', tint: [80, 200, 200, 0.1], dark: 0,
    foes: [['soldado', 4], ['lanceiro', 4], ['besteiro', 3], ['xama', 1]], boss: { n: 'Rei Toren', t: 'a Serpente do Mar', pat: ['spiral', 'charge', 'summon', 'ring'], look: { main: '#1d7a68', plate: 1, cape: '#0e3a32', pads: '#3ac0a0', wpn: 'spear', hair: '#2a5a7a', hs: 'long', eye: '#40f0d0', crown: 1, beard: '#2a5a7a' } } },
  { n: 'Silvânia', sub: 'Floresta Ancestral', ground: ['#3e7a3a', '#346a32', '#4a8a42'], detail: '#2a5a2a', path: '#6a5a3a', props: [['bigtree', 6], ['mushroom', 2], ['bush', 3], ['oak', 2]], weather: 'fireflies', tint: [60, 160, 80, 0.12], dark: 0.3,
    foes: [['lobo', 4], ['besteiro', 3], ['xama', 2], ['urso', 1], ['soldado', 2]], boss: { n: 'Rainha Elora', t: 'o Cervo da Floresta', pat: ['summonWolf', 'ring', 'nova', 'spiral'], look: { main: '#3a7a28', robe: 1, robeCol: '#2e6a1e', trim: '#d8f080', cape: '#1e4a14', wpn: 'staff', orb: '#a8ff70', hair: '#c8f0a0', hs: 'long', fem: 1, eye: '#a8ff70', crown: 1, crownCol: '#a8e070' } } },
  { n: 'Umbra', sub: 'Vale das Sombras', ground: ['#3a3048', '#30283e', '#463a56'], detail: '#6a4a8a', path: '#28202e', props: [['dead', 5], ['crystal', 2], ['pillar', 2], ['rock', 1]], weather: 'mist', tint: [120, 60, 200, 0.18], dark: 0.55,
    foes: [['sombra', 5], ['soldado', 3], ['besteiro', 2], ['xama', 2]], boss: { n: 'Senhor Kael', t: 'o Corvo Sombrio', pat: ['blink', 'spiral', 'summon', 'ring'], look: { main: '#2a1a3a', hood: '#3a2050', mask: '#1a1020', cape: '#1a0e28', wpn: 'dagger', weapon2: 'dagger', eye: '#d080ff', crown: 0 } } },
  { n: 'Rochedo', sub: 'Desfiladeiro de Pedra', ground: ['#9a8a72', '#8a7a64', '#aa9a80'], detail: '#6a5a48', path: '#7a6a54', props: [['rock', 6], ['pine', 3], ['tent', 1]], weather: 'dust', tint: [200, 150, 90, 0.1], dark: 0.05,
    foes: [['soldado', 4], ['bruto', 3], ['urso', 2], ['besteiro', 2]], boss: { n: 'Rei Brann', t: 'o Urso de Pedra', pat: ['slam', 'charge', 'slam', 'summon'], look: { main: '#6a4a2a', plate: 1, cape: '#4a2a14', pads: '#d09a5e', helm: '#8a7a6a', wpn: 'hammer', hair: '#5a3a20', beard: '#5a3a20', angry: 1, eye: '#ffb060', crown: 1 } } },
];
const THRONE = { n: 'Trono de Cinzas', sub: 'Onde a coroa espera', ground: ['#6a6670', '#5a5660', '#7a7680'], detail: '#9ad8ff', path: '#4a4650', props: [['pillar', 5], ['crystal', 3], ['ashrock', 2], ['dead', 1]], weather: 'ash', tint: [140, 200, 255, 0.14], dark: 0.4,
  foes: [['oco', 6], ['sombra', 3], ['bruto', 2], ['xama', 2], ['besteiro', 2]], boss: { n: 'O Rei Cinzento', t: 'Senhor da Maré', final: 1, pat: ['ring', 'spiral', 'charge', 'slam', 'summonUndead', 'nova'], look: { main: '#4a5060', plate: 1, cape: '#1a1e2a', pads: '#9ad8ff', helm: '#7a8494', horns: 1, wpn: 'sword', wcol: '#a8f0ff', undead: 1, glowEye: '#9af0ff', skin: '#8a94a4', crown: 1, crownCol: '#9ad8ff' } } };
// inimigos: estatística base (antes do nível do reino)
const FOES = {
  soldado: { hp: 32, spd: 92, dmg: 10, r: 14, xp: 1, ai: 'chase', kind: 'h', look: { wpn: 'sword', helm: '#9aa4b0', plate: 1 } },
  lanceiro: { hp: 40, spd: 84, dmg: 15, r: 14, xp: 2, ai: 'charger', kind: 'h', look: { wpn: 'spear', helm: '#8a94a0' } },
  besteiro: { hp: 24, spd: 80, dmg: 9, r: 13, xp: 2, ai: 'ranged', kind: 'h', range: 360, look: { wpn: 'crossbow', hood: 1 } },
  bruto: { hp: 190, spd: 64, dmg: 24, r: 24, xp: 6, ai: 'slammer', kind: 'h', scale: 1.5, look: { wpn: 'axe', helm: '#7a7a84', horns: 1, plate: 1, pads: '#8a8a94' } },
  xama: { hp: 44, spd: 70, dmg: 8, r: 13, xp: 3, ai: 'caster', kind: 'h', look: { wpn: 'staff', hood: 1, robe: 1 } },
  lobo: { hp: 22, spd: 168, dmg: 8, r: 13, xp: 1, ai: 'chase', kind: 'w', look: { col: '#8a8e9a' } },
  urso: { hp: 140, spd: 95, dmg: 20, r: 22, xp: 5, ai: 'chase', kind: 'w', scale: 1.5, look: { col: '#6a4a32', eye: '#ff8040' } },
  diabrete: { hp: 26, spd: 140, dmg: 9, r: 12, xp: 1, ai: 'chase', kind: 'h', scale: 0.8, look: { skin: '#d8503a', ears: 1, wpn: 'dagger', main: '#4a1a14', hs: 'none', eye: '#ffd040', angry: 1 } },
  sombra: { hp: 34, spd: 120, dmg: 11, r: 13, xp: 2, ai: 'chase', kind: 'h', look: { hood: '#1a1424', mask: '#120c18', main: '#1a1424', wpn: 'dagger', undead: 1, glowEye: '#d080ff' } },
  oco: { hp: 60, spd: 66, dmg: 13, r: 14, xp: 2, ai: 'chase', kind: 'h', look: { undead: 1, glowEye: '#80f0ff', skin: '#8a94a4', main: '#4a4e5a', tatter: 1, wpn: 'sword', wcol: '#8a9aa8', hair: '#c8d0d8', hs: 'long' } },
};
// dons (cartas ao subir de nível). max = nível máximo; r = raridade (0 comum,1 raro,2 épico,3 lendário)
const UPG = {
  dmg: { n: 'Lâmina Afiada', d: l => `+15% de dano (total +${15 * l}%)`, max: 8, r: 0, icon: 'sword' },
  rate: { n: 'Mãos Rápidas', d: l => `+12% velocidade de ataque (total +${12 * l}%)`, max: 6, r: 0, icon: 'clock' },
  hp: { n: 'Coração de Ferro', d: l => `+25 de vida máxima e cura 25`, max: 8, r: 0, icon: 'heart' },
  spd: { n: 'Botas do Vento', d: l => `+8% velocidade de movimento`, max: 5, r: 0, icon: 'boot' },
  crit: { n: 'Olho do Falcão', d: l => `+7% chance de crítico (dano x2)`, max: 6, r: 1, icon: 'crit' },
  vamp: { n: 'Sede de Sangue', d: l => `Cura ${l * 1.5}% do dano causado`, max: 5, r: 1, icon: 'vamp' },
  magnet: { n: 'Ímã de Almas', d: l => `Puxa orbes de longe (+50%) e +10% xp`, max: 4, r: 0, icon: 'magnet' },
  cdr: { n: 'Foco Arcano', d: l => `Habilidade e especial recarregam 15% mais rápido`, max: 4, r: 1, icon: 'orb' },
  multi: { n: 'Golpe Duplo', d: l => `Ataques ganham +1 projétil ou onda de corte`, max: 3, r: 2, icon: 'arrows' },
  aura: { n: 'Aura de Brasas', d: l => `Queima inimigos perto de você (${6 + l * 4} dano/s)`, max: 5, r: 1, icon: 'aura' },
  chain: { n: 'Relâmpago', d: l => `${10 + l * 5}% de chance de raio que pula entre 3 inimigos`, max: 5, r: 2, icon: 'chain' },
  boom: { n: 'Fim Explosivo', d: l => `${10 + l * 6}% de chance de inimigos explodirem ao morrer`, max: 5, r: 1, icon: 'boom' },
  thorns: { n: 'Espinhos', d: l => `Devolve ${30 * l}% do dano recebido`, max: 3, r: 0, icon: 'thorns' },
  armor: { n: 'Couraça', d: l => `-8% de dano recebido`, max: 5, r: 0, icon: 'shield' },
  dashfx: { n: 'Rastro de Fogo', d: l => `A esquiva deixa chamas no chão`, max: 3, r: 1, icon: 'dash' },
  orbit: { n: 'Lâminas Orbitais', d: l => `${l + 1} lâminas giram em volta de você`, max: 4, r: 2, icon: 'spin' },
  phoenix: { n: 'Pena da Fênix', d: l => `Uma vez por batalha, volta com 50% de vida`, max: 1, r: 3, icon: 'wing' },
  greed: { n: 'Coroa da Ganância', d: l => `+40% de ouro e +15% de xp`, max: 3, r: 1, icon: 'crown' },
};
