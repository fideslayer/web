import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { EnvironmentRow } from "./EnvironmentRow";
import type { EnvironmentEditorProps } from "./environmentSettingsEditor";

export function EnvironmentManagementEditor({
  environments,
  error,
  loading,
  selectedId,
  systemId,
  systemName,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentEditorProps) {
  const { t } = useTranslation();
  return (
    <section className="settings-card environment-settings">
      {systemId && systemName ? (
        <Button onClick={() => onCreateEnvironment(systemId, systemName)}>
          {t("wf.settings.addEnvironment")}
        </Button>
      ) : null}
      {loading ? <p className="muted">{t("ui.env.loading")}</p> : null}
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="system-environment-list">
        {environments.map((environment, index) => (
          <EnvironmentRow
            environment={environment}
            index={index}
            isSelected={environment.id === selectedId}
            key={environment.id}
            removeDisabled={environments.length === 1}
            onRemove={onRemove}
            onSelect={onSelect}
            onUpdate={onUpdate}
          />
        ))}
      </div>
    </section>
  );
}
