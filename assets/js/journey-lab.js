(function () {
  "use strict";

  function mapStep(step, phase) {
    const inBranch = phase === "branch";
    if (step.isDecision) {
      return {
        node: "decision",
        edge: "external-decision",
        reverse: false,
        badge: "aguardando escolha",
      };
    }
    if (step.role === "customer") {
      return {
        node: "channel",
        edge: "channel-orchestrator",
        reverse: false,
        badge: "mensagem recebida",
      };
    }
    if (step.role === "service" || step.role === "outcome") {
      if (inBranch) {
        if (step.branchOutcome === "handoff") {
          return {
            node: "human",
            edge: "decision-human",
            reverse: false,
            badge: "transbordo",
          };
        }
        return {
          node: "response",
          edge: "decision-response",
          reverse: false,
          badge: "resposta enviada",
        };
      }
      return {
        node: "orchestrator",
        edge: "channel-orchestrator",
        reverse: true,
        badge: "resposta da IA",
      };
    }
    // system
    const node = step.nodeId === "external" ? "external" : "rules";
    return {
      node,
      edge: node === "external" ? "rules-external" : "orchestrator-rules",
      reverse: false,
      badge: node === "external" ? "consultando" : "regra aplicada",
    };
  }

  function createPlayer(scenario, options) {
    const opts = options || {};
    const schedule = opts.schedule || ((fn, ms) => globalThis.setTimeout(fn, ms));
    const cancel = opts.cancel || ((id) => globalThis.clearTimeout(id));
    const onStep = opts.onStep || function () {};
    const onTyping = opts.onTyping || function () {};
    const onChoices = opts.onChoices || function () {};
    const onChoiceMade = opts.onChoiceMade || function () {};
    const onLoop = opts.onLoop || function () {};
    const reducedMotion = Boolean(opts.reducedMotion);

    const state = {
      queue: buildInitialQueue(),
      index: 0,
      paused: false,
      awaitingChoice: false,
      loopCount: 0,
      branchIndex: null,
      phase: "pre",
    };

    let timer = null;
    let autoChoiceTimer = null;

    function buildInitialQueue() {
      return [...(scenario.steps || []), { ...scenario.decision, isDecision: true }];
    }

    function clearTimers() {
      if (timer !== null) {
        cancel(timer);
        timer = null;
      }
      if (autoChoiceTimer !== null) {
        cancel(autoChoiceTimer);
        autoChoiceTimer = null;
      }
    }

    function stepDelay(step) {
      return 700 + Math.min(step.text ? step.text.length : 0, 140) * 18;
    }

    function scheduleAutoChoice() {
      if (autoChoiceTimer !== null) cancel(autoChoiceTimer);
      autoChoiceTimer = schedule(() => {
        autoChoiceTimer = null;
        if (!state.paused && state.awaitingChoice) {
          choose(state.loopCount % 2);
        }
      }, 4000);
    }

    function scheduleNext() {
      if (state.paused || state.awaitingChoice) return;
      if (state.index >= state.queue.length) {
        timer = schedule(() => {
          timer = null;
          if (state.paused) return;
          state.loopCount += 1;
          state.queue = buildInitialQueue();
          state.index = 0;
          state.branchIndex = null;
          state.phase = "pre";
          onLoop(state.loopCount);
          runCurrent();
        }, 2500);
        return;
      }

      const nextStep = state.queue[state.index];
      const delay = stepDelay(nextStep);

      if (!reducedMotion && nextStep.role === "service") {
        onTyping(true);
        timer = schedule(() => {
          timer = null;
          onTyping(false);
          if (!state.paused) runCurrent();
        }, 900);
      } else {
        timer = schedule(() => {
          timer = null;
          if (!state.paused) runCurrent();
        }, delay);
      }
    }

    function runCurrent() {
      if (state.paused || state.awaitingChoice) return;
      if (state.index >= state.queue.length) {
        scheduleNext();
        return;
      }

      const step = state.queue[state.index];
      state.index += 1;

      if (step.isDecision) {
        state.awaitingChoice = true;
        onStep(step, "pre");
        onChoices(scenario.branches || []);
        scheduleAutoChoice();
        return;
      }

      onStep(step, state.phase);
      scheduleNext();
    }

    function start() {
      clearTimers();
      state.paused = false;
      state.awaitingChoice = false;
      state.queue = buildInitialQueue();
      state.index = 0;
      state.branchIndex = null;
      state.phase = "pre";
      if (!reducedMotion) {
        runCurrent();
      }
    }

    function choose(branchIndex) {
      if (!state.awaitingChoice) return;
      const branches = scenario.branches || [];
      const chosen = branches[branchIndex];
      if (!chosen) return;
      if (autoChoiceTimer !== null) {
        cancel(autoChoiceTimer);
        autoChoiceTimer = null;
      }
      state.awaitingChoice = false;
      state.branchIndex = branchIndex;
      state.phase = "branch";
      const tagged = (chosen.steps || []).map((s) => ({
        ...s,
        branchOutcome: chosen.outcome,
      }));
      state.queue = state.queue.concat(tagged);
      onChoiceMade(branchIndex);
      if (!reducedMotion && !state.paused) {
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
      if (state.awaitingChoice) {
        scheduleAutoChoice();
      } else {
        scheduleNext();
      }
    }

    function stop() {
      state.paused = true;
      state.awaitingChoice = false;
      clearTimers();
      onTyping(false);
    }

    function getSnapshot() {
      return {
        index: state.index,
        total: state.queue.length,
        paused: state.paused,
        awaitingChoice: state.awaitingChoice,
        loopCount: state.loopCount,
        branchIndex: state.branchIndex,
      };
    }

    return {
      start,
      choose,
      pause,
      resume,
      stop,
      getSnapshot,
    };
  }

  globalThis.JourneyEngine = { createPlayer, mapStep };

  if (typeof document === "undefined") return;

  const NODE_DEFAULTS = {
    channel: {
      title: "WhatsApp / Canal",
      body: "Recebe as mensagens do cliente e entrega as respostas do atendimento.",
    },
    orchestrator: {
      title: "Orquestrador IA",
      body: "Classifica a intenção e decide o próximo passo com base nas regras aprovadas.",
    },
    rules: {
      title: "Regras / Validação",
      body: "Aplica limites de segurança, cadastro e políticas antes de consultar sistemas.",
    },
    external: {
      title: "Sistema Externo",
      body: "Consulta agenda, catálogo, estoque ou rastreio conforme autorização.",
    },
    decision: {
      title: "Decisão",
      body: "Avalia o retorno do sistema e direciona para o caminho adequado.",
    },
    response: {
      title: "Resposta",
      body: "Envia a confirmação ou orientação final ao cliente pelo WhatsApp.",
    },
    human: {
      title: "Transbordo humano",
      body: "Encaminha o histórico para a equipe assumir quando necessário.",
    },
  };

  function boot() {
    const lab = document.querySelector("[data-journey-lab]");
    const data = globalThis.JOURNEYS;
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
    const choicesEl = lab.querySelector("[data-chat-choices]");
    const graphPanel = lab.querySelector(".jl-graph-panel");
    const externalLabelEl = lab.querySelector("[data-external-label]");
    const packetEl = lab.querySelector("[data-jl-packet]");
    const popoverEl = lab.querySelector("[data-jl-popover]");
    const popTitleEl = lab.querySelector("[data-pop-title]");
    const popBodyEl = lab.querySelector("[data-pop-body]");
    const nodes = Array.from(lab.querySelectorAll("[data-node]"));
    const edges = Array.from(lab.querySelectorAll(".jl-edge"));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeSectorId = data.sectors[0].id;
    let activeScenario = data.scenarios[0];
    let player = null;
    let typingEl = null;
    let packetRaf = null;
    let pinnedBubble = null;
    let bubbleMeta = new Map();
    let nodeLogs = {};
    let isVisible = false;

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

    function animatePacket(edgeId, reverse) {
      clearPacket();
      if (reducedMotion || !packetEl || !edgeId) return;
      const pathEl = lab.querySelector(`#edge-${edgeId}`);
      if (!pathEl || typeof pathEl.getTotalLength !== "function") return;
      const total = pathEl.getTotalLength();
      const start = performance.now();
      const duration = 550;

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        const dist = reverse ? (1 - t) * total : t * total;
        const pt = pathEl.getPointAtLength(dist);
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
      popTitleEl.textContent =
        nodeId === "external" ? activeScenario.externalSystem : def.title;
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

    function resetGraph() {
      clearPacket();
      closePopover();
      nodes.forEach((n) => {
        n.classList.remove("is-active", "is-visited");
        const badgeText = n.querySelector("[data-badge]");
        if (badgeText) badgeText.textContent = "";
      });
      edges.forEach((e) => e.classList.remove("is-flowing", "is-reverse"));
    }

    function applyGraph(mapped) {
      nodes.forEach((n) => {
        if (n.classList.contains("is-active")) {
          n.classList.remove("is-active");
          n.classList.add("is-visited");
        }
        const badgeText = n.querySelector("[data-badge]");
        if (n.dataset.node === mapped.node) {
          n.classList.add("is-active");
          if (badgeText) badgeText.textContent = mapped.badge || "";
        } else if (badgeText) {
          badgeText.textContent = "";
        }
      });

      edges.forEach((e) => {
        const match = e.id === `edge-${mapped.edge}`;
        e.classList.toggle("is-flowing", match);
        e.classList.toggle("is-reverse", match && Boolean(mapped.reverse));
      });

      animatePacket(mapped.edge, mapped.reverse);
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

    function renderChoices(branches) {
      choicesEl.innerHTML = "";
      const label = document.createElement("span");
      label.className = "jl-choices-label";
      label.textContent = activeScenario.decision.label || "Escolha o caminho:";
      choicesEl.appendChild(label);

      const btnWrap = document.createElement("div");
      btnWrap.className = "jl-choices-buttons";
      branches.forEach((branch, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "jl-choice-btn";
        btn.textContent = branch.label;
        btn.addEventListener("click", () => {
          if (reducedMotion) {
            renderStaticScenario(idx);
            return;
          }
          if (player) player.choose(idx);
        });
        btnWrap.appendChild(btn);
      });
      choicesEl.appendChild(btnWrap);
      choicesEl.hidden = false;
    }

    function markChoiceAndHide(idx) {
      const btns = choicesEl.querySelectorAll(".jl-choice-btn");
      btns.forEach((b, i) => b.classList.toggle("is-chosen", i === idx));
      setTimeout(() => {
        choicesEl.hidden = true;
        choicesEl.innerHTML = "";
      }, 300);
    }

    function renderStaticScenario(branchIdx) {
      messagesEl.innerHTML = "";
      bubbleMeta.clear();
      nodeLogs = {};
      resetGraph();
      const pre = activeScenario.steps || [];
      pre.forEach((s) => {
        const m = mapStep(s, "pre");
        nodeLogs[m.node] = s.backendLog || s.text;
        appendBubble(s, m);
      });
      const br = (activeScenario.branches || [])[branchIdx] || activeScenario.branches[0];
      if (br) {
        (br.steps || []).forEach((s) => {
          const tagged = { ...s, branchOutcome: br.outcome };
          const m = mapStep(tagged, "branch");
          nodeLogs[m.node] = s.backendLog || s.text;
          appendBubble(tagged, m);
          applyGraph(m);
        });
      }
      renderChoices(activeScenario.branches || []);
    }

    function loadScenario(scenario) {
      if (player) player.stop();
      pinnedBubble = null;
      if (pausedEl) pausedEl.hidden = true;
      activeScenario = scenario;
      avatarEl.textContent = scenario.brand.charAt(0);
      brandEl.textContent = scenario.brand;
      scenarioChipEl.textContent = `${scenario.number} · ${scenario.title}`;
      externalLabelEl.textContent = scenario.externalSystem;

      messagesEl.innerHTML = "";
      choicesEl.innerHTML = "";
      choicesEl.hidden = true;
      bubbleMeta.clear();
      nodeLogs = {};
      resetGraph();

      if (reducedMotion) {
        renderStaticScenario(0);
        return;
      }

      player = createPlayer(scenario, {
        reducedMotion,
        onTyping: setTyping,
        onStep: (step, phase) => {
          const mapped = mapStep(step, phase);
          nodeLogs[mapped.node] = step.backendLog || step.text;
          applyGraph(mapped);
          appendBubble(step, mapped);
        },
        onChoices: renderChoices,
        onChoiceMade: markChoiceAndHide,
        onLoop: () => {
          messagesEl.innerHTML = "";
          choicesEl.innerHTML = "";
          choicesEl.hidden = true;
          bubbleMeta.clear();
          nodeLogs = {};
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
