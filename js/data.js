/* =========================================================
   A ÚLTIMA COROA — DADOS (elementos, magias, inimigos, itens)
   ========================================================= */
(function () {
  'use strict';

  const ELEMENTS = {
    fogo:   { name: 'Fogo',   style: 'Dano alto, queima aos poucos',  color: '#ff6a1a', beats: ['gelo', 'vento'] },
    gelo:   { name: 'Gelo',   style: 'Congela e atrasa o inimigo',    color: '#6fd3ff', beats: ['terra', 'agua'] },
    raio:   { name: 'Raio',   style: 'Rápido, chance de paralisar',   color: '#ffe14d', beats: ['agua', 'vento'] },
    vento:  { name: 'Vento',  style: 'Esquiva alta, vários golpes',   color: '#7cf0a8', beats: ['terra'] },
    terra:  { name: 'Terra',  style: 'Muita vida e defesa',           color: '#e39a3e', beats: ['raio', 'fogo'] },
    agua:   { name: 'Água',   style: 'Cura e empurra o inimigo',      color: '#3fc8ff', beats: ['fogo', 'terra'] },
    luz:    { name: 'Luz',    style: 'Cura, escudo e dano em sombra', color: '#ffe27a', beats: ['sombra'] },
    sombra: { name: 'Sombra', style: 'Esconde-se, dano crítico',      color: '#b06bff', beats: ['luz'] }
  };
  // bônus de criação por elemento
  const ELEMENT_BONUS = {
    fogo: { power: 2 }, gelo: { defense: 1, mana: 1 }, raio: { speed: 2 }, vento: { speed: 2 },
    terra: { vida: 2, defense: 1 }, agua: { vida: 1, mana: 1 }, luz: { vida: 1, defense: 1 }, sombra: { power: 1, speed: 1 }
  };

  function eff(attEl, defEl) {
    if (!attEl || !defEl || attEl === 'apoio') return 1;
    if (ELEMENTS[attEl] && ELEMENTS[attEl].beats.includes(defEl)) return 1.5;
    if (ELEMENTS[defEl] && ELEMENTS[defEl].beats.includes(attEl)) return 0.6;
    return 1;
  }

  const STATUS = {
    queimando:  { name: 'Queimando',  icon: '🔥', color: '#ff6a1a', bad: true },
    congelado:  { name: 'Congelado',  icon: '❄', color: '#8fdcff', bad: true },
    paralisado: { name: 'Paralisado', icon: '⚡', color: '#ffe14d', bad: true },
    encharcado: { name: 'Encharcado', icon: '💧', color: '#3fc8ff', bad: true },
    cego:       { name: 'Cego',       icon: '◐', color: '#b06bff', bad: true },
    protegido:  { name: 'Protegido',  icon: '✦', color: '#ffe27a' },
    escudo:     { name: 'Escudo',     icon: '⬢', color: '#9ad8ff' },
    veu:        { name: 'Véu',        icon: '≋', color: '#7cf0a8' },
    escondido:  { name: 'Escondido',  icon: '☾', color: '#b06bff' },
    poder:      { name: 'Poder',      icon: '▲', color: '#ff8a5a' },
    enfurecido: { name: 'Enfurecido', icon: '!', color: '#ff3a5c' }
  };

  // ---------------- magias ----------------
  // t: tipo  (ataque | status | defesa | apoio)
  // u: como desbloqueia ['start'] | ['nivel', n] | ['cap', n] | ['loja', preço] | ['mestre', cap]
  const RAW = {
    fogo: [
      ['Bola de Fogo', 12, 6, 'fireball', 1, null, 'Uma esfera de fogo voa da mão e explode no inimigo.'],
      ['Chama Ardente', 10, 8, 'flame', 1, ['queimando', .6, 3], 'Jato de chamas que deixa o inimigo queimando.'],
      ['Manto de Chamas', 0, 10, 'buff', 1, { self: 'protegido', turns: 3 }, 'Chamas envolvem o corpo: recebe menos dano por 3 turnos.'],
      ['Chuva de Brasas', 22, 12, 'emberRain', 1, ['queimando', .3, 2], 'Dezenas de brasas caem do céu sobre o inimigo.'],
      ['Explosão Carmesim', 36, 20, 'fireball', 2, ['queimando', .3, 3], 'Uma bola de fogo gigante que explode com tudo.'],
      ['Rajada Infernal', 34, 18, 'flame', 1.7, ['queimando', .5, 3], 'Um rio de fogo sai das mãos e engole o alvo.'],
      ['Tempestade de Brasas', 44, 24, 'emberRain', 1.8, ['queimando', .5, 3], 'O céu inteiro despeja fogo sobre o campo.'],
      ['Meteoro de Fogo', 50, 28, 'meteor', 1, ['queimando', .4, 3], 'Um meteoro em chamas cai do céu com rastro de fogo.'],
      ['Fênix Ascendente', 60, 35, 'meteor', 1.4, ['queimando', .7, 3], 'O fogo vira uma fênix que mergulha sobre o inimigo.'],
      ['Inferno Supremo', 80, 42, 'inferno', 1, ['queimando', 1, 4], 'Pilares de fogo e um meteoro final. A magia suprema do fogo.']
    ],
    gelo: [
      ['Lança de Gelo', 12, 6, 'iceShard', 1, null, 'Lanças de cristal voam e se partem no alvo.'],
      ['Prisão de Gelo', 10, 8, 'iceBlock', 1, ['congelado', .45, 2], 'O gelo cobre o inimigo e o prende num bloco azul.'],
      ['Parede de Gelo', 0, 10, 'shield', 1, { self: 'escudo', turns: 2, color: '#8fdcff' }, 'Uma parede de cristal bloqueia grande parte do dano.'],
      ['Cristais Cortantes', 22, 12, 'iceSpikes', 1, ['congelado', .2, 1], 'Cristais sobem do chão debaixo do inimigo.'],
      ['Geleira Erguida', 36, 20, 'iceSpikes', 1.5, ['congelado', .3, 2], 'Uma geleira inteira brota do solo.'],
      ['Chuva de Agulhas', 34, 18, 'iceShard', 2, null, 'Dezenas de agulhas de gelo atravessam o campo.'],
      ['Nevasca', 44, 24, 'blizzard', 1, ['congelado', .35, 2], 'Uma tempestade de neve e lâminas de gelo.'],
      ['Coração Glacial', 50, 28, 'iceBlock', 1.4, ['congelado', .5, 2], 'Congela o inimigo até o coração.'],
      ['Tempestade Boreal', 60, 35, 'blizzard', 1.5, ['congelado', .5, 2], 'O frio do extremo norte desce sobre o alvo.'],
      ['Zero Absoluto', 80, 42, 'absoluteZero', 1, ['congelado', .7, 2], 'Tudo para. Uma montanha de cristal congela o inimigo.']
    ],
    raio: [
      ['Faísca', 12, 6, 'spark', 1, null, 'Pequenos raios saltam da mão até o inimigo.'],
      ['Choque Paralisante', 10, 8, 'spark', 1.3, ['paralisado', .5, 2], 'Descarga que deixa o inimigo paralisado.'],
      ['Reflexo Relâmpago', 0, 10, 'buff', 1, { self: 'veu', turns: 3, color: '#ffe14d' }, 'Velocidade do raio: esquiva muito mais por 3 turnos.'],
      ['Raio do Céu', 22, 12, 'bolt', 1, ['paralisado', .25, 1], 'Um relâmpago desce do céu direto no inimigo.'],
      ['Lança Trovão', 36, 20, 'bolt', 1.4, ['paralisado', .3, 2], 'Relâmpago grosso com clarão branco.'],
      ['Corrente Elétrica', 34, 18, 'spark', 2, ['paralisado', .45, 2], 'Raios em cadeia atravessam o inimigo várias vezes.'],
      ['Tempestade Elétrica', 44, 24, 'storm', 1, ['paralisado', .35, 2], 'O céu escurece e os raios caem sem parar.'],
      ['Martelo do Trovão', 50, 28, 'bolt', 2, ['paralisado', .4, 2], 'Um raio colossal martela o alvo.'],
      ['Julgamento do Trovão', 60, 35, 'storm', 1.3, ['paralisado', .5, 2], 'A tempestade inteira escolhe um único alvo.'],
      ['Céu Despedaçado', 80, 42, 'storm', 1.7, ['paralisado', .6, 2], 'O céu se parte em mil relâmpagos. A magia suprema do raio.']
    ],
    vento: [
      ['Lâmina de Vento', 12, 6, 'windBlade', 1, null, 'Lâminas de ar em forma de lua cortam o inimigo.'],
      ['Rajada de Poeira', 10, 8, 'windBlade', 1.3, ['cego', .5, 2], 'Vento cheio de poeira: o inimigo erra mais.'],
      ['Véu do Vento', 0, 10, 'buff', 1, { self: 'veu', turns: 3, color: '#7cf0a8' }, 'O vento te carrega: esquiva alta por 3 turnos.'],
      ['Tornado', 22, 12, 'tornado', 1, null, 'Um tornado gira em volta do inimigo.'],
      ['Lâminas Gêmeas', 36, 20, 'windBlade', 2, null, 'Várias lâminas de vento em sequência.'],
      ['Ciclone Esmeralda', 34, 18, 'tornado', 1.3, ['cego', .3, 2], 'Ciclone verde cheio de folhas cortantes.'],
      ['Tempestade de Folhas', 44, 24, 'hurricane', .8, ['cego', .3, 2], 'Um vendaval de folhas afiadas.'],
      ['Lança do Céu', 50, 28, 'windBlade', 2.6, null, 'Lâminas gigantes descem com a força do céu.'],
      ['Furacão', 60, 35, 'hurricane', 1, ['cego', .4, 2], 'Um furacão engole o campo de batalha.'],
      ['Olho do Furacão', 80, 42, 'hurricane', 1.3, ['cego', .5, 3], 'Você vira o centro da tempestade. A magia suprema do vento.']
    ],
    terra: [
      ['Espinhos de Pedra', 12, 6, 'rockSpikes', 1, null, 'Espinhos de pedra saem do chão debaixo do inimigo.'],
      ['Pedrada', 10, 8, 'boulder', 1, ['paralisado', .3, 1], 'Uma rocha arremessada que atordoa.'],
      ['Muro de Rocha', 0, 10, 'shield', 1, { self: 'escudo', turns: 2, color: '#e3a05a' }, 'Um muro de pedra segura quase todo o dano.'],
      ['Rocha Colossal', 22, 12, 'boulder', 1.5, null, 'Uma rocha enorme cai sobre o alvo.'],
      ['Floresta de Espinhos', 36, 20, 'rockSpikes', 1.6, null, 'Dezenas de espinhos rasgam o chão.'],
      ['Punho da Montanha', 34, 18, 'boulder', 2, ['paralisado', .3, 1], 'A montanha inteira dá um soco.'],
      ['Terremoto', 44, 24, 'quake', 1, null, 'O chão racha e a tela inteira treme.'],
      ['Lanças Titânicas', 50, 28, 'rockSpikes', 2.2, null, 'Lanças de rocha do tamanho de torres.'],
      ['Fúria da Terra', 60, 35, 'quake', 1.3, ['paralisado', .4, 1], 'A terra desperta furiosa.'],
      ['Coração do Mundo', 80, 42, 'quake', 1.6, ['paralisado', .5, 2], 'O núcleo do mundo responde ao seu chamado.']
    ],
    agua: [
      ["Jato d'Água", 12, 6, 'waterJet', 1, null, 'Um jato de água em alta pressão.'],
      ['Bolha Encharcante', 10, 8, 'waterJet', 1.3, ['encharcado', .85, 3], 'Deixa o inimigo encharcado: raio causa mais dano.'],
      ['Bolha Curativa', 0, 10, 'heal', 1, { heal: .25 }, 'Água pura cura 25% da vida.'],
      ['Onda Gigante', 22, 12, 'wave', 1, ['encharcado', .5, 2], 'Uma onda atravessa a tela e acerta o inimigo.'],
      ['Pressão Abissal', 36, 20, 'waterJet', 2, null, 'A pressão do fundo do mar num único jato.'],
      ['Maré Furiosa', 34, 18, 'wave', 1.3, ['encharcado', .6, 3], 'A maré sobe e arrasta o inimigo.'],
      ['Maré Alta', 44, 24, 'wave', 1.6, ['encharcado', .6, 3], 'Uma maré enorme cobre o campo.'],
      ['Tridente das Marés', 50, 28, 'waterJet', 2.6, null, 'Três jatos de água perfuram o alvo.'],
      ['Tsunami', 60, 35, 'tsunami', 1, ['encharcado', .8, 3], 'Uma parede de água do tamanho da tela.'],
      ['Abismo Oceânico', 80, 42, 'tsunami', 1.3, ['encharcado', 1, 3], 'O oceano inteiro desaba. A magia suprema da água.']
    ],
    luz: [
      ['Raio de Luz', 12, 6, 'lightRay', 1, null, 'Um feixe dourado sai da mão.'],
      ['Clarão Ofuscante', 10, 8, 'lightRay', 1.2, ['cego', .55, 2], 'Brilho forte que cega o inimigo.'],
      ['Escudo Dourado', 0, 10, 'shield', 1, { self: 'protegido', turns: 3, color: '#ffe27a' }, 'Um escudo de luz: recebe menos dano por 3 turnos.'],
      ['Feixe Sagrado', 22, 12, 'holyBeam', 1, null, 'Uma coluna de luz desce do céu.'],
      ['Lança da Aurora', 36, 20, 'lightRay', 2, null, 'Feixe concentrado da primeira luz da manhã.'],
      ['Coluna Celestial', 34, 18, 'holyBeam', 1.3, ['cego', .3, 1], 'Pilar de luz que queima a escuridão.'],
      ['Chuva de Estrelas', 44, 24, 'holyBeam', 1.6, null, 'Luz das estrelas cai sobre o alvo.'],
      ['Espada do Amanhecer', 50, 28, 'lightRay', 2.6, null, 'A luz vira uma lâmina gigante.'],
      ['Julgamento Solar', 60, 35, 'solar', 1, ['cego', .4, 2], 'Um sol se forma no céu e desce como um feixe.'],
      ['Coroa do Sol Eterno', 80, 42, 'solar', 1.4, ['cego', .5, 2], 'A luz de mil sóis. A magia suprema da luz.']
    ],
    sombra: [
      ['Fumaça Negra', 12, 6, 'smoke', 1, ['cego', .35, 2], 'Fumaça escura cobre e esconde o inimigo.'],
      ['Garras da Noite', 10, 8, 'claws', 1, { crit: .45 }, 'Garras roxas cortam a tela. Alta chance de crítico.'],
      ['Manto da Noite', 0, 10, 'buff', 1, { self: 'escondido', turns: 2, color: '#b06bff' }, 'Você some nas sombras: o próximo ataque erra e seu golpe é crítico.'],
      ['Lâminas do Crepúsculo', 22, 12, 'claws', 1.4, { crit: .3 }, 'Cortes rápidos vindos de todas as sombras.'],
      ['Abraço do Vazio', 36, 20, 'smoke', 1.5, ['cego', .5, 2], 'O vazio engole o inimigo.'],
      ['Dança das Sombras', 34, 18, 'claws', 2, { crit: .4 }, 'Sombras dançam e cortam sem parar.'],
      ['Maré Noturna', 44, 24, 'smoke', 2, ['cego', .5, 2], 'A noite inteira cai sobre o campo.'],
      ['Ceifa Lunar', 50, 28, 'claws', 2.6, { crit: .4 }, 'Uma lua negra corta o alvo.'],
      ['Eclipse Parcial', 60, 35, 'eclipse', 1, ['cego', .4, 2], 'Um sol negro nasce e libera garras de sombra.'],
      ['Eclipse Total', 80, 42, 'eclipse', 1.4, ['cego', .6, 3], 'A luz some por completo. A magia suprema da sombra.']
    ]
  };
  const UNLOCK = [['start'], ['start'], ['cap', 2], ['nivel', 3], ['cap', 4], ['nivel', 5], ['cap', 8], ['nivel', 8], ['cap', 10], ['cap', 11]];
  const TIER = ['Fraca', 'Status', 'Defesa', 'Média', 'Forte', 'Forte', 'Em área', 'Pesada', 'Suprema I', 'Suprema'];

  const SPELLS = {};
  for (const el in RAW) {
    RAW[el].forEach((r, i) => {
      const [name, power, cost, fx, scale, extra, desc] = r;
      const sp = { id: `${el}_${i}`, el, idx: i, name, power, cost, fx, scale, desc, tier: TIER[i], unlock: UNLOCK[i] };
      if (Array.isArray(extra)) sp.status = { id: extra[0], chance: extra[1], turns: extra[2] };
      else if (extra && extra.self) { sp.self = extra.self; sp.turns = extra.turns; sp.color = extra.color; sp.type = 'defesa'; }
      else if (extra && extra.heal) { sp.heal = extra.heal; sp.type = 'defesa'; }
      else if (extra && extra.crit) sp.crit = extra.crit;
      if (!sp.type) sp.type = 'ataque';
      SPELLS[sp.id] = sp;
    });
  }
  // magias de apoio (de qualquer elemento)
  const SUPPORT = [
    { id: 'apoio_cura', name: 'Luz Curativa', cost: 14, heal: .35, fx: 'heal', desc: 'Cura 35% da vida.', unlock: ['loja', 250] },
    { id: 'apoio_barreira', name: 'Barreira Arcana', cost: 12, self: 'protegido', turns: 3, fx: 'shield', color: '#c9a8ff', desc: 'Recebe menos dano por 3 turnos.', unlock: ['loja', 320] },
    { id: 'apoio_fonte', name: 'Fonte de Mana', cost: 0, mana: .45, fx: 'mana', desc: 'Recupera 45% da mana. Pode usar a cada 3 turnos.', cooldown: 3, unlock: ['loja', 420] },
    { id: 'apoio_mare', name: 'Bênção da Maré', cost: 20, heal: .5, cleanse: true, fx: 'heal', desc: 'Cura 50% da vida e remove status ruins.', unlock: ['cap', 9] },
    { id: 'apoio_aura', name: 'Aura Elemental', cost: 15, self: 'poder', turns: 3, fx: 'buff', desc: 'Suas magias causam +35% de dano por 3 turnos.', unlock: ['nivel', 12] },
    { id: 'apoio_despertar', name: 'Despertar Arcano', cost: 18, self: 'protegido', turns: 3, foco: true, fx: 'buff', color: '#c9a8ff', desc: 'Protegido por 3 turnos e a próxima magia fica concentrada.', unlock: ['nivel', 16] },
    { id: 'apoio_alma', name: 'Alma do Mago', cost: 25, heal: .4, self: 'poder', turns: 3, fx: 'heal', desc: 'Cura 40% e +35% de dano por 3 turnos.', unlock: ['nivel', 20] }
  ];
  SUPPORT.forEach(s => { s.el = 'apoio'; s.type = 'defesa'; s.tier = 'Apoio'; s.power = 0; s.scale = 1; SPELLS[s.id] = s; });

  // magias ensinadas por mestres / chefes (de outro elemento)
  function crossSpell(cap, mainEl) {
    const table = { 5: ['gelo', 'agua'], 6: ['raio', 'vento'], 7: ['sombra', 'luz'] };
    const t = table[cap]; if (!t) return null;
    const el = t[0] === mainEl ? t[1] : t[0];
    return cap === 7 ? `${el}_4` : `${el}_3`;
  }

  // ---------------- itens ----------------
  const POTIONS = {
    vida:     { name: 'Poção de Vida', desc: 'Cura 40% da vida.', base: 30, inc: 7, color: '#ff4a6a' },
    mana:     { name: 'Poção de Mana', desc: 'Recupera 50% da mana.', base: 25, inc: 6, color: '#4a8aff' },
    antidoto: { name: 'Antídoto', desc: 'Remove queimadura, congelamento, paralisia e cegueira.', base: 20, inc: 4, color: '#5ae08a' }
  };
  const WARDROBE = {
    outfit: [
      { id: 'elemento',  name: 'Traje do Elemento', price: 0, bonus: {}, desc: 'A roupa da sua magia.' },
      { id: 'arcanista', name: 'Manto do Arcanista', price: 300, bonus: { mana: 15, def: .05 }, desc: '+15 mana máxima, +5% defesa.' },
      { id: 'runica',    name: 'Armadura Rúnica', price: 650, bonus: { def: .15, hp: 20 }, desc: '+15% defesa, +20 vida.' },
      { id: 'estelar',   name: 'Manto Estelar', price: 1000, bonus: { dmg: .10, mana: 10 }, desc: '+10% dano em tudo, +10 mana.' },
      { id: 'eclipse',   name: 'Veste do Eclipse', price: 1500, bonus: { crit: .12, dmg: .05 }, desc: '+12% chance de crítico, +5% dano.' },
      { id: 'real',      name: 'Manto Real de Lumeria', price: 2200, bonus: { hpPct: .15, dmg: .08, def: .08 }, desc: '+15% vida, +8% dano, +8% defesa.' }
    ],
    hat: [
      { id: 'none',  name: 'Sem chapéu', price: 0, bonus: {}, desc: 'Cabelo ao vento.' },
      { id: 'faixa', name: 'Faixa de Viajante', price: 120, bonus: { dodge: .05 }, desc: '+5% esquiva.' },
      { id: 'capuz', name: 'Capuz do Andarilho', price: 260, bonus: { dodge: .08, def: .03 }, desc: '+8% esquiva, +3% defesa.' },
      { id: 'mago',  name: 'Chapéu de Mago', price: 420, bonus: { elDmg: .10 }, desc: '+10% dano da sua magia principal.' },
      { id: 'tiara', name: 'Tiara de Cristal', price: 700, bonus: { mana: 20, regen: 2 }, desc: '+20 mana, +2 mana por turno.' },
      { id: 'coroa', name: 'Coroa Elemental', price: 1600, bonus: { elDmg: .18, crit: .05 }, desc: '+18% dano da magia principal, +5% crítico.' }
    ],
    staff: [
      { id: 'madeira', name: 'Cajado de Carvalho', price: 0, bonus: {}, desc: 'Simples e confiável.' },
      { id: 'cristal', name: 'Cetro de Cristal', price: 360, bonus: { dmg: .08 }, desc: '+8% dano.' },
      { id: 'lua',     name: 'Cajado Lunar', price: 750, bonus: { dmg: .12, regen: 2 }, desc: '+12% dano, +2 mana por turno.' },
      { id: 'lamina',  name: 'Lâmina Arcana', price: 950, bonus: { dmg: .10, crit: .08 }, desc: '+10% dano, +8% crítico.' },
      { id: 'estelar', name: 'Cajado Estelar', price: 1400, bonus: { dmg: .18 }, desc: '+18% dano.' }
    ]
  };

  // ---------------- inimigos ----------------
  // stats calculados pelo "nível de capítulo"
  const ENEMIES = {
    slimeSombra:  { name: 'Slime Sombrio', kind: 'slime', el: 'sombra' },
    loboSombra:   { name: 'Lobo do Crepúsculo', kind: 'lobo', el: 'sombra' },
    fang:         { name: 'Fang, o Lobo Alfa', kind: 'lobo', el: 'sombra', boss: true, scale: 1.12 },
    espBosque:    { name: 'Espírito do Bosque', kind: 'espirito', el: 'vento' },
    golemMusgo:   { name: 'Golem de Musgo', kind: 'golem', el: 'terra', boss: true, scale: 1.15 },
    elowen:       { name: 'Mestra Elowen', kind: 'humano', el: 'vento', npc: 'elowen', boss: true, training: true },
    slimeMagma:   { name: 'Slime de Magma', kind: 'slime', el: 'fogo' },
    loboBrasa:    { name: 'Lobo Incandescente', kind: 'lobo', el: 'fogo' },
    ignarok:      { name: 'Ignarok, a Fera do Vulcão', kind: 'draco', el: 'fogo', boss: true, scale: 1.2 },
    espGelido:    { name: 'Espírito Gélido', kind: 'espirito', el: 'gelo' },
    golemGelo:    { name: 'Golem de Gelo', kind: 'golem', el: 'gelo' },
    nivea:        { name: 'Rainha Nívea', kind: 'humano', el: 'gelo', npc: 'selene', boss: true },
    golemVolt:    { name: 'Golem Voltaico', kind: 'golem', el: 'raio' },
    espTrovao:    { name: 'Espírito do Trovão', kind: 'espirito', el: 'raio' },
    voltaris:     { name: 'Voltaris, Dragão do Trovão', kind: 'draco', el: 'raio', boss: true, scale: 1.2 },
    dorian:       { name: 'Dorian, o Traidor', kind: 'humano', el: 'sombra', npc: 'dorianS', boss: true },
    chacal:       { name: 'Chacal de Areia', kind: 'lobo', el: 'terra' },
    slimeAreia:   { name: 'Slime de Areia', kind: 'slime', el: 'terra' },
    serpDunas:    { name: 'Serpente das Dunas', kind: 'serpente', el: 'terra', boss: true, phases: true, scale: 1.15 },
    slimeMar:     { name: 'Slime das Marés', kind: 'slime', el: 'agua' },
    espMar:       { name: 'Espírito Abissal', kind: 'espirito', el: 'agua' },
    leviata:      { name: 'Leviatã Abissal', kind: 'serpente', el: 'agua', boss: true, phases: true, scale: 1.2 },
    cavSombra:    { name: 'Cavaleiro Sombrio', kind: 'cavaleiro', el: 'sombra' },
    loboEclipse:  { name: 'Fera do Eclipse', kind: 'lobo', el: 'sombra' },
    umbra:        { name: 'General Umbra', kind: 'cavaleiro', el: 'sombra', boss: true, phases: true, scale: 1.18 },
    guardiao:     { name: 'Guardião da Aurora', kind: 'espirito', el: 'luz', boss: true, scale: 1.2 },
    malachar:     { name: 'Malachar, o Eclipse', kind: 'humano', el: 'sombra', npc: 'malachar', boss: true },
    eclipse:      { name: 'Eclipse Desperto', kind: 'eclipse', el: 'sombra', boss: true, phases: true, scale: 1.1, final: true },
    // arena
    slimeFogo:    { name: 'Slime Flamejante', kind: 'slime', el: 'fogo' },
    slimeGelo:    { name: 'Slime Glacial', kind: 'slime', el: 'gelo' },
    slimeRaio:    { name: 'Slime Elétrico', kind: 'slime', el: 'raio' },
    slimeVento:   { name: 'Slime do Vento', kind: 'slime', el: 'vento' },
    slimeLuz:     { name: 'Slime Radiante', kind: 'slime', el: 'luz' },
    loboGelo:     { name: 'Lobo da Neve', kind: 'lobo', el: 'gelo' },
    loboRaio:     { name: 'Lobo Trovejante', kind: 'lobo', el: 'raio' },
    golemFogo:    { name: 'Golem de Lava', kind: 'golem', el: 'fogo' },
    espLuz:       { name: 'Espírito Solar', kind: 'espirito', el: 'luz' },
    espSombra:    { name: 'Espectro', kind: 'espirito', el: 'sombra' },
    dracoGelo:    { name: 'Draco Glacial', kind: 'draco', el: 'gelo', elite: true },
    dracoSombra:  { name: 'Draco Sombrio', kind: 'draco', el: 'sombra', elite: true },
    serpRaio:     { name: 'Serpente Celeste', kind: 'serpente', el: 'raio', elite: true },
    cavLuz:       { name: 'Cavaleiro Solar', kind: 'cavaleiro', el: 'luz', elite: true }
  };
  const ARENA_POOL = ['slimeFogo', 'slimeGelo', 'slimeRaio', 'slimeVento', 'slimeLuz', 'slimeSombra', 'slimeMar', 'slimeAreia', 'loboGelo', 'loboRaio', 'loboBrasa', 'loboSombra', 'chacal', 'golemFogo', 'golemGelo', 'golemVolt', 'golemMusgo', 'espLuz', 'espSombra', 'espGelido', 'espBosque', 'espMar', 'cavSombra', 'dracoGelo', 'dracoSombra', 'serpRaio', 'cavLuz'];

  function enemyStats(id, tier, opts = {}) {
    const d = ENEMIES[id];
    const c = Math.max(1, tier);
    let hp = Math.round(45 + (c - 1) * 34);
    let dmin = 7 + (c - 1) * 2.45, dmax = 10 + (c - 1) * 3.2;
    let speed = 3 + c * 1.4;
    let xp = 18 + c * 11, coins = 10 + c * 6;
    if (d.elite) { hp *= 1.6; dmin *= 1.1; dmax *= 1.1; xp *= 1.8; coins *= 1.8; }
    if (d.boss) { hp *= d.training ? 2.2 : c < 3 ? 2.4 : 3; dmin *= 1.12; dmax *= 1.12; xp *= 3; coins *= 3; }
    if (d.final) { hp *= 1.15; }
    if (opts.hpMul) hp *= opts.hpMul;
    return Object.assign({}, d, { id, tier: c, maxHp: Math.round(hp), hp: Math.round(hp), dmin, dmax, speed, xp: Math.round(xp), coins: Math.round(coins) });
  }

  const XP_NEXT = lv => 30 + lv * 25;

  window.DATA = { ELEMENTS, ELEMENT_BONUS, STATUS, SPELLS, SUPPORT, RAW, eff, crossSpell, POTIONS, WARDROBE, ENEMIES, ARENA_POOL, enemyStats, XP_NEXT };
})();
