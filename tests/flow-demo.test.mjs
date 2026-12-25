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

test("production journeys data has 3 verticals with dataLayer and 12 natural telemetry-complete scenarios", () => {
  const { JOURNEYS } = loadJourneyLab();
  const validNodes = new Set(["ingress", "router", "policy", "data", "egress", "handoff"]);
  const validEdges = new Set([
    "ingress-router",
    "router-egress",
    "router-policy",
    "policy-data",
    "data-egress",
    "data-handoff",
    "handoff-egress",
  ]);
  const validStatus = new Set(["200 OK", "201 Created", "202 Queued", "masked_pii", "branch_taken"]);

  assert.equal(JOURNEYS.sectors.length, 3);
  for (const sec of JOURNEYS.sectors) {
    assert.ok(sec.dataLayer && sec.dataLayer.title && sec.dataLayer.stack, sec.id);
  }
  assert.equal(JOURNEYS.scenarios.length, 12);

  for (const sc of JOURNEYS.scenarios) {
    assert.equal(sc.steps[0].role, "customer", sc.id);
    assert.equal(sc.steps[sc.steps.length - 1].role, "service", sc.id);
    for (const st of sc.steps) {
      assert.ok(validNodes.has(st.nodeId), `${sc.id}: invalid node ${st.nodeId}`);
      assert.ok(validEdges.has(st.edge), `${sc.id}: invalid edge ${st.edge}`);
      assert.ok(validStatus.has(st.status), `${sc.id}: invalid status ${st.status}`);
      assert.ok(st.tool && st.latencyMs > 0 && st.shortLabel, `${sc.id}: incomplete telemetry`);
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

test("player runs all steps automatically and loops after 3000ms", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[1]; // clinic-exam-status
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
  assert.ok(emitted.some((s) => s.tool === "lis_pep.webhook_released"));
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

test("mapStep and makeTraceId return complete production telemetry", () => {
  const { JourneyEngine } = loadJourneyLab();
  const mapped = JourneyEngine.mapStep({
    nodeId: "data",
    edge: "policy-data",
    tool: "lis_pep.get_slots",
    status: "200 OK",
    latencyMs: 54,
    shortLabel: "200 OK · 54ms",
    detail: "2 slots",
  });
  assert.equal(mapped.node, "data");
  assert.equal(mapped.edge, "policy-data");
  assert.equal(mapped.tool, "lis_pep.get_slots");
  assert.equal(mapped.latencyMs, 54);
  assert.match(JourneyEngine.makeTraceId("clinic-appointment", 0), /^tr_[0-9a-f]{4}$/);
});
