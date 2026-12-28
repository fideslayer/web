import { Alert, Button, Group, Stack, TextInput } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "../../../../../i18n";
import { useRenameSystemMutation } from "../../../../queries/workspaceData";
import type { SystemRecord } from "../../../../../system-records/systems";

type SystemIdentitySettingsCardProps = {
  isLoading: boolean;
  system: SystemRecord | undefined;
};

export function SystemIdentitySettingsCard({
  isLoading,
  system,
}: SystemIdentitySettingsCardProps) {
  const { t } = useTranslation();
  const renameSystem = useRenameSystemMutation();
  const [nameDraft, setNameDraft] = useState("");
  const [renameError, setRenameError] = useState<string | null>(null);
  const [renameSaved, setRenameSaved] = useState(false);
  const canSaveName = Boolean(
    system &&
    nameDraft.trim() &&
    nameDraft.trim() !== system.name &&
    !renameSystem.isPending,
  );

  useEffect(() => {
    setNameDraft(system?.name ?? "");
  }, [system?.id, system?.name]);

  async function saveSystemName() {
    if (!system || !canSaveName) return;
    setRenameError(null);
    setRenameSaved(false);
    try {
      await renameSystem.mutateAsync({
        systemId: system.id,
        name: nameDraft.trim(),
      });
      setRenameSaved(true);
    } catch (cause) {
      setRenameError(
        cause instanceof Error ? cause.message : t("ui.system.renameError"),
      );
    }
  }

  return (
    <form
      className="settings-card"
      onSubmit={(event) => {
        event.preventDefault();
        void saveSystemName();
      }}
    >
      <Stack gap="sm">
        <div>
          <h3>{t("ui.system.identityTitle")}</h3>
          <p className="muted">{t("ui.system.identityDescription")}</p>
        </div>
        <TextInput
          disabled={!system || isLoading}
          label={t("ui.system.nameLabel")}
          onChange={(event) => {
            setNameDraft(event.currentTarget.value);
            setRenameError(null);
            setRenameSaved(false);
          }}
          value={nameDraft}
        />
        {renameError ? <Alert color="red">{renameError}</Alert> : null}
        {renameSaved ? (
          <Alert color="green" role="status">
            {t("ui.system.renameSaved")}
          </Alert>
        ) : null}
        <Group justify="flex-end">
          <Button
            disabled={!canSaveName}
            loading={renameSystem.isPending}
            type="submit"
          >
            {t("ui.system.saveName")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
