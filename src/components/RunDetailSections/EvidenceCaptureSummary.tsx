import type { Evidence } from "../../api";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";
import { pluralKey } from "../../i18n/plurals";
import {
  missingOptionalForms,
  missingRequiredForms,
} from "../ReleaseReview/release-review-plurals";

export function EvidenceCaptureSummary({
  summary,
}: {
  summary: Evidence["artifact_summary"];
}) {
  const { locale, t } = useTranslation();
  if (summary.length === 0) return null;

  const missingRequiredCount = summary.filter(
    (item) => item.requirement !== "optional" && item.status === "missing",
  ).length;
  const missingOptionalCount = summary.filter(
    (item) => item.requirement === "optional" && item.status === "missing",
  ).length;

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.help.evidenceCapture")}>
          {t("ui.run.evidenceCapture")}
        </HelpLabel>
      </h2>
      <p
        className={
          missingRequiredCount > 0
            ? "capture-state missing"
            : "capture-state ready"
        }
      >
        {missingRequiredCount > 0
          ? t(pluralKey(locale, missingRequiredCount, missingRequiredForms), {
              count: String(missingRequiredCount),
            })
          : [
              t("ui.capture.ready"),
              missingOptionalCount > 0
                ? t(
                    pluralKey(
                      locale,
                      missingOptionalCount,
                      missingOptionalForms,
                    ),
                    {
                      count: String(missingOptionalCount),
                    },
                  )
                : "",
            ]
              .filter(Boolean)
              .join(" ")}
      </p>
      <ul className="capture-list">
        {summary.map((item) => (
          <li key={item.kind} className={`capture-item ${item.status}`}>
            <span>
              <strong>{item.label}</strong>
              <small>{item.requirement}</small>
              {item.reason && <small>{item.reason}</small>}
            </span>
            {item.url ? (
              <a href={artifactHref(item.url)} target="_blank" rel="noreferrer">
                {t("wf.setup.continue")}
              </a>
            ) : (
              <em>
                {item.status === "ready"
                  ? t("wf.setup.ready")
                  : t("wf.setup.change")}
              </em>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function artifactHref(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url.startsWith("/") ? url : `/${url}`;
}
