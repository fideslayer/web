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
      <h2>Select the predefined environment for this run</h2>
      <p className="muted">Environments are managed on the Environments page. Pick which saved prompt should lead this run.</p>
      <label className="environment-select-field">
        Environment for this run
        <select
          value={selected?.id ?? ""}
          onChange={(event) => onChange({ selectedEnvironment: event.target.value })}
        >
          {state.environments.map((environment) => (
            <option key={environment.id} value={environment.id}>
              {environment.name.trim() || "Unnamed environment"}
            </option>
          ))}
        </select>
      </label>
      {selected ? (
        <div className="selected-environment-preview">
          <strong>{selected.name.trim() || "Unnamed environment"}</strong>
          <span>{selected.runtime === "kubernetes" ? "Kubernetes Job/Pod runtime" : "Docker container runtime"}</span>
          <p>{selected.initialPrompt.trim() || "Missing initial prompt"}</p>
        </div>
      ) : null}
      <p className="settings-hint"><a href="/environments">Manage predefined environments</a></p>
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
