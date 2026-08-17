import { Link } from "react-router-dom";
import { useTranslation } from "../../i18n";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

export function EnvironmentRunImpact({
  selected,
}: {
  selected: EnvironmentPromptDraft | undefined;
}) {
  const { t } = useTranslation();
  return (
    <aside
      className="environment-run-impact"
      aria-labelledby="environment-impact-title"
    >
      <p className="eyebrow">{t("ui.env.runImpact")}</p>
      <h3 id="environment-impact-title">
        <HelpLabel help="A Run sends the selected environment key and Registry resolves its prompt.">
          {t("ui.env.whatChanges")}
        </HelpLabel>
      </h3>
      <ol>
        <li>{t("wf.settings.environmentName")}</li>
        <li>{t("wf.settings.initialPrompt")}</li>
        <li>{t("wf.setup.existingFlows")}</li>
      </ol>
      <div className="selected-environment-receipt">
        <span className="summary-label">{t("ui.env.currentPreview")}</span>
        <strong>{selected?.name.trim() || t("ui.env.none")}</strong>
        <p>{selected?.prompt.trim() || t("ui.env.addPrompt")}</p>
      </div>
      <Link className="use-in-run-link" to="/runs/new">
        {t("ui.env.useInRun")}
      </Link>
    </aside>
  );
}
