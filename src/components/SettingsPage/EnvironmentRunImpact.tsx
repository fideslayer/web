import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { extractFirstUrl } from "./environmentSettingsHelpers";
import type { EnvironmentRunImpactProps } from "./environmentSettingsTypes";

export function EnvironmentRunImpact({ selected }: EnvironmentRunImpactProps) {
  const { t } = useTranslation();
  const selectedTarget = extractFirstUrl(selected?.initialPrompt ?? "");
  return (
    <aside
      className="environment-run-impact"
      aria-labelledby="environment-impact-title"
    >
      <p className="eyebrow">{t("ui.env.runImpact")}</p>
      <h3 id="environment-impact-title">
        <HelpLabel help={t("ui.env.whatChanges")}>
          {t("ui.env.whatChanges")}
        </HelpLabel>
      </h3>
      <ol>
        <li>{t("ui.env.whatChanges")}</li>
        <li>{t("wf.settings.accessPolicy")}</li>
        <li>{t("wf.setup.authHints")}</li>
        <li>{t("wf.setup.existingFlows")}</li>
        <li>{t("wf.settings.kubernetesRuntime")}</li>
      </ol>
      <div className="selected-environment-receipt">
        <span className="summary-label">{t("ui.env.currentPreview")}</span>
        <strong>
          {selected?.systemName?.trim() || t("ui.env.noSystemSelected")}
        </strong>
        {selected?.name.trim() ? (
          <span>
            {selected.name.trim()} {t("ui.env.environment")}
          </span>
        ) : null}
        <span>
          {t("ui.env.workspace", {
            workspace: selected?.accessPolicy?.workspace_id || "default",
          })}
        </span>
        <p>{selected?.initialPrompt.trim() || t("ui.env.addPrompt")}</p>
        {selectedTarget ? <a href={selectedTarget}>{selectedTarget}</a> : null}
      </div>
      <a className="use-in-run-link" href="/flows/new">
        {t("ui.env.useInRun")}
      </a>
    </aside>
  );
}
