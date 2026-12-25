(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  function mapStep(step) {
    if (!step) {
      return {
        node: "ingress",
        edge: "",
        activeNodes: [],
        activeEdges: [],
        tool: "",
        status: "200 OK",
        latencyMs: 0,
        detail: "",
      };
    }
    const activeNodes = Array.isArray(step.activeNodes)
      ? step.activeNodes
      : step.nodeId
      ? [step.nodeId]
      : [];
    const activeEdges = Array.isArray(step.activeEdges)
      ? step.activeEdges
      : step.edge
      ? [step.edge]
      : [];
    return {
      node: activeNodes[0] || step.nodeId || "ingress",
      edge: activeEdges[0] || step.edge || "",
      activeNodes,
      activeEdges,
      tool: step.tool || "",
      status: step.status || "200 OK",
      latencyMs: typeof step.latencyMs === "number" ? step.latencyMs : 0,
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
      if (step.role === "system") return 1100;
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

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    }
    return node;
  }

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

  function bootHeroFlow12() {
    const root = document.querySelector("[data-hero-flow12]");
    const scenario = globalThis.HERO_FLOW12;
    if (!root || !scenario) return;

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
    bootHeroFlow12();

    const lab = document.querySelector("[data-journey-lab]");
    const data = globalThis.JOURNEYS;
    if (!lab || !data || !Array.isArray(data.scenarios) || data.scenarios.length === 0) {
      return;
    }

    const fallback = document.querySelector("[data-journeys-fallback]");
    if (fallback) fallback.hidden = true;
    lab.hidden = false;

    const sectorTabsEl = document.querySelector("[data-sector-tabs]");
    const chatCard = lab.querySelector(".jl-chat");
    const avatarEl = lab.querySelector("[data-chat-avatar]");
    const brandEl = lab.querySelector("[data-chat-brand]");
    const pausedEl = lab.querySelector("[data-jl-paused]");
    const scenarioChipEl = lab.querySelector("[data-chat-scenario]");
    const messagesEl = lab.querySelector("[data-chat-messages]");
    const graphPanel = lab.querySelector(".jl-graph-panel");
    const svgEl = lab.querySelector("[data-jl-svg]");
    const traceChipEl = lab.querySelector("[data-trace-chip]");
    const logSectorEl = lab.querySelector("[data-log-sector]");
    const logListEl = lab.querySelector("[data-log-list]");
    const popoverEl = lab.querySelector("[data-jl-popover]");
    const popTitleEl = lab.querySelector("[data-pop-title]");
    const popBodyEl = lab.querySelector("[data-pop-body]");

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(window.location.search);
    const paramSector = params.get("sector");
    let activeScenario =
      data.scenarios.find((s) => s.id === paramSector) || data.scenarios[0];
    let traceId = makeTraceId(activeScenario.id, 0);
    let player = null;
    let typingEl = null;
    let packetRaf = null;
    let packetLayer = null;
    let nodeEls = [];
    let edgeEls = [];
    let pinnedBubble = null;
    let bubbleMeta = new Map();
    let nodeLogs = {};
    let logEntries = [];
    let isVisible = false;

    function clearPackets() {
      if (packetRaf !== null) {
        cancelAnimationFrame(packetRaf);
        packetRaf = null;
      }
      if (packetLayer) packetLayer.innerHTML = "";
    }

    function animatePackets(edgeIds) {
      clearPackets();
      if (reducedMotion || !packetLayer || !svgEl || !edgeIds.length) return;
      const targets = edgeIds
        .map((id) => svgEl.querySelector(`#dyn-edge-${id}`))
        .filter((p) => p && typeof p.getTotalLength === "function");
      if (!targets.length) return;

      const items = targets.map((pathEl) => {
        const dot = el("circle", { class: "jl-packet", r: "4", cx: "-20", cy: "-20" });
        packetLayer.appendChild(dot);
        return { pathEl, dot, total: pathEl.getTotalLength() };
      });

      const start = performance.now();
      const duration = 640;

      function frame(now) {
        const t = Math.min((now - start) / duration, 1);
        items.forEach(({ pathEl, dot, total }) => {
          const pt = pathEl.getPointAtLength(t * total);
          dot.setAttribute("cx", pt.x.toFixed(1));
          dot.setAttribute("cy", pt.y.toFixed(1));
        });
        if (t < 1) {
          packetRaf = requestAnimationFrame(frame);
        } else {
          packetRaf = null;
          packetLayer.innerHTML = "";
        }
      }
      packetRaf = requestAnimationFrame(frame);
    }

    function closePopover() {
      if (popoverEl) popoverEl.hidden = true;
    }

    function openPopoverForNode(nodeEl, nodeDef) {
      if (!popoverEl || !graphPanel) return;
      popTitleEl.textContent = `${nodeDef.title} (${nodeDef.mono})`;
      popBodyEl.textContent = nodeLogs[nodeDef.id] || nodeDef.sub;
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

    function renderGraph(scenario) {
      if (!svgEl) return;
      clearPackets();
      closePopover();
      const g = scenario.graph;
      svgEl.innerHTML = "";
      svgEl.setAttribute("viewBox", g.viewBox);
      svgEl.setAttribute("aria-label", `${scenario.label}: ${scenario.pattern}`);

      const defs = el("defs");
      const mIdle = el("marker", { id: "dyn-arrow", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" });
      mIdle.appendChild(el("path", { d: "M 1 1.5 L 8.5 5 L 1 8.5 z", fill: "#4f6667" }));
      const mAct = el("marker", { id: "dyn-arrow-active", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" });
      mAct.appendChild(el("path", { d: "M 1 1.5 L 8.5 5 L 1 8.5 z", fill: "#c6f277" }));
      defs.append(mIdle, mAct);
      svgEl.appendChild(defs);

      const [, , vbW] = g.viewBox.split(/\s+/).map(Number);

      (g.lanes || []).forEach((lane) => {
        if (lane.divider) {
          svgEl.appendChild(el("line", { x1: "16", y1: lane.y, x2: vbW - 16, y2: lane.y, class: "jl-lane-div" }));
        } else if (lane.text) {
          const t = el("text", { x: "24", y: lane.y, class: "jl-lane-label" });
          t.textContent = lane.text;
          svgEl.appendChild(t);
        }
      });

      (g.annotations || []).forEach((ann) => {
        const t = el("text", { x: ann.x, y: ann.y, class: "jl-lane-label" });
        t.textContent = ann.text;
        svgEl.appendChild(t);
      });

      const edgesGroup = el("g", { class: "jl-edges" });
      edgeEls = (g.edges || []).map((ed) => {
        const path = el("path", {
          id: `dyn-edge-${ed.id}`,
          class: ed.dashed ? "jl-edge is-dashed" : "jl-edge",
          d: ed.d,
          "marker-end": "url(#dyn-arrow)",
        });
        edgesGroup.appendChild(path);
        return path;
      });
      svgEl.appendChild(edgesGroup);

      packetLayer = el("g", { "data-packet-layer": "" });
      svgEl.appendChild(packetLayer);

      const nodesGroup = el("g", { class: "jl-nodes" });
      nodeEls = (g.nodes || []).map((nd) => {
        const grp = el("g", {
          class: nd.standby ? "jl-node is-standby" : "jl-node",
          "data-node": nd.id,
          transform: `translate(${nd.x}, ${nd.y})`,
          tabindex: "0",
          role: "button",
          "aria-label": nd.title,
        });
        grp.appendChild(el("rect", { class: "jl-node-card", width: nd.w, height: nd.h, rx: "10" }));
        grp.appendChild(el("line", { class: "jl-node-div", x1: "0", y1: "20", x2: nd.w, y2: "20" }));

        const tag = el("text", { x: "10", y: "13.5", class: "jl-node-tag" });
        tag.textContent = nd.tag;
        const lat = el("text", { x: nd.w - 20, y: "13.5", "text-anchor": "end", class: "jl-node-lat", "data-node-lat": "" });
        const led = el("circle", { class: "jl-led", cx: nd.w - 11, cy: "10.5", r: "2.8" });

        const title = el("text", { x: "10", y: "37", class: "jl-node-title" });
        title.textContent = nd.title;
        const mono = el("text", { x: "10", y: "50", class: "jl-node-mono" });
        mono.textContent = nd.mono;
        const sub = el("text", { x: "10", y: "61", class: "jl-node-sub" });
        sub.textContent = nd.sub;

        grp.append(tag, lat, led, title, mono, sub);
        (nd.ports || []).forEach(([px, py]) => {
          grp.appendChild(el("circle", { class: "jl-port", cx: px, cy: py, r: "3.2" }));
        });

        grp.addEventListener("click", (e) => {
          e.stopPropagation();
          openPopoverForNode(grp, nd);
        });
        grp.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPopoverForNode(grp, nd);
          }
        });

        nodesGroup.appendChild(grp);
        return grp;
      });
      svgEl.appendChild(nodesGroup);
    }

    function resetGraphState() {
      clearPackets();
      closePopover();
      nodeEls.forEach((n) => {
        n.classList.remove("is-active", "is-visited");
        const lat = n.querySelector("[data-node-lat]");
        if (lat) lat.textContent = "";
      });
      edgeEls.forEach((e) => {
        e.classList.remove("is-flowing");
        e.setAttribute("marker-end", "url(#dyn-arrow)");
      });
    }

    function applyGraph(mapped) {
      const nodeSet = new Set(mapped.activeNodes);
      const edgeSet = new Set(mapped.activeEdges.map((id) => `dyn-edge-${id}`));

      nodeEls.forEach((n) => {
        if (n.classList.contains("is-active")) {
          n.classList.remove("is-active");
          n.classList.add("is-visited");
        }
        const lat = n.querySelector("[data-node-lat]");
        if (nodeSet.has(n.dataset.node)) {
          n.classList.add("is-active");
          if (lat) lat.textContent = mapped.latencyMs ? `${mapped.latencyMs}ms` : "";
        } else if (lat) {
          lat.textContent = "";
        }
      });

      edgeEls.forEach((e) => {
        const match = edgeSet.has(e.id);
        e.classList.toggle("is-flowing", match);
        e.setAttribute("marker-end", match ? "url(#dyn-arrow-active)" : "url(#dyn-arrow)");
      });

      animatePackets(mapped.activeEdges);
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
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }
    }

    function unpin() {
      if (pinnedBubble) {
        pinnedBubble.classList.remove("is-inspected");
        pinnedBubble = null;
      }
      if (pausedEl) pausedEl.hidden = true;
      if (player && isVisible && !reducedMotion) player.resume();
    }

    function appendBubble(step, mapped) {
      if (step.role !== "customer" && step.role !== "service") return;
      const div = document.createElement("div");
      div.className = step.role === "customer" ? "jl-bubble jl-bubble-customer" : "jl-bubble jl-bubble-service";
      const roleSpan = document.createElement("span");
      roleSpan.className = "jl-bubble-role";
      roleSpan.textContent = step.role === "customer" ? "CLIENTE" : "ATENDIMENTO";
      const p = document.createElement("p");
      p.textContent = step.text;
      div.append(roleSpan, p);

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
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function renderStaticScenario() {
      messagesEl.innerHTML = "";
      bubbleMeta.clear();
      nodeLogs = {};
      logEntries = [];
      resetGraphState();

      let lastMapped = null;
      (activeScenario.steps || []).forEach((s, i) => {
        const m = mapStep(s);
        m.activeNodes.forEach((nid) => {
          nodeLogs[nid] = `${m.tool} (${m.status} · ${m.latencyMs}ms) — ${m.detail}`;
        });
        appendBubble(s, m);
        pushLog(m, i * 180);
        lastMapped = m;
        nodeEls.forEach((n) => {
          if (m.activeNodes.includes(n.dataset.node)) n.classList.add("is-visited");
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
      scenarioChipEl.textContent = scenario.title;
      if (traceChipEl) traceChipEl.textContent = `trace · ${traceId}`;
      if (logSectorEl) logSectorEl.textContent = `${scenario.label.toUpperCase()} · ${scenario.gateBadge}`;

      renderGraph(scenario);
      messagesEl.innerHTML = "";
      bubbleMeta.clear();
      nodeLogs = {};
      logEntries = [];
      renderLogs();

      if (reducedMotion) {
        renderStaticScenario();
        return;
      }

      player = createPlayer(scenario, {
        reducedMotion,
        onTyping: setTyping,
        onStep: (step) => {
          const mapped = mapStep(step);
          mapped.activeNodes.forEach((nid) => {
            nodeLogs[nid] = `${mapped.tool} (${mapped.status} · ${mapped.latencyMs}ms) — ${mapped.detail}`;
          });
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
          resetGraphState();
        },
      });

      if (isVisible) player.start();
    }

    function renderTabs() {
      sectorTabsEl.innerHTML = "";
      data.scenarios.forEach((sc, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.role = "tab";
        btn.className = "jl-sector-tab" + (sc.id === activeScenario.id ? " is-selected" : "");
        btn.setAttribute("aria-selected", sc.id === activeScenario.id ? "true" : "false");
        btn.tabIndex = sc.id === activeScenario.id ? 0 : -1;

        const top = document.createElement("span");
        top.className = "jl-tab-title";
        top.textContent = `${sc.index} / ${sc.label}`;
        const sub = document.createElement("span");
        sub.className = "jl-tab-pattern";
        sub.textContent = sc.pattern;
        btn.append(top, sub);

        btn.addEventListener("click", () => {
          loadScenario(sc);
          renderTabs();
        });
        btn.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const nextIdx =
            e.key === "ArrowRight"
              ? (idx + 1) % data.scenarios.length
              : (idx - 1 + data.scenarios.length) % data.scenarios.length;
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

    renderTabs();
    loadScenario(activeScenario);

    if ("IntersectionObserver" in window && !reducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (!player) return;
            if (isVisible) {
              if (player.getSnapshot().index === 0) player.start();
              else if (!pinnedBubble) player.resume();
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
