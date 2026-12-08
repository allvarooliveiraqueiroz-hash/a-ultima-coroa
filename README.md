# A Última Coroa: O Trono de Cinzas

Jogo de mundo aberto em pixel art 16 bits que roda no navegador. Sete casas, classes, heróis no estilo Assino Guerreiro, um animal de cada casa como companheiro, heroína da história, Arena das Eras, guarda-roupa de figurinos e a guerra pela última coroa.

## Como jogar
Abra o arquivo `index.html` no navegador (Chrome, Edge, Safari). Funciona sem internet.

## Como alterar o código
O código fica em `src/` (arquivos `NN-*.js`) e o HTML base em `src/shell.html`.
Depois de mudar algo, gere o jogo de novo com:

```
node build.js
```

Isso junta `config.js` e `src/` e cria o `index.html`.

## Pastas
- `src/`: código do jogo
- `config.js`: valores de ajuste (velocidade, dano etc.)
- `assets/`, `vendor/`: arquivos de apoio
- `evidence/`: capturas de tela de cada versão
- `brief.md`: resumo do jogo e histórico das versões

## Novo: A Última Coroa — Lendas

Jogo novo feito do zero, com arte vetorial anime (sem pixel). Está na pasta [`lendas/`](lendas/): abra `lendas/index.html` no navegador. Veja `lendas/brief.md`.
