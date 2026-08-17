import { Button } from "@mantine/core";
import { useTranslation } from "../../i18n";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { EnvironmentRow } from "./EnvironmentRow";

interface EnvironmentEditorProps {
  environments: EnvironmentPromptDraft[];
  error: string | null;
  loading: boolean;
  selectedId: string | undefined;
  onCreateEnvironment: () => void;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function EnvironmentEditor({
  environments,
  error,
  loading,
  selectedId,
  onCreateEnvironment,
  onRemove,
  onSelect,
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
            <HelpLabel help="A flat library maps each environment key to the prompt sent with a Run.">
              {t("ui.env.library")}
            </HelpLabel>
          </h3>
          <p className="muted">{t("ui.env.libraryDescription")}</p>
        </div>
        <Button onClick={onCreateEnvironment}>
          {t("wf.settings.addEnvironment")}
        </Button>
      </div>
      {loading ? <p className="muted">{t("ui.env.loading")}</p> : null}
      {error ? (
        <p className="settings-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="environment-map-editor">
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
