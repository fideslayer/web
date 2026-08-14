import { Alert, Button, Group, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import {
  archiveWorkspace as archivePersistedWorkspace,
  createWorkspace as createPersistedWorkspace,
  updateWorkspace as updatePersistedWorkspace,
} from "../../generated/auth-service-client";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { useTranslation, type TranslationKey } from "../../i18n";

export function WorkspaceLifecycleSection() {
  const { t } = useTranslation();
  const {
    addWorkspace,
    removeWorkspace,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    updateWorkspace,
    workspaces,
  } = useWorkspaceContext();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);
  const [name, setName] = useState(workspace?.name ?? "");
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const run = async (action: () => Promise<void>, fallback: TranslationKey) => {
    setError(null);
    setIsSaving(true);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t(fallback));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <div className="settings-card">
        <Stack gap="sm">
          <div>
            <h3>{t("ui.settings.workspaceListTitle")}</h3>
            <p className="muted">{t("ui.settings.workspaceListDescription")}</p>
          </div>
          <Group gap="xs">
            {workspaces.map((item) => (
              <Button
                key={item.id}
                aria-pressed={item.id === selectedWorkspaceId}
                variant={item.id === selectedWorkspaceId ? "filled" : "light"}
                onClick={() => setSelectedWorkspaceId(item.id)}
              >
                {item.name}
              </Button>
            ))}
          </Group>
          <Group align="end" grow>
            <TextInput
              label={t("ui.settings.newWorkspaceName")}
              value={newWorkspaceName}
              onChange={(event) =>
                setNewWorkspaceName(event.currentTarget.value)
              }
            />
            <Button
              disabled={!newWorkspaceName.trim()}
              loading={isSaving}
              onClick={() =>
                void run(async () => {
                  addWorkspace(
                    await createPersistedWorkspace(newWorkspaceName.trim()),
                  );
                  setNewWorkspaceName("");
                }, "ui.settings.createError")
              }
            >
              {t("ui.settings.createWorkspace")}
            </Button>
          </Group>
        </Stack>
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
              <Group justify="space-between">
                <Button
                  disabled={!name.trim() || name.trim() === workspace.name}
                  loading={isSaving}
                  onClick={() =>
                    void run(
                      async () =>
                        updateWorkspace(
                          await updatePersistedWorkspace(
                            workspace.id,
                            name.trim(),
                          ),
                        ),
                      "ui.settings.renameError",
                    )
                  }
                >
                  {t("ui.settings.saveWorkspaceName")}
                </Button>
                <Button
                  color="red"
                  loading={isSaving}
                  variant="light"
                  onClick={() =>
                    void run(async () => {
                      await archivePersistedWorkspace(workspace.id);
                      removeWorkspace(workspace.id);
                    }, "ui.settings.archiveError")
                  }
                >
                  {t("ui.settings.archiveWorkspace")}
                </Button>
              </Group>
            </>
          ) : (
            <Alert color="yellow">{t("ui.settings.noWorkspaceSelected")}</Alert>
          )}
        </Stack>
      </div>
    </>
  );
}
