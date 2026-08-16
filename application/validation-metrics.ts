import type { TestExecution, ValidationCampaign, ValidationWorkspace } from "@/domain/validation-model";

export const validationKpiDefinitions = {
  requirementCoverage:{label:"Couverture Requirement → TC",formula:"Exigences testables liées à ≥1 TC / exigences testables",source:"Requirement.linkedTestCaseIds",period:"État courant"},
  successfulValidation:{label:"Validation réussie",formula:"Exigences avec dernière exécution valide PASS / exigences exécutées",source:"TestExecution",period:"Release filtrée"},
  executionProgress:{label:"Progression d’exécution",formula:"TC exécutés / TC planifiés dans le scope",source:"CampaignScope + TestExecution",period:"Campagne filtrée"},
  passRate:{label:"Pass rate",formula:"PASS / exécutions produit valides terminées",source:"TestExecution.validForCoverage",period:"Campagne filtrée"},
  automationCoverage:{label:"Automation coverage",formula:"TC automatisés / TC éligibles à l’automatisation",source:"TestCase.automationStatus",period:"Périmètre filtré"},
  productionAutomation:{label:"Production automation coverage",formula:"TC stables et regression-ready / TC éligibles",source:"TestCase.regressionReady",period:"Périmètre filtré"},
  stability:{label:"Stabilité automation",formula:"TC automatisés stables / TC automatisés",source:"TestCase.stabilityScore",period:"Historique valide"},
  flakyRate:{label:"Flaky rate",formula:"Exécutions automatiques flaky / exécutions automatiques",source:"TestExecution.flaky",period:"Périmètre filtré"},
  criticalDefects:{label:"Défauts critiques ouverts",formula:"Défauts de sévérité Critical dont le statut n’est pas Closed",source:"Defect.severity + Defect.status",period:"Périmètre courant"},
} as const;

export function campaignMetrics(workspace:ValidationWorkspace,campaign:ValidationCampaign){
  const executions=workspace.executions.filter(execution=>execution.campaignId===campaign.id);
  const latest=new Map<string,TestExecution>();
  executions.forEach(execution=>latest.set(execution.testCaseId,execution));
  const current=[...latest.values()];
  const valid=current.filter(execution=>execution.validForCoverage);
  const count=(result:TestExecution["result"])=>current.filter(execution=>execution.result===result).length;
  return {
    planned:campaign.scope.testCaseIds.length,
    executed:current.length,
    pass:count("PASS"),fail:count("FAIL"),blocked:count("BLOCKED"),error:count("ERROR"),notRun:Math.max(0,campaign.scope.testCaseIds.length-current.length),
    progress:campaign.scope.testCaseIds.length?current.length/campaign.scope.testCaseIds.length*100:0,
    passRate:valid.length?valid.filter(execution=>execution.result==="PASS").length/valid.length*100:0,
    automatic:campaign.scope.automatedTestCaseIds.length,
    manual:campaign.scope.manualTestCaseIds.length,
    validExecutions:valid.length,
  };
}

export function validationCockpitMetrics(workspace:ValidationWorkspace){
  const current=workspace.campaigns.find(campaign=>campaign.id==="camp-b-bl4")??workspace.campaigns[0];
  const campaign=campaignMetrics(workspace,current);
  const testable=workspace.requirements.filter(requirement=>requirement.testability==="Testable");
  const withTc=testable.filter(requirement=>requirement.linkedTestCaseIds.length>0);
  const eligible=workspace.testCases.filter(tc=>tc.automationEligible);
  const automated=eligible.filter(tc=>["Automated","Technically Working","Stable","Production Ready","Maintenance Required"].includes(tc.automationStatus));
  const stable=eligible.filter(tc=>tc.regressionReady);
  const automatedExecutions=workspace.executions.filter(execution=>execution.fingerprint.mode!=="Manual");
  return {
    currentCampaign:current,
    campaign,
    functions:workspace.functions.length,
    architectures:workspace.architectures.length,
    primaryBenches:workspace.benches.filter(bench=>bench.type==="HIL").length,
    requirementCoverage:testable.length?withTc.length/testable.length*100:0,
    automationCoverage:eligible.length?automated.length/eligible.length*100:0,
    productionAutomationCoverage:eligible.length?stable.length/eligible.length*100:0,
    stability:automated.length?stable.length/automated.length*100:0,
    flakyRate:automatedExecutions.length?automatedExecutions.filter(execution=>execution.flaky).length/automatedExecutions.length*100:0,
    criticalDefects:workspace.defects.filter(defect=>defect.severity==="Critical"&&defect.status!=="Closed").length,
    pendingApprovals:workspace.approvals.filter(approval=>approval.status==="Pending").length,
    blockedBenches:workspace.benches.filter(bench=>bench.status==="Blocked").length,
  };
}

export function functionHealth(workspace:ValidationWorkspace,functionId:string,architectureId?:string){
  const tcIds=new Set(workspace.testCases.filter(tc=>tc.functionId===functionId&&(!architectureId||tc.architectureId===architectureId)).map(tc=>tc.id));
  const executions=workspace.executions.filter(execution=>tcIds.has(execution.testCaseId)&&execution.validForCoverage);
  const latest=new Map<string,TestExecution>();
  executions.forEach(execution=>latest.set(execution.testCaseId,execution));
  const values=[...latest.values()];
  const defects=workspace.defects.filter(defect=>defect.functionId===functionId&&defect.status!=="Closed");
  const result=values.some(execution=>execution.result==="FAIL")?"Failed":values.some(execution=>execution.result==="BLOCKED")?"Blocked":values.length&&values.every(execution=>execution.result==="PASS")?"Validated":"Not Started";
  return {result,executed:values.length,pass:values.filter(e=>e.result==="PASS").length,fail:values.filter(e=>e.result==="FAIL").length,blocked:values.filter(e=>e.result==="BLOCKED").length,defects:defects.length,critical:defects.filter(d=>d.severity==="Critical").length};
}

export function architectureCoverage(workspace:ValidationWorkspace,architectureId:string){
  const requirements=workspace.requirements.filter(req=>req.architectureId===architectureId&&req.testability==="Testable");
  const testCases=workspace.testCases.filter(tc=>tc.architectureId===architectureId);
  const eligible=testCases.filter(tc=>tc.automationEligible);
  const executionIds=new Set(workspace.executions.map(execution=>execution.testCaseId));
  const bench=workspace.benches.find(item=>item.architectureId===architectureId&&item.type==="HIL");
  return {
    requirements:requirements.length,
    requirementCoverage:requirements.length?requirements.filter(req=>req.linkedTestCaseIds.length).length/requirements.length*100:0,
    testCases:testCases.length,
    executionCoverage:testCases.length?testCases.filter(tc=>executionIds.has(tc.id)).length/testCases.length*100:0,
    automationCoverage:eligible.length?eligible.filter(tc=>tc.automationStatus==="Stable"||tc.automationStatus==="Automated").length/eligible.length*100:0,
    defects:workspace.defects.filter(defect=>defect.architectureId===architectureId&&defect.status!=="Closed").length,
    benchAvailability:bench?.availabilityRate??0,
  };
}

export function requirementTrace(workspace:ValidationWorkspace,requirementId:string){
  const requirement=workspace.requirements.find(item=>item.id===requirementId);
  if(!requirement)return null;
  const fn=workspace.functions.find(item=>item.id===requirement.functionId);
  const architecture=workspace.architectures.find(item=>item.id===requirement.architectureId);
  const testCases=workspace.testCases.filter(tc=>tc.requirementId===requirement.id);
  const hlkIds=new Set(testCases.flatMap(tc=>tc.hlkIds));
  const llkIds=new Set(testCases.flatMap(tc=>tc.llkIds));
  const executions=workspace.executions.filter(execution=>testCases.some(tc=>tc.id===execution.testCaseId));
  const defectIds=new Set(executions.map(execution=>execution.defectId).filter(Boolean));
  return {requirement,function:fn,architecture,testCases,hlks:workspace.hlks.filter(hlk=>hlkIds.has(hlk.id)),llks:workspace.llks.filter(llk=>llkIds.has(llk.id)),executions,defects:workspace.defects.filter(defect=>defectIds.has(defect.id))};
}

export function executionTrace(workspace:ValidationWorkspace,executionId:string){
  const execution=workspace.executions.find(item=>item.id===executionId);
  if(!execution)return null;
  const testCase=workspace.testCases.find(item=>item.id===execution.testCaseId);
  const requirement=testCase&&workspace.requirements.find(item=>item.id===testCase.requirementId);
  const fn=testCase&&workspace.functions.find(item=>item.id===testCase.functionId);
  const pipeline=workspace.pipelines.find(item=>item.id===execution.fingerprint.pipelineId);
  const bench=workspace.benches.find(item=>item.id===execution.fingerprint.benchId);
  const release=workspace.softwareReleases.find(item=>item.id===execution.fingerprint.softwareReleaseId);
  const baseline=workspace.baselines.find(item=>item.id===execution.fingerprint.baselineId);
  const defect=execution.defectId&&workspace.defects.find(item=>item.id===execution.defectId);
  return {execution,testCase,requirement,function:fn,pipeline,bench,release,baseline,defect,evidence:workspace.evidence.filter(item=>execution.evidenceIds.includes(item.id))};
}
