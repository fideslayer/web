import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { EnvironmentRef } from "../../api";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { SystemCard } from "./SystemCard";
import { systemGroups } from "./environmentSystemGroups";
import type { SystemRecord } from "../../systems";

interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedEnvironment: EnvironmentRef | null;
  systemId?: string;
  systemName?: string;
  systems: SystemRecord[];
  onCreateEnvironment: (systemId: string, systemName: string) => void;

  onRemove: (reference: EnvironmentRef) => void;
  onSelect: (reference: EnvironmentRef) => void;
  onSystemRename: (systemId: string, nextName: string) => void;
  onUpdate: (
    reference: EnvironmentRef,
    patch: Partial<EnvironmentPromptDraft>,
  ) => void;
}
export function EnvironmentEditor({
  environments,
  error,
  loading,
  selectedEnvironment,
  systemId,
  systemName,
  systems,
  onCreateEnvironment,

  onRemove,
  onSelect,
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
        {systemGroups(
          environments,
          new Map(systems.map((system) => [system.id, system.name])),
        ).map((group) => (
          <SystemCard
            environments={environments}
            group={group}
            key={group.systemId}
            selectedEnvironment={selectedEnvironment}
            onCreateEnvironment={onCreateEnvironment}
            onRemove={onRemove}
            onSelect={onSelect}
            onSystemRename={onSystemRename}
            onUpdate={onUpdate}
          />
        ))}
        {systemId && systemName && environments.length === 0 ? (
          <Button onClick={() => onCreateEnvironment(systemId, systemName)}>
            {t("wf.settings.addEnvironment")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
