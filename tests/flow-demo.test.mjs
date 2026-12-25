import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const scriptUrl = new URL("../assets/js/flow-demo.js", import.meta.url);

class FakeClassList {
  values = new Set();

  toggle(name, force) {
    if (force) {
      this.values.add(name);
    } else {
      this.values.delete(name);
    }
  }

  add(name) {
    this.values.add(name);
  }

  remove(...names) {
    names.forEach((name) => this.values.delete(name));
  }

  contains(name) {
    return this.values.has(name);
  }
}

class FakeStep {
  classList = new FakeClassList();
  attributes = new Map();

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }
}

class FakeButton {
  disabled = false;
  listener;

  addEventListener(event, listener) {
    assert.equal(event, "click");
    this.listener = listener;
  }

  click() {
    this.listener();
  }
}

class FakeStatus {
  textContent = "";
}

class FakeControls {
  hidden = true;
}

class FakeScheduler {
  timers = [];

  schedule = (callback) => {
    const timer = { callback, cancelled: false, ran: false };
    this.timers.push(timer);
    return timer;
  };

  cancel = (timer) => {
    timer.cancelled = true;
  };

  runNext() {
    const timer = this.timers.find((candidate) => !candidate.cancelled && !candidate.ran);
    assert.ok(timer, "expected a pending flow step");
    timer.ran = true;
    timer.callback();
  }
}

function createFixture() {
  const steps = Array.from({ length: 5 }, () => new FakeStep());
  const start = new FakeButton();
  const reset = new FakeButton();
  const status = new FakeStatus();
  status.textContent = "Todas as etapas estão visíveis. Inicie para acompanhar o fluxo.";
  const controls = new FakeControls();
  const root = {
    querySelectorAll(selector) {
      assert.equal(selector, "[data-flow-step]");
      return steps;
    },
    querySelector(selector) {
      return {
        "[data-flow-start]": start,
        "[data-flow-reset]": reset,
        "[data-flow-controls]": controls,
        "[data-flow-status]": status,
      }[selector];
    },
  };
  const scheduler = new FakeScheduler();

  return { root, steps, start, reset, controls, status, scheduler };
}

function runPlayer(fixture, reducedMotion) {
  const fixtures = Array.isArray(fixture) ? fixture : [fixture];
  const scheduler = fixtures[0].scheduler;
  assert.ok(existsSync(scriptUrl), "flow demo script is missing");
  runInNewContext(readFileSync(scriptUrl, "utf-8"), {
    document: {
      querySelectorAll(selector) {
        assert.equal(selector, "[data-flow-demo]");
        return fixtures.map((item) => item.root);
      },
    },
    window: {
      matchMedia: () => ({ matches: reducedMotion }),
      setTimeout: scheduler.schedule,
      clearTimeout: scheduler.cancel,
    },
    setTimeout: scheduler.schedule,
    clearTimeout: scheduler.cancel,
  });
}

test("playback advances one step at a time and reset cancels the pending step", () => {
  const fixture = createFixture();
  runPlayer(fixture, false);

  fixture.start.click();
  assert.equal(fixture.steps[0].classList.contains("is-active"), true);
  assert.match(fixture.status.textContent, /Etapa 1 de 5/);

  fixture.scheduler.runNext();
  assert.equal(fixture.steps[1].classList.contains("is-active"), true);
  assert.match(fixture.status.textContent, /Etapa 2 de 5/);

  const pendingTimer = fixture.scheduler.timers.at(-1);
  fixture.reset.click();
  assert.equal(pendingTimer.cancelled, true);
  assert.equal(fixture.steps.some((step) => step.classList.contains("is-active")), false);
  assert.equal(fixture.reset.disabled, true);
  assert.match(fixture.status.textContent, /Todas as etapas estão visíveis/);
});

test("each journey plays independently when several are on the page", () => {
  const first = createFixture();
  const second = createFixture();
  runPlayer([first, second], false);

  first.start.click();
  assert.equal(first.steps[0].classList.contains("is-active"), true);
  assert.equal(second.steps.some((step) => step.classList.contains("is-active")), false);
  assert.match(second.status.textContent, /Todas as etapas estão visíveis/);

  second.start.click();
  assert.equal(second.steps[0].classList.contains("is-active"), true);
  assert.equal(first.steps[0].classList.contains("is-active"), true);
});

test("reduced motion completes the readable flow without scheduling animation", () => {
  const fixture = createFixture();
  runPlayer(fixture, true);

  fixture.start.click();

  assert.equal(fixture.scheduler.timers.length, 0);
  assert.equal(fixture.steps.every((step) => step.classList.contains("is-complete")), true);
  assert.match(fixture.status.textContent, /Movimento reduzido/);
});
