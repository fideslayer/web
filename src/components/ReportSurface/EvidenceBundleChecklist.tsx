import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { EvidenceGapCallout } from "./EvidenceGapCallout";
import type { ReadinessEntry } from "./reportReadiness";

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
                <a href={item.url}>{t("ui.report.openArtifact")}</a>
              ) : null}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
