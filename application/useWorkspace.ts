"use client";

import { useEffect, useState } from "react";
import type { ApprovalStatus, CapacityEvent, Collaborator, Deliverable, ExpenseNote, FinancialProfile, OnboardingProfile, PlanningItem, Project, TrainingPlan, WorkspaceState } from "@/domain/model";
import type { Bench, CriterionStatus, GateDecision, Pipeline, RegressionScope, SoftwareRelease, SystemFunction, TestCase, ValidationApproval, ValidationCampaign, ValidationDecision } from "@/domain/validation-model";
import { initialWorkspace } from "@/domain/seed";

const STORAGE_KEY = "workpackage-control-tower.v1";

function cloneSeed() {
  return structuredClone(initialWorkspace);
}

const generatedValidationKeys = ["requirementCatalog","testCaseCatalog","executionIndex","automationItems","requirementTestLinks"] as const;

function persistState(state:WorkspaceState) {
  try {
    const compact = structuredClone(state);
    for (const key of generatedValidationKeys) compact.validation[key] = [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
  } catch {
    /* Demo data remains usable even when private browsing denies local storage. */
  }
}

function hydrateState(parsed:WorkspaceState) {
  const hydrated = structuredClone(parsed);
  if (!hydrated.validation.requirementCatalog?.length) hydrated.validation.requirementCatalog = structuredClone(initialWorkspace.validation.requirementCatalog);
  if (!hydrated.validation.testCaseCatalog?.length) hydrated.validation.testCaseCatalog = structuredClone(initialWorkspace.validation.testCaseCatalog);
  if (!hydrated.validation.executionIndex?.length) hydrated.validation.executionIndex = structuredClone(initialWorkspace.validation.executionIndex);
  if (!hydrated.validation.automationItems?.length) hydrated.validation.automationItems = structuredClone(initialWorkspace.validation.automationItems);
  if (!hydrated.validation.requirementTestLinks?.length) hydrated.validation.requirementTestLinks = structuredClone(initialWorkspace.validation.requirementTestLinks);
  return hydrated;
}

export function useWorkspace() {
  const [state, setState] = useState<WorkspaceState>(cloneSeed);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as WorkspaceState;
          if (parsed.version === initialWorkspace.version) setState(hydrateState(parsed));
        } catch { /* A corrupted demo cache falls back to the deterministic seed. */ }
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function commit(mutator: (draft: WorkspaceState) => void, action: string, entity: string) {
    setState((current) => {
      const next = structuredClone(current);
      mutator(next);
      next.activityLog.unshift({ id:`log-${Date.now()}`, action, entity, actor:"Taoufik El Mansouri", at:new Intl.DateTimeFormat("fr-FR", { dateStyle:"short", timeStyle:"short" }).format(new Date()) });
      persistState(next);
      return next;
    });
  }

  function updateProject(project: Project) {
    commit((draft) => { draft.projects = draft.projects.map((item) => item.id === project.id ? project : item); }, "Projet modifié", project.name);
  }

  function addProject(project: Project) {
    commit((draft) => { draft.projects.unshift(project); }, "Projet créé", project.name);
  }

  function updateCollaborator(collaborator: Collaborator) {
    commit((draft) => { draft.collaborators = draft.collaborators.map((item) => item.id === collaborator.id ? collaborator : item); }, "Collaborateur modifié", collaborator.name);
  }

  function addCollaborator(collaborator: Collaborator) {
    commit((draft) => {
      draft.collaborators.unshift(collaborator);
      draft.financialProfiles.unshift({ collaboratorId:collaborator.id, sellRate:670, costRate:390, billableDaysYtd:0, plannedDaysToYearEnd:0 });
      draft.onboarding.unshift({ collaboratorId:collaborator.id, startDate:new Date().toISOString().slice(0,10), employeeId:"", pcReference:"", badgeStatus:"Non demandé", emailStatus:"Non demandé", jiraStatus:"Non demandé", sharepointStatus:"Non demandé", vpnStatus:"Non demandé", mentor:"À attribuer" });
      draft.competencyAssessments.unshift({ collaboratorId:collaborator.id, profession:collaborator.role, competency:"Prise de poste", currentLevel:1, targetLevel:3 });
      draft.trainingPlans.unshift({ id:`training-${Date.now()}`, collaboratorId:collaborator.id, title:`Parcours d’intégration ${collaborator.role}`, competency:"Prise de poste", dueDate:collaborator.nextFm, hours:8, status:"À planifier" });
    }, "Collaborateur ajouté avec parcours complet", collaborator.name);
  }

  function updateDeliverable(deliverable: Deliverable) {
    commit((draft) => { draft.deliverables = draft.deliverables.map((item) => item.id === deliverable.id ? deliverable : item); }, "Livrable modifié", deliverable.title);
  }

  function addDeliverable(deliverable: Deliverable) {
    commit((draft) => { draft.deliverables.unshift(deliverable); }, "Livrable créé", deliverable.title);
  }

  function decideApproval(id: string, status: ApprovalStatus) {
    const approval = state.approvals.find((item) => item.id === id);
    if (!approval) return;
    commit((draft) => { draft.approvals = draft.approvals.map((item) => item.id === id ? { ...item, status } : item); }, status === "Validé" ? "Validation accordée" : "Correction demandée", approval.title);
  }

  function updateFinancialProfile(profile: FinancialProfile) {
    const collaborator = state.collaborators.find((item) => item.id === profile.collaboratorId);
    commit((draft) => { draft.financialProfiles = draft.financialProfiles.map((item) => item.collaboratorId === profile.collaboratorId ? profile : item); }, "Conditions financières modifiées", collaborator?.name ?? profile.collaboratorId);
  }

  function addExpenseNote(note: ExpenseNote) {
    commit((draft) => { draft.expenseNotes.unshift(note); }, "Note de frais créée", note.description);
  }

  function updateExpenseNote(note: ExpenseNote) {
    commit((draft) => { draft.expenseNotes = draft.expenseNotes.map((item) => item.id === note.id ? note : item); }, "Note de frais mise à jour", note.description);
  }

  function updateOnboarding(profile: OnboardingProfile) {
    const collaborator = state.collaborators.find((item) => item.id === profile.collaboratorId);
    commit((draft) => { draft.onboarding = draft.onboarding.map((item) => item.collaboratorId === profile.collaboratorId ? profile : item); }, "Onboarding mis à jour", collaborator?.name ?? profile.collaboratorId);
  }

  function updateTrainingPlan(plan: TrainingPlan) {
    commit((draft) => { draft.trainingPlans = draft.trainingPlans.map((item) => item.id === plan.id ? plan : item); }, "Plan de formation mis à jour", plan.title);
  }

  function updatePlanningItem(item: PlanningItem) {
    commit((draft) => { draft.planningItems = draft.planningItems.map((current) => current.id === item.id ? item : current); }, "Planning mis à jour", item.title);
  }

  function addPlanningItem(item: PlanningItem) {
    commit((draft) => { draft.planningItems.unshift(item); }, "Activité planning créée", item.title);
  }

  function updateCapacityEvent(event: CapacityEvent) {
    commit((draft) => { draft.capacityEvents = draft.capacityEvents.map((current) => current.id === event.id ? event : current); }, "Indisponibilité mise à jour", event.title);
  }

  function addCapacityEvent(event: CapacityEvent) {
    commit((draft) => { draft.capacityEvents.unshift(event); }, `${event.type} ajouté au planning`, event.title);
  }

  function decideValidationApproval(id:string,status:ValidationApproval["status"]){
    const approval=state.validation.approvals.find(item=>item.id===id);
    if(!approval)return;
    commit((draft)=>{draft.validation.approvals=draft.validation.approvals.map(item=>item.id===id?{...item,status,updatedAt:new Date().toISOString().slice(0,10)}:item);},status==="Approved"?"Décision V&V approuvée":"Corrections V&V demandées",approval.title);
  }

  function updateValidationFunction(item:SystemFunction){
    commit((draft)=>{draft.validation.functions=draft.validation.functions.map(current=>current.id===item.id?item:current);},"Fonction système mise à jour",item.name);
  }

  function updateValidationTestCase(item:TestCase){
    commit((draft)=>{draft.validation.testCases=draft.validation.testCases.map(current=>current.id===item.id?item:current);},"Test Case mis à jour",item.externalId);
  }

  function updateRegressionScope(item:RegressionScope){
    commit((draft)=>{draft.validation.regressionScopes=draft.validation.regressionScopes.map(current=>current.id===item.id?item:current);},"Périmètre de régression mis à jour",item.releaseId);
  }

  function updateValidationCampaign(item:ValidationCampaign){
    commit((draft)=>{draft.validation.campaigns=draft.validation.campaigns.map(current=>current.id===item.id?item:current);},"Campagne V&V mise à jour",item.name);
  }

  function updateValidationBench(item:Bench){
    commit((draft)=>{draft.validation.benches=draft.validation.benches.map(current=>current.id===item.id?item:current);},"Banc de validation mis à jour",item.name);
  }

  function updateSoftwareRelease(item:SoftwareRelease){
    commit((draft)=>{draft.validation.softwareReleases=draft.validation.softwareReleases.map(current=>current.id===item.id?item:current);},"Release logicielle mise à jour",item.version);
  }

  function addValidationPipeline(item:Pipeline){
    commit((draft)=>{draft.validation.pipelines.unshift(item);},"Pipeline BOD simulé",item.id);
  }

  function updateValidationCriterion(id:string,status:CriterionStatus){
    const criterion=state.validation.criteria.find(item=>item.id===id);
    if(!criterion)return;
    commit((draft)=>{draft.validation.criteria=draft.validation.criteria.map(item=>item.id===id?{...item,status}:item);},"Critère de gate mis à jour",criterion.label);
  }

  function decideValidationGate(id:string,decision:GateDecision,comment:string){
    const gate=state.validation.gates.find(item=>item.id===id);
    if(!gate)return;
    commit((draft)=>{draft.validation.gates=draft.validation.gates.map(item=>item.id===id?{...item,decision,comment,approvedBy:"c15",approvedAt:new Date().toISOString()}:item);},"Gate V&V arbitré",gate.name);
  }

  function decideValidationDecision(id:string,finalDecision:string,rationale:string){
    const decision=state.validation.decisions.find(item=>item.id===id);
    if(!decision)return;
    commit((draft)=>{draft.validation.decisions=draft.validation.decisions.map(item=>item.id===id?{...item,finalDecision,rationale,status:"Decided",decidedAt:new Date().toISOString(),result:finalDecision}:item as ValidationDecision);},"Décision LIV enregistrée",decision.title);
  }

  function reset() {
    const next = cloneSeed();
    persistState(next);
    setState(next);
  }

  return { state, ready, updateProject, addProject, updateCollaborator, addCollaborator, updateDeliverable, addDeliverable, decideApproval, updateFinancialProfile, addExpenseNote, updateExpenseNote, updateOnboarding, updateTrainingPlan, updatePlanningItem, addPlanningItem, updateCapacityEvent, addCapacityEvent, decideValidationApproval, updateValidationFunction, updateValidationTestCase, updateRegressionScope, updateValidationCampaign, updateValidationBench, updateSoftwareRelease, addValidationPipeline, updateValidationCriterion, decideValidationGate, decideValidationDecision, reset };
}
