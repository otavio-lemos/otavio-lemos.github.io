# Atendimento inteligente para empresas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar uma página profissional em português para apresentar a proposta de evolução rápida do atendimento com IA e WhatsApp, hospedável no GitHub Pages.

**Architecture:** Site estático na raiz do repositório, com conteúdo semântico em HTML, estilos responsivos em CSS e JavaScript nativo para uma demonstração animada iniciada pela pessoa visitante. A demonstração visual fictícia usa clínica médica/odontológica como exemplo sem limitar a oferta. Não há backend nem integração com fornecedores.

**Tech Stack:** HTML5, CSS, JavaScript nativo, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-24-whatsapp-ai-customer-experience-design.md`

## Global Constraints

- A página deve ser pública, em português brasileiro, responsiva e acessível.
- A proposta de execução rápida deve aparecer antes do currículo; não fixar prazo nem garantir resultado sem descoberta e acordo de escopo.
- A demonstração deve ser identificada como ilustrativa e ambientada em clínica médica/odontológica (confirmação de consulta, dúvidas administrativas sobre convênio/preparo e encaminhamento à recepção), sem orientação clínica e sem restringir a oferta a esse segmento.
- Animação curta, iniciada pelo usuário e com controle de iniciar/reiniciar, inspirada pela narrativa sequencial do FlowStory, sem incorporar código/runtime externo. O fluxo continua legível sem executar a animação e respeita `prefers-reduced-motion`.
- A arquitetura deve ser conceitual e independente de fornecedores; integrações reais ficam fora desta entrega.
- Incluir arquitetura técnica, documentação de fluxos/decisões/integrações e manual simples de continuidade como entregáveis propostos.
- Prever atendimento humano, privacidade e uso responsável de dados.
- Não criar backend, formulário com armazenamento, analytics ou credenciais; não publicar endereço residencial ou telefone pessoal.
- Usar e-mail, LinkedIn e GitHub do currículo como contatos públicos; não publicar o PDF por padrão.
- Não adicionar dependências nem etapa de build.

## Review Focus

- Visualização em celular estreito: navegação e leitura devem continuar utilizáveis em 320 px. **Teste:** verificar a página em viewport de 320 px e confirmar ausência de rolagem horizontal e controles cortados (Task 2).
- Preferência por movimento reduzido: nenhuma animação essencial deve ignorar essa configuração. **Teste:** emular `prefers-reduced-motion: reduce` e conferir que movimentos decorativos são removidos (Task 2).
- Animação não iniciada ou interrompida: visitante ainda precisa entender todo o fluxo e controlar a demonstração por teclado. **Teste:** navegar por teclado, iniciar/reiniciar e conferir a lista completa e o status anunciado (Task 2).
- Demonstração confundida com serviço ativo: rótulos e texto devem deixar claro que o fluxo e os dados são exemplos. **Teste:** conferir essa indicação junto à demonstração e à arquitetura (Task 1).
- Navegação por âncoras: cada link interno deve apontar a uma seção existente. **Teste:** verificar IDs e destinos dos links após carregar o HTML (Task 1).
- Privacidade e informações factuais: página não deve expor endereço/telefone, inventar resultados nem apresentar a demonstração como real. **Teste:** pesquisar o HTML final por esses dados e conferir o conteúdo com o currículo fornecido (Task 1).

---

### Task 1: Criar a proposta e instruções de publicação

**Files:**
- Create: `index.html`
- Create: `README.md`

**Interfaces:**
- Produces: página raiz com seções e IDs `proposta`, `jornada`, `demonstracao`, `arquitetura`, `entregaveis` e `perfil`; README com instruções de publicação usando a raiz do branch no GitHub Pages.

- [ ] **Step 1: Escrever o HTML semântico e o conteúdo aprovado**

Criar `index.html` em português brasileiro com navegação por âncoras, proposta/CTA inicial, jornada de execução, demonstração fictícia para clínica, arquitetura conceitual, entregáveis e resumo profissional. A demonstração pode cobrir confirmação, informações administrativas e encaminhamento à recepção; não oferecer orientação clínica. Indicar explicitamente junto ao fluxo e à arquitetura que não são integração ativa. Incluir fluxo completo em lista ordenada, botão de iniciar/reiniciar e região de status `aria-live`; ligar `assets/js/flow-demo.js` com `defer`. Usar apenas fatos do currículo e contatos por e-mail/LinkedIn/GitHub; omitir endereço e telefone.

- [ ] **Step 2: Verificar os links internos e informações públicas**

Executar validação local com Python padrão (`html.parser`): coletar IDs e fragmentos `href`, falhar se houver destino interno sem seção correspondente. Conferir também que a página não contém o endereço postal, telefone pessoal, PDF embutido, scripts/recursos de analytics, formulário de coleta ou alegações de integração real.

Esperado: todos os destinos internos existem e nenhum item fora de escopo aparece.

- [ ] **Step 3: Escrever o README para publicação e manutenção**

Documentar estrutura simples, atualização dos textos e ativação do GitHub Pages selecionando publicação a partir da raiz do branch. Esclarecer que o site é estático e que conexões reais a WhatsApp/agenda/IA precisam ser implementadas em projeto separado com backend.

- [ ] **Step 4: Verificar o conteúdo servido localmente**

Executar `python3 -m http.server 8000` na raiz, então buscar `http://localhost:8000/` com `curl -fsS`; verificar que a resposta contém o título e as seções da proposta. Encerrar o servidor de teste ao concluir.

Esperado: status HTTP de sucesso e HTML da página raiz servido.

### Task 2: Aplicar identidade visual e validar responsividade/acessibilidade

**Files:**
- Create: `assets/css/styles.css`
- Create: `assets/js/flow-demo.js`
- Modify: `index.html`
- Create: `tests/flow-demo.test.mjs`
- Modify: `tests/test_site.py`

**Interfaces:**
- Consumes: IDs e conteúdo semântico produzidos na Task 1.
- Produces: apresentação visual consistente, responsiva e acessível, e fluxo demonstrativo controlável com lista sempre legível, ligado ao `index.html` por caminhos relativos.

- [ ] **Step 1: Escrever o teste do playback acessível**

Criar `tests/flow-demo.test.mjs` usando `node:test`, `node:vm` e elementos DOM falsos mínimos. Cobrir que iniciar ativa a primeira etapa, o timer avança a etapa e atualiza o status, reiniciar cancela o timer pendente e reseta a lista, e movimento reduzido conclui sem agendar animação. Estender `tests/test_site.py` para afirmar que o botão e o status `aria-live` estão presentes.

- [ ] **Step 2: Rodar os testes antes de implementar**

Executar `python3 -m unittest discover -s tests -v && node --test tests/flow-demo.test.mjs`.

Esperado: testes da página seguem passando e os novos testes de playback falham claramente porque o módulo de fluxo ainda não existe.

- [ ] **Step 3: Ligar a folha de estilos e definir a identidade visual**

Adicionar `assets/css/styles.css`, com linguagem visual profissional para arquitetura de IA/cloud, boa hierarquia tipográfica, contraste legível, foco visível, links e botões distinguíveis, cartões da jornada/entregáveis e fluxos demonstrativos claros. Preferir CSS simples sem fontes ou imagens externas obrigatórias.

- [ ] **Step 4: Implementar os layouts responsivos e o playback**

Usar layout fluido para telas largas e estreitas; garantir navegação por teclado, landmarks e estados de foco, quebra de texto e ausência de conteúdo cortado. Implementar em `assets/js/flow-demo.js` uma sequência curta de passos iniciada apenas pelo botão, sem repetição automática, mantendo todos os passos no HTML. Atualizar o status da etapa em uma região `aria-live="polite"`; oferecer reinício. Sob `prefers-reduced-motion: reduce`, atualizar os passos sem transição ou deslocamento animado.

- [ ] **Step 5: Validar testes e a apresentação**

Executar `python3 -m unittest discover -s tests -v && node --test tests/flow-demo.test.mjs`. Servir a raiz com `python3 -m http.server 8000` e, quando BrowserOS neo estiver conectado, verificar a página em desktop e 320 px, emular movimento reduzido e usar somente teclado para iniciar/reiniciar. Confirmar ausência de rolagem horizontal, conteúdo cortado, erros no console e recursos externos quebrados.

Esperado: proposta, demonstração, arquitetura, entregáveis e perfil permanecem legíveis e navegáveis nas duas larguras; a animação inicia somente por ação, pode ser reiniciada, anuncia etapas e não desloca conteúdo quando movimento reduzido está ativo.

### Task 3: Publicar o repositório GitHub Pages

**Files:**
- Track for commit: `.gitignore`, `index.html`, `README.md`, `assets/css/styles.css`, `assets/js/flow-demo.js`, `tests/test_site.py`, `tests/flow-demo.test.mjs`, `docs/superpowers/specs/2026-12-24-whatsapp-ai-customer-experience-design.md`, `docs/superpowers/plans/2026-12-24-whatsapp-ai-customer-experience.md`
- Modify: Git metadata only; do not add `OtavioLemos_EN-1809.pdf`, `.DS_Store`, or any unlisted file

**Interfaces:**
- Consumes: site e README validados nas Tasks 1–2.
- Produces: repositório público `otavio-lemos.github.io`, branch `main` publicada pela raiz no GitHub Pages, acessível em `https://otavio-lemos.github.io/`.

- [ ] **Step 1: Confirmar autenticação e destino antes de publicar**

Executar `gh auth status` e `gh repo view otavio-lemos/otavio-lemos.github.io` para conferir acesso e destino. Se a autenticação falhar, ou se o nome estiver ocupado por um repositório existente, parar e pedir orientação; não alterar nem sobrescrever recursos existentes.

- [ ] **Step 2: Criar o commit local somente com os arquivos do site**

Manter o trabalho local na branch `feature/whatsapp-ai-customer-experience`. Adicionar apenas os caminhos listados em Files, excluindo o PDF do currículo, `.DS_Store` e qualquer arquivo não listado. Criar commit com a mensagem `Create AI customer experience portfolio` e o trailer `Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>`.

- [ ] **Step 3: Criar e publicar o repositório**

Executar `gh repo create otavio-lemos.github.io --public --source=. --remote=origin`, então `git -c credential.helper= -c credential.helper='!gh auth git-credential' push -u origin HEAD:main`. O helper por comando força o uso da conta `otavio-lemos` ativa no GitHub CLI, sem alterar a configuração global do macOS. Publicar somente o conteúdo versionado no commit e confirmar que `origin` aponta para o repositório esperado e que o branch remoto é `main`.

- [ ] **Step 4: Confirmar GitHub Pages na raiz de `main`**

Ler `gh api repos/otavio-lemos/otavio-lemos.github.io/pages`. Se Pages estiver habilitado e a fonte for `main` e `/`, manter como está; se não estiver habilitado, configurar essa fonte com `gh api --method POST repos/otavio-lemos/otavio-lemos.github.io/pages -f "source[branch]=main" -f "source[path]=/"`. Se uma fonte diferente estiver configurada, parar antes de alterá-la e pedir orientação.

Esperado: GitHub Pages identifica `main` e `/` como fonte e disponibiliza a URL pública do site.

- [ ] **Step 5: Verificar o site publicado**

Executar `curl -fsSI https://otavio-lemos.github.io/` e, após disponibilidade, buscar a página para confirmar que o HTML publicado inclui o título da proposta. Conferir também que o PDF do currículo não foi enviado.

Esperado: resposta HTTP de sucesso, conteúdo da página publicado e nenhum PDF no repositório remoto.
