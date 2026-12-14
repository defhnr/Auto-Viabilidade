# Arquitetura da edição pública

## Duas interfaces, um cenário

A interface web lê `demo/data/network.json` por HTTP local e instancia `DemoProvider`. O mesmo arquivo é lido por `DemoNetwork` quando um cliente inicia o servidor MCP Python. A página não chama esse servidor MCP; as interfaces são independentes e compartilham apenas o modelo fictício.

| Etapa | Interface web | MCP Python |
|---|---|---|
| Carregar dados | JSON local servido como arquivo estático. | JSON local no processo Python. |
| Filtrar CTOs | Provedor filtra pela distância em linha reta. | `demo_listar_ctos` filtra pela mesma regra. |
| Calcular percurso | `StreetNetwork` monta e percorre o grafo. | Fora do escopo das ferramentas de consulta. |
| Conferir portas | `getPorts` consulta o estado em memória da aba. | `demo_consultar_portas` consulta a base original. |
| Alterar estado | Apenas botões de experimento, sem persistência. | Nenhuma ferramenta de alteração. |
| Copiar ficha | Nova consulta e confirmação da porta. | Devolve os dados para o cliente MCP. |

## Cálculo do percurso

Cada rua é uma aresta bidirecional com comprimento em metros. A entrada e a CTO são projetadas no segmento mais próximo. Os dois extremos da aresta de origem recebem seus custos iniciais e o algoritmo de Dijkstra encontra o menor custo até os demais nós.

Para a CTO, são comparados os custos de chegar pelos dois extremos de sua aresta. Se origem e destino estiverem na mesma aresta, o trecho direto também é considerado. A distância total soma o percurso no grafo e os acessos estimados nas extremidades. Um destino em outro componente do grafo não recebe uma conexão artificial.

O raio usa distância em linha reta somente para selecionar candidatas. A ordenação final usa o percurso. O conjunto de fronteira é um `Set`, com busca linear pelo menor custo; a implementação favorece clareza para o pequeno cenário. Uma fila de prioridade seria uma evolução para bases maiores.

## Estados das portas

Somente `status: "free"` confirma uma porta livre. `occupied` e `unknown` são estados distintos e não entram na lista de livres. Numeração duplicada ou inválida resulta em erro, em vez de uma aprovação com cadastro inconsistente.

Ao copiar, a interface consulta as portas de novo. Preserva a porta escolhida se ela continuar livre, troca para outra livre se necessário ou bloqueia a cópia se não houver disponibilidade. Esse procedimento não reserva portas e não elimina uma mudança posterior à conferência.

## Como uma integração real poderia se encaixar

O provedor da interface expõe `listNearby(point, radius)` e `getPorts(id)`. Um backend autorizado poderia fornecer dados normalizados por essas operações. Isso exigiria também tratamento geográfico, autenticação, limites de uso, erros de rede e regras do cadastro real.

Esses requisitos não estão implementados nesta edição pública. Não há fallback silencioso de uma consulta real para dados fictícios: o laboratório inteiro é identificado como demonstração desde a abertura.

## Dados e execução

Nenhuma conta, senha, token, hostname interno, IP de gerência, cadastro de clientes ou posição real de CTO é necessário. O grafo é inventado e suas coordenadas representam metros num plano local, não latitude e longitude. A base do MCP é somente leitura; as alterações na página ficam na memória daquela aba.

O servidor HTTP indicado no README serve somente arquivos estáticos para desenvolvimento. Ele não oferece autenticação nem deve ser tratado como implantação de um sistema interno.

Referência do protocolo opcional: [SDK Python oficial do MCP](https://github.com/modelcontextprotocol/python-sdk).
