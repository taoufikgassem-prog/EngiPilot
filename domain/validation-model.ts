export type ValidationResult = "PASS" | "FAIL" | "BLOCKED" | "ERROR" | "NOT RUN";
export type ValidationLevel = "MIL" | "SIL" | "PIL" | "HIL" | "EIPF/PIE" | "Vehicle";
export type ExperienceScope = "Experienced / Demonstrated" | "Lifecycle Context" | "Optional Tool Capability";
export type AutomationStatus = "Not Analysed" | "Not Automatable" | "Candidate" | "Manual Validation Required" | "Logic Validated" | "Automation In Progress" | "Automation Review" | "Automated" | "Technically Working" | "Stable" | "Production Ready" | "Maintenance Required" | "Deprecated";

export interface ValidationSystem { id:string; name:string; alias:string; description:string; functionIds:string[]; architectureIds:string[]; }
export interface SystemFunction { id:string; name:string; alias:string; description:string; criticality:"Standard"|"Important"|"Critical"; architectureIds:string[]; ecuIds:string[]; requirementIds:string[]; ownerId:string; }
export interface Architecture { id:string; name:string; alias:string; eeVersion:string; variant:string; ecuIds:string[]; networkIds:string[]; benchIds:string[]; baselineIds:string[]; activeProtocols:Array<"CAN"|"CAN FD"|"LIN"|"Ethernet"|"DoIP"|"FlexRay">; }
export interface ECU { id:string; architectureId:string; name:string; alias:string; role:string; supplier:string; functionIds:string[]; networkIds:string[]; diagnosticServiceIds:string[]; }
export interface Network { id:string; architectureId:string; name:string; protocol:"CAN"|"CAN FD"|"LIN"|"Ethernet"|"DoIP"|"FlexRay"; speed:string; messageIds:string[]; ecuIds:string[]; enabled:boolean; }
export interface Message { id:string; networkId:string; name:string; alias:string; sourceEcuId:string; targetEcuIds:string[]; cycleMs:number; signalIds:string[]; }
export interface Signal { id:string; messageId:string; name:string; alias:string; unit:string; values:string[]; functionIds:string[]; }
export interface DiagnosticService { id:string; ecuId:string; service:"Session"|"DTC"|"DID"|"Routine"|"ECU Reset"|"Security"|"Read Data"|"Write Data"|"Clear DTC"; identifier:string; transport:"CAN"|"DoIP"; description:string; }

export interface Bench { id:string; name:string; alias:string; type:"HIL"|"SIL"|"Integration"|"Vehicle"; architectureId:string; configurationIds:string[]; supportedFunctionIds:string[]; status:"Available"|"Reserved"|"Running"|"Maintenance"|"Blocked"; health:"Green"|"Amber"|"Red"; availabilityRate:number; openDefectIds:string[]; lastCalibration:string; experienceScope:ExperienceScope; }
export interface BenchConfiguration { id:string; benchId:string; name:string; architectureId:string; ecuIds:string[]; networkIds:string[]; canoeConfig:string; caplPackage:string; baselineId:string; softwareReleaseId:string; version:string; limitations:string[]; }

export interface Baseline { id:string; architectureId:string; name:string; alias:string; index:number; status:"Planned"|"Active"|"Validated"|"Superseded"|"At Risk"; releaseIds:string[]; }
export interface SoftwareRelease { id:string; architectureId:string; baselineId:string; version:string; alias:string; receivedAt:string; source:string; status:"Received"|"Impact Analysis"|"Ready for Validation"|"In Validation"|"Validated"|"Rejected"; releaseNote:string; changeIds:string[]; correctedDefectIds:string[]; knownDefectIds:string[]; impactedFunctionIds:string[]; impactedRequirementIds:string[]; regressionFunctionIds:string[]; validationScopeTcIds:string[]; }
export interface ReleaseChange { id:string; releaseId:string; type:"Evolution"|"Corrective"|"Regression Risk"|"Technical"; title:string; description:string; functionIds:string[]; requirementIds:string[]; messageIds:string[]; defectIds:string[]; }
export interface RegressionScope { id:string; releaseId:string; directRequirementIds:string[]; functionalFunctionIds:string[]; interfaceMessageIds:string[]; correctiveDefectIds:string[]; regressionFunctionIds:string[]; recommendedTcIds:string[]; selectedTcIds:string[]; approvedBy:string; status:"Proposed"|"Adjusted"|"Approved"; }

export interface RequirementVersion { version:string; baselineId:string; description:string; changedAt:string; changeType:"New"|"Modified"|"Unchanged"; }
export interface Requirement { id:string; externalId:string; title:string; description:string; functionId:string; architectureId:string; ecuId:string; baselineId:string; priority:"Critical"|"High"|"Medium"|"Low"; criticality:string; status:"Draft"|"Analysed"|"Approved"|"Changed"|"Deprecated"; testability:"Testable"|"Clarification Required"|"Not Testable"; versions:RequirementVersion[]; linkedTestCaseIds:string[]; lastModified:string; }
export interface TestStep { order:number; action:string; hlkId:string; parameters:Record<string,string|number|boolean>; expected:string; }
export interface TestCaseVersion { version:string; baselineId:string; preconditions:string[]; steps:TestStep[]; expectedResults:string[]; postconditions:string[]; testData:string[]; environment:ValidationLevel; author:string; reviewer:string; createdAt:string; }
export interface TestCase { id:string; externalId:string; title:string; requirementId:string; functionId:string; architectureId:string; baselineId:string; currentVersion:string; versions:TestCaseVersion[]; hlkIds:string[]; llkIds:string[]; manualStatus:"Not Run"|"Logic Review"|"Logic Validated"|"Product Defect"|"Test Case Issue"|"Blocked"; automationStatus:AutomationStatus; reviewStatus:"Draft"|"Peer Review"|"Approved"|"Changes Required"; automationEligible:boolean; regressionReady:boolean; stabilityScore:number; maintainerId:string; }

export interface KeywordParameter { name:string; type:"string"|"number"|"boolean"|"enum"; required:boolean; values?:Array<string|number|boolean>; description:string; }
export interface HLK { id:string; name:string; description:string; pythonModule:string; version:string; parameters:KeywordParameter[]; functionIds:string[]; testCaseIds:string[]; llkIds:string[]; maintainerId:string; coverage:number; }
export interface LLK { id:string; name:string; description:string; caplModule:string; version:string; networkId:string; messageId?:string; signalId?:string; diagnosticServiceId?:string; benchIds:string[]; architectureIds:string[]; parentHlkIds:string[]; maintainerId:string; }
export interface KeywordDependency { id:string; parentType:"TC"|"HLK"; parentId:string; childType:"HLK"|"LLK"|"Signal"|"Diagnostic"; childId:string; versionConstraint:string; }

export interface AutomationArtifact { id:string; testCaseId:string; testCaseVersion:string; hlkVersions:Record<string,string>; llkVersions:Record<string,string>; gitCommit:string; branch:string; status:"Generated"|"Validated"|"Failed"; generatedAt:string; }
export interface RobotArtifact { id:string; automationArtifactId:string; filename:string; resourceIds:string[]; libraryIds:string[]; variableSet:string; checksum:string; storageRef:string; }
export interface PipelineStage { id:string; name:string; order:number; status:"Passed"|"Failed"|"Warning"|"Not Run"|"Running"; durationSec:number; detail:string; artifactIds:string[]; }
export interface Pipeline { id:string; testCaseIds:string[]; gitCommit:string; branch:string; architectureId:string; benchId:string; benchConfigurationId:string; baselineId:string; softwareReleaseId:string; mode:"Local"|"CI"; triggeredBy:string; startedAt:string; endedAt:string; status:"Passed"|"Failed"|"Warning"|"Running"; stages:PipelineStage[]; robotArtifactIds:string[]; }

export interface CampaignScope { requirementIds:string[]; testCaseIds:string[]; functionIds:string[]; manualTestCaseIds:string[]; automatedTestCaseIds:string[]; regressionTestCaseIds:string[]; }
export interface ValidationCampaign { id:string; name:string; architectureId:string; baselineId:string; softwareReleaseId:string; validationLevel:ValidationLevel; benchId:string; sprintId:string; scope:CampaignScope; status:"Planned"|"Ready"|"Running"|"Blocked"|"Completed"; ownerId:string; startDate:string; endDate:string; milestone:string; }
export interface ExecutionFingerprint { architectureId:string; baselineId:string; softwareReleaseId:string; benchId:string; benchConfigurationId:string; testCaseVersion:string; hlkVersions:Record<string,string>; llkVersions:Record<string,string>; gitCommit:string; pipelineId:string; mode:"Manual"|"Local Automation"|"CI Automation"; timestamp:string; }
export interface TestExecution { id:string; campaignId:string; testCaseId:string; result:ValidationResult; classification:"Product Defect"|"Requirement Issue"|"Test Case Issue"|"Automation Defect"|"Bench Issue"|"Environment Issue"|"Configuration Issue"|"Valid Result"; validatorId:string; durationSec:number; fingerprint:ExecutionFingerprint; evidenceIds:string[]; defectId?:string; validForCoverage:boolean; flaky:boolean; }
export interface Evidence { id:string; executionId:string; type:"Robot Report"|"Robot Log"|"CANoe Trace"|"Diagnostic Log"|"Screenshot"|"Measurement"|"Comment"|"Jira"; name:string; storageRef:string; sizeLabel:string; }

export interface Defect { id:string; key:string; title:string; classification:"Product Defect"|"Automation Defect"|"Bench Defect"|"Environment Defect"|"Requirement Issue"|"Test Case Issue"|"Configuration Issue"; severity:"Critical"|"High"|"Medium"|"Low"; functionId:string; requirementId:string; testCaseId:string; architectureId:string; baselineId:string; softwareReleaseId:string; benchId:string; firstExecutionId:string; status:"Detected"|"Analysed"|"Assigned"|"Fix Planned"|"Fix Delivered"|"Ready for Retest"|"Retested"|"Closed"|"Reopened"; correctedInReleaseId?:string; retestExecutionId?:string; }
export interface TCR { id:string; testCaseId:string; baselineId:string; softwareReleaseId:string; executionId:string; result:ValidationResult; reviewerId:string; status:"To Produce"|"Pending Review"|"Validated"|"Rejected"; validationDate:string; comment:string; }

export interface Sprint { id:string; name:string; goal:string; architectureId:string; baselineId:string; softwareReleaseId:string; startDate:string; endDate:string; capacityDays:number; status:"Planned"|"Active"|"Completed"; backlog:{analysis:number;design:number;review:number;manual:number;automation:number;automatedExecution:number;blocked:number;done:number}; blockerIds:string[]; }
export interface ValidatorAssignment { id:string; collaboratorId:string; architectureIds:string[]; functionIds:string[]; sprintId:string; campaignIds:string[]; assignedTc:number; designTc:number; manualTc:number; automationTc:number; reviewTc:number; capacityDays:number; workloadPercent:number; blockerIds:string[]; }
export interface VehicleTest { id:string; vehicleAlias:string; architectureId:string; softwareReleaseId:string; baselineId:string; functionId:string; scenario:string; validatorId:string; locationAlias:string; result:ValidationResult; evidenceIds:string[]; defectId?:string; }
export interface IntegrationPlatform { id:string; name:string; alias:string; architectureId:string; softwareReleaseId:string; ecuIds:string[]; functionIds:string[]; campaignId:string; defectIds:string[]; status:"Not Ready"|"Ready"|"Running"|"Validated"; vehicleReadiness:number; }
export interface ValidationApproval { id:string; type:"Impact Scope"|"Campaign"|"TCR"|"Result"|"Regression Pack"|"Bench Arbitration"; title:string; requester:string; priority:"Critical"|"High"|"Medium"; status:"Pending"|"Approved"|"Changes Required"; entityId:string; updatedAt:string; }
export interface ToolProfile { id:string; name:string; category:string; role:string; input:string; output:string; connectedToolIds:string[]; experienceScope:ExperienceScope; enabled:boolean; }
export interface AutomationProgram { target:number; backlog:number; analysed:number; manuallyValidated:number; eligible:number; inDevelopment:number; automated:number; technicallyValidated:number; stable:number; regressionReady:number; notAutomatable:number; velocityBySprint:Array<{sprint:string;automated:number}>; }
export interface ValidationRiskTemplate { id:string; type:string; signals:string[]; mitigations:string[]; }

export type ValidationActivityType = "Requirement Freeze"|"Impact Analysis"|"TC Design"|"TC Review"|"Manual Qualification"|"Automation Preparation"|"Bench Preparation"|"SW Delivery"|"Flash & Configuration"|"Smoke Campaign"|"Evolution Campaign"|"Corrective Campaign"|"Regression Campaign"|"Retest Window"|"Validation Review"|"Exit Decision";
export type CriterionStatus = "Met"|"At Risk"|"Not Met"|"Not Applicable";
export type GateDecision = "READY"|"CONDITIONAL READY"|"NOT READY"|"VALIDATED"|"VALIDATED WITH RESERVATIONS"|"NOT VALIDATED"|"VALIDATION INCOMPLETE"|"PENDING";

export interface ValidationProgram { id:string;name:string;systemId:string;livId:string;horizonStart:string;horizonEnd:string;objective:string;architectureIds:string[];strategyId:string;currentReleasePlanId:string;portfolioSafe:boolean; }
export interface ValidationStrategy { id:string;programId:string;name:string;objective:string;validationLevels:ValidationLevel[];evidencePolicy:string[];acceptancePolicy:string[];criticalFunctionIds:string[];updatedAt:string;ownerId:string; }
export interface RequirementCatalogRecord { id:string;externalId:string;functionId:string;architectureIds:string[];ecuId:string;baselineId:string;status:"Draft"|"Analysed"|"Approved"|"Changed"|"Deprecated";priority:"Critical"|"High"|"Medium"|"Low";testability:"Testable"|"Clarification Required"|"Not Testable";changeStatus:"New"|"Modified"|"Unchanged"|"Obsolete";verificationMethod:"Test"|"Analysis"|"Inspection"|"Demonstration";linkedTestCaseIds:string[];impactedReleaseIds:string[]; }
export interface TestCaseCatalogRecord { id:string;externalId:string;title:string;functionId:string;requirementIds:string[];architectureIds:string[];baselineId:string;type:"Nominal"|"Negative"|"Boundary"|"State Transition"|"Degraded Mode"|"Fault Injection"|"Diagnostic"|"Timing"|"Network"|"Recovery"|"Variant"|"Configuration"|"Regression";validationLevel:ValidationLevel;executionMode:"Manual"|"Automated"|"Hybrid";reviewStatus:"Draft"|"Peer Review"|"Approved"|"Changes Required";manualQualification:"Not Started"|"In Review"|"Logic Validated"|"Product Issue"|"Test Issue";automationMaturity:AutomationStatus;automationEligible:boolean;regressionEligible:boolean;packIds:string[];impactedReleaseIds:string[]; }
export interface ValidationExecutionIndex { id:string;campaignId:string;testCaseId:string;requirementIds:string[];functionId:string;architectureId:string;baselineId:string;softwareReleaseId:string;validationLevel:ValidationLevel;mode:"Manual"|"Local Automation"|"CI Automation";result:ValidationResult;classification:TestExecution["classification"];validForCoverage:boolean;timestamp:string; }
export interface AutomationItem { id:string;testCaseId:string;functionId:string;architectureId:string;targetYear:number;maturity:AutomationStatus;hlkIds:string[];llkIds:string[];stableRuns:number;flakyRuns:number;maintenanceOpen:boolean;productionRegression:boolean; }
export interface RequirementTestLink { id:string;requirementId:string;testCaseId:string;linkType:"Verifies"|"Supports"|"Regression";valid:boolean; }
export interface TestPack { id:string;name:string;type:"Smoke"|"Evolution"|"Corrective Retest"|"Regression"|"Critical Functions"|"Diagnostics"|"Network"|"Architecture"|"Function"|"Full Validation";architectureId:string;baselineId:string;functionIds:string[];testCaseIds:string[];ownerId:string;version:string;status:"Draft"|"Reviewed"|"Approved"|"Obsolete"; }
export interface ValidationMilestone { id:string;name:string;architectureId:string;baselineId:string;softwareReleaseId?:string;date:string;type:"Baseline"|"SW Delivery"|"Campaign"|"Review"|"Exit Gate"|"Project";status:"Planned"|"At Risk"|"Achieved"|"Missed"; }
export interface ValidationPlanItem { id:string;planId:string;releasePlanId:string;architectureId:string;baselineId:string;softwareReleaseId:string;type:ValidationActivityType;title:string;ownerId:string;startDate:string;endDate:string;actualStart?:string;actualEnd?:string;progress:number;status:"Planned"|"Ready"|"Running"|"Blocked"|"Completed"|"Late";dependencyIds:string[];benchId?:string;campaignId?:string;riskIds:string[];criticalPath:boolean;plannedEffortDays:number;actualEffortDays:number; }
export interface MasterValidationPlan { id:string;programId:string;name:string;startDate:string;endDate:string;milestoneIds:string[];itemIds:string[];releasePlanIds:string[];updatedAt:string;ownerId:string; }
export interface ValidationCriterion { id:string;gateId:string;type:"Entry"|"Exit";label:string;description:string;mandatory:boolean;status:CriterionStatus;evidenceRef:string;ownerId:string; }
export interface ValidationGate { id:string;releasePlanId:string;type:"Entry"|"Exit";name:string;criterionIds:string[];decision:GateDecision;approvedBy?:string;approvedAt?:string;comment:string; }
export interface ReleaseValidationPlan { id:string;name:string;architectureId:string;baselineId:string;softwareReleaseId:string;reason:string;changeIds:string[];impactedRequirementIds:string[];impactedFunctionIds:string[];impactedInterfaceIds:string[];testPackIds:string[];validationLevels:ValidationLevel[];campaignIds:string[];validatorIds:string[];benchIds:string[];entryGateId:string;exitGateId:string;sprintId:string;plannedStart:string;plannedEnd:string;actualStart:string;forecastEnd:string;plannedTestCount:number;plannedEffortDays:number;plannedHilDays:number;plannedSilDays:number;status:"Draft"|"Ready"|"Running"|"At Risk"|"Completed";acceptanceSummary:string; }
export interface BenchReservation { id:string;benchId:string;releasePlanId:string;campaignId:string;validatorId:string;architectureId:string;baselineId:string;softwareReleaseId:string;startDate:string;endDate:string;purpose:string;status:"Requested"|"Confirmed"|"Conflict"|"Cancelled"|"Completed";conflictReservationId?:string; }
export interface ValidationRisk { id:string;type:string;title:string;description:string;probability:1|2|3|4|5;impact:1|2|3|4|5;architectureId:string;baselineId:string;softwareReleaseId:string;campaignId?:string;benchId?:string;status:"Open"|"Mitigating"|"Accepted"|"Closed";signals:string[];mitigations:string[];ownerId:string;dueDate:string;impactedPlanItemIds:string[]; }
export interface DecisionOption { id:string;label:string;description:string;impact:string;risk:string;recommended:boolean; }
export interface ValidationDecision { id:string;type:"Readiness"|"Scope"|"Planning"|"Bench"|"Quality"|"Release"|"Risk";title:string;problem:string;context:string;metricLabels:string[];optionIds:string[];options:DecisionOption[];recommendation:string;finalDecision:string;rationale:string;acceptedRisks:string[];ownerId:string;dueDate:string;decidedAt?:string;status:"Open"|"Recommended"|"Decided"|"Overdue";architectureId:string;baselineId:string;softwareReleaseId:string;campaignId:string;result:string; }
export interface ValidationForecast { releasePlanId:string;plannedExit:string;forecastExit:string;varianceDays:number;confidence:"High"|"Medium"|"Low";remainingTests:number;manualThroughputPerDay:number;automationThroughputPerDay:number;availableValidatorDays:number;benchAvailability:number;plannedRetests:number;reasonLabels:string[];criticalPathItemIds:string[]; }
export interface Retest { id:string;defectId:string;correctionReleaseId:string;testCaseIds:string[];campaignId:string;plannedDate:string;status:"Proposed"|"Approved"|"Ready"|"Executed"|"Passed"|"Reopened";result?:ValidationResult;executionIds:string[]; }
export interface ValidationReport { id:string;type:"Baseline Validation"|"Sprint Validation Review"|"Function Validation"|"Automation Industrialization";title:string;entityId:string;generatedAt:string;status:"Draft"|"Generated"|"Reviewed"|"Approved";sectionKeys:string[];ownerId:string; }

export interface ValidationWorkspace {
  version:number;
  system:ValidationSystem;
  functions:SystemFunction[];
  architectures:Architecture[];
  ecus:ECU[];
  networks:Network[];
  messages:Message[];
  signals:Signal[];
  diagnostics:DiagnosticService[];
  benches:Bench[];
  benchConfigurations:BenchConfiguration[];
  baselines:Baseline[];
  softwareReleases:SoftwareRelease[];
  releaseChanges:ReleaseChange[];
  regressionScopes:RegressionScope[];
  requirements:Requirement[];
  testCases:TestCase[];
  hlks:HLK[];
  llks:LLK[];
  keywordDependencies:KeywordDependency[];
  automationArtifacts:AutomationArtifact[];
  robotArtifacts:RobotArtifact[];
  pipelines:Pipeline[];
  campaigns:ValidationCampaign[];
  executions:TestExecution[];
  evidence:Evidence[];
  defects:Defect[];
  tcrs:TCR[];
  sprints:Sprint[];
  assignments:ValidatorAssignment[];
  vehicleTests:VehicleTest[];
  integrationPlatforms:IntegrationPlatform[];
  approvals:ValidationApproval[];
  tools:ToolProfile[];
  automationProgram:AutomationProgram;
  riskTemplates:ValidationRiskTemplate[];
  program:ValidationProgram;
  strategy:ValidationStrategy;
  requirementCatalog:RequirementCatalogRecord[];
  testCaseCatalog:TestCaseCatalogRecord[];
  executionIndex:ValidationExecutionIndex[];
  automationItems:AutomationItem[];
  requirementTestLinks:RequirementTestLink[];
  testPacks:TestPack[];
  milestones:ValidationMilestone[];
  masterPlans:MasterValidationPlan[];
  planItems:ValidationPlanItem[];
  criteria:ValidationCriterion[];
  gates:ValidationGate[];
  releasePlans:ReleaseValidationPlan[];
  benchReservations:BenchReservation[];
  validationRisks:ValidationRisk[];
  decisions:ValidationDecision[];
  forecasts:ValidationForecast[];
  retests:Retest[];
  reports:ValidationReport[];
}
