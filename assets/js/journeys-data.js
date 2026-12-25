/* Production-style simulated telemetry and natural WhatsApp flows */
window.JOURNEYS = {
  "sectors": [
    {
      "id": "clinic",
      "index": "01",
      "label": "Clínicas",
      "title": "Cuidado começa com informação clara.",
      "subtitle": "Agenda, exames, convênios e encaminhamento sem a IA assumir decisões clínicas.",
      "dataLayer": {
        "title": "LIS / PEP API",
        "stack": "PostgreSQL · FHIR"
      }
    },
    {
      "id": "auto-parts",
      "index": "02",
      "label": "Autopeças",
      "title": "Menos dúvida antes de fechar o pedido.",
      "subtitle": "Aplicação, disponibilidade, acompanhamento e tratativa com regras claras.",
      "dataLayer": {
        "title": "ERP Estoque API",
        "stack": "Catalog Index"
      }
    },
    {
      "id": "supermarket",
      "index": "03",
      "label": "Supermercados",
      "title": "Lista, preço e entrega sem surpresa.",
      "subtitle": "Preços vigentes, itens em falta e janelas de entrega com transparência.",
      "dataLayer": {
        "title": "PDV / Orders API",
        "stack": "Redis Cache"
      }
    }
  ],
  "scenarios": [
    {
      "id": "clinic-appointment",
      "sector": "clinic",
      "number": "01",
      "title": "Agendar uma consulta",
      "subtitle": "Preferências, disponibilidade e confirmação explícita.",
      "intro": "A pessoa pede um horário; o sistema consulta a agenda e só reserva após a confirmação.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Agenda · FHIR",
      "steps": [
        {
          "role": "customer",
          "text": "Oi! Quero marcar uma consulta com cardiologista na próxima semana.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200·18ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Claro! Qual unidade você prefere e qual período funciona melhor? Vou consultar as opções disponíveis.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 28,
          "shortLabel": "masked_pii · 28ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Unidade Centro, de manhã. Já sou paciente da clínica.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "Escopo validado: unidade Centro, cardiologia, sem coleta de dados clínicos sensíveis."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.get_slots",
          "status": "200 OK",
          "latencyMs": 54,
          "shortLabel": "200 OK · 54ms",
          "detail": "SELECT slots unidade=centro especialidade=cardio periodo=manha → 2 horários livres."
        },
        {
          "role": "service",
          "text": "Encontrei terça às 9h ou quinta às 10h30 na Unidade Centro. Qual você prefere?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 32,
          "shortLabel": "branch_taken · 32ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Quinta às 10h30, por favor.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.book_slot",
          "status": "201 Created",
          "latencyMs": 61,
          "shortLabel": "201 Created · 61ms",
          "detail": "POST /appointments → slot quinta 10h30 reservado com confirmação explícita."
        },
        {
          "role": "service",
          "text": "Consulta confirmada para quinta, às 10h30, na Unidade Centro. Qualquer ajuste é só me avisar por aqui.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 29,
          "shortLabel": "200 OK · 29ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "clinic-exam-status",
      "sector": "clinic",
      "number": "02",
      "title": "Verificar se um exame está pronto",
      "subtitle": "Validação cadastral e aviso por e-mail autorizado.",
      "intro": "Consulta status do laboratório sem expor laudos no chat e dispara aviso via webhook quando liberado.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Laboratório · LIS",
      "steps": [
        {
          "role": "customer",
          "text": "Bom dia. Meu exame já ficou pronto?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Posso verificar para você. Me informe o protocolo do pedido para eu validar com segurança.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "O protocolo é 583914. Pode conferir.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 12,
          "shortLabel": "OK·12ms",
          "detail": "Validação de protocolo e máscara de PII aplicadas antes da consulta ao LIS."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.get_exam_status",
          "status": "200 OK",
          "latencyMs": 48,
          "shortLabel": "200 OK · 48ms",
          "detail": "GET /exams/583914 → status='processing', eta='next_week', email='a***@email.com'."
        },
        {
          "role": "service",
          "text": "O exame ainda está em processamento, com previsão para a próxima semana. No seu cadastro o e-mail é a***@email.com — esse endereço está correto?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 35,
          "shortLabel": "branch_taken · 35ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, está correto.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Quer que eu te avise por e-mail assim que o resultado for liberado? O link abre direto no portal seguro.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 28,
          "shortLabel": "branch_taken · 28ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, pode avisar quando estiver pronto.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.record_optin",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "OK·11ms",
          "detail": "Consentimento opt-in registrado para a***@email.com; nenhum laudo trafega no chat."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.webhook_released",
          "status": "200 OK",
          "latencyMs": 42,
          "shortLabel": "200 OK · 42ms",
          "detail": "POST /webhooks/lis { protocol:'583914', status:'released' } → e-mail seguro disparado."
        },
        {
          "role": "service",
          "text": "Seu exame acabou de ser liberado! Enviei um link seguro para a***@email.com acessar o laudo no portal.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 30,
          "shortLabel": "200 OK · 30ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "clinic-insurance",
      "sector": "clinic",
      "number": "03",
      "title": "Consultar atendimento por convênio",
      "subtitle": "Rede, plano e procedimento com ressalva de autorização.",
      "intro": "Consulta relação credenciada e encaminha elegibilidade pendente para a recepção.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Convênios · PEP",
      "steps": [
        {
          "role": "customer",
          "text": "Vocês atendem o plano Ambulatorial da Saúde Plus?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 19,
          "shortLabel": "200·19ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Posso verificar na rede credenciada. Qual especialidade e unidade você procura?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 27,
          "shortLabel": "masked_pii · 27ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Consulta de dermatologia na Unidade Centro.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "Política: listagem não garante cobertura; exige validação humana de elegibilidade."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.check_plan",
          "status": "200 OK",
          "latencyMs": 52,
          "shortLabel": "200 OK · 52ms",
          "detail": "GET /insurance/network?plan=ambulatorial&specialty=dermato → listed=true, auth_required=true."
        },
        {
          "role": "service",
          "text": "Esse plano consta para dermatologia na Unidade Centro, mas a elegibilidade precisa ser validada na operadora antes do agendamento. Quer que eu abra essa verificação com a recepção?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 38,
          "shortLabel": "branch_taken · 38ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, prefiro confirmar antes de marcar.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "data-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 29,
          "shortLabel": "202 Queued · 29ms",
          "detail": "Ticket #31027 enfileirado para Recepção / Convênios com plano, unidade e especialidade."
        },
        {
          "role": "service",
          "text": "Pronto! Abri o protocolo #31027 com a recepção. Assim que validarem com a operadora, retornam por aqui antes de reservar qualquer horário.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 26,
          "shortLabel": "branch_taken · 26ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "clinic-specialty",
      "sector": "clinic",
      "number": "04",
      "title": "Encontrar a especialidade certa",
      "subtitle": "Catálogo administrativo, sem diagnóstico automatizado.",
      "intro": "Cruza tema administrativo com o catálogo cadastrado, mantendo sintomas fora da IA.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Catálogo · PEP",
      "steps": [
        {
          "role": "customer",
          "text": "Quero marcar uma consulta para cuidar da pele, mas não sei qual especialidade escolher.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 20,
          "shortLabel": "200·20ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Consigo listar as áreas disponíveis sem avaliar sintomas. Qual unidade e período você prefere?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 30,
          "shortLabel": "masked_pii · 30ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Unidade Centro, qualquer horário à tarde.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 9,
          "shortLabel": "OK·9ms",
          "detail": "Guardrail clínico ativo: bloqueada inferência diagnóstica; consulta restrita ao catálogo."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.list_specialties",
          "status": "200 OK",
          "latencyMs": 44,
          "shortLabel": "200 OK · 44ms",
          "detail": "GET /catalog/specialties?tag=pele&unit=centro → Dermatologia (qua 14h, sex 16h)."
        },
        {
          "role": "service",
          "text": "Para consultas relacionadas à pele, temos Dermatologia. Há horário na quarta às 14h ou na sexta às 16h.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 31,
          "shortLabel": "branch_taken · 31ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Quarta às 14h. Pode confirmar para mim?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "lis_pep.book_slot",
          "status": "201 Created",
          "latencyMs": 58,
          "shortLabel": "201 Created · 58ms",
          "detail": "POST /appointments → Dermatologia reservada (qua 14h · Unidade Centro)."
        },
        {
          "role": "service",
          "text": "Consulta confirmada para quarta às 14h na Unidade Centro. Dúvidas clínicas ficam diretamente com a equipe de saúde.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 28,
          "shortLabel": "200 OK · 28ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-fitment",
      "sector": "auto-parts",
      "number": "05",
      "title": "Confirmar compatibilidade da peça",
      "subtitle": "Dados do veículo, catálogo e validação quando necessário.",
      "intro": "Verifica aplicação no catálogo técnico e aciona validação em itens de segurança.",
      "brand": "Autopeças Rota",
      "externalSystem": "Catalog Index",
      "steps": [
        {
          "role": "customer",
          "text": "Preciso de uma pastilha de freio dianteira para um Horizonte 1.0 flex, ano 2020.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Para conferir a aplicação certa, me confirma a versão e o eixo. Se tiver o código da peça, ajuda bastante.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Versão 1.0 flex, eixo dianteiro. Não tenho o código agora.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 11,
          "shortLabel": "OK·11ms",
          "detail": "Item de segurança (freio): exigir confirmação técnica antes da cotação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "catalog_idx.match_fitment",
          "status": "200 OK",
          "latencyMs": 46,
          "shortLabel": "200 OK · 46ms",
          "detail": "POST /catalog/fitment → ref='BP-20', unique_match=true, requires_review=true."
        },
        {
          "role": "service",
          "text": "Encontrei a referência BP-20 para o eixo dianteiro dessa versão. Como é item de segurança, posso pedir uma validação técnica rápida antes de passar o preço?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 33,
          "shortLabel": "branch_taken · 33ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, quero ter certeza antes de comprar.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "catalog_idx.verify_safety",
          "status": "200 OK",
          "latencyMs": 64,
          "shortLabel": "200 OK · 64ms",
          "detail": "GET /catalog/verify/BP-20?axis=front → verified=true (validação técnica aprovada)."
        },
        {
          "role": "service",
          "text": "Aplicação confirmada: referência BP-20 para o eixo dianteiro. Se quiser, já consulto estoque e valor na loja Centro.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 30,
          "shortLabel": "200 OK · 30ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-stock-price",
      "sector": "auto-parts",
      "number": "06",
      "title": "Consultar estoque e preço",
      "subtitle": "Disponibilidade por loja, preço vigente e reserva opcional.",
      "intro": "Consulta SKU em tempo real no ERP e só reserva após confirmação do cliente.",
      "brand": "Autopeças Rota",
      "externalSystem": "ERP Estoque",
      "steps": [
        {
          "role": "customer",
          "text": "Quanto custa o filtro de óleo FX-20 na loja Centro? Tem hoje?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Vou checar preço e estoque da loja Centro agora — sem reservar ainda.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 24,
          "shortLabel": "masked_pii · 24ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Pode conferir só nessa loja, por favor.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "Escopo: leitura restrita à unidade Centro; escrita de reserva requer opt-in."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "erp_estoque.get_sku",
          "status": "200 OK",
          "latencyMs": 49,
          "shortLabel": "200 OK · 49ms",
          "detail": "GET /erp/stores/centro/sku/FX-20 → qty=3, price=42.90, valid='today'."
        },
        {
          "role": "service",
          "text": "O filtro FX-20 está R$ 42,90 hoje, com 3 unidades na loja Centro. Quer que eu reserve uma até as 17h?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 29,
          "shortLabel": "branch_taken · 29ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, pode reservar uma até as 17h.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "erp_estoque.reserve_sku",
          "status": "201 Created",
          "latencyMs": 57,
          "shortLabel": "201 Created · 57ms",
          "detail": "POST /erp/reservations → ref='62014', store='centro', expires='17:00'."
        },
        {
          "role": "service",
          "text": "Reserva confirmada até 17h na loja Centro (código 62014). O pagamento e a retirada são feitos direto no balcão.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 27,
          "shortLabel": "200 OK · 27ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-delivery",
      "sector": "auto-parts",
      "number": "07",
      "title": "Acompanhar pedido e entrega",
      "subtitle": "Status oficial da transportadora e escalonamento em atraso.",
      "intro": "Lê eventos oficiais de rastreio e encaminha atrasos para a equipe de entregas.",
      "brand": "Autopeças Rota",
      "externalSystem": "Rastreio · ERP",
      "steps": [
        {
          "role": "customer",
          "text": "Meu pedido 73421 ainda não chegou. Conseguem ver o que aconteceu?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Vou conferir o último evento da transportadora e o prazo oficial para você.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 25,
          "shortLabel": "masked_pii · 25ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "O prazo era hoje. Preciso saber quando recebo.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "Regra: proibido estimar prazo fora do retorno oficial da transportadora."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "erp_estoque.track_order",
          "status": "200 OK",
          "latencyMs": 68,
          "shortLabel": "200 OK · 68ms",
          "detail": "GET /orders/73421/tracking → event='route_delay', eta='tomorrow'."
        },
        {
          "role": "service",
          "text": "A transportadora registrou uma ocorrência na rota e atualizou a previsão para amanhã. Quer que eu acione a equipe para acompanhar até a entrega?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 36,
          "shortLabel": "branch_taken · 36ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, se não chegar amanhã quero falar com alguém.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "data-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 28,
          "shortLabel": "202 Queued · 28ms",
          "detail": "Ticket #81024 aberto na fila Entregas com evento route_delay e SLA de retorno."
        },
        {
          "role": "service",
          "text": "Protocolo #81024 vinculado à equipe de entregas. O caso segue em aberto e, se a entrega atrasar amanhã, eles te chamam por aqui.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 26,
          "shortLabel": "branch_taken · 26ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-warranty",
      "sector": "auto-parts",
      "number": "08",
      "title": "Solicitar troca ou avaliação de garantia",
      "subtitle": "Protocolo, política aplicável e retorno da equipe.",
      "intro": "Abre análise de divergência seguindo a política vigente, sem aprovação automática.",
      "brand": "Autopeças Rota",
      "externalSystem": "Política · ERP",
      "steps": [
        {
          "role": "customer",
          "text": "Recebi uma peça diferente da que pedi. Como solicito a troca?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200·18ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Sinto muito por isso! Me passa o número do pedido e como está a embalagem para eu checar a política.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 27,
          "shortLabel": "masked_pii · 27ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Pedido 73421. A embalagem ainda está fechada.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 11,
          "shortLabel": "OK·11ms",
          "detail": "Bloqueio: coleta de pagamento vedada no chat; troca exige análise humana."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "erp_estoque.check_policy",
          "status": "200 OK",
          "latencyMs": 53,
          "shortLabel": "200 OK · 53ms",
          "detail": "GET /orders/73421/return-policy → item_mismatch=true, eligible_review=true."
        },
        {
          "role": "service",
          "text": "Identifiquei a divergência no pedido 73421 e já dá para abrir a análise com a equipe de trocas. Posso registrar agora?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 31,
          "shortLabel": "branch_taken · 31ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Pode abrir. Quero saber como devolver a peça.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "data-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 30,
          "shortLabel": "202 Queued · 30ms",
          "detail": "Ticket #82031 enfileirado em Trocas & Garantias com dados mínimos do pedido."
        },
        {
          "role": "service",
          "text": "Solicitação #82031 enviada à equipe de trocas. Eles retornam por aqui com a análise e as instruções de devolução.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 27,
          "shortLabel": "branch_taken · 27ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-shopping-list",
      "sector": "supermarket",
      "number": "09",
      "title": "Montar e cadastrar uma lista",
      "subtitle": "Itens, quantidades e revisão antes de salvar.",
      "intro": "Estrutura itens em linguagem natural e salva a lista sem criar pedido nem cobrança.",
      "brand": "Mercado Vila",
      "externalSystem": "Catalog · Orders",
      "steps": [
        {
          "role": "customer",
          "text": "Quero montar uma lista: dois litros de leite integral, um café de 500 g e seis bananas.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 19,
          "shortLabel": "200·19ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Anotado! Alguma marca específica para o leite ou tipo para o café?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Qualquer leite integral. Café tradicional, pacote de 500 g.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 9,
          "shortLabel": "OK·9ms",
          "detail": "Regra: salvar apenas após revisão final; proibir substituição sem aval."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "pdv_orders.parse_list",
          "status": "200 OK",
          "latencyMs": 41,
          "shortLabel": "200 OK · 41ms",
          "detail": "POST /lists/parse → 3 itens estruturados (unambiguous=true, total_alerts=0)."
        },
        {
          "role": "service",
          "text": "Ficou assim: 2 L de leite integral, 1 café tradicional 500 g e 6 bananas. Posso salvar como “Compras da semana”?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 30,
          "shortLabel": "branch_taken · 30ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim. Se faltar algum item, não substitua sem perguntar.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "pdv_orders.save_list",
          "status": "201 Created",
          "latencyMs": 47,
          "shortLabel": "201 Created · 47ms",
          "detail": "POST /lists → saved='Compras da semana', allow_substitution=false."
        },
        {
          "role": "service",
          "text": "Lista “Compras da semana” salva com aviso para perguntar antes de substituir. Quando quiser, consulto preços ou agendo a entrega.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 28,
          "shortLabel": "200 OK · 28ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-price-offer",
      "sector": "supermarket",
      "number": "10",
      "title": "Consultar preço e condições de oferta",
      "subtitle": "Loja, fidelidade e encaminhamento em divergência de etiqueta.",
      "intro": "Consulta preço promocional no cache Redis e encaminha divergência de gôndola à gerência.",
      "brand": "Mercado Vila",
      "externalSystem": "Redis · Preços",
      "steps": [
        {
          "role": "customer",
          "text": "Quanto está o café de 500 g na loja Centro? Vi uma oferta ontem.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Vou consultar a oferta vigente nessa loja. Você tem cadastro no programa de fidelidade?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 25,
          "shortLabel": "masked_pii · 25ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Sim, sou cadastrado.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 12,
          "shortLabel": "200·12ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "Validação de loja Centro, validade da promoção e CPF/fidelidade vinculado."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "redis_cache.get_promo",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200 OK · 18ms",
          "detail": "GET cache:promo:centro:cafe-500g → price=18.90, limit=4, loyalty=true (HIT)."
        },
        {
          "role": "service",
          "text": "Hoje o café 500 g sai por R$ 18,90 para clientes fidelidade (limite de 4 unidades por cadastro).",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 29,
          "shortLabel": "branch_taken · 29ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Na etiqueta da gôndola está R$ 16,90. Como resolvo essa diferença?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "data-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 27,
          "shortLabel": "202 Queued · 27ms",
          "detail": "Ticket #92011 encaminhado para Gerência Loja Centro (divergência R$ 18,90 vs R$ 16,90)."
        },
        {
          "role": "service",
          "text": "Acionei a gerência da loja Centro com o protocolo #92011 para conferir a etiqueta e confirmar o menor valor antes do caixa.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 26,
          "shortLabel": "branch_taken · 26ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-missing-item",
      "sector": "supermarket",
      "number": "11",
      "title": "Tratar item faltante ou substituição",
      "subtitle": "Auditoria de separação e cobrança com retorno humano.",
      "intro": "Cruza pedido, separação e nota antes de escalar possível estorno para a equipe.",
      "brand": "Mercado Vila",
      "externalSystem": "PDV / Orders",
      "steps": [
        {
          "role": "customer",
          "text": "Faltou um item no meu pedido 45018 e veio uma substituição que não pedi.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200·18ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Sinto muito! Vou cruzar o pedido com a separação agora. Não aprovo nenhuma outra troca sem sua permissão.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 28,
          "shortLabel": "masked_pii · 28ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Quero o produto original, não a alternativa que enviaram.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 11,
          "shortLabel": "OK·11ms",
          "detail": "Regra financeira: nenhum reembolso automático sem auditoria da loja."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "pdv_orders.audit_order",
          "status": "200 OK",
          "latencyMs": 62,
          "shortLabel": "200 OK · 62ms",
          "detail": "GET /orders/45018/audit → missing_item=true, billed=true, unauthorized_sub=true."
        },
        {
          "role": "service",
          "text": "Confirmei que o item original faltou e houve cobrança na nota. Posso abrir a revisão de cobrança com a loja agora?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 33,
          "shortLabel": "branch_taken · 33ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Sim, quero que confiram a cobrança.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "data-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 29,
          "shortLabel": "202 Queued · 29ms",
          "detail": "Ticket #92017 criado em Auditoria / Estornos com evidência da separação."
        },
        {
          "role": "service",
          "text": "Protocolo #92017 registrado com a equipe da loja. Eles conferem a cobrança e retornam por aqui com a solução aprovada.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 27,
          "shortLabel": "branch_taken · 27ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-delivery-slot",
      "sector": "supermarket",
      "number": "12",
      "title": "Agendar uma entrega",
      "subtitle": "Área de atendimento, janela livre e confirmação de taxa.",
      "intro": "Valida CEP sem expor endereço completo no chat e reserva apenas após aceite.",
      "brand": "Mercado Vila",
      "externalSystem": "Logistics · PDV",
      "steps": [
        {
          "role": "customer",
          "text": "Quero agendar a entrega da minha lista para amanhã à tarde.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "service",
          "text": "Vou verificar a área e as janelas abertas sem reservar ainda. Pode usar o endereço do cadastro?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada com mascaramento de PII antes de responder."
        },
        {
          "role": "customer",
          "text": "Pode sim, usa o que já está cadastrado.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.rbac_lgpd_check",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "OK·10ms",
          "detail": "LGPD: validação por CEP/raio sem exibir endereço completo no chat."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "pdv_orders.get_windows",
          "status": "200 OK",
          "latencyMs": 47,
          "shortLabel": "200 OK · 47ms",
          "detail": "GET /delivery/windows?day=tomorrow&period=afternoon → window='14h-18h', fee=8.00."
        },
        {
          "role": "service",
          "text": "Tenho janela livre amanhã das 14h às 18h, com taxa de R$ 8,00. Confirma a reserva no endereço cadastrado?",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "egress.whatsapp_send",
          "status": "branch_taken",
          "latencyMs": 31,
          "shortLabel": "branch_taken · 31ms",
          "detail": "Resposta montada a partir do retorno do domínio e enviada ao cliente."
        },
        {
          "role": "customer",
          "text": "Confirmo o endereço, a janela e a taxa.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API e enfileirado para classificação."
        },
        {
          "role": "system",
          "nodeId": "data",
          "edge": "policy-data",
          "tool": "pdv_orders.book_window",
          "status": "201 Created",
          "latencyMs": 55,
          "shortLabel": "201 Created · 55ms",
          "detail": "POST /delivery/reservations → slot='14h-18h', fee=8.00, status='reserved'."
        },
        {
          "role": "service",
          "text": "Entrega agendada para amanhã, das 14h às 18h. Se precisar alterar ou cancelar, é só chamar por aqui.",
          "nodeId": "egress",
          "edge": "data-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 28,
          "shortLabel": "200 OK · 28ms",
          "detail": "Mensagem final entregue via Meta Cloud API."
        }
      ]
    }
  ]
};
