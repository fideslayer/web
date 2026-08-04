import type { SystemAccessPolicy } from "../../systemAccessTypes";
import { defaultSystemAccessPolicy } from "../../systemAccessTypes";
import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";
import { EnvironmentRow } from "./EnvironmentRow";
import { SystemAccessPolicyEditor } from "./SystemAccessPolicyEditor";
import { SystemAccessSummary } from "./SystemAccessSummary";
import { SystemMembersManager } from "./SystemMembersManager";
import { APP_PATHS } from "../../app/paths";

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
  onSystemPolicyChange: (systemName: string, policy: SystemAccessPolicy) => void;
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
  const firstEnvironment = group.environments[0]?.environment;
  const policy = firstEnvironment?.accessPolicy ?? defaultSystemAccessPolicy;
  return (
    <section className="system-card">
      <div className="system-card-header">
        <div>
          <span className="summary-label"><HelpLabel help="A System represents one product/site boundary. Its access policy, environments, Flows, Runs, and Reports stay grouped together.">System</HelpLabel></span>
          <strong>{group.systemName}</strong>
          <span className="muted">
            {group.environments.length} environments · Attribute access controls view/run/edit/access
          </span>
        </div>
        <div className="settings-actions">
          <HelpLabel help="Add environment creates another target context under this System so the same Flows can run against qa, staging, or production.">Add environment</HelpLabel>
          <button
            className="secondary-button"
            type="button"
            onClick={() => onCreateEnvironment(group.systemName)}
          >
            Add environment to this system
          </button>
          <a className="use-in-run-link" href={APP_PATHS.system(group.systemName)}>Manage system schedules</a>
        </div>
      </div>
      <label className="system-metadata-field">
        <HelpLabel help="The display name is the reviewer-facing product/site label used across Settings, Run Setup, and Reports.">System display name</HelpLabel>
        <input
          aria-label={`${group.systemName} system display name`}
          value={group.systemName}
          onChange={(event) => onSystemRename(group.systemName, event.target.value)}
        />
      </label>
      <SystemAccessSummary environment={firstEnvironment} />
      <SystemAccessPolicyEditor
        labelPrefix={`${group.systemName} system`}
        policy={policy}
        onChange={(nextPolicy) => onSystemPolicyChange(group.systemName, nextPolicy)}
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
