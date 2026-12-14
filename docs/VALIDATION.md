# Validação da edição de portfólio

As verificações usam somente `demo/data/network.json`, que contém um bairro inventado em coordenadas X/Y métricas. Nenhuma conta de operadora ou chamada à rede corporativa é utilizada.

## Testes automatizados

- 14 testes JavaScript: percurso, trecho direto, acessos, componentes desconectados, raio, entradas inválidas, estados de portas, alterações em memória, restauração e ficha.
- 8 testes Python: provedor de consulta e comunicação real com um servidor MCP por stdio, incluindo recusa de uma CTO inexistente.

Os comandos reproduzíveis estão no README. O workflow `ci.yml` executa os mesmos testes no GitHub. O badge mostra a situação efetivamente registrada pelo GitHub, sem prometer aprovação antes da execução.

## Interface no navegador

Inspeção concluída em 14/12/2026 em Chromium, com larguras de 1.280 e 390 pixels. Não ocorreram erros JavaScript ou chamadas externas durante a navegação normal.

A verificação da interface confirmou os cenários de percurso, seleção de CTO com porta livre, ausência de rota, mudança da porta antes da cópia, bloqueio de cópia quando a CTO fica lotada e restauração. A inspeção também confere o layout móvel e a ausência de chamadas a serviços externos durante o uso normal.

## O que não foi validado

Desempenho em bases grandes, cálculo geográfico em latitude/longitude, projeto óptico, autenticação corporativa, instalação em Windows e consulta de dados reais. Esses recursos não fazem parte da edição pública.
