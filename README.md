# Otavo Lemos — Atendimento que evolui

Site estático para apresentar uma proposta de evolução do atendimento com IA e WhatsApp, documentar a arquitetura e facilitar a continuidade do trabalho.

## Demonstrações de atendimento

A página apresenta 12 jornadas fictícias, organizadas em três segmentos. Cada exemplo intercala, em ordem, mensagens do cliente, respostas do atendimento e ações de bastidor:

- **Clínicas:** agendamento; situação do exame, do processamento à liberação com aviso autorizado por e-mail; convênio; especialidade.
- **Autopeças:** compatibilidade; estoque e preço; pedido e entrega; troca ou garantia.
- **Supermercados:** lista de compras; preço e oferta; item faltante ou substituição; agendamento da entrega.

Cada jornada mantém a conversa em uma única linha do tempo e mostra, no ponto de decisão, dois caminhos alternativos conectados. Em cada caminho, ficam visíveis a resposta do atendimento, a ação ou consentimento do cliente e o desfecho: resolvido, adiado ou encaminhado. No celular, os caminhos são empilhados para leitura.

## Contato

O formulário abre um rascunho no aplicativo de e-mail da pessoa visitante; ela revisa e envia a mensagem. O endereço de destino não aparece como texto ou link visível na página. O site estático não armazena os dados nem envia mensagens em segundo plano.

Os cenários são qualitativos e foram escolhidos para demonstrar os fluxos solicitados. A consulta pública ao Reclame Aqui não permitiu validar uma frequência ou ranking de reclamações; a página não afirma que os exemplos são as maiores reclamações de cada setor.

## Estrutura

- `index.html`: conteúdo da página e das 12 jornadas.
- `assets/css/styles.css`: apresentação visual e layouts responsivos.
- `assets/js/flow-demo.js`: animação opcional que percorre a própria linha do tempo; o conteúdo permanece disponível sem JavaScript.
- `docs/superpowers/specs/`: decisões de design, escopo e limites da proposta.
- `docs/superpowers/plans/`: etapas de implementação.

## Continuidade e validação

O projeto não requer dependências nem etapa de build. Edite o HTML e o CSS diretamente e execute os testes com ferramentas já disponíveis:

```sh
python3 -m unittest discover -s tests
node --test tests/flow-demo.test.mjs
node --check assets/js/flow-demo.js
```

## Publicar com GitHub Pages

1. No repositório GitHub, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/(root)`, então salve.
4. Aguarde a confirmação do deploy na mesma página.

## Limites da demonstração

As jornadas são conceituais: não conectam a um número de WhatsApp, agenda, convênio, laboratório, catálogo, estoque, preço, pedido, pagamento, endereço ou transportadora. Não coletam dados reais nem realizam agendamentos, reservas, compras, notificações ou envios. Uma solução real exige descoberta, integrações autorizadas, backend, regras operacionais e decisões de segurança e privacidade específicas da empresa.

O conteúdo sobre clínicas não fornece orientação clínica, diagnóstico, cobertura garantida ou resultado de exame. O exemplo de exame confirma o endereço cadastrado de forma mascarada e pede consentimento antes de demonstrar um aviso com link seguro; nenhum laudo é enviado pelo WhatsApp.

A narrativa visual foi inspirada no [FlowStory](https://github.com/noyitz/flowstory). Este site usa uma implementação própria, sem incorporar seu código ou runtime.
