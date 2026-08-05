import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

interface EnvironmentRowProps {
  environment: EnvironmentPromptDraft;
  index: number;
  isSelected: boolean;
  removeDisabled: boolean;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function EnvironmentRow({
  environment,
  index,
  isSelected,
  removeDisabled,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentRowProps) {
  const { t } = useTranslation();
  return (
    <article className={isSelected ? "selected" : ""} onFocus={() => onSelect(environment.id)}>
      <div className="environment-row-header">
        <div>
          <span className="environment-number"><HelpLabel label={t("ui.env.environment")} help={t("wf.setup.environmentDescription")}>{t("ui.env.environment")}</HelpLabel> {index + 1}</span>
          <strong>{environment.name.trim() || t("ui.env.none")}</strong>
        </div>
        <div className="settings-actions">
          <HelpLabel help={t("ui.env.environmentsNote")}>{t("wf.settings.removeEnvironment")}</HelpLabel>
          <button
            className="ghost-danger-button"
            disabled={removeDisabled}
            type="button"
            onClick={() => onRemove(environment.id)}
          >
            {t("wf.settings.removeEnvironment")}
          </button>
        </div>
      </div>
      <label>
        <HelpLabel help={t("ui.env.environmentsNote")}>{t("wf.settings.environmentName")}</HelpLabel>
        <input
          aria-label={`${t("ui.env.environment")} ${index + 1} ${t("wf.settings.environmentName")}`}
          value={environment.name}
          onChange={(event) => onUpdate(environment.id, { name: event.target.value })}
        />
      </label>
      <label>
        <HelpLabel help={t("wf.setup.environmentDescription")}>{t("wf.settings.targetUrl")}</HelpLabel>
        <input
          aria-label={`${t("ui.env.environment")} ${index + 1} ${t("wf.settings.targetUrl")}`}
          placeholder={t("wf.settings.targetUrl")}
          value={environment.siteUrl ?? ""}
          onChange={(event) => onUpdate(environment.id, { siteUrl: event.target.value })}
        />
      </label>
      <label>
        <HelpLabel help={t("wf.setup.authHints")}>{t("wf.settings.initialPrompt")}</HelpLabel>
        <textarea
          aria-label={`${t("ui.env.environment")} ${index + 1} ${t("wf.settings.initialPrompt")}`}
          rows={4}
          value={environment.initialPrompt}
          onChange={(event) => onUpdate(environment.id, { initialPrompt: event.target.value })}
        />
      </label>
      <div className="environment-prompt-preview">
        <span>{environment.name.trim() || t("ui.env.environment")}</span>
        <strong>{environment.siteUrl?.trim() || t("ui.env.none")}</strong>
        <span>{t("wf.settings.kubernetesRuntime")}</span>
      </div>
    </article>
  );
}
