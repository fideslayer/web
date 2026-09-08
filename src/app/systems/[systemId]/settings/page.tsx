import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { useWorkspaceContext } from "../../../../auth/workspace-context";
import { EnvironmentSettings } from "../../../../components/SettingsPage/EnvironmentSettings";
import "../../../../components/SettingsPage/settings-page.css";
import { SystemRunModelMap } from "../../../../components/SystemRunModel/SystemRunModelMap";
import { useTranslation } from "../../../../i18n";
import { selectSystem } from "../../../../features/system-navigation/system-navigation-slice";
import { useAppDispatch } from "../../../hooks";
import { APP_PATHS } from "../../../paths";
import { workspaceIdForRoute } from "../../../route-workspace";
import {
  useDeleteSystemMutation,
  useSystemQuery,
} from "../../../queries/workspaceData";

import { SystemAccessSettingsCard } from "./SystemAccessSettingsCard";
import { SystemIdentitySettingsCard } from "./SystemIdentitySettingsCard";

export function SystemSettingsPage() {
  const { t } = useTranslation();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const dispatch = useAppDispatch();
  const { systemId: encodedSystemId, workspaceName } = useParams();
  const systemId = decodeURIComponent(encodedSystemId ?? "");
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });
  const systemQuery = useSystemQuery(systemId);
  const deleteSystem = useDeleteSystemMutation();
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [confirmationName, setConfirmationName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const system = systemQuery.data;
  const systemName = system?.name ?? systemId;
  const canConfirmDeletion = Boolean(
    system && confirmationName === system.name && !deleteSystem.isPending,
  );

  function closeConfirmation() {
    setConfirmationOpen(false);
    setConfirmationName("");
    setError(null);
  }

  async function confirmDeletion() {
    if (!system || !canConfirmDeletion) return;
    setError(null);
    try {
      await deleteSystem.mutateAsync(system.id);
      dispatch(selectSystem(null));
      closeConfirmation();
      window.location.replace(
        workspaceName
          ? `/${encodeURIComponent(workspaceName)}`
          : APP_PATHS.home,
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : t("ui.system.deleteError"),
      );
    }
  }

  return (
    <section className="settings-page" aria-labelledby="system-settings-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.settingsEyebrow")}</p>
        <h2 id="system-settings-title">{t("ui.system.settingsTitle")}</h2>
        <p className="muted">{t("ui.system.settingsDescription")}</p>
      </div>
      <SystemRunModelMap />
      <SystemIdentitySettingsCard
        isLoading={systemQuery.isPending}
        system={system}
      />
      {system ? <SystemAccessSettingsCard systemId={system.id} /> : null}
      <EnvironmentSettings
        flowCreationPath={
          workspaceId
            ? APP_PATHS.newSystemFlow(workspaceId, systemId)
            : undefined
        }
        systemId={systemId}
        systemName={systemName}
      />
      <div className="settings-card settings-danger-card">
        <Stack gap="sm">
          <div>
            <h3>{t("ui.system.deleteTitle")}</h3>
            <p className="muted">{t("ui.system.deleteDescription")}</p>
          </div>
          <Group justify="flex-end">
            <Button color="red" onClick={() => setConfirmationOpen(true)}>
              {t("ui.system.deleteAction")}
            </Button>
          </Group>
        </Stack>
      </div>
      <Modal
        centered
        onClose={closeConfirmation}
        opened={confirmationOpen}
        title={t("ui.system.deleteModalTitle")}
      >
        <Stack gap="md">
          <Text>{t("ui.system.deleteModalDescription")}</Text>
          <Text fw={700}>{systemName}</Text>
          <TextInput
            autoFocus
            label={t("ui.system.deleteConfirmationLabel")}
            onChange={(event) => setConfirmationName(event.currentTarget.value)}
            value={confirmationName}
          />
          {error ? <Alert color="red">{error}</Alert> : null}
          <Group justify="flex-end">
            <Button onClick={closeConfirmation} variant="default">
              {t("wf.settings.cancel")}
            </Button>
            <Button
              color="red"
              disabled={!canConfirmDeletion}
              loading={deleteSystem.isPending}
              onClick={() => void confirmDeletion()}
            >
              {t("ui.system.deleteAction")}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </section>
  );
}
