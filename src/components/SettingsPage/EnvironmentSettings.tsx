import { EnvironmentSaveBar } from "./environment-editor/environmentSettingsView";
import { EnvironmentManagementEditor } from "./environment-editor/EnvironmentManagementEditor";
import { EnvironmentEditor } from "./environment-editor/environmentSettingsEditor";
import { EnvironmentSummary } from "./environment-panels/environmentSettingsSummary";
import { EnvironmentRunImpact } from "./environment-panels/environmentRunImpact";
import { EnvironmentCreateModal } from "./environment-panels/EnvironmentCreateModal";
import { EnvironmentSettingsResourceState } from "./resource-state/EnvironmentSettingsResourceState";

import "./system-settings-styles/system-settings.css";
import { environmentSettingsResourceState } from "./resource-state/environment-settings-resource-state";
import { useEnvironmentSettingsState } from "./environment-draft-state/useEnvironmentSettingsState";
import type { EnvironmentSettingsProps } from "./environment-draft-state/useEnvironmentSettingsState";

/** Edits the shared list when `systemId` is absent, else that System's own list. */
export function EnvironmentSettings({
  flowCreationPath,
  managementOnly = false,
  systemId,
  ...props
}: EnvironmentSettingsProps & {
  flowCreationPath?: string;
  managementOnly?: boolean;
} = {}) {
  const settings = useEnvironmentSettingsState({ ...props, systemId });
  const resourceState = environmentSettingsResourceState(
    settings.loading,
    settings.resourceUnavailable,
  );
  const scopedEnvironments = settings.state.environments.filter(
    (environment) => (environment.systemId ?? undefined) === systemId,
  );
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
        {managementOnly ? (
          <EnvironmentManagementEditor
            environments={scopedEnvironments}
            error={error}
            loading={loading}
            selectedId={selected?.id}
            systemId={systemId}
            onCreateEnvironment={settings.openCreateModal}
            onRemove={settings.remove}
            onSelect={settings.select}
            onUpdate={settings.update}
          />
        ) : (
          <EnvironmentEditor
            environments={scopedEnvironments}
            error={error}
            loading={loading}
            selectedId={selected?.id}
            systemId={systemId}
            systems={settings.systems}
            onCreateEnvironment={settings.openCreateModal}
            onRemove={settings.remove}
            onSelect={settings.select}
            onSystemRename={settings.renameSystem}
            onUpdate={settings.update}
          />
        )}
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
