# A Última Coroa: O Trono de Cinzas — brief

**Uma frase:** RPG de ação em mundo aberto com arte vetorial estilo anime (cel-shading), onde você parte de plebeu, conquista 15 cidades de 5 casas rivais e derrota o Rei Cinzento para se tornar o último rei.

- **Jogador:** um herói (Guerreiro, Arqueiro, Mago, Assassino ou Paladino) com 4 habilidades de rank 1–5 e 3 talentos; companheiro lobo após a missão do lobo.
- **Loop:** explorar o mundo (6 regiões, névoa de guerra) → acampamentos, cavernas, ruínas, santuários → missões (patrulha, defesa, ataque, infiltração, trono) → conquistar cidades, recrutar exército, melhorar o reino → resistir à coalizão e à Maré Cinzenta → Cidadela.
- **Combate:** ataques telegrafados, rolamento com i-frames, efeitos de status, elites com afixos, chefes com 3 fases.
- **Arena das Eras:** modo de ondas infinitas em 5 eras, com bênçãos e recorde salvo.
- **Dificuldade:** Normal / Difícil / Lenda; ajustes em config.js.
- **Controles:** WASD mover, J/clique atacar, Espaço rolar, 1–4 habilidades, R poder do rei, F poção, E interagir, M mapa, C herói, H habilidades. Toque: joystick e botões.

## v4 — heroína, história e quadro de guerra
- Heroína da sua casa (Sigrid, Aurelia, Ignia, Nerys, Lyra) entra após o lobo, luta ao seu lado com golpe especial a cada 11s, cai e levanta como o lobo.
- História em 9 capítulos com objetivo na tela (★), recompensas e seta guia (vermelha para vila atacada, dourada para a missão).
- Quadro de Guerra no Mapa: viagem rápida para suas cidades, "Defender já" e portão de cidades inimigas vizinhas.
- Visual: herói/heroína, cabelo espetado ou rabo de cavalo, cachecol vermelho animado, faixa ninja.
- Lobo: ataca o mesmo alvo que você, mais forte, se cura fora de combate.

## v5 — sete casas, animais e estilo Assino Guerreiro
- Duas casas novas: **Umbra** (Casa do Corvo Sombrio, clã ninja das florestas rubras, castelos-pagode, pétalas caindo) e **Rochedo** (Casa do Urso de Pedra, montanhas do noroeste). 21 cidades.
- Cada casa tem seu animal, que vira seu companheiro: lobo de gelo, leão, **dragão**, serpente do mar, cervo, corvo gigante, urso. Cada um com habilidade própria no nível 5.
- Estilo **Assino Guerreiro** (padrão): armadura escura com detalhes rubros, cachecol vermelho cobrindo a boca, olhos vermelhos, cabelo espetado, katana. Opção "Clássico".
- Heroínas novas: Akane (Umbra) e Hilda (Rochedo); todas as heroínas no estilo ninja com a cor da casa.
- Saves antigos são migrados.

## v6 — Guarda-roupa (figurinos)
- Guarda-roupa abre na criação do personagem, em Herói → Guarda-roupa e no menu de pausa.
- 8 figurinos prontos (Assino Rubro, Samurai Branco, Sombra da Noite, Cavaleiro Real, Rei Dourado, Caçador da Mata, Lâmina de Gelo, Dragão de Fogo).
- Peça por peça: cabeça (faixa, capuz, elmo, chapéu, coroa, nada), máscara, capa, cachecol, arma (classes corpo a corpo), escudo, e cores de roupa, calça, botas, detalhes, cachecol, capa, faixa, capuz, máscara e olhos.
- Corpo e cabelo podem ser trocados a qualquer momento; até 6 figurinos próprios guardados no aparelho.
- O figurino fica no save (S.outfit) e a cor dos detalhes muda a cor do golpe.

## v7 — Visual 16-bit, heróis caprichados, Perseguição e Fuga
- Heróis no estilo Assino Guerreiro com armadura própria por classe: guerreiro e paladino com ombreiras grandes (dourado no paladino), arqueiro em verde com aljava, mago com manto e runa que brilha, assassino em preto.
- Rosto à mostra: olhos vermelhos de anime com brilho e sobrancelhas decididas; cachecol cobre só a boca; joelheiras, faixas nas botas e luvas.
- Contorno seletivo 16-bit (cada borda num tom escuro da cor vizinha).
- Ataques: corte em meia-lua grossa com núcleo branco, raios no golpe final, faíscas no impacto, rastro de sombras do herói ao correr, rolar e atacar, pétalas rubras.
- HUD com retrato do herói em moldura dourada e nível.
- Perseguição (cidade sua): alcance o espião antes que ele fuja pela estrada e derrote-o. Capangas tentam segurar você.
- Fuga (cidade inimiga): roube os segredos e corra até o portal rubro antes que a horda te cerque. Barra de tempo e seta guia.

## v8 — Personagens do zero + mapa ilustrado
- Todos os personagens refeitos do zero em um gerador HD novo (`src/02-gfxhd.js`): heróis estilo ninja anime (cabelo espetado, olhos vermelhos, cachecol vermelho, armadura por classe), heróis clássicos (elmo, capuz, chapéu de mago), soldados, reis e NPCs convertidos.
- Armas redesenhadas: katana, espada, adaga, arco, cajado, martelo, lança, machado, clava, tocha.
- Mapa do continente refeito como mapa ilustrado (`src/09-mapart.js`): mar em degradê com ondas, costa contornada, montanhas e florestas em ícones 16-bit, estradas pontilhadas, castelos com bandeira da casa, nomes de reinos, névoa em pergaminho, rosa dos ventos e moldura dourada.
- Testado: campanhas completas (assassino casa 3, paladino casa 5) vencidas sem erros.

## v9 — Roupa própria por classe, mapa interativo e controles do PC
- Estilo anime: cada classe tem roupa, cor, olhos e arma próprios. Guerreiro = herói da foto (cachecol vermelho, armadura escura, katana); Arqueiro = patrulheiro verde com manto, aljava e arco; Mago = manto azul com runas, mangas largas, gola dourada e cajado; Assassino = sombra encapuzada com máscara, cachecol roxo e duas adagas; Paladino = armadura branca e dourada, capa azul, martelo e escudo. Os golpes usam a cor da classe.
- Mapa: zoom (roda do mouse ou +/−), arrastar, botões "Eu" e "Tudo", dica ao passar o mouse (dono, nível, ataque), legenda e janela maior.
- Controles do PC: tela "Controles (teclas)" na tela inicial e na pausa; clique numa ação e aperte a tecla nova (troca se já estiver em uso), "Voltar ao padrão". Salvo no navegador; a barra de habilidades mostra as teclas escolhidas.
- Testado: campanhas completas (arqueiro casa 4, assassino casa 2) vencidas sem erros; teclas trocadas funcionam.

## v10 — Personagens chibi anime do zero
- Novo gerador `src/02-gfxz-chibi.js` (substitui o HD em todo o jogo): cabeça grande (~40% da altura), cabelo volumoso arredondado com mechas, franja em pontas e anel de brilho, olhos grandes de anime (cílio grosso, íris em degradê, dois brilhos), corpo pequeno e pernas mais longas.
- Mantém a roupa de cada classe (guerreiro da foto, arqueiro verde, mago azul, assassino encapuzado, paladino branco e dourado), heroína com cílios e blush, soldados/reis/NPCs também em chibi.
- Retrato do HUD recortado para o rosto chibi.
- Testado: campanhas completas (guerreiro casa 1, mago casa 5) vencidas sem erros.

## v11 — Lendas: o jogo inteiro em arte vetorial
- Tudo do jogo original foi mantido (mundo aberto, 21 cidades e conquista, missões de patrulha, defesa, ataque, infiltração, perseguição, fuga e trono, 9 capítulos, heroína, animais de cada casa, exército e melhorias do reino, coalizão, Maré Cinzenta, Cidadela, Arena das Eras, dificuldades, 4 habilidades com rank 1–5 e talentos, efeitos, elites, chefes de 3 fases, guarda-roupa, teclas configuráveis, mapa com zoom e minimapa).
- A arte passou a ser a do "A Última Coroa: Lendas": personagens, feras, árvores, casas, castelos com o brasão da casa dona, estandartes, baús, santuários, tochas e fogueiras com chama animada, todos desenhados em vetor com contorno e sombra cel.
- O chão é pintado em blocos vetoriais: bordas orgânicas entre terrenos, tufos de grama, flores, pedras do calçamento, tábuas, espuma na costa, brilho correndo na água e lava pulsando; paredes e montanhas com face em 3/4.
- Câmera suave (sem tremor de pixel); a escala da tela não é mais inteira.
- Interface no estilo Lendas: fonte serifada do sistema, botões e caixas arredondados; retratos, cartões de classe e o guarda-roupa usam as figuras vetoriais.
- Funciona offline (as fontes do Google foram removidas).
