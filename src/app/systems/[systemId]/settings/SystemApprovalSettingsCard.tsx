import { Alert, Button, Group, Radio, Stack } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "../../../../i18n";
import type { SystemApprovalScope, SystemRecord } from "../../../../systems";
import { useUpdateSystemApprovalScopeMutation } from "../../../queries/workspaceData";
import {
  isSystemApprovalScope,
  systemApprovalScope,
} from "./systemApprovalScope";

type SystemApprovalSettingsCardProps = {
  system: SystemRecord;
};

const APPROVAL_SCOPE_OPTIONS = [
  { labelKey: "ui.system.approvalHeadCommitOption", value: "head_commit" },
  { labelKey: "ui.system.approvalPullRequestOption", value: "pull_request" },
] as const;

export function SystemApprovalSettingsCard({
  system,
}: SystemApprovalSettingsCardProps) {
  const { t } = useTranslation();
  const updateApprovalScope = useUpdateSystemApprovalScopeMutation();
  const savedScope = systemApprovalScope(system);
  const [scopeDraft, setScopeDraft] = useState<SystemApprovalScope>(savedScope);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [approvalSaved, setApprovalSaved] = useState(false);
  const isSaving = updateApprovalScope.isPending;
  const canSave = scopeDraft !== savedScope && !isSaving;

  useEffect(() => {
    setScopeDraft(savedScope);
  }, [system.id, savedScope]);

  async function saveApprovalScope() {
    if (!canSave) return;
    setSaveError(null);
    setApprovalSaved(false);
    try {
      await updateApprovalScope.mutateAsync({
        systemId: system.id,
        name: system.name,
        approvalScope: scopeDraft,
      });
      setApprovalSaved(true);
    } catch (cause) {
      setSaveError(
        cause instanceof Error
          ? cause.message
          : t("ui.system.approvalScopeError"),
      );
    }
  }

  return (
    <form
      aria-labelledby="system-approval-title"
      className="settings-card"
      onSubmit={(event) => {
        event.preventDefault();
        void saveApprovalScope();
      }}
    >
      <Stack gap="sm">
        <div>
          <h3 id="system-approval-title">{t("ui.system.approvalTitle")}</h3>
          <p className="muted">{t("ui.system.approvalDescription")}</p>
        </div>
        <Radio.Group
          label={t("ui.system.approvalScopeLabel")}
          onChange={(value) => {
            if (!isSystemApprovalScope(value)) return;
            setScopeDraft(value);
            setSaveError(null);
            setApprovalSaved(false);
          }}
          value={scopeDraft}
        >
          <Stack gap="xs" mt="xs">
            {APPROVAL_SCOPE_OPTIONS.map((option) => (
              <Radio
                disabled={isSaving}
                key={option.value}
                label={t(option.labelKey)}
                value={option.value}
              />
            ))}
          </Stack>
        </Radio.Group>
        {saveError ? <Alert color="red">{saveError}</Alert> : null}
        {approvalSaved ? (
          <Alert color="green" role="status">
            {t("ui.system.approvalScopeSaved")}
          </Alert>
        ) : null}
        <Group justify="flex-end">
          <Button disabled={!canSave} loading={isSaving} type="submit">
            {t("ui.system.saveApprovalScope")}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
