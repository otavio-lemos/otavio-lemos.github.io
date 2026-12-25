(function () {
  "use strict";

  const EDGE_PILL_POS = {
    "ingress-router": { x: 234, y: 59, w: 66 },
    "router-policy": { x: 500, y: 59, w: 66 },
    "router-egress": { x: 210, y: 131, w: 120 },
    "router-domain": { x: 390, y: 131, w: 108 },
    "policy-store": { x: 636, y: 131, w: 108 },
    "store-domain": { x: 506, y: 203, w: 66 },
    "domain-egress": { x: 240, y: 203, w: 66 },
    "domain-handoff": { x: 370, y: 278, w: 126 },
    "handoff-egress": { x: 192, y: 353, w: 126 },
  };

  function mapStep(step) {
    if (!step) {
      return {
        node: "ingress",
        edge: "ingress-router",
        tool: "POST /webhooks/whatsapp",
        status: "200 OK",
        latencyMs: 0,
        shortLabel: "",
        detail: "",
      };
    }
    return {
      node: step.nodeId || "ingress",
      edge: step.edge || "ingress-router",
      tool: step.tool || "",
      status: step.status || "200 OK",
      latencyMs: typeof step.latencyMs === "number" ? step.latencyMs : 0,
      shortLabel: step.shortLabel || "",
      detail: step.detail || "",
    };
  }

  function makeTraceId(scenarioId, loopCount) {
    const seed = `${scenarioId}:${loopCount}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return "tr_" + ((hash >>> 0) % 0xffff).toString(16).padStart(4, "0");
  }

  function createPlayer(scenario, options) {
    const opts = options || {};
    const schedule = opts.schedule || ((fn, ms) => globalThis.setTimeout(fn, ms));
    const cancel = opts.cancel || ((id) => globalThis.clearTimeout(id));
    const onStep = opts.onStep || function () {};
    const onTyping = opts.onTyping || function () {};
    const onLoop = opts.onLoop || function () {};
    const reducedMotion = Boolean(opts.reducedMotion);

    const steps = scenario.steps || [];
    const state = {
      index: 0,
      paused: false,
      loopCount: 0,
    };

    let timer = null;

    function clearTimers() {
      if (timer !== null) {
        cancel(timer);
        timer = null;
      }
    }

    function readDelay(step) {
      if (step.role === "system") return 1050;
      return 900 + Math.min(step.text ? step.text.length : 0, 140) * 15;
    }

    function scheduleNext() {
      if (state.paused) return;
      if (state.index >= steps.length) {
        timer = schedule(() => {
          timer = null;
          if (state.paused) return;
          state.loopCount += 1;
          state.index = 0;
          onLoop(state.loopCount);
          runCurrent();
        }, 3000);
        return;
      }

      const nextStep = steps[state.index];
      const prevStep = state.index > 0 ? steps[state.index - 1] : null;
      const delay = prevStep ? readDelay(prevStep) : 0;

      if (!reducedMotion && nextStep.role === "service") {
        timer = schedule(() => {
          timer = null;
          if (state.paused) return;
          onTyping(true);
          timer = schedule(() => {
            timer = null;
            onTyping(false);
            if (!state.paused) runCurrent();
          }, 800);
        }, delay);
      } else {
        timer = schedule(() => {
          timer = null;
          if (!state.paused) runCurrent();
        }, delay);
      }
    }

    function runCurrent() {
      if (state.paused) return;
      if (state.index >= steps.length) {
        scheduleNext();
        return;
      }
      const step = steps[state.index];
      state.index += 1;
      onStep(step);
      scheduleNext();
    }

    function start() {
      clearTimers();
      state.paused = false;
      state.index = 0;
      if (!reducedMotion) {
        runCurrent();
      }
    }

    function pause() {
      state.paused = true;
      clearTimers();
      onTyping(false);
    }

    function resume() {
      if (!state.paused) return;
      state.paused = false;
      scheduleNext();
    }

    function stop() {
      state.paused = true;
      clearTimers();
      onTyping(false);
    }

    function getSnapshot() {
      return {
        index: state.index,
        total: steps.length,
        paused: state.paused,
        loopCount: state.loopCount,
      };
    }

    return { start, pause, resume, stop, getSnapshot };
  }

  globalThis.JourneyEngine = { createPlayer, mapStep, makeTraceId };

  if (typeof document === "undefined") return;

  const NODE_DEFAULTS = {
    ingress: {
      title: "Webhook Ingress",
      body: "Recebe POST /webhooks/whatsapp da Meta Cloud API com assinatura HMAC e enfileira o payload.",
    },
    router: {
      title: "Router & Guardrails",
      body: "Classifica intenção (LLM/RAG), aplica mascaramento de PII e roteia para Policy & Auth ou catálogo público.",
    },
    policy: {
      title: "Policy & Auth",
      body: "Gate de CPF/identidade, LGPD, PII Mask, RBAC e rate limit antes de acessar dados sensíveis.",
    },
    store: {
      title: "Data Store",
      body: "PostgreSQL, Redis Cache ou Catalog Index para resolução de identidade, cache de preço e decodificação.",
    },
    domain: {
      title: "Domain API",
      body: "Integração específica do cenário (PEP/Agenda, LIS/Exames, TISS, ERP Estoque, Fitment, OMS, Returns ou Fiscal).",
    },
    egress: {
      title: "WhatsApp Outbound",
      body: "Entrega a resposta validada via POST /v19/messages com rastreabilidade por trace_id.",
    },
    handoff: {
      title: "Queue: Human Desk",
      body: "Enfileira ticket AMQP com contexto estruturado, evidências mínimas e SLA para a equipe.",
    },
  };

  function statusClass(status) {
    if (status === "masked_pii") return "is-pii";
    if (status === "branch_taken" || status === "202 Queued") return "is-branch";
    return "is-ok";
  }

  function formatTs(offsetMs) {
    const d = new Date(Date.now() + (offsetMs || 0));
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    const ms = String(d.getMilliseconds()).padStart(3, "0");
    return `${hh}:${mm}:${ss}.${ms}`;
  }

  function bootHeroFlow12(data) {
    const root = document.querySelector("[data-hero-flow12]");
    if (!root || !data || !Array.isArray(data.scenarios)) return;
    const scenario = data.scenarios.find((s) => s.id === "market-fiscal-doc");
    if (!scenario) return;

    const traceEl = root.querySelector("[data-hf-trace]");
    const messagesEl = root.querySelector("[data-hf-messages]");
    const logBarEl = root.querySelector("[data-hf-log]");
    const packetEl = root.querySelector("[data-hf-packet]");
    const nodes = Array.from(root.querySelectorAll("[data-hf-node]"));
    const edges = Array.from(root.querySelectorAll(".jl-edge"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let traceId = makeTraceId(scenario.id, 0);
    let typingEl = null;
    let packetRaf = null;
    let isVisible = false;
    let player = null;

    if (traceEl) traceEl.textContent = `trace · ${traceId}`;

    function clearPacket() {
      if (packetRaf !== null) {
        cancelAnimationFrame(packetRaf);
        packetRaf = null;
      }
      if (packetEl) {
        packetEl.setAttribute("cx", "-20");
        packetEl.setAttribute("cy", "-20");
      }
    }

    function animatePacket(edgeId) {
      clearPacket();
      if (reducedMotion || !packetEl || !edgeId) return;
      const pathEl = root.querySelector(`#hf-edge-${edgeId}`);
      if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
      const total = pathEl.getTotalLength();
      const start = performance.now();
      const duration = 560;

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        const pt = pathEl.getPointAtLength(t * total);
        packetEl.setAttribute("cx", pt.x.toFixed(1));
        packetEl.setAttribute("cy", pt.y.toFixed(1));
        if (t < 1) {
          packetRaf = requestAnimationFrame(frame);
        } else {
          packetRaf = null;
          packetEl.setAttribute("cx", "-20");
          packetEl.setAttribute("cy", "-20");
        }
      }
      packetRaf = requestAnimationFrame(frame);
    }

    function resetGraph() {
      clearPacket();
      nodes.forEach((n) => {
        n.classList.remove("is-active", "is-visited");
        const lat = n.querySelector("[data-hf-lat]");
        if (lat) lat.textContent = "";
      });
      edges.forEach((e) => {
        e.classList.remove("is-flowing");
        e.setAttribute("marker-end", "url(#hf-arrow)");
      });
    }

    function applyGraph(mapped) {
      nodes.forEach((n) => {
        if (n.classList.contains("is-active")) {
          n.classList.remove("is-active");
          n.classList.add("is-visited");
        }
        const lat = n.querySelector("[data-hf-lat]");
        if (n.dataset.hfNode === mapped.node) {
          n.classList.add("is-active");
          if (lat) lat.textContent = mapped.latencyMs ? `${mapped.latencyMs}ms` : "";
        } else if (lat) {
          lat.textContent = "";
        }
      });

      edges.forEach((e) => {
        const match = e.id === `hf-edge-${mapped.edge}`;
        e.classList.toggle("is-flowing", match);
        e.setAttribute("marker-end", match ? "url(#hf-arrow-active)" : "url(#hf-arrow)");
      });

      animatePacket(mapped.edge);
    }

    function renderLogBar(mapped) {
      if (!logBarEl) return;
      logBarEl.innerHTML = "";
      const tr = document.createElement("span");
      tr.className = "jl-log-trace";
      tr.textContent = traceId;
      const tool = document.createElement("span");
      tool.className = "jl-log-tool";
      tool.textContent = mapped.tool;
      const st = document.createElement("span");
      st.className = `jl-log-status ${statusClass(mapped.status)}`;
      st.textContent = mapped.status;
      const lat = document.createElement("span");
      lat.className = "jl-log-lat";
      lat.textContent = `${mapped.latencyMs}ms`;
      logBarEl.append(tr, tool, st, lat);
    }

    function setTyping(visible) {
      if (typingEl) {
        typingEl.remove();
        typingEl = null;
      }
      if (visible && messagesEl) {
        typingEl = document.createElement("div");
        typingEl.className = "hf-bubble hf-bubble-service jl-typing";
        const dots = document.createElement("span");
        dots.className = "jl-dots";
        dots.setAttribute("aria-label", "Digitando");
        dots.innerHTML = "<i></i><i></i><i></i>";
        typingEl.appendChild(dots);
        messagesEl.appendChild(typingEl);
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }
    }

    function appendBubble(step) {
      if (!messagesEl || (step.role !== "customer" && step.role !== "service")) return;
      const div = document.createElement("div");
      div.className = step.role === "customer" ? "hf-bubble hf-bubble-customer" : "hf-bubble hf-bubble-service";
      const roleSpan = document.createElement("span");
      roleSpan.className = "hf-bubble-role";
      roleSpan.textContent = step.role === "customer" ? "CLIENTE" : "ATENDIMENTO";
      const p = document.createElement("p");
      p.textContent = step.text;
      div.append(roleSpan, p);
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    if (reducedMotion) {
      let lastMapped = null;
      (scenario.steps || []).forEach((s) => {
        const m = mapStep(s);
        appendBubble(s);
        lastMapped = m;
        nodes.forEach((n) => {
          if (n.dataset.hfNode === m.node) n.classList.add("is-visited");
        });
      });
      if (lastMapped) {
        applyGraph(lastMapped);
        renderLogBar(lastMapped);
      }
      return;
    }

    player = createPlayer(scenario, {
      reducedMotion,
      onTyping: setTyping,
      onStep: (step) => {
        const mapped = mapStep(step);
        applyGraph(mapped);
        renderLogBar(mapped);
        appendBubble(step);
      },
      onLoop: (loopCount) => {
        traceId = makeTraceId(scenario.id, loopCount);
        if (traceEl) traceEl.textContent = `trace · ${traceId}`;
        if (messagesEl) messagesEl.innerHTML = "";
        resetGraph();
      },
    });

    root.addEventListener("mouseenter", () => player && player.pause());
    root.addEventListener("mouseleave", () => player && isVisible && player.resume());

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (!player) return;
            if (isVisible) {
              if (player.getSnapshot().index === 0) player.start();
              else player.resume();
            } else {
              player.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      obs.observe(root);
    } else {
      isVisible = true;
      player.start();
    }
  }

  function boot() {
    const lab = document.querySelector("[data-journey-lab]");
    const data = globalThis.JOURNEYS;
    bootHeroFlow12(data);
    if (!lab || !data || !Array.isArray(data.scenarios) || data.scenarios.length === 0) {
      return;
    }

    const fallback = document.querySelector("[data-journeys-fallback]");
    if (fallback) fallback.hidden = true;
    lab.hidden = false;

    const sectorTabsEl = lab.querySelector("[data-sector-tabs]");
    const scenarioListEl = lab.querySelector("[data-scenario-list]");
    const chatCard = lab.querySelector(".jl-chat");
    const avatarEl = lab.querySelector("[data-chat-avatar]");
    const brandEl = lab.querySelector("[data-chat-brand]");
    const pausedEl = lab.querySelector("[data-jl-paused]");
    const scenarioChipEl = lab.querySelector("[data-chat-scenario]");
    const messagesEl = lab.querySelector("[data-chat-messages]");
    const graphPanel = lab.querySelector(".jl-graph-panel");
    const traceChipEl = lab.querySelector("[data-trace-chip]");
    const domainTitleEl = lab.querySelector("[data-domain-title]");
    const domainMonoEl = lab.querySelector("[data-domain-mono]");
    const domainSubEl = lab.querySelector("[data-domain-sub]");
    const storeTitleEl = lab.querySelector("[data-store-title]");
    const storeMonoEl = lab.querySelector("[data-store-mono]");
    const storeSubEl = lab.querySelector("[data-store-sub]");
    const logSectorEl = lab.querySelector("[data-log-sector]");
    const logListEl = lab.querySelector("[data-log-list]");
    const packetEl = lab.querySelector("[data-jl-packet]");
    const edgePillEl = lab.querySelector("[data-edge-pill]");
    const edgePillRect = edgePillEl ? edgePillEl.querySelector("rect") : null;
    const edgePillText = edgePillEl ? edgePillEl.querySelector("[data-edge-pill-text]") : null;
    const popoverEl = lab.querySelector("[data-jl-popover]");
    const popTitleEl = lab.querySelector("[data-pop-title]");
    const popBodyEl = lab.querySelector("[data-pop-body]");
    const nodes = Array.from(lab.querySelectorAll("[data-node]"));
    const edges = Array.from(lab.querySelectorAll(".jl-edge"));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const paramSector = params.get("sector");
    const validSector = data.sectors.find((s) => s.id === paramSector);
    let activeSectorId = validSector ? validSector.id : data.sectors[0].id;
    let activeScenario =
      data.scenarios.find((s) => s.sector === activeSectorId) || data.scenarios[0];
    let traceId = makeTraceId(activeScenario.id, 0);
    let player = null;
    let typingEl = null;
    let packetRaf = null;
    let pinnedBubble = null;
    let bubbleMeta = new Map();
    let nodeLogs = {};
    let logEntries = [];
    let isVisible = false;

    function getSector(id) {
      return data.sectors.find((s) => s.id === id) || data.sectors[0];
    }

    function clearPacket() {
      if (packetRaf !== null) {
        cancelAnimationFrame(packetRaf);
        packetRaf = null;
      }
      if (packetEl) {
        packetEl.setAttribute("cx", "-20");
        packetEl.setAttribute("cy", "-20");
      }
    }

    function animatePacket(edgeId) {
      clearPacket();
      if (reducedMotion || !packetEl || !edgeId) return;
      const pathEl = lab.querySelector(`#edge-${edgeId}`);
      if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
      const total = pathEl.getTotalLength();
      const start = performance.now();
      const duration = 620;

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        const pt = pathEl.getPointAtLength(t * total);
        packetEl.setAttribute("cx", pt.x.toFixed(1));
        packetEl.setAttribute("cy", pt.y.toFixed(1));
        if (t < 1) {
          packetRaf = requestAnimationFrame(frame);
        } else {
          packetRaf = null;
          packetEl.setAttribute("cx", "-20");
          packetEl.setAttribute("cy", "-20");
        }
      }
      packetRaf = requestAnimationFrame(frame);
    }

    function closePopover() {
      if (popoverEl) popoverEl.hidden = true;
    }

    function openPopoverForNode(nodeEl) {
      if (!popoverEl || !graphPanel) return;
      const nodeId = nodeEl.dataset.node;
      const def = NODE_DEFAULTS[nodeId] || { title: nodeId, body: "" };
      if (nodeId === "domain" && activeScenario.domain) {
        popTitleEl.textContent = `${activeScenario.domain.title} (${activeScenario.domain.mono})`;
      } else if (nodeId === "store" && activeScenario.store) {
        popTitleEl.textContent = `${activeScenario.store.title} (${activeScenario.store.mono})`;
      } else {
        popTitleEl.textContent = def.title;
      }
      popBodyEl.textContent = nodeLogs[nodeId] || def.body;
      popoverEl.hidden = false;

      const panelRect = graphPanel.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const popRect = popoverEl.getBoundingClientRect();

      let left = nodeRect.left - panelRect.left + nodeRect.width / 2 - popRect.width / 2;
      left = Math.max(12, Math.min(left, panelRect.width - popRect.width - 12));
      let top = nodeRect.bottom - panelRect.top + 8;
      if (top + popRect.height > panelRect.height - 12) {
        top = Math.max(12, nodeRect.top - panelRect.top - popRect.height - 8);
      }
      popoverEl.style.left = `${left}px`;
      popoverEl.style.top = `${top}px`;
    }

    function renderLogs() {
      if (!logListEl) return;
      logListEl.innerHTML = "";
      if (logEntries.length === 0) {
        const empty = document.createElement("p");
        empty.className = "jl-log-empty";
        empty.textContent = "Aguardando eventos do webhook…";
        logListEl.appendChild(empty);
        return;
      }
      logEntries.forEach((entry, idx) => {
        const row = document.createElement("div");
        row.className = "jl-log-row" + (idx === logEntries.length - 1 ? " is-latest" : "");

        const ts = document.createElement("span");
        ts.className = "jl-log-ts";
        ts.textContent = entry.ts;

        const tr = document.createElement("span");
        tr.className = "jl-log-trace";
        tr.textContent = entry.traceId;

        const tool = document.createElement("span");
        tool.className = "jl-log-tool";
        tool.textContent = entry.tool;

        const status = document.createElement("span");
        status.className = `jl-log-status ${statusClass(entry.status)}`;
        status.textContent = entry.status;

        const lat = document.createElement("span");
        lat.className = "jl-log-lat";
        lat.textContent = `${entry.latencyMs}ms`;

        row.append(ts, tr, tool, status, lat);
        logListEl.appendChild(row);
      });
      logListEl.scrollTop = logListEl.scrollHeight;
    }

    function pushLog(mapped, offsetMs) {
      logEntries.push({
        ts: formatTs(offsetMs),
        traceId,
        tool: mapped.tool,
        status: mapped.status,
        latencyMs: mapped.latencyMs,
      });
      if (logEntries.length > 5) logEntries = logEntries.slice(-5);
      renderLogs();
    }

    function resetGraph() {
      clearPacket();
      closePopover();
      if (edgePillEl) edgePillEl.setAttribute("hidden", "");
      nodes.forEach((n) => {
        n.classList.remove("is-active", "is-visited");
        const lat = n.querySelector("[data-node-lat]");
        if (lat) lat.textContent = "";
      });
      edges.forEach((e) => {
        e.classList.remove("is-flowing");
        e.setAttribute("marker-end", "url(#jl-arrow)");
      });
    }

    function showEdgePill(edgeId, label) {
      if (!edgePillEl || !edgePillRect || !edgePillText) return;
      const pos = EDGE_PILL_POS[edgeId];
      if (!pos || !label) {
        edgePillEl.setAttribute("hidden", "");
        return;
      }
      const isTight =
        edgeId === "ingress-router" ||
        edgeId === "router-policy" ||
        edgeId === "store-domain" ||
        edgeId === "domain-egress";
      const width = isTight
        ? Math.min(76, Math.max(pos.w, Math.round(label.length * 6 + 12)))
        : Math.max(pos.w, Math.round(label.length * 6.2 + 16));
      edgePillEl.setAttribute("transform", `translate(${pos.x}, ${pos.y})`);
      edgePillRect.setAttribute("x", String(-width / 2));
      edgePillRect.setAttribute("width", String(width));
      edgePillText.textContent = label;
      edgePillEl.removeAttribute("hidden");
    }

    function applyGraph(mapped) {
      nodes.forEach((n) => {
        if (n.classList.contains("is-active")) {
          n.classList.remove("is-active");
          n.classList.add("is-visited");
        }
        const lat = n.querySelector("[data-node-lat]");
        if (n.dataset.node === mapped.node) {
          n.classList.add("is-active");
          if (lat) lat.textContent = mapped.latencyMs ? `${mapped.latencyMs}ms` : "";
        } else if (lat) {
          lat.textContent = "";
        }
      });

      edges.forEach((e) => {
        const match = e.id === `edge-${mapped.edge}`;
        e.classList.toggle("is-flowing", match);
        e.setAttribute("marker-end", match ? "url(#jl-arrow-active)" : "url(#jl-arrow)");
      });

      showEdgePill(mapped.edge, mapped.shortLabel);
      animatePacket(mapped.edge);
    }

    function scrollMessages() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function setTyping(visible) {
      if (typingEl) {
        typingEl.remove();
        typingEl = null;
      }
      if (visible) {
        typingEl = document.createElement("div");
        typingEl.className = "jl-bubble jl-bubble-service jl-typing";
        const dots = document.createElement("span");
        dots.className = "jl-dots";
        dots.setAttribute("aria-label", "Digitando");
        dots.innerHTML = "<i></i><i></i><i></i>";
        typingEl.appendChild(dots);
        messagesEl.appendChild(typingEl);
        scrollMessages();
      }
    }

    function unpin() {
      if (pinnedBubble) {
        pinnedBubble.classList.remove("is-inspected");
        pinnedBubble = null;
      }
      if (pausedEl) pausedEl.hidden = true;
      if (player && isVisible && !reducedMotion) {
        player.resume();
      }
    }

    function appendBubble(step, mapped) {
      if (step.role !== "customer" && step.role !== "service") return;
      const div = document.createElement("div");
      div.className =
        step.role === "customer"
          ? "jl-bubble jl-bubble-customer"
          : "jl-bubble jl-bubble-service";

      const roleSpan = document.createElement("span");
      roleSpan.className = "jl-bubble-role";
      roleSpan.textContent = step.role === "customer" ? "CLIENTE" : "ATENDIMENTO";
      div.appendChild(roleSpan);

      const p = document.createElement("p");
      p.textContent = step.text;
      div.appendChild(p);

      bubbleMeta.set(div, mapped);
      div.addEventListener("click", () => {
        if (pinnedBubble === div) {
          unpin();
          return;
        }
        if (pinnedBubble) pinnedBubble.classList.remove("is-inspected");
        pinnedBubble = div;
        div.classList.add("is-inspected");
        if (pausedEl) pausedEl.hidden = false;
        if (player) player.pause();
        const meta = bubbleMeta.get(div);
        if (meta) applyGraph(meta);
      });

      messagesEl.appendChild(div);
      scrollMessages();
    }

    function applyScenarioNodes(scenario) {
      const sec = getSector(scenario.sector);
      if (scenario.domain) {
        if (domainTitleEl) domainTitleEl.textContent = scenario.domain.title;
        if (domainMonoEl) domainMonoEl.textContent = scenario.domain.mono;
        if (domainSubEl) domainSubEl.textContent = scenario.domain.sub;
      }
      if (scenario.store) {
        if (storeTitleEl) storeTitleEl.textContent = scenario.store.title;
        if (storeMonoEl) storeMonoEl.textContent = scenario.store.mono;
        if (storeSubEl) storeSubEl.textContent = scenario.store.sub;
      }
      if (logSectorEl) {
        const gateLabel = scenario.requiresCpf ? "CPF/LGPD" : "SEM CPF";
        logSectorEl.textContent = `${sec.label.toUpperCase()} · ${gateLabel}`;
      }
    }

    function renderStaticScenario() {
      messagesEl.innerHTML = "";
      bubbleMeta.clear();
      nodeLogs = {};
      logEntries = [];
      resetGraph();

      let lastMapped = null;
      (activeScenario.steps || []).forEach((s, i) => {
        const m = mapStep(s);
        nodeLogs[m.node] = `${m.tool} (${m.status} · ${m.latencyMs}ms) — ${m.detail}`;
        appendBubble(s, m);
        pushLog(m, i * 180);
        lastMapped = m;
        nodes.forEach((n) => {
          if (n.dataset.node === m.node) n.classList.add("is-visited");
        });
      });
      if (lastMapped) applyGraph(lastMapped);
    }

    function loadScenario(scenario) {
      if (player) player.stop();
      pinnedBubble = null;
      if (pausedEl) pausedEl.hidden = true;
      activeScenario = scenario;
      traceId = makeTraceId(scenario.id, 0);

      avatarEl.textContent = scenario.brand.charAt(0);
      brandEl.textContent = scenario.brand;
      scenarioChipEl.textContent = `${scenario.number} · ${scenario.title}`;
      if (traceChipEl) traceChipEl.textContent = `trace · ${traceId}`;
      applyScenarioNodes(scenario);

      messagesEl.innerHTML = "";
      bubbleMeta.clear();
      nodeLogs = {};
      logEntries = [];
      renderLogs();
      resetGraph();

      if (reducedMotion) {
        renderStaticScenario();
        return;
      }

      player = createPlayer(scenario, {
        reducedMotion,
        onTyping: setTyping,
        onStep: (step) => {
          const mapped = mapStep(step);
          nodeLogs[mapped.node] = `${mapped.tool} (${mapped.status} · ${mapped.latencyMs}ms) — ${mapped.detail}`;
          applyGraph(mapped);
          pushLog(mapped, 0);
          appendBubble(step, mapped);
        },
        onLoop: (loopCount) => {
          traceId = makeTraceId(scenario.id, loopCount);
          if (traceChipEl) traceChipEl.textContent = `trace · ${traceId}`;
          messagesEl.innerHTML = "";
          bubbleMeta.clear();
          nodeLogs = {};
          logEntries = [];
          renderLogs();
          resetGraph();
        },
      });

      if (isVisible) {
        player.start();
      }
    }

    function renderScenarioCards() {
      scenarioListEl.innerHTML = "";
      const list = data.scenarios.filter((s) => s.sector === activeSectorId);
      list.forEach((sc) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "jl-scenario-card" + (sc.id === activeScenario.id ? " is-selected" : "");
        const num = document.createElement("span");
        num.className = "jl-sc-num";
        num.textContent = sc.number;
        const meta = document.createElement("span");
        meta.className = "jl-sc-meta";
        const strong = document.createElement("strong");
        strong.textContent = sc.title;
        const small = document.createElement("small");
        small.textContent = sc.subtitle;
        meta.append(strong, small);
        btn.append(num, meta);
        btn.addEventListener("click", () => {
          loadScenario(sc);
          renderScenarioCards();
        });
        scenarioListEl.appendChild(btn);
      });
    }

    function renderSectorTabs() {
      sectorTabsEl.innerHTML = "";
      data.sectors.forEach((sec, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.className = "jl-sector-tab" + (sec.id === activeSectorId ? " is-selected" : "");
        btn.setAttribute("aria-selected", sec.id === activeSectorId ? "true" : "false");
        btn.tabIndex = sec.id === activeSectorId ? 0 : -1;
        btn.textContent = `${sec.index} / ${sec.label}`;
        btn.addEventListener("click", () => {
          activeSectorId = sec.id;
          const firstInSector = data.scenarios.find((s) => s.sector === sec.id);
          renderSectorTabs();
          if (firstInSector) {
            loadScenario(firstInSector);
            renderScenarioCards();
          }
        });
        btn.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const nextIdx =
            e.key === "ArrowRight"
              ? (idx + 1) % data.sectors.length
              : (idx - 1 + data.sectors.length) % data.sectors.length;
          const targetTab = sectorTabsEl.children[nextIdx];
          if (targetTab) {
            targetTab.click();
            targetTab.focus();
          }
        });
        sectorTabsEl.appendChild(btn);
      });
    }

    if (chatCard) {
      chatCard.addEventListener("mouseenter", () => {
        if (player && !pinnedBubble) player.pause();
      });
      chatCard.addEventListener("mouseleave", () => {
        if (player && !pinnedBubble && isVisible) player.resume();
      });
    }

    nodes.forEach((nodeEl) => {
      nodeEl.addEventListener("click", (e) => {
        e.stopPropagation();
        openPopoverForNode(nodeEl);
      });
      nodeEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openPopoverForNode(nodeEl);
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (popoverEl && !popoverEl.hidden && !popoverEl.contains(e.target)) {
        closePopover();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePopover();
        if (pinnedBubble) unpin();
      }
    });

    renderSectorTabs();
    renderScenarioCards();
    loadScenario(activeScenario);

    if ("IntersectionObserver" in window && !reducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (!player) return;
            if (isVisible) {
              if (player.getSnapshot().index === 0) {
                player.start();
              } else if (!pinnedBubble) {
                player.resume();
              }
            } else {
              player.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      observer.observe(lab);
    } else {
      isVisible = true;
      if (player && !reducedMotion) player.start();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
