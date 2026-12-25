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

test("journeys data has 3 sectors and 12 scenarios with 2 branches each", () => {
  const { JOURNEYS } = loadJourneyLab();
  assert.equal(JOURNEYS.sectors.length, 3);
  assert.equal(JOURNEYS.scenarios.length, 12);
  for (const sc of JOURNEYS.scenarios) {
    assert.equal(sc.branches.length, 2, sc.id);
    assert.equal(sc.steps[0].role, "customer", sc.id);
    assert.ok(sc.decision && sc.decision.nodeId === "decision", sc.id);
  }
});

test("player auto-chooses alternating branches across loops", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[0];
  const scheduler = createFakeScheduler();
  const chosen = [];
  let loops = 0;

  const player = JourneyEngine.createPlayer(scenario, {
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
    onChoiceMade: (idx) => chosen.push(idx),
    onLoop: () => {
      loops += 1;
    },
  });

  player.start();
  // Advance until decision auto-choice fires (loop 0 -> branch 0)
  let guard = 0;
  while (chosen.length < 1 && guard++ < 50) {
    scheduler.runNext();
  }
  assert.equal(chosen[0], 0);

  // Advance until loop 1 fires and auto-choice picks branch 1
  guard = 0;
  while (chosen.length < 2 && guard++ < 80) {
    scheduler.runNext();
  }
  assert.equal(loops, 1);
  assert.equal(chosen[1], 1);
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

test("mapStep routes handoff-branch service to human and customer to channel", () => {
  const { JourneyEngine } = loadJourneyLab();
  const handoffMapped = JourneyEngine.mapStep(
    { role: "service", branchOutcome: "handoff" },
    "branch"
  );
  assert.equal(handoffMapped.node, "human");
  assert.equal(handoffMapped.edge, "decision-human");

  const customerMapped = JourneyEngine.mapStep({ role: "customer" }, "branch");
  assert.equal(customerMapped.node, "channel");
  assert.equal(customerMapped.edge, "channel-orchestrator");
});
