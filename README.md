# Otavio Lemos — Atendimento que evolui

Site estático para apresentar uma proposta de evolução do atendimento com IA e WhatsApp, arquitetura documentada e continuidade simples para as equipes.

## Estrutura

- `.gitignore`: evita publicar PDFs, arquivos de sistema do macOS e caches Python.
- `index.html`: conteúdo da página.
- `assets/css/styles.css`: apresentação visual e layouts responsivos.
- `assets/js/flow-demo.js`: demonstração ilustrativa, executada somente quando a pessoa visitante inicia o fluxo.
- `docs/superpowers/specs/`: design aprovado.
- `docs/superpowers/plans/`: plano de implementação.

## Publicar com GitHub Pages

1. No repositório GitHub, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/(root)`, então salve.
4. Aguarde o primeiro deploy indicado na mesma página.

Este projeto não usa etapa de build. Atualize o conteúdo em `index.html` e os estilos em `assets/css/styles.css`; o fluxo ilustrativo fica em `assets/js/flow-demo.js`.

## Limites da demonstração

O fluxo de atendimento mostrado é conceitual e não conecta a um número de WhatsApp, agenda, CRM ou provedor de IA. Uma solução real exige descoberta, integrações autorizadas, serviços de backend e decisões de segurança e privacidade específicas da empresa. A conversa sobre clínica é um exemplo fictício e não fornece orientação clínica.

A narrativa visual em etapas foi inspirada no [FlowStory](https://github.com/noyitz/flowstory). Este site usa uma implementação própria, sem incorporar o código ou runtime do FlowStory.
