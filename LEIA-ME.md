# Arthur e a Taça das Seis Estrelas

**Para jogar:** abra https://fernandoacosta.github.io/jogo-do-arthur/ ou dê dois cliques em `index.html` (Chrome ou Edge). Ligue o controle por cabo ou Bluetooth e aperte qualquer botão. Clique uma vez na tela para o navegador liberar o som.

O jogo salva sozinho a cada estrela. Na tela inicial aparece "Continuar" quando há jogo salvo.

## História e brincadeiras

| # | Lugar | O que se faz |
|---|---|---|
| 1 | Parque | pegar ossinhos, procurar nas moitas, jogar bolinha, pega-pega com os cachorrinhos |
| 2 | Futsal | estourar balões, fazer gol no Ursão, defender como goleiro, tabelinha com o papai |
| 3 | Judô | cumprimentar, puxar e dar ippon em três ursos |
| 4 | Muay thai | acertar as manoplas do papai no botão que aparece |
| 5 | Padel | rebater com o papai, estourar balões, dupla contra os ursos |
| 6 | Festa gaúcha | dançar no ritmo da gaita |
| 7 | Corrida final | alcançar o quero-quero e recuperar a taça |

Ninguém perde: quando erra, tenta de novo.

## Controles

| Ação | PS5 | Xbox | Teclado |
|---|---|---|---|
| Andar, mirar, mudar de lado | analógico ou setas | analógico ou setas | setas ou WASD |
| Fazer tudo (o botão aparece na tela) | ✕ | A | Espaço |
| Golpes do muay thai | □ △ ○ ✕ ou setas | X Y B A ou setas | setas |
| Pausar | Options | Menu | Esc |

No "Brincar livre", os botões aparecem no canto da tela.

## Trocar as vozes e os nomes

- As falas estão em `src/falas.js`. Mudou um texto, rode `npm run vozes` (grava só o que mudou, no ElevenLabs, com a chave que o comando `media` guarda no Keychain). Uma fala saiu estranha? `node vozes.mjs --refaz nome-da-fala && npm run build`.
- Para usar a voz da família, grave por cima dos arquivos da pasta `vozes/` com o mesmo nome (`vozes/textos.json` mostra o que cada um diz) e rode `node vozes.mjs --so-medir && npm run build`.
- Os cachorrinhos se chamam Pretinha e Peludinho; os nomes estão em `src/falas.js`.

## Onde mexer

- `src/fases/`: uma brincadeira por arquivo
- `src/historia.js`: título, abertura, mapa e final
- `src/cenarios.js` e `src/bichos.js`: lugares, cachorros, ursos e quero-quero
- `src/som.js`: músicas e efeitos
- `src/arthur.js`, `src/pai.js`, `src/rosto.js`, `src/animacoes.js`: personagens e golpes

Depois de mudar algo em `src`, rode `npm run build`. Para testar uma brincadeira direto, abra `index.html?fase=0` (de 0 a 6).
