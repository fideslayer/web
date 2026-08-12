import type { Evidence } from "../../api";
import {
  buildEvidenceLabelIndex,
  deriveReportAnswerReviewSummary as summarizeReportAnswers,
  formatReportAnswerValue,
  humanizeReportKey,
  normalizeReportAnswer,
  resolveEvidenceReference,
  type ReportEvidenceReference,
} from "./reportAnswerHelpers";

export interface ReportAnswerEntry {
  key: string;
  label: string;
  value: string;
  confidence: string | null;
  evidence: ReportEvidenceReference[];
}

export interface ReportAnswerReviewSummary {
  total: number;
  answered: number;
  evidenceBacked: number;
  withConfidence: number;
}

export function deriveReportAnswerEntries(
  evidence: Evidence,
): ReportAnswerEntry[] {
  const labels = buildEvidenceLabelIndex(evidence);
  return deriveReportAnswerEntriesFromAnswers(
    evidence.run.report_answers,
    labels,
  );
}

export function deriveReportAnswerEntriesFromAnswers(
  answers: unknown,
  labels = new Map<string, ReportEvidenceReference>(),
): ReportAnswerEntry[] {
  if (!answers || typeof answers !== "object" || Array.isArray(answers))
    return [];

  return Object.entries(answers).map(([key, value]) => {
    const data = normalizeReportAnswer(value);
    return {
      key,
      label: humanizeReportKey(key),
      value: formatReportAnswerValue(data.value),
      confidence:
        typeof data.confidence === "number"
          ? `${Math.round(data.confidence * 100)}% confidence`
          : null,
      evidence: data.evidenceRefs.map((reference) =>
        resolveEvidenceReference(reference, labels),
      ),
    };
  });
}

export function deriveReportAnswerReviewSummary(
  entries: ReportAnswerEntry[],
): ReportAnswerReviewSummary {
  return summarizeReportAnswers(entries);
}
