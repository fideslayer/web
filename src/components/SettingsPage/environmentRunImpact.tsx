import Link from "next/link"; // screenshot-policy: nonvisual-navigation-rewire — native Next navigation; rendered content unchanged.
import { useTranslation } from "../../i18n";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

type EnvironmentRunImpactProperties = {
  flowCreationPath?: string;
  selected: EnvironmentPromptDraft | undefined;
};

export function EnvironmentRunImpact({
  flowCreationPath,
  selected,
}: EnvironmentRunImpactProperties) {
  const { t } = useTranslation();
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
        <li>{t("wf.settings.initialPrompt")}</li>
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
        <p>{selected?.prompt.trim() || t("ui.env.addPrompt")}</p>
      </div>
      {flowCreationPath ? (
        <Link className="use-in-run-link" href={flowCreationPath}>
          {t("ui.env.useInRun")}
        </Link>
      ) : null}
    </aside>
  );
}
