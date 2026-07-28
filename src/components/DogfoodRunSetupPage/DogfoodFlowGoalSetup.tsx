import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function DogfoodFlowGoalSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">3. Agent mission</p>
      <h2>What journey should be checked?</h2>
      <textarea
        placeholder="Plain-language goal, e.g. Create a scheduled run, pause it, and confirm review evidence still loads."
        required
        rows={4}
        value={state.goal}
        onChange={(event) => onChange({ goal: event.target.value })}
      />
      <input
        max={3}
        min={1}
        placeholder="Agent count (1-3, default 2)"
        type="number"
        value={state.agentCount}
        onChange={(event) => onChange({ agentCount: event.target.value })}
      />
    </section>
  );
}
