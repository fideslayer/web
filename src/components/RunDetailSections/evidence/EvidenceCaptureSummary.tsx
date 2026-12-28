import type { Evidence } from "../../../api";
import { ArtifactLink } from "../../ArtifactLink/ArtifactLink";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../../i18n";

export function EvidenceCaptureSummary({
  summary,
}: {
  summary: Evidence["artifact_summary"];
}) {
  const { t } = useTranslation();
  const applicable = summary.filter((item) => item.status !== "not_applicable");
  if (applicable.length === 0) return null;

  const missingRequiredCount = applicable.filter(
    (item) => item.requirement !== "optional" && item.status === "missing",
  ).length;
  const missingOptionalCount = applicable.filter(
    (item) => item.requirement === "optional" && item.status === "missing",
  ).length;

  return (
    <section>
      <h2>
        <HelpLabel help="Evidence capture summarizes which required and optional artifacts the runtime produced. Missing required evidence should block or weaken the review decision.">
          {t("ui.report.evidenceDetails")}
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
          ? `${missingRequiredCount} ${t("ui.report.evidenceDetails")} ${t("wf.setup.change")}`
          : `${t("wf.setup.ready")}${missingOptionalCount > 0 ? `; ${String(missingOptionalCount)} ${t("ui.report.evidenceDetails")} ${t("wf.setup.change")}.` : "."}`}
      </p>
      <ul className="capture-list">
        {applicable.map((item) => (
          <li key={item.kind} className={`capture-item ${item.status}`}>
            <span>
              <strong>{item.label}</strong>
              <small>{item.requirement}</small>
              {item.reason && <small>{item.reason}</small>}
            </span>
            {item.url ? (
              <ArtifactLink
                url={artifactHref(item.url)}
                target="_blank"
                rel="noreferrer"
              >
                {t("wf.setup.continue")}
              </ArtifactLink>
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
