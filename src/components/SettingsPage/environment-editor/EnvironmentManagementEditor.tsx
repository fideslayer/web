import { Button } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import { EnvironmentRow } from "../environment-list/EnvironmentRow";
import type { EnvironmentEditorProps } from "./environmentSettingsEditor";

type ManagementEditorProps = Omit<
  EnvironmentEditorProps,
  "systems" | "onSystemRename"
>;

export function EnvironmentManagementEditor({
  environments,
  error,
  loading,
  selectedId,
  systemId,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onUpdate,
}: ManagementEditorProps) {
  const { t } = useTranslation();
  return (
    <section className="settings-card environment-settings">
      <p className="eyebrow">
        {systemId ? t("ui.env.systemList") : t("ui.env.sharedList")}
      </p>
      {systemId && environments.length === 0 ? (
        <p className="muted">{t("ui.env.usingShared")}</p>
      ) : null}
      <Button onClick={() => onCreateEnvironment(systemId)}>
        {t("wf.settings.addEnvironment")}
      </Button>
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
