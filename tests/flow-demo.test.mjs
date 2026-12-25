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

test("player stops at decision with awaitingChoice and choosing branch 1 appends its steps", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[0];
  const scheduler = createFakeScheduler();
  const emitted = [];
  let decisionCount = 0;

  const player = JourneyEngine.createPlayer(scenario, {
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
    onStep: (step) => emitted.push(step),
    onDecision: () => {
      decisionCount += 1;
    },
  });

  // Step through all pre-decision steps + decision
  for (let i = 0; i < scenario.steps.length + 1; i++) {
    player.next();
  }

  assert.equal(decisionCount, 1);
  assert.equal(player.getSnapshot().awaitingChoice, true);

  player.chooseBranch(1);
  assert.equal(player.getSnapshot().awaitingChoice, false);
  // Advance remaining steps of branch 1
  while (!player.getSnapshot().done) {
    player.next();
  }
  assert.equal(emitted[emitted.length - 1].role, "outcome");
});

test("reset cancels pending timer and speed 1.5 shortens delays", () => {
  const { JOURNEYS, JourneyEngine } = loadJourneyLab();
  const scenario = JOURNEYS.scenarios[0];
  const scheduler = createFakeScheduler();

  const player = JourneyEngine.createPlayer(scenario, {
    schedule: scheduler.schedule,
    cancel: scheduler.cancel,
  });

  player.play();
  assert.ok(scheduler.timers.length > 0);
  const firstDelay = scheduler.timers[0].ms;
  player.reset();
  assert.equal(scheduler.timers[0].cancelled, true);
  assert.equal(player.getSnapshot().index, 0);

  const fastScheduler = createFakeScheduler();
  const fastPlayer = JourneyEngine.createPlayer(scenario, {
    schedule: fastScheduler.schedule,
    cancel: fastScheduler.cancel,
  });
  fastPlayer.setSpeed(1.5);
  fastPlayer.play();
  assert.ok(fastScheduler.timers[0].ms < firstDelay);
});
