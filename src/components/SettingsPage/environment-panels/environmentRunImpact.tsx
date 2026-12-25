import { useTranslation } from "../../../i18n";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { ButtonLink } from "../../ButtonLink/ButtonLink";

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
    // A section, not <aside>: the app shell styles every aside as a full-height grid area.
    <section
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
        <strong>{selected?.name.trim() || t("ui.env.none")}</strong>
        <p>{selected?.prompt.trim() || t("ui.env.addPrompt")}</p>
      </div>
      {flowCreationPath ? (
        <ButtonLink href={flowCreationPath}>{t("ui.env.useInRun")}</ButtonLink>
      ) : null}
    </section>
  );
}
