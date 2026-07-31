import { addEnvironment, removeEnvironment, updateEnvironment } from "./dogfoodEnvironment";
import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  const update = (id: string, patch: Parameters<typeof updateEnvironment>[2]) => {
    onChange({ environments: updateEnvironment(state, id, patch) });
  };
  const add = () => onChange(addEnvironment(state));
  const remove = (id: string) => onChange(removeEnvironment(state, id));

  return (
    <section className="setup-card">
      <p className="eyebrow">2. Integrated environments</p>
      <h2>Map each environment to its startup prompt</h2>
      <p className="muted">Example: prod runs on app.x.com, staging runs on stg.x.com.</p>
      <div className="environment-map-editor">
        {state.environments.map((environment) => (
          <article className={environment.id === state.selectedEnvironment ? "selected" : ""} key={environment.id}>
            <label>
              Environment name
              <input
                placeholder="prod"
                value={environment.name}
                onChange={(event) => update(environment.id, { name: event.target.value })}
              />
            </label>
            <label>
              Initial prompt
              <textarea
                placeholder="Run against https://app.x.com using production data."
                rows={3}
                value={environment.initialPrompt}
                onChange={(event) => update(environment.id, { initialPrompt: event.target.value })}
              />
            </label>
            <div className="environment-row-actions">
              <button type="button" onClick={() => onChange({ selectedEnvironment: environment.id })}>
                {environment.id === state.selectedEnvironment ? "Selected" : "Use for this run"}
              </button>
              <button disabled={state.environments.length === 1} type="button" onClick={() => remove(environment.id)}>
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
      <button type="button" onClick={add}>Add environment</button>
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
