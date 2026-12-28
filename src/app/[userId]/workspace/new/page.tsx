import { Alert, Button, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { APP_PATHS } from "../../../paths";
import { useCreateWorkspaceMutation } from "../../../queries/workspaces/useCreateWorkspaceMutation";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { workspaceUrlSegment } from "../../../../auth/workspace/workspace-url";
import { useTranslation } from "../../../../i18n";
import "../../../../components/SettingsPage/settings-page-styles/settings-page.css";

export function NewWorkspacePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setSelectedWorkspaceId } = useWorkspaceContext();
  const createWorkspace = useCreateWorkspaceMutation();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setError(null);
    try {
      const workspace = await createWorkspace.mutateAsync(name.trim());
      setSelectedWorkspaceId(workspace.id);
      // An empty slug (a name with no Latin letters or digits) would build "//settings".
      const slug = workspaceUrlSegment(workspace.name);
      void router.push(slug ? APP_PATHS.settings(slug) : APP_PATHS.home);
    } catch (error_) {
      setError(
        error_ instanceof Error ? error_.message : t("ui.settings.createError"),
      );
    }
  }

  return (
    <section className="settings-page" aria-labelledby="new-workspace-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.settings.createWorkspacePageEyebrow")}</p>
        <h2 id="new-workspace-title">
          {t("ui.settings.createWorkspacePageTitle")}
        </h2>
        <p className="muted">
          {t("ui.settings.createWorkspacePageDescription")}
        </p>
      </div>
      <div className="settings-card">
        <Stack gap="sm">
          <TextInput
            label={t("ui.settings.newWorkspaceName")}
            required
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
          />
          {error ? <Alert color="red">{error}</Alert> : null}
          <Button
            disabled={!name.trim()}
            loading={createWorkspace.isPending}
            onClick={() => {
              void create();
            }}
          >
            {t("ui.settings.createWorkspace")}
          </Button>
        </Stack>
      </div>
    </section>
  );
}
