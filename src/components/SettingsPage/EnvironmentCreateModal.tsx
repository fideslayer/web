import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

interface EnvironmentCreateModalProps {
  createDraft: { systemName: string; name: string; siteUrl: string; initialPrompt: string };
  createError: string | null;
  fixedSystemName?: string;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: { systemName: string; name: string; siteUrl: string; initialPrompt: string }) => void;
}

export function EnvironmentCreateModal({
  createDraft,
  createError,
  fixedSystemName,
  onClose,
  onCreate,
  onDraftChange,
}: EnvironmentCreateModalProps) {
  const { t } = useTranslation();
  const systemName = fixedSystemName ?? createDraft.systemName;
  return (
    <div className="environment-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        aria-labelledby="environment-create-title"
        aria-modal="true"
        className="environment-create-modal"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="environment-modal-heading">
          <div>
            <p className="eyebrow">{t("wf.settings.newEnvironment")}</p>
            <h3 id="environment-create-title">
              <HelpLabel help={t("ui.env.addPrompt")}>{t("wf.settings.addEnvironment")}</HelpLabel> {t("ui.report.environment")} {systemName || t("wf.setup.system")}
            </h3>
            <p className="muted">{t("ui.env.environmentsNote")}</p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>{t("wf.settings.close")}</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        {fixedSystemName ? (
          <div className="environment-prompt-preview">
            <span>{t("wf.setup.system")}</span>
            <strong>{fixedSystemName}</strong>
            <span>{t("ui.env.addPrompt")}</span>
          </div>
        ) : (
          <label>
            <HelpLabel help={t("ui.report.runContext")}>{t("wf.settings.systemName")}</HelpLabel>
            <input
              autoFocus
              placeholder={t("wf.settings.marketingWebsite")}
              value={createDraft.systemName}
              onChange={(event) => onDraftChange({ ...createDraft, systemName: event.target.value })}
            />
          </label>
        )}
        <label>
          <HelpLabel help={t("ui.env.environmentsNote")}>{t("wf.settings.environmentName")}</HelpLabel>
          <input
            autoFocus={Boolean(fixedSystemName)}
            placeholder={t("wf.settings.environmentName")}
            value={createDraft.name}
            onChange={(event) => onDraftChange({ ...createDraft, name: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help={t("wf.setup.environmentDescription")}>{t("wf.settings.targetUrl")}</HelpLabel>
          <input
            placeholder={t("wf.settings.targetUrl")}
            value={createDraft.siteUrl}
            onChange={(event) => onDraftChange({ ...createDraft, siteUrl: event.target.value })}
          />
        </label>
        <label>
          <HelpLabel help={t("wf.setup.authHints")}>{t("wf.settings.initialPrompt")}</HelpLabel>
          <textarea
            placeholder={t("wf.settings.initialPrompt")}
            rows={5}
            value={createDraft.initialPrompt}
            onChange={(event) => onDraftChange({ ...createDraft, initialPrompt: event.target.value })}
          />
        </label>
        <div className="environment-prompt-preview">
          <span>{t("ui.env.currentPreview")}</span>
          <strong>{createDraft.siteUrl.trim() || t("ui.env.noSystemSelected")}</strong>
          <span>{t("ui.env.saveDescription")}</span>
        </div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>{t("wf.settings.cancel")}</button>
          <HelpLabel help={t("ui.env.saveDescription")}>{t("wf.settings.createEnvironment")}</HelpLabel>
          <button type="button" onClick={onCreate}>{t("wf.settings.createEnvironment")}</button>
        </div>
      </section>
    </div>
  );
}
