// screenshot-policy: nonvisual-query-rewire
import type { Evidence } from "../../api";
import type { TranslationKey } from "../../i18n";

// Optional translator: without it, the built-in labels stay in English.
export type AnswerTranslate = (
  key: TranslationKey,
  variables?: Record<string, string>,
) => string;

export interface ReportEvidenceReference {
  key: string;
  label: string;
  url: string | null;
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
  translate?: AnswerTranslate,
) {
  const direct = labels.get(reference);
  if (direct) return direct;
  for (const [key, value] of labels) {
    if (key.includes(reference) || reference.includes(key))
      return { ...value, key: reference };
  }
  const parts = reference.split("/").filter(Boolean);
  const filename = parts[parts.length - 1] ?? reference;
  return {
    key: reference,
    label: `${inferEvidenceKind(reference, translate)} · ${filename}`,
    url: publicReferenceUrl(reference),
  };
}

function inferEvidenceKind(reference: string, translate?: AnswerTranslate) {
  const kind = reference.includes("screenshot")
    ? "screenshot"
    : reference.includes("trace")
      ? "trace"
      : reference.includes("log")
        ? "log"
        : "evidence";
  const labels = {
    screenshot: "Screenshot",
    trace: "Trace",
    log: "Log",
    evidence: "Evidence",
  } as const;
  if (!translate) return labels[kind];
  return translate(`ui.report.kind.${kind}`);
}

function publicReferenceUrl(reference: string) {
  return reference.startsWith("/") || reference.startsWith("http")
    ? reference
    : null;
}
