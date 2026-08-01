import type { EnvironmentPromptDraft } from "../RunSetupPage/runEnvironment";
import { extractFirstUrl } from "./environmentSettingsHelpers";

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
          <span className="environment-number">Environment {index + 1}</span>
          <strong>{environment.name.trim() || "Unnamed environment"}</strong>
        </div>
        <button
          className="ghost-danger-button"
          disabled={removeDisabled}
          type="button"
          onClick={() => onRemove(environment.id)}
        >
          Remove
        </button>
      </div>
      <label>
        Environment name
        <input
          aria-label={`Environment ${index + 1} name`}
          value={environment.name}
          onChange={(event) => onUpdate(environment.id, { name: event.target.value })}
        />
      </label>
      <label>
        Initial prompt
        <textarea
          aria-label={`Environment ${index + 1} initial prompt`}
          rows={4}
          value={environment.initialPrompt}
          onChange={(event) => onUpdate(environment.id, { initialPrompt: event.target.value })}
        />
      </label>
      <div className="environment-prompt-preview">
        <span>{environment.name.trim() || "environment"}</span>
        <strong>{extractFirstUrl(environment.initialPrompt) || "No URL detected"}</strong>
        <span>Runs always use Kubernetes.</span>
      </div>
    </article>
  );
}
