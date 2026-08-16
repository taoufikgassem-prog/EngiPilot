import type { WorkspaceState } from "@/domain/model";

export function getWorkspaceMetrics(state: WorkspaceState) {
  const active = state.collaborators.filter((item) => item.status === "Actif").length;
  const overloaded = state.collaborators.filter((item) => item.allocation > 110).length;
  const underloaded = state.collaborators.filter((item) => item.allocation < 70 && item.status === "Actif").length;
  const pendingApprovals = state.approvals.filter((item) => item.status === "En attente").length;
  const blockers = state.jira.filter((item) => item.blocker && item.status !== "Fermé").length;
  const lateDeliverables = state.deliverables.filter((item) => item.dueDate < "2026-08-16" && !["Livré", "Validé"].includes(item.status)).length;
  const budget = state.projects.reduce((sum, item) => sum + item.budget, 0);
  const actual = state.projects.reduce((sum, item) => sum + item.actual, 0);
  const forecast = state.projects.reduce((sum, item) => sum + item.forecast, 0);
  const allocationByRole = Object.entries(state.collaborators.reduce<Record<string, { total:number; count:number }>>((acc, item) => {
    acc[item.role] ??= { total:0, count:0 };
    acc[item.role].total += item.allocation;
    acc[item.role].count += 1;
    return acc;
  }, {})).map(([role, value]) => ({ role, allocation:Math.round(value.total / value.count), people:value.count })).sort((a,b) => b.allocation - a.allocation);
  return { active, overloaded, underloaded, pendingApprovals, blockers, lateDeliverables, budget, actual, forecast, variance:forecast-budget, allocationByRole };
}

export function projectScore(state: WorkspaceState, projectId: string) {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) return null;
  const deliverables = state.deliverables.filter((item) => item.projectId === projectId);
  const jira = state.jira.filter((item) => item.projectId === projectId && item.status !== "Fermé");
  const risks = state.risks.filter((item) => item.projectId === projectId && item.status !== "Fermé");
  const people = state.collaborators.filter((item) => item.projectId === projectId);
  return {
    delivery:Math.round(deliverables.reduce((sum,item)=>sum+item.progress,0)/Math.max(1,deliverables.length)),
    quality:project.validationRate,
    automation:project.automationRate,
    staffing:Math.max(0,100-people.filter((item)=>item.allocation>110).length*25),
    finance:Math.max(0,Math.round(100-Math.max(0,(project.forecast/project.budget-1)*100)*5)),
    risk:Math.max(0,100-risks.reduce((sum,item)=>sum+item.probability*item.impact,0)),
    openJira:jira.length,
    blockers:jira.filter((item)=>item.blocker).length,
  };
}

export function relationTrace(state: WorkspaceState, deliverableId: string) {
  const deliverable = state.deliverables.find((item) => item.id === deliverableId);
  if (!deliverable) return null;
  const project = state.projects.find((item) => item.id === deliverable.projectId);
  const owner = state.collaborators.find((item) => item.id === deliverable.ownerId);
  const jira = state.jira.filter((item) => item.linkedDeliverableId === deliverable.id);
  const riskIds = new Set(jira.map((item) => item.linkedRiskId).filter(Boolean));
  const risks = state.risks.filter((item) => riskIds.has(item.id));
  return { deliverable, project, owner, jira, risks };
}

export function getProfitabilityMetrics(state: WorkspaceState) {
  const rows = state.financialProfiles.map((profile) => {
    const collaborator = state.collaborators.find((item) => item.id === profile.collaboratorId)!;
    const expenses = state.expenseNotes.filter((item) => item.collaboratorId === profile.collaboratorId && item.status !== "À valider");
    const expenseCost = expenses.reduce((sum, item) => sum + item.amount, 0);
    const billableExpenses = expenses.filter((item) => item.clientBillable).reduce((sum, item) => sum + item.amount, 0);
    const revenueYtd = profile.billableDaysYtd * profile.sellRate + billableExpenses;
    const costYtd = profile.billableDaysYtd * profile.costRate + expenseCost;
    const profitYtd = revenueYtd - costYtd;
    const forecastRevenue = revenueYtd + profile.plannedDaysToYearEnd * profile.sellRate;
    const forecastCost = costYtd + profile.plannedDaysToYearEnd * profile.costRate;
    return { profile, collaborator, expenseCost, billableExpenses, revenueYtd, costYtd, profitYtd, forecastRevenue, forecastCost, marginRate:revenueYtd ? profitYtd / revenueYtd * 100 : 0 };
  });
  const revenueYtd = rows.reduce((sum, row) => sum + row.revenueYtd, 0);
  const costYtd = rows.reduce((sum, row) => sum + row.costYtd, 0);
  const profitYtd = revenueYtd - costYtd;
  const forecastRevenue = rows.reduce((sum, row) => sum + row.forecastRevenue, 0);
  const forecastCost = rows.reduce((sum, row) => sum + row.forecastCost, 0);
  return { rows, revenueYtd, costYtd, profitYtd, marginRate:revenueYtd ? profitYtd/revenueYtd*100 : 0, forecastRevenue, forecastCost, forecastProfit:forecastRevenue-forecastCost };
}

export function getContractTrajectory(state: WorkspaceState) {
  const rows = state.clientContracts.map((contract) => {
    const project = state.projects.find((item) => item.id === contract.projectId)!;
    const remaining = contract.envelopeEoy - contract.billedYtd;
    const gap = contract.forecastEoy - contract.envelopeEoy;
    const consumption = contract.envelopeEoy ? contract.billedYtd / contract.envelopeEoy * 100 : 0;
    const trajectory = gap > contract.envelopeEoy * .02 ? "Dépassement" : gap < -contract.envelopeEoy * .02 ? "Sous-consommation" : "En trajectoire";
    return { contract, project, remaining, gap, consumption, trajectory };
  });
  return {
    rows,
    envelope:rows.reduce((sum,row)=>sum+row.contract.envelopeEoy,0),
    billed:rows.reduce((sum,row)=>sum+row.contract.billedYtd,0),
    forecast:rows.reduce((sum,row)=>sum+row.contract.forecastEoy,0),
    remaining:rows.reduce((sum,row)=>sum+row.remaining,0),
  };
}

export function getOnboardingCompletion(state: WorkspaceState, collaboratorId: string) {
  const profile = state.onboarding.find((item) => item.collaboratorId === collaboratorId);
  if (!profile) return 0;
  const checks = [Boolean(profile.employeeId), Boolean(profile.pcReference), profile.badgeStatus === "Actif", profile.emailStatus === "Actif", profile.jiraStatus === "Actif", profile.sharepointStatus === "Actif", profile.vpnStatus === "Actif"];
  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}
