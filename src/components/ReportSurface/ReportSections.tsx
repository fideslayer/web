import { useTranslation } from "../../i18n"; // screenshot-policy: nonvisual-query-rewire
import type { ReportAnswerEntry } from "./reportAnswers";
import {
  readinessLabel,
  readinessReason,
  type EvidenceReadinessItem,
} from "./reportResult";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import type { TranslationKey } from "../../i18n";

const readinessStatusLabels: Record<
  EvidenceReadinessItem["status"],
  TranslationKey
> = {
  ready: "ui.report.evidenceStatusReady",
  warning: "ui.report.evidenceStatusWarning",
  blocked: "ui.report.evidenceStatusBlocked",
  missing: "ui.report.evidenceStatusMissing",
};

const readinessRequirementLabels: Record<
  EvidenceReadinessItem["requirement"],
  TranslationKey
> = {
  required: "ui.report.evidenceRequirementRequired",
  conditional: "ui.report.evidenceRequirementConditional",
  optional: "ui.report.evidenceRequirementOptional",
};

export type ReadinessEntry = EvidenceReadinessItem;

export function ReportAnswers({
  defaultOpen = false,
  entries,
}: {
  defaultOpen?: boolean;
  entries: ReportAnswerEntry[];
}) {
  const { t } = useTranslation();
  if (entries.length === 0) return null;

  return (
    <details className="report-disclosure" open={defaultOpen}>
      <summary>
        {t("ui.report.reportAnswers")} · {String(entries.length)}
      </summary>
      <ul className="report-answer-list">
        {entries.map((entry) => (
          <li key={entry.key}>
            <div className="report-answer-headline">
              <strong>
                <HelpLabel help={t("ui.report.help.answer")}>
                  {entry.label}
                </HelpLabel>
              </strong>
              <span>{entry.value}</span>
            </div>
            {entry.confidence ? <small>{entry.confidence}</small> : null}
            {entry.evidence.length > 0 && (
              <div
                className="report-answer-evidence"
                aria-label={t("ui.report.evidenceFor", { label: entry.label })}
              >
                <HelpTooltip
                  label={t("ui.report.evidenceFor", { label: entry.label })}
                >
                  {t("ui.report.help.answerEvidence")}
                </HelpTooltip>
                {entry.evidence.map((reference) =>
                  reference.url ? (
                    <a href={reference.url} key={reference.key}>
                      {reference.label}
                    </a>
                  ) : (
                    <span key={reference.key}>{reference.label}</span>
                  ),
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}

export function EvidenceBundleChecklist({
  items,
}: {
  items: ReadinessEntry[];
}) {
  const { t } = useTranslation();
  return (
    <div>
      <EvidenceGapCallout items={items} />
      <details className="report-disclosure evidence-details">
        <summary>
          {t("ui.report.evidenceDetails")} · {String(items.length)}
        </summary>
        <ul className="evidence-checklist">
          {items.map((item) => (
            <li className={item.status} key={item.key}>
              <strong>
                <HelpLabel help={t("ui.report.help.evidence")}>
                  {readinessLabel(item, t)}
                </HelpLabel>
              </strong>
              <span>
                {t(readinessStatusLabels[item.status])} ·{" "}
                {t(readinessRequirementLabels[item.requirement])}
              </span>
              {readinessReason(item, t) ? (
                <small>{readinessReason(item, t)}</small>
              ) : null}
              {item.url ? (
                <a href={item.url}>{t("ui.report.openArtifact")}</a>
              ) : null}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
