import { useState } from "react";
import { WorkspaceSelector } from "../../../components/SettingsPage/WorkspaceSelector";
import { Link, useNavigate } from "react-router-dom";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { useTranslation } from "../../../i18n";

export function NewSystemPage() {
  const { createSystem } = useAppState();
  const {
    isLoading: workspacesLoading,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaceIds,
  } = useWorkspaceContext();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [draft, setDraft] = useState({ systemName: "" });
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const systemId = await createSystem(draft);
      void navigate(APP_PATHS.system(systemId));
    } catch (error_) {
      const detail = error_ instanceof Error ? error_.message : String(error_);
      setError(`${t("wf.settings.ownerGrantFailed")}: ${detail}`);
    }
  }

  return (
    <section className="new-system-page" aria-labelledby="new-system-title">
      <div className="page-header">
        <p className="eyebrow">{t("wf.settings.newSystem")}</p>
        <h2 id="new-system-title">{t("wf.settings.createSystem")}</h2>
        <p className="muted">{t("ui.systemsOverview.description")}</p>
      </div>
      <form
        className="settings-page"
        onSubmit={(event) => {
          void submit(event);
        }}
      >
        {error ? (
          <p className="settings-error" role="alert">
            {error}
          </p>
        ) : null}
        <label>
          {t("wf.settings.systemName")}
          <input
            autoFocus
            placeholder={t("wf.settings.marketingWebsite")}
            required
            value={draft.systemName}
            onChange={(event) => {
              setDraft({ systemName: event.target.value });
            }}
          />
        </label>
        <WorkspaceSelector
          disabled={workspacesLoading || workspaceIds.length === 0}
          label={t("wf.settings.workspace")}
          value={selectedWorkspaceId}
          workspaceIds={workspaceIds}
          onChange={setSelectedWorkspaceId}
        />
        {workspacesLoading ? (
          <p className="muted">{t("wf.settings.loadingWorkspaces")}</p>
        ) : null}
        {!workspacesLoading && workspaceIds.length === 0 ? (
          <p className="settings-error" role="alert">
            {t("wf.settings.workspaceClaimRequired")}
          </p>
        ) : null}
        <p className="muted">{t("wf.settings.noEnvironments")}</p>
        <div className="settings-actions">
          <Link className="secondary-button" to={APP_PATHS.home}>
            {t("wf.settings.cancel")}
          </Link>
          <button
            disabled={workspacesLoading || !selectedWorkspaceId}
            type="submit"
          >
            {t("wf.settings.createSystem")}
          </button>
        </div>
      </form>
    </section>
  );
}
