import { Alert, Button, Group, Stack, TextInput } from "@mantine/core";
import { useState } from "react";
import { useSetRegistryUrlMutation } from "../../../app/queries/workspaces/useSetRegistryUrlMutation";
import { useWorkspaceContext } from "../../../auth/workspace-context";
import { useTranslation } from "../../../i18n";
import { parseRegistryUrl } from "./registry-url";

export function RegistryUrlSection() {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);
  if (!workspace) return null;
  // Keyed by workspace, so the field shows the selected workspace's URL.
  return <RegistryUrlForm key={workspace.id} workspace={workspace} />;
}

type RegistryUrlFormProps = {
  workspace: { id: string; registry_url?: string | null };
};

function RegistryUrlForm({ workspace }: RegistryUrlFormProps) {
  const { t } = useTranslation();
  const setRegistryUrl = useSetRegistryUrlMutation();
  const currentUrl = workspace.registry_url ?? null;
  const [value, setValue] = useState(currentUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const parsed = parseRegistryUrl(value);
  const isUnchanged = parsed === currentUrl;

  const save = async () => {
    if (parsed === undefined) {
      setError(t("ui.settings.registryUrlInvalid"));
      return;
    }
    setError(null);
    try {
      await setRegistryUrl.mutateAsync({
        workspaceId: workspace.id,
        registryUrl: parsed,
      });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : t("ui.settings.registryUrlError"),
      );
    }
  };

  return (
    <div className="settings-card">
      <Stack gap="sm">
        <div>
          <h3>{t("ui.settings.registryTitle")}</h3>
          <p className="muted">{t("ui.settings.registryDescription")}</p>
        </div>
        <TextInput
          label={t("ui.settings.registryUrlLabel")}
          placeholder={t("ui.settings.registryUrlPlaceholder")}
          description={
            currentUrl ? undefined : t("ui.settings.registryUrlHosted")
          }
          error={error}
          value={value}
          onChange={(event) => {
            setValue(event.currentTarget.value);
            setError(null);
          }}
        />
        {error ? <Alert color="red">{error}</Alert> : null}
        <Group justify="flex-end">
          <Button
            disabled={isUnchanged}
            loading={setRegistryUrl.isPending}
            onClick={() => void save()}
          >
            {t("ui.settings.saveRegistryUrl")}
          </Button>
        </Group>
      </Stack>
    </div>
  );
}
