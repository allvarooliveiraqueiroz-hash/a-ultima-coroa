# A Última Coroa

RPG de ação em navegador: um castelo flutuante de 10 andares, cada um com cidade, campos, Labirinto e um chefe. É um jogo original do gênero "preso num MMO de imersão total", com mundo, nomes e personagens próprios.

## Como jogar

Abra `index.html` num navegador (ou sirva a pasta com `python3 -m http.server`). Precisa de teclado e mouse.

| Tecla | Ação |
|---|---|
| WASD / setas | Mover |
| Mouse | Mirar |
| J / clique esquerdo | Golpe livre (fraco) |
| 1–7 (segurar) | Golpes de espada: pré-movimento, execução assistida, pós-movimento |
| K / clique direito | Aparar (no tempo certo: Aparo Perfeito) |
| Espaço | Rolar |
| Q | Switch com o tanque na luta de chefe |
| T | Travar mira |
| G | Faca de arremesso |
| Z / X / C | Poção / Cristal de Cura / Cristal de Teleporte |
| E | Interagir |
| Tab / I | Menu |

## Sistemas

- **Sem classes.** O personagem é definido pelas skills nos slots (2 no nível 1; +1 nos níveis 6, 12 e 20; depois +1 a cada 10). Proficiência de 0 a 1000, que sobe só com o uso. Remover uma skill do slot zera a proficiência.
- **Só FOR e AGI.** São 3 pontos por nível, sem nível máximo. HP é o único recurso: não há mana.
- **Sem magia e sem arcos.** A cura vem de poções, cristais, Regeneração em Combate e Primeiros Socorros. O único ataque à distância são as facas de arremesso.
- **Golpes de espada** com brilho no pré-movimento, execução automática, pós-movimento vulnerável (+50% de dano recebido) e recarga por golpe. Há também uma composição secreta (Espada + Artes Marciais).
- **Chefes** com 4 ou 5 barras de HP. Cada barra muda de fase, e a última muda a arma e o padrão. Eles se adaptam a golpes repetidos e o Switch zera essa adaptação. Quem dá o golpe final ganha o bônus de Último Golpe. Os andares 9 e 10 são Anti-Cristal, e o 10 ainda se sela.
- **Arbítrio**, o sistema que governa o mundo: gera missões, reequilibra o chefe a cada nova tentativa, reduz a EXP quando há caça excessiva e faz surgir a Lebre Dourada.
- **Economia:** Ducados, loja, ferraria com aprimoramento +N (cinco parâmetros, chance de falha, teto de tentativas por arma), forja com materiais, durabilidade e reparo, Negociação, culinária e coleta.
- **Social:** cursores coloridos (verde, amarelo, vermelho, laranja), zona segura nas cidades, duelos em 3 modos, Portal de Teletransporte e Monumento dos Caídos.
- **Modos:** Padrão (ao cair, você perde Ducados e durabilidade e volta à estalagem) ou Coroa de Ferro (morte permanente, com o nome gravado no Monumento).

O progresso é salvo no `localStorage` do navegador.

## Estrutura

- `js/data.js`: armas, golpes, skills, itens, andares, inimigos e chefes
- `js/engine.js`: entrada, áudio sintetizado, geração de mapas e desenho das criaturas
- `js/game.js`: estado, combate, IA, chefes, duelos e eventos
- `js/render.js`: mundo e HUD
- `js/ui.js`: menus, NPCs, lojas, criação de personagem e laço principal
