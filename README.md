# Viabilidade FTTH para atendimento interno

Aplicativo da GalizaNET para consultar CTOs, portas livres e percurso estimado até o imóvel. O atendimento informa endereço, CEP, coordenadas ou um link completo do Maps, confirma a entrada do imóvel e recebe uma ficha padronizada.

A consulta funciona com ViaCEP, OpenStreetMap e o conector MCP do GeoSite. ChatGPT e Codex não participam da execução do aplicativo.

**Estado documentado em 14/12/2026:** aplicação local implementada, com modos de demonstração removidos. O uso em um PC e o acesso compartilhado pela equipe são etapas diferentes: a versão atual atende em `127.0.0.1:8743`; a publicação por link interno ainda precisa de adaptação e implantação.

## O que a versão atual entrega

| Recurso | Comportamento |
|---|---|
| Endereço e CEP | ViaCEP preenche os dados postais e pesquisa ruas por cidade e UF. |
| Localização | OpenStreetMap/Nominatim localiza a rua; o operador confirma a entrada do imóvel no mapa. |
| Pino e Maps | Aceita coordenadas ou uma URL completa que contenha coordenadas. |
| CTOs | Consulta o cadastro atual do GeoSite dentro do raio e do recorte utilizados. |
| Disponibilidade | Seleciona uma porta livre de atendimento, mantendo a identificação do splitter. |
| Percurso | Ordena as CTOs pelo percurso na malha de ruas local e inclui os acessos estimados nas extremidades. |
| Cópia da ficha | Consulta as portas novamente, atualiza a seleção se necessário e bloqueia a cópia se não houver porta livre confirmada. |

O aplicativo faz consultas de leitura. A seleção de uma porta **não realiza reserva** no GeoSite.

## Ficha de atendimento

O texto copiado contém somente os cinco campos abaixo. Os valores são preenchidos pela consulta e pela medição, quando informada pelo operador.

```text
CTO: código da CTO
PORTA: número da porta
VLAN: valor identificado no código da CTO (inferida)
DISTÂNCIA Cliente/CTO: metragem estimada pelas ruas ou medida em campo
Localização da CTO: latitude, longitude
```

A fonte e o horário da consulta permanecem visíveis na interface, fora do texto copiado.

## Alcance e limites

- O raio inicial é de **500 metros**, ajustável até **2.000 metros**. Esse raio filtra candidatas pela proximidade; a ordenação do atendimento usa o percurso pelas ruas.
- A malha local cobre recortes de **Aguada Nova (Lapão), Canarana, Central, Irecê, João Dourado, Lapão, Presidente Dutra e Uibaí**. Não representa cobertura integral de todos os municípios.
- As ruas são uma fotografia do OpenStreetMap de **24/11/2026**. Elas não são atualizadas ao vivo nesta versão.
- As CTOs e portas são consultadas no GeoSite durante o uso. Não há uma cópia estática completa do cadastro de CTOs no aplicativo.
- Uma CTO precisa estar no raio, dentro do recorte disponível e ligada a um percurso mapeado para aparecer entre as candidatas. Não foi realizada uma conferência global de completude do cadastro.
- CEP geral de cidade ou distrito exige completar a rua. O resultado de uma rua não comprova a posição da residência; é necessário confirmar o pino da entrada.
- A metragem pelas ruas é estimada e não comprova o trajeto nos postes. A VLAN continua inferida pelo código da CTO, sem validação de provisionamento na OLT.
- Uma porta livre no cadastro pode mudar de estado após a consulta. A nova checagem ao copiar reduz o uso de informação antiga, mas não substitui uma reserva.

## Executar no Windows

### Requisitos

- `uv` instalado para executar os scripts ou gerar o novo executável.
- Conta autorizada na API do GeoSite, configurada no perfil que executará o programa.
- Acesso de rede aos serviços GeoSite, ViaCEP e ao geocodificador configurado.

### Iniciar

1. Extraia o pacote de execução em uma pasta própria.
2. Abra `Iniciar_Viabilidade.cmd`.
3. A interface abre no navegador em `http://127.0.0.1:8743`.
4. Escolha **Endereço / CEP** ou **Pino / Maps** e faça a consulta.

Para configurar a conta do GeoSite pela primeira vez, abra um terminal na pasta e execute:

```bat
uv run --with tzdata --script server.py --configurar
```

As credenciais ficam fora do projeto, em `%USERPROFILE%\.config\galizanet-geosite\credenciais.json`. O arquivo contém dados de acesso e deve permanecer restrito ao perfil local, fora do Git e de compartilhamentos. Nunca coloque a senha no código da interface.

### Gerar o executável

Execute `Gerar_Executavel.cmd` no Windows. O script prepara o arquivo `dist\ViabilidadeFTTH_GeoSite.exe` com PyInstaller. A geração e a validação desse binário no Windows ainda precisam ser concluídas no ambiente de destino.

## Componentes

| Arquivo ou pasta | Responsabilidade |
|---|---|
| `app_viabilidade.py` | Servidor HTTP local e cliente que chama as ferramentas MCP. |
| `server.py` | Autenticação e ferramentas de consulta do GeoSite. |
| `enderecos.py` | ViaCEP, localização de ruas, cache e controle de frequência de consultas. |
| `web/index.html` | Tela de atendimento. |
| `web/central.mjs` | Fluxo da consulta, mapa, escolha de CTO e cópia da ficha. |
| `web/enderecos.mjs` | Formulário postal e confirmação do pino. |
| `web/rede.mjs` | Cálculo do percurso na malha de ruas e montagem da ficha. |
| `web/dados/` | Mapas locais de ruas e índice das áreas disponíveis; sem cadastros estáticos de CTOs. |
| `custeio.py` | Dependência preservada do servidor original; não é um recurso acionado pela interface de viabilidade. |

O aplicativo reaproveita o conector MCP do GeoSite disponibilizado pela equipe. A integração não exige um modelo de IA para escolher ou executar as ferramentas.

## Fluxo técnico

```mermaid
flowchart TB
    A[Atendente] --> B[Interface de viabilidade]
    B --> C[Servidor local da aplicação]
    B --> D[Mapas locais de ruas]
    C --> E[ViaCEP]
    C --> F[Nominatim]
    C --> G[Servidor MCP GeoSite]
    G --> H[API GeoSite]
```

As ferramentas de leitura adicionadas para a interface são `listar_ctos_proximas` e `consultar_portas_cto`. O cálculo das rotas ocorre na interface usando os mapas locais; o backend trata endereços e chamadas MCP.

## Geocodificação e cache

O uso do Nominatim público segue a [política do serviço](https://operations.osmfoundation.org/policies/nominatim/): busca acionada pelo operador, sem autocomplete, com identificação da aplicação, cache e limite de uma requisição por segundo. O limite do provedor considera a aplicação inteira, somando os usuários.

Na versão local, o controle de frequência é compartilhado por processos que usam o mesmo perfil/cache. Para várias estações simultâneas, o projeto precisa centralizar esse controle ou usar uma instância própria/um provedor compatível.

O cache fica em `%LOCALAPPDATA%\GalizaNet\Viabilidade\enderecos.sqlite3`; sem `LOCALAPPDATA`, usa `~/.cache/GalizaNet/Viabilidade/enderecos.sqlite3`. Ele guarda respostas públicas de ruas e CEPs. O número de residência permanece no aplicativo e não é enviado ao geocodificador público.

A variável `FTTH_GEOCODER_URL` permite trocar o endpoint de busca por outro serviço compatível com Nominatim, sem alterar o código.

## Validação e prontidão

| Evidência | Situação |
|---|---|
| Consulta GeoSite no PC do operador | Funcionamento confirmado pelo usuário durante a integração. |
| Cópia completa de desenvolvimento | 47 testes Python e 19 subtestes passaram. |
| Percurso e formato da ficha | 3 testes Node.js passaram. |
| Fluxo no navegador | Endereço/CEP, pino, consulta via MCP e cópia verificados com respostas controladas dos provedores. |
| Pacote final extraído | Inicialização do servidor MCP real e da interface, rejeição de entradas inválidas e encerramento verificados sem consultar produção. |
| Versão atual no Windows com serviços reais | Validação final pendente no ambiente de destino. |
| Acesso compartilhado por link interno | Proposto; ainda não implementado. |

Os testes controlados pertencem ao desenvolvimento. O pacote de execução não contém modos de simulação, fixtures ou servidores de demonstração.

## Colocar na rotina da equipe

A proposta é iniciar em uma estação do atendimento, acompanhar as primeiras consultas reais e registrar ajustes de endereço, porta e percurso. O acesso por link interno vem depois, com backend preparado para vários operadores, gestão de credenciais, cache central e manutenção dos mapas.

O detalhamento está em [Plano de implantação](docs/PLANO_IMPLANTACAO.md). A proposta para a gestão está em [Apresentação do projeto](docs/APRESENTACAO_GESTAO.md).

## Cuidados ao versionar

Adicione o código da aplicação, os mapas e a documentação. Mantenha credenciais, caches, ambientes locais e artefatos de build fora do versionamento. Acrescente ao `.gitignore` existente, quando aplicável:

```gitignore
.env
.env.*
credenciais.json
*.sqlite
*.sqlite3
*.sqlite3-*
__pycache__/
.pytest_cache/
.venv/
build/
dist/
*.spec
```

## Referências

- [ViaCEP: consulta postal e pesquisa por endereço](https://viacep.com.br/).
- [Nominatim: busca de localizações](https://nominatim.org/release-docs/latest/api/Search/).
- [Nominatim: política de uso](https://operations.osmfoundation.org/policies/nominatim/).
- [SDK Python do MCP](https://github.com/modelcontextprotocol/python-sdk).
- [PyInstaller: geração do executável](https://pyinstaller.org/en/stable/usage.html).
