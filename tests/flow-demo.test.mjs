import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

const root = path.resolve(import.meta.dirname, "..");

function loadJourneyLab() {
  const dataCode = fs.readFileSync(path.join(root, "assets/js/journeys-data.js"), "utf8");
  const engineCode = fs.readFileSync(path.join(root, "assets/js/journey-lab.js"), "utf8");
  const context = {
    window: {},
    globalThis: null,
    setTimeout: () => 1,
    clearTimeout: () => {},
  };
  context.globalThis = context;
  vm.runInNewContext(dataCode, context);
  vm.runInNewContext(engineCode, context);
  return {
    JOURNEYS: context.window.JOURNEYS,
    JourneyEngine: context.JourneyEngine,
  };
}

function createFakeScheduler() {
  let nextId = 1;
  const timers = [];
  return {
    timers,
    schedule(fn, ms) {
      const entry = { id: nextId++, fn, ms, cancelled: false };
      timers.push(entry);
      return entry.id;
    },
    cancel(id) {
      const entry = timers.find((t) => t.id === id);
      if (entry) entry.cancelled = true;
    },
    runNext() {
      const idx = timers.findIndex((t) => !t.cancelled);
      if (idx === -1) return null;
      const entry = timers.splice(idx, 1)[0];
      entry.fn();
      return entry;
    },
  };
}

test("all 12 scenarios match the 7-node topology and exact CPF/LGPD gates", () => {
  const { JOURNEYS } = loadJourneyLab();
  const validNodes = new Set(["ingress", "router", "policy", "store", "domain", "egress", "handoff"]);
  const validEdges = new Set([
    "ingress-router",
    "router-policy",
    "router-egress",
    "router-domain",
    "policy-store",
    "store-domain",
    "domain-egress",
    "domain-handoff",
    "handoff-egress",
  ]);
  const shortEdges = new Set(["ingress-router", "router-policy", "store-domain", "domain-egress"]);
  const noCpfIds = new Set(["clinic-specialty", "market-offers"]);

  assert.equal(JOURNEYS.sectors.length, 3);
  assert.equal(JOURNEYS.scenarios.length, 12);

  for (const sc of JOURNEYS.scenarios) {
    assert.ok(sc.store && sc.store.title && sc.store.mono, sc.id);
    assert.ok(sc.domain && sc.domain.title && sc.domain.mono, sc.id);
    assert.equal(sc.requiresCpf, !noCpfIds.has(sc.id), sc.id);

    const hasPolicy = sc.steps.some((st) => st.nodeId === "policy");
    assert.equal(hasPolicy, sc.requiresCpf, `${sc.id}: policy gate mismatch`);

    for (const st of sc.steps) {
      assert.ok(validNodes.has(st.nodeId), `${sc.id}: invalid node ${st.nodeId}`);
      assert.ok(validEdges.has(st.edge), `${sc.id}: invalid edge ${st.edge}`);
      assert.ok(st.tool && st.latencyMs > 0 && st.shortLabel, `${sc.id}: incomplete telemetry`);
      if (shortEdges.has(st.edge)) {
        assert.ok(st.shortLabel.length <= 11, `${sc.id}: label too wide for ${st.edge}: ${st.shortLabel}`);
      }
      if (st.text) {
        assert.doesNotMatch(
          st.text,
          /fictíci|no exemplo|neste exemplo|taxa demonstrativa|exemplo\.invalid/i,
          `${sc.id}: spec phrasing in chat`
        );
      }
    }
  }
});

test("player auto-runs full CPF-gated flow and loops after 3000ms", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[0]; // clinic-appointment
  const scheduler = createFakeScheduler();
  const emitted = [];
  let loops = 0;

  const player = JourneyEngine.createPlayer(scenario, {
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
    onStep: (step) => emitted.push(step),
    onLoop: () => {
      loops += 1;
    },
  });

  player.start();
  let guard = 0;
  while (loops < 1 && guard++ < 80) {
    const next = scheduler.runNext();
    assert.ok(next, "expected a scheduled timer before loop");
  }
  assert.equal(loops, 1);
  assert.ok(emitted.some((s) => s.nodeId === "policy"));
  assert.ok(emitted.some((s) => s.nodeId === "store"));
  assert.ok(emitted.some((s) => s.nodeId === "domain"));
});

test("pause cancels pending timer and resume schedules a new one", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[0];
  const scheduler = createFakeScheduler();

  const player = JourneyEngine.createPlayer(scenario, {
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
  });

  player.start();
  assert.ok(scheduler.timers.some((t) => !t.cancelled));
  player.pause();
  assert.equal(scheduler.timers.some((t) => !t.cancelled), false);
  player.resume();
  assert.equal(scheduler.timers.some((t) => !t.cancelled), true);
});

test("mapStep and makeTraceId preserve production telemetry", () => {
  const { JourneyEngine } = loadJourneyLab();
  const mapped = JourneyEngine.mapStep({
    nodeId: "domain",
    edge: "store-domain",
    tool: "tiss_api.check_eligibility",
    status: "branch_taken",
    latencyMs: 64,
    shortLabel: "br·64ms",
    detail: "prior auth",
  });
  assert.equal(mapped.node, "domain");
  assert.equal(mapped.edge, "store-domain");
  assert.equal(mapped.status, "branch_taken");
  assert.match(JourneyEngine.makeTraceId("clinic-insurance", 0), /^tr_[0-9a-f]{4}$/);
});
