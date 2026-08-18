import { Button, TextInput } from "@mantine/core";
import { useEffect, useState } from "react";
import type { EnvironmentRef } from "../../api";
import { sameEnvironmentRef } from "../../environmentRef";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { EnvironmentRow } from "./EnvironmentRow";
import { SystemMembersManager } from "./SystemMembersManager";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";

interface SystemCardProps {
  environments: EnvironmentPromptDraft[];
  group: {
    systemId: string;
    systemName: string;
    environments: { environment: EnvironmentPromptDraft; index: number }[];
  };
  selectedEnvironment: EnvironmentRef | null;
  onCreateEnvironment: (systemId: string, systemName: string) => void;
  onRemove: (reference: EnvironmentRef) => void;
  onSelect: (reference: EnvironmentRef) => void;
  onSystemRename: (systemId: string, nextName: string) => void;
  onUpdate: (
    reference: EnvironmentRef,
    patch: Partial<EnvironmentPromptDraft>,
  ) => void;
}

export function SystemCard({
  environments,
  group,
  selectedEnvironment,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onSystemRename,
  onUpdate,
}: SystemCardProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(group.systemName);
  useEffect(() => setName(group.systemName), [group.systemName]);
  return (
    <section className="system-card">
      <div className="system-card-header">
        <div>
          <span className="summary-label">
            <HelpLabel help={t("ui.report.runContext")}>
              {t("wf.setup.system")}
            </HelpLabel>
          </span>
          <strong>{group.systemName}</strong>
          <span className="muted">
            {group.environments.length} {t("ui.env.environments")}
          </span>
        </div>
        <div className="settings-actions">
          <HelpLabel help={t("ui.env.addPrompt")}>
            {t("wf.settings.addEnvironment")}
          </HelpLabel>
          <Button
            variant="default"
            onClick={() =>
              onCreateEnvironment(group.systemId, group.systemName)
            }
          >
            {t("wf.settings.addEnvironment")}
          </Button>
          <a
            className="use-in-run-link"
            href={APP_PATHS.system(group.systemId)}
          >
            {t("wf.setup.manageSystems")}
          </a>
        </div>
      </div>
      <TextInput
        label={t("wf.settings.systemName")}
        aria-label={`${group.systemName} system display name`}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onBlur={() => onSystemRename(group.systemId, name)}
      />
      <SystemMembersManager systemId={group.systemId} />
      <div className="system-environment-list">
        {group.environments.map(({ environment, index }) => (
          <EnvironmentRow
            environment={environment}
            index={index}
            isSelected={sameEnvironmentRef(
              environment.reference,
              selectedEnvironment,
            )}
            key={`${environment.reference.system_id}:${environment.reference.key}`}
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
