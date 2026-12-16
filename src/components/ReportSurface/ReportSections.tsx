import { openArtifact } from "../../artifact-access";
import { useTranslation } from "../../i18n"; // screenshot-policy: nonvisual-query-rewire
import type { ReportAnswerEntry } from "./reportAnswers";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";

export interface ReadinessEntry {
  key: string;
  label: string;
  status: "ready" | "warning" | "blocked" | "missing";
  requirement: "required" | "conditional" | "optional";
  reason: string | null;
  url: string | null;
}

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
                <HelpLabel help="This answer is one reviewer-facing conclusion from the Report template. It should be supported by Evidence below, not accepted blindly.">
                  {entry.label}
                </HelpLabel>
              </strong>
              <span>{entry.value}</span>
            </div>
            {entry.confidence ? <small>{entry.confidence}</small> : null}
            {entry.evidence.length > 0 && (
              <div
                className="report-answer-evidence"
                aria-label={t("ui.report.evidenceDetails")}
              >
                <HelpTooltip label={t("ui.report.evidenceDetails")}>
                  {t("ui.report.evidenceDetails")}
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
                <HelpLabel help="Each Evidence item is proof the Report needs for review. Its status tells whether the reviewer can trust that part of the answer.">
                  {item.label}
                </HelpLabel>
              </strong>
              <span>
                {item.status} · {item.requirement}
              </span>
              {item.reason ? <small>{item.reason}</small> : null}
              {item.url ? (
                <a
                  href={item.url}
                  onClick={(event) => {
                    event.preventDefault();
                    openArtifact(item.url ?? "");
                  }}
                >
                  {t("ui.report.openArtifact")}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
