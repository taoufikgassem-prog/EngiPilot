import type { ValidationWorkspace } from "@/domain/validation-model";

export function validationV3Metrics(state:ValidationWorkspace) {
  const plan=state.releasePlans.find(item=>item.id===state.program.currentReleasePlanId)??state.releasePlans[0];
  const release=state.softwareReleases.find(item=>item.id===plan.softwareReleaseId)!;
  const baseline=state.baselines.find(item=>item.id===plan.baselineId)!;
  const architecture=state.architectures.find(item=>item.id===plan.architectureId)!;
  const executions=state.executionIndex.filter(item=>item.softwareReleaseId===plan.softwareReleaseId);
  const result=(value:string)=>executions.filter(item=>item.result===value).length;
  const valid=executions.filter(item=>item.validForCoverage).length;
  const criteria=state.criteria.filter(item=>[plan.entryGateId,plan.exitGateId].includes(item.gateId));
  const entry=criteria.filter(item=>item.type==="Entry");
  const exit=criteria.filter(item=>item.type==="Exit");
  const readiness=(items:typeof criteria)=>Math.round(items.reduce((sum,item)=>sum+(item.status==="Met"?1:item.status==="At Risk"?.5:0),0)/Math.max(1,items.length)*100);
  const work=state.planItems.filter(item=>item.releasePlanId===plan.id);
  const planProgress=Math.round(work.reduce((sum,item)=>sum+item.progress,0)/Math.max(1,work.length));
  const automationEligible=state.automationItems.length;
  const stable=state.automationItems.filter(item=>["Stable","Production Ready"].includes(item.maturity)).length;
  const production=state.automationItems.filter(item=>item.productionRegression).length;
  const criticalDefects=state.defects.filter(item=>item.softwareReleaseId===plan.softwareReleaseId&&item.severity==="Critical"&&item.status!=="Closed").length;
  const scopedTests=state.testCaseCatalog.filter(item=>item.impactedReleaseIds.includes(plan.softwareReleaseId)||item.packIds.includes("pack-regression")).slice(0,plan.plannedTestCount);
  const scopedRequirementIds=new Set(scopedTests.flatMap(item=>item.requirementIds));
  const requirementsInScope=state.requirementCatalog.filter(item=>scopedRequirementIds.has(item.id));
  const coveredRequirements=new Set(executions.filter(item=>item.validForCoverage).flatMap(item=>item.requirementIds).filter(id=>scopedRequirementIds.has(id))).size;
  return {
    plan,release,baseline,architecture,executions,entry,exit,work,
    counts:{requirements:state.requirementCatalog.length,testCases:state.testCaseCatalog.length,functions:state.functions.length,architectures:state.architectures.length,baselines:state.baselines.length,releases:state.softwareReleases.length},
    actual:{planned:plan.plannedTestCount,executed:executions.length,pass:result("PASS"),fail:result("FAIL"),blocked:result("BLOCKED"),error:result("ERROR"),valid,executionRate:Math.round(executions.length/plan.plannedTestCount*1000)/10,passRate:Math.round(result("PASS")/Math.max(1,executions.length)*1000)/10},
    gates:{entry:readiness(entry),exit:readiness(exit)},planProgress,
    automation:{target:automationEligible,stable,production,stableRate:Math.round(stable/Math.max(1,automationEligible)*100)},
    quality:{criticalDefects,requirementCoverage:Math.round(coveredRequirements/Math.max(1,requirementsInScope.length)*100),coveredRequirements,totalRequirements:requirementsInScope.length},
    forecast:state.forecasts.find(item=>item.releasePlanId===plan.id)!,
    openDecisions:state.decisions.filter(item=>item.status!=="Decided").length,
    criticalRisks:state.validationRisks.filter(item=>item.status!=="Closed"&&item.probability*item.impact>=16).length,
    benchReadiness:Math.round(plan.benchIds.reduce((sum,id)=>sum+(state.benches.find(item=>item.id===id)?.availabilityRate??0),0)/Math.max(1,plan.benchIds.length)),
  };
}

export function function360(state:ValidationWorkspace,functionId:string,releaseId:string) {
  const requirements=state.requirementCatalog.filter(item=>item.functionId===functionId);
  const tests=state.testCaseCatalog.filter(item=>item.functionId===functionId);
  const executions=state.executionIndex.filter(item=>item.functionId===functionId&&item.softwareReleaseId===releaseId);
  const linked=new Set(state.requirementTestLinks.filter(item=>requirements.some(req=>req.id===item.requirementId)&&item.valid).map(item=>item.requirementId));
  return {requirements,tests,executions,coverage:Math.round(linked.size/Math.max(1,requirements.length)*100),pass:executions.filter(item=>item.result==="PASS").length,fail:executions.filter(item=>item.result==="FAIL").length};
}
