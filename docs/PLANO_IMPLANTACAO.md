# Plano de implantação no atendimento

**Proposta:** começar com consultas reais em uma estação do atendimento e evoluir para um link interno compartilhado, conforme a validação operacional e a infraestrutura disponível.

**Base:** aplicativo local de viabilidade, revisão 4 do pacote de execução, documentado em 14/12/2026. O plano de servidor abaixo é uma proposta de evolução, não uma implantação já realizada.

## 1. Objetivo

Disponibilizar uma ferramenta de apoio ao atendimento que reúna localização, CTO, porta livre e percurso estimado em uma ficha padronizada. O uso deve reduzir a transcrição manual e facilitar a consulta ao cadastro de rede. Esses benefícios ainda precisam ser medidos na operação.

## 2. Ponto de partida

Já estão implementados: busca por endereço/CEP ou pino, localização de ruas, confirmação da entrada do imóvel, consulta ao GeoSite via MCP, cálculo de percurso e cópia da ficha com nova checagem de porta.

A interface atual atende somente no próprio computador, em `127.0.0.1:8743`. Não há login por atendente, histórico central de consultas ou serviço implantado para acesso da equipe por link. Os mapas locais cobrem oito recortes e ainda precisam de uma rotina definida de atualização.

## 3. Etapas propostas

| Etapa | Trabalho | Evidência para avançar |
|---|---|---|
| Uso em uma estação | Definir PC e operador, configurar o acesso autorizado ao GeoSite, executar o aplicativo e acompanhar os primeiros atendimentos reais. | Consulta real funciona no Windows; endereço/pino, CTO, porta e percurso são conferidos pela equipe. |
| Ajustes de operação | Registrar falhas de localização, ruas ausentes, divergências cadastrais e dificuldades da interface. Corrigir os problemas encontrados e documentar o procedimento de atendimento. | Resultados revisados pela rede; falhas ficam visíveis e não são tratadas como aprovação automática. |
| Link interno | Confirmar VM/servidor, preparar o backend para vários operadores, definir controle de acesso e credenciais da integração e centralizar cache e limite de consultas. | Ambiente interno validado, manutenção e responsáveis definidos, sem depender do PC de um atendente. |
| Expansão | Atualizar/ampliar os mapas e liberar outros recortes conforme demanda, validando os casos reais de cada região. | Áreas e qualidade dos percursos documentadas; sem promessa de cobertura integral por município. |

As etapas não têm prazo ou custo fechado neste documento. Eles dependem da disponibilidade da equipe, da infraestrutura e do volume esperado de consultas.

## 4. Procedimento inicial do atendimento

1. Informar endereço ou pino da entrada do imóvel.
2. Quando houver busca por rua, conferir a localização aproximada e confirmar a entrada no mapa.
3. Conferir a CTO candidata e o percurso. Uma rua sem ligação mapeada não comprova inviabilidade física.
4. Usar a porta livre indicada pelo cadastro e copiar a ficha. A cópia faz uma nova consulta de disponibilidade.
5. Encaminhar divergências de cadastro e de trajeto ao responsável de rede. A consulta não reserva portas nem substitui a confirmação do caminho nos postes.

## 5. Registro dos primeiros atendimentos

Registrar apenas o necessário para revisar a operação, mantendo dados de acesso fora do registro:

| Informação | Finalidade |
|---|---|
| Data, cidade/recorte e situação da consulta | Identificar onde a ferramenta funciona e onde precisa de ajuste. |
| Tempo gasto na consulta | Medir o tempo de atendimento; não há ganho de tempo comprovado até agora. |
| Problema encontrado | Separar endereço não localizado, pino incorreto, rua ausente, porta divergente e erro de serviço. |
| Conferência da equipe de rede | Comparar indicação do aplicativo com o cadastro e a realidade operacional. |
| Ação tomada e responsável | Acompanhar a correção e evitar que a mesma dúvida permaneça sem tratamento. |

Esse registro ainda não está implementado no aplicativo. Pode começar com um controle interno simples e evoluir para histórico central quando o backend for compartilhado.

## 6. Requisitos para o link interno

- VM ou servidor disponível e responsável por sua manutenção.
- Endereço interno de acesso e definição de quem poderá usar o sistema.
- Backend preparado para execução contínua e múltiplos operadores. Não basta trocar `127.0.0.1` por um endereço de rede no servidor local atual.
- Definição das credenciais autorizadas para a integração e de como serão armazenadas e renovadas no servidor.
- Controle global de frequência de geocodificação e cache central. O limite público de Nominatim é de uma requisição por segundo para o conjunto da aplicação.
- Estratégia de atualização da malha de ruas e ampliação dos recortes.
- Registro de falhas e consultas no nível necessário à operação, sem registrar senhas ou tokens.
- Procedimento de atualização e retorno à versão anterior em caso de falha.

O tipo de servidor, o domínio interno e a forma de controle de acesso ainda precisam ser definidos pela empresa. A proposta é de acesso interno, com credenciais mantidas no servidor.

## 7. Responsabilidades propostas

| Área | Responsabilidade a confirmar |
|---|---|
| Gestão | Definir início, alcance, usuários e responsáveis pela continuidade do projeto. |
| Atendimento | Conferir a entrada do imóvel, usar a ficha e registrar dúvidas e divergências. |
| Rede | Validar CTOs, disponibilidade cadastral, interpretação da VLAN e percurso possível nos postes. |
| Desenvolvimento | Corrigir o aplicativo, manter as integrações e registrar mudanças no Git. |
| Infraestrutura | Disponibilizar e manter o servidor interno, acesso, atualização e recuperação quando essa etapa for iniciada. |

Esses papéis são uma proposta; não representam uma atribuição formal já acordada.

## 8. Critérios para ampliar o uso

- Consultas reais executadas com sucesso no Windows e revisadas pelo atendimento/rede.
- Ausência de aprovação automática quando o endereço, a rota ou a porta não estão confirmados.
- Ficha com os cinco campos corretos e nova checagem da porta ao copiar.
- Operadores cientes de que a porta não é reservada e de que a metragem é estimada.
- Áreas atendidas e falhas de mapa conhecidas e documentadas.
- Volume compatível com o provedor de geocodificação e responsáveis de manutenção definidos.

## 9. Decisão solicitada à gestão

Definir uma estação e um operador para o início do uso acompanhado, indicar o responsável da rede pela conferência das indicações e informar se há infraestrutura disponível para a futura versão compartilhada por link interno.

## Referências

- [README da aplicação](../README_VIABILIDADE.md).
- [Política de uso do Nominatim](https://operations.osmfoundation.org/policies/nominatim/).
