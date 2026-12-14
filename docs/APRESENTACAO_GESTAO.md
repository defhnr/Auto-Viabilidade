# Viabilidade FTTH: proposta de uso no atendimento

**GalizaNET, 14 de dezembro de 2026**

Proponho iniciar o uso da ferramenta em uma estação do atendimento, acompanhar as primeiras consultas reais e preparar a evolução para acesso por link interno. A aplicação já reúne endereço, CTO, porta livre e percurso estimado em uma ficha padronizada, sem depender do ChatGPT para executar a consulta.

## O que já está implementado

- Entrada por endereço, CEP, coordenadas ou link completo do Maps.
- ViaCEP para dados postais e OpenStreetMap para localizar ruas, com confirmação da entrada do imóvel pelo operador.
- Consulta de CTOs e portas ao GeoSite por meio do conector MCP da equipe.
- Ordenação das CTOs pelo percurso das ruas e seleção automática de uma porta livre no cadastro.
- Nova checagem da porta ao copiar e ficha com somente CTO, porta, VLAN, metragem e localização da CTO.
- Remoção dos modos de demonstração e dos cadastros estáticos de CTOs do pacote de execução.

## Alcance real da versão

A aplicação funciona no próprio PC. O cálculo de percurso usa recortes de Aguada Nova (Lapão), Canarana, Central, Irecê, João Dourado, Lapão, Presidente Dutra e Uibaí. Esses recortes não representam cobertura integral de cada município.

As CTOs e portas são consultadas no GeoSite; a malha de ruas é uma fotografia de 24/11/2026. O raio de busca começa em 500 m e pode chegar a 2.000 m. A VLAN é inferida pelo código da CTO. A metragem é estimada e a consulta não reserva portas.

## Evidência disponível

O usuário confirmou o funcionamento da consulta GeoSite durante a integração. A versão atual passou por 47 testes Python, 19 subtestes e 3 testes Node.js, além da verificação do fluxo no navegador com respostas controladas dos provedores.

A validação operacional da versão atual no Windows, com serviços reais e conferência do atendimento/rede, continua sendo o próximo passo. O novo executável Windows tem script de geração preparado, mas seu build e validação no Windows não foram concluídos aqui.

## Proposta de implantação

| Etapa | Entrega proposta |
|---|---|
| Uma estação | Uso acompanhado nos primeiros atendimentos reais, com conferência de localização, porta e percurso. |
| Ajustes de operação | Registro dos problemas encontrados, correção da aplicação e procedimento de atendimento definido. |
| Link interno | Backend compartilhado em servidor da empresa, com acesso e credenciais definidos, cache central e manutenção dos mapas. |

O Nominatim público limita o tráfego da aplicação inteira a uma requisição por segundo. A versão compartilhada precisa controlar esse limite de forma central ou utilizar um serviço compatível adequado ao volume.

## Benefícios esperados e decisões necessárias

Espera-se padronizar o retorno ao cliente, reduzir a transcrição manual e facilitar a consulta à rede. O ganho de tempo e a redução de divergências ainda precisam ser medidos nos atendimentos reais.

Solicito definir a estação e o operador inicial, o responsável de rede pela conferência e a disponibilidade de VM/servidor para a futura versão por link interno. Prazos, custos e responsáveis formais serão definidos a partir dessas decisões.

**Preparação da documentação:** Carlos Henrique. A integração reaproveita o conector MCP GeoSite disponibilizado pela equipe.

## Referências

- [ViaCEP](https://viacep.com.br/).
- [OpenStreetMap/Nominatim](https://nominatim.org/release-docs/latest/api/Search/).
- [Política do Nominatim](https://operations.osmfoundation.org/policies/nominatim/).
- Evidência técnica: arquivos `LEIA_PRIMEIRO_VIABILIDADE.md`, `VALIDACAO.md` e código da revisão 4 do pacote de execução, conferidos em 14/12/2026.
