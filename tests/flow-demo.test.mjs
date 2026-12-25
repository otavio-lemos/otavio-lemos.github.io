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
    HERO_FLOW12: context.window.HERO_FLOW12,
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

test("HERO_FLOW12 and 3 distinct production topologies are valid and unique", () => {
  const { HERO_FLOW12, JOURNEYS } = loadJourneyLab();
  assert.equal(HERO_FLOW12.id, "market-fiscal-doc");
  assert.ok(HERO_FLOW12.steps.length >= 6);

  assert.equal(JOURNEYS.scenarios.length, 3);
  const viewBoxes = new Set(JOURNEYS.scenarios.map((s) => s.graph.viewBox));
  assert.equal(viewBoxes.size, 3, "each sector must have a distinct viewBox layout");

  const [clinic, parts, market] = JOURNEYS.scenarios;
  // Clinic: async swimlanes
  assert.ok(clinic.graph.lanes.some((l) => l.divider), "clinic should have swimlane divider");
  assert.ok(clinic.steps.some((s) => s.tool === "event.exam.ready"));

  // Auto-parts: true parallel fan-out step
  assert.ok(
    parts.steps.some((s) => s.activeEdges.length === 2 && s.activeNodes.length === 2),
    "auto-parts must have a parallel fan-out step"
  );

  // Supermarket: standby cold origin & zero CPF
  assert.ok(market.graph.nodes.some((n) => n.standby), "supermarket must show standby origin");
  assert.ok(market.graph.edges.some((e) => e.dashed), "supermarket must show dashed cache-miss path");
  assert.equal(market.steps.some((s) => s.activeNodes.includes("policy")), false);
});

test("player runs parallel fan-out flow and loops cleanly", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const parts = JOURNEYS.scenarios[1];
  const scheduler = createFakeScheduler();
  const emitted = [];
  let loops = 0;

  const player = JourneyEngine.createPlayer(parts, {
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
    assert.ok(scheduler.runNext());
  }
  assert.equal(loops, 1);
  assert.ok(emitted.some((s) => s.activeEdges.length === 2));
});

test("mapStep preserves multi-node and multi-edge arrays", () => {
  const { JourneyEngine } = loadJourneyLab();
  const mapped = JourneyEngine.mapStep({
    activeNodes: ["fitment", "erp"],
    activeEdges: ["ingress-fitment", "ingress-erp"],
    tool: "fanout.parallel_query",
    status: "200 OK",
    latencyMs: 42,
  });
  assert.deepEqual(mapped.activeNodes, ["fitment", "erp"]);
  assert.deepEqual(mapped.activeEdges, ["ingress-fitment", "ingress-erp"]);
});
