# Demonstrações de atendimento — 12 jornadas

## Intenção

Substituir a demonstração única e genérica por uma vitrine que ajude futuros clientes a visualizar conversas completas e as ações operacionais por trás delas. A pessoa deve conseguir identificar, em ordem, o que o cliente escreveu, o que o atendimento respondeu e o que os sistemas ou a equipe fariam em seguida.

## Objetivos

- Apresentar três segmentos, com quatro jornadas cada: clínicas, autopeças e supermercados.
- Mostrar as doze jornadas completas e legíveis, não apenas títulos ou uma sequência abstrata de cinco passos.
- Organizar cada jornada em uma só linha do tempo cronológica, alternando mensagens do cliente, mensagens do atendimento e ações de bastidor.
- Permitir iniciar/reiniciar a progressão visual de cada jornada; todo o conteúdo permanece disponível sem animação ou JavaScript.
- Usar exemplos verossímeis, em português brasileiro, com confirmações explícitas antes de decisões que afetem o cliente.
- Explicitar que tudo é fictício e que verificações/ações só existem numa solução real depois de integrações e regras validadas.

## Fora de escopo e limites

- Nenhuma integração real com WhatsApp, agenda, convênio, laboratório, catálogo, estoque, preço, pedido, pagamento, endereço ou transportadora.
- Nenhuma captura de dados reais, pedido real, reserva real ou envio de resultado/exame.
- Os exemplos não são orientação clínica, diagnóstico, garantia de cobertura de convênio nem recomendação de segurança automotiva.
- Não afirmar que os temas são as reclamações mais frequentes, nem atribuir percentuais ou posições em ranking sem dados representativos e uma fonte verificável.

## Pesquisa e limites das fontes

Foi localizada a página de busca do Reclame Aqui e sua indicação de uma API pública de busca para conteúdo do site. Uma consulta de exemplo à busca de reclamações foi limitada por HTTP 429, e a busca indexada não retornou reclamações individuais utilizáveis para validar frequência. Portanto, esta entrega não declara um ranking, nem afirma que os doze fluxos cobrem estatisticamente as maiores reclamações. Os cenários refletem os temas citados pelo solicitante e hipóteses operacionais a validar com as empresas e com uma amostra de dados apropriada.

- [Busca do Reclame Aqui: agendamento, consulta e exame](https://www.reclameaqui.com.br/busca/?q=agendamento%20consulta%20exame)
- [Busca do Reclame Aqui: compatibilidade e entrega de autopeças](https://www.reclameaqui.com.br/busca/?q=autope%C3%A7as%20compatibilidade%20entrega%20pe%C3%A7a%20errada)
- [Busca do Reclame Aqui: preço, item faltando e entrega de supermercado](https://www.reclameaqui.com.br/busca/?q=supermercado%20pre%C3%A7o%20produto%20faltando%20entrega)

## Abordagens consideradas

1. **Alongar o chat atual e manter o diagrama separado:** é uma mudança pequena, mas conserva o defeito principal: a conversa e a explicação do fluxo podem se contradizer ou não se acompanhar.
2. **Criar doze chats e doze diagramas sem uma sequência compartilhada:** aumenta o volume de exemplos, mas ainda exige que a pessoa visitante faça a correspondência entre conversa e operação.
3. **Uma vitrine por segmento com jornadas cronológicas completas (escolhida):** mostrar os três segmentos e os quatro títulos de jornada de cada um; cada exemplo abre uma linha do tempo em que falas do cliente, respostas e ações internas se alternam na ordem real do cenário. A animação destaca a mesma linha do tempo, sem criar um segundo fluxo paralelo. É a forma mais direta de tornar visíveis a variedade e o encadeamento solicitados.

## Conteúdo das 12 jornadas

### Clínicas

1. **Agendar ou confirmar consulta:** coletar apenas especialidade/unidade e preferências necessárias; oferecer horários retornados por uma agenda integrada; confirmar identidade na medida exigida pela política da clínica; reservar somente após confirmação explícita; encerrar com resumo e orientação administrativa aprovada. Sem horário ou com urgência/questão clínica, encaminhar à equipe humana.
2. **Consultar a situação de exame:** localizar o pedido com os identificadores mínimos aprovados; consultar o status no sistema laboratorial; mostrar um exemplo ainda em processamento e informar apenas a previsão oficial; pedir que a pessoa confirme o e-mail já cadastrado de forma mascarada e autorize um aviso futuro; depois, mostrar a mudança posterior para disponível e o envio de uma notificação com link seguro. Nunca enviar laudo fictício ou expor resultado clínico na conversa.
3. **Verificar cobertura de convênio:** pedir operadora, plano e procedimento/unidade; consultar fonte autorizada e atualizada; explicar que elegibilidade pode depender de autorização e confirmação da operadora; se inconclusivo/não coberto, oferecer análise humana ou alternativa particular aprovada, sem prometer cobertura.
4. **Encontrar uma especialidade:** perguntar qual especialidade ou motivo administrativo da procura; consultar catálogo aprovado, unidades e disponibilidade; não inferir diagnóstico por IA; quando a descrição exigir julgamento clínico ou indicar urgência, interromper a triagem automatizada e orientar contato humano/serviço de emergência conforme protocolo aprovado.

### Autopeças

5. **Confirmar compatibilidade da peça:** solicitar dados necessários do veículo e, se disponível, código da peça; consultar catálogo de aplicação; confirmar a peça e a aplicação antes de cotar; em caso de dúvida ou divergência, encaminhar a especialista e não assegurar compatibilidade.
6. **Consultar estoque e preço:** identificar SKU/descrição, versão e loja; consultar estoque e preço atuais; informar validade da cotação e diferenças por unidade; nunca inventar estoque nem reservar item sem confirmação.
7. **Acompanhar pedido e entrega:** validar o pedido por identificador permitido; consultar situação e prazo no sistema logístico; comunicar atraso com a previsão oficial e opção de acompanhamento; abrir atendimento humano quando o sistema não resolver ou a entrega estiver fora do prazo.
8. **Troca/garantia por peça incorreta ou avariada:** identificar pedido e tipo do problema sem prometer aceite; explicar documentação e prazo conforme política publicada; abrir protocolo e encaminhar evidências de forma segura; confirmar número de protocolo e prazo de retorno.

### Supermercados

9. **Montar e revisar lista de compras:** adicionar itens, quantidades e unidades conforme o cliente dita; resolver ambiguidades perguntando marca/tamanho; revisar item a item e total estimado; perguntar política de substituição para cada item indisponível; só enviar para compra após confirmação.
10. **Consultar preço e oferta:** identificar produto, unidade/loja, período e condição de fidelidade; consultar tabela promocional vigente; explicar preço unitário, limites e condições; diferenciar preço consultado de preço confirmado no caixa e encaminhar divergência a uma pessoa.
11. **Resolver item faltante ou substituição:** localizar o pedido; comparar itens cobrados, separados e entregues; não substituir sem preferência/consentimento; apresentar opções e diferença de preço, ou oferecer tratativa de estorno conforme política autorizada; registrar protocolo.
12. **Agendar entrega:** validar CEP e área atendida; consultar janelas livres; mostrar taxa, prazo e condições antes de confirmar; verificar endereço de entrega cadastrado de forma protegida; reservar apenas após confirmação; enviar resumo fictício da janela e instrução para alterar/cancelar.

## Experiência e comportamento

- Agrupar os exemplos em três segmentos claramente nomeados, cada um com quatro jornadas identificáveis.
- Cada jornada é uma lista semântica única e linear, com papéis claramente rotulados: **Cliente**, **Atendimento** e **Nos bastidores**.
- A conversa precisa se sustentar como um cenário completo: a mensagem do cliente inicia, o atendimento solicita ou informa, o cliente responde quando necessário, os sistemas consultam/validam e o atendimento confirma ou encaminha.
- O cenário de exame mostra ambos os estados em sequência: ainda em processamento, depois disponível. A confirmação do endereço cadastrado e o consentimento precedem a notificação posterior.
- As ações de sistema são etapas intercaladas na mesma cronologia, não um painel ao lado que aparenta representar outra conversa.
- Cada uma das doze jornadas apresenta exatamente um ponto de decisão com dois caminhos conectados à linha do tempo. Cada caminho mostra a resposta do atendimento, a ação ou o consentimento do cliente e um desfecho explícito de resolução, adiamento ou transferência.
- Os caminhos mantêm rótulos textuais e bordas distinguíveis sem depender só de cor; em telas estreitas, são empilhados sem rolagem horizontal.
- O último evento do caminho principal informa uma resolução ou transferência com protocolo/próximo passo; não pode deixar uma pergunta do atendimento sem resposta.
- Botões nativos iniciam e reiniciam a animação da jornada aberta. O destaque percorre a lista existente; não oculta mensagens essenciais nem altera a ordem textual.
- Respeitar `prefers-reduced-motion`; manter todos os passos e estados concluídos visíveis. Sem JavaScript, a página continua legível e os exemplos podem ser abertos.
- Em telas estreitas, as jornadas devem reflowar sem rolagem horizontal e os textos não podem depender apenas de cor.
- Marcar valores e confirmações como dados fictícios. Não incluir telefone, CPF, dados de saúde, endereço ou e-mail reais.

## Implementação

- Preservar o site estático em HTML/CSS/JavaScript nativos e GitHub Pages, sem dependências ou backend.
- Reutilizar controles de animação onde apropriado, fazendo o escopo da animação ficar restrito à jornada aberta/acionada.
- Adicionar testes para contar as doze jornadas, conferir as três categorias/quatro cenários, verificar ordem/papéis necessários e preservar contratos de acessibilidade e ausência de dados reais.
- Atualizar o README para descrever os 12 exemplos e reforçar seus limites conceituais.
- Antes de publicar, executar todos os testes existentes e novos, verificar diff e deploy. Verificação visual com BrowserOS neo foi tentada, mas o serviço não estava disponível (`127.0.0.1:9010`); não trocar silenciosamente por outro navegador automatizado.

## Decisões deixadas ao implementador

- Definir títulos curtos, nomes fictícios de estabelecimento e dados de demonstração sem PII.
- Ajustar a densidade dos cartões para que os passos fiquem fáceis de percorrer em desktop e celular.
- Usar rótulos claros para distinguir mensagens enviadas ao cliente de ações que ocorrem nos bastidores.

## Correção após revisão da página publicada

### Problema observado

A versão publicada tinha doze cartões, mas vários exemplos pareciam roteiros genéricos e terminavam sem uma decisão concluída ou uma transferência com próximo passo claro. Uma lista linear também não mostrava visualmente o que acontece quando estoque, agenda, cobertura ou cadastro não confirmam o caminho principal. Isso não atende ao pedido de jornadas completas e desenhadas com a conversa do cliente no centro.

### Abordagens consideradas e decisão

1. **Apenas polir o texto dos cartões lineares:** alteração menor, mas continua escondendo condições e resultados alternativos.
2. **Integrar decisões e caminhos alternativos à própria jornada (escolhida):** manter uma única sequência visual por cenário, com mensagens identificadas como Cliente/Atendimento, ações internas e nós de decisão que exibem caminhos como “confirmado” e “indisponível”. Cada caminho termina em uma resposta concreta, resolução ou transferência com protocolo e próximo passo. Não há um diagrama paralelo desconectado da conversa.
3. **Manter conversa e fluxograma completos em painéis separados, sincronizados por animação:** mostra mais simultaneamente, mas recria o problema de o visitante precisar relacionar duas representações e aumenta a complexidade.

A segunda abordagem corresponde ao pedido de mostrar cada fala, o que o atendimento faz em seguida e a resposta final sem perder o fluxo como uma única história. O HTML/CSS/JavaScript nativo continua sendo suficiente; os caminhos permanecem legíveis sem JavaScript.

### Critérios para os 12 cenários

- Cada jornada abre com uma mensagem concreta do cliente e alterna a fala, a ação de bastidor que ela provoca e a resposta seguinte.
- Os pontos de decisão mostram tanto o caminho principal quanto a alternativa relevante. A sequência principal continua até uma solução; a alternativa também informa a resposta e o destino dela.
- Nenhum atendimento termina apenas perguntando se deve agir. Quando uma pessoa precisa assumir, a conversa registra o consentimento, o protocolo ou a área responsável e informa o próximo passo esperado, sem inventar prazo não confirmado.
- Cada setor continua com quatro jornadas: clínicas (consulta, exame, convênio e especialidade), autopeças (compatibilidade, estoque/preço, entrega e troca/garantia) e supermercados (lista de compras, preço/oferta, falta/substituição e entrega).
- Os exemplos seguem identificados como fictícios. Não simulam uma consulta real nem afirmam que são as reclamações mais frequentes do Reclame Aqui sem dados verificáveis.
