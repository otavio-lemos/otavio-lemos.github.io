# Visually Complete Service Journeys Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace generic, occasionally unresolved examples with twelve complete journeys that visibly connect customer dialogue, operational decisions, alternate outcomes, and a clear close.

**Architecture:** Keep the existing static HTML, CSS, and native JavaScript player. Each scenario remains one chronological conversation; its system decision node contains two connected outcome cards with their own customer-facing response and resolved, deferred, or human-handoff ending. No separate diagram is introduced.

**Tech Stack:** HTML, CSS, classic JavaScript, Python `unittest`, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-24-multi-industry-whatsapp-flows-design.md`

## Global Constraints

- Keep exactly four scenarios each for clinics, auto parts, and supermarkets.
- Start every scenario with a customer message and preserve the order customer → service → system/decision → customer-facing outcome.
- Each scenario has one visible decision map containing two outcomes; each outcome includes an `ATENDIMENTO:` response, a `CLIENTE:` action or consent, and a `DESFECHO:` state.
- Every main timeline ends with a customer-facing resolution or a handoff with a protocol/next step; never leave a question unanswered.
- The exam example must show pending and released status, masked registered e-mail confirmation, and explicit consent before notification; never expose a result in chat.
- Keep all examples fictional, state that there are no live integrations, and do not call the themes a Reclame Aqui ranking.
- Keep all content readable without JavaScript, support reduced motion, and avoid horizontal overflow on narrow screens.

## File Map

- `index.html`: all twelve scenario dialogues, decision maps, and final outcomes.
- `assets/css/styles.css`: split/stacked branch visualization and mobile behavior.
- `tests/test_site.py`: static structure, branch completeness, and terminal-state assertions.
- `README.md` and the existing design/plan documents: accurate scope, limitations, and continuation instructions.

## Review Focus

- An exception branch silently ends or omits the customer response → assert every one of the 24 branch cards includes all three labeled parts and a valid terminal outcome.
- The main conversation leaves the customer with an open question → assert each timeline's final event is not an unanswered question and explicitly communicates resolution or handoff.
- One scenario accidentally omits its decision map → assert exactly one decision and two outcomes per scenario across all 12.
- Exam availability and permission are conflated → assert pending precedes release, e-mail confirmation precedes consent, and consent precedes the secure notice.
- Branch cards overflow or rely only on color → narrow-screen CSS stacks cards; role and outcome labels remain textual.

---

### Task 1: Rebuild and test the twelve decision journeys

**Files:**
- Modify: `tests/test_site.py`
- Modify: `index.html`
- Modify: `assets/css/styles.css`

**Interfaces:**
- Each scenario records a `decision_count` and a list of branch records containing `outcome` and visible text.
- HTML identifies the decision node with `data-flow-decision`, each branch with `data-flow-branch`, and its end state with `data-flow-outcome="resolved|deferred|handoff"`.
- Every decision is a `li[data-flow-step][data-role="system"][data-flow-decision]` inside the scenario's existing ordered list.
- Each decision contains one `.flow-decision-map` with two `.flow-branch[data-flow-branch][data-flow-outcome]` cards. Branch copy uses `ATENDIMENTO:`, `CLIENTE:`, and `DESFECHO:`.

- [x] **Step 1: Add failing assertions** that each scenario has exactly one decision map, exactly two branches, allowed terminal outcome values, all three labeled branch parts, and a final customer-facing event that is not an unanswered question.
- [x] **Step 2: Run `python3 -m unittest discover -s tests`** and confirm the new assertions fail against the current linear scenarios.
- [x] **Step 3: Complete each main path and add two branch outcomes** to every scenario. Use concrete dialogue, the operation it triggers, explicit customer choices, and final resolution or named handoff; cover the scenario's meaningful exception (no slot, ambiguous application, unavailable stock, pending exam, failed eligibility, or delivery delay).
- [x] **Step 4: Style each decision as a visible fork** connected to its timeline node. Use distinct borders and text labels, not color alone; stack branches at the existing narrow-screen breakpoint.
- [x] **Step 5: Run `python3 -m unittest discover -s tests`** and confirm all 12 scenarios and 24 complete outcomes pass.
- [x] **Step 6: Run `node --test tests/flow-demo.test.mjs` and `git diff --check`** to verify player behavior and patch hygiene.
- [x] **Step 7: Commit the tested journey and styling change.** Commit: `09376e2`.

### Task 2: Update documentation, verify, and publish

**Files:**
- Modify: `README.md`
- Modify: `docs/superpowers/specs/2026-12-24-multi-industry-whatsapp-flows-design.md`
- Modify: this plan

**Depends on:** Task 1

- [x] **Step 1: Document** the integrated decision maps, fictional nature, source limitations, and how to run the tests.
- [x] **Step 2: Run full verification:** `python3 -m unittest discover -s tests`, `node --test tests/flow-demo.test.mjs`, `node --check assets/js/flow-demo.js`, and `git diff --check`.
- [x] **Step 3: Inspect the complete diff** and confirm only the twelve journeys, their styles/tests, and directly related documentation changed. BrowserOS neo was attempted, but its MCP endpoint at `127.0.0.1:9010` was unavailable; no rendered-browser verification is claimed.
- [x] **Step 4: Commit the documentation changes and push the verified update to `main` using the repository-documented GitHub CLI credential helper.** Confirm the Pages build is `built` and the served HTML contains 3 sectors and 12 scenarios.

### Publication verification

- Commit `bafed0887094e869856292b8b2cd0e3284c654f5` was pushed to `main` with a fast-forward update.
- GitHub Pages build `51715886291` completed successfully with status `built`.
- The public HTML at `https://otavio-lemos.github.io/` contains 3 sectors, 12 scenarios, 12 decision maps, and 24 outcome branches.
- BrowserOS neo could not connect to its MCP endpoint at `127.0.0.1:9010`; no rendered-browser verification is claimed.
