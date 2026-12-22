import { Button } from "@mantine/core";
import { useTranslation } from "../../../i18n";
import type { EnvironmentPromptDraft } from "../../RunSetupPage/runEnvironment";
import { HelpLabel } from "../../HelpTooltip/HelpTooltip";
import { SystemCard } from "../environment-list/SystemCard";
import { systemGroups } from "../environment-list/environmentSystemGroups";
import type { SystemRecord } from "../../../system-records/systems";

export interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  /** Undefined edits the shared list; a System id edits that System's own list. */
  systemId?: string;
  systems: SystemRecord[];
  onCreateEnvironment: (systemId?: string) => void;

  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onSystemRename: (systemId: string, nextName: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}
export function EnvironmentEditor({
  environments,
  error,
  loading,
  selectedId,
  systemId,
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
            selectedId={selectedId}
            onCreateEnvironment={onCreateEnvironment}
            onRemove={onRemove}
            onSelect={onSelect}
            onSystemRename={onSystemRename}
            onUpdate={onUpdate}
          />
        ))}
        {environments.length === 0 ? (
          <Button onClick={() => onCreateEnvironment(systemId)}>
            {t("wf.settings.addEnvironment")}
          </Button>
        ) : null}
      </div>
    </section>
  );
}
