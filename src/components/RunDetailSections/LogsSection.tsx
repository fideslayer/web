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
          <HelpLabel help={t("ui.run.help.kubernetesLogs")}>
            {t("ui.run.kubernetesLogs")}
          </HelpLabel>
        </h2>
        <p className="muted-copy">{t("ui.run.kubernetesLogsHidden")}</p>
      </section>
    );
  }

  return (
    <section>
      <h2>
        <HelpLabel help={t("ui.run.help.logs")}>
          {isKubernetesRuntime
            ? t("ui.run.kubernetesLogsDev")
            : t("ui.run.logs")}
        </HelpLabel>
      </h2>
      <p className="report">{logs.join("\n")}</p>
    </section>
  );
}
