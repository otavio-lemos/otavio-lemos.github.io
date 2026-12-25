# Proposta de atendimento inteligente — design

## Intenção

Criar um site público, em português, para apresentar Otavo Lemos e uma oferta de execução rápida para evoluir o atendimento de empresas com IA e WhatsApp. A proposta deve mostrar que a transformação pode melhorar a experiência e o respeito ao consumidor e, ao mesmo tempo, deixar uma operação compreensível e sustentável para as pessoas que a mantêm.

## Objetivos

- Apresentar primeiro a proposta de evolução do atendimento, não o currículo.
- Explicar como dúvidas, agendamentos, triagem e classificação de demandas, direcionamento para pessoas e relatórios podem compor uma jornada integrada.
- Tornar explícitos os entregáveis: desenho da arquitetura técnica, fluxos e integrações, documentação para continuidade e um manual facilitado para equipes com pouco conhecimento técnico.
- Apresentar o currículo como credencial, usando fatos do PDF fornecido: mais de 20 anos em cloud, IA/GenAI/RAG e projetos de migração para cloud híbrida, automação de gestão e pipelines DevOps/Docker.
- Fornecer um caminho de contato profissional e funcionar em dispositivos móveis.

## Fora de escopo e limites

- O site não conectará a um número real de WhatsApp, agenda, CRM, provedor de IA ou sistema corporativo. A conversa mostrada será uma ilustração, identificada claramente como demonstrativa.
- Nenhum cronograma, resultado ou economia será prometido sem descoberta e acordo de escopo com a empresa.
- A página não terá backend, analytics nem armazenamento de dados. O formulário apenas prepara uma mensagem no aplicativo de e-mail da pessoa visitante, que precisa revisar e enviar.
- Não exibir o e-mail pessoal nem telefone na página. Manter LinkedIn/GitHub e um formulário de contato.
- A solução proposta deverá prever encaminhamento para atendimento humano, privacidade e tratamento responsável de dados; não sugerir que a IA substitui todo o atendimento.

## Abordagens consideradas

1. **Currículo primeiro:** apresentar a carreira como conteúdo principal e a proposta como complemento. Não escolhido porque a prioridade informada é vender a transformação que será executada.
2. **Proposta primeiro, em GitHub Pages estático (escolhida):** uma página de apresentação com fluxo demonstrativo, fases, arquitetura conceitual, entregáveis e currículo como prova de experiência. Atende ao pedido de um repositório GitHub Pages sem insinuar integrações que ainda não existem.
3. **Site com integração funcional:** implementar também WhatsApp, agenda e IA. Não escolhido para esta entrega: requer backend, fornecedores, credenciais e decisões operacionais; não é oferecido por uma página estática do GitHub Pages.

## Experiência e conteúdo

Página única com navegação por âncoras:

1. **Abertura:** promessa de evolução prática do atendimento; chamada para conversar sobre o processo atual e acesso à proposta.
2. **O que pode evoluir:** respostas a dúvidas, agendamento, classificação e direcionamento de demandas, transferência para pessoas e relatórios; enfatizar clareza, continuidade e respeito ao consumidor.
3. **Fluxo demonstrativo animado:** uma sequência curta, iniciada pela pessoa visitante, que percorre as etapas do exemplo de clínica. Exibir o fluxo inteiro como conteúdo acessível mesmo sem executar a animação; fornecer controles de iniciar/reiniciar e respeitar `prefers-reduced-motion`. Inspirar-se na narrativa visual passo a passo do [FlowStory](https://github.com/noyitz/flowstory), sem incorporar seu runtime, código ou esquema JSON.
4. **Execução:** entendimento do processo e das demandas; definição de um primeiro escopo enxuto; implementação e validação dos fluxos acordados; documentação e passagem para a equipe; acompanhamento por indicadores. Não fixar quantidade de dias ou etapas contratuais.
5. **Arquitetura conceitual:** representação visual, independente de fornecedores, do canal WhatsApp até automação/IA, base de conhecimento e sistemas de agenda/atendimento, com segurança, observabilidade e supervisão humana. Rotular como referência sujeita a descoberta e validação técnica.
6. **Entregáveis:** arquitetura técnica, fluxos e regras, decisões e integrações documentadas, manual de operação em linguagem simples e indicadores sugeridos para melhoria contínua.
7. **Perfil profissional:** resumo e destaques relevantes do currículo, com links para LinkedIn e GitHub e um formulário de contato sem exibir o endereço de e-mail.

Texto da demonstração e exemplos de relatórios serão fictícios e identificados como exemplos. Para tornar a proposta imediatamente reconhecível a empresas com alto volume de agendamento, a conversa ilustrativa pode usar o contexto de uma clínica médica ou odontológica (confirmação de consulta, dúvidas administrativas sobre convênio/preparo e encaminhamento à recepção), sem restringir a oferta a esse segmento. Não dar orientação clínica nem usar marcas, clientes, números de resultado ou capacidades não comprovadas pelo currículo.

## Implementação

- HTML, CSS e JavaScript nativos, sem dependências ou etapas de build, publicados a partir da raiz do repositório pelo GitHub Pages. JavaScript fica limitado aos controles/progresso do fluxo demonstrativo.
- Layout responsivo, navegação por teclado, contraste legível, estrutura semântica e suporte a preferência por movimento reduzido.
- Manter conteúdo em português brasileiro. Usar links profissionais extraídos do currículo; não incluir o PDF, endereço residencial, telefone pessoal ou e-mail visível na página.
- Como o GitHub Pages é estático, o formulário usa `mailto:` para abrir um rascunho local; ele não armazena dados nem confirma envio automático.
- Incluir README com instruções para habilitar publicação pelo GitHub Pages e para atualizar o conteúdo.

## Decisões restantes para quem implementar

- Escolher detalhes visuais consistentes com um portfólio profissional de arquitetura de IA e cloud, sem comprometer legibilidade.
- Definir uma formulação concisa da chamada de abertura sem ampliar a promessa de entrega rápida para um prazo garantido.
- Validar links e comportamento responsivo/acessível antes da publicação.
