import type { ValidationWorkspace } from "./validation-model";

export type Health = "Vert" | "Orange" | "Rouge";
export type CollaboratorStatus = "Actif" | "Absent" | "Onboarding" | "Offboarding";
export type DeliverableStatus = "Non démarré" | "En cours" | "En revue" | "Bloqué" | "Livré" | "Validé";
export type Priority = "Critique" | "Haute" | "Moyenne" | "Basse";
export type ApprovalStatus = "En attente" | "Validé" | "À corriger";

export interface Project {
  id:string;
  code:string;
  name:string;
  client:string;
  program:string;
  workpackage:string;
  perimeter:string;
  ecu:string;
  functionName:string;
  supplier:string;
  phase:string;
  milestone:string;
  milestoneDate:string;
  startDate:string;
  endDate:string;
  health:Health;
  progress:number;
  budget:number;
  actual:number;
  forecast:number;
  validationRate:number;
  automationRate:number;
}

export interface Collaborator {
  id:string;
  name:string;
  initials:string;
  role:string;
  level:string;
  location:string;
  status:CollaboratorStatus;
  projectId:string;
  allocation:number;
  billable:number;
  missionEnd:string;
  nextFm:string;
  monthlyDays:number;
  currentActivity:string;
  skills:string[];
}

export interface Deliverable {
  id:string;
  title:string;
  kind:"Livrable" | "Intervention";
  projectId:string;
  ownerId:string;
  milestone:string;
  dueDate:string;
  progress:number;
  status:DeliverableStatus;
  priority:Priority;
  evidence:string;
  jiraKeys:string[];
  managerValidation:boolean;
}

export interface Milestone {
  id:string;
  projectId:string;
  label:string;
  date:string;
  status:"Terminé" | "En cours" | "À venir" | "À risque";
  progress:number;
}

export interface JiraIssue {
  id:string;
  key:string;
  title:string;
  projectId:string;
  ownerId:string;
  ecu:string;
  baseline:string;
  priority:Priority;
  status:"Ouvert" | "En cours" | "Bloqué" | "En revue" | "Fermé";
  blocker:boolean;
  age:number;
  linkedDeliverableId?:string;
  linkedRiskId?:string;
}

export interface Risk {
  id:string;
  title:string;
  projectId:string;
  ownerId:string;
  category:string;
  probability:number;
  impact:number;
  mitigation:string;
  status:"Ouvert" | "Mitigation" | "Accepté" | "Fermé";
}

export interface Approval {
  id:string;
  type:"Livrable" | "FDT" | "FM" | "Risque" | "Staffing" | "CR client" | "BL";
  title:string;
  projectId?:string;
  requester:string;
  updatedAt:string;
  priority:Priority;
  status:ApprovalStatus;
}

export interface FinancePoint {
  month:string;
  planned:number;
  actual:number;
  forecast:number;
}

export interface FinancialProfile {
  collaboratorId:string;
  sellRate:number;
  costRate:number;
  billableDaysYtd:number;
  plannedDaysToYearEnd:number;
}

export interface ExpenseNote {
  id:string;
  collaboratorId:string;
  projectId:string;
  date:string;
  category:"Déplacement" | "Hébergement" | "Repas" | "Autre";
  amount:number;
  clientBillable:boolean;
  status:"À valider" | "Validée" | "Facturée";
  description:string;
}

export interface ClientContract {
  projectId:string;
  envelopeEoy:number;
  billedYtd:number;
  forecastEoy:number;
}

export type AccessStatus = "Non demandé" | "Demandé" | "Actif" | "Bloqué";
export interface OnboardingProfile {
  collaboratorId:string;
  startDate:string;
  employeeId:string;
  pcReference:string;
  badgeStatus:AccessStatus;
  emailStatus:AccessStatus;
  jiraStatus:AccessStatus;
  sharepointStatus:AccessStatus;
  vpnStatus:AccessStatus;
  mentor:string;
}

export interface CompetencyAssessment {
  collaboratorId:string;
  profession:string;
  competency:string;
  currentLevel:number;
  targetLevel:number;
}

export interface TrainingPlan {
  id:string;
  collaboratorId:string;
  title:string;
  competency:string;
  dueDate:string;
  hours:number;
  status:"À planifier" | "Planifiée" | "En cours" | "Terminée";
}

export type PlanningStream = "Projet" | "Fournisseur" | "Développement SW pièce" | "Développement SW système" | "Validation SIL" | "Validation HIL" | "Baseline" | "Jalon" | "Intégration messagerie";
export interface PlanningItem {
  id:string;
  projectId:string;
  stream:PlanningStream;
  title:string;
  owner:string;
  supplier?:string;
  level:"Pièce" | "Système" | "Programme";
  startDate:string;
  endDate:string;
  progress:number;
  status:"À venir" | "En cours" | "Terminé" | "À risque" | "Bloqué";
  baseline:string;
  milestone:string;
  dependencies:string[];
  billable:boolean;
}

export interface CapacityEvent {
  id:string;
  collaboratorId:string;
  type:"Congé" | "Formation";
  title:string;
  startDate:string;
  endDate:string;
  days:number;
  status:"Demandé" | "Planifié" | "Validé";
  projectBillable:false;
  trainingPlanId?:string;
}

export interface ActivityLog {
  id:string;
  action:string;
  entity:string;
  actor:string;
  at:string;
}

export interface WorkspaceState {
  version:number;
  projects:Project[];
  collaborators:Collaborator[];
  deliverables:Deliverable[];
  milestones:Milestone[];
  jira:JiraIssue[];
  risks:Risk[];
  approvals:Approval[];
  finance:FinancePoint[];
  financialProfiles:FinancialProfile[];
  expenseNotes:ExpenseNote[];
  clientContracts:ClientContract[];
  onboarding:OnboardingProfile[];
  competencyAssessments:CompetencyAssessment[];
  trainingPlans:TrainingPlan[];
  planningItems:PlanningItem[];
  capacityEvents:CapacityEvent[];
  validation:ValidationWorkspace;
  activityLog:ActivityLog[];
}
