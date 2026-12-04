import type { ReadinessEntry } from "./ReportSections";
import { readinessLabel, readinessReason } from "./reportResult";
import { useTranslation, type TranslationKey } from "../../i18n";

export function EvidenceGapCallout({ items }: { items: ReadinessEntry[] }) {
  const { t } = useTranslation();
  const gaps = evidenceGaps(items);
  if (gaps.length === 0) {
    return (
      <div className="evidence-gap-callout ready">
        <strong>{t("ui.report.decisionReadyEvidence")}</strong>
      </div>
    );
  }

  const primaryGap = gaps[0];

  return (
    <div className="evidence-gap-callout needs-evidence">
      <div>
        <strong>
          {String(gaps.length)}{" "}
          {t(
            gaps.length === 1
              ? "ui.report.evidenceGap"
              : "ui.report.evidenceGaps",
          )}
        </strong>
        <span>{readinessLabel(primaryGap, t)}</span>
      </div>
      <details style={{ color: "inherit" }}>
        <summary>{t("ui.report.why")}</summary>
        <p>{gapCopy(primaryGap, t)}</p>
        {gaps.length > 1 ? (
          <p>
            {String(gaps.length - 1)} {t("ui.report.requiredEvidenceReadiness")}
          </p>
        ) : null}
      </details>
    </div>
  );
}

function evidenceGaps(items: ReadinessEntry[]) {
  return items.filter(
    (item) =>
      item.requirement !== "optional" &&
      ["missing", "blocked", "warning"].includes(item.status),
  );
}

function gapCopy(item: ReadinessEntry, t: (key: TranslationKey) => string) {
  const reason = readinessReason(item, t);
  if (reason) return reason;
  if (item.status === "warning") return t("ui.report.gapWarning");
  if (item.status === "blocked") return t("ui.report.gapBlocked");
  return t("ui.report.gapMissing");
}
