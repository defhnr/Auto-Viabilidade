# Auto-Viabilidade · FTTH Lab

![Capa do Auto-Viabilidade: mapa e percurso de fibra](docs/cover.svg)

**Consulta de viabilidade de fibra por percurso de ruas e disponibilidade de portas.** Um projeto de portfólio de [Carlos Henrique](https://github.com/defhnr), voltado a redes, suporte técnico e automação.

[![Testes](https://github.com/defhnr/Auto-Viabilidade/actions/workflows/ci.yml/badge.svg)](https://github.com/defhnr/Auto-Viabilidade/actions/workflows/ci.yml)

Uma CTO pode estar a **10 metros em linha reta**, mas exigir **210 metros pelas ruas**. Este laboratório compara os caminhos possíveis, verifica portas livres e monta uma ficha de atendimento. A demonstração usa dados inteiramente fictícios e funciona sem credenciais ou APIs externas.

![Cenário fictício: 10 m em linha reta, 210 m pelas ruas e alternativa de 60 m](docs/scenario.svg)

## Experimentar em dois minutos

Requisitos da interface: **Python 3** para servir os arquivos e um navegador atual. Não há dependências JavaScript para instalar.

```bash
git clone https://github.com/defhnr/Auto-Viabilidade.git
cd Auto-Viabilidade
python -m http.server 8080 --bind 127.0.0.1
```

Abra **http://127.0.0.1:8080/demo/**. No Windows, se necessário, use `py -m http.server 8080 --bind 127.0.0.1`. Não abra o HTML diretamente por `file://`: a interface carrega seu JSON local por HTTP.

O servidor acima é apenas para desenvolvimento local. A demonstração também pode ser hospedada como site estático. **Este README não pressupõe que o GitHub Pages esteja habilitado.**

## O que testar

1. **Comparar percursos:** a CTO com menor distância em linha reta perde para uma alternativa com menor percurso pelas ruas.
2. **Outro ponto de instalação:** uma CTO próxima não possui porta livre confirmada; a busca continua nas outras candidatas.
3. **Trecho sem ligação:** o grafo não contém uma rota até as CTOs. A ferramenta pede conferência, sem afirmar inviabilidade física.
4. **Mudança de disponibilidade:** na ficha, abra o experimento e ocupe a porta escolhida. Ao copiar, a ferramenta confere novamente e troca para uma livre.
5. **CTO lotada:** ocupe todas as portas livres. A cópia fica bloqueada quando a nova consulta não confirma disponibilidade.

As mudanças do experimento ficam somente na aba. **Restaurar cenário** recupera a base original. Nenhuma porta real é consultada, ocupada ou reservada.

## Recursos desta edição pública

| Recurso | Implementação |
|---|---|
| Percurso pelas ruas | Grafo métrico, projeção nos segmentos e algoritmo de Dijkstra. |
| Escolha da CTO | Filtro por raio e ordenação por percurso estimado. |
| Disponibilidade | Somente portas explicitamente livres; desconhecida não equivale a livre. |
| Nova checagem | Disponibilidade consultada novamente antes da cópia. |
| Resultado | Ficha com CTO, porta, VLAN, metragem e posição fictícia. |
| Interface | HTML, CSS, JavaScript modular e Canvas; sem framework ou build. |
| MCP opcional | Servidor Python com duas ferramentas de leitura sobre a mesma base fictícia. |
| Qualidade | Testes de negócio, teste do protocolo MCP e integração contínua. |

As posições usam **X/Y em metros em um plano inventado**, sem latitude/longitude real. As VLANs são valores de exemplo, sem relação com provisionamento em OLT. O cálculo inclui os acessos entre os pontos e as ruas.

## Arquitetura e organização

| Caminho | Responsabilidade |
|---|---|
| `demo/data/network.json` | Cenário fictício compartilhado pela interface e pelo MCP. |
| `demo/src/network.mjs` | Grafo, percurso, estados de portas e formatação da ficha. |
| `demo/src/provider.mjs` | Provedor local isolado, com mudanças em memória para os experimentos. |
| `demo/src/app.mjs` | Interface, mapa, seleção de CTO e nova conferência ao copiar. |
| `mcp_demo/provider.py` | Provedor Python de consulta, sem operações de alteração. |
| `mcp_demo/server.py` | Exposição das duas ferramentas MCP por stdio. |
| `tests/` | Regras do grafo, estados de portas, validação e protocolo MCP. |
| `docs/` | Arquitetura, estudo de caso, escopo e evolução. |

A demonstração web chama o provedor JavaScript local. O servidor MCP é uma **segunda interface opcional** para o mesmo cenário: ele não é necessário para abrir a página e não recebe chamadas dela. Nenhum modelo de IA é necessário para executar os cálculos ou consultas.

Leia a [arquitetura](docs/ARCHITECTURE.md) e o [estudo de caso](docs/CASE_STUDY.md).

## Executar o MCP opcional

Requisitos: **Python 3.12+** e a dependência indicada em `requirements-mcp.txt`.

```bash
python -m pip install -r requirements-mcp.txt
python -m mcp_demo.server
```

Esse comando inicia um servidor de protocolo stdio para um cliente MCP, não um servidor de páginas. Configure o cliente com o executável Python, os argumentos `-m mcp_demo.server` e a raiz do repositório como diretório de trabalho.

| Ferramenta | Entrada | Retorno |
|---|---|---|
| `demo_listar_ctos` | `x`, `y`, `raio_metros` | CTOs fictícias dentro do raio; sem portas. |
| `demo_consultar_portas` | `cto` | Portas e lista de livres da CTO fictícia; sem reserva. |

Exemplo de argumentos: `{"x": 0.0, "y": 0.0, "raio_metros": 500.0}` e `{"cto": "CTO-DEMO-1002-01"}`. O MCP Python não implementa os botões de alteração do cenário da interface.

## Testes

Node.js 20+ é necessário para os testes JavaScript. Não é necessário executar `npm install`.

```bash
npm run check
npm test
```

Após instalar a dependência MCP:

```bash
python -m unittest discover -s tests -p 'test_*.py' -v
```

**Validação local desta edição:** 14 testes JavaScript e 8 testes Python passaram, incluindo uma comunicação MCP real por stdio. Os testes cobrem desvio pelas ruas, pontos na mesma aresta, acessos, raio, trecho desconectado, portas desconhecidas, mudança de disponibilidade e ausência de reserva. A validação no navegador está registrada em [VALIDATION.md](docs/VALIDATION.md). O status da execução no GitHub aparece no badge acima.

## Contexto, autoria e limites

O projeto parte de um problema observado em rotinas de suporte de redes FTTH: reunir localização, caminho provável e disponibilidade cadastral para apoiar o atendimento. A edição pública é um laboratório reimplementado para avaliação técnica e aprendizagem.

O trabalho envolveu definição de requisitos, integração de consultas, revisão do fluxo de atendimento, documentação e testes, com apoio de ferramentas de IA. O conector corporativo utilizado no protótipo operacional foi disponibilizado pela equipe; **seu código e os dados da empresa não estão incluídos nem licenciados por este repositório**.

Esta edição não inclui autenticação corporativa, busca real por CEP/endereço, acesso ao GeoSite, mapas operacionais, cadastro de clientes ou publicação em uma VM. Esses temas pertencem a outra etapa do projeto. A decisão sobre implantação interna foi adiada.

A metragem é uma estimativa do grafo. Ela não representa projeto óptico, análise de potência, disponibilidade de postes ou aprovação de instalação. Não há ganho de tempo, retorno financeiro ou implantação em produção comprovados por esta demonstração.

## Próximos passos

Veja o [roadmap](docs/ROADMAP.md). Sugestões e problemas podem ser registrados em [Issues](https://github.com/defhnr/Auto-Viabilidade/issues).

O código desta edição pública está sob a [licença MIT](LICENSE). A política de dados e contribuições está em [CONTRIBUTING.md](CONTRIBUTING.md).

### English overview

An FTTH feasibility lab demonstrating street-graph routing, confirmed free-port selection and availability rechecks before copying a five-field report. The browser demo uses a synthetic metric coordinate system and no external API. An optional Python MCP server exposes read-only queries over the same synthetic dataset. No operator credentials, production network data or internal adapter code are included.
