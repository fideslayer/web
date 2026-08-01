import { selectedEnvironment } from "./dogfoodEnvironment";
import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  const selected = selectedEnvironment(state);

  return (
    <section className="setup-card">
      <p className="eyebrow">2. Run environment</p>
      <h2>Select the system environment for this run</h2>
      <p className="muted">Systems are managed on the Systems page. Pick the system and environment where this Flow should run.</p>
      <label className="environment-select-field">
        System environment for this run
        <select
          value={selected?.id ?? ""}
          onChange={(event) => onChange({ selectedEnvironment: event.target.value })}
        >
          {state.environments.map((environment) => (
            <option key={environment.id} value={environment.id}>
              {(environment.systemName?.trim() || "Primary website")} · {environment.name.trim() || "Unnamed environment"}
            </option>
          ))}
        </select>
      </label>
      {selected ? (
        <div className="selected-environment-preview">
          <strong>{selected.systemName?.trim() || "Primary website"}</strong>
          <span>{selected.name.trim() || "Unnamed environment"}</span>
          <span>Access follows the System policy.</span>
          <span>Runs always use Kubernetes.</span>
          <p>{selected.initialPrompt.trim() || "Missing initial prompt"}</p>
        </div>
      ) : null}
      <p className="settings-hint"><a href="/environments">Manage systems and environments</a></p>
      <label className="check-row">
        <input
          checked={state.privateEnvironment}
          type="checkbox"
          onChange={(event) => onChange({ privateEnvironment: event.target.checked })}
        />
        Private environment or logged-in flow
      </label>
      <textarea
        placeholder="Auth/environment hints. Tokens should stay out; describe where access is available."
        rows={3}
        value={state.authHint}
        onChange={(event) => onChange({ authHint: event.target.value })}
      />
      <label className="check-row">
        <input
          checked={state.sensitiveAuthHint}
          type="checkbox"
          onChange={(event) => onChange({ sensitiveAuthHint: event.target.checked })}
        />
        Redact auth hints in preview
      </label>
    </section>
  );
}
