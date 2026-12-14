# Estudo de caso: apoiar uma consulta de viabilidade FTTH

## Problema

Em uma consulta de cobertura, proximidade visual não determina sozinha qual CTO deve atender um imóvel. Um pequeno afastamento pode exigir uma volta pelas ruas. A disponibilidade cadastral também pode mudar entre a consulta e a transmissão da ficha ao atendimento.

O objetivo foi organizar um fluxo com critérios explícitos: ponto de entrada, candidatas, percurso, portas e resultado resumido. O projeto público permite examinar essas decisões sem acesso a um ambiente corporativo.

## Decisões demonstradas

| Decisão | Motivo | Como verificar |
|---|---|---|
| Ordenar pelo grafo | Uma linha reta pode atravessar uma quadra sem passagem. | Cenário inicial: alternativa de 60 m supera CTO a 10 m em linha reta com percurso de 210 m. |
| Continuar a busca | A CTO mais próxima pode não ter porta livre confirmada. | Cenário “Outro ponto de instalação”. |
| Separar desconhecida de livre | Ausência de informação não confirma disponibilidade. | Porta com símbolo `?` não é selecionada como livre. |
| Conferir ao copiar | O cadastro pode ter mudado durante o atendimento. | Experimento “Ocupar a porta escolhida”. |
| Bloquear sem porta | Uma ficha antiga não deve afirmar disponibilidade após nova consulta negativa. | Experimento “Ocupar todas as livres”. |
| Identificar ausência de rota | Falha ou lacuna no mapa não comprova inviabilidade física. | Cenário “Trecho sem ligação”. |

## Entrega pública

Interface estática executável, cenário sintético, algoritmo de percurso, provedor isolado, MCP Python opcional e testes. O README explica a execução e diferencia essa entrega da aplicação operacional planejada.

## Participação e aprendizado

Carlos Henrique conduziu a organização dos requisitos e a evolução do projeto com apoio de ferramentas de IA, relacionando o trabalho à rotina de suporte e redes. O estudo envolve integração de sistemas, separação de responsabilidades, validação de dados, programação assíncrona e documentação para outros usuários.

O conector corporativo original veio da equipe e não é apresentado como código de autoria exclusiva. A edição de portfólio publica uma implementação de demonstração própria do cenário, sem redistribuir esse conector.

## Limites da evidência

Os testes demonstram comportamento sobre uma base inventada. Não comprovam cobertura de uma cidade, disponibilidade física de uma instalação ou desempenho em uma rede de grande porte. Não foi medido retorno financeiro ou ganho de produtividade desta edição.
