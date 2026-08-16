# Validation Engineering V3 — Redesign audit

## 1. Current UI audit

EngiPilot OS already has one coherent shell and two in-memory workspaces. Workpackage Management is operational and must remain unchanged. Validation V2 provides technically rich views (system, releases, traceability, campaigns, automation, environments, quality, toolchain and recruiter tour), but the information architecture is object-oriented: the user chooses a technical object before understanding the release strategy, plan, constraints or required LIV decision. The home page reads as a monitoring cockpit rather than the operating surface of a Leader Ingénierie Validation.

The strongest reusable UI assets are the compact sidebar, command search, badges, audit toasts, detail patterns, heatmap, automation chain, pipeline stages, execution fingerprint and presentation shell. The weakest concepts are the missing Master Validation Plan, the shallow release readiness/gates, insufficient plan-versus-actual visibility and a decision center that stores approval outcomes but not the decision rationale and alternatives.

## 2. Workspace Selector bug root cause

The workspace dropdown is rendered inside `.workspace-switcher`, itself inside the fixed sidebar. The menu is absolutely positioned relative to that container and therefore participates in the sidebar stacking and clipping context. The sidebar is one column whose `nav` consumes remaining height, while profile content follows it; the dropdown has no collision calculation, no portal, no outside-click behavior and no focus management. At small heights, browser zoom and tablet widths, its fixed 310 px width and local z-index can collide with navigation, be clipped by an ancestor, or visually appear as part of the sidebar flow.

V3 correction: render the menu through `createPortal(..., document.body)`, use fixed coordinates computed from the trigger rectangle, clamp its width/left/top to viewport padding, provide a shared overlay z-index token, close on outside click/ESC, support arrow keys and Enter, and preserve focus. The sidebar becomes four explicit zones: fixed brand, fixed selector, scroll-only navigation and fixed profile.

## 3. Current domain model audit

V2 correctly separates Baseline and SoftwareRelease, Requirement/TestCase definitions from TestExecution, and HLK from LLK. It already models architectures, ECU/network topology, benches/configurations, pipelines, evidence, defects, TCR, sprints and assignments. Metrics derive from records rather than decorative values.

Gaps versus the LIV operating model:

- no ValidationProgram or ValidationStrategy aggregate;
- no MasterValidationPlan, planning activity, milestone or critical-path entity;
- no ReleaseValidationPlan, reusable TestPack or explicit plan-versus-actual model;
- no EntryCriterion/ExitCriterion or ValidationGate decision;
- approvals are not full LIV decisions with alternatives, rationale and accepted risk;
- no BenchReservation conflict model;
- current 81 Requirements and 360 detailed Test Cases understate realistic scale;
- no compact repository index for thousands of records;
- no report definition or release readiness board;
- application persistence writes the full aggregate, which does not scale to thousands of heavyweight definitions.

## 4. What misunderstood the LIV role

V2 demonstrates what exists and what ran. It does not make sufficiently visible why a scope was chosen, when validation can start, whether resources are sufficient, how conflicts change the forecast, or why the LIV recommends/rejects the release. The dominant narrative is engineer/toolchain rather than leader/strategy. V3 must place the release, plan, gates, critical path, forecast, capacity and decision queue before the technical drill-down.

## 5. Proposed LIV operating model

The operating loop is:

```text
System strategy
→ annual baseline roadmap
→ SW delivery and change impact
→ release validation plan
→ entry readiness
→ campaign/sprint/resource commitment
→ manual + automated execution
→ failure qualification and defect convergence
→ retest and regression
→ exit readiness
→ explicit LIV release decision
→ report and audit trail
```

The Control Tower answers in ten seconds: current configuration, position in plan, entry readiness, plan/actual delta, failures, resource/bench readiness, forecast and decisions due.

## 6. Master Validation Plan architecture

`MasterValidationPlan` owns a time horizon and references typed `ValidationPlanItem` records. Items are grouped by Architecture → Baseline → Release and typed as requirement freeze, impact analysis, TC design/review, manual qualification, automation preparation, bench preparation, SW arrival, flashing/configuration, smoke/evolution/corrective/regression campaign, retest, review and exit decision. Dependencies form the critical path. `Milestone`, `BenchReservation`, `ValidatorAssignment` and `ValidationRisk` overlay the same calendar.

The UI uses a horizontally scrollable, month/week Gantt with CSS grid tracks, status/health colors, today marker, dependency labels and conflict flags. A release drawer provides the dedicated Release Validation Plan.

## 7. Release/Baseline model

The existing separation is preserved and strengthened:

```text
Architecture
└── Baseline (product/configuration reference)
    ├── SoftwareRelease N-1
    ├── SoftwareRelease N
    └── ReleaseValidationPlan per delivery
```

A ReleaseValidationPlan references changes, impacted requirements/functions/interfaces, evolution/corrective/regression/smoke/critical packs, validation levels, assignments, environments, gates, window, forecast and final decision. Baseline maturity is derived from its release/gate history and never copied from a test result.

## 8. Requirements/TC scale strategy

V3 uses two layers:

1. compact repository records for approximately 2,700 Requirements and 6,200 Test Cases, sufficient for scale, filters and KPI denominators;
2. detailed versioned Requirement/TestCase objects for representative operational drill-down, steps, HLK/LLK and execution traceability.

Counts vary by function and architecture applicability. Compact records carry IDs, links, function, architecture, status, testability/type, maturity and release impact. The UI paginates compact tables and only materializes the current page. This avoids loading thousands of heavyweight version/step objects into a table or duplicating them in local persistence.

## 9. Automation model

Preserve TC → HLK (Python) → LLK (CAPL) → CANoe/bench and make the maturity lifecycle explicit from Not Analysed through Production Regression and Maintenance. The annual program is record-derived from compact automation items, while historical phases explain Year 1 asset creation versus Year 2 industrial baseline use. A keyword change traverses KeywordDependency to calculate impacted TC and campaigns.

## 10. Planning model

Planning and execution are distinct. Plan records store planned scope, dates, effort and environment days. Actual values come from executions, reservations and audit events. Forecast uses remaining TC, observed automated/manual throughput, remaining validator capacity, bench availability, planned retests and blockers. The rule engine returns planned exit, forecast exit, variance, confidence and explicit reasons.

## 11. Decision model

`ValidationDecision` stores problem, context, metrics, alternatives, recommendation, chosen decision, rationale, accepted risks, owner, due date/timestamp and links to architecture/baseline/SW/campaign. Decisions are generated from transparent rules (late SW, blocked bench, scope/gate threshold, critical defect, capacity conflict) and explicitly closed by the LIV. Approvals remain for lightweight workflow approvals but are no longer the leadership story.

## 12. Traceability model

The existing traversable chains remain and gain planning context:

```text
Requirement → RequirementTestLink → TC → pack → release plan → campaign
→ execution fingerprint → evidence → result → defect → corrected SW → retest → TCR
```

Automation remains:

```text
TC → HLK version → Python resource → LLK version → CAPL → Robot artifact
→ pipeline → bench configuration → execution
```

Every release decision links back to its scope, gates, executions, defects and deviations so the audit can answer why a baseline was declared validated.

## 13. Data generation strategy

Use deterministic formulas, never random disconnected values. Per-function requirement targets vary (roughly 75–145); TC multiplicity depends on requirement index and scenario type. Requirement/TC links, impact flags, packs and architecture applicability use stable modular rules. A coherent Architecture B / BL5 / SW BL5.02.03 chain drives the demo: changed ESCL requirements → review-required TC → impact packs → campaign → failures → fictional Jira → corrective/retest proposal. All names are fictional or generic and Presentation Mode shows Portfolio Safe.

## 14. UX/navigation

The Validation sidebar is rebuilt into collapsible business groups: Command Center, Plan, System, Test Engineering, Execution, Automation, Quality, Resources and Presentation. To preserve usability, each group opens a bounded studio with tabs/master-detail rather than a separate shallow page for every noun. A persistent context bar carries Architecture, Baseline, SW, Sprint and optional Function/Level/Campaign filters.

The default page becomes “Validation Control Tower” and leads with current release, decisions, plan status and maturity. Technical maps remain available as drill-down evidence.

## 15. Migration strategy

Keep all Workpackage entities and screens unchanged. Bump workspace schema version so stale local storage cannot hydrate an incompatible aggregate. Reuse V2 architecture/topology, detailed TC examples, automation keywords, pipelines, executions, defects and tools. Add V3 strategy/planning/gate/decision/compact-index entities alongside them, then redirect V2 validation view IDs into the new grouped navigation where useful.

## 16. Performance strategy

- compact repository indexes for scale, detailed objects only for drill-down;
- pagination (50–100 rows) and filter-first UI, no 8,000-row DOM;
- memoized maps/sets for metrics and traces;
- cached aggregate selectors within render cycles;
- mutation overlay persistence rather than repeatedly serializing immutable generated catalogs where possible;
- explicit indexes by function, architecture, release and campaign in a future database adapter;
- production build remains statically deployable for the portfolio demo.

True server-side pagination and indexed SQL are deployment architecture requirements for multi-user production; the local Vercel demo exposes the same query boundaries without pretending to have a backend.

## 17. Test strategy

Contract/unit tests verify model scale, referential chains, KPI formulas, forecast rules, gate evaluation and selector portal/accessibility. Integration-style tests verify the eight required flows in the deterministic seed. Browser checks cover selector behavior, Control Tower, Master Plan, decision drill-down and Recruiter Tour at required desktop/tablet sizes and zoom where the browser surface supports it. Typecheck, lint, tests and production build gate packaging.

## 18. Definition of Done

- Workpackage Management still builds and its contract tests pass;
- workspace selector is portal-based, collision-aware, keyboard accessible and closed by default;
- current release, strategy, plan, gates, scope, capacity, forecast, critical path and decision queue are visible from the Control Tower;
- Master Validation Plan and Release Validation Plan are interactive and record-backed;
- data represents 20–28 functions, approximately 2,000–3,500 Requirements and 4,000–8,000 TC through coherent compact records;
- requirements, TC, packs, automation, executions, defects, retests and decisions are traversable;
- FR is default and centralized V3 copy provides EN equivalents for primary business surfaces;
- Presentation Mode tells the 10-step LIV story and displays Portfolio Safe;
- all critical-flow tests, typecheck, lint, build and visual checks pass;
- a clean Git/Vercel ZIP and updated installation guide are produced without publishing.
