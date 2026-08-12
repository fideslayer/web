import { Button, TextInput } from "@mantine/core";
import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { EnvironmentRow } from "./EnvironmentRow";
import { SystemAccessPolicyEditor } from "./SystemAccessPolicyEditor";
import { SystemAccessSummary } from "./SystemAccessSummary";
import { SystemMembersManager } from "./SystemMembersManager";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";

interface SystemCardProps {
  environments: EnvironmentPromptDraft[];
  group: {
    systemName: string;
    environments: { environment: EnvironmentPromptDraft; index: number }[];
  };
  selectedId: string | undefined;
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

export function SystemCard({
  environments,
  group,
  selectedId,
  onCreateEnvironment,
  onRemove,
  onSelect,
  onSystemPolicyChange,
  onSystemRename,
  onUpdate,
}: SystemCardProps) {
  const { t } = useTranslation();
  const firstEnvironment = group.environments[0]?.environment;
  const policy = firstEnvironment?.accessPolicy ?? defaultSystemAccessPolicy;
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
            {group.environments.length} {t("ui.env.environments")} ·{" "}
            {t("wf.settings.accessPolicy")}
          </span>
        </div>
        <div className="settings-actions">
          <HelpLabel help={t("ui.env.addPrompt")}>
            {t("wf.settings.addEnvironment")}
          </HelpLabel>
          <Button
            variant="default"
            onClick={() => onCreateEnvironment(group.systemName)}
          >
            {t("wf.settings.addEnvironment")}
          </Button>
          <a
            className="use-in-run-link"
            href={APP_PATHS.system(group.systemName)}
          >
            {t("wf.setup.manageSystems")}
          </a>
        </div>
      </div>
      <TextInput
        label={t("wf.settings.systemName")}
        aria-label={`${group.systemName} system display name`}
        value={group.systemName}
        onChange={(event) =>
          onSystemRename(group.systemName, event.target.value)
        }
      />
      <SystemAccessSummary environment={firstEnvironment} />
      <SystemAccessPolicyEditor
        labelPrefix={`${group.systemName} system`}
        policy={policy}
        onChange={(nextPolicy) =>
          onSystemPolicyChange(group.systemName, nextPolicy)
        }
      />
      <SystemMembersManager systemId={group.systemName} />
      <div className="system-environment-list">
        {group.environments.map(({ environment, index }) => (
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
