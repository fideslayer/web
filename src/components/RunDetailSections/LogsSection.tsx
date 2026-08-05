import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

export function LogsSection({
  devMode = false,
  isKubernetesRuntime = false,
  logs,
}: {
  devMode?: boolean;
  isKubernetesRuntime?: boolean;
  logs: string[];
}) {
  const { t } = useTranslation();
  if (logs.length === 0) return null;

  if (isKubernetesRuntime && !devMode) {
    return (
      <section>
        <h2>
          <HelpLabel help={t("ui.report.evidenceDetails")}>
            {t("ui.report.evidenceDetails")}
          </HelpLabel>
        </h2>
        <p className="muted-copy">
          {t("ui.report.manualActions")}
        </p>
      </section>
    );
  }

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.report.evidenceDetails")}>
          {t("ui.report.evidenceDetails")}
        </HelpLabel>
      </h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}
