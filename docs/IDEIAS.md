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

## Integrações (em outros projetos)

- **Enviar meu zerado**: ligar `submitEnvioZerado` à fila de aprovação (hoje é só placeholder)
- **Baú de Prints**: preencher o campo `image` com as fotos postadas no Discord
- **Zerados**: preencher `image` com a capa do jogo
- **Canhotos das lives**: o componente em `componentes/canhotos.js` está pronto para ser reaproveitado
