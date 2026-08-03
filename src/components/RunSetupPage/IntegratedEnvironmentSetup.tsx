import {
  environmentsForSystem,
  selectedEnvironment,
  selectedSystemName,
  systemName,
  systemNames,
} from "./runEnvironment";
import type { EnvironmentPromptDraft } from "./runEnvironment";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import "./system-environment-picker.css";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  const systems = systemNames(state);
  const selectedSystem = selectedSystemName(state);
  const environments: EnvironmentPromptDraft[] = environmentsForSystem(state, selectedSystem);
  const selected = selectedEnvironment(state);

  const chooseSystem = (system: string) => {
    const firstEnvironment = environmentsForSystem(state, system)[0];
    onChange({
      selectedSystemName: system,
      selectedEnvironment: firstEnvironment?.id ?? "",
    });
  };

  return (
    <section className="setup-card">
      <p className="eyebrow">2. System → Environment</p>
      <h2><HelpLabel help="The selected System Environment supplies the target site URL and startup context for every Flow in this Validation. Users pick a managed environment instead of pasting target URLs into each Run.">Select where this run should execute</HelpLabel></h2>
      <p className="muted">Choose System first, then choose one of its managed Environments. Flows are sibling resources under the same System, so the same Flow can run in several Environments. Runs always use Kubernetes.</p>
      <div className="system-environment-picker">
        <label className="environment-select-field">
          <HelpLabel help="A System is the product or site being validated. Access, Environments, Flows, Runs, Reports, and Evidence inherit this product boundary.">Choose System</HelpLabel>
          <select value={selectedSystem} onChange={(event) => chooseSystem(event.target.value)}>
            {systems.map((system) => <option key={system} value={system}>{system}</option>)}
          </select>
        </label>
        <label className="environment-select-field">
          <HelpLabel help="An Environment is a managed runtime context such as QA, staging, or prod. It supplies site_url and initial prompt so the backend can start Runs consistently.">Choose Environment</HelpLabel>
          <select
            value={selected?.id ?? ""}
            onChange={(event) => onChange({ selectedEnvironment: event.target.value })}
          >
            {environments.map((environment) => (
              <option key={environment.id} value={environment.id}>
                {environment.name.trim() || "Unnamed environment"}
              </option>
            ))}
          </select>
        </label>
      </div>
      {selected ? (
        <div className="selected-environment-preview">
          <strong>{systemName(selected)}</strong>
          <span>{selected.name.trim() || "Unnamed environment"}</span>
          <span>Access follows the System policy.</span>
          <span>Run will carry flow_id + environment_key.</span>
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
        <HelpLabel help="Mark this when the agent needs authenticated access or private test data. The Report can explain that access context affected the Evidence collection.">Private environment or logged-in flow</HelpLabel>
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Describe where access is available and what the agent should know. Do not paste secrets; these hints become run context and may appear in the Report receipt unless redacted.">Auth and environment hints</HelpLabel>
        <textarea
          placeholder="Auth/environment hints. Tokens should stay out; describe where access is available."
          rows={3}
          value={state.authHint}
          onChange={(event) => onChange({ authHint: event.target.value })}
        />
      </label>
      <label className="check-row">
        <input
          checked={state.sensitiveAuthHint}
          type="checkbox"
          onChange={(event) => onChange({ sensitiveAuthHint: event.target.checked })}
        />
        <HelpLabel help="Hide sensitive access context from the visible setup preview while still keeping enough backend context to run the Validation safely.">Redact auth hints in preview</HelpLabel>
      </label>
    </section>
  );
}
