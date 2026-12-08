<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# A Última Coroa: Lendas — brief

**Uma frase:** RPG de ação roguelite com arte vetorial anime (sem pixel art). Você escolhe um herói e uma das 7 casas, conquista os 6 reinos rivais num mapa ilustrado e derrota o Rei Cinzento no Trono de Cinzas.

- **Heróis:**
  - **Guerreiro:** katana em combo de 3 golpes. Habilidade: Redemoinho. Especial: Fúria do Dragão.
  - **Arqueira:** flechas. Habilidade: Leque de Flechas. Especial: Chuva de Flechas.
  - **Mago:** orbes teleguiados. Habilidade: Nova de Fogo. Especial: Meteoros.
  - **Assassino:** duas adagas, críticos fortes. Habilidade: Passo Sombrio. Especial: Dança das Lâminas.
  - **Paladina:** martelo e escudo. Habilidade: Égide (escudo e cura). Especial: Julgamento.
  - Cada herói tem nome, corpo, cabelo, cor do cabelo e pele personalizáveis.
- **Casas:** Gelvar, Áuria, Pyros, Marenha, Silvânia, Umbra e Rochedo. A sua dá um bônus; as outras 6 são rivais. Cada reino tem cenário, clima, luz, inimigos e um rei próprios.
- **Batalha:**
  - Você sobrevive às ondas até o relógio zerar (80 s); então chega o rei.
  - Os reis têm padrões de ataque: investida, anel e espiral de orbes, salto, giro, teleporte, chuva de fogo e invocações. Com metade da vida, entram em fúria.
  - Os inimigos telegrafam os ataques no chão em vermelho; a esquiva atravessa tudo.
- **Progressão:**
  - Cristais dão XP. A cada nível você escolhe 1 entre 3 dons (comum, raro, épico ou lendário), como raio, lâminas orbitais, explosões, aura ou Pena da Fênix.
  - O ouro compra no acampamento: ferreiro, armeiro, poções e santuário.
  - Cada reino conquistado deixa os outros mais fortes. Com 4 conquistas, o Trono de Cinzas abre.
- **Derrota:** você volta ao mapa como estava antes da batalha. **Vitória final:** a coroa é sua.
- **Controles:**
  - PC: WASD anda, o mouse mira, o clique ataca (pode segurar), Espaço esquiva, Q ou botão direito usa a habilidade, E o especial, F a poção, Esc pausa e M liga/desliga o som.
  - Celular: joystick, mira automática e botões.
- **Técnica:**
  - Canvas 2D vetorial com sombreado cel, contorno, luz dinâmica, partículas, hit-stop e tremor de tela.
  - Som e música sintetizados.
  - Tudo é gerado por código: sem arquivos de arte.
  - Os ajustes ficam em `config.js`.
  - Para montar: `node build.js` (gera `index.html`).
