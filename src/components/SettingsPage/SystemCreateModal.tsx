import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { useTranslation } from "../../i18n";

export interface SystemCreateDraft {
  systemName: string;
}

interface SystemCreateModalProps {
  createDraft: SystemCreateDraft;
  createError: string | null;
  onClose: () => void;
  onCreate: () => void;
  onDraftChange: (draft: SystemCreateDraft) => void;
}

export function SystemCreateModal({
  createDraft,
  createError,
  onClose,
  onCreate,
  onDraftChange,
}: SystemCreateModalProps) {
  const { t } = useTranslation();
  return (
    <div className="environment-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        aria-labelledby="system-create-title"
        aria-modal="true"
        className="environment-create-modal"
        role="dialog"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="environment-modal-heading">
          <div>
            <p className="eyebrow">{t("wf.settings.newSystem")}</p>
            <h3 id="system-create-title"><HelpLabel help="Create a new product/site boundary. Future Flows, Environments, Runs, Evidence, and Reports stay grouped under this System.">{t("wf.settings.createSystem")}</HelpLabel></h3>
            <p className="muted">
              Create the product/site first. Environments can be added later from the selected System.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={onClose}>{t("wf.settings.close")}</button>
        </div>
        {createError ? <p className="settings-error" role="alert">{createError}</p> : null}
        <label>
          <HelpLabel help="This is the name reviewers see when choosing what product/site to run or review.">{t("wf.settings.systemName")}</HelpLabel>
          <input
            autoFocus
            placeholder={t("wf.settings.marketingWebsite")}
            value={createDraft.systemName}
            onChange={(event) => onDraftChange({ systemName: event.target.value })}
          />
        </label>
        <div className="environment-prompt-preview">
          <span>{t("wf.settings.defaultState")}</span>
          <strong>{t("wf.settings.noEnvironments")}</strong>
          <span>Add environments only when this System has a runnable target.</span>
        </div>
        <div className="settings-actions environment-modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>{t("wf.settings.cancel")}</button>
          <HelpLabel help="Create system saves the product/site boundary. Add environments afterward when the System has a runnable target.">Create action</HelpLabel>
          <button type="button" onClick={onCreate}>{t("wf.settings.createSystem")}</button>
        </div>
      </section>
    </div>
  );
}
