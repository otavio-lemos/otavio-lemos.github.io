/* Generated from index.html 12-journeys specification */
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
          "label": "CLIENTE",
          "text": "Oi! Quero marcar uma consulta com cardiologista na próxima semana.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Claro. Qual unidade você prefere e qual período funciona melhor? Vou consultar as opções disponíveis.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Unidade Centro, de manhã. Já sou paciente da clínica.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O QUE A AGENDA RETORNA?",
        "roleLabel": "NOS BASTIDORES · DECISÃO DE AGENDA",
        "text": "Consulta o catálogo aprovado e a agenda integrada da unidade. Ainda não reserva nenhum horário.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta o catálogo aprovado e a agenda integrada da unidade. Ainda não reserva nenhum horário. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "HÁ HORÁRIO",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Encontrei terça às 9h ou quinta às 10h30. Qual você prefere?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Quinta às 10h30, por favor.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Valida o cadastro pelo procedimento autorizado pela clínica e tenta reservar o horário escolhido. Se a agenda mudar, volta a oferecer opções.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "Valida o cadastro pelo procedimento autorizado pela clínica e tenta reservar o horário escolhido. Se a agenda mudar, volta a oferecer opções. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Consulta fictícia confirmada para quinta, às 10h30, na Unidade Centro. Agendamento concluído após sua confirmação.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "agenda confirmada com unidade, data e horário.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "agenda confirmada com unidade, data e horário. · jornada concluída"
            }
          ]
        },
        {
          "label": "NÃO HÁ HORÁRIO",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "informa a indisponibilidade e oferece lista de espera ou recepção.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe a lista de espera.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 12031 registrado; nenhuma consulta é reservada.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 12031 registrado; nenhuma consulta é reservada. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Bom dia. Meu exame já ficou pronto?",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Posso verificar. Para proteger seus dados, informe o protocolo do pedido; a validação do cadastro segue o processo seguro da clínica.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Tenho o protocolo fictício 583914. Pode conferir.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "QUAL É O STATUS?",
        "roleLabel": "NOS BASTIDORES · STATUS DO EXAME",
        "text": "Valida o pedido pelo processo aprovado e consulta o laboratório. Nenhum laudo é aberto ou copiado para o chat.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Valida o pedido pelo processo aprovado e consulta o laboratório. Nenhum laudo é aberto ou copiado para o chat. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "AINDA EM PROCESSAMENTO",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "O exame ainda não está pronto. A previsão oficial registrada é para a próxima semana. No cadastro validado, o e-mail aparece como a***@exemplo.invalid. Esse endereço continua correto?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim, confirmo o e-mail mascarado que está no meu cadastro.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Obrigada. Quer que eu registre sua autorização para receber uma notificação por e-mail quando o exame for liberado?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim, autorizo o aviso quando estiver pronto.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Registra a autorização e aguarda a atualização do status. Nenhuma mensagem ou resultado é enviado neste momento.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Registra a autorização e aguarda a atualização do status. Nenhuma mensagem ou resultado é enviado neste momento. · regra de validação aplicada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES · ATUALIZAÇÃO POSTERIOR",
              "text": "Quando o laboratório muda o status para “liberado”, envia apenas um aviso com link seguro ao e-mail confirmado. O resultado clínico não é incluído na mensagem.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Quando o laboratório muda o status para “liberado”, envia apenas um aviso com link seguro ao e-mail confirmado. O resultado clínico não é incluído na mensagem. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "O exame foi liberado e o aviso fictício foi enviado ao e-mail cadastrado confirmado. O laudo pode ser consultado apenas no ambiente seguro indicado pela clínica.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "registra o consentimento e aguarda atualização; nada é enviado antes da liberação.",
              "outcome": "deferred",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "registra o consentimento e aguarda atualização; nada é enviado antes da liberação. · jornada concluída"
            }
          ]
        },
        {
          "label": "JÁ LIBERADO",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "mostra o e-mail cadastrado mascarado e pede confirmação e autorização separadamente.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "confirma o endereço e autoriza o aviso.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "envia somente um aviso com link seguro; o resultado fica no portal protegido.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "envia somente um aviso com link seguro; o resultado fica no portal protegido. · jornada concluída"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Vocês atendem o Convênio Exemplo no plano Ambulatorial?",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Posso consultar a informação disponível. Qual especialidade ou procedimento e qual unidade você procura?",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Consulta de dermatologia na Unidade Centro.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O PLANO ESTÁ NA REDE E A ELEGIBILIDADE FOI CONFIRMADA?",
        "roleLabel": "NOS BASTIDORES · VALIDAÇÃO DE COBERTURA",
        "text": "Consulta a relação aprovada de operadoras, planos, procedimentos e unidades; não trata a lista como confirmação de elegibilidade.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta a relação aprovada de operadoras, planos, procedimentos e unidades; não trata a lista como confirmação de elegibilidade. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "PLANO NA REDE, COM AUTORIZAÇÃO PENDENTE",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "A relação atual indica esse plano para dermatologia nesta unidade, mas não confirma elegibilidade nem eventual autorização.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Quero validar com a operadora antes de marcar.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Registra o protocolo 31027 e encaminha a solicitação à recepção pelo canal autorizado, sem coletar dados excessivos no chat.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Registra o protocolo 31027 e encaminha a solicitação à recepção pelo canal autorizado, sem coletar dados excessivos no chat. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Protocolo fictício 31027 registrado. A recepção confirmará a elegibilidade com a operadora antes do agendamento; nenhuma consulta está marcada nem a cobertura garantida.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 31027 registrado; a recepção informa o resultado antes de confirmar a consulta.",
              "outcome": "deferred",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 31027 registrado; a recepção informa o resultado antes de confirmar a consulta. · transbordo registrado"
            }
          ]
        },
        {
          "label": "PLANO FORA DA LISTA OU RESPOSTA INCONCLUSIVA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "não promete cobertura e encaminha a dúvida à recepção.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe receber uma análise humana.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "equipe valida com a operadora; alternativa particular só é oferecida após confirmação do cliente.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "equipe valida com a operadora; alternativa particular só é oferecida após confirmação do cliente. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Quero marcar uma consulta para cuidar da pele, mas não sei qual especialidade escolher.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Posso mostrar as áreas disponíveis, mas não avaliar sintomas. Você prefere alguma unidade ou período?",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Unidade Centro, qualquer horário à tarde.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O PEDIDO É ADMINISTRATIVO OU EXIGE AVALIAÇÃO CLÍNICA?",
        "roleLabel": "NOS BASTIDORES · ESPECIALIDADE E AGENDA",
        "text": "Consulta o catálogo administrativo e não infere diagnóstico a partir de sintomas.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta o catálogo administrativo e não infere diagnóstico a partir de sintomas. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "ESPECIALIDADE IDENTIFICADA",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "A clínica cadastra Dermatologia para consultas relacionadas à pele. Há horário na quarta às 14h ou na sexta às 16h.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Quarta às 14h. Pode confirmar para mim?",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Confere novamente a disponibilidade e reserva somente o horário escolhido.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "Confere novamente a disponibilidade e reserva somente o horário escolhido. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Consulta confirmada para quarta às 14h na Unidade Centro. Dúvidas clínicas podem ser tratadas diretamente com a equipe de saúde.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "recepção confirma a consulta; dúvidas sobre sintomas ficam com profissional de saúde.",
              "outcome": "resolved",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "recepção confirma a consulta; dúvidas sobre sintomas ficam com profissional de saúde. · transbordo registrado"
            }
          ]
        },
        {
          "label": "SINTOMA, URGÊNCIA OU DÚVIDA CLÍNICA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "interrompe a triagem automática e oferece encaminhamento à equipe; segue o protocolo aprovado em urgência.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe falar com a recepção.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "solicitação encaminhada; a automação não sugere especialidade nem diagnóstico.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "solicitação encaminhada; a automação não sugere especialidade nem diagnóstico. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Preciso de uma pastilha de freio dianteira para o fictício Horizonte 1.0 flex, ano 2020.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Para localizar a aplicação correta, preciso saber a versão e se é eixo dianteiro ou traseiro. Se tiver o código da peça, ajuda na conferência.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Versão 1.0 flex, eixo dianteiro. Ainda não tenho o código.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O CATÁLOGO ENCONTROU UMA ÚNICA APLICAÇÃO?",
        "roleLabel": "NOS BASTIDORES · APLICAÇÃO DA PEÇA",
        "text": "Consulta marca, modelo, ano, motor, eixo e código disponível. Não confirma peça de segurança com dados incompletos.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta marca, modelo, ano, motor, eixo e código disponível. Não confirma peça de segurança com dados incompletos. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "APLICAÇÃO ÚNICA",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "O catálogo aponta a referência fictícia BP-20 para o eixo dianteiro dessa configuração. Como é um componente de segurança, vou pedir uma validação técnica antes de cotar.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim. Quero ter certeza antes de comprar.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "O especialista confirma no catálogo técnico a referência BP-20 para o eixo dianteiro informado.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "O especialista confirma no catálogo técnico a referência BP-20 para o eixo dianteiro informado. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Aplicação validada para o veículo informado: BP-20 no eixo dianteiro. A próxima etapa é consultar estoque e preço na loja Centro.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "aplicação validada antes de cotação ou compra.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "aplicação validada antes de cotação ou compra. · jornada concluída"
            }
          ]
        },
        {
          "label": "DUAS APLICAÇÕES OU DADO FALTANDO",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "explica qual dado técnico falta e oferece o balcão especializado.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "opta por enviar o código gravado na peça pelo canal seguro.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 51042 encaminhado; nenhuma compatibilidade é prometida.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 51042 encaminhado; nenhuma compatibilidade é prometida. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Quanto custa o filtro de óleo modelo FX-20 na loja Centro? Tem disponível hoje?",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Vou verificar o cadastro do produto, o preço vigente e o estoque dessa unidade. A consulta ainda não reserva a peça.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Pode conferir só nessa loja, por favor.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "HÁ ESTOQUE NESSA LOJA?",
        "roleLabel": "NOS BASTIDORES · ESTOQUE E PREÇO",
        "text": "Consulta o SKU FX-20 na tabela vigente da loja Centro; a resposta é demonstrativa e não reserva a peça.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta o SKU FX-20 na tabela vigente da loja Centro; a resposta é demonstrativa e não reserva a peça. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "SIM, TRÊS UNIDADES",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "No exemplo, a cotação é R$ 42,90 e aparecem três unidades. O preço vale até o fim do dia e o estoque pode mudar. Quer que eu solicite uma reserva?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim, pode reservar uma unidade até as 17h.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Solicita a reserva ao sistema da loja e confirma se ela foi aceita; se o estoque já mudou, informa isso antes de prometer a retirada.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "Solicita a reserva ao sistema da loja e confirma se ela foi aceita; se o estoque já mudou, informa isso antes de prometer a retirada. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Reserva fictícia confirmada até 17h na loja Centro, referência 62014. A cotação vale até o fim do dia; a compra é concluída no balcão.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "reserva confirmada com referência 62014; compra concluída no balcão.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "reserva confirmada com referência 62014; compra concluída no balcão. · jornada concluída"
            }
          ]
        },
        {
          "label": "INDISPONÍVEL NA LOJA",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "oferece consultar outra unidade ou encomenda, sem inventar prazo.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe a unidade Norte após ver o preço e o estoque de lá.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "nova consulta antes de qualquer reserva ou promessa de retirada.",
              "outcome": "deferred",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "nova consulta antes de qualquer reserva ou promessa de retirada. · jornada concluída"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Meu pedido fictício 73421 ainda não chegou. Conseguem ver o que aconteceu?",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Vou conferir o andamento e o prazo registrado. Se houver atraso, explico as opções disponíveis ou chamo a equipe.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "O prazo era hoje. Preciso saber quando posso receber.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O PEDIDO FOI ENTREGUE OU ESTÁ ATRASADO?",
        "roleLabel": "NOS BASTIDORES · RASTREIO",
        "text": "Valida o pedido e consulta o último evento registrado pela transportadora.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Valida o pedido e consulta o último evento registrado pela transportadora. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "ENTREGUE CONFORME O REGISTRO",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "O sistema registrou uma ocorrência e estima a entrega para amanhã. Essa previsão ainda depende da transportadora. Quer que eu solicite acompanhamento da loja?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim, por favor. Se não chegar amanhã, quero falar com alguém.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Registra a solicitação de acompanhamento e vincula a equipe ao protocolo. A automação não encerra o caso enquanto houver pendência.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Registra a solicitação de acompanhamento e vincula a equipe ao protocolo. A automação não encerra o caso enquanto houver pendência. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Protocolo fictício 81024 criado e vinculado à equipe de entregas. A previsão informada é amanhã; se falhar, a equipe retorna por este atendimento.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "acompanhamento encerrado; se houver divergência, abre contestação.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "acompanhamento encerrado; se houver divergência, abre contestação. · jornada concluída"
            }
          ]
        },
        {
          "label": "ATRASO OU OCORRÊNCIA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "informa a previsão oficial e oferece acompanhamento humano.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "pede que a loja acompanhe e assuma se o novo prazo falhar.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 81024 vinculado à equipe; caso continua aberto até a entrega.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 81024 vinculado à equipe; caso continua aberto até a entrega. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Recebi uma peça diferente da que pedi. Como posso solicitar uma troca?",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Vou registrar o problema e consultar as regras de troca. A análise depende do pedido e da política aplicável; ainda não consigo confirmar o resultado.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "O pedido fictício é 73421. A embalagem está fechada.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "A POLÍTICA PERMITE ABRIR ANÁLISE?",
        "roleLabel": "NOS BASTIDORES · POLÍTICA DE TROCA",
        "text": "Localiza o pedido, confere a divergência e verifica a regra vigente. Não coleta dados de pagamento no chat nem aprova automaticamente.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Localiza o pedido, confere a divergência e verifica a regra vigente. Não coleta dados de pagamento no chat nem aprova automaticamente. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "ANÁLISE PODE SER ABERTA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "O pedido mostra uma divergência de item. Posso abrir uma solicitação para a equipe avaliar e informar os próximos passos previstos na política?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Pode abrir. Quero saber como devolver a peça.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Cria um protocolo e encaminha os dados mínimos do pedido e do motivo à equipe de trocas, que confirma elegibilidade e logística reversa.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Cria um protocolo e encaminha os dados mínimos do pedido e do motivo à equipe de trocas, que confirma elegibilidade e logística reversa. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Solicitação fictícia 82031 registrada e enviada à equipe de trocas. A equipe retorna com a análise e, se aprovada, as instruções de devolução; nenhuma troca foi autorizada automaticamente.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 82031 encaminhado; a equipe confirma instruções de devolução pelo canal seguro.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 82031 encaminhado; a equipe confirma instruções de devolução pelo canal seguro. · transbordo registrado"
            }
          ]
        },
        {
          "label": "REGRA NÃO CONFIRMADA OU PRAZO EXCEDIDO",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "explica que ainda não pode aprovar a troca e oferece revisão humana.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "pede a revisão da equipe.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "caso escalado com os dados mínimos do pedido; sem promessa de aceite.",
              "outcome": "deferred",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "caso escalado com os dados mínimos do pedido; sem promessa de aceite. · jornada concluída"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Quero fazer uma lista: dois litros de leite integral, um pacote de café de 500 gramas e seis bananas.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Anotei esses itens. Para evitar troca errada, prefere alguma marca ou tamanho específico para o leite e o café?",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Qualquer marca de leite integral. Café tradicional, pacote de 500 gramas.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "OS ITENS E AS PREFERÊNCIAS ESTÃO CLAROS?",
        "roleLabel": "NOS BASTIDORES · CONFERÊNCIA DA LISTA",
        "text": "Transforma a mensagem em itens, quantidades e unidades e consulta o catálogo da loja selecionada.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Transforma a mensagem em itens, quantidades e unidades e consulta o catálogo da loja selecionada. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "LISTA CONFERIDA",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Resumo: 2 L de leite integral, 1 pacote de café tradicional de 500 g e 6 bananas. Posso salvar esta lista como “Compras da semana”?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim. Se algum item faltar, não substitua sem me perguntar.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Salva a lista e registra “pedir autorização antes de substituir”. Não cria pedido, não cobra e não escolhe itens alternativos.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Salva a lista e registra “pedir autorização antes de substituir”. Não cria pedido, não cobra e não escolhe itens alternativos. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Lista fictícia salva. Quando quiser, posso consultar preços ou ajudar a agendar uma entrega separadamente.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "lista salva como “Compras da semana”; nenhum pedido ou cobrança criado.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "lista salva como “Compras da semana”; nenhum pedido ou cobrança criado. · jornada concluída"
            }
          ]
        },
        {
          "label": "MARCA OU TAMANHO AMBÍGUO",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "destaca apenas o item indefinido e pergunta marca, tamanho ou unidade.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "esclarece o item antes de prosseguir.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "lista não é salva até a revisão final do cliente.",
              "outcome": "deferred",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "lista não é salva até a revisão final do cliente. · jornada concluída"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Quanto está o café de 500 gramas na loja Centro? Vi uma oferta ontem.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Vou conferir a oferta vigente nessa loja. Você participa do programa de fidelidade? Algumas promoções têm essa condição.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Sim, sou cadastrado no programa.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "A OFERTA ESTÁ VIGENTE E O CLIENTE ATENDE ÀS CONDIÇÕES?",
        "roleLabel": "NOS BASTIDORES · REGRA DA OFERTA",
        "text": "Consulta pacote, unidade, loja, período, cadastro de fidelidade e limites da promoção.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Consulta pacote, unidade, loja, período, cadastro de fidelidade e limites da promoção. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "SIM, OFERTA VÁLIDA",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "No exemplo, o preço promocional é R$ 18,90 até hoje, limitado a 4 unidades por cadastro. O valor precisa ser confirmado no caixa. Quer consultar outro produto?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Na etiqueta da loja está R$ 16,90. Como resolvo essa diferença?",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Classifica como divergência de preço e encaminha à pessoa responsável pela loja, preservando o produto, unidade e validade consultados.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "Classifica como divergência de preço e encaminha à pessoa responsável pela loja, preservando o produto, unidade e validade consultados. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "A gerência conferiu a etiqueta e aplicou R$ 16,90 conforme a regra da loja neste exemplo. Protocolo fictício 92011 encerrado antes da compra.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "preço final confirmado pela loja antes de concluir a compra.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "preço final confirmado pela loja antes de concluir a compra. · jornada concluída"
            }
          ]
        },
        {
          "label": "OFERTA VENCIDA OU CONDIÇÃO NÃO ATENDIDA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "explica o preço vigente e encaminha divergência de etiqueta à gerência.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "solicita a conferência antes de pagar.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 92011; a loja confirma o valor aplicável, sem promessa antecipada.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 92011; a loja confirma o valor aplicável, sem promessa antecipada. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Faltou um item no meu pedido fictício 45018 e apareceu uma substituição que eu não pedi.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Sinto muito. Vou conferir o que foi pedido e separado. Não vou aprovar outra substituição sem sua autorização.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Eu queria o produto original. Não quero a alternativa que mandaram.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "O ITEM FALTANTE FOI COBRADO?",
        "roleLabel": "NOS BASTIDORES · CONFERÊNCIA DO PEDIDO",
        "text": "Compara pedido, cobrança, separação e comprovante para identificar se o item faltou e se houve cobrança.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Compara pedido, cobrança, separação e comprovante para identificar se o item faltou e se houve cobrança. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "COBRANÇA IDENTIFICADA",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Entendi. Posso registrar a divergência e pedir que a loja verifique a tratativa prevista na política, como estorno do item ou outra solução autorizada?",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Sim. Quero que confiram a cobrança do item faltante.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Registra o protocolo, a preferência do cliente e a divergência, e envia à equipe responsável; não promete valor de reembolso sem autorização do sistema/política.",
              "nodeId": "rules",
              "activeEdge": "orchestrator-rules",
              "backendLog": "Registra o protocolo, a preferência do cliente e a divergência, e envia à equipe responsável; não promete valor de reembolso sem autorização do sistema/política. · regra de validação aplicada"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Protocolo fictício 92017 criado. A equipe verifica a cobrança e retorna com a solução aprovada.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 92017 registrado; equipe acompanha o processamento, sem inventar prazo.",
              "outcome": "resolved",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 92017 registrado; equipe acompanha o processamento, sem inventar prazo. · transbordo registrado"
            }
          ]
        },
        {
          "label": "COBRANÇA OU ENTREGA NÃO CONCLUSIVA",
          "outcome": "handoff",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "não promete reembolso e encaminha os comprovantes para revisão.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe receber retorno da equipe responsável.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "protocolo 92018 aberto até a loja confirmar a tratativa.",
              "outcome": "handoff",
              "nodeId": "human",
              "activeEdge": "decision-human",
              "backendLog": "protocolo 92018 aberto até a loja confirmar a tratativa. · transbordo registrado"
            }
          ]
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
          "label": "CLIENTE",
          "text": "Quero agendar a entrega da minha lista para amanhã à tarde.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        },
        {
          "role": "service",
          "label": "ATENDIMENTO",
          "text": "Vou verificar se o endereço cadastrado está na área de entrega e quais janelas estão abertas. A consulta não reserva um horário ainda.",
          "nodeId": "response",
          "activeEdge": "orchestrator-response",
          "backendLog": "resposta enviada · aguardando cliente"
        },
        {
          "role": "customer",
          "label": "CLIENTE",
          "text": "Pode usar o endereço que já está no meu cadastro.",
          "nodeId": "channel",
          "activeEdge": "channel-orchestrator",
          "backendLog": "webhook whatsapp.message.received · intent classificada"
        }
      ],
      "decision": {
        "label": "A JANELA PEDIDA ESTÁ LIVRE?",
        "roleLabel": "NOS BASTIDORES · JANELA DE ENTREGA",
        "text": "Valida a área sem exibir o endereço completo e consulta disponibilidade e taxa.",
        "nodeId": "decision",
        "activeEdge": "external-decision",
        "backendLog": "Valida a área sem exibir o endereço completo e consulta disponibilidade e taxa. · aguardando escolha de ramificação"
      },
      "branches": [
        {
          "label": "SIM, JANELA DISPONÍVEL",
          "outcome": "resolved",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Há uma janela das 14h às 18h, com taxa demonstrativa de R$ 8,00. Confirme se devo reservar nesse endereço cadastrado.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "Confirmo o endereço cadastrado e aceito a janela e a taxa.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "system",
              "label": "NOS BASTIDORES",
              "text": "Reserva a janela após confirmar disponibilidade; se ela não estiver mais livre, retorna para oferecer outras opções antes de salvar o pedido.",
              "nodeId": "external",
              "activeEdge": "rules-external",
              "backendLog": "Reserva a janela após confirmar disponibilidade; se ela não estiver mais livre, retorna para oferecer outras opções antes de salvar o pedido. · GET /integracao/consulta → 200 OK"
            },
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "Entrega fictícia agendada para amanhã, das 14h às 18h. Você pode pedir à equipe para alterar ou cancelar.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "reserva confirmada após nova consulta de disponibilidade.",
              "outcome": "resolved",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "reserva confirmada após nova consulta de disponibilidade. · jornada concluída"
            }
          ]
        },
        {
          "label": "JANELA OCUPADA",
          "outcome": "deferred",
          "steps": [
            {
              "role": "service",
              "label": "ATENDIMENTO",
              "text": "oferece as próximas faixas realmente livres, sem reservar uma alternativa.",
              "nodeId": "response",
              "activeEdge": "orchestrator-response",
              "backendLog": "resposta enviada · aguardando cliente"
            },
            {
              "role": "customer",
              "label": "CLIENTE",
              "text": "escolhe outro dia ou pede para falar com a loja.",
              "nodeId": "channel",
              "activeEdge": "channel-orchestrator",
              "backendLog": "webhook whatsapp.message.received · intent classificada"
            },
            {
              "role": "outcome",
              "label": "DESFECHO",
              "text": "pedido permanece sem horário até uma nova confirmação explícita.",
              "outcome": "deferred",
              "nodeId": "response",
              "activeEdge": "decision-response",
              "backendLog": "pedido permanece sem horário até uma nova confirmação explícita. · jornada concluída"
            }
          ]
        }
      ]
    }
  ]
};
