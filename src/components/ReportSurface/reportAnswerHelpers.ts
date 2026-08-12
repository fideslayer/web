import type { Evidence } from "../../api";
import type { ReportAnswerEntry } from "./reportAnswers";

export interface ReportEvidenceReference {
  key: string;
  label: string;
  url: string | null;
}

export function normalizeReportAnswer(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { value, confidence: null, evidenceRefs: [] as string[] };
  }

  const data = value as {
    value?: unknown;
    confidence?: unknown;
    evidence_refs?: unknown;
  };

  return {
    value: data.value ?? value,
    confidence: data.confidence,
    evidenceRefs: Array.isArray(data.evidence_refs)
      ? data.evidence_refs.map(String)
      : [],
  };
}

export function formatReportAnswerValue(value: unknown) {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "Unknown";
  return JSON.stringify(value);
}

export function humanizeReportKey(key: string) {
  return key
    .replaceAll(/[_-]+/g, " ")
    .replaceAll(/\b\w/g, (letter) => letter.toUpperCase());
}

export function buildEvidenceLabelIndex(evidence: Evidence) {
  const labels = new Map<string, ReportEvidenceReference>();
  const add = (
    key: string | null | undefined,
    label: string,
    url: string | null,
  ) => {
    if (key) labels.set(key, { key, label, url });
  };

  for (const artifact of evidence.artifacts) {
    const label = `${humanizeReportKey(artifact.kind)} · ${artifact.name}`;
    add(artifact.url, label, artifact.url ?? null);
    add(artifact.path, label, artifact.url ?? null);
    add(
      `${artifact.kind}:${artifact.name.replace(/\.[^.]+$/, "")}`,
      label,
      artifact.url ?? null,
    );
  }

  for (const artifact of evidence.artifact_manifest) {
    add(artifact.artifact_id, artifact.label, artifact.url);
    add(artifact.url, artifact.label, artifact.url);
    add(artifact.object_key, artifact.label, artifact.url);
  }

  for (const item of evidence.artifact_summary) {
    add(item.url, item.label, item.url);
    add(item.kind, item.label, item.url);
  }

  return labels;
}

export function resolveEvidenceReference(
  reference: string,
  labels: Map<string, ReportEvidenceReference>,
) {
  const direct = labels.get(reference);
  if (direct) return direct;

  for (const [key, value] of labels) {
    if (key.includes(reference) || reference.includes(key)) {
      return { ...value, key: reference };
    }
  }

  const parts = reference.split("/").filter(Boolean);
  const filename = parts[parts.length - 1] ?? reference;
  return {
    key: reference,
    label: `${inferEvidenceKind(reference)} · ${filename}`,
    url: publicReferenceUrl(reference),
  };
}

export function deriveReportAnswerReviewSummary(entries: ReportAnswerEntry[]) {
  return {
    total: entries.length,
    answered: entries.filter((entry) => entry.value !== "Unknown").length,
    evidenceBacked: entries.filter((entry) => entry.evidence.length > 0).length,
    withConfidence: entries.filter((entry) => entry.confidence !== null).length,
  };
}

function inferEvidenceKind(reference: string) {
  if (reference.includes("screenshot")) return "Screenshot";
  if (reference.includes("trace")) return "Trace";
  if (reference.includes("log")) return "Log";
  return "Evidence";
}

function publicReferenceUrl(reference: string) {
  return reference.startsWith("/") || reference.startsWith("http")
    ? reference
    : null;
}
