import { Alert, Button, Group, Stack, TextInput, Tooltip } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { APP_PATHS } from "../../../app/paths";
import { useArchiveWorkspaceMutation } from "../../../app/queries/workspaces/useArchiveWorkspaceMutation";
import { useUpdateWorkspaceMutation } from "../../../app/queries/workspaces/useUpdateWorkspaceMutation";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { workspaceUrlSegment } from "../../../auth/workspace/workspace-url";
import { useTranslation, type TranslationKey } from "../../../i18n";

export function WorkspaceLifecycleSection() {
  const { t } = useTranslation();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const router = useRouter();
  // The URL names the workspace, so every change goes through the URL.
  const openSettings = (workspaceName: string) => {
    const slug = workspaceUrlSegment(workspaceName);
    // An empty slug would build "//settings", an off-site link.
    router.push(slug ? APP_PATHS.settings(slug) : APP_PATHS.home);
  };
  const updateWorkspace = useUpdateWorkspaceMutation();
  const archiveWorkspace = useArchiveWorkspaceMutation();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);
  const isOnlyWorkspace = workspaces.length === 1;
  const [name, setName] = useState(workspace?.name ?? "");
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
                onClick={() => openSettings(item.name)}
              >
                {item.name}
              </Button>
            ))}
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
                    void run(async () => {
                      const renamed = await updateWorkspace.mutateAsync({
                        workspaceId: workspace.id,
                        name: name.trim(),
                      });
                      openSettings(renamed.name);
                    }, "ui.settings.renameError")
                  }
                >
                  {t("ui.settings.saveWorkspaceName")}
                </Button>
                <Tooltip
                  disabled={!isOnlyWorkspace}
                  label={t("ui.settings.cannotArchiveOnlyWorkspace")}
                >
                  <span>
                    <Button
                      color="red"
                      disabled={isOnlyWorkspace}
                      loading={isSaving}
                      variant="light"
                      onClick={() =>
                        void run(async () => {
                          await archiveWorkspace.mutateAsync(workspace.id);
                          const next = workspaces.find(
                            ({ id }) => id !== workspace.id,
                          );
                          if (next) openSettings(next.name);
                        }, "ui.settings.archiveError")
                      }
                    >
                      {t("ui.settings.archiveWorkspace")}
                    </Button>
                  </span>
                </Tooltip>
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
