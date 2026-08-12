import { Alert, Button, Stack, TextInput } from "@mantine/core";
import { useEffect, useState } from "react";
import { updateWorkspace as updatePersistedWorkspace } from "../../generated/auth-service-client";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { useTranslation } from "../../i18n";
import { WorkspaceAccessManager } from "./WorkspaceAccessManager";
import "./settings-page.css";

export function SettingsPage() {
  const { t } = useTranslation();
  const { selectedWorkspaceId, updateWorkspace, workspaces } =
    useWorkspaceContext();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);
  const [name, setName] = useState(workspace?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(
    () => setName(workspace?.name ?? ""),
    [workspace?.id, workspace?.name],
  );

  async function saveWorkspaceName() {
    if (!workspace || !name.trim()) return;
    setError(null);
    setIsSaving(true);
    try {
      updateWorkspace(
        await updatePersistedWorkspace(workspace.id, name.trim()),
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : t("ui.settings.renameError"),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.settings.workspaceEyebrow")}</p>
        <h2 id="settings-title">{t("ui.settings.workspaceTitle")}</h2>
        <p className="muted">{t("ui.settings.workspaceDescription")}</p>
      </div>
      <div className="settings-card">
        <Stack gap="sm">
          <div>
            <h3>{t("ui.settings.renameTitle")}</h3>
            <p className="muted">{t("ui.settings.renameDescription")}</p>
          </div>
          {workspace ? (
            <>
              <TextInput
                label={t("ui.settings.workspaceName")}
                required
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
              />
              {error ? <Alert color="red">{error}</Alert> : null}
              <Button
                disabled={!name.trim() || name.trim() === workspace.name}
                loading={isSaving}
                onClick={() => void saveWorkspaceName()}
              >
                {t("ui.settings.saveWorkspaceName")}
              </Button>
            </>
          ) : (
            <Alert color="yellow">{t("ui.settings.noWorkspaceSelected")}</Alert>
          )}
        </Stack>
      </div>
      <WorkspaceAccessManager />
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.settings.systemsTitle")}</h3>
          <p className="muted">{t("ui.settings.systemsDescription")}</p>
        </div>
        <a className="use-in-run-link" href="/environments">
          {t("ui.settings.manageSystems")}
        </a>
      </div>
    </section>
  );
}
