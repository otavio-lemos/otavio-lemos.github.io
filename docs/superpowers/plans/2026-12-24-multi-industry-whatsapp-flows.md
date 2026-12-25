# Twelve Complete Service Flows Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the disconnected single clinic example with twelve complete, chronological customer-service journeys across clinics, auto parts, and supermarkets.

**Architecture:** Keep the existing static site and native JavaScript player. Each sector contains four native disclosure cards; each card contains one semantic ordered timeline alternating customer messages, service replies, and behind-the-scenes operations. Existing per-card playback highlights that exact timeline rather than a separate diagram.

**Tech Stack:** HTML, CSS, classic JavaScript, Python `unittest`, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-24-multi-industry-whatsapp-flows-design.md`

## Global Constraints

- No backend, external runtime, new dependency, or actual customer data.
- All twelve examples must be labeled fictional/conceptual and must not imply live integrations.
- Every journey starts with a customer message and interleaves customer, service, and system steps in chronological order.
- Clinic examples provide no diagnosis or medical result; examination delivery requires a validated registered destination and explicit confirmation.
- Part compatibility and stock, insurance coverage, prices, and delivery windows must never be presented as live checked data.
- All full journey content remains accessible without JavaScript or animation; respect `prefers-reduced-motion`.
- Do not present themes as the most frequent Reclame Aqui complaints; the public query was rate limited and no verified ranking is available.

## Review Focus

- Missing, duplicated, or miscategorized scenarios → Python test asserts three sectors and exactly four scenarios per sector.
- A conversation that does not read as a complete chronological journey → Python test asserts at least six ordered events, a customer opening, and both client/service/system roles in every scenario.
- A sensitive flow that appears to disclose a real clinical result or use real customer data → Python privacy/guardrail test asserts fictional framing, no real contact fields, and explicit validation/confirmation in the exam scenario.
- An exam-status example that only demonstrates a ready result → Python test asserts a pending status and forecast before the later release, with registered-email confirmation and consent before the notice.
- Keyboard/no-JavaScript users cannot reach or read a flow → HTML semantics use native `details`/`summary`, ordered lists, and native buttons; existing parsing tests verify controls and the full content stays in the HTML.
- Narrow screens clip long messages or labels → add responsive CSS rules for the timeline/card structure and check the complete test suite; confirm a rendered 320px viewport if BrowserOS neo becomes available.

---

### Task 1: Add twelve chronological journey examples

**Files:**
- Modify: `tests/test_site.py`
- Modify: `tests/flow-demo.test.mjs`
- Modify: `index.html`

**Interfaces:**
- Each scenario is a `<details class="flow-scenario" data-flow-demo>` inside one of three `<section class="flow-sector" data-sector="clinic|auto-parts|supermarket">` groups.
- Each scenario contains an `<ol class="flow-steps">`; each `<li data-flow-step data-role="customer|service|system">` is one complete chronological event.
- Each scenario has its own `[data-flow-controls]`, `[data-flow-start]`, `[data-flow-reset]`, and `[data-flow-status]` elements so the existing root-scoped player initializes each journey independently.

- [x] **Step 1: Write failing tests** for exactly three sector groups, four scenarios in each, 12 scenario IDs total, at least six events per scenario, a customer first event, and customer/service/system roles. Assert that every scenario has its own native playback controls, that separate players do not share state, and that the exam-status scenario validates the registered email and asks permission before sending a secure notification.
- [x] **Step 2: Run `python3 -m unittest discover -s tests`** and confirm the new tests fail because the current page has only one generic five-step example.
- [x] **Step 3: Replace the single demo markup** in `index.html` with the three sector groups and twelve native disclosure cards. Author complete dialogue-and-operation timelines for each scenario from the approved spec; keep customer messages, service responses, and system operations in the same ordered list. Include the source limitation note and link to the public Reclame Aqui searches without claiming a frequency ranking.
- [x] **Step 4: Run `python3 -m unittest discover -s tests` and `node --test tests/flow-demo.test.mjs`** and confirm all content, playback, privacy, and navigation assertions pass.

### Task 2: Style the sector and journey timelines responsively

**Files:**
- Modify: `assets/css/styles.css`

**Interfaces:**
- The new markup uses `.flow-sectors`, `.flow-sector`, `.flow-sector-heading`, `.flow-scenarios`, `.flow-scenario`, `.flow-scenario-summary`, `.flow-timeline`, `.flow-event`, and role classes `.flow-event-customer`, `.flow-event-service`, `.flow-event-system`.
- Existing `.is-active` and `.is-complete` player states remain the animation contract for `[data-flow-step]`.

- [x] **Step 1: Add responsive styles** for three sector headings, four visible scenario summaries per sector, disclosure affordances, and a single vertical event timeline. Give customer, service, and system events distinct shape/labels as well as color; ensure long text wraps and timeline markers do not overlap.
- [x] **Step 2: Add a narrow-screen rule** at the existing responsive breakpoint so sector headings and event cards stack, controls wrap, and no fixed width/minimum width forces horizontal scrolling.
- [x] **Step 3: Run both existing test commands** (`python3 -m unittest discover -s tests` and `node --test tests/flow-demo.test.mjs`) and `git diff --check`.

### Task 3: Show both exam-status outcomes

**Files:**
- Modify: `tests/test_site.py`
- Modify: `index.html`

**Interfaces:**
- The `clinic-exam-status` scenario remains one ordered timeline and demonstrates the exam first being in process, then later becoming available.
- The registered e-mail is validated and masked, and the customer explicitly authorizes a notification before the later secure-link notice.

- [x] **Step 1: Extend the exam-status test first** to assert that the pending status and forecast appear before release, and that registered-email confirmation and customer consent precede the later e-mail notice.
- [x] **Step 2: Run `python3 -m unittest discover -s tests`** and confirm the new status-transition assertion fails against the ready-only scenario.
- [x] **Step 3: Update the exam-status timeline** to show the not-ready response with an official forecast, ask the customer to confirm the masked registered address and opt in to a future notice, record consent, then show a later status change and secure-link notification. Never include the exam result in the chat.
- [x] **Step 4: Run `python3 -m unittest discover -s tests`** and confirm all journey and privacy assertions pass.

### Task 4: Document the expanded demonstration and prepare publication

**Files:**
- Modify: `README.md`

**Interfaces:**
- README continues to identify `assets/js/flow-demo.js` as the player and `index.html` as the content source.
- Public wording must distinguish the twelve fictional journeys from real integrations or measured complaint rankings.

- [x] **Step 1: Update README structure and limitations** to describe the three-sector, twelve-scenario showcase and note that live data/integrations and ranking claims are out of scope.
- [x] **Step 2: Run full verification**: `python3 -m unittest discover -s tests`, `node --test tests/flow-demo.test.mjs`, `node --check assets/js/flow-demo.js`, and `git diff --check`.
- [x] **Step 3: Inspect the diff** to ensure only the demo, related styling/tests/documentation, and new design/plan files changed. If BrowserOS neo is connected, verify desktop and 320px layouts; otherwise report that visual-browser verification was unavailable.
- [x] **Step 4: Commit the validated update on the feature branch.** Do not push to `main` or publish without explicit authorization; if authorization is absent, report that the live GitHub Pages site remains unchanged.
