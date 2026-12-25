(function () {
  "use strict";

  function createPlayer(scenario, options) {
    const opts = options || {};
    const schedule = opts.schedule || ((fn, ms) => globalThis.setTimeout(fn, ms));
    const cancel = opts.cancel || ((id) => globalThis.clearTimeout(id));
    const onStep = opts.onStep || function () {};
    const onDecision = opts.onDecision || function () {};
    const onTyping = opts.onTyping || function () {};
    const onComplete = opts.onComplete || function () {};
    const onStateChange = opts.onStateChange || function () {};
    const reducedMotion = Boolean(opts.reducedMotion);

    const state = {
      scenario,
      queue: [...(scenario.steps || []), { ...scenario.decision, isDecision: true }],
      index: 0,
      playing: false,
      speed: 1,
      awaitingChoice: false,
      branch: null,
      done: false,
    };

    let timer = null;

    function clearTimer() {
      if (timer !== null) {
        cancel(timer);
        timer = null;
      }
    }

    function computeDelay(step) {
      const base = 700 + Math.min(step.text ? step.text.length : 0, 140) * 18;
      return Math.round(base / state.speed);
    }

    function emitStep(step) {
      if (step.isDecision) {
        state.awaitingChoice = true;
        state.playing = false;
        clearTimer();
        onDecision(step, state.scenario.branches);
        onStateChange(getSnapshot());
        return;
      }
      onStep(step, state.index, state.queue.length);
    }

    function advance() {
      if (state.awaitingChoice || state.done) return false;
      if (state.index >= state.queue.length) {
        state.done = true;
        state.playing = false;
        clearTimer();
        onComplete();
        onStateChange(getSnapshot());
        return false;
      }

      const step = state.queue[state.index];
      state.index += 1;
      emitStep(step);

      if (state.index >= state.queue.length && !state.awaitingChoice) {
        state.done = true;
        state.playing = false;
        clearTimer();
        onComplete();
      }
      onStateChange(getSnapshot());
      return true;
    }

    function scheduleNext() {
      clearTimer();
      if (!state.playing || state.awaitingChoice || state.done) return;
      if (state.index >= state.queue.length) {
        advance();
        return;
      }

      const nextStep = state.queue[state.index];
      const typingMs = !reducedMotion && nextStep.role === "service" ? Math.round(900 / state.speed) : 0;
      const readMs = computeDelay(nextStep);

      if (typingMs > 0) {
        onTyping(true);
        timer = schedule(() => {
          onTyping(false);
          const progressed = advance();
          if (progressed && state.playing && !state.awaitingChoice && !state.done) {
            timer = schedule(scheduleNext, readMs);
          }
        }, typingMs);
      } else {
        timer = schedule(() => {
          const progressed = advance();
          if (progressed && state.playing && !state.awaitingChoice && !state.done) {
            scheduleNext();
          }
        }, readMs);
      }
    }

    function play() {
      if (reducedMotion) {
        state.playing = false;
        onStateChange(getSnapshot());
        return;
      }
      if (state.awaitingChoice) return;
      if (state.done) {
        reset();
      }
      state.playing = true;
      onStateChange(getSnapshot());
      if (state.index === 0) {
        advance();
      }
      if (state.playing && !state.awaitingChoice && !state.done) {
        scheduleNext();
      }
    }

    function pause() {
      state.playing = false;
      clearTimer();
      onTyping(false);
      onStateChange(getSnapshot());
    }

    function togglePlay() {
      if (state.playing) pause();
      else play();
    }

    function next() {
      clearTimer();
      onTyping(false);
      state.playing = false;
      advance();
    }

    function chooseBranch(branchIndex) {
      if (!state.awaitingChoice) return;
      const chosen = state.scenario.branches[branchIndex];
      if (!chosen) return;
      state.branch = chosen;
      state.awaitingChoice = false;
      state.queue = state.queue.concat(chosen.steps || []);
      if (!reducedMotion) {
        state.playing = true;
        onStateChange(getSnapshot());
        advance();
        if (state.playing && !state.done) {
          scheduleNext();
        }
      } else {
        onStateChange(getSnapshot());
        advance();
      }
    }

    function setSpeed(newSpeed) {
      state.speed = newSpeed === 1.5 ? 1.5 : 1;
      onStateChange(getSnapshot());
    }

    function reset() {
      clearTimer();
      onTyping(false);
      state.queue = [...(scenario.steps || []), { ...scenario.decision, isDecision: true }];
      state.index = 0;
      state.playing = false;
      state.awaitingChoice = false;
      state.branch = null;
      state.done = false;
      onStateChange(getSnapshot());
    }

    function getSnapshot() {
      return {
        index: state.index,
        total: state.queue.length,
        playing: state.playing,
        speed: state.speed,
        awaitingChoice: state.awaitingChoice,
        branch: state.branch,
        done: state.done,
      };
    }

    return {
      play,
      pause,
      togglePlay,
      next,
      chooseBranch,
      setSpeed,
      reset,
      getSnapshot,
    };
  }

  globalThis.JourneyEngine = { createPlayer };

  if (typeof document === "undefined") return;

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
    const avatarEl = lab.querySelector("[data-chat-avatar]");
    const brandEl = lab.querySelector("[data-chat-brand]");
    const scenarioChipEl = lab.querySelector("[data-chat-scenario]");
    const messagesEl = lab.querySelector("[data-chat-messages]");
    const choicesEl = lab.querySelector("[data-chat-choices]");
    const playBtn = lab.querySelector("[data-jl-play]");
    const nextBtn = lab.querySelector("[data-jl-next]");
    const resetBtn = lab.querySelector("[data-jl-reset]");
    const speedBtn = lab.querySelector("[data-jl-speed]");
    const statusEl = lab.querySelector("[data-jl-status]");
    const externalLabelEl = lab.querySelector("[data-external-label]");
    const backstageEl = lab.querySelector("[data-backstage]");
    const packetEl = lab.querySelector("[data-jl-packet]");
    const nodes = Array.from(lab.querySelectorAll("[data-node]"));
    const edges = Array.from(lab.querySelectorAll(".jl-edge"));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let activeSectorId = data.sectors[0].id;
    let activeScenario = data.scenarios[0];
    let player = null;
    let typingEl = null;
    let packetRaf = null;
    let logs = [];
    let hasAutoStarted = false;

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
      const duration = 550;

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
      nodes.forEach((n) => n.classList.remove("is-active", "is-visited"));
      edges.forEach((e) => e.classList.remove("is-flowing"));
    }

    function highlightGraph(nodeId, edgeId) {
      nodes.forEach((n) => {
        if (n.classList.contains("is-active")) {
          n.classList.remove("is-active");
          n.classList.add("is-visited");
        }
        if (n.dataset.node === nodeId) {
          n.classList.add("is-active");
        }
      });
      edges.forEach((e) => {
        e.classList.toggle("is-flowing", e.id === `edge-${edgeId}`);
      });
      animatePacket(edgeId);
    }

    function pushLog(text) {
      const now = new Date();
      const ts = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
      logs.push({ ts, text });
      if (logs.length > 4) logs = logs.slice(-4);
      backstageEl.innerHTML = "";
      logs.forEach((entry) => {
        const p = document.createElement("p");
        p.className = "jl-log-line";
        const timeSpan = document.createElement("span");
        timeSpan.className = "jl-log-ts";
        timeSpan.textContent = entry.ts;
        const msgSpan = document.createElement("span");
        msgSpan.textContent = entry.text;
        p.append(timeSpan, msgSpan);
        backstageEl.appendChild(p);
      });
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
        typingEl.innerHTML = '<span class="jl-dots" aria-label="Digitando"><i></i><i></i><i></i></span>';
        messagesEl.appendChild(typingEl);
        scrollMessages();
      }
    }

    function appendBubble(step) {
      const div = document.createElement("div");
      if (step.role === "customer") {
        div.className = "jl-bubble jl-bubble-customer";
      } else if (step.role === "service") {
        div.className = "jl-bubble jl-bubble-service";
      } else {
        div.className = "jl-bubble jl-bubble-system";
      }

      const roleSpan = document.createElement("span");
      roleSpan.className = "jl-bubble-role";
      roleSpan.textContent = step.label || (step.role === "customer" ? "CLIENTE" : "ATENDIMENTO");
      div.appendChild(roleSpan);

      if (step.role === "outcome") {
        const badge = document.createElement("span");
        badge.className = `jl-outcome-badge jl-outcome-${step.outcome || "resolved"}`;
        badge.textContent = step.outcome === "handoff" ? "TRANSBORDO HUMANO" : "RESOLVIDO";
        div.appendChild(badge);
      }

      const p = document.createElement("p");
      p.textContent = step.text;
      div.appendChild(p);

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
          choicesEl.hidden = true;
          choicesEl.innerHTML = "";
          player.chooseBranch(idx);
        });
        btnWrap.appendChild(btn);
      });
      choicesEl.appendChild(btnWrap);
      choicesEl.hidden = false;
    }

    function updateControls(snap) {
      playBtn.innerHTML = snap.playing
        ? '<span aria-hidden="true">❚❚</span> Pausar'
        : '<span aria-hidden="true">▶</span> ' + (snap.index > 0 && !snap.done ? "Continuar" : "Iniciar");
      playBtn.disabled = snap.awaitingChoice;
      nextBtn.disabled = snap.awaitingChoice || snap.done;
      resetBtn.disabled = snap.index === 0 && !snap.playing && !snap.done;
      speedBtn.textContent = `${snap.speed}x`;

      if (snap.awaitingChoice) {
        statusEl.textContent = "Aguardando escolha de ramificação.";
      } else if (snap.done) {
        statusEl.textContent = "Jornada concluída.";
      } else if (snap.playing) {
        statusEl.textContent = `Etapa ${snap.index} de ${snap.total}…`;
      } else if (snap.index === 0) {
        statusEl.textContent = reducedMotion
          ? "Movimento reduzido ativo. Use Próximo para avançar."
          : "Pronto para iniciar.";
      } else {
        statusEl.textContent = `Pausado na etapa ${snap.index} de ${snap.total}.`;
      }
    }

    function loadScenario(scenario, autoPlay) {
      if (player) player.reset();
      activeScenario = scenario;
      avatarEl.textContent = scenario.brand.charAt(0);
      brandEl.textContent = scenario.brand;
      scenarioChipEl.textContent = `${scenario.number} · ${scenario.title}`;
      externalLabelEl.textContent = scenario.externalSystem;

      messagesEl.innerHTML = "";
      choicesEl.innerHTML = "";
      choicesEl.hidden = true;
      logs = [];
      backstageEl.innerHTML = '<p class="jl-log-empty">Aguardando início da jornada…</p>';
      resetGraph();

      player = createPlayer(scenario, {
        reducedMotion,
        onTyping: setTyping,
        onStep: (step) => {
          appendBubble(step);
          highlightGraph(step.nodeId, step.activeEdge);
          pushLog(step.backendLog || step.text);
        },
        onDecision: (decStep, branches) => {
          appendBubble({ role: "system", label: decStep.roleLabel, text: decStep.text });
          highlightGraph(decStep.nodeId, decStep.activeEdge);
          pushLog(decStep.backendLog || decStep.text);
          renderChoices(branches);
        },
        onComplete: () => {},
        onStateChange: updateControls,
      });

      updateControls(player.getSnapshot());
      if (autoPlay && !reducedMotion) {
        player.play();
      }
    }

    function renderScenarioCards() {
      scenarioListEl.innerHTML = "";
      const list = data.scenarios.filter((s) => s.sector === activeSectorId);
      list.forEach((sc) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "jl-scenario-card" + (sc.id === activeScenario.id ? " is-selected" : "");
        btn.innerHTML = `<span class="jl-sc-num">${sc.number}</span><span class="jl-sc-meta"><strong>${sc.title}</strong><small>${sc.subtitle}</small></span>`;
        btn.addEventListener("click", () => {
          loadScenario(sc, true);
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
            loadScenario(firstInSector, true);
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

    playBtn.addEventListener("click", () => player && player.togglePlay());
    nextBtn.addEventListener("click", () => player && player.next());
    resetBtn.addEventListener("click", () => {
      if (!player) return;
      loadScenario(activeScenario, false);
    });
    speedBtn.addEventListener("click", () => {
      if (!player) return;
      const current = player.getSnapshot().speed;
      player.setSpeed(current === 1 ? 1.5 : 1);
    });

    renderSectorTabs();
    renderScenarioCards();
    loadScenario(activeScenario, false);

    if ("IntersectionObserver" in window && !reducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasAutoStarted) {
              hasAutoStarted = true;
              if (player && player.getSnapshot().index === 0) {
                player.play();
              }
            } else if (!entry.isIntersecting && player && player.getSnapshot().playing) {
              player.pause();
            }
          });
        },
        { threshold: 0.2 }
      );
      observer.observe(lab);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
