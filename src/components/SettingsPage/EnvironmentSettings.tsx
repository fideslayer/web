import { useState } from "react";
import { addEnvironment, removeEnvironment, updateEnvironment } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { readEnvironmentPrompts, resetEnvironmentPrompts, writeEnvironmentPrompts } from "../DogfoodRunSetupPage/environmentPreferences";

interface EnvironmentSettingsState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

export function EnvironmentSettings() {
  const [state, setState] = useState<EnvironmentSettingsState>(() => {
    const environments = readEnvironmentPrompts();
    return { selectedEnvironment: environments[0]?.id ?? "", environments };
  });
  const [saved, setSaved] = useState(false);
  const update = (id: string, patch: Partial<EnvironmentPromptDraft>) => {
    setSaved(false);
    setState((current) => ({ ...current, environments: updateEnvironment(current, id, patch) }));
  };
  const add = () => {
    setSaved(false);
    setState((current) => addEnvironment(current));
  };
  const remove = (id: string) => {
    setSaved(false);
    setState((current) => removeEnvironment(current, id));
  };
  const save = () => {
    const environments = writeEnvironmentPrompts(state.environments);
    setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
    setSaved(true);
  };
  const reset = () => {
    const environments = resetEnvironmentPrompts();
    setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
    setSaved(true);
  };

  return (
    <div className="settings-card environment-settings">
      <div>
        <h3>Environments</h3>
        <p className="muted">Manage reusable environment prompts for new dogfood runs.</p>
      </div>
      <div className="environment-map-editor">
        {state.environments.map((environment) => (
          <article key={environment.id}>
            <label>
              Environment name
              <input value={environment.name} onChange={(event) => update(environment.id, { name: event.target.value })} />
            </label>
            <label>
              Initial prompt
              <textarea
                rows={3}
                value={environment.initialPrompt}
                onChange={(event) => update(environment.id, { initialPrompt: event.target.value })}
              />
            </label>
            <button disabled={state.environments.length === 1} type="button" onClick={() => remove(environment.id)}>
              Remove
            </button>
          </article>
        ))}
      </div>
      <div className="settings-actions">
        <button type="button" onClick={add}>Add environment</button>
        <button type="button" onClick={save}>Save environments</button>
        <button type="button" onClick={reset}>Reset defaults</button>
      </div>
      {saved && <p className="success">Environment prompts saved for new flows.</p>}
    </div>
  );
}
