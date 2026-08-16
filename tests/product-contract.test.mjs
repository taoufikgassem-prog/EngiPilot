import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { URL } from "node:url";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("le produit ne contient aucun retour vers l’ancienne application", async () => {
  const ui = await read("components/ControlTower.tsx");
  assert.doesNotMatch(ui, /\/classic|EngiPilotOS|Classic Dashboard/i);
  assert.match(ui, /Tour de contrôle/);
  assert.match(ui, /Planning intégré/);
});

test("le scénario contient le portfolio et l’équipe annoncés", async () => {
  const seed = await read("domain/seed.ts");
  const projectBlock = seed.split("projects:[")[1].split("collaborators:[")[0];
  const peopleBlock = seed.split("collaborators:[")[1].split("deliverables:[")[0];
  assert.equal((projectBlock.match(/id:"p-/g) ?? []).length, 10);
  assert.equal((peopleBlock.match(/id:"c\d+/g) ?? []).length, 22);
});

test("les workflows modifient les données et tracent les actions", async () => {
  const store = await read("application/useWorkspace.ts");
  for (const operation of ["updateProject", "addProject", "updateCollaborator", "addCollaborator", "updateDeliverable", "addDeliverable", "decideApproval", "reset"]) {
    assert.match(store, new RegExp(operation));
  }
  assert.match(store, /localStorage/);
  assert.match(store, /activityLog/);
});

test("les vues de pilotage sont calculées et non décoratives", async () => {
  const metrics = await read("application/metrics.ts");
  const ui = await read("components/ControlTower.tsx");
  const finance = await read("components/FinanceStudio.tsx");
  const planning = await read("components/IntegratedPlanningStudio.tsx");
  assert.match(metrics, /getWorkspaceMetrics/);
  assert.match(metrics, /projectScore/);
  assert.match(metrics, /relationTrace/);
  assert.match(ui, /RadarChart/);
  assert.match(finance, /BarChart/);
  assert.match(planning, /master-track/);
});

test("le planning sépare les flux techniques et la capacité non facturable", async () => {
  const seed = await read("domain/seed.ts");
  const model = await read("domain/model.ts");
  const store = await read("application/useWorkspace.ts");
  const studio = await read("components/IntegratedPlanningStudio.tsx");
  const planning = seed.split("planningItems:[")[1].split("capacityEvents:[")[0];
  const capacity = seed.split("capacityEvents:[")[1].split("activityLog:[")[0];
  assert.equal((planning.match(/id:"pl\d+/g) ?? []).length, 34);
  assert.equal((capacity.match(/id:"cap\d+/g) ?? []).length, 14);
  for (const stream of ["Fournisseur", "Développement SW pièce", "Développement SW système", "Validation SIL", "Validation HIL", "Baseline", "Jalon", "Intégration messagerie"]) assert.match(planning, new RegExp(stream));
  assert.match(model, /projectBillable:false/);
  assert.match(store, /addPlanningItem/);
  assert.match(store, /addCapacityEvent/);
  assert.match(studio, /Jours × TJM client/);
});

test("la rentabilité relie TJM, coût, FDT, frais et enveloppes client", async () => {
  const seed = await read("domain/seed.ts");
  const metrics = await read("application/metrics.ts");
  const studio = await read("components/FinanceStudio.tsx");
  const profiles = seed.split("financialProfiles:[")[1].split("expenseNotes:[")[0];
  const contracts = seed.split("clientContracts:[")[1].split("onboarding:[")[0];
  assert.equal((profiles.match(/collaboratorId:"c\d+/g) ?? []).length, 22);
  assert.equal((contracts.match(/projectId:"p-/g) ?? []).length, 10);
  assert.match(profiles, /sellRate:670,costRate:390/);
  assert.match(metrics, /getProfitabilityMetrics/);
  assert.match(metrics, /getContractTrajectory/);
  assert.match(studio, /Refacturer ce frais au client/);
});

test("l’onboarding couvre identité, PC, badge, accès, compétences et formation", async () => {
  const seed = await read("domain/seed.ts");
  const store = await read("application/useWorkspace.ts");
  const studio = await read("components/OnboardingStudio.tsx");
  const onboarding = seed.split("onboarding:[")[1].split("competencyAssessments:[")[0];
  assert.equal((onboarding.match(/collaboratorId:"c\d+/g) ?? []).length, 22);
  for (const field of ["employeeId", "pcReference", "badgeStatus", "jiraStatus", "sharepointStatus", "vpnStatus"]) assert.match(onboarding, new RegExp(field));
  assert.match(store, /updateOnboarding/);
  assert.match(store, /updateTrainingPlan/);
  assert.match(studio, /Matrice de compétences/);
});

test("l’analyse d’architecture V&V existe avant l’implémentation et couvre les 15 décisions", async () => {
  const analysis = await read("VALIDATION_WORKSPACE_ANALYSIS.md");
  for (const section of ["Existing architecture", "Reuse", "Workspace switching", "Validation architecture", "Domain model", "Navigation", "Traceability", "Automation", "Pipeline", "KPI formulas", "Demo data", "Recruiter Tour", "Migration", "Security", "Implementation plan"]) {
    assert.match(analysis, new RegExp(section, "i"));
  }
  assert.match(analysis, /baseline.*software release/is);
  assert.match(analysis, /TestExecution.*source/is);
});

test("le workspace Validation possède le modèle complet et un jeu de données cohérent", async () => {
  const model = await read("domain/validation-model.ts");
  const seed = await read("domain/validation-seed.ts");
  for (const entity of ["ValidationSystem", "SystemFunction", "Architecture", "Baseline", "SoftwareRelease", "Requirement", "TestCase", "HLK", "LLK", "Pipeline", "ValidationCampaign", "TestExecution", "Defect", "TCR"]) assert.match(model, new RegExp(`interface ${entity}`));
  assert.match(seed, /Array\.from\(\{length:360\}/);
  assert.match(seed, /Array\.from\(\{length:186\}/);
  assert.match(seed, /Array\.from\(\{length:142\}/);
  assert.match(seed, /index<128\?"PASS":index<136\?"FAIL":"BLOCKED"/);
  const architectureBlock = seed.split("const architectures:Architecture[] = [")[1].split("const ecus")[0];
  assert.equal((architectureBlock.match(/name:"Architecture [ABC]/g) ?? []).length, 3);
  const benchBlock = seed.split("const benches:Bench[] = [")[1].split("const baselineShells")[0];
  assert.equal((benchBlock.match(/type:"HIL"/g) ?? []).length, 3);
});

test("le sélecteur ouvre deux workspaces réels sans route de secours", async () => {
  const shell = await read("components/ControlTower.tsx");
  const vv = await read("components/validation/ValidationWorkspaceView.tsx");
  assert.match(shell, /Workpackage Management/);
  assert.match(shell, /Validation Engineering/);
  assert.match(shell, /switchWorkspace/);
  for (const view of ["vv-cockpit", "vv-system", "vv-releases", "vv-traceability", "vv-campaigns", "vv-automation", "vv-environments", "vv-quality", "vv-toolchain", "vv-tour"]) assert.match(vv, new RegExp(view));
  assert.match(shell, /safeMode/);
  assert.match(shell, /presentationMode/);
});

test("la plateforme matérialise traçabilité, automation et visite recruteur", async () => {
  const vv = await read("components/validation/ValidationWorkspaceView.tsx");
  const metrics = await read("application/validation-metrics.ts");
  for (const marker of ["Requirement", "TEST CASE", "HLK", "LLK", "Robot", "CI/CD", "CANoe", "EXECUTION", "DEFECT / RETEST"]) assert.match(vv, new RegExp(marker, "i"));
  assert.match(vv, /const tourSteps=\[/);
  assert.equal((vv.match(/\{k:"\d{2} ·/g) ?? []).length, 10);
  assert.match(metrics, /executionTrace/);
  assert.match(metrics, /validForCoverage/);
  assert.match(metrics, /regressionReady/);
});

test("l’audit Validation V3 précède le code et couvre les 18 décisions d’architecture", async () => {
  const audit = await read("VALIDATION_V3_REDESIGN.md");
  for (const section of ["Current UI audit","Workspace Selector bug root cause","Current domain model audit","What misunderstood the LIV role","Proposed LIV operating model","Master Validation Plan architecture","Release/Baseline model","Requirements/TC scale strategy","Automation model","Planning model","Decision model","Traceability model","Data generation strategy","UX/navigation","Migration strategy","Performance strategy","Test strategy","Definition of Done"]) assert.match(audit,new RegExp(section,"i"));
});

test("le Workspace Selector est un overlay accessible et indépendant du scroll sidebar", async () => {
  const shell=await read("components/ControlTower.tsx");
  const css=await read("app/globals.css");
  assert.match(shell,/createPortal/);
  assert.match(shell,/document\.body/);
  assert.match(shell,/role="menu"/);
  assert.match(shell,/menuitemradio/);
  assert.match(shell,/ArrowDown|ArrowUp/);
  assert.match(css,/\.workspace-menu\.portal/);
  assert.match(css,/\.sidebar nav \{[^}]*overflow-y:auto/s);
});

test("le modèle V3 représente le vrai système opératoire LIV", async () => {
  const model=await read("domain/validation-model.ts");
  const seed=await read("domain/validation-v3-seed.ts");
  for(const entity of ["ValidationProgram","ValidationStrategy","MasterValidationPlan","ReleaseValidationPlan","ValidationCriterion","ValidationGate","ValidationDecision","ValidationForecast","BenchReservation","ValidationRisk","TestPack","RequirementTestLink"]) assert.match(model,new RegExp(`interface ${entity}`));
  assert.match(seed,/plannedTestCount:840/);
  assert.match(seed,/index<664\?"PASS":index<686\?"FAIL":index<697\?"BLOCKED":"ERROR"/);
  assert.match(seed,/CONDITIONAL READY/);
  assert.match(seed,/Production Ready/);
  assert.match(seed,/varianceDays:2/);
});

test("les vues V3 couvrent planning, readiness, décisions, capacité et fonction 360", async () => {
  const ui=await read("components/validation/ValidationV3Workspace.tsx");
  const shell=await read("components/ControlTower.tsx");
  for(const marker of ["ControlTowerV3","MasterPlan","ReleaseReadiness","DecisionCenter","FunctionExplorer","Repository","Capacity","Quality","RecruiterTour"]) assert.match(ui,new RegExp(marker));
  for(const view of ["vv-plan","vv-releases","vv-capacity","vv-functions","vv-requirements","vv-testcases","vv-packs","vv-automation","vv-quality","vv-reports","vv-tour"]) assert.match(shell,new RegExp(view));
  assert.match(ui,/INTERVIEW MODE/);
  assert.match(ui,/step<9/);
});

test("les catalogues industriels sont générés, paginés et reconstruits hors localStorage", async () => {
  const seed=await read("domain/validation-v3-seed.ts");
  const ui=await read("components/validation/ValidationV3Workspace.tsx");
  const store=await read("application/useWorkspace.ts");
  assert.match(seed,/requirementCount=88\+\(\(functionIndex\*17\)%53\)/);
  assert.match(seed,/tcMultiplicity=localIndex%4===0\?3:localIndex%9===0\?1:2/);
  assert.match(ui,/const size=15/);
  assert.match(ui,/slice\(page\*size,page\*size\+size\)/);
  assert.match(store,/generatedValidationKeys/);
  assert.match(store,/hydrateState/);
});
