import { useTranslation } from "../../i18n";
import { HelpLabel, HelpTooltip } from "../HelpTooltip/HelpTooltip";
import type { ReportAnswerEntry } from "./reportAnswers";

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
