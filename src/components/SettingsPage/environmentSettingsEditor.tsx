import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { SystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { SystemCard } from "./SystemCard";
import { systemGroups } from "./environmentSystemGroups";

interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  systemName?: string;
  onCreateEnvironment: (systemName: string) => void;

  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onSystemPolicyChange: (
    systemName: string,
    policy: SystemAccessPolicy,
  ) => void;
  onSystemRename: (systemName: string, nextName: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}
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
