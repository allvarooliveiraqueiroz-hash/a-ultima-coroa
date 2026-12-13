/* =========================================================
   A ÚLTIMA COROA — HISTÓRIA (12 capítulos)
   Linha: [quem, texto, expressão?, condição?]
   quem: hero | luna | kael | elowen | dorian | bram | malachar | nivea | aurora | '' (narrador) | boss:<inimigo>
   ========================================================= */
(function () {
  'use strict';
  const CH = [
    {
      n: 1, title: 'O Despertar', region: 'vila', goal: 'Defenda a Vila de Aurelin das criaturas da sombra.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'Lumeria. Um reino de céus coloridos, onde a magia corre nos rios e no vento.'],
          ['', 'Há cem anos, a Coroa da Aurora — a joia que mantém a luz do mundo — se partiu em 7 Fragmentos.'],
          ['bram', 'Acordou cedo hoje, {nome}? O céu está estranho... o sol parece mordido por uma sombra.', 'worried'],
          ['hero', 'Eu também senti, Ancião Bram. Minhas mãos estão quentes desde ontem à noite.', 'smile'],
          ['bram', 'Mãos quentes... Não. Não pode ser agora.', 'worried'],
          ['', 'Um uivo corta a vila. Do bosque, olhos vermelhos brilham entre as árvores.'],
          ['bram', 'Criaturas da sombra! Todos para dentro!', 'shout'],
          ['hero', 'Espera... tem alguma coisa acordando dentro de mim!', 'shout'],
          ['', 'Uma luz de {magia} explode das suas mãos. Sua magia despertou.']
        ] },
        { t: 'choice', prompt: 'As criaturas cercam a vila. O que você protege primeiro?', options: [
          { text: 'O poço da vila — sem água ninguém aguenta', set: { c1: 'poco' }, give: { vida: 1 }, lines: [['bram', 'Esperto! O povo vai te agradecer. Tome, uma poção de vida da minha reserva.', 'smile']] },
          { text: 'A casa do Ancião Bram — ele guarda segredos antigos', set: { c1: 'casa' }, give: { mana: 1 }, lines: [['bram', 'Você protegeu meus pergaminhos... e a mim. Tome esta poção de mana.', 'smile']] }
        ] },
        { t: 'battle', enemies: ['slimeSombra'], tier: 1, pre: [['hero', 'Saia da minha vila!', 'determined']] },
        { t: 'talk', lines: [
          ['bram', 'Cuidado! O líder da matilha está vindo!', 'shout'],
          ['boss:fang', 'Grrr... O mestre Eclipse sentiu cheiro de magia nova. Vou levar seu coração para ele!']
        ] },
        { t: 'battle', enemies: ['fang'], tier: 1.3, boss: true },
        { t: 'talk', lines: [
          ['', 'O lobo some em fumaça negra. A vila está a salvo.'],
          ['bram', '{nome}, escute. A sombra no sol é obra de Malachar, o Eclipse.', 'worried'],
          ['bram', 'Ele quer juntar os 7 Fragmentos da Aurora e forjar uma coroa de escuridão. Se conseguir, a luz do mundo se apaga.', 'worried'],
          ['bram', 'Sua magia acordou no mesmo dia em que o sol escureceu. Isso não é coincidência.', 'smile'],
          ['bram', 'Vá até o Santuário da Mestra Elowen, depois do Bosque Sussurrante. Ela vai te ensinar.', 'smile'],
          ['hero', 'Então é isso. Eu vou proteger Lumeria.', 'determined']
        ] }
      ]
    },
    {
      n: 2, title: 'Companheiros de Estrada', region: 'floresta', goal: 'Atravesse o Bosque Sussurrante e encontre o primeiro Fragmento.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Bosque Sussurrante é tão antigo que as árvores falam baixinho quando o vento passa.'],
          ['luna', 'Você também está seguindo o rastro de sombra? Não precisa ter medo. Eu sou Luna, maga do gelo do Norte.', 'smile'],
          ['kael', 'E eu sou Kael. Raio. O mais rápido de Lumeria. Prazer, novato.', 'smirk'],
          ['luna', 'Kael chegou ontem e já perdeu duas lutas para o mesmo esquilo.', 'happy'],
          ['kael', 'Era um esquilo MÁGICO, tá?', 'angry'],
          ['hero', 'Eu sou {nome}. Minha magia é de {magia}. Estou indo ver a Mestra Elowen.', 'smile'],
          ['luna', 'Nós também! Dizem que um dos Fragmentos está escondido neste bosque.', 'smile']
        ] },
        { t: 'choice', prompt: 'Um caminho escuro se divide em dois. Quem vai à frente com você?', options: [
          { text: 'Luna — calma e estratégica', set: { c2: 'luna' }, ally: 'luna', lines: [['luna', 'Fico ao seu lado. Se algo aparecer, eu congelo antes.', 'smile'], ['kael', 'Tá, tá. Eu cuido da retaguarda...', 'sad']] },
          { text: 'Kael — rápido e corajoso', set: { c2: 'kael' }, ally: 'kael', lines: [['kael', 'Finalmente alguém com bom gosto! Vamos nessa!', 'happy'], ['luna', 'Tentem não explodir nenhuma árvore.', 'smile']] }
        ] },
        { t: 'battle', enemies: ['espBosque'], tier: 2, allyFrom: 'c2' },
        { t: 'talk', lines: [
          ['', 'No centro do bosque, uma pedra coberta de musgo se levanta. Dentro do peito dela, algo brilha verde.'],
          ['boss:golemMusgo', 'QUEM... PERTURBA... O FRAGMENTO DO VERDOR?'],
          ['luna', 'Ele está corrompido pela sombra! Precisamos libertá-lo!', 'worried']
        ] },
        { t: 'battle', enemies: ['golemMusgo'], tier: 2.2, boss: true, allyFrom: 'c2' },
        { t: 'talk', lines: [
          ['', 'O golem desaba com calma, como se agradecesse. Um cristal verde flutua até você.'],
          ['luna', 'O Fragmento do Verdor! O primeiro dos sete.', 'happy'],
          ['kael', 'E você nem precisou da minha ajuda. Quase.', 'smirk'],
          ['', 'Ao tocar o Fragmento, você sente sua magia de {magia} criar uma forma nova: uma defesa.']
        ] }
      ]
    },
    {
      n: 3, title: 'A Mestra do Vento', region: 'templo', goal: 'Treine com a Mestra Elowen e aprenda a controlar a mana.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Santuário fica no alto de uma montanha. Colunas brancas, sinos de vento e um céu que parece perto.'],
          ['elowen', 'Então vocês chegaram. Três jovens, três magias... e um Fragmento no bolso. Nada mal.', 'smile'],
          ['dorian', 'Mais aprendizes, mestra? Oi! Eu sou Dorian, magia de terra. Bem-vindos!', 'happy'],
          ['elowen', 'Dorian é meu aprendiz há cinco anos. Ele vai ajudar no treino de vocês.', 'smile'],
          ['elowen', '{nome}, sua magia é forte, mas você gasta mana como quem joga água no deserto.', 'smile'],
          ['elowen', 'Magia não é só atacar. É respirar, concentrar, escolher a hora certa.', 'smile']
        ] },
        { t: 'choice', prompt: 'Como você quer treinar hoje?', options: [
          { text: 'Meditar com a Mestra Elowen', set: { c3: 'meditar' }, give: { mana: 2 }, lines: [['elowen', 'Ótima escolha. Sinta a mana como um rio, não como um balde. Leve estas poções.', 'smile']] },
          { text: 'Treinar golpes com Dorian', set: { c3: 'dorian' }, give: { vida: 2 }, lines: [['dorian', 'Haha! Você bate forte! Tome, poções para os machucados. Eu... sempre ajudo os amigos.', 'smirk']] }
        ] },
        { t: 'talk', lines: [
          ['elowen', 'Agora, mostre o que aprendeu. Lute comigo. Não se preocupe — é só um treino.', 'determined'],
          ['kael', 'Ninguém NUNCA acertou a mestra...', 'worried']
        ] },
        { t: 'battle', enemies: ['elowen'], tier: 3, boss: true, training: true },
        { t: 'talk', lines: [
          ['elowen', 'Impressionante. Você usou o CONCENTRAR na hora certa. Agora ele vai recuperar ainda mais mana.', 'happy'],
          ['elowen', 'Os próximos Fragmentos estão em três regiões: o Vulcão Ignis, o Lago Congelado e a Montanha dos Trovões.', 'smile'],
          ['dorian', 'Que pena que eu preciso ficar cuidando do Santuário... Boa sorte, amigos!', 'smile'],
          ['', 'Por um segundo, os olhos de Dorian brilham roxos. Ninguém percebe.']
        ] }
      ]
    },
    {
      n: 4, title: 'O Coração do Vulcão', region: 'vulcao', goal: 'Encontre o Fragmento Carmesim no Vulcão Ignis.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Vulcão Ignis cospe brasas no céu vermelho. O chão é quente até através das botas.'],
          ['kael', 'Que calor... meu cabelo vai derreter.', 'sad'],
          ['luna', 'Eu faço um ventinho gelado. Só um pouco, para não gastar mana.', 'smile'],
          ['hero', 'O Fragmento está lá em cima. Dá para sentir ele pulsando.', 'determined']
        ] },
        { t: 'choice', prompt: 'Dois caminhos sobem o vulcão. Qual você escolhe?', options: [
          { text: 'A trilha de lava — mais rápida e perigosa', set: { c4: 'lava' }, ally: 'kael', give: { coins: 80 }, lines: [['kael', 'Rápido? Então é comigo! Achei moedas derretidas no caminho, haha.', 'happy']] },
          { text: 'As cavernas de cristal — mais longas e seguras', set: { c4: 'caverna' }, ally: 'luna', give: { vida: 1, mana: 1 }, lines: [['luna', 'Achei poções esquecidas por outros viajantes. Vamos com cuidado.', 'smile']] }
        ] },
        { t: 'battle', enemies: ['slimeMagma'], tier: 4, allyFrom: 'c4' },
        { t: 'battle', enemies: ['loboBrasa'], tier: 4.3, allyFrom: 'c4' },
        { t: 'talk', lines: [
          ['', 'Na cratera, uma fera de escamas vermelhas dorme enrolada num cristal carmesim.'],
          ['boss:ignarok', 'Cheiro de magia jovem... O Eclipse prometeu que eu poderia queimar o mundo. Vocês são o aperitivo.'],
          ['hero', 'Esse Fragmento não é seu. Eu vou levá-lo!', 'determined']
        ] },
        { t: 'battle', enemies: ['ignarok'], tier: 4.6, boss: true, allyFrom: 'c4' },
        { t: 'talk', lines: [
          ['', 'Ignarok cai e o Fragmento Carmesim flutua até você, quente como um coração.'],
          ['luna', 'Dois Fragmentos! Estamos conseguindo!', 'happy'],
          ['', 'A energia do vulcão entra no seu corpo. Uma magia forte de {magia} desperta.']
        ] }
      ]
    },
    {
      n: 5, title: 'O Lago que Não Derrete', region: 'gelo', goal: 'Enfrente a Rainha Nívea no Lago Congelado.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Lago Congelado não derrete há mil anos. No céu, faixas de aurora dançam em verde e roxo.'],
          ['luna', 'Este é o lugar de onde minha família veio. Dizem que a Rainha Nívea congelou o próprio coração para guardar um Fragmento.', 'worried'],
          ['nivea', 'Quem ousa pisar no meu lago? Ah... uma filha do Norte. E estranhos.', 'angry'],
          ['nivea', 'Muitos vieram pelo Fragmento Glacial. Todos viraram estátuas de gelo.', 'angry']
        ] },
        { t: 'choice', prompt: 'A Rainha Nívea encara você. O que você diz?', options: [
          { text: '"Queremos proteger o mundo do Eclipse. Nos ajude."', set: { c5: 'pedir' }, lines: [['nivea', 'Palavras bonitas. Mas palavras não derretem gelo. Prove com magia.', 'smirk'], ['luna', 'Ela está testando a gente!', 'smile']] },
          { text: '"Então vamos lutar com honra."', set: { c5: 'honra' }, give: { coins: 60 }, lines: [['nivea', 'Honra... Faz séculos que não ouço essa palavra. Muito bem.', 'smile']] }
        ] },
        { t: 'talk', lines: [
          ['luna', 'Antes da luta, {nome}... deixa eu te ensinar uma magia do meu povo.', 'smile'],
          ['luna', 'Não importa o seu elemento. O frio do Norte vai te ouvir se você pedir com o coração.', 'smile'],
          ['', 'Luna segura suas mãos. Um frio gentil corre pelos seus dedos. Você aprendeu uma magia nova!'],
          ['', 'LEARN_CROSS']
        ] },
        { t: 'battle', enemies: ['espGelido'], tier: 5, ally: 'luna' },
        { t: 'battle', enemies: ['nivea'], tier: 5.4, boss: true, ally: 'luna', pre: [['nivea', 'Mostrem que merecem a luz!', 'angry']] },
        { t: 'talk', lines: [
          ['nivea', 'Há tanto tempo eu esperava alguém forte o bastante... Meu coração voltou a bater.', 'sad'],
          ['nivea', 'Leve o Fragmento Glacial. E cuidado: a sombra já está entre vocês. Mais perto do que pensam.', 'worried'],
          ['luna', 'Entre nós? O que ela quis dizer?', 'worried']
        ] }
      ]
    },
    {
      n: 6, title: 'A Montanha dos Trovões', region: 'raio', goal: 'Suba a Montanha dos Trovões com Kael.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'Na Montanha dos Trovões chove relâmpago. O ar cheira a metal e tempestade.'],
          ['kael', 'Eu nasci aqui. Minha vila foi destruída pelo dragão Voltaris quando eu era criança.', 'sad'],
          ['kael', 'Foi por isso que eu fiquei rápido. Eu precisava correr.', 'sad'],
          ['hero', 'Agora você não precisa correr. A gente enfrenta ele junto.', 'determined']
        ] },
        { t: 'choice', prompt: 'Kael está tremendo. O que você faz?', options: [
          { text: 'Ficar do lado dele e dizer que confia nele', set: { c6: 'confia' }, give: { mana: 2 }, lines: [['kael', '...Valeu. De verdade. Toma, minhas poções de mana. Você vai precisar mais que eu.', 'smile']] },
          { text: 'Provocar: "O mais rápido de Lumeria está com medo?"', set: { c6: 'provoca' }, give: { coins: 100 }, lines: [['kael', 'MEDO? Eu? Ha! Aposto 100 moedas que derrubo mais inimigos que você!', 'angry'], ['', 'Kael perde a aposta antes mesmo de começar e te paga, rindo.']] }
        ] },
        { t: 'talk', lines: [
          ['kael', 'Antes de subir... aprende isso. É o golpe que meu pai me ensinou.', 'determined'],
          ['', 'Faíscas pulam das mãos de Kael para as suas. Você aprendeu uma magia nova!'],
          ['', 'LEARN_CROSS']
        ] },
        { t: 'battle', enemies: ['golemVolt'], tier: 6, ally: 'kael' },
        { t: 'battle', enemies: ['espTrovao'], tier: 6.2, ally: 'kael' },
        { t: 'talk', lines: [
          ['boss:voltaris', 'O menino que fugiu voltou... e trouxe amigos. Vou transformar vocês em cinzas elétricas.'],
          ['kael', 'Hoje eu não fujo, Voltaris!', 'shout']
        ] },
        { t: 'battle', enemies: ['voltaris'], tier: 6.6, boss: true, ally: 'kael' },
        { t: 'talk', lines: [
          ['', 'O dragão cai e o céu se abre. Pela primeira vez em anos, o sol aparece na montanha.'],
          ['kael', 'Conseguimos... Pai, eu consegui.', 'happy'],
          ['luna', 'Quatro Fragmentos. Vamos voltar ao Santuário. A Mestra Elowen precisa saber.', 'smile']
        ] }
      ]
    },
    {
      n: 7, title: 'A Traição', region: 'templo', goal: 'Descubra o que aconteceu no Santuário.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Santuário está em silêncio. Os sinos de vento não tocam.'],
          ['elowen', '{nome}... cuidado... foi... Dorian...', 'sad'],
          ['dorian', 'Ah, chegaram. E trouxeram os quatro Fragmentos. Que gentileza.', 'smirk'],
          ['luna', 'Dorian?! Por quê?!', 'shout'],
          ['dorian', 'Cinco anos varrendo chão e ouvindo "respire, concentre". O Eclipse me deu poder de verdade em uma noite.', 'angry'],
          ['', 'Uma magia de sombra arranca os Fragmentos da sua bolsa. Um corvo negro leva um deles para o céu.'],
          ['dorian', 'Um já está a caminho do mestre. Os outros três... vou levar pessoalmente.', 'smirk']
        ] },
        { t: 'choice', prompt: 'Dorian era seu amigo. O que você faz?', options: [
          { text: 'Tentar convencê-lo a voltar', set: { c7: 'convencer' }, ally: 'luna', lines: [['hero', 'Dorian, ainda dá tempo. A gente era amigo!', 'sad'], ['dorian', 'Amigos? Eu sempre fui o que sobra. Chega de conversa.', 'angry'], ['luna', 'Eu luto com você, {nome}.', 'determined']] },
          { text: 'Atacar antes que ele fuja', set: { c7: 'atacar' }, ally: 'kael', lines: [['hero', 'Você machucou a Mestra. Agora acabou!', 'angry'], ['kael', 'Isso! Eu vou junto!', 'shout']] }
        ] },
        { t: 'battle', enemies: ['dorian'], tier: 7, boss: true, allyFrom: 'c7' },
        { t: 'talk', lines: [
          ['dorian', 'Impossível... A sombra do mestre... era para ser... invencível...', 'sad'],
          ['', 'Dorian desaparece numa fumaça roxa. Três Fragmentos caem no chão.'],
          ['', 'Mas algo ficou: um pedaço da magia de sombra dele entra em você. Você pode usá-la para o bem.'],
          ['', 'LEARN_CROSS'],
          ['elowen', 'Vocês salvaram três Fragmentos. Malachar tem um. Faltam três no mundo.', 'sad'],
          ['elowen', 'Dois estão no Deserto de Âmbar e no Mar de Safira. O último... nem eu sei onde está.', 'worried'],
          ['kael', 'Então a gente busca os dois. E depois tomamos o quarto de volta.', 'determined']
        ] }
      ]
    },
    {
      n: 8, title: 'Areias de Âmbar', region: 'deserto', goal: 'Encontre o Fragmento escondido no Deserto de Âmbar.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Deserto de Âmbar brilha como ouro derretido. Ventos de areia apagam pegadas em segundos.'],
          ['luna', 'Eu odeio calor. Odeio. Odeio muito.', 'sad'],
          ['kael', 'Olha pelo lado bom: aqui ninguém escorrega no gelo.', 'smirk'],
          ['hero', 'A areia está vibrando... tem algo enorme embaixo de nós.', 'worried']
        ] },
        { t: 'choice', prompt: 'Uma tempestade de areia se aproxima. O que fazer?', options: [
          { text: 'Abrigar-se nas ruínas antigas', set: { c8: 'ruinas' }, ally: 'luna', give: { antidoto: 2 }, lines: [['luna', 'Achei antídotos num baú antigo! E inscrições sobre a serpente.', 'happy']] },
          { text: 'Atravessar a tempestade correndo', set: { c8: 'correr' }, ally: 'kael', give: { coins: 120 }, lines: [['kael', 'Isso é que é viagem! E olha quanta moeda enterrada!', 'happy']] }
        ] },
        { t: 'battle', enemies: ['chacal'], tier: 8, allyFrom: 'c8' },
        { t: 'battle', enemies: ['slimeAreia'], tier: 8.2, allyFrom: 'c8' },
        { t: 'talk', lines: [
          ['', 'As dunas explodem. Uma serpente gigante de pedra e areia ergue a cabeça até o céu.'],
          ['boss:serpDunas', 'SSSSS... O Fragmento de Âmbar é meu ninho. Ninguém tira meu ovo de ouro!'],
          ['kael', 'Ela tem duas camadas de pele! Cuidado quando ela trocar de forma!', 'worried']
        ] },
        { t: 'battle', enemies: ['serpDunas'], tier: 8.6, boss: true, allyFrom: 'c8' },
        { t: 'talk', lines: [
          ['', 'A serpente se desfaz em areia. No centro, um Fragmento cor de mel brilha.'],
          ['luna', 'Fragmento de Âmbar! Quatro com a gente.', 'happy'],
          ['', 'A força do deserto se espalha pela sua magia: agora ela atinge uma área enorme.']
        ] }
      ]
    },
    {
      n: 9, title: 'O Mar de Safira', region: 'mar', goal: 'Mergulhe no Mar de Safira e enfrente o Leviatã.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Mar de Safira é tão azul que parece um céu de cabeça para baixo.'],
          ['elowen', 'Eu vim ajudar. Meu corpo ainda dói, mas minha magia de vento vai levar o barco.', 'smile'],
          ['elowen', 'O Leviatã guarda o sexto Fragmento. Ele não é mau... está apenas com medo.', 'worried'],
          ['hero', 'Com medo de quê?', 'worried'],
          ['elowen', 'Da sombra que cresce no fundo do mar. A mesma do Eclipse.', 'worried']
        ] },
        { t: 'choice', prompt: 'O barco balança. Quem fica com você na proa?', options: [
          { text: 'Luna — o gelo vai segurar as ondas', set: { c9: 'luna' }, ally: 'luna', lines: [['luna', 'Eu congelo as ondas, você ataca. Combinado?', 'determined']] },
          { text: 'Kael — o raio é forte contra a água', set: { c9: 'kael' }, ally: 'kael', lines: [['kael', 'Água conduz eletricidade. Isso vai ser LINDO.', 'happy']] }
        ] },
        { t: 'battle', enemies: ['slimeMar'], tier: 9, allyFrom: 'c9' },
        { t: 'battle', enemies: ['espMar'], tier: 9.2, allyFrom: 'c9' },
        { t: 'talk', lines: [
          ['boss:leviata', 'Vão embora! A sombra prometeu que, se eu entregasse o Fragmento, ela me deixaria em paz!'],
          ['hero', 'A sombra mente! Deixa a gente te proteger!', 'determined'],
          ['boss:leviata', 'NINGUÉM ME PROTEGE! ...EU ME PROTEJO SOZINHO!']
        ] },
        { t: 'battle', enemies: ['leviata'], tier: 9.6, boss: true, allyFrom: 'c9' },
        { t: 'talk', lines: [
          ['', 'O Leviatã para. Seus olhos voltam a ser azuis e calmos.'],
          ['boss:leviata', 'Você... não me odiou. Leve o Fragmento de Safira. E leve também a bênção do mar.'],
          ['', 'Uma água morna e brilhante envolve você. Você aprendeu uma magia de cura!'],
          ['elowen', 'Cinco Fragmentos conosco. Malachar tem um. E o sétimo continua escondido...', 'worried']
        ] }
      ]
    },
    {
      n: 10, title: 'Lumeria em Chamas', region: 'cidade', goal: 'Defenda a Capital Lumeria — sozinho.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'Ao voltar, vocês veem fumaça no horizonte. A Capital Lumeria está sob ataque.'],
          ['elowen', 'Um exército do Eclipse! Luna, proteja o povo na praça. Kael, venha comigo fechar os portões!', 'shout'],
          ['luna', 'E {nome}?', 'worried'],
          ['elowen', '{nome} vai para o centro. Segurar a linha de frente.', 'determined'],
          ['kael', 'Sozinho?! Isso é loucura!', 'shout'],
          ['hero', 'Vai dar certo. Confiem em mim.', 'determined']
        ] },
        { t: 'choice', prompt: 'Antes de ir, você...', options: [
          { text: 'Pede para Luna cuidar das crianças da vila', set: { c10: 'criancas' }, give: { vida: 2 }, lines: [['luna', 'Eu prometo. Volta vivo, tá? Leve estas.', 'sad']] },
          { text: 'Faz Kael prometer que fecha os portões a tempo', set: { c10: 'portoes' }, give: { mana: 2 }, lines: [['kael', 'Prometo. Mais rápido que nunca. Leve minhas poções.', 'determined']] }
        ] },
        { t: 'battle', enemies: ['cavSombra'], tier: 10, pre: [['', 'Sem pausa para descansar: três ondas de inimigos!']], chain: true },
        { t: 'battle', enemies: ['loboEclipse'], tier: 10.2, chain: true },
        { t: 'talk', lines: [
          ['boss:umbra', 'Um único mago contra o meu exército? Malachar vai rir muito quando eu levar sua cabeça.'],
          ['hero', 'Ninguém mais vai se machucar hoje!', 'shout']
        ] },
        { t: 'battle', enemies: ['umbra'], tier: 10.5, boss: true },
        { t: 'talk', lines: [
          ['', 'O General Umbra cai. O exército de sombras se desfaz no vento.'],
          ['luna', '{nome}! Você conseguiu! Você salvou todo mundo!', 'happy'],
          ['kael', 'Ok... você é oficialmente mais legal que eu. Só hoje.', 'smile'],
          ['', 'No meio da batalha, algo dentro de você se abriu. Uma magia suprema acordou — ainda incompleta.']
        ] }
      ]
    },
    {
      n: 11, title: 'A Origem', region: 'templo', goal: 'Descubra a verdade sobre a sua magia no Santuário da Aurora.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'Os cinco Fragmentos começam a brilhar juntos, apontando para o Santuário da Aurora, acima das nuvens.'],
          ['aurora', 'Finalmente. Eu esperei por você por cem anos, {nome}.', 'smile'],
          ['hero', 'Quem é você?', 'worried'],
          ['aurora', 'Sou o espírito da Coroa. Quando ela se partiu, o sétimo Fragmento não caiu no mundo...', 'smile'],
          ['aurora', '...ele procurou um coração para se esconder. O seu.', 'smile'],
          ['luna', 'Então a magia de {nome}...', 'worried'],
          ['aurora', 'É a luz da Aurora vestida de {magia}. É por isso que o Eclipse te quer.', 'smile']
        ] },
        { t: 'choice', prompt: 'Saber disso muda tudo. Como você se sente?', options: [
          { text: '"Então eu nasci para proteger esta luz."', set: { c11: 'proteger' }, give: { vida: 1, mana: 1 }, lines: [['aurora', 'Não nasceu para isso. Você ESCOLHEU isso. É diferente — e mais forte.', 'happy']] },
          { text: '"Eu não pedi por isso... mas não vou fugir."', set: { c11: 'medo' }, give: { coins: 150 }, lines: [['aurora', 'Medo e coragem andam juntos. Quem não tem medo não precisa de coragem.', 'smile']] }
        ] },
        { t: 'talk', lines: [
          ['aurora', 'Para despertar a magia suprema completa, você precisa vencer o guardião que eu deixei aqui.', 'determined'],
          ['aurora', 'Ele é feito da luz mais pura. Não segure nada.', 'determined']
        ] },
        { t: 'battle', enemies: ['guardiao'], tier: 11, boss: true },
        { t: 'talk', lines: [
          ['', 'O guardião se desfaz em mil estrelas que entram em você. Sua magia suprema está completa.'],
          ['aurora', 'Agora vá. Malachar espera no Castelo do Eclipse com o último Fragmento.', 'determined'],
          ['elowen', 'Todos nós vamos com você. Até o fim.', 'determined']
        ] }
      ]
    },
    {
      n: 12, title: 'A Última Coroa', region: 'castelo', goal: 'Derrote Malachar, o Eclipse, e salve a luz do mundo.',
      scenes: [
        { t: 'talk', lines: [
          ['', 'O Castelo do Eclipse flutua sobre um mar de nuvens negras. A lua aqui é vermelha.'],
          ['kael', 'Lugar simpático. Bem decorado. Só falta a placa de "boas-vindas".', 'smirk'],
          ['luna', 'Kael, agora não.', 'worried'],
          ['dorian', 'Esperem...! Eu... vim ajudar. O Eclipse me usou e me jogou fora.', 'sad'],
          ['dorian', 'A sala do trono fica no alto. Os guardas são fortes. Eu abro o caminho pelos fundos.', 'sad']
        ] },
        { t: 'choice', prompt: 'Dorian quer ajudar. Você confia nele?', options: [
          { text: 'Dar uma segunda chance', set: { c12: 'perdoar' }, give: { vida: 2, mana: 2 }, lines: [['dorian', '...Obrigado. Eu não mereço. Peguem estas poções — roubei do estoque do Eclipse.', 'smile'], ['elowen', 'Isso, meu aprendiz. Ainda há luz em você.', 'smile']] },
          { text: 'Não confiar, mas deixar ele ir', set: { c12: 'desconfiar' }, give: { coins: 200 }, lines: [['dorian', 'Eu entendo. Fiquem com as moedas do tesouro dele, pelo menos.', 'sad']] }
        ] },
        { t: 'battle', enemies: ['cavSombra'], tier: 12, ally: 'luna' },
        { t: 'talk', lines: [
          ['', 'Na sala do trono, um homem de cabelos negros e olhos vermelhos segura o Fragmento roubado.'],
          ['malachar', 'Ah, a última peça chegou andando até mim. Que conveniente.', 'smirk'],
          ['malachar', 'Cem anos eu esperei. A luz só traz dor, criança. Na escuridão, ninguém chora sem ser visto.', 'smirk'],
          ['hero', 'Na escuridão, ninguém vê ninguém. Nem quem precisa de ajuda. Eu vou te parar!', 'shout']
        ] },
        { t: 'battle', enemies: ['malachar'], tier: 12, boss: true, ally: 'kael' },
        { t: 'talk', lines: [
          ['malachar', 'Hah... haha... Você acha que acabou? Eu SOU o Eclipse!', 'angry'],
          ['', 'Malachar absorve o Fragmento. Seu corpo se desfaz e vira um sol negro com um olho vermelho.'],
          ['boss:eclipse', 'AGORA EU SOU A NOITE SEM FIM.'],
          ['aurora', '{nome}! Use tudo! A luz de todos está com você!', 'shout']
        ] },
        { t: 'battle', enemies: ['eclipse'], tier: 12.6, boss: true, ally: 'luna', final: true },
        { t: 'talk', lines: [
          ['', 'O sol negro racha. Luz dourada escapa por todas as fendas. O Eclipse grita e some.'],
          ['', 'Os 7 Fragmentos flutuam ao seu redor. A Coroa da Aurora pode ser forjada de novo.']
        ] },
        { t: 'choice', prompt: 'A Última Coroa está nas suas mãos. O que você faz?', options: [
          { text: 'Restaurar a Coroa e devolver a luz ao mundo', set: { fim: 'restaurar' }, lines: [
            ['', 'Você ergue a Coroa. Um amanhecer de mil cores se espalha por Lumeria.'],
            ['aurora', 'A luz volta para casa. E você continua sendo você — com sua própria magia.', 'happy']
          ] },
          { text: 'Dividir a luz entre todos os magos de Lumeria', set: { fim: 'dividir' }, lines: [
            ['', 'Você abre as mãos. A Coroa vira milhões de faíscas que caem como chuva sobre o reino.'],
            ['aurora', 'Ninguém nunca mais vai poder roubá-la. Agora a luz é de todos.', 'happy']
          ] }
        ] },
        { t: 'talk', lines: [
          ['luna', 'Acabou... acabou mesmo!', 'happy'],
          ['kael', 'Eu sempre soube que a gente ia vencer. Sempre.', 'smirk'],
          ['luna', 'Você chorou na montanha.', 'smile'],
          ['kael', 'Era chuva de raio!', 'angry'],
          ['elowen', '{nome}, a partir de hoje você é Mestre da Aurora. A Arena das Estrelas está aberta para você.', 'happy'],
          ['dorian', 'Obrigado... por não desistir de ninguém.', 'smile', 'c12=perdoar'],
          ['', 'FIM — mas a sua magia continua crescendo. Treine na Arena e fique ainda mais forte!']
        ] }
      ]
    }
  ];

  // recompensas por capítulo (magias do elemento principal calculadas no jogo)
  const REWARDS = {
    1: { coins: 60, text: '1ª magia de ataque dominada' },
    2: { coins: 90, text: 'Magia de defesa do elemento' },
    3: { coins: 110, text: 'Concentrar melhorado' },
    4: { coins: 140, text: 'Magia forte da região' },
    5: { coins: 160, text: 'Magia de outro elemento (Luna)' },
    6: { coins: 180, text: 'Magia de outro elemento (Kael)' },
    7: { coins: 200, text: 'Magia roubada da sombra' },
    8: { coins: 230, text: 'Magia em área' },
    9: { coins: 260, text: 'Magia de cura' },
    10: { coins: 300, text: 'Magia suprema (1ª forma)' },
    11: { coins: 340, text: 'Magia suprema completa' },
    12: { coins: 500, text: 'Título de Mestre da Aurora + Arena liberada' }
  };

  window.STORY = { CHAPTERS: CH, REWARDS };
})();
