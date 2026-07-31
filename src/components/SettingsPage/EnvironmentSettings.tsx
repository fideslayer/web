import { useEffect, useState } from "react";
import { addEnvironment, removeEnvironment, updateEnvironment } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import type { EnvironmentPromptDraft } from "../DogfoodRunSetupPage/dogfoodEnvironment";
import { loadEnvironmentPrompts, readEnvironmentPrompts, resetEnvironmentPrompts, writeEnvironmentPrompts } from "../DogfoodRunSetupPage/environmentPreferences";

interface EnvironmentSettingsState {
  selectedEnvironment: string;
  environments: EnvironmentPromptDraft[];
}

interface EnvironmentSettingsProps {
  initialEnvironments?: EnvironmentPromptDraft[];
  initialError?: string | null;
  loadOnMount?: boolean;
}

export function EnvironmentSettings({
  initialEnvironments,
  initialError = null,
  loadOnMount = true,
}: EnvironmentSettingsProps = {}) {
  const [state, setState] = useState<EnvironmentSettingsState>(() => {
    const environments = initialEnvironments ?? readEnvironmentPrompts();
    return { selectedEnvironment: environments[0]?.id ?? "", environments };
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(loadOnMount);

  useEffect(() => {
    if (!loadOnMount) return undefined;
    let active = true;
    loadEnvironmentPrompts()
      .then((environments) => {
        if (active) setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      })
      .catch((error_) => {
        if (active) setError(error_ instanceof Error ? error_.message : String(error_));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [loadOnMount]);

  const update = (id: string, patch: Partial<EnvironmentPromptDraft>) => {
    setSaved(false);
    setError(null);
    setState((current) => ({ ...current, environments: updateEnvironment(current, id, patch) }));
  };
  const add = () => {
    setSaved(false);
    setError(null);
    setState((current) => addEnvironment(current));
  };
  const remove = (id: string) => {
    setSaved(false);
    setError(null);
    setState((current) => removeEnvironment(current, id));
  };
  const save = async () => {
    setError(null);
    const validationErrors = validateEnvironmentPromptDrafts(state.environments);
    if (validationErrors.length > 0) {
      setError(`Fix environment settings before saving: ${validationErrors.join(" ")}`);
      return;
    }
    try {
      const environments = await writeEnvironmentPrompts(state.environments);
      setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      setSaved(true);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  };
  const reset = async () => {
    setError(null);
    try {
      const environments = await resetEnvironmentPrompts();
      setState({ selectedEnvironment: environments[0]?.id ?? "", environments });
      setSaved(true);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    }
  };

  return (
    <div className="settings-card environment-settings">
      <div>
        <h3>Environments</h3>
        <p className="muted">Manage shared environment prompts for new dogfood runs.</p>
      </div>
      {loading && <p className="muted">Loading shared environments…</p>}
      {error && <p className="settings-error" role="alert">{error}</p>}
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
      {saved && <p className="success">Environment prompts saved for every new flow.</p>}
    </div>
  );
}

function validateEnvironmentPromptDrafts(environments: EnvironmentPromptDraft[]) {
  const errors: string[] = [];
  const seen = new Set<string>();
  environments.forEach((environment, index) => {
    const name = environment.name.trim();
    const prompt = environment.initialPrompt.trim();
    if (!name) errors.push(`Environment name is required for row ${index + 1}.`);
    if (name && !prompt) errors.push(`Initial prompt is required for ${name}.`);
    if (!name) return;
    if (seen.has(name)) errors.push(`Environment name ${name} is duplicated.`);
    seen.add(name);
  });
  return errors;
}
