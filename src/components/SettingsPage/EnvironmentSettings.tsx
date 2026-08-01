import {
  EnvironmentEditor,
  EnvironmentRunImpact,
  EnvironmentSaveBar,
  EnvironmentSummary,
} from "./environmentSettingsView";
import { EnvironmentCreateModal } from "./EnvironmentCreateModal";
import { SystemCreateModal } from "./SystemCreateModal";
import "./system-settings.css";
import { useEnvironmentSettingsState } from "./useEnvironmentSettingsState";
import type { EnvironmentSettingsProps } from "./useEnvironmentSettingsState";

export function EnvironmentSettings(props: EnvironmentSettingsProps = {}) {
  const settings = useEnvironmentSettingsState(props);
  const {
    completeCount,
    createDraft,
    createError,
    createModalOpen,
    error,
    loading,
    saved,
    saving,
    selected,
    state,
    systemCreateError,
    systemCreateOpen,
    systemDraft,
  } = settings;

  return (
    <div className="environment-settings-shell">
      <EnvironmentSummary completeCount={completeCount} environments={state.environments} selected={selected} />
      <div className="environment-management-layout">
        <EnvironmentEditor
          environments={state.environments}
          error={error}
          loading={loading}
          selectedId={selected?.id}
          onCreateEnvironment={settings.openCreateModal}
          onCreateSystem={settings.openSystemCreateModal}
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
      {systemCreateOpen ? (
        <SystemCreateModal
          createDraft={systemDraft}
          createError={systemCreateError}
          onClose={settings.closeSystemCreateModal}
          onCreate={settings.createSystem}
          onDraftChange={settings.setSystemDraft}
        />
      ) : null}
      <EnvironmentSaveBar loading={loading} saved={saved} saving={saving} onReset={settings.reset} onSave={settings.save} />
    </div>
  );
}
