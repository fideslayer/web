import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { HelpLabel } from "../HelpTooltip/HelpTooltip";

interface EnvironmentRowProps {
  environment: EnvironmentPromptDraft;
  index: number;
  isSelected: boolean;
  removeDisabled: boolean;
  onRemove: (id: string) => void;
  onSelect: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EnvironmentPromptDraft>) => void;
}

export function EnvironmentRow({
  environment,
  index,
  isSelected,
  removeDisabled,
  onRemove,
  onSelect,
  onUpdate,
}: EnvironmentRowProps) {
  return (
    <article className={isSelected ? "selected" : ""} onFocus={() => onSelect(environment.id)}>
      <div className="environment-row-header">
        <div>
          <span className="environment-number"><HelpLabel label="Environment" help="An environment is a sibling target for the same System, such as qa, staging, or production. Runs use its URL and prompt context.">Environment</HelpLabel> {index + 1}</span>
          <strong>{environment.name.trim() || "Unnamed environment"}</strong>
        </div>
        <div className="settings-actions">
          <HelpLabel help="Remove deletes this environment from the editable Settings draft. It will stop appearing in Run Setup after you save the change.">Remove environment</HelpLabel>
          <button
            className="ghost-danger-button"
            disabled={removeDisabled}
            type="button"
            onClick={() => onRemove(environment.id)}
          >
            Remove
          </button>
        </div>
      </div>
      <label>
        <HelpLabel help="Environment name is the human label shown in Run Setup and Reports. Use names reviewers recognize, like qa or staging.">Environment name</HelpLabel>
        <input
          aria-label={`Environment ${index + 1} name`}
          value={environment.name}
          onChange={(event) => onUpdate(environment.id, { name: event.target.value })}
        />
      </label>
      <label>
        <HelpLabel help="Target URL is the site/app the agent opens during a Run. It becomes evidence context and should point at the exact environment being checked.">Target URL</HelpLabel>
        <input
          aria-label={`Environment ${index + 1} target URL`}
          placeholder="https://stg.example.com"
          value={environment.siteUrl ?? ""}
          onChange={(event) => onUpdate(environment.id, { siteUrl: event.target.value })}
        />
      </label>
      <label>
        <HelpLabel help="Initial prompt is backend-owned run context for the agent. It should explain seeded data, login assumptions, and environment rules without exposing secrets.">Initial prompt</HelpLabel>
        <textarea
          aria-label={`Environment ${index + 1} initial prompt`}
          rows={4}
          value={environment.initialPrompt}
          onChange={(event) => onUpdate(environment.id, { initialPrompt: event.target.value })}
        />
      </label>
      <div className="environment-prompt-preview">
        <span>{environment.name.trim() || "environment"}</span>
        <strong>{environment.siteUrl?.trim() || "No URL set"}</strong>
        <span>Runs always use Kubernetes.</span>
      </div>
    </article>
  );
}
