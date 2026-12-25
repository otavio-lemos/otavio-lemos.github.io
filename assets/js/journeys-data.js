/* Hero Flow 12 + 3 completely distinct flagship production topologies */
window.HERO_FLOW12 = {
  "id": "market-fiscal-doc",
  "brand": "Mercado Vila",
  "steps": [
    {
      "role": "customer",
      "text": "Preciso da segunda via da nota fiscal da minha compra de ontem.",
      "nodeId": "ingress",
      "edge": "ingress-router",
      "tool": "POST /webhooks/wa",
      "status": "200 OK",
      "latencyMs": 17
    },
    {
      "role": "service",
      "text": "Posso gerar a segunda via com segurança. Me informe seu CPF para validar o titular.",
      "nodeId": "router",
      "edge": "router-egress",
      "tool": "router.intent_classify",
      "status": "masked_pii",
      "latencyMs": 25
    },
    {
      "role": "customer",
      "text": "CPF ***.641.028-**.",
      "nodeId": "ingress",
      "edge": "ingress-router",
      "tool": "POST /webhooks/wa",
      "status": "200 OK",
      "latencyMs": 14
    },
    {
      "role": "system",
      "nodeId": "policy",
      "edge": "router-policy",
      "tool": "policy.lgpd_pii_mask",
      "status": "masked_pii",
      "latencyMs": 12
    },
    {
      "role": "system",
      "nodeId": "store",
      "edge": "policy-store",
      "tool": "pg.fiscal_vault.locate",
      "status": "200 OK",
      "latencyMs": 23
    },
    {
      "role": "system",
      "nodeId": "domain",
      "edge": "store-domain",
      "tool": "erp_fiscal.issue_copy",
      "status": "200 OK",
      "latencyMs": 59
    },
    {
      "role": "service",
      "text": "Localizei sua nota de ontem! Enviei o link assinado da NFC-e para seu e-mail cadastrado m***@email.com (válido por 15 minutos).",
      "nodeId": "egress",
      "edge": "domain-egress",
      "tool": "POST /v19/messages",
      "status": "200 OK",
      "latencyMs": 33
    },
    {
      "role": "customer",
      "text": "Recebi aqui, obrigado!",
      "nodeId": "ingress",
      "edge": "ingress-router",
      "tool": "POST /webhooks/wa",
      "status": "200 OK",
      "latencyMs": 12
    },
    {
      "role": "service",
      "text": "Por nada! Se precisar atualizar seu cadastro ou consultar outra nota, é só chamar por aqui.",
      "nodeId": "egress",
      "edge": "domain-egress",
      "tool": "POST /v19/messages",
      "status": "200 OK",
      "latencyMs": 24
    }
  ]
};
window.JOURNEYS = {
  "scenarios": [
    {
      "id": "clinic",
      "index": "01",
      "label": "Clínicas",
      "pattern": "EVENT-DRIVEN ASSÍNCRONO",
      "title": "Exame pronto + Webhook do Laboratório",
      "brand": "Clínica Horizonte",
      "gateBadge": "LGPD · ASYNC",
      "graph": {
        "viewBox": "0 0 700 340",
        "lanes": [
          {
            "y": 16,
            "text": "SYNC · WHATSAPP / VALIDAÇÃO LGPD"
          },
          {
            "y": 162,
            "divider": true
          },
          {
            "y": 186,
            "text": "ASYNC · EVENT BUS / PORTAL SEGURO"
          }
        ],
        "nodes": [
          {
            "id": "ingress",
            "x": 24,
            "y": 46,
            "w": 166,
            "h": 68,
            "tag": "INGRESS",
            "title": "WhatsApp Hook",
            "mono": "POST /webhooks/wa",
            "sub": "Meta Cloud API",
            "ports": [
              [
                166,
                34
              ]
            ]
          },
          {
            "id": "policy",
            "x": 266,
            "y": 46,
            "w": 166,
            "h": 68,
            "tag": "LGPD / AUTH",
            "title": "CPF & PII Mask",
            "mono": "cpf:***.219.830-**",
            "sub": "Opt-in & Rate Limit",
            "ports": [
              [
                0,
                34
              ],
              [
                166,
                34
              ],
              [
                44,
                68
              ]
            ]
          },
          {
            "id": "lis",
            "x": 508,
            "y": 46,
            "w": 166,
            "h": 68,
            "tag": "CLINICAL API",
            "title": "LIS / Exames API",
            "mono": "GET /lis/exams",
            "sub": "Status Only · Sem Laudo",
            "ports": [
              [
                0,
                34
              ],
              [
                83,
                68
              ]
            ]
          },
          {
            "id": "egress",
            "x": 24,
            "y": 218,
            "w": 166,
            "h": 68,
            "tag": "EGRESS",
            "title": "WhatsApp Outbound",
            "mono": "POST /v19/messages",
            "sub": "Confirmação Segura",
            "ports": [
              [
                83,
                0
              ],
              [
                166,
                34
              ]
            ]
          },
          {
            "id": "mailer",
            "x": 266,
            "y": 218,
            "w": 166,
            "h": 68,
            "tag": "PORTAL SEGURO",
            "title": "Email Signed Link",
            "mono": "SES · TLS Only",
            "sub": "Link expira em 15min",
            "ports": [
              [
                0,
                34
              ],
              [
                166,
                34
              ]
            ]
          },
          {
            "id": "bus",
            "x": 508,
            "y": 218,
            "w": 166,
            "h": 68,
            "tag": "EVENT BUS",
            "title": "Webhook Queue",
            "mono": "topic: exam.ready",
            "sub": "Async Consumer",
            "ports": [
              [
                83,
                0
              ],
              [
                0,
                34
              ]
            ]
          }
        ],
        "edges": [
          {
            "id": "ingress-policy",
            "d": "M 190 80 L 260 80"
          },
          {
            "id": "policy-lis",
            "d": "M 432 80 L 502 80"
          },
          {
            "id": "policy-egress",
            "d": "M 310 114 L 310 134 Q 310 142 302 142 L 115 142 Q 107 142 107 150 L 107 212"
          },
          {
            "id": "lis-bus",
            "d": "M 591 114 L 591 212"
          },
          {
            "id": "bus-mailer",
            "d": "M 508 252 L 438 252"
          },
          {
            "id": "mailer-egress",
            "d": "M 266 252 L 196 252"
          }
        ]
      },
      "steps": [
        {
          "role": "customer",
          "text": "Bom dia! Meu exame já ficou pronto?",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [
            "ingress-policy"
          ],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 16,
          "detail": "Mensagem recebida da Meta Cloud API e encaminhada para validação LGPD."
        },
        {
          "role": "service",
          "text": "Posso verificar para você. Me informe seu CPF e o protocolo do pedido.",
          "activeNodes": [
            "policy"
          ],
          "activeEdges": [
            "policy-egress"
          ],
          "tool": "policy.ask_identity",
          "status": "masked_pii",
          "latencyMs": 24,
          "detail": "Gate de identidade acionado antes de consultar qualquer dado laboratorial."
        },
        {
          "role": "customer",
          "text": "CPF ***.219.830-** e protocolo 583914.",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [
            "ingress-policy"
          ],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 14,
          "detail": "Entrada recebida com máscara de PII imediata no ingress."
        },
        {
          "role": "system",
          "activeNodes": [
            "policy"
          ],
          "activeEdges": [
            "policy-lis"
          ],
          "tool": "policy.lgpd_pii_mask",
          "status": "masked_pii",
          "latencyMs": 11,
          "detail": "CPF validado via hash SHA-256; nenhum dado sensível salvo em log aberto."
        },
        {
          "role": "system",
          "activeNodes": [
            "lis"
          ],
          "activeEdges": [
            "lis-bus"
          ],
          "tool": "lis.get_exam_status",
          "status": "200 OK",
          "latencyMs": 46,
          "detail": "GET /lis/exams/583914 → status='processing', eta='next_week', email='a***@email.com'."
        },
        {
          "role": "service",
          "text": "Ainda está em processamento (previsão para semana que vem). Quer receber o aviso por e-mail em a***@email.com assim que liberar?",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "policy-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 29,
          "detail": "Solicita opt-in explícito para disparo assíncrono via webhook."
        },
        {
          "role": "customer",
          "text": "Sim, pode avisar nesse e-mail.",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [
            "ingress-policy"
          ],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 13,
          "detail": "Consentimento confirmado pelo paciente."
        },
        {
          "role": "system",
          "activeNodes": [
            "bus"
          ],
          "activeEdges": [
            "lis-bus"
          ],
          "tool": "event.exam.ready",
          "status": "202 Queued",
          "latencyMs": 22,
          "detail": "Webhook do laboratório publicou exam.ready no Event Bus (protocolo 583914)."
        },
        {
          "role": "system",
          "activeNodes": [
            "mailer"
          ],
          "activeEdges": [
            "bus-mailer"
          ],
          "tool": "ses.send_signed_link",
          "status": "201 Created",
          "latencyMs": 38,
          "detail": "E-mail TLS enviado para a***@email.com com link assinado (expira em 15min)."
        },
        {
          "role": "service",
          "text": "Seu exame acabou de ser liberado! Enviei um link seguro para a***@email.com — o laudo abre direto no portal autenticado.",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "mailer-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 27,
          "detail": "Confirmação entregue no WhatsApp sem trafegar o laudo clínico no chat."
        }
      ]
    },
    {
      "id": "auto-parts",
      "index": "02",
      "label": "Autopeças",
      "pattern": "FAN-OUT PARALELO",
      "title": "Compatibilidade por VIN + Estoque em Paralelo",
      "brand": "Autopeças Rota",
      "gateBadge": "PARALLEL · 2X",
      "graph": {
        "viewBox": "0 0 760 350",
        "lanes": [
          {
            "y": 18,
            "text": "FAN-OUT PARALELO (FITMENT DB + ERP ESTOQUE SIMULTÂNEOS)"
          }
        ],
        "nodes": [
          {
            "id": "ingress",
            "x": 14,
            "y": 141,
            "w": 146,
            "h": 68,
            "tag": "INGRESS",
            "title": "WhatsApp + VIN",
            "mono": "POST /webhooks/wa",
            "sub": "Parse Chassi/SKU",
            "ports": [
              [
                146,
                21
              ],
              [
                146,
                47
              ]
            ]
          },
          {
            "id": "fitment",
            "x": 210,
            "y": 34,
            "w": 162,
            "h": 66,
            "tag": "PARALLEL · 01",
            "title": "Fitment & VIN DB",
            "mono": "POST /fitment/vin",
            "sub": "Match Chassi x Peça",
            "ports": [
              [
                0,
                33
              ],
              [
                162,
                33
              ]
            ]
          },
          {
            "id": "erp",
            "x": 210,
            "y": 250,
            "w": 162,
            "h": 66,
            "tag": "PARALLEL · 02",
            "title": "ERP Estoque API",
            "mono": "GET /erp/sku",
            "sub": "Saldo & Tabela",
            "ports": [
              [
                0,
                33
              ],
              [
                162,
                33
              ]
            ]
          },
          {
            "id": "aggregator",
            "x": 422,
            "y": 141,
            "w": 146,
            "h": 68,
            "tag": "MERGE / GUARD",
            "title": "Safety Validator",
            "mono": "fitment && stock",
            "sub": "Cruza Retornos",
            "ports": [
              [
                0,
                21
              ],
              [
                0,
                47
              ],
              [
                146,
                21
              ],
              [
                146,
                47
              ]
            ]
          },
          {
            "id": "egress",
            "x": 608,
            "y": 62,
            "w": 138,
            "h": 64,
            "tag": "EGRESS",
            "title": "WhatsApp Reply",
            "mono": "POST /v19/messages",
            "sub": "Alerta ao Cliente",
            "ports": [
              [
                0,
                32
              ]
            ]
          },
          {
            "id": "handoff",
            "x": 608,
            "y": 224,
            "w": 138,
            "h": 64,
            "tag": "ESCALATION",
            "title": "Balcão Técnico",
            "mono": "AMQP · Ticket",
            "sub": "Validação Humana",
            "ports": [
              [
                0,
                32
              ]
            ]
          }
        ],
        "edges": [
          {
            "id": "ingress-fitment",
            "d": "M 160 162 L 180 162 Q 186 162 186 156 L 186 73 Q 186 67 192 67 L 204 67"
          },
          {
            "id": "ingress-erp",
            "d": "M 160 188 L 180 188 Q 186 188 186 194 L 186 277 Q 186 283 192 283 L 204 283"
          },
          {
            "id": "fitment-agg",
            "d": "M 372 67 L 392 67 Q 398 67 398 73 L 398 156 Q 398 162 404 162 L 416 162"
          },
          {
            "id": "erp-agg",
            "d": "M 372 283 L 392 283 Q 398 283 398 277 L 398 194 Q 398 188 404 188 L 416 188"
          },
          {
            "id": "agg-egress",
            "d": "M 568 162 L 584 162 Q 590 162 590 156 L 590 100 Q 590 94 596 94 L 602 94"
          },
          {
            "id": "agg-handoff",
            "d": "M 568 188 L 584 188 Q 590 188 590 194 L 590 250 Q 590 256 596 256 L 602 256"
          }
        ]
      },
      "steps": [
        {
          "role": "customer",
          "text": "O amortecedor AM-440 serve no meu sedã 2019? Chassi 9BWZZZ377VT004251.",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 15,
          "detail": "SKU AM-440 e VIN extraídos no ingresso para fan-out paralelo."
        },
        {
          "role": "system",
          "activeNodes": [
            "fitment",
            "erp"
          ],
          "activeEdges": [
            "ingress-fitment",
            "ingress-erp"
          ],
          "tool": "fanout.parallel_query",
          "status": "200 OK",
          "latencyMs": 42,
          "detail": "2 chamadas disparadas em paralelo: Fitment DB (VIN) + ERP Estoque (AM-440/AM-442)."
        },
        {
          "role": "system",
          "activeNodes": [
            "aggregator"
          ],
          "activeEdges": [
            "fitment-agg",
            "erp-agg"
          ],
          "tool": "safety.merge_check",
          "status": "branch_taken",
          "latencyMs": 18,
          "detail": "Mismatch detectado: AM-440 incompatível com suspensão sport; AM-442 tem 4 un. em estoque."
        },
        {
          "role": "service",
          "text": "Atenção: o AM-440 não serve no seu chassi (suspensão sport). O código certo é AM-442 — temos 4 unidades na loja Centro. Quer confirmação técnica antes de comprar?",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "agg-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "branch_taken",
          "latencyMs": 31,
          "detail": "Resposta consolidada a partir dos dois retornos paralelos."
        },
        {
          "role": "customer",
          "text": "Quero sim, prefiro confirmar com o especialista.",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [
            "ingress-fitment"
          ],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 13,
          "detail": "Cliente solicitou validação humana de item de segurança."
        },
        {
          "role": "system",
          "activeNodes": [
            "handoff"
          ],
          "activeEdges": [
            "agg-handoff"
          ],
          "tool": "amqp.balcao_tecnico",
          "status": "202 Queued",
          "latencyMs": 28,
          "detail": "Ticket #51042 publicado na fila do balcão técnico com VIN mascarado e código AM-442."
        },
        {
          "role": "service",
          "text": "Protocolo #51042 aberto com o balcão técnico. Eles validam a aplicação exata do AM-442 e te chamam por aqui.",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "agg-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 26,
          "detail": "Ticket confirmado ao cliente sem promessa indevida."
        }
      ]
    },
    {
      "id": "supermarket",
      "index": "03",
      "label": "Supermercados",
      "pattern": "FAST-PATH EDGE CACHE",
      "title": "Ofertas do Encarte em < 20ms (Sem CPF)",
      "brand": "Mercado Vila",
      "gateBadge": "SEM CPF · CACHE HIT",
      "graph": {
        "viewBox": "0 0 740 320",
        "lanes": [
          {
            "y": 42,
            "text": "EXPRESS HIGHWAY · ZERO CPF · RESPOSTA EM < 20MS"
          }
        ],
        "annotations": [
          {
            "x": 478,
            "y": 184,
            "text": "CACHE MISS (STANDBY)"
          }
        ],
        "nodes": [
          {
            "id": "ingress",
            "x": 16,
            "y": 76,
            "w": 152,
            "h": 68,
            "tag": "INGRESS",
            "title": "WhatsApp Hook",
            "mono": "POST /webhooks/wa",
            "sub": "Meta Cloud API",
            "ports": [
              [
                152,
                34
              ]
            ]
          },
          {
            "id": "classifier",
            "x": 202,
            "y": 76,
            "w": 152,
            "h": 68,
            "tag": "EDGE · NO CPF",
            "title": "Fast Classifier",
            "mono": "Mini-LLM · 9ms",
            "sub": "Intent Pública",
            "ports": [
              [
                0,
                34
              ],
              [
                152,
                34
              ]
            ]
          },
          {
            "id": "redis",
            "x": 388,
            "y": 76,
            "w": 152,
            "h": 68,
            "tag": "IN-MEMORY",
            "title": "Redis Edge Cache",
            "mono": "HIT · promo:centro",
            "sub": "TTL 15min",
            "ports": [
              [
                0,
                34
              ],
              [
                152,
                34
              ],
              [
                76,
                68
              ]
            ]
          },
          {
            "id": "egress",
            "x": 574,
            "y": 76,
            "w": 152,
            "h": 68,
            "tag": "EGRESS",
            "title": "WhatsApp Reply",
            "mono": "POST /v19/messages",
            "sub": "Entrega Direta",
            "ports": [
              [
                0,
                34
              ]
            ]
          },
          {
            "id": "origin",
            "x": 388,
            "y": 218,
            "w": 152,
            "h": 64,
            "tag": "COLD ORIGIN",
            "title": "PDV / ERP Preços",
            "mono": "Não acionado",
            "sub": "Fallback Standby",
            "standby": true,
            "ports": [
              [
                76,
                0
              ]
            ]
          }
        ],
        "edges": [
          {
            "id": "ingress-classifier",
            "d": "M 168 110 L 196 110"
          },
          {
            "id": "classifier-redis",
            "d": "M 354 110 L 382 110"
          },
          {
            "id": "redis-egress",
            "d": "M 540 110 L 568 110"
          },
          {
            "id": "redis-origin",
            "d": "M 464 144 L 464 212",
            "dashed": true
          }
        ]
      },
      "steps": [
        {
          "role": "customer",
          "text": "Quais são as ofertas do encarte de hoje na loja Centro?",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 12,
          "detail": "Requisição pública recebida — não requer CPF nem autenticação."
        },
        {
          "role": "system",
          "activeNodes": [
            "classifier"
          ],
          "activeEdges": [
            "ingress-classifier"
          ],
          "tool": "edge.fast_classify",
          "status": "200 OK",
          "latencyMs": 9,
          "detail": "Mini-LLM classificou intent='public_flyer' em 9ms (bypass de Policy & Auth)."
        },
        {
          "role": "system",
          "activeNodes": [
            "redis"
          ],
          "activeEdges": [
            "classifier-redis"
          ],
          "tool": "redis.get_promo",
          "status": "200 OK",
          "latencyMs": 6,
          "detail": "CACHE HIT: promo:centro → café 500g R$ 18,90 | leite 1L R$ 4,79 (ERP intocado)."
        },
        {
          "role": "service",
          "text": "Destaques de hoje na loja Centro: café tradicional 500 g por R$ 18,90 e leite integral 1 L por R$ 4,79. Quer consultar limite ou validade?",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "redis-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 18,
          "detail": "Resposta entregue direto da camada em memória."
        },
        {
          "role": "customer",
          "text": "O café tem limite de unidades?",
          "activeNodes": [
            "ingress"
          ],
          "activeEdges": [
            "ingress-classifier"
          ],
          "tool": "POST /webhooks/wa",
          "status": "200 OK",
          "latencyMs": 11,
          "detail": "Nova pergunta pública roteada na trilha expressa."
        },
        {
          "role": "system",
          "activeNodes": [
            "redis"
          ],
          "activeEdges": [
            "classifier-redis"
          ],
          "tool": "redis.get_rules",
          "status": "200 OK",
          "latencyMs": 4,
          "detail": "CACHE HIT: limit=4, valid_until='22:00' — Cold Origin permanece em standby."
        },
        {
          "role": "service",
          "text": "Sim! Limite de 4 unidades por cadastro, válido até as 22h de hoje.",
          "activeNodes": [
            "egress"
          ],
          "activeEdges": [
            "redis-egress"
          ],
          "tool": "POST /v19/messages",
          "status": "200 OK",
          "latencyMs": 17,
          "detail": "Ciclo concluído em < 20ms de leitura interna sem tocar no ERP."
        }
      ]
    }
  ]
};
