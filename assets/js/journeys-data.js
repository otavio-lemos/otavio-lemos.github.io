/* 12 production-grade simulated flows with CPF/LGPD gates and full telemetry */
window.JOURNEYS = {
  "sectors": [
    {
      "id": "clinic",
      "index": "01",
      "label": "Clínicas",
      "title": "Cuidado começa com informação clara.",
      "subtitle": "Agenda, exames, convênios e encaminhamento sem a IA assumir decisões clínicas."
    },
    {
      "id": "auto-parts",
      "index": "02",
      "label": "Autopeças",
      "title": "Menos dúvida antes de fechar o pedido.",
      "subtitle": "Aplicação, compatibilidade, estoque e rastreio com regras claras."
    },
    {
      "id": "supermarket",
      "index": "03",
      "label": "Supermercados",
      "title": "Ofertas, pedidos e pós-venda sem surpresa.",
      "subtitle": "Encarte, entrega, trocas e segunda via fiscal com segurança LGPD."
    }
  ],
  "scenarios": [
    {
      "id": "clinic-appointment",
      "sector": "clinic",
      "number": "01",
      "title": "Agendar consulta",
      "subtitle": "Especialidade, gate de CPF e reserva no PEP.",
      "intro": "Solicita especialidade e CPF, valida LGPD, consulta PostgreSQL e PEP/Agenda API.",
      "brand": "Clínica Horizonte",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "patients_db",
        "sub": "Identity & Cache"
      },
      "domain": {
        "title": "PEP / Agenda API",
        "mono": "POST /pep/slots",
        "sub": "slot_available / no_slot"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Oi! Quero agendar uma consulta com cardiologista na próxima semana.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200·18ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Claro! Qual unidade e período você prefere? E me informe seu CPF para eu localizar seu cadastro com segurança.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 27,
          "shortLabel": "masked_pii · 27ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "Unidade Centro, de manhã. CPF ***.456.789-**.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "Gate LGPD aprovado: CPF validado e mascarado (cpf:***.456.789-**) antes do acesso ao banco."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.patients.lookup",
          "status": "200 OK",
          "latencyMs": 19,
          "shortLabel": "200 OK · 19ms",
          "detail": "SELECT id, tier FROM patients WHERE cpf_hash=$1 → patient_id=88421 (active)."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "pep_agenda.get_slots",
          "status": "200 OK",
          "latencyMs": 52,
          "shortLabel": "200·52ms",
          "detail": "POST /pep/slots { unit:'centro', specialty:'cardio' } → slot_available (ter 09h, qui 10h30)."
        },
        {
          "role": "service",
          "text": "Encontrei terça às 9h ou quinta às 10h30 na Unidade Centro. Qual horário fica melhor para você?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 31,
          "shortLabel": "200·31ms",
          "detail": "Resposta enviada via Meta Cloud API."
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
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "pep_agenda.book_slot",
          "status": "201 Created",
          "latencyMs": 58,
          "shortLabel": "201·58ms",
          "detail": "POST /pep/appointments → 201 Created (qui 10h30 · slot_available → reserved)."
        },
        {
          "role": "service",
          "text": "Consulta confirmada para quinta, às 10h30, na Unidade Centro. Se precisar remarcar, é só chamar por aqui.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 28,
          "shortLabel": "200·28ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "clinic-exam-status",
      "sector": "clinic",
      "number": "02",
      "title": "Exame pronto",
      "subtitle": "CPF + protocolo, LIS e confirmação de e-mail mascarado.",
      "intro": "Valida CPF e protocolo no LIS/Exames API e confirma envio via e-mail mascarado.",
      "brand": "Clínica Horizonte",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "patient_ident",
        "sub": "Auth & Opt-in"
      },
      "domain": {
        "title": "LIS / Exames API",
        "mono": "GET /lis/exams",
        "sub": "Async Status Webhook"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Bom dia, quero saber se meu exame já ficou pronto.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Posso conferir agora. Me informe seu CPF e o protocolo do exame para validar seus dados.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.219.830-** e protocolo 583914.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 12,
          "shortLabel": "pii·12ms",
          "detail": "PII mascarado (CPF + e-mail) antes de consultar o módulo laboratorial."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.ident.verify_protocol",
          "status": "200 OK",
          "latencyMs": 21,
          "shortLabel": "200 OK · 21ms",
          "detail": "SELECT email_masked FROM patient_exams WHERE protocol='583914' → a***@email.com."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "lis_exams.get_status",
          "status": "200 OK",
          "latencyMs": 46,
          "shortLabel": "200·46ms",
          "detail": "GET /lis/exams/583914 → status='released', portal_ready=true (sem expor laudo)."
        },
        {
          "role": "service",
          "text": "Seu exame já está pronto! Posso enviar o link seguro do portal para o e-mail cadastrado a***@email.com?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 32,
          "shortLabel": "200·32ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, pode mandar para esse e-mail.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 10,
          "shortLabel": "pii·10ms",
          "detail": "Opt-in de notificação auditado e gravado com hash do CPF."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.audit.record_optin",
          "status": "201 Created",
          "latencyMs": 17,
          "shortLabel": "201 Created · 17ms",
          "detail": "INSERT INTO notification_optin (protocol, masked_target) VALUES ('583914','a***@email.com')."
        },
        {
          "role": "service",
          "text": "Link seguro enviado para a***@email.com! Por privacidade, o laudo fica disponível apenas no portal autenticado.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 29,
          "shortLabel": "200·29ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "clinic-insurance",
      "sector": "clinic",
      "number": "03",
      "title": "Convênio",
      "subtitle": "CPF + carteirinha e API TISS com ressalva de autorização.",
      "intro": "Valida CPF e carteirinha, consulta elegibilidade TISS e encaminha autorização pendente.",
      "brand": "Clínica Horizonte",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "beneficiaries",
        "sub": "Plans & Cache"
      },
      "domain": {
        "title": "TISS / Convênio API",
        "mono": "POST /tiss/auth",
        "sub": "Eligibility Check"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Quero saber se o meu convênio cobre consulta de dermatologia na Unidade Centro.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 19,
          "shortLabel": "200·19ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Vou checar na operadora. Pode me passar seu CPF e o número da carteirinha?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 28,
          "shortLabel": "masked_pii · 28ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.881.304-**, carteirinha 440192837.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "CPF e carteirinha mascarados (LGPD) antes do envio ao gateway TISS."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.plans.match_unit",
          "status": "200 OK",
          "latencyMs": 20,
          "shortLabel": "200 OK · 20ms",
          "detail": "SELECT plan_code FROM beneficiaries WHERE cpf_hash=$1 → ambulatorial_plus."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "tiss_api.check_eligibility",
          "status": "branch_taken",
          "latencyMs": 64,
          "shortLabel": "br·64ms",
          "detail": "POST /tiss/auth → listed=true, prior_auth_required=true (ressalva de autorização)."
        },
        {
          "role": "service",
          "text": "Seu plano consta para dermatologia no Centro, mas depende de autorização prévia da operadora. Quer que a recepção confirme antes de marcar?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 35,
          "shortLabel": "br·35ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, prefiro validar antes.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "domain-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 29,
          "shortLabel": "202 Queued · 29ms",
          "detail": "Ticket #31027 enviado ao Human Desk / Convênios com carteirinha mascarada."
        },
        {
          "role": "service",
          "text": "Pronto! Abri o protocolo #31027 com a recepção. Assim que confirmarem a autorização na operadora, retornam por aqui.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 26,
          "shortLabel": "branch_taken · 26ms",
          "detail": "Confirmação de transbordo humano enviada ao WhatsApp."
        }
      ]
    },
    {
      "id": "clinic-specialty",
      "sector": "clinic",
      "number": "04",
      "title": "Especialidade certa",
      "subtitle": "Catálogo administrativo sem CPF e sem diagnóstico.",
      "intro": "Consulta pública no Catalog Index direto do Router, mantendo sintomas fora da IA.",
      "brand": "Clínica Horizonte",
      "requiresCpf": false,
      "store": {
        "title": "Redis Cache",
        "mono": "specialties_idx",
        "sub": "Public Catalog"
      },
      "domain": {
        "title": "Catalog Index",
        "mono": "GET /catalog/areas",
        "sub": "No CPF Required"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Quero marcar uma consulta para cuidar da pele, mas não sei qual especialidade escolher.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 19,
          "shortLabel": "200·19ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Consigo te mostrar as áreas cadastradas sem avaliar sintomas nem pedir CPF. Prefere alguma unidade?",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "Unidade Centro, qualquer horário à tarde.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "router-domain",
          "tool": "catalog_idx.list_areas",
          "status": "200 OK",
          "latencyMs": 38,
          "shortLabel": "200 OK · 38ms",
          "detail": "GET /catalog/areas?topic=pele&unit=centro → Dermatologia (sem CPF / sem diagnóstico)."
        },
        {
          "role": "service",
          "text": "Para consultas relacionadas à pele, a clínica cadastra Dermatologia na Unidade Centro. Quer que a recepção te ajude a escolher o horário?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 30,
          "shortLabel": "200·30ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, pode chamar a recepção.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "domain-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 27,
          "shortLabel": "202 Queued · 27ms",
          "detail": "Ticket #31088 direcionado à recepção (dúvida administrativa de agendamento)."
        },
        {
          "role": "service",
          "text": "Encaminhei seu pedido para a recepção (protocolo #31088). Eles já assumem por aqui com as opções da tarde.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 25,
          "shortLabel": "branch_taken · 25ms",
          "detail": "Confirmação de transbordo humano enviada ao WhatsApp."
        }
      ]
    },
    {
      "id": "parts-application",
      "sector": "auto-parts",
      "number": "05",
      "title": "Peça por aplicação",
      "subtitle": "Placa/chassi ou CPF/CNPJ, Catalog Index e ERP Estoque.",
      "intro": "Identifica o veículo ou cadastro, busca no Catalog Index e consulta o ERP Estoque API.",
      "brand": "Autopeças Rota",
      "requiresCpf": true,
      "store": {
        "title": "Catalog Index",
        "mono": "vehicle_lookup",
        "sub": "Application Index"
      },
      "domain": {
        "title": "ERP Estoque API",
        "mono": "GET /erp/parts",
        "sub": "Price & Availability"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Preciso de uma pastilha de freio dianteira para o Horizonte 1.0 flex 2020.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Para acertar a aplicação, me informe a placa ou o chassi — ou seu CPF/CNPJ se já tiver cadastro.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 27,
          "shortLabel": "masked_pii · 27ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "Placa ABC1D23, cadastro CPF ***.502.118-**.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "Gate LGPD: placa e CPF mascarados antes da consulta de aplicação e cadastro."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "catalog_idx.by_plate",
          "status": "200 OK",
          "latencyMs": 24,
          "shortLabel": "200 OK · 24ms",
          "detail": "GET /vehicles/ABC1D23 → engine='1.0_flex', year=2020, ref='BP-20'."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "erp_estoque.get_parts",
          "status": "200 OK",
          "latencyMs": 49,
          "shortLabel": "200·49ms",
          "detail": "GET /erp/parts/BP-20?store=centro → qty=4, price=189.90."
        },
        {
          "role": "service",
          "text": "Achei a pastilha BP-20 para o eixo dianteiro: R$ 189,90, com 4 jogos na loja Centro. Quer reservar um para retirada?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 31,
          "shortLabel": "200·31ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, reserva um jogo para hoje.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "erp_estoque.hold_part",
          "status": "201 Created",
          "latencyMs": 56,
          "shortLabel": "201·56ms",
          "detail": "POST /erp/holds → ref='AP-5109', sku='BP-20', expires='18:00'."
        },
        {
          "role": "service",
          "text": "Reserva AP-5109 confirmada até 18h na loja Centro. Pagamento e retirada direto no balcão.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 28,
          "shortLabel": "200·28ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-fitment",
      "sector": "auto-parts",
      "number": "06",
      "title": "Compatibilidade",
      "subtitle": "Validação por chassi/VIN no Fitment DB (compatible / mismatch).",
      "intro": "Decodifica chassi/VIN e checa compatibilidade exata antes de liberar cotação.",
      "brand": "Autopeças Rota",
      "requiresCpf": true,
      "store": {
        "title": "Catalog Index",
        "mono": "vin_decoder",
        "sub": "VIN Specs Cache"
      },
      "domain": {
        "title": "Fitment DB",
        "mono": "POST /fitment/check",
        "sub": "compatible / mismatch"
      },
      "steps": [
        {
          "role": "customer",
          "text": "O amortecedor AM-440 serve no meu sedã 2019?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Para confirmar com precisão, me envia o número do chassi (VIN) do documento.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 24,
          "shortLabel": "masked_pii · 24ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "Chassi 9BWZZZ377VT004251.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.vin_rate_limit",
          "status": "200 OK",
          "latencyMs": 10,
          "shortLabel": "ok·10ms",
          "detail": "VIN validado (17 chars) e auditado com rate limit por sessão."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "catalog_idx.decode_vin",
          "status": "200 OK",
          "latencyMs": 22,
          "shortLabel": "200 OK · 22ms",
          "detail": "GET /vin/9BWZZZ377VT004251 → trim='SX_1.6', suspension='sport'."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "fitment_db.check",
          "status": "branch_taken",
          "latencyMs": 53,
          "shortLabel": "br·53ms",
          "detail": "POST /fitment/check { sku:'AM-440', vin_trim:'sport' } → mismatch (correto: AM-442)."
        },
        {
          "role": "service",
          "text": "Atenção: o AM-440 não é compatível com a suspensão do seu chassi — o código indicado é AM-442. Quer validação de um especialista antes de comprar?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 36,
          "shortLabel": "br·36ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, quero confirmar com o balcão técnico.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "domain-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 29,
          "shortLabel": "202 Queued · 29ms",
          "detail": "Ticket #51042 enviado ao Balcão Técnico com VIN mascarado e alerta mismatch."
        },
        {
          "role": "service",
          "text": "Abri o protocolo #51042 com nossa equipe técnica. Eles confirmam a aplicação exata e te retornam por aqui.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 27,
          "shortLabel": "branch_taken · 27ms",
          "detail": "Confirmação de transbordo humano enviada ao WhatsApp."
        }
      ]
    },
    {
      "id": "parts-stock-price",
      "sector": "auto-parts",
      "number": "07",
      "title": "Estoque e preço",
      "subtitle": "CPF/CNPJ para tabela da conta, Redis Cache e ERP Estoque API.",
      "intro": "Aplica faixa comercial da conta via CPF/CNPJ e lê estoque/preço em tempo real.",
      "brand": "Autopeças Rota",
      "requiresCpf": true,
      "store": {
        "title": "Redis Cache",
        "mono": "account_tier",
        "sub": "Pricing Table Cache"
      },
      "domain": {
        "title": "ERP Estoque API",
        "mono": "GET /erp/sku",
        "sub": "Store Stock & Hold"
      },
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
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Vou conferir agora. Se quiser preço da sua conta ou oficina, me informe seu CPF/CNPJ.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 25,
          "shortLabel": "masked_pii · 25ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CNPJ **.***.412/0001-**.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 10,
          "shortLabel": "pii·10ms",
          "detail": "Gate LGPD: documento fiscal mascarado para resolver tabela comercial."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "redis.account_tier",
          "status": "200 OK",
          "latencyMs": 9,
          "shortLabel": "200 OK · 9ms",
          "detail": "GET cache:tier:cnpj_hash → tier='oficina_parceira' (HIT)."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "erp_estoque.get_sku",
          "status": "200 OK",
          "latencyMs": 44,
          "shortLabel": "200·44ms",
          "detail": "GET /erp/stores/centro/sku/FX-20?tier=oficina → qty=3, price=42.90."
        },
        {
          "role": "service",
          "text": "O filtro FX-20 sai por R$ 42,90 na sua tabela, com 3 unidades na loja Centro. Quer reservar uma até as 17h?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 29,
          "shortLabel": "200·29ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Pode reservar uma até as 17h.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "erp_estoque.reserve_sku",
          "status": "201 Created",
          "latencyMs": 52,
          "shortLabel": "201·52ms",
          "detail": "POST /erp/reservations → ref='62014', store='centro', expires='17:00'."
        },
        {
          "role": "service",
          "text": "Reserva 62014 confirmada até 17h na loja Centro. Retirada direto no balcão.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 27,
          "shortLabel": "200·27ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "parts-delivery",
      "sector": "auto-parts",
      "number": "08",
      "title": "Rastrear pedido / retirada",
      "subtitle": "CPF + nº pedido e OMS / Fulfillment API.",
      "intro": "Autentica titularidade com CPF + pedido e lê status oficial de expedição ou retirada.",
      "brand": "Autopeças Rota",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "orders_auth",
        "sub": "Ownership Check"
      },
      "domain": {
        "title": "OMS / Fulfillment API",
        "mono": "GET /oms/track",
        "sub": "Carrier Events"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Meu pedido 73421 ainda não chegou. Conseguem verificar?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Consigo sim. Me informe seu CPF e confirme o número do pedido para eu validar a consulta.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 25,
          "shortLabel": "masked_pii · 25ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.774.209-**, pedido 73421.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "Validação RBAC/LGPD: CPF confere com titularidade do pedido 73421."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.orders.verify_owner",
          "status": "200 OK",
          "latencyMs": 18,
          "shortLabel": "200 OK · 18ms",
          "detail": "SELECT id FROM orders WHERE id='73421' AND cpf_hash=$1 → verified=true."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "oms.track_order",
          "status": "branch_taken",
          "latencyMs": 61,
          "shortLabel": "br·61ms",
          "detail": "GET /oms/track/73421 → event='route_delay', eta='tomorrow'."
        },
        {
          "role": "service",
          "text": "A transportadora registrou atraso na rota e atualizou a previsão para amanhã. Quer acompanhamento da nossa equipe até a entrega?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 34,
          "shortLabel": "br·34ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, se atrasar amanhã quero falar com alguém.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "domain-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 28,
          "shortLabel": "202 Queued · 28ms",
          "detail": "Ticket #81024 aberto na fila Entregas com evento route_delay e SLA."
        },
        {
          "role": "service",
          "text": "Protocolo #81024 aberto com a equipe de entregas. O caso segue monitorado até a confirmação de recebimento.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 26,
          "shortLabel": "branch_taken · 26ms",
          "detail": "Confirmação de transbordo humano enviada ao WhatsApp."
        }
      ]
    },
    {
      "id": "market-offers",
      "sector": "supermarket",
      "number": "09",
      "title": "Ofertas e encarte",
      "subtitle": "Encarte diário direto no Redis / Promo Index sem CPF.",
      "intro": "Consulta pública de encarte e condições sem exigir CPF nem passar por Policy & Auth.",
      "brand": "Mercado Vila",
      "requiresCpf": false,
      "store": {
        "title": "Redis Cache",
        "mono": "promo_flyer",
        "sub": "Daily Flyer Cache"
      },
      "domain": {
        "title": "Promo Index",
        "mono": "GET /promos/today",
        "sub": "No CPF Required"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Quais são as ofertas do encarte de hoje na loja Centro?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Já estou buscando o encarte atualizado da loja Centro — não precisa de CPF.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 22,
          "shortLabel": "masked_pii · 22ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "router-domain",
          "tool": "promo_idx.get_flyer",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200 OK · 16ms",
          "detail": "GET /promos/today?store=centro → café 500g R$ 18,90 | leite 1L R$ 4,79 (HIT)."
        },
        {
          "role": "service",
          "text": "Destaques de hoje na loja Centro: café tradicional 500 g por R$ 18,90 e leite integral 1 L por R$ 4,79. Quer consultar limite ou validade de algum item?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 31,
          "shortLabel": "200·31ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "O café tem limite de unidades por cliente?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "router-domain",
          "tool": "promo_idx.get_rules",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200 OK · 14ms",
          "detail": "GET /promos/cafe-500g/rules → limit=4, valid_until='22:00'."
        },
        {
          "role": "service",
          "text": "Sim! O café 500 g tem limite de 4 unidades por cadastro e vale até as 22h de hoje.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 27,
          "shortLabel": "200·27ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-delivery-status",
      "sector": "supermarket",
      "number": "10",
      "title": "Status pedido / entrega",
      "subtitle": "CPF + nº pedido e PDV / Orders API.",
      "intro": "Valida CPF + pedido e lê status em tempo real da separação e rota de entrega.",
      "brand": "Mercado Vila",
      "requiresCpf": true,
      "store": {
        "title": "Redis Cache",
        "mono": "delivery_state",
        "sub": "Live Route State"
      },
      "domain": {
        "title": "PDV / Orders API",
        "mono": "GET /orders/status",
        "sub": "Fulfillment & Route"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Quero acompanhar a entrega do meu pedido de hoje.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 16,
          "shortLabel": "200·16ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Claro! Me informe seu CPF e o número do pedido para eu localizar a rota.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 24,
          "shortLabel": "masked_pii · 24ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.310.654-**, pedido 45018.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "Gate LGPD: CPF mascarado antes de validar pedido e endereço de entrega."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "redis.delivery_state",
          "status": "200 OK",
          "latencyMs": 12,
          "shortLabel": "200 OK · 12ms",
          "detail": "GET cache:order:45018 → stage='out_for_delivery', window='14h-18h' (HIT)."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "pdv_orders.get_status",
          "status": "200 OK",
          "latencyMs": 43,
          "shortLabel": "200·43ms",
          "detail": "GET /orders/45018/status → driver_dispatched=true, eta='15:40'."
        },
        {
          "role": "service",
          "text": "Seu pedido 45018 já saiu para entrega! A janela é das 14h às 18h, com previsão estimada por volta de 15h40.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 31,
          "shortLabel": "200·31ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Perfeito, pode me avisar quando estiver chegando?",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "pdv_orders.subscribe_eta",
          "status": "201 Created",
          "latencyMs": 48,
          "shortLabel": "201·48ms",
          "detail": "POST /orders/45018/alerts → 201 Created (trigger='10min_away')."
        },
        {
          "role": "service",
          "text": "Aviso ativado! Te mando uma mensagem aqui quando o entregador estiver a poucos minutos do seu endereço.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 27,
          "shortLabel": "200·27ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    },
    {
      "id": "market-returns",
      "sector": "supermarket",
      "number": "11",
      "title": "Troca ou devolução",
      "subtitle": "CPF + cupom/pedido e Returns Policy Engine.",
      "intro": "Confere cupom fiscal, aplica regras de devolução e encaminha divergências para análise.",
      "brand": "Mercado Vila",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "receipts_db",
        "sub": "Orders & Receipts"
      },
      "domain": {
        "title": "Returns Policy Engine",
        "mono": "POST /returns/eval",
        "sub": "Refund Rules"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Veio um item errado no meu pedido e quero trocar.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Sinto muito por isso! Me informe seu CPF e o número do cupom ou pedido para eu verificar.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 26,
          "shortLabel": "masked_pii · 26ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.908.112-**, cupom 889201.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 15,
          "shortLabel": "200·15ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "shortLabel": "pii·11ms",
          "detail": "Gate LGPD: CPF mascarado; vedada coleta de cartão ou reembolso sem auditoria."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.receipts.fetch",
          "status": "200 OK",
          "latencyMs": 22,
          "shortLabel": "200 OK · 22ms",
          "detail": "SELECT items, paid_at FROM receipts WHERE code='889201' AND cpf_hash=$1 → found."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "returns_engine.eval",
          "status": "branch_taken",
          "latencyMs": 51,
          "shortLabel": "br·51ms",
          "detail": "POST /returns/eval → item_mismatch=true, auto_refund=false, review_required=true."
        },
        {
          "role": "service",
          "text": "Confirmei o cupom 889201 dentro do prazo de troca. Pela nossa política, o estorno ou troca passa pela análise rápida da loja. Posso abrir agora?",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 34,
          "shortLabel": "br·34ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Sim, pode abrir a solicitação.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 13,
          "shortLabel": "200·13ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "handoff",
          "edge": "domain-handoff",
          "tool": "amqp.enqueue_human_desk",
          "status": "202 Queued",
          "latencyMs": 29,
          "shortLabel": "202 Queued · 29ms",
          "detail": "Ticket #92017 enviado ao Human Desk / Pós-venda com evidências do cupom."
        },
        {
          "role": "service",
          "text": "Protocolo #92017 registrado! Nossa equipe confere o item e retorna por aqui com a solução aprovada.",
          "nodeId": "egress",
          "edge": "handoff-egress",
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 27,
          "shortLabel": "branch_taken · 27ms",
          "detail": "Confirmação de transbordo humano enviada ao WhatsApp."
        }
      ]
    },
    {
      "id": "market-fiscal-doc",
      "sector": "supermarket",
      "number": "12",
      "title": "Segunda via / nota / cadastro",
      "subtitle": "CPF, Policy & Auth (LGPD / PII Mask) e ERP Fiscal API.",
      "intro": "Protege dados fiscais com LGPD/PII Mask antes de gerar segunda via da NFC-e no ERP.",
      "brand": "Mercado Vila",
      "requiresCpf": true,
      "store": {
        "title": "PostgreSQL",
        "mono": "fiscal_vault",
        "sub": "Encrypted Docs"
      },
      "domain": {
        "title": "ERP Fiscal API",
        "mono": "POST /fiscal/nfce",
        "sub": "Signed PDF Link"
      },
      "steps": [
        {
          "role": "customer",
          "text": "Preciso da segunda via da nota fiscal da minha compra de ontem.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 17,
          "shortLabel": "200·17ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Posso gerar a segunda via com segurança. Me informe seu CPF para validar o titular.",
          "nodeId": "router",
          "edge": "router-egress",
          "tool": "router.intent_classify",
          "status": "masked_pii",
          "latencyMs": 25,
          "shortLabel": "masked_pii · 25ms",
          "detail": "Intenção classificada pelo Router & Guardrails com PII mascarado."
        },
        {
          "role": "customer",
          "text": "CPF ***.641.028-**.",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 14,
          "shortLabel": "200·14ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "system",
          "nodeId": "policy",
          "edge": "router-policy",
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 12,
          "shortLabel": "pii·12ms",
          "detail": "Gate LGPD obrigatório: CPF validado, mascarado e logado sem PII em texto puro."
        },
        {
          "role": "system",
          "nodeId": "store",
          "edge": "policy-store",
          "tool": "pg.fiscal_vault.locate",
          "status": "200 OK",
          "latencyMs": 23,
          "shortLabel": "200 OK · 23ms",
          "detail": "SELECT doc_key FROM fiscal_vault WHERE cpf_hash=$1 ORDER BY issued_at DESC LIMIT 1."
        },
        {
          "role": "system",
          "nodeId": "domain",
          "edge": "store-domain",
          "tool": "erp_fiscal.issue_copy",
          "status": "200 OK",
          "latencyMs": 59,
          "shortLabel": "200·59ms",
          "detail": "POST /fiscal/nfce/signed-link → 200 OK (expira em 15min · e-mail m***@email.com)."
        },
        {
          "role": "service",
          "text": "Localizei sua nota de ontem! Enviei o link assinado da NFC-e para seu e-mail cadastrado m***@email.com (válido por 15 minutos).",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 33,
          "shortLabel": "200·33ms",
          "detail": "Resposta enviada via Meta Cloud API."
        },
        {
          "role": "customer",
          "text": "Recebi aqui, obrigado!",
          "nodeId": "ingress",
          "edge": "ingress-router",
          "tool": "POST /webhooks/whatsapp",
          "status": "200 OK",
          "latencyMs": 12,
          "shortLabel": "200·12ms",
          "detail": "Payload recebido da Meta Cloud API com assinatura HMAC validada."
        },
        {
          "role": "service",
          "text": "Por nada! Se precisar atualizar seu cadastro ou consultar outra nota, é só chamar por aqui.",
          "nodeId": "egress",
          "edge": "domain-egress",
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 24,
          "shortLabel": "200·24ms",
          "detail": "Resposta enviada via Meta Cloud API."
        }
      ]
    }
  ]
};
