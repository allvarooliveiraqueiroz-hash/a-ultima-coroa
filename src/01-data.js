// PROTOTYPE - NOT FOR PRODUCTION
// Dados: reinos, classes, habilidades, inimigos, itens, cidades.
const KING = [
  { name: 'Gelvar', title: 'Casa do Lobo de Gelo', color: '#8cc4f0', dark: '#3d6a9a', king: 'Rei Haldor', boss: 'haldor',
    pw: { n: 'Uivo Gelado', s: 'UIVO', d: 'Congela inimigos próximos e causa dano.' }, pas: '+20% de vida', gift: { n: 'Toque do Inverno', d: 'Seus ataques básicos deixam o inimigo lento; a cada 5 acertos, ele congela. Arqueiro: flechas de gelo atravessam 1 inimigo.' }, desc: 'Guerreiros do norte gelado. Resistentes como as montanhas.', motto: 'O inverno não perdoa.' },
  { name: 'Áuria', title: 'Casa do Leão Dourado', color: '#f0c040', dark: '#a07818', king: 'Rei Cássio', boss: 'cassio',
    pw: { n: 'Guarda Dourada', s: 'GUARDA', d: 'Invoca cavaleiros dourados que lutam por 15s.' }, pas: '+50% de ouro', gift: { n: 'Golpe Dourado', d: 'Críticos dão ouro e um escudo dourado. A cada 5 acertos, um golpe extra: corpo a corpo atinge em volta; à distância ricocheteia em outro inimigo.' }, desc: 'O reino mais rico. Ouro compra exércitos.', motto: 'Ouro é poder.' },
  { name: 'Pyros', title: 'Casa do Dragão de Fogo', color: '#ee5a3a', dark: '#8a2418', king: 'Rainha Vaela', boss: 'vaela',
    pw: { n: 'Sopro do Dragão', s: 'DRAGÃO', d: 'Solta um cone de fogo à frente.' }, pas: '+15% de dano', gift: { n: 'Sangue de Dragão', d: 'Seus ataques básicos queimam. A cada 5 acertos, uma pequena explosão de fogo. Mago: bolas de fogo maiores.' }, desc: 'Filhos do vulcão. Fogo corre em suas veias.', motto: 'Das cinzas, a chama.' },
  { name: 'Marenha', title: 'Casa da Serpente do Mar', color: '#3ac0a0', dark: '#1d6a58', king: 'Rei Toren', boss: 'toren',
    pw: { n: 'Névoa do Mar', s: 'NÉVOA', d: 'Fica invisível por 5s e cura você e aliados.' }, pas: '+12% velocidade e furtividade', gift: { n: 'Veneno da Maré', d: 'Seus ataques básicos envenenam. A cada 5 acertos você some nas sombras por 1s. Rolar deixa uma névoa que te esconde.' }, desc: 'Espiões e corsários da costa. Mestres das sombras.', motto: 'A maré sempre volta.' },
  { name: 'Silvânia', title: 'Casa do Cervo da Floresta', color: '#72c850', dark: '#3a7a28', king: 'Rainha Elora', boss: 'elora',
    pw: { n: 'Bênção da Floresta', s: 'BÊNÇÃO', d: 'Cura muita vida sua, do companheiro e do exército.' }, pas: 'Regenera vida aos poucos', gift: { n: 'Seiva Antiga', d: 'Cada ataque básico cura você um pouco. A cada 5 acertos, raízes prendem o inimigo e o companheiro se cura.' }, desc: 'Povo da floresta antiga. A natureza os protege.', motto: 'As raízes lembram.' },
  { name: 'Umbra', title: 'Casa do Corvo Sombrio', color: '#b664e6', dark: '#4a2468', king: 'Senhor Kael', boss: 'kael',
    pw: { n: 'Revoada Sombria', s: 'CORVOS', d: 'Some numa revoada de corvos e corta todos os inimigos perto.' }, pas: '+15% de crítico', gift: { n: 'Lâmina Rubra', d: 'Ataques básicos fazem sangrar. A cada 5 acertos, uma meia-lua rubra corta tudo à sua frente. À distância: a flecha se divide em três.' }, desc: 'Clã de assassinos das florestas rubras. Ninguém os vê chegar.', motto: 'A lâmina fala por nós.' },
  { name: 'Rochedo', title: 'Casa do Urso de Pedra', color: '#d09a5e', dark: '#6a4628', king: 'Rei Brann', boss: 'brann',
    pw: { n: 'Fúria do Urso', s: 'FÚRIA', d: 'Pele de pedra por 6s: quase sem dano e golpes mais fortes, com tremor de terra.' }, pas: '+15% de armadura', gift: { n: 'Punho de Pedra', d: 'Ataques básicos empurram e atordoam por um instante. A cada 5 acertos, um tremor de terra em volta.' }, desc: 'Montanheses do noroeste. Duros como a rocha das montanhas.', motto: 'A montanha não se curva.' },
];
// animal de cada casa: estandarte e companheiro
const PETS = [
  { sp: 'wolf', n: 'lobo de gelo', a: 'o', nm: 'Garra', tint: '#c8d6ea', sk: 'Uivo Gelado' },
  { sp: 'lion', n: 'leão dourado', a: 'o', nm: 'Juba', tint: '#d8a040', sk: 'Rugido' },
  { sp: 'drake', n: 'dragão', a: 'o', nm: 'Brasa', tint: '#c8402a', sk: 'Sopro de Fogo' },
  { sp: 'serpent', n: 'serpente do mar', a: 'a', nm: 'Maré', tint: '#38b8a0', sk: 'Bote Venenoso' },
  { sp: 'stag', n: 'cervo', a: 'o', nm: 'Galho', tint: '#b07a40', sk: 'Investida' },
  { sp: 'crow', n: 'corvo gigante', a: 'o', nm: 'Sombra', tint: '#2e2a40', sk: 'Bando de Corvos' },
  { sp: 'bear', n: 'urso de pedra', a: 'o', nm: 'Rocha', tint: '#7a5a3e', sk: 'Patada' },
];
const PET = () => PETS[S && S.kingdom != null ? S.kingdom : 0] || PETS[0];
const petN = (cap) => { const p = PET(); return cap ? p.n[0].toUpperCase() + p.n.slice(1) : p.n; };
const OC = 9, HK = [0, 1, 2, 3, 4, 5, 6];
const TIDE = { name: 'Maré Cinzenta', title: 'Os Ocos do Rei Cinzento', color: '#9a96a0', dark: '#4a4652' };
const OWNC = k => k === OC ? TIDE : KING[k] || TIDE;
const SIGIL = [
  ['1.....1', '11...11', '1111111', '1.111.1', '1111111', '.11111.', '..111..'],
  ['.1.1.1.', '1111111', '11.1.11', '1111111', '11...11', '.11111.', '..111..'],
  ['1...1..', '11.111.', '1111111', '.11111.', '..1111.', '...11.1', '....111'],
  ['..111..', '.1...1.', '.1.....', '..111..', '.....1.', '.1...1.', '..111..'],
  ['1.1.1.1', '.11.11.', '..111..', '..111..', '.11111.', '..1.1..', '..1.1..'],
  ['..11...', '.1111..', '1111.1.', '.111111', '..1111.', '..1.1..', '.1...1.'],
  ['1.....1', '.11111.', '1111111', '1.111.1', '1111111', '1.....1', '11...11'],
  null, null,
  ['.11111.', '1.1.1.1', '1111111', '.1.1.1.', '.11111.', '..1.1..', '.1...1.'],
];

// ---------- classes e habilidades (rank 1..5) ----------
const CLS = {
  guerreiro: { n: 'Guerreiro', hp: 175, spd: 60, dmg: 17, cd: 0.42, ranged: false, reach: 22, arc: 1.9, wpn: 'sword', shield: 1, crit: 0.08, armor: 0.12,
    desc: 'Linha de frente. Combo de 3 golpes com espada e escudo que bloqueia de frente.', look: { head: 'iron', headc: '#9aa4b0' },
    sk: ['giro', 'investida', 'grito', 'terremoto'], tal: ['pele', 'sede', 'contra'] },
  arqueiro: { n: 'Arqueiro', hp: 120, spd: 66, dmg: 13, cd: 0.38, ranged: true, reach: 170, wpn: 'bow', crit: 0.15, armor: 0.04,
    desc: 'Mata de longe. Flechas rápidas, armadilhas e chuva de flechas.', look: { head: 'hood', headc: '#4a6a3a' },
    sk: ['chuva', 'perfura', 'salto', 'tempestade'], tal: ['falcao', 'multi', 'pes'] },
  mago: { n: 'Mago', hp: 105, spd: 58, dmg: 16, cd: 0.6, ranged: true, reach: 150, wpn: 'staff', crit: 0.1, armor: 0.02,
    desc: 'Bolas de fogo que explodem, gelo, raios em cadeia e meteoros.', look: { head: 'hat', headc: '#4a3a8a' },
    sk: ['nova', 'telep', 'raio', 'meteoro'], tal: ['arcana', 'ignicao', 'escudo'] },
  assassino: { n: 'Assassino', hp: 115, spd: 74, dmg: 13, cd: 0.28, ranged: false, reach: 17, arc: 1.4, wpn: 'dagger', crit: 0.25, armor: 0.05,
    desc: 'Rápido e letal. Furtividade, venenos e golpes pelas costas (dano dobrado).', look: { head: 'hood', headc: '#2a2632', tunic: '#3a3446' },
    sk: ['sombra', 'capa', 'leque', 'danca'], tal: ['veneno', 'letal', 'nevoa'] },
  paladino: { n: 'Paladino', hp: 190, spd: 55, dmg: 20, cd: 0.62, ranged: false, reach: 24, arc: 2.2, wpn: 'hammer', shield: 1, crit: 0.06, armor: 0.16,
    desc: 'Martelo sagrado e luz curativa. Protege o companheiro e o exército.', look: { head: 'great', headc: '#d8d0b0' },
    sk: ['martelo', 'luz', 'egide', 'julgamento'], tal: ['fe', 'aura', 'retrib'] },
};
const CLSK = Object.keys(CLS);
// unlock: nível do herói em que a habilidade abre
const SK = {
  giro: { n: 'Giro de Aço', s: 'GIRO', ul: 1, cd: r => 6.5 - r * 0.4, d: r => `Gira a espada: ${Math.round(140 + r * 30)}% de dano em volta.${r >= 3 ? ' Gira duas vezes.' : ''}` },
  investida: { n: 'Investida', s: 'INVEST.', ul: 2, cd: r => 7 - r * 0.4, d: r => `Avança com o escudo, empurra e atordoa por ${(0.8 + r * 0.2).toFixed(1)}s.` },
  grito: { n: 'Grito de Guerra', s: 'GRITO', ul: 4, cd: r => 20 - r, d: r => `Você, companheiro e exército: +${25 + r * 8}% de dano por 8s e curam ${8 + r * 3}% da vida.` },
  terremoto: { n: 'Terremoto', s: 'TERRA', ul: 7, cd: r => 22 - r * 1.5, d: r => `Salta e esmaga o chão: ${Math.round(300 + r * 60)}% de dano em área grande e atordoa.` },
  chuva: { n: 'Chuva de Flechas', s: 'CHUVA', ul: 1, cd: r => 8 - r * 0.4, d: r => `Flechas caem na área mirada por 2s (${6 + r * 2} ondas).` },
  perfura: { n: 'Flecha Perfurante', s: 'PERFURA', ul: 2, cd: r => 5.5 - r * 0.3, d: r => `Atravessa todos na linha: ${Math.round(250 + r * 50)}% de dano.` },
  salto: { n: 'Salto e Armadilha', s: 'SALTO', ul: 4, cd: r => 10 - r * 0.6, d: r => `Salta para trás deixando estrepes que prendem por ${(1 + r * 0.3).toFixed(1)}s.` },
  tempestade: { n: 'Tempestade de Flechas', s: 'TEMPEST.', ul: 7, cd: r => 24 - r * 1.5, d: r => `${3 + r} rajadas de flechas em todas as direções.` },
  nova: { n: 'Nova de Gelo', s: 'GELO', ul: 1, cd: r => 8 - r * 0.4, d: r => `Congela quem estiver perto por ${(1.4 + r * 0.25).toFixed(1)}s.` },
  telep: { n: 'Teleporte', s: 'TELEP.', ul: 2, cd: r => 5.5 - r * 0.4, d: r => `Teleporta para onde mira (alcance ${70 + r * 10}).${r >= 3 ? ' Deixa uma explosão de fogo.' : ''}` },
  raio: { n: 'Corrente de Raios', s: 'RAIO', ul: 4, cd: r => 7 - r * 0.3, d: r => `Raio salta entre ${3 + r} inimigos.` },
  meteoro: { n: 'Meteoro', s: 'METEORO', ul: 7, cd: r => 22 - r * 1.5, d: r => `Um meteoro cai: ${Math.round(500 + r * 100)}% de dano e queima o chão.` },
  sombra: { n: 'Golpe Sombrio', s: 'SOMBRA', ul: 1, cd: r => 5 - r * 0.3, d: r => `Avança cortando tudo: ${Math.round(160 + r * 30)}% de dano.` },
  capa: { n: 'Capa da Invisibilidade', s: 'CAPA', ul: 2, cd: r => 15 - r * 0.8, d: r => `Invisível por ${4 + r}s. O próximo golpe causa dano triplo.` },
  leque: { n: 'Leque de Lâminas', s: 'LEQUE', ul: 4, cd: r => 6 - r * 0.3, d: r => `Arremessa ${4 + r} facas envenenadas em leque.` },
  danca: { n: 'Dança da Morte', s: 'DANÇA', ul: 7, cd: r => 20 - r * 1.2, d: r => `Salta entre ${3 + r} inimigos golpeando cada um.` },
  martelo: { n: 'Martelo Sagrado', s: 'MARTELO', ul: 1, cd: r => 6 - r * 0.3, d: r => `Arremessa um martelo que vai e volta: ${Math.round(150 + r * 30)}% de dano.` },
  luz: { n: 'Luz Curativa', s: 'LUZ', ul: 2, cd: r => 14 - r * 0.6, d: r => `Cura ${18 + r * 5}% da vida de você, do companheiro e aliados perto.` },
  egide: { n: 'Égide', s: 'ÉGIDE', ul: 4, cd: r => 18 - r, d: r => `Escudo de luz: invulnerável por ${(1.2 + r * 0.25).toFixed(1)}s e provoca inimigos.` },
  julgamento: { n: 'Julgamento', s: 'JULGAM.', ul: 7, cd: r => 22 - r * 1.4, d: r => `${4 + r} pilares de luz caem ao seu redor.` },
};
const TAL = {
  pele: { n: 'Pele de Ferro', d: r => `+${r * 6}% de armadura` },
  sede: { n: 'Sede de Sangue', d: r => `Rouba ${r * 3}% do dano como vida` },
  contra: { n: 'Contra-ataque', d: r => `${r * 10}% de chance de devolver dano ao bloquear` },
  falcao: { n: 'Olho de Falcão', d: r => `+${r * 5}% de crítico` },
  multi: { n: 'Tiro Múltiplo', d: r => `${r * 12}% de chance de flecha extra` },
  pes: { n: 'Pés Ligeiros', d: r => `+${r * 5}% de velocidade, rolamento gasta menos` },
  arcana: { n: 'Mente Arcana', d: r => `-${r * 6}% de recarga das magias` },
  ignicao: { n: 'Ignição', d: r => `Bolas de fogo queimam (${r * 4} de dano/s)` },
  escudo: { n: 'Escudo Arcano', d: r => `Escudo que absorve ${r * 8}% da vida, recarrega fora de combate` },
  veneno: { n: 'Lâminas Envenenadas', d: r => `Golpes envenenam (${r * 3} de dano/s)` },
  letal: { n: 'Letal', d: r => `+${r * 20}% de dano crítico` },
  nevoa: { n: 'Passo da Névoa', d: r => `Rolamento mais longo e ${r * 10}% mais barato` },
  fe: { n: 'Fé Inabalável', d: r => `+${r * 8}% de vida` },
  aura: { n: 'Aura Sagrada', d: r => `Você e aliados perto regeneram ${r}% da vida/s em combate` },
  retrib: { n: 'Retribuição', d: r => `Ao ser atingido, ${r * 8}% de chance de raio sagrado` },
};
const XPN = l => Math.round(45 * Math.pow(l, 1.55));
const MAXLVL = 30;
const RANKS = [{ n: 'Plebeu', f: 0 }, { n: 'Escudeiro', f: 150 }, { n: 'Soldado', f: 400 }, { n: 'Cavaleiro', f: 800 }, { n: 'Lorde', f: 1300 }, { n: 'General', f: 2000 }, { n: 'Rei', f: 2900 }];
const ARMYCAP = [0, 0, 4, 8, 12, 16, 24];
const UNLOCK = ['', 'Agora você pode fazer missões de infiltração!', 'Agora você pode recrutar um exército (até 4 tropas)!', 'Você pode atacar cidades inimigas e recrutar cavaleiros!', 'Seu exército pode ter até 12 tropas.', 'Você pode invadir o castelo dos reis inimigos!', ''];
const RAR = [{ n: 'Comum', c: '#c0c0c8', m: 1 }, { n: 'Incomum', c: '#5fd35f', m: 1.3 }, { n: 'Raro', c: '#4fa3ff', m: 1.7 }, { n: 'Épico', c: '#c070ff', m: 2.2 }, { n: 'Lendário', c: '#ffb020', m: 3 }];
const WN = { guerreiro: ['Espada', 'Machado', 'Espada Longa'], arqueiro: ['Arco Curto', 'Arco Longo', 'Arco de Guerra'], mago: ['Cajado', 'Bastão Rúnico', 'Cetro'], assassino: ['Adagas', 'Lâminas Gêmeas', 'Punhais'], paladino: ['Martelo', 'Maça', 'Martelo de Guerra'] };
const AN = { guerreiro: ['Cota de Malha', 'Peitoral', 'Armadura de Placas'], arqueiro: ['Gibão de Couro', 'Colete', 'Couraça'], mago: ['Manto', 'Túnica Rúnica', 'Manto Arcano'], assassino: ['Couraça de Couro', 'Manto Sombrio', 'Traje Noturno'], paladino: ['Loriga', 'Placas Sagradas', 'Armadura do Templo'] };
const TN = ['Amuleto', 'Anel', 'Talismã', 'Broche'];
const SUF = ['de Ferro', 'de Aço', 'de Prata Lunar', 'do Crepúsculo'];
const LEG = ['Fúria do Dragão', 'Lâmina do Inverno', 'Sussurro da Morte', 'Juramento Dourado', 'Coração da Floresta', 'Maré Eterna', 'Cinzas do Trono', 'Uivo da Alcateia'];
const AFX = { crit: { n: 'crítico', f: v => `+${v}% crítico` }, cdr: { n: 'recarga', f: v => `-${v}% recarga` }, ls: { n: 'roubo de vida', f: v => `+${v}% roubo de vida` }, spd: { n: 'velocidade', f: v => `+${v}% velocidade` }, wolf: { n: 'lobo', f: v => `+${v}% dano do lobo` }, arm: { n: 'armadura', f: v => `+${v}% armadura` } };

// ---------- tropas ----------
const UNITS = {
  lanceiro: { n: 'Lanceiro', cost: 35, hp: 70, dmg: 9, spd: 46, range: 'melee', reach: 20, cd: 1, rank: 2, d: 'Infantaria resistente com lança.', look: { wpn: 'spear', head: 'iron', shield: 0 } },
  besteiro: { n: 'Besteiro', cost: 50, hp: 45, dmg: 9, spd: 46, range: 'ranged', reach: 120, cd: 1.5, rank: 2, d: 'Atira virotes de longe.', look: { wpn: 'bow', head: 'cap', shield: 0 } },
  cavaleiro: { n: 'Cavaleiro', cost: 100, hp: 150, dmg: 16, spd: 52, range: 'melee', reach: 18, cd: 1.1, rank: 3, d: 'Elite com armadura de placas.', look: { wpn: 'sword', head: 'great', shield: 1 } },
};
// tropa única de cada reino (rank 4)
const UNIQ = [
  { n: 'Berserker do Gelo', cost: 120, hp: 170, dmg: 20, spd: 56, range: 'melee', reach: 20, cd: 0.9, rank: 4, d: 'Machado gelado que deixa lento.', look: { wpn: 'axe', head: 'horn', shield: 0 } },
  { n: 'Guarda Dourado', cost: 110, hp: 210, dmg: 14, spd: 48, range: 'melee', reach: 20, cd: 1, rank: 4, d: 'Escudo dourado quase inquebrável.', look: { wpn: 'spear', head: 'great', shield: 1 } },
  { n: 'Piromante', cost: 120, hp: 70, dmg: 18, spd: 46, range: 'ranged', reach: 110, cd: 1.8, rank: 4, d: 'Lança bolas de fogo que explodem.', look: { wpn: 'staff', head: 'hood', shield: 0 } },
  { n: 'Corsário', cost: 100, hp: 110, dmg: 17, spd: 62, range: 'melee', reach: 17, cd: 0.7, rank: 4, d: 'Rápido, dois sabres.', look: { wpn: 'dagger', head: 'tricorn', shield: 0 } },
  { n: 'Druida', cost: 110, hp: 90, dmg: 10, spd: 48, range: 'ranged', reach: 100, cd: 1.6, rank: 4, d: 'Cura os aliados e prende inimigos em raízes.', look: { wpn: 'staff', head: 'antler', shield: 0 } },
  { n: 'Ninja do Corvo', cost: 115, hp: 95, dmg: 21, spd: 66, range: 'melee', reach: 17, cd: 0.6, rank: 4, d: 'Rápido e letal, katana rubra.', look: { wpn: 'katana', head: 'hood', headc: '#1a1820', shield: 0 } },
  { n: 'Guardião de Pedra', cost: 120, hp: 260, dmg: 15, spd: 40, range: 'melee', reach: 20, cd: 1.2, rank: 4, d: 'Martelo pesado que atordoa.', look: { wpn: 'hammer', head: 'great', shield: 1 } },
];
const UPG = [
  { id: 'muralhas', n: 'Muralhas', d: l => `Cidades resistem melhor sem você (${Math.round((tune.wallsBase + l * 0.12) * 100)}%)` },
  { id: 'fazendas', n: 'Fazendas', d: l => `+${l * 14} de ouro por dia` },
  { id: 'quartel', n: 'Quartel', d: l => `Tropas +${l * 15}% mais fortes e ${l * 8}% mais baratas` },
  { id: 'ferreiro', n: 'Ferreiro Real', d: l => `Itens mais raros na loja (nível ${l})` },
  { id: 'templo', n: 'Templo', d: l => `+${l * 6}% de vida e +${l} poção máx.` },
  { id: 'canil', n: 'Canil Real', d: l => `Companheiro +${l * 15}% vida e dano` },
];
const upCost = l => Math.round(110 * Math.pow(l + 1, 1.55) / 10) * 10;

// ---------- inimigos ----------
// ai: melee, ranged, mage, shield, charger, swarm, guard, boss
const EK = {
  bandido: { n: 'Bandido', hp: 42, dmg: 9, spd: 44, ai: 'melee', reach: 15, cd: 1.1, xp: 7, sp: 'h', look: { tunic: '#6a5a3a', head: 'band', headc: '#8a2a2a', wpn: 'club' } },
  saqueador: { n: 'Saqueador Arqueiro', hp: 32, dmg: 8, spd: 44, ai: 'ranged', reach: 120, cd: 1.8, xp: 8, sp: 'h', look: { tunic: '#5a4a32', head: 'hood', headc: '#4a3a2a', wpn: 'bow' } },
  chefe: { n: 'Chefe Bandido', hp: 260, dmg: 15, spd: 46, ai: 'charger', reach: 20, cd: 1.1, xp: 50, sp: 'h', big: 1, look: { tunic: '#7a3a2a', head: 'horn', headc: '#5a4a3a', wpn: 'axe' } },
  lanceiro: { n: 'Lanceiro', hp: 52, dmg: 10, spd: 42, ai: 'melee', reach: 22, cd: 1.2, xp: 9, sp: 'h', look: { wpn: 'spear', head: 'iron' } },
  arqueiro: { n: 'Arqueiro', hp: 36, dmg: 8, spd: 42, ai: 'ranged', reach: 125, cd: 1.7, xp: 9, sp: 'h', look: { wpn: 'bow', head: 'cap' } },
  cavaleiro: { n: 'Cavaleiro', hp: 110, dmg: 14, spd: 38, ai: 'shield', reach: 18, cd: 1.3, xp: 16, sp: 'h', look: { wpn: 'sword', head: 'great', shield: 1 } },
  mago: { n: 'Mago de Batalha', hp: 40, dmg: 16, spd: 40, ai: 'mage', reach: 120, cd: 2.6, xp: 14, sp: 'h', look: { wpn: 'staff', head: 'hat' } },
  guarda: { n: 'Guarda', hp: 60, dmg: 11, spd: 44, ai: 'guard', reach: 20, cd: 1.1, xp: 11, sp: 'h', look: { wpn: 'spear', head: 'iron', torch: 1 } },
  lorde: { n: 'Lorde', hp: 180, dmg: 13, spd: 44, ai: 'melee', reach: 20, cd: 1.0, xp: 45, sp: 'h', look: { wpn: 'sword', head: 'circlet', cape: 1 } },
  comandante: { n: 'Comandante', hp: 520, dmg: 17, spd: 46, ai: 'charger', reach: 22, cd: 1.0, xp: 90, sp: 'h', big: 1, look: { wpn: 'sword', head: 'great', shield: 1, cape: 1, plume: 1 } },
  lobo: { n: 'Lobo Selvagem', hp: 40, dmg: 8, spd: 66, ai: 'melee', reach: 14, cd: 0.9, xp: 7, sp: 'wolf' },
  urso: { n: 'Urso Pardo', hp: 160, dmg: 18, spd: 46, ai: 'melee', reach: 18, cd: 1.5, xp: 22, sp: 'bear' },
  javali: { n: 'Javali', hp: 70, dmg: 13, spd: 48, ai: 'charger', reach: 14, cd: 1.6, xp: 10, sp: 'boar' },
  aranha: { n: 'Aranha Gigante', hp: 55, dmg: 9, spd: 58, ai: 'ranged', reach: 90, cd: 2.0, xp: 12, sp: 'spider', web: 1 },
  troll: { n: 'Troll do Gelo', hp: 420, dmg: 22, spd: 38, ai: 'melee', reach: 24, cd: 1.8, xp: 60, sp: 'troll', big: 1 },
  diabrete: { n: 'Diabrete de Fogo', hp: 38, dmg: 11, spd: 62, ai: 'mage', reach: 100, cd: 2.2, xp: 11, sp: 'imp' },
  draco: { n: 'Draco', hp: 230, dmg: 19, spd: 50, ai: 'charger', reach: 18, cd: 1.6, xp: 45, sp: 'drake', big: 1 },
  oco: { n: 'Oco', hp: 50, dmg: 10, spd: 36, ai: 'swarm', reach: 14, cd: 1.2, xp: 8, sp: 'hollow' },
  sombra: { n: 'Lâmina Sombria', hp: 48, dmg: 12, spd: 64, ai: 'melee', reach: 16, cd: 0.8, xp: 11, sp: 'h', look: { tunic: '#2a2632', head: 'hood', headc: '#1a1820', wpn: 'dagger' } },
  golem: { n: 'Golem de Pedra', hp: 380, dmg: 24, spd: 32, ai: 'melee', reach: 22, cd: 1.9, xp: 55, sp: 'troll', big: 1, tint: '#8a8070' },
  cavoco: { n: 'Cavaleiro Oco', hp: 170, dmg: 18, spd: 40, ai: 'shield', reach: 20, cd: 1.3, xp: 26, sp: 'hknight' },
  // chefes
  haldor: { n: 'Rei Haldor', hp: 1900, dmg: 22, spd: 46, ai: 'boss', reach: 26, cd: 1.0, xp: 300, sp: 'h', big: 1, king: 0, look: { wpn: 'axe', head: 'crown', cape: 1 } },
  cassio: { n: 'Rei Cássio', hp: 1800, dmg: 20, spd: 46, ai: 'boss', reach: 24, cd: 1.0, xp: 300, sp: 'h', big: 1, king: 1, look: { wpn: 'sword', head: 'crown', cape: 1, shield: 1 } },
  vaela: { n: 'Rainha Vaela', hp: 1700, dmg: 24, spd: 48, ai: 'boss', reach: 130, cd: 1.0, xp: 300, sp: 'h', big: 1, king: 2, look: { wpn: 'staff', head: 'crown', cape: 1, hair: 'long' } },
  toren: { n: 'Rei Toren', hp: 1600, dmg: 22, spd: 56, ai: 'boss', reach: 18, cd: 0.8, xp: 300, sp: 'h', big: 1, king: 3, look: { wpn: 'dagger', head: 'crown', cape: 1 } },
  elora: { n: 'Rainha Elora', hp: 1750, dmg: 20, spd: 48, ai: 'boss', reach: 120, cd: 1.0, xp: 300, sp: 'h', big: 1, king: 4, look: { wpn: 'bow', head: 'crown', cape: 1, hair: 'long' } },
  kael: { n: 'Senhor Kael', hp: 1650, dmg: 23, spd: 60, ai: 'boss', reach: 22, cd: 0.8, xp: 300, sp: 'h', big: 1, king: 5, look: { wpn: 'katana', head: 'crown', cape: 1, ninja: 1 } },
  brann: { n: 'Rei Brann', hp: 2100, dmg: 24, spd: 42, ai: 'boss', reach: 26, cd: 1.1, xp: 300, sp: 'h', big: 1, king: 6, look: { wpn: 'hammer', head: 'crown', cape: 1, shield: 1 } },
  cinzento: { n: 'O Rei Cinzento', hp: 4200, dmg: 26, spd: 46, ai: 'boss', reach: 28, cd: 1.0, xp: 800, sp: 'ashking', big: 1, king: 9 },
  campeao: { n: 'Campeão das Eras', hp: 1100, dmg: 20, spd: 50, ai: 'boss', reach: 24, cd: 1.0, xp: 200, sp: 'h', big: 1, king: 8, look: { wpn: 'axe', head: 'horn', cape: 1, shield: 1, tunic: '#5a2a5a' } },
};
const AFFIX = [{ id: 'veloz', n: 'Veloz', c: '#7af0ff' }, { id: 'blindado', n: 'Blindado', c: '#c0c8d0' }, { id: 'vamp', n: 'Vampírico', c: '#ff4a6a' }, { id: 'explosivo', n: 'Explosivo', c: '#ffa040' }, { id: 'gigante', n: 'Gigante', c: '#d0a0ff' }];

// ---------- cidades (coordenadas do mapa antigo 100x70, mundo = x2 tiles) ----------
const CITIES = [
  { n: 'Pedragelo', x: 48, y: 10, k: 0, cap: 1 }, { n: 'Vale Branco', x: 30, y: 15, k: 0 }, { n: 'Porto Névoa', x: 68, y: 13, k: 0 },
  { n: 'Áurea', x: 48, y: 36, k: 1, cap: 1 }, { n: 'Campos de Ouro', x: 37, y: 27, k: 1 }, { n: 'Ponte Real', x: 60, y: 27, k: 1 },
  { n: 'Brasaforte', x: 50, y: 60, k: 2, cap: 1 }, { n: 'Cinzas', x: 35, y: 54, k: 2 }, { n: 'Vulcânia', x: 66, y: 55, k: 2 },
  { n: 'Coralina', x: 13, y: 36, k: 3, cap: 1 }, { n: 'Baía Azul', x: 19, y: 22, k: 3 }, { n: 'Recife', x: 21, y: 50, k: 3 },
  { n: 'Bosque Alto', x: 84, y: 34, k: 4, cap: 1 }, { n: 'Clareira', x: 78, y: 20, k: 4 }, { n: 'Raízes', x: 79, y: 49, k: 4 },
  { n: 'Templo Rubro', x: 16, y: 63, k: 5, cap: 1 }, { n: 'Vale dos Corvos', x: 29, y: 66, k: 5 }, { n: 'Bambuzal', x: 7, y: 55, k: 5 },
  { n: 'Forte Granito', x: 15, y: 8, k: 6, cap: 1 }, { n: 'Mina Funda', x: 27, y: 5, k: 6 }, { n: 'Pico do Urso', x: 6, y: 16, k: 6 },
];
const ADJ = CITIES.map((a, i) => CITIES.map((b, j) => j).filter(j => j !== i && Math.hypot(a.x - CITIES[j].x, a.y - CITIES[j].y) < 22.5));
const CITADEL = { n: 'Cidadela Cinzenta', x: 94, y: 62 };
const SKINS = ['#f0c8a0', '#e0b088', '#c88e62', '#a06a44', '#7a4e30'], HAIRS = ['#2a1a10', '#5a3a22', '#8a5a2a', '#c8a050', '#d8d0c0', '#1a1a1a', '#a03a2a'];
const DIFF = [
  { n: 'Normal', d: 'Já mais difícil que antes. Inimigos atacam com aviso.', hp: 1, dmg: 1, ai: 1, pot: 0 },
  { n: 'Difícil', d: 'Reis mais agressivos, inimigos mais fortes.', hp: 1.3, dmg: 1.3, ai: 1.25, pot: -1 },
  { n: 'Lenda', d: 'Para quem quer sofrer. Uma poção a menos e reis implacáveis.', hp: 1.65, dmg: 1.6, ai: 1.5, pot: -2 },
];
