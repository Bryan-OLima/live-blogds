# Ideias e próximos passos

Lembretes do que ficou combinado para depois.

## Página de premiação dos zerados por ano

A aba **Zerados** mostra só a temporada atual: a constante `ZERADOS_ANO` no `index.html`, hoje **2027**. Os zerados de outros anos continuam salvos nos dados, mas não aparecem na aba. Eles ficam guardados para esta página.

O que a página deve ter:

- Escolher o ano (2027, 2028…) e ver o resumo da temporada
- **Ranking da comunidade**: quem zerou mais jogos, quem fez mais horas, quem tem mais 100%/platinas
- **Ranking dos jogos**: os mais zerados pela comunidade e os mais bem avaliados (nota média)
- **Destaques do Siu** no ano: total de zerados, horas, melhor nota, platinas
- Premiações e selos de fim de ano (por exemplo: "Maratonista", "Caçador de Platina", "Mais zerados")

Quando a temporada virar, troque `ZERADOS_ANO` e os limites `min`/`max` dos campos de data (formulário da Mesa e "Enviar meu zerado").

## Mesa do Siu vai para a dashboard do pixiu_bot

Decisão: a **Mesa do Siu** sai deste blog e passa a ser usada pela dashboard do [pixiu_bot](https://github.com/Bryan-OLima/pixiu_bot). O streamer administra tudo por lá: agenda, publicações, conquistas, canhotos, zerados e a fila de aprovação dos zerados. O blog fica só com a parte pública. Ele lê e mostra os dados, e continua recebendo os envios da comunidade ("Enviar meu zerado").

As anotações do lado do bot estão no `docs/SUGGESTIONS_BOT.md` de lá, na seção "Integração com o blog" (itens B1 a B4).

Até a integração existir, a Mesa continua neste `index.html` como protótipo. Ela serve de referência para as telas da dashboard. Depois:

- Tirar a seção `section-mesa`, o botão "Mesa do Siu" do topo e as funções de admin (`renderAdmin*`, `addZerado`, `addQuickAchievement`, `addQuickReceipt`, `publishUniquePost`, `saveAgendaAndSync`, `aprovarPedidoZerado`, `rejeitarPedidoZerado`)
- Trocar o `localStorage` pela leitura dos dados publicados pelo bot
- Mandar `submitEnvioZerado` para o endpoint de envios

## Dados dos zerados e da fila de aprovação

Hoje tudo fica no `localStorage` do navegador (chave `siujoga_caderno_cafe_v1`). Por isso um pedido enviado em "Enviar meu zerado" só aparece na Mesa do Siu **no mesmo navegador**. Para funcionar de verdade, os dados precisam ficar num lugar central com uma API na frente.

**Atenção:** o pixiu_bot não usa banco de dados, só arquivos JSON/JSONL. Como a Mesa vai para lá, decidir junto com o bot se os dados do blog seguem esse padrão ou ficam num banco ou serviço separado. A lista abaixo vale para qualquer uma das opções.

O que guardar (os nomes seguem os campos que a página já usa):

- **zerados**: `id`, `por` (`siu` | `comunidade`), `jogador`, `game`, `console`, `date` (AAAA-MM-DD), `hours`, `nota` (1–5), `tag` (`zerado` | `100` | `limbado`), `comment`, `image`
- **zerados_pendentes** (a fila): os mesmos campos, mais `enviadoEm`, `print` (o arquivo do print dos créditos) e o status (`pendente` | `aprovado` | `rejeitado`)
- Depois: **prints do Baú** (`origem`, `autor`, `game`, `console`, `title`, `date`, `live`, `image`) e o resto do estado (agenda, posts, conquistas, canhotos)

Onde mexer no `index.html`:

- `submitEnvioZerado`: enviar o pedido para a API, em vez de dar `push` em `state.zeradosPendentes`
- `aprovarPedidoZerado` / `rejeitarPedidoZerado`: chamar a API, que move o pedido para `zerados` ou marca como rejeitado
- `renderAdminPedidos` e `renderZerados`: ler da API (a página pode continuar usando o `state` como cache)
- **Print dos créditos**: hoje só o nome do arquivo é salvo. Com o banco, o arquivo precisa subir para um armazenamento de imagens, e o pedido guarda a URL
- **Mesa do Siu**: precisa de login antes de aprovar ou rejeitar. Hoje qualquer pessoa abre a Mesa. O dashboard do Pixiu_bot já tem uma tela de login que pode servir de referência

Pontos para decidir quando chegar a hora: qual banco e onde hospedar, como identificar quem envia (só o @ digitado ou login com Twitch/Discord), e um limite de envios para evitar spam.

## Imagem do jogo vinda de uma API

Os cards de Zerados têm, à direita, o espaço "imagem do jogo" (campo `image`). A ideia é buscar essa imagem automaticamente pelo nome do jogo quando o zerado é cadastrado ou aprovado, sem ninguém precisar colar uma URL.

**Formato que o card precisa:** paisagem (mais largo que alto). Hoje o espaço tem cerca de 200×160 px no desktop, e a imagem é cortada com `object-cover`. Peça uma imagem horizontal de boa resolução (por volta de 460 px de largura ou mais) e evite capas em retrato, que perdem muito no corte.

APIs para avaliar (confirmar limites e termos de uso antes de escolher):

- **SteamGridDB**: tem artes horizontais ("grids" e "heroes") feitas para lançadores de jogos. É a mais próxima do formato do card
- **IGDB** (da Twitch): base grande de jogos, com capas, screenshots e artworks. Usa autenticação de app da Twitch, o que combina com o canal
- **RAWG**: tem uma imagem de fundo em paisagem por jogo e é simples de usar

Como deve funcionar:

1. Buscar pelo nome do jogo (`game`) e, se possível, filtrar pela plataforma (`console`)
2. Escolher a melhor imagem horizontal e salvar a URL em `image`, ou uma cópia no nosso armazenamento, para não depender da API toda vez
3. Na Mesa do Siu, poder trocar a imagem se a busca errar o jogo
4. Se não achar nada, o card continua com o espaço "imagem do jogo", como hoje

A chave da API não pode ficar no `index.html`. A busca tem que passar pelo nosso servidor.

## Outras integrações (em outros projetos)

- **Baú de Prints**: preencher o campo `image` com as fotos postadas no Discord
- **Canhotos das lives**: o componente em `componentes/canhotos.js` está pronto para ser reaproveitado
