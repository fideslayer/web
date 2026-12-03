import type { Evidence } from "../../api"; // screenshot-policy: nonvisual-query-rewire
import { isRecord } from "../../type-guards";
import {
  buildEvidenceLabelIndex,
  humanizeReportKey,
  resolveEvidenceReference,
  type AnswerTranslate,
  type ReportEvidenceReference,
} from "./reportEvidenceReferences";

export interface ReportAnswerEntry {
  key: string;
  label: string;
  value: string;
  answered: boolean;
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
  translate?: AnswerTranslate,
): ReportAnswerEntry[] {
  const labels = buildEvidenceLabelIndex(evidence);
  return deriveReportAnswerEntriesFromAnswers(
    evidence.run.report_answers,
    labels,
    translate,
  );
}

export function deriveReportAnswerEntriesFromAnswers(
  answers: unknown,
  labels = new Map<string, ReportEvidenceReference>(),
  translate?: AnswerTranslate,
): ReportAnswerEntry[] {
  if (!answers || typeof answers !== "object" || Array.isArray(answers))
    return [];

  return Object.entries(answers).map(([key, value]) => {
    const data = normalizeReportAnswer(value);
    return {
      key,
      label: humanizeReportKey(key),
      value: formatReportAnswerValue(data.value, translate),
      answered: data.value !== null && data.value !== undefined,
      confidence:
        typeof data.confidence === "number"
          ? translate
            ? translate("ui.report.confidencePercent", {
                percent: String(Math.round(data.confidence * 100)),
              })
            : `${Math.round(data.confidence * 100)}% confidence`
          : null,
      evidence: data.evidenceRefs.map((reference) =>
        resolveEvidenceReference(reference, labels, translate),
      ),
    };
  });
}

export function deriveReportAnswerReviewSummary(
  entries: ReportAnswerEntry[],
): ReportAnswerReviewSummary {
  return {
    total: entries.length,
    answered: entries.filter((entry) => entry.answered).length,
    evidenceBacked: entries.filter((entry) => entry.evidence.length > 0).length,
    withConfidence: entries.filter((entry) => entry.confidence !== null).length,
  };
}

function normalizeReportAnswer(value: unknown) {
  if (!isRecord(value)) {
    return { value, confidence: null, evidenceRefs: [] };
  }
  return {
    value: value.value ?? value,
    confidence: value.confidence,
    evidenceRefs: Array.isArray(value.evidence_refs)
      ? value.evidence_refs.map(String)
      : [],
  };
}

function formatReportAnswerValue(value: unknown, translate?: AnswerTranslate) {
  if (typeof value === "boolean")
    return translate
      ? translate(value ? "ui.report.yes" : "ui.report.no")
      : value
        ? "Yes"
        : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (value === null || value === undefined)
    return translate ? translate("ui.report.unknown") : "Unknown";
  return JSON.stringify(value);
}
