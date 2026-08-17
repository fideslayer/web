import { EnvironmentSaveBar } from "./environmentSettingsView";
import { EnvironmentEditor } from "./environmentSettingsEditor";
import { EnvironmentSummary } from "./environmentSettingsSummary";
import { EnvironmentRunImpact } from "./environmentRunImpact";
import { EnvironmentCreateModal } from "./EnvironmentCreateModal";
import "./system-settings.css";
import { useEnvironmentSettingsState } from "./useEnvironmentSettingsState";
import type { EnvironmentSettingsProps } from "./useEnvironmentSettingsState";

export function EnvironmentSettings(props: EnvironmentSettingsProps = {}) {
  const settings = useEnvironmentSettingsState(props);
  const completeCount = settings.state.environments.filter(
    (environment) => environment.name.trim() && environment.prompt.trim(),
  ).length;
  return (
    <div className="environment-settings-shell">
      <EnvironmentSummary
        completeCount={completeCount}
        environments={settings.state.environments}
        selected={settings.selected}
      />
      <div className="environment-management-layout">
        <EnvironmentEditor
          environments={settings.state.environments}
          error={settings.error}
          loading={settings.loading}
          selectedId={settings.selected?.id}
          onCreateEnvironment={settings.openCreateModal}
          onRemove={settings.remove}
          onSelect={settings.select}
          onUpdate={settings.update}
        />
        <EnvironmentRunImpact selected={settings.selected} />
      </div>
      {settings.createModalOpen ? (
        <EnvironmentCreateModal
          createDraft={settings.createDraft}
          createError={settings.createError}
          onClose={settings.closeCreateModal}
          onCreate={settings.createEnvironment}
          onDraftChange={settings.setCreateDraft}
        />
      ) : null}
      <EnvironmentSaveBar
        loading={settings.loading}
        saved={settings.saved}
        saving={settings.saving}
        onReset={settings.reset}
        onSave={settings.save}
      />
    </div>
  );
}
