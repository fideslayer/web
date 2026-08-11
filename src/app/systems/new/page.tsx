import { Alert, Button, Group, Select, Text, TextInput } from "@mantine/core";
import { Badge, Paper, Stack, Title } from "@mantine/core";
import { ArrowRight, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { SystemCreationSuccess } from "./SystemCreationSuccess";
import "./page.css";

export function NewSystemPage() {
  const { createSystem } = useAppState();
  const {
    isLoading: workspacesLoading,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaceIds,
  } = useWorkspaceContext();
  const { t } = useTranslation();
  const [draft, setDraft] = useState({ systemName: "" });
  const [createdSystemId, setCreatedSystemId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const systemId = await createSystem(draft);
      setCreatedSystemId(systemId);
    } catch (error_) {
      const detail = error_ instanceof Error ? error_.message : String(error_);
      setError(`${t("wf.settings.ownerGrantFailed")}: ${detail}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (createdSystemId) {
    return <SystemCreationSuccess systemId={createdSystemId} />;
  }

  return (
    <section className="new-system-page" aria-labelledby="new-system-title">
      <Stack className="new-system-page__intro" gap="xs">
        <Group gap="xs">
          <Badge
            color="dark"
            leftSection={<Sparkles aria-hidden="true" size={12} />}
            variant="light"
          >
            {t("wf.settings.newSystem")}
          </Badge>
        </Group>
        <Title id="new-system-title" order={2}>
          {t("wf.settings.createSystem")}
        </Title>
        <Text className="new-system-page__description" maw={640}>
          {t("ui.systemsOverview.description")}
        </Text>
      </Stack>

      <Paper className="new-system-page__card" p="xl" radius="lg" withBorder>
        <form onSubmit={(event) => void submit(event)}>
          <Stack gap="lg">
            {error ? (
              <Alert
                color="red"
                role="alert"
                title={t("wf.settings.ownerGrantFailed")}
              >
                {error}
              </Alert>
            ) : null}
            <TextInput
              autoFocus
              data-autofocus
              label={t("wf.settings.systemName")}
              placeholder={t("wf.settings.marketingWebsite")}
              required
              size="md"
              value={draft.systemName}
              onChange={(event) =>
                setDraft({ systemName: event.currentTarget.value })
              }
            />
            <Select
              data={workspaceIds}
              description={t("wf.settings.noEnvironments")}
              disabled={workspacesLoading || workspaceIds.length === 0}
              label={t("wf.settings.workspace")}
              required
              size="md"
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
            <Group className="new-system-page__actions" justify="space-between">
              <Button component={Link} to={APP_PATHS.home} variant="subtle">
                {t("wf.settings.cancel")}
              </Button>
              <Button
                disabled={workspacesLoading || !selectedWorkspaceId}
                loading={isSubmitting}
                rightSection={<ArrowRight aria-hidden="true" size={16} />}
                type="submit"
              >
                {t("wf.settings.createSystem")}
              </Button>
            </Group>
          </Stack>
        </form>
      </Paper>
    </section>
  );
}
