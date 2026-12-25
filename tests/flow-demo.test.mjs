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

test("journeys data has 3 sectors and 12 automated webhook/API scenarios without interactive branches", () => {
  const { JOURNEYS } = loadJourneyLab();
  assert.equal(JOURNEYS.sectors.length, 3);
  assert.equal(JOURNEYS.scenarios.length, 12);
  for (const sc of JOURNEYS.scenarios) {
    assert.equal("branches" in sc, false, sc.id);
    assert.equal("decision" in sc, false, sc.id);
    assert.equal(sc.steps[0].role, "customer", sc.id);
    assert.equal(sc.steps[sc.steps.length - 1].role, "service", sc.id);
    const nodeIds = new Set(sc.steps.map((s) => s.nodeId));
    assert.ok(nodeIds.has("rules"), sc.id);
    assert.ok(nodeIds.has("external"), sc.id);
    assert.ok(nodeIds.has("decision"), sc.id);
    for (const st of sc.steps) {
      assert.ok(st.badge.length <= 20, `${sc.id}: badge too long: ${st.badge}`);
    }
  }
});

test("player runs full automated flow sequentially and loops after 3000ms without user choices", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[1]; // clinic-exam-status (async webhook flow)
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
  assert.ok(emitted.length >= scenario.steps.length);
  assert.ok(emitted.some((s) => s.badge === "webhook: liberado"));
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

test("mapStep maps automated pipeline nodes cleanly", () => {
  const { JourneyEngine } = loadJourneyLab();
  assert.equal(
    JourneyEngine.mapStep({ role: "system", nodeId: "rules", edge: "orchestrator-rules", badge: "validando regras" }).node,
    "rules"
  );
  assert.equal(
    JourneyEngine.mapStep({ role: "system", nodeId: "external", edge: "rules-external", badge: "consultando API" }).node,
    "external"
  );
  assert.equal(
    JourneyEngine.mapStep({ role: "system", nodeId: "decision", edge: "external-decision", badge: "em processamento" }).node,
    "decision"
  );
  assert.equal(
    JourneyEngine.mapStep({ role: "service", nodeId: "human", edge: "decision-human", badge: "transbordo humano" }).node,
    "human"
  );
  assert.equal(
    JourneyEngine.mapStep({ role: "customer", nodeId: "channel", edge: "channel-orchestrator", badge: "mensagem recebida" }).node,
    "channel"
  );
});
