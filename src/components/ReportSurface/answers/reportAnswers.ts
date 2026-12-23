import type { Evidence } from "../../../api"; // screenshot-policy: nonvisual-query-rewire
import { isRecord } from "../../../guards/type-guards";
import {
  buildEvidenceLabelIndex,
  humanizeReportKey,
  resolveEvidenceReference,
  type ReportEvidenceReference,
} from "./reportEvidenceReferences";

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
  return {
    total: entries.length,
    answered: entries.filter((entry) => entry.value !== "Unknown").length,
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

function formatReportAnswerValue(value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "Unknown";
  return JSON.stringify(value);
}
