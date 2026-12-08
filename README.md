# Lâminas do Firmamento

RPG de ação em 3D, em terceira pessoa, no navegador: um castelo flutuante de 10 andares, cada um com cidade, campos, Labirinto e um chefe. É um jogo original do gênero "preso num MMO de imersão total", com mundo, nomes e personagens próprios.

## Como jogar

Abra `index.html` num navegador com WebGL (ou sirva a pasta com `python3 -m http.server`). Funciona com teclado e mouse, com controle (gamepad) e no celular, com controles de toque. As teclas abaixo são as padrão e podem ser trocadas em **Configurações** (na tela inicial ou em Menu → Sistema).

| Tecla | Ação |
|---|---|
| WASD | Mover (relativo à câmera) |
| Mouse (clique para prender) | Girar a câmera; Esc solta o mouse |
| ← → / roda do mouse | Girar a câmera / aproximar e afastar |
| J / clique esquerdo | Golpe livre (fraco) |
| 1–9 (segurar) | Golpes de espada: pré-movimento, execução assistida, pós-movimento |
| K / clique direito | Aparar (no tempo certo: Aparo Perfeito) |
| Espaço | Rolar |
| Q | Switch com o tanque na luta de chefe |
| T | Travar mira (a câmera acompanha o alvo) |
| G | Faca de arremesso |
| Z / X / C | Poção / Cristal de Cura / Cristal de Teleporte |
| E | Interagir |
| F | Modo foto (câmera de frente, sem HUD) |
| Tab / I | Menu |

### Celular

Joystick à esquerda para andar. Arraste no lado direito para girar a câmera (para cima ou para baixo, zoom); um toque rápido ali dá um golpe livre. Os botões do lado direito servem para golpe, rolar, aparar, travar mira, interagir e Switch. Os golpes de espada ficam na fileira de baixo: segure para carregar. Itens, menu, modo foto e tela cheia ficam à esquerda. Funciona melhor com o celular na horizontal.

### Controle

Analógico esquerdo move, direito gira a câmera. A golpe, B rola, X apara, Y interage, RT (segurar) usa o golpe de espada escolhido com ← →, LB trava a mira, RB faz Switch, LT poção, Start menu. Nas janelas, o direcional move o foco, A confirma e B volta.

### Configurações

Teclas remapeáveis, sensibilidade e inversão da câmera, distância da câmera, tamanho e opacidade dos botões de toque, zona morta e vibração do controle, qualidade gráfica (baixa, média, alta) e volume.

## Sistemas

- **Sem classes.** O personagem é definido pelas skills nos slots (2 no nível 1; +1 nos níveis 6, 12 e 20; depois +1 a cada 10). Proficiência de 0 a 1000, que sobe só com o uso. Remover uma skill do slot zera a proficiência.
- **Só FOR e AGI.** São 3 pontos por nível, sem nível máximo. HP é o único recurso: não há mana.
- **Sem magia e sem arcos.** A cura vem de poções, cristais, Regeneração em Combate e Primeiros Socorros. O único ataque à distância são as facas de arremesso.
- **Golpes de espada** com brilho no pré-movimento, execução automática, pós-movimento vulnerável (+50% de dano recebido) e recarga por golpe. Há também uma composição secreta (Espada + Artes Marciais).
- **Nyra, a guia:** uma companheira que anda com você, ajuda nas lutas, faz curativos quando a vida está baixa e dá dicas conforme a situação (nomeando as teclas, os botões do controle ou os de toque). A seta e a trilha douradas mostram o próximo objetivo. Fale com ela para pedir conselhos; em Configurações → Guia dá para reduzir as dicas ou dispensá-la.
- **Personagem e roupas:** o herói tem modelo próprio em estilo anime. A roupa equipada aparece no corpo: Gibão, Cota Leve, Sobretudo (casaco longo), Peitoral, Manto (com capa) e Véu. Na aba Aparência do menu você troca penteado, cores de cabelo, olhos, roupa e detalhes, com prévia 3D.
- **Lâminas Gêmeas** (Skill Única): com 200 de proficiência em Espada e 10 Aparos Perfeitos, o Arbítrio concede a skill. Coloque-a num slot e equipe uma segunda espada na mão esquerda (menu Itens). Junto com ela vem o Sobretudo da Meia-Noite. Ela dá 5 golpes de duas espadas, até a Ruptura do Firmamento, com 25 golpes.
- **Chefes** com 4 ou 5 barras de HP. Cada barra muda de fase, e a última muda a arma e o padrão. Eles se adaptam a golpes repetidos e o Switch zera essa adaptação. Quem dá o golpe final ganha o bônus de Último Golpe. Os andares 9 e 10 são Anti-Cristal, e o 10 ainda se sela.
- **Arbítrio**, o sistema que governa o mundo: gera missões, reequilibra o chefe a cada nova tentativa, reduz a EXP quando há caça excessiva e faz surgir a Lebre Dourada.
- **Economia:** Ducados, loja, ferraria com aprimoramento +N (cinco parâmetros, chance de falha, teto de tentativas por arma), forja com materiais, durabilidade e reparo, Negociação, culinária e coleta.
- **Social:** cursores coloridos (verde, amarelo, vermelho, laranja), zona segura nas cidades, duelos em 3 modos, Portal de Teletransporte e Monumento dos Caídos.
- **Modos:** Padrão (ao cair, você perde Ducados e durabilidade e volta à estalagem) ou Coroa de Ferro (morte permanente, com o nome gravado no Monumento).

O progresso é salvo no `localStorage` do navegador.

## Estrutura

- `js/data.js`: armas, golpes, skills, itens, andares, inimigos e chefes
- `js/engine.js`: entrada, áudio sintetizado e geração de mapas
- `js/controls.js`: ações configuráveis, configurações salvas, controle (gamepad) e controles de toque
- `js/settings.js`: tela de Configurações
- `js/guide.js`: Nyra, a guia (acompanhante, dicas, objetivo e trilha)
- `js/render3d.js`: mundo 3D (Three.js), modelos cel-shaded, animações e câmera em 3ª pessoa
- `js/vendor/three.min.js`: Three.js r128 (licença MIT em `THREE-LICENSE.txt`)
- `js/game.js`: estado, combate, IA, chefes, duelos e eventos
- `js/hero.js`: modelo do personagem principal, roupas visíveis e prévia 3D
- `js/render.js`: HUD sobre o mundo 3D
- `js/ui.js`: menus, NPCs, lojas, criação de personagem e laço principal
