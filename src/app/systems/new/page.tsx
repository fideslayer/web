import { Alert, Button, Group, Select, Text, TextInput } from "@mantine/core";
import { useState } from "react";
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
          <Alert color="red" role="alert">
            {error}
          </Alert>
        ) : null}
        <TextInput
          autoFocus
          label={t("wf.settings.systemName")}
          placeholder={t("wf.settings.marketingWebsite")}
          required
          value={draft.systemName}
          onChange={(event) => {
            setDraft({ systemName: event.target.value });
          }}
        />
        <Select
          data={workspaceIds}
          disabled={workspacesLoading || workspaceIds.length === 0}
          label={t("wf.settings.workspace")}
          value={selectedWorkspaceId}
          onChange={(workspaceId) => {
            if (workspaceId) setSelectedWorkspaceId(workspaceId);
          }}
        />
        {workspacesLoading ? (
          <Text c="dimmed" size="sm">
            {t("wf.settings.loadingWorkspaces")}
          </Text>
        ) : null}
        {!workspacesLoading && workspaceIds.length === 0 ? (
          <Alert color="red" role="alert">
            {t("wf.settings.workspaceClaimRequired")}
          </Alert>
        ) : null}
        <Text c="dimmed" size="sm">
          {t("wf.settings.noEnvironments")}
        </Text>
        <Group justify="flex-end">
          <Button component={Link} to={APP_PATHS.home} variant="default">
            {t("wf.settings.cancel")}
          </Button>
          <Button
            disabled={workspacesLoading || !selectedWorkspaceId}
            type="submit"
          >
            {t("wf.settings.createSystem")}
          </Button>
        </Group>
      </form>
    </section>
  );
}
