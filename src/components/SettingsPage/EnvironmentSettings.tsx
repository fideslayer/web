import {
  EnvironmentEditor,
  EnvironmentRunImpact,
  EnvironmentSaveBar,
  EnvironmentSummary,
} from "./environmentSettingsView";
import { EnvironmentCreateModal } from "./EnvironmentCreateModal";

import "./system-settings.css";
import { useEnvironmentSettingsState } from "./useEnvironmentSettingsState";
import type { EnvironmentSettingsProps } from "./useEnvironmentSettingsState";

export function EnvironmentSettings({
  systemName,
  ...props
}: EnvironmentSettingsProps & { systemName?: string } = {}) {
  const settings = useEnvironmentSettingsState(props);
  const scopedEnvironments = systemName
    ? settings.state.environments.filter(
        (environment) => environment.systemName?.trim() === systemName,
      )
    : settings.state.environments;
  const selected =
    scopedEnvironments.find(
      (environment) => environment.id === settings.selected?.id,
    ) ?? scopedEnvironments[0];
  const completeCount = scopedEnvironments.filter(
    (environment) =>
      environment.name.trim() && environment.initialPrompt.trim(),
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

  return (
    <div className="environment-settings-shell">
      <EnvironmentSummary
        completeCount={completeCount}
        environments={scopedEnvironments}
        selected={selected}
      />
      <div className="environment-management-layout">
        <EnvironmentEditor
          environments={scopedEnvironments}
          error={error}
          loading={loading}
          selectedId={selected?.id}
          systemName={systemName}
          onCreateEnvironment={settings.openCreateModal}

          onRemove={settings.remove}
          onSelect={settings.select}
          onSystemPolicyChange={settings.updateSystemPolicy}
          onSystemRename={settings.renameSystem}
          onUpdate={settings.update}
        />
        <EnvironmentRunImpact selected={selected} />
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
        loading={loading}
        saved={saved}
        saving={saving}
        onReset={settings.reset}
        onSave={settings.save}
      />
    </div>
  );
}
