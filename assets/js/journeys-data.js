/* Generated automated end-to-end flows (webhook / API / rules — no fake chat choices) */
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
      "subtitle": "Aplicação, disponibilidade, acompanhamento e tratativa com regras claras."
    },
    {
      "id": "supermarket",
      "index": "03",
      "label": "Supermercados",
      "title": "Lista, preço e entrega sem surpresa.",
      "subtitle": "Confirmação antes de salvar, substituir ou agendar um pedido."
    }
  ],
  "scenarios": [
    {
      "id": "clinic-appointment",
      "sector": "clinic",
      "number": "01",
      "title": "Agendar uma consulta",
      "subtitle": "Preferências, disponibilidade e confirmação explícita.",
      "intro": "A pessoa pede um horário; o atendimento consulta a agenda e só reserva depois da escolha.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Agenda da Clínica",
      "steps": [
        {
          "role": "customer",
          "text": "Oi! Quero marcar uma consulta com cardiologista na próxima semana.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Claro. Qual unidade você prefere e qual período funciona melhor? Vou consultar as opções disponíveis.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Unidade Centro, de manhã. Já sou paciente da clínica.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Valida unidade Centro, especialidade cardiologia e janela desejada antes de consultar a agenda."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/agenda/slots?unidade=centro&especialidade=cardio&periodo=manha → 200 OK (2 horários)"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "2 horários livres",
          "backendLog": "Retorno automático da agenda: terça 9h e quinta 10h30 disponíveis. Aguardando escolha do cliente."
        },
        {
          "role": "service",
          "text": "Encontrei terça às 9h ou quinta às 10h30. Qual você prefere?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Quinta às 10h30, por favor.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "horário reservado",
          "backendLog": "POST /api/agenda/reservas → 201 Created (quinta 10h30 · Unidade Centro)."
        },
        {
          "role": "service",
          "text": "Consulta fictícia confirmada para quinta, às 10h30, na Unidade Centro. Agendamento concluído após sua confirmação.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "clinic-exam-status",
      "sector": "clinic",
      "number": "02",
      "title": "Verificar se um exame está pronto",
      "subtitle": "Validação cadastral e aviso por e-mail autorizado.",
      "intro": "O exemplo começa com o exame ainda em processamento e acompanha a liberação posterior. O resultado nunca é exposto no WhatsApp.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Status Laboratório",
      "steps": [
        {
          "role": "customer",
          "text": "Bom dia. Meu exame já ficou pronto?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Posso verificar. Para proteger seus dados, informe o protocolo do pedido; a validação do cadastro segue o processo seguro da clínica.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Tenho o protocolo fictício 583914. Pode conferir.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Valida protocolo 583914 e exige confirmação do e-mail mascarado antes de registrar qualquer notificação."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/laboratorio/status/583914 → 200 OK { status: 'em_processamento' }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "em processamento",
          "backendLog": "Status retornado pelo laboratório: em processamento. Previsão oficial: próxima semana. Nenhum laudo é acessado."
        },
        {
          "role": "service",
          "text": "O exame ainda não está pronto. A previsão oficial registrada é para a próxima semana. No cadastro validado, o e-mail aparece como a***@exemplo.invalid. Esse endereço continua correto?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim, confirmo o e-mail mascarado que está no meu cadastro.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "service",
          "text": "Obrigada. Quer que eu registre sua autorização para receber uma notificação por e-mail quando o exame for liberado?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim, autorizo o aviso quando estiver pronto.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "aviso autorizado",
          "backendLog": "Consentimento registrado (opt-in de notificação) para e-mail mascarado. Nenhuma mensagem disparada antes da liberação."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "webhook: liberado",
          "backendLog": "POST /webhook/laboratorio { protocolo: '583914', status: 'liberado' } → dispara apenas link seguro ao e-mail confirmado."
        },
        {
          "role": "service",
          "text": "O exame foi liberado e o aviso fictício foi enviado ao e-mail cadastrado confirmado. O laudo pode ser consultado apenas no ambiente seguro indicado pela clínica.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "aviso enviado",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "clinic-insurance",
      "sector": "clinic",
      "number": "03",
      "title": "Consultar atendimento por convênio",
      "subtitle": "Rede, plano e procedimento com ressalva de autorização.",
      "intro": "A consulta esclarece a informação disponível, sem tratar uma checagem inicial como garantia de cobertura.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Base de Convênios",
      "steps": [
        {
          "role": "customer",
          "text": "Vocês atendem o Convênio Exemplo no plano Ambulatorial?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Posso consultar a informação disponível. Qual especialidade ou procedimento e qual unidade você procura?",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Consulta de dermatologia na Unidade Centro.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Confere operadora, plano Ambulatorial, especialidade e unidade sem tratar listagem como garantia de cobertura."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/convenios/elegibilidade?plano=ambulatorial&esp=dermato&unidade=centro → 200 OK (requer validação)"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "requer validação",
          "backendLog": "Plano listado na relação da unidade, mas elegibilidade/autorização pendente na operadora. Encaminha à recepção."
        },
        {
          "role": "service",
          "text": "A relação atual indica esse plano para dermatologia nesta unidade, mas não confirma elegibilidade nem eventual autorização.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Quero validar com a operadora antes de marcar.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "equipe acionada",
          "backendLog": "POST /api/tickets/recepcao → protocolo 31027 aberto com contexto mínimo (sem dados sensíveis)."
        },
        {
          "role": "service",
          "text": "Protocolo fictício 31027 registrado. A recepção confirmará a elegibilidade com a operadora antes do agendamento; nenhuma consulta está marcada nem a cobertura garantida.",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "transbordo humano",
          "backendLog": "transbordo concluído · atendimento encaminhado à equipe"
        }
      ]
    },
    {
      "id": "clinic-specialty",
      "sector": "clinic",
      "number": "04",
      "title": "Encontrar a especialidade certa",
      "subtitle": "Catálogo administrativo, sem diagnóstico automatizado.",
      "intro": "A automação pode localizar especialidades cadastradas; não avalia sintomas nem substitui orientação de saúde.",
      "brand": "Clínica Horizonte",
      "externalSystem": "Catálogo de Especialidades",
      "steps": [
        {
          "role": "customer",
          "text": "Quero marcar uma consulta para cuidar da pele, mas não sei qual especialidade escolher.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Posso mostrar as áreas disponíveis, mas não avaliar sintomas. Você prefere alguma unidade ou período?",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Unidade Centro, qualquer horário à tarde.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Bloqueia inferência clínica/diagnóstico; consulta apenas o catálogo administrativo cadastrado pela clínica."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/catalogo/especialidades?tema=pele&periodo=tarde → 200 OK (Dermatologia · 2 horários)"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "Dermatologia · 2h",
          "backendLog": "Retorno administrativo: Dermatologia (quarta 14h ou sexta 16h). Sem sugestão clínica automatizada."
        },
        {
          "role": "service",
          "text": "A clínica cadastra Dermatologia para consultas relacionadas à pele. Há horário na quarta às 14h ou na sexta às 16h.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Quarta às 14h. Pode confirmar para mim?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "horário reservado",
          "backendLog": "POST /api/agenda/reservas → 201 Created (Dermatologia · quarta 14h · Unidade Centro)."
        },
        {
          "role": "service",
          "text": "Consulta confirmada para quarta às 14h na Unidade Centro. Dúvidas clínicas podem ser tratadas diretamente com a equipe de saúde.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "parts-fitment",
      "sector": "auto-parts",
      "number": "05",
      "title": "Confirmar compatibilidade da peça",
      "subtitle": "Dados do veículo, catálogo e validação quando necessário.",
      "intro": "A compatibilidade exige dados corretos; se o catálogo não for conclusivo, o atendimento não arrisca uma confirmação.",
      "brand": "Autopeças Rota",
      "externalSystem": "Catálogo de Peças",
      "steps": [
        {
          "role": "customer",
          "text": "Preciso de uma pastilha de freio dianteira para o fictício Horizonte 1.0 flex, ano 2020.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Para localizar a aplicação correta, preciso saber a versão e se é eixo dianteiro ou traseiro. Se tiver o código da peça, ajuda na conferência.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Versão 1.0 flex, eixo dianteiro. Ainda não tenho o código.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Por ser item de segurança (freio), exige confirmação de versão/eixo e validação técnica antes de cotar."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/catalogo/aplicacao?veiculo=horizonte-2020-1.0&eixo=dianteiro → 200 OK (ref. BP-20)"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "ref. BP-20 · validar",
          "backendLog": "Aplicação única encontrada (BP-20). Como é componente de segurança, aciona validação técnica."
        },
        {
          "role": "service",
          "text": "O catálogo aponta a referência fictícia BP-20 para o eixo dianteiro dessa configuração. Como é um componente de segurança, vou pedir uma validação técnica antes de cotar.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim. Quero ter certeza antes de comprar.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "validado técnico",
          "backendLog": "GET /api/catalogo/validacao-tecnica/BP-20 → confirmado pelo especialista para eixo dianteiro."
        },
        {
          "role": "service",
          "text": "Aplicação validada para o veículo informado: BP-20 no eixo dianteiro. A próxima etapa é consultar estoque e preço na loja Centro.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "parts-stock-price",
      "sector": "auto-parts",
      "number": "06",
      "title": "Consultar estoque e preço",
      "subtitle": "Produto e unidade definidos, cotação com validade.",
      "intro": "Disponibilidade e preço só podem ser informados com uma consulta atual à unidade escolhida.",
      "brand": "Autopeças Rota",
      "externalSystem": "Estoque e Preços",
      "steps": [
        {
          "role": "customer",
          "text": "Quanto custa o filtro de óleo modelo FX-20 na loja Centro? Tem disponível hoje?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Vou verificar o cadastro do produto, o preço vigente e o estoque dessa unidade. A consulta ainda não reserva a peça.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Pode conferir só nessa loja, por favor.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Consulta restrita à loja Centro, sem bloquear ou reservar estoque antes da confirmação explícita."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/estoque/lojas/centro/sku/FX-20 → 200 OK { qtd: 3, preco: 42.90 }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "3 un. · R$ 42,90",
          "backendLog": "Retorno em tempo real: 3 unidades disponíveis a R$ 42,90 (válido até o fim do dia)."
        },
        {
          "role": "service",
          "text": "No exemplo, a cotação é R$ 42,90 e aparecem três unidades. O preço vale até o fim do dia e o estoque pode mudar. Quer que eu solicite uma reserva?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim, pode reservar uma unidade até as 17h.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "reserva confirmada",
          "backendLog": "POST /api/estoque/reservas → 201 Created (ref. 62014 · validade 17h · loja Centro)."
        },
        {
          "role": "service",
          "text": "Reserva fictícia confirmada até 17h na loja Centro, referência 62014. A cotação vale até o fim do dia; a compra é concluída no balcão.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "parts-delivery",
      "sector": "auto-parts",
      "number": "07",
      "title": "Acompanhar pedido e entrega",
      "subtitle": "Status, nova previsão e alternativa humana.",
      "intro": "A pessoa recebe o status consultado e um caminho de atendimento quando a previsão falha.",
      "brand": "Autopeças Rota",
      "externalSystem": "Rastreio Transportadora",
      "steps": [
        {
          "role": "customer",
          "text": "Meu pedido fictício 73421 ainda não chegou. Conseguem ver o que aconteceu?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Vou conferir o andamento e o prazo registrado. Se houver atraso, explico as opções disponíveis ou chamo a equipe.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "O prazo era hoje. Preciso saber quando posso receber.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Valida pedido 73421 e consulta último evento oficial da transportadora sem estimar prazo próprio."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/rastreio/pedido/73421 → 200 OK { evento: 'ocorrencia', previsao: 'amanha' }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "ocorrência na rota",
          "backendLog": "Transportadora retornou ocorrência na entrega; nova previsão oficial: amanhã. Oferece acompanhamento humano."
        },
        {
          "role": "service",
          "text": "O sistema registrou uma ocorrência e estima a entrega para amanhã. Essa previsão ainda depende da transportadora. Quer que eu solicite acompanhamento da loja?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim, por favor. Se não chegar amanhã, quero falar com alguém.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "equipe acionada",
          "backendLog": "POST /api/tickets/entregas → protocolo 81024 vinculado à equipe até confirmação final de entrega."
        },
        {
          "role": "service",
          "text": "Protocolo fictício 81024 criado e vinculado à equipe de entregas. A previsão informada é amanhã; se falhar, a equipe retorna por este atendimento.",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "transbordo humano",
          "backendLog": "transbordo concluído · atendimento encaminhado à equipe"
        }
      ]
    },
    {
      "id": "parts-warranty",
      "sector": "auto-parts",
      "number": "08",
      "title": "Solicitar troca ou avaliação de garantia",
      "subtitle": "Protocolo, política aplicável e retorno da equipe.",
      "intro": "O atendimento registra o relato e orienta o processo sem garantir aprovação antes da análise.",
      "brand": "Autopeças Rota",
      "externalSystem": "Política de Troca",
      "steps": [
        {
          "role": "customer",
          "text": "Recebi uma peça diferente da que pedi. Como posso solicitar uma troca?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Vou registrar o problema e consultar as regras de troca. A análise depende do pedido e da política aplicável; ainda não consigo confirmar o resultado.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "O pedido fictício é 73421. A embalagem está fechada.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Localiza pedido 73421 e checa política de troca/devolução sem coletar dados de pagamento nem aprovar sozinho."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/pedidos/73421/politica-troca → 200 OK { divergencia: true, elegivel_analise: true }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "divergência aberta",
          "backendLog": "Divergência de item confirmada no pedido; política permite abrir análise humana com a equipe de trocas."
        },
        {
          "role": "service",
          "text": "O pedido mostra uma divergência de item. Posso abrir uma solicitação para a equipe avaliar e informar os próximos passos previstos na política?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Pode abrir. Quero saber como devolver a peça.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "equipe de trocas",
          "backendLog": "POST /api/tickets/trocas → solicitação 82031 enviada à equipe com dados mínimos do pedido."
        },
        {
          "role": "service",
          "text": "Solicitação fictícia 82031 registrada e enviada à equipe de trocas. A equipe retorna com a análise e, se aprovada, as instruções de devolução; nenhuma troca foi autorizada automaticamente.",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "transbordo humano",
          "backendLog": "transbordo concluído · atendimento encaminhado à equipe"
        }
      ]
    },
    {
      "id": "market-shopping-list",
      "sector": "supermarket",
      "number": "09",
      "title": "Montar e cadastrar uma lista",
      "subtitle": "Itens e quantidades revisados antes de salvar.",
      "intro": "A lista é lida de volta para corrigir ambiguidades e definir substituições antes de qualquer compra.",
      "brand": "Mercado Vila",
      "externalSystem": "Estoque / Separação",
      "steps": [
        {
          "role": "customer",
          "text": "Quero fazer uma lista: dois litros de leite integral, um pacote de café de 500 gramas e seis bananas.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Anotei esses itens. Para evitar troca errada, prefere alguma marca ou tamanho específico para o leite e o café?",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Qualquer marca de leite integral. Café tradicional, pacote de 500 gramas.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Extrai itens, quantidades e unidades e bloqueia qualquer substituição sem autorização expressa do cliente."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "POST /api/listas/validar → 200 OK (3 itens mapeados · sem ambiguidade)"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "itens conferidos",
          "backendLog": "Itens validados no catálogo da loja. Aguardando confirmação para salvar (sem gerar pedido ou cobrança)."
        },
        {
          "role": "service",
          "text": "Resumo: 2 L de leite integral, 1 pacote de café tradicional de 500 g e 6 bananas. Posso salvar esta lista como “Compras da semana”?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim. Se algum item faltar, não substitua sem me perguntar.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "lista salva",
          "backendLog": "POST /api/listas → 201 Created ('Compras da semana' · regra: perguntar antes de substituir)."
        },
        {
          "role": "service",
          "text": "Lista fictícia salva. Quando quiser, posso consultar preços ou ajudar a agendar uma entrega separadamente.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    },
    {
      "id": "market-price-offer",
      "sector": "supermarket",
      "number": "10",
      "title": "Consultar preço e condições de oferta",
      "subtitle": "Loja, período e regras da promoção.",
      "intro": "A resposta explica unidade, validade e condição; preço consultado não é promessa de preço no caixa.",
      "brand": "Mercado Vila",
      "externalSystem": "Tabela de Preços",
      "steps": [
        {
          "role": "customer",
          "text": "Quanto está o café de 500 gramas na loja Centro? Vi uma oferta ontem.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Vou conferir a oferta vigente nessa loja. Você participa do programa de fidelidade? Algumas promoções têm essa condição.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim, sou cadastrado no programa.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Confere unidade (500 g), loja Centro, validade da promoção e vínculo do cliente ao programa de fidelidade."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/precos/ofertas?sku=cafe-500g&loja=centro&fidelidade=true → 200 OK { preco: 18.90 }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "oferta vigente",
          "backendLog": "Preço promocional vigente: R$ 18,90 (limite 4 un.). Ao relatar etiqueta de R$ 16,90, aciona a gerência."
        },
        {
          "role": "service",
          "text": "No exemplo, o preço promocional é R$ 18,90 até hoje, limitado a 4 unidades por cadastro. O valor precisa ser confirmado no caixa. Quer consultar outro produto?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Na etiqueta da loja está R$ 16,90. Como resolvo essa diferença?",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "gerência acionada",
          "backendLog": "POST /api/tickets/loja-centro → divergência de etiqueta encaminhada à gerência (protocolo 92011)."
        },
        {
          "role": "service",
          "text": "A gerência conferiu a etiqueta e aplicou R$ 16,90 conforme a regra da loja neste exemplo. Protocolo fictício 92011 encerrado antes da compra.",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "transbordo humano",
          "backendLog": "transbordo concluído · atendimento encaminhado à equipe"
        }
      ]
    },
    {
      "id": "market-missing-item",
      "sector": "supermarket",
      "number": "11",
      "title": "Tratar item faltante ou substituição",
      "subtitle": "Consentimento, alternativa e registro do caso.",
      "intro": "Item indisponível não vira substituição automática; a pessoa decide se aceita outra opção.",
      "brand": "Mercado Vila",
      "externalSystem": "Estoque / Separação",
      "steps": [
        {
          "role": "customer",
          "text": "Faltou um item no meu pedido fictício 45018 e apareceu uma substituição que eu não pedi.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Sinto muito. Vou conferir o que foi pedido e separado. Não vou aprovar outra substituição sem sua autorização.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Eu queria o produto original. Não quero a alternativa que mandaram.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Compara pedido 45018, separação e comprovante; impede nova substituição ou reembolso automático sem aprovação."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/pedidos/45018/conferencia → 200 OK { item_faltante: true, cobranca_registrada: true }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "cobrança detectada",
          "backendLog": "Item original faltou e houve cobrança registrada. Encaminha divergência para análise da equipe responsável."
        },
        {
          "role": "service",
          "text": "Entendi. Posso registrar a divergência e pedir que a loja verifique a tratativa prevista na política, como estorno do item ou outra solução autorizada?",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Sim. Quero que confiram a cobrança do item faltante.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "equipe acionada",
          "backendLog": "POST /api/tickets/cobranca → protocolo 92017 aberto com preferência do cliente e divergência."
        },
        {
          "role": "service",
          "text": "Protocolo fictício 92017 criado. A equipe verifica a cobrança e retorna com a solução aprovada.",
          "nodeId": "human",
          "edge": "decision-human",
          "reverse": false,
          "badge": "transbordo humano",
          "backendLog": "transbordo concluído · atendimento encaminhado à equipe"
        }
      ]
    },
    {
      "id": "market-delivery-slot",
      "sector": "supermarket",
      "number": "12",
      "title": "Agendar uma entrega",
      "subtitle": "Área, janela, taxa e endereço confirmados antes da reserva.",
      "intro": "A janela só é reservada depois de mostrar as condições e confirmar os dados necessários.",
      "brand": "Mercado Vila",
      "externalSystem": "Rastreio de Entrega",
      "steps": [
        {
          "role": "customer",
          "text": "Quero agendar a entrega da minha lista para amanhã à tarde.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "service",
          "text": "Vou verificar se o endereço cadastrado está na área de entrega e quais janelas estão abertas. A consulta não reserva um horário ainda.",
          "nodeId": "orchestrator",
          "edge": "channel-orchestrator",
          "reverse": true,
          "badge": "resposta da IA",
          "backendLog": "orquestrador IA · resposta enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Pode usar o endereço que já está no meu cadastro.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "mensagem recebida",
          "backendLog": "POST /webhook/whatsapp · mensagem do cliente recebida"
        },
        {
          "role": "system",
          "nodeId": "rules",
          "edge": "orchestrator-rules",
          "reverse": false,
          "badge": "validando regras",
          "backendLog": "Valida área de entrega sem expor endereço completo no chat e checa disponibilidade real de janelas e taxa."
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "consultando API",
          "backendLog": "GET /api/entregas/janelas?dia=amanha&periodo=tarde → 200 OK { faixa: '14h-18h', taxa: 8.00 }"
        },
        {
          "role": "system",
          "nodeId": "decision",
          "edge": "external-decision",
          "reverse": false,
          "badge": "janela 14h–18h",
          "backendLog": "Janela livre encontrada (14h às 18h, taxa R$ 8,00). Só reserva após confirmação explícita do cliente."
        },
        {
          "role": "service",
          "text": "Há uma janela das 14h às 18h, com taxa demonstrativa de R$ 8,00. Confirme se devo reservar nesse endereço cadastrado.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "resposta automatizada enviada ao WhatsApp"
        },
        {
          "role": "customer",
          "text": "Confirmo o endereço cadastrado e aceito a janela e a taxa.",
          "nodeId": "channel",
          "edge": "channel-orchestrator",
          "reverse": false,
          "badge": "confirmação",
          "backendLog": "POST /webhook/whatsapp · retorno do cliente recebido"
        },
        {
          "role": "system",
          "nodeId": "external",
          "edge": "rules-external",
          "reverse": false,
          "badge": "janela reservada",
          "backendLog": "POST /api/entregas/reservas → 201 Created (amanhã · 14h–18h · endereço cadastrado)."
        },
        {
          "role": "service",
          "text": "Entrega fictícia agendada para amanhã, das 14h às 18h. Você pode pedir à equipe para alterar ou cancelar.",
          "nodeId": "response",
          "edge": "decision-response",
          "reverse": false,
          "badge": "resposta enviada",
          "backendLog": "retorno final enviado ao cliente pelo WhatsApp"
        }
      ]
    }
  ]
};
