// cspell:disable

export const REPORT_TRANSLATIONS = {
  en: {
    "ui.report.runReport": "Run report",
    "ui.report.runContext": "Run context",
    "ui.report.change": "Change",
    "ui.report.environment": "Environment",
    "ui.report.goal": "Goal",
    "ui.report.runTiming": "Run timing",
    "ui.report.started": "Started",
    "ui.report.finished": "Finished",
    "ui.report.reviewed": "Reviewed",
    "ui.report.manualActions": "Manual run actions",
    "ui.report.needEvidencePass": "Need another evidence pass?",
    "ui.report.retryDescription":
      "Start a fresh manual run for the same flow and environment. Humans still own the validation decision.",
    "ui.report.rerun": "Re-run manually",
    "ui.report.reportAnswers": "Report answers",
    "ui.report.evidenceDetails": "Evidence details",
    "ui.report.openArtifact": "Open artifact",
    "ui.report.recordReview": "Record human review",
    "ui.report.reviewNote": "Human review note",
    "ui.report.requiredReviewNote":
      "Required for block or exception; optional for pass",
    "ui.report.decisionReadyEvidence": "Decision-ready evidence",
    "ui.report.why": "Why",
    "ui.report.confidence": "Confidence",
    "ui.report.requiredEvidence": "Required evidence",
    "ui.report.requiredEvidenceReadiness": "Required evidence readiness",
    "ui.report.confidenceLoading": "Confidence loading",
    "ui.report.reportBlockComponents": "Report block components",
    "ui.report.templateEmpty":
      "Add sections, reviewer questions, and evidence requirements to build the Report template.",
    "ui.report.headlineReady": "Evidence ready for review",
    "ui.report.headlineIncomplete": "Needs evidence",
    "ui.report.headlineInvestigate": "Investigate findings",
    "ui.report.headlineBlocked": "Blockers found",
    "ui.report.headlineProgress": "Report in progress",
    "ui.report.stepComplete": "complete",
    "ui.report.stepPending": "pending",
    "ui.report.stepRunning": "running",
    "ui.report.stepBlocked": "blocked",
    "ui.report.stepIncomplete": "not completed",
  },
} as const;

export type ReportTranslationKey = keyof typeof REPORT_TRANSLATIONS.en;
