import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function IntegratedEnvironmentSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">2. Integrated environment</p>
      <h2>Where should the agent run?</h2>
      <input
        placeholder="Preview or staging URL"
        required
        value={state.targetUrl}
        onChange={(event) => onChange({ targetUrl: event.target.value })}
      />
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
