export const confidenceSignals = [
  ["ui.report.headlineReady", "ui.coverage.reasonReady", "strong", "good"],
  ["ui.coverage.reasonRunning", "ui.coverage.reasonReady", "low", "good"],
  ["ui.report.why", "ui.report.headlineIncomplete", "-6 pts", "neutral"],
] as const;

export const confidenceBands = [
  ["0–35", "ui.report.headlineBlocked", "ui.review.title"],
  ["36–65", "ui.report.headlineInvestigate", "ui.review.title"],
  ["66–84", "wf.setup.review", "ui.report.headlineIncomplete"],
  ["85–100", "wf.setup.ready", "wf.setup.summary", true],
] as const;
