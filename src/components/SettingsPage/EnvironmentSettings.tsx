import { EnvironmentSaveBar } from "./environmentSettingsView";
import { EnvironmentManagementEditor } from "./EnvironmentManagementEditor";
import { EnvironmentEditor } from "./environmentSettingsEditor";
import { EnvironmentSummary } from "./environmentSettingsSummary";
import { EnvironmentRunImpact } from "./environmentRunImpact";
import { EnvironmentCreateModal } from "./EnvironmentCreateModal";
import { EnvironmentSettingsResourceState } from "./EnvironmentSettingsResourceState";

import "./system-settings.css";
import { environmentSettingsResourceState } from "./environment-settings-resource-state";
import { useEnvironmentSettingsState } from "./useEnvironmentSettingsState";
import type { EnvironmentSettingsProps } from "./useEnvironmentSettingsState";

export function EnvironmentSettings({
  flowCreationPath,
  managementOnly = false,
  systemId,
  systemName,
  ...props
}: EnvironmentSettingsProps & {
  flowCreationPath?: string;
  managementOnly?: boolean;
  systemId?: string;
  systemName?: string;
} = {}) {
  const Editor = managementOnly
    ? EnvironmentManagementEditor
    : EnvironmentEditor;
  const settings = useEnvironmentSettingsState(props);
  const resourceState = environmentSettingsResourceState(
    settings.loading,
    settings.resourceUnavailable,
  );
  const scopedEnvironments = systemId
    ? settings.state.environments.filter(
        (environment) => environment.systemId === systemId,
      )
    : settings.state.environments;
  const selected =
    scopedEnvironments.find(
      (environment) => environment.id === settings.selected?.id,
    ) ?? scopedEnvironments[0];
  const completeCount = scopedEnvironments.filter(
    (environment) => environment.name.trim() && environment.prompt.trim(),
  ).length;
  const {
    createDraft,
    createError,
    createModalOpen,
    error,
    loading,
    saved,
    saving,
  } = settings;

  if (resourceState !== "ready") {
    return (
      <EnvironmentSettingsResourceState
        isRetrying={settings.retryingResource}
        state={resourceState}
        onRetry={settings.retryResource}
      />
    );
  }

  return (
    <div className="environment-settings-shell">
      {!managementOnly ? (
        <EnvironmentSummary
          completeCount={completeCount}
          environments={scopedEnvironments}
          selected={selected}
        />
      ) : null}
      <div
        className={
          managementOnly
            ? "environment-management-only"
            : "environment-management-layout"
        }
      >
        <Editor
          environments={scopedEnvironments}
          error={error}
          loading={loading}
          selectedId={selected?.id}
          systemId={systemId}
          systemName={systemName}
          systems={settings.systems}
          onCreateEnvironment={settings.openCreateModal}

          onRemove={settings.remove}
          onSelect={settings.select}
          onSystemRename={settings.renameSystem}
          onUpdate={settings.update}
        />
        {!managementOnly ? (
          <EnvironmentRunImpact
            flowCreationPath={flowCreationPath}
            selected={selected}
          />
        ) : null}
      </div>
      {createModalOpen ? (
        <EnvironmentCreateModal
          createDraft={createDraft}
          createError={createError}
          fixedSystemName={createDraft.systemName}
          onClose={settings.closeCreateModal}
          onCreate={settings.createEnvironment}
          onDraftChange={settings.setCreateDraft}
        />
      ) : null}

      <EnvironmentSaveBar
        managementOnly={managementOnly}
        loading={loading}
        saved={saved}
        saving={saving}
        onReset={settings.reset}
        onSave={settings.save}
      />
    </div>
  );
}
