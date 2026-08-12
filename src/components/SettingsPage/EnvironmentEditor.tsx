import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { systemGroups } from "./environmentSystemGroups";
import type { EnvironmentEditorProps } from "./environmentSettingsTypes";
import { SystemCard } from "./SystemCard";

export function EnvironmentEditor({
  environments,
  error,
  loading,
  selectedId,
  systemName,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onSystemPolicyChange,
  onSystemRename,
  onUpdate,
}: EnvironmentEditorProps) {
  const { t } = useTranslation();
  return (
    <section
      className="settings-card environment-settings"
      aria-labelledby="environment-editor-title"
    >
      <div className="environment-card-heading">
        <div>
          <p className="eyebrow">{t("ui.env.library")}</p>
          <h3 id="environment-editor-title">
            <HelpLabel help={t("ui.env.systemsTitle")}>
              {t("ui.env.systemsTitle")}
            </HelpLabel>
          </h3>
          <p className="muted">{t("ui.env.libraryDescription")}</p>
        </div>
      </div>
      {loading ? <p className="muted">{t("ui.env.loading")}</p> : null}
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="environment-map-editor">
        {systemGroups(environments).map((group) => (
          <SystemCard
            environments={environments}
            group={group}
            key={group.systemName}
            selectedId={selectedId}
            onCreateEnvironment={onCreateEnvironment}
            onRemove={onRemove}
            onSelect={onSelect}
            onSystemPolicyChange={onSystemPolicyChange}
            onSystemRename={onSystemRename}
            onUpdate={onUpdate}
          />
        ))}
        {systemName && environments.length === 0 ? (
          <Button onClick={() => onCreateEnvironment(systemName)}>
            {t("wf.settings.addEnvironment")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
