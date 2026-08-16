# Validation Workspace Analysis

## 1. Existing architecture

The repository is a single-route Next.js 16 application using React 19, TypeScript strict mode, Lucide icons and Recharts. The application shell, navigation, search, drawers, forms, toast feedback and visual system are concentrated in `components/ControlTower.tsx` and `app/globals.css`. Larger specialist surfaces already use dedicated components: finance, onboarding and integrated planning.

The current domain is local-first. `domain/model.ts` contains typed workpackage entities, `domain/seed.ts` contains a deterministic fictitious scenario, `application/metrics.ts` derives KPIs, and `application/useWorkspace.ts` owns mutations, audit logging and `localStorage` persistence. The current route is statically prerendered but becomes an interactive client application after hydration.

Important findings:

- there is one application and one shell, which is the correct foundation for a multi-workspace Engineering OS;
- projects, collaborators, risks and activity logs are already shared domain entities;
- there is currently no implemented authentication provider or real FR/EN internationalization layer to preserve; the product is French-first;
- there is no backend, connector credential or file upload service; all records are fictitious and device-local;
- the code is already deployable on Vercel and validated by typecheck, lint, contract tests and production build;
- the current workpackage workspace must remain behaviorally unchanged while the validation workspace is added.

## 2. What can be reused

The following should be reused without visual rupture:

- fixed sidebar, top bar, global search, responsive breakpoints and detail drawers;
- page headers, metric cards, badges, tables, segmented controls, Kanban and timeline patterns;
- `Project`, `Collaborator`, `Risk` and `ActivityLog` as shared entities;
- local-first mutation pattern with automatic audit events;
- portfolio-safe fictitious naming conventions;
- Workpackage Management screens, finance, onboarding and detailed planning;
- existing design tokens, typography, color semantics and accessibility focus states.

Validation-specific diagrams—V-model, traceability chain, architecture graph, pipeline, matrix and heatmap—will extend the design system instead of introducing another product language.

## 3. Workspace switching strategy

The workspace switch must change context, not route the user to another application. A new `workspaceMode` state will live at shell level with values `workpackage` and `validation`. The existing workspace pill becomes a real selector.

Switching will replace:

- navigation groups and active view;
- dashboard and KPIs;
- command-palette sources;
- contextual actions, demo controls and filters;
- workspace subtitle and role label.

Shared shell state—selected project/collaborator, toast, search and portfolio safe mode—remains in the same application. Each workspace owns its active view so switching back restores a coherent starting surface rather than an invalid menu selection.

The application remains a single root route because this is an interview-ready local demo. The architecture will still keep workspace components isolated enough to become nested routes later without changing the domain model.

## 4. New validation architecture

The validation workspace will use four layers:

1. `domain/validation-model.ts`: validation entities and controlled status vocabularies.
2. `domain/validation-seed.ts`: coherent fictitious Access & Protection demo data.
3. `application/validation-metrics.ts`: derived coverage, campaign, automation and defect KPIs.
4. `components/validation/*`: shell, cockpit and drill-down views.

`WorkspaceState` will own one `validation` aggregate. Validation records reference shared `Project` and `Collaborator` IDs; names and ownership are never copied into validation records.

The initial implementation will provide operationally useful bounded records, plus compact aggregate counters for the 1000-TC industrialization program. It will not instantiate 1000 heavy Test Case objects.

## 5. Domain data model

The model separates definition, version, execution and evidence.

Core topology:

```text
ValidationWorkspace
└── System
    ├── Function
    └── Architecture
        ├── ECU
        ├── Network → Message → Signal
        ├── Bench → BenchConfiguration
        └── Baseline → SoftwareRelease → ReleaseChange
```

Test lifecycle:

```text
Requirement → RequirementVersion
           → TestCase → TestCaseVersion → TestStep
           → HLK → LLK → network/diagnostic interaction
           → RobotArtifact → Pipeline → PipelineStage
           → TestExecution → Result → Evidence
           → Defect → Retest → TCR → Validation status
```

Management:

```text
Sprint → ValidatorAssignment → capacity/backlog
ValidationCampaign → CampaignScope → TestExecution
Bench availability → impacted Campaign/Sprint
```

Architectural corrections applied to the specification:

- a baseline is a validation configuration family; a software release is a received executable/version inside that baseline context;
- “Automated” describes implementation availability; “Regression Ready” is a maturity decision derived from stable valid executions;
- a Test Case version is a definition; a TestExecution is an immutable event using exact versions;
- Product Defect, Test Case Issue, Automation Defect, Bench Issue and Configuration Issue are distinct result classifications;
- requirement coverage, execution progress, pass rate and automation coverage use separate denominators.

## 6. Navigation

The validation menu will stay compact by grouping detailed capabilities into seven main surfaces instead of exposing more than twenty sidebar entries:

### Command Center

- Tour de contrôle V&V
- Décisions LIV

### Engineering

- Système & architectures
- Releases & impact
- Exigences, TC & traçabilité

### Validation

- Campagnes & exécutions
- Automation Factory
- Bancs & CI/CD

### Quality & Leadership

- Défauts, couverture & équipe
- Toolchain

### Demo

- Présentation recruteur

Each surface uses internal tabs and drill-down drawers. This keeps the first level readable while preserving the full chain.

## 7. Traceability model

Traceability is ID-based and bidirectional. The primary navigable chain is:

```text
Requirement version
→ Function / Architecture
→ Baseline / Software
→ Test Case version
→ HLK version
→ LLK version
→ Robot artifact
→ Pipeline run
→ Bench configuration
→ Test execution
→ Result / classification
→ Defect
→ Corrected release
→ Retest
→ TCR / Validation decision
```

The reverse chain starts from a defect or execution fingerprint and follows the same references. UI surfaces will display a summary, then controlled drill-down. No module will manually store a duplicate “final result”; the latest valid `TestExecution` is the source for function, campaign and release status.

## 8. Automation model

The automation model separates:

- TC business intent and version;
- HLK readable business actions, parameters and Python implementation version;
- LLK bench/network interactions and CAPL implementation version;
- resources and dependency resolution;
- generated Robot artifact and commit;
- local or CI execution;
- stability history and regression readiness.

Maturity states are ordered but not automatically promoted by a single passing run. A test becomes stable only after configurable valid runs with acceptable flaky and infrastructure-failure rates. A modified HLK/LLK marks dependent Test Cases for automation impact review.

## 9. Pipeline model

A Build On Demand request captures Test Case IDs, architecture, baseline, software, Git branch, bench configuration, environment and execution mode. It creates a pipeline run with ordered stages:

1. Validate Inputs
2. Fetch Test Definition
3. Resolve Dependencies
4. Generate Robot Artifact
5. Static Validation
6. Prepare Bench
7. Deploy / Flash
8. Preconditions
9. Execute
10. Collect Evidence
11. Parse Results
12. Publish
13. Update Traceability
14. Defect Handling

The UI may simulate advancing a fictitious demo run but will never claim to trigger real GitLab, Codebeamer or CANoe without configured connectors.

## 10. KPI formulas

Every KPI will expose definition, formula and source.

| KPI | Formula | Source |
| --- | --- | --- |
| Requirement→TC coverage | requirements linked to ≥1 applicable TC / testable requirements | Requirement/TestCase links |
| Successful validation | requirements with latest valid PASS execution / executed requirements | TestExecution |
| Execution progress | executed scoped TC / planned scoped TC | Campaign scope + TestExecution |
| Pass rate | PASS / valid completed executions | TestExecution |
| Automation coverage | automated TC / automation-eligible TC | TestCase automation status |
| Production automation coverage | stable regression-ready TC / automation-eligible TC | automation maturity derived from executions |
| Stability | stable automated TC / automated TC | TestExecution history |
| Flaky rate | flaky automated executions / automated executions | TestExecution classification |
| Bench availability | available scheduled hours / total scheduled hours | Bench reservations/status |
| Function health | rule derived from latest required executions and critical defects | TestExecution + Defect |

Infrastructure-error and invalid-configuration executions are excluded from product pass-rate denominators but remain visible as operational losses.

## 11. Demo data strategy

The seed will be fictitious and publicly presentable:

- one Access & Protection system;
- 27 functions including ESCL, Door Lock, APRUN, Walk Away Locking, Pairing and Transponder;
- three architectures with distinct ECU/network/bench configurations;
- configurable CAN, CAN FD, LIN, Ethernet and DoIP usage; FlexRay appears only as optional capability unless enabled;
- eight baseline families per architecture represented compactly, with several detailed software releases;
- a representative catalog of requirements, versioned Test Cases, HLK/LLK and executions;
- generated aggregate inventory for several hundred TC and the 1000-TC annual target;
- current Architecture B / BL4 / SW BL4.02.03 release cockpit;
- campaigns, pipeline runs, defects, TCR, validation team assignments and blockers.

Portfolio Safe Mode will replace architecture, bench, internal release and project labels with generic aliases. It will not mutate source records.

## 12. Recruiter Tour

Presentation Mode is a guided overlay using ten stages:

1. scope and leadership;
2. architecture and networks;
3. baseline vs software release;
4. requirement and Test Case design;
5. manual logic validation vs product behavior;
6. Python HLK and CAPL LLK framework;
7. BOD and CI/CD execution;
8. industrialization toward 1000 TC;
9. team, sprint, campaign and decisions;
10. outcomes and distinct coverage KPIs.

The tour will use diagrams and selected examples, not dense operational tables. Users can move forward/back, jump to the operational view and exit at any time.

## 13. Migration strategy

1. Increment the local data version so incompatible V3 cached state falls back safely to the new seed.
2. Keep existing workpackage arrays unchanged.
3. Add one `validation` aggregate and validation mutations.
4. Replace the passive workspace pill with the selector.
5. Move current navigation into a workpackage configuration and add validation navigation.
6. Extend global search with functions, baselines, SW, TC, defects, benches and sprints only in validation context.
7. Add validation views progressively behind the selector.
8. Preserve reset, audit, finance, onboarding and planning behavior.

No destructive transformation of the user’s existing workpackage scenario is required.

## 14. Security

- all seed data, clients, vehicles, Jira IDs, requirements and repositories are fictitious;
- Portfolio Safe Mode hides labels only; it is not an authorization boundary;
- connector cards are architectural adapters and contain no credentials;
- no proprietary files or large evidence binaries are embedded;
- evidence records contain metadata and fictitious object-storage references only;
- user-provided rich HTML is not rendered;
- numeric and enumerated form fields remain typed and bounded;
- current security headers remain enabled;
- a production implementation would require SSO, RBAC, server-side audit, encrypted secrets, signed object-storage URLs and tenant isolation.

## 15. Implementation plan

### Phase A — Product foundation

- workspace selector, workspace-specific navigation, FR-first labels, Portfolio Safe Mode and Operational/Presentation mode;
- validation aggregate, seed, metrics and audited mutations.

### Phase B — System and release chain

- 24 functions, architecture explorer, ECU/network/message/signal drill-down;
- baseline vs software release, release content and recommended impact scope.

### Phase C — Test design and traceability

- requirements, Test Cases, versions, manual validation classification;
- traceability explorer and function/release drill-down.

### Phase D — Automation and execution

- HLK/LLK explorer, automation factory, BOD pipeline and execution fingerprint;
- benches, campaigns, Robot results, evidence and defects/retest.

### Phase E — Leadership and presentation

- sprint/capacity, validation team, priorities, approvals and risks;
- function heatmap, validation matrix, toolchain and ten-step recruiter tour.

### Phase F — validation and handoff

- contract tests for the eight requested end-to-end flows;
- typecheck, lint, production build and local HTTP verification;
- documentation and clean Git/Vercel archive.

This analysis is the implementation contract. Development starts only after this file exists, preserving the current Workpackage Management workspace throughout.
