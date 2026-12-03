import type { Flow, Run, Validation } from "../../api";
import type { TranslationKey } from "../../i18n";

export interface ReleaseQuestion {
  action: TranslationKey;
  blocker: string | null;
  flowName: string;
  id: string;
  outcome: Exclude<CoverageRow["outcome"], "PASS">;
}

export interface CoverageRow {
  // screenshot-policy: nonvisual-query-rewire
  artifacts: number;
  blocker: string | null;
  confidence: number;
  flowName: string;
  instructions: string | null;
  nextStep: TranslationKey;
  outcome: "PASS" | "REVIEW" | "BLOCKED";
  runId: string;
  status: Run["status"];
}

export type ReportState = "BLOCKERS FOUND" | "NEEDS REVIEW" | "REPORT READY";

export const reportStateKeys: Record<ReportState, TranslationKey> = {
  "BLOCKERS FOUND": "ui.report.headlineBlocked",
  "NEEDS REVIEW": "ui.release.state.needsReview",
  "REPORT READY": "ui.release.reportReady",
};

export const outcomeKeys: Record<CoverageRow["outcome"], TranslationKey> = {
  BLOCKED: "ui.release.outcome.blocked",
  PASS: "ui.release.outcome.pass",
  REVIEW: "ui.release.outcome.review",
};

export interface PluralForms {
  one: TranslationKey;
  other: TranslationKey;
  two: TranslationKey;
}

export const artifactCountForms: PluralForms = {
  one: "ui.release.artifactCount.one",
  other: "ui.release.artifactCount.other",
  two: "ui.release.artifactCount.two",
};

export const questionCardForms: PluralForms = {
  one: "ui.release.questionCards.one",
  other: "ui.release.questionCards.other",
  two: "ui.release.questionCards.two",
};

export const blockingIssueForms: PluralForms = {
  one: "ui.release.blockingIssue.one",
  other: "ui.release.blockingIssue.other",
  two: "ui.release.blockingIssue.two",
};

export const summaryLineForms: PluralForms = {
  one: "ui.release.summaryLine.one",
  other: "ui.release.summaryLine.other",
  two: "ui.release.summaryLine.two",
};

// Picks the plural form for the app locale, such as Hebrew "two" or Hindi "one".
export function pluralKey(
  locale: string,
  count: number,
  forms: PluralForms,
): TranslationKey {
  const category = new Intl.PluralRules(locale).select(count);
  if (category === "one") return forms.one;
  if (category === "two") return forms.two;
  return forms.other;
}

export function toCoverageRow(run: Run, flow?: Flow): CoverageRow {
  const outcome = resolveOutcome(run);
  return {
    artifacts: run.status === "done" ? 4 : run.status === "blocked" ? 2 : 1,
    blocker: run.blocked_bucket?.replaceAll("_", " ") ?? null,
    confidence: Math.round((run.confidence ?? run.agent_result ?? 0.5) * 100),
    flowName: flow?.name ?? run.flow_id.slice(0, 8),
    instructions: flow?.instructions ?? null,
    nextStep:
      outcome === "PASS"
        ? "ui.release.reportReady"
        : outcome === "BLOCKED"
          ? "ui.release.resolveBlocker"
          : "ui.release.questionCardStep",
    outcome,
    runId: run.id,
    status: run.status,
  };
}

export function questionCards(rows: CoverageRow[]): ReleaseQuestion[] {
  return rows.filter((row) => row.outcome !== "PASS").map(toQuestion);
}

export function releaseReportState(
  rows: CoverageRow[],
  questions: ReleaseQuestion[],
): ReportState {
  if (rows.some((row) => row.outcome === "BLOCKED")) return "BLOCKERS FOUND";
  return questions.length > 0 || rows.length === 0
    ? "NEEDS REVIEW"
    : "REPORT READY";
}

export function averageConfidence(rows: CoverageRow[]) {
  return rows.length === 0
    ? 0
    : Math.round(
        rows.reduce((sum, row) => sum + row.confidence, 0) / rows.length,
      );
}

export function artifactCount(rows: CoverageRow[]) {
  return rows.reduce((sum, row) => sum + row.artifacts, 0);
}

export function validationTitle(check: Validation) {
  const summary = check.change_context.summary;
  return typeof summary === "string" && summary.trim() ? summary : check.id;
}

function resolveOutcome(run: Run): CoverageRow["outcome"] {
  if (run.review_decision === "pass" || run.status === "done") return "PASS";
  return run.status === "blocked" || run.review_decision === "block"
    ? "BLOCKED"
    : "REVIEW";
}

function toQuestion(row: CoverageRow): ReleaseQuestion {
  return {
    action:
      row.outcome === "BLOCKED"
        ? "ui.release.assignFix"
        : "ui.release.requestEvidence",
    blocker: row.blocker,
    flowName: row.flowName,
    id: row.runId,
    outcome: row.outcome === "BLOCKED" ? "BLOCKED" : "REVIEW",
  };
}
