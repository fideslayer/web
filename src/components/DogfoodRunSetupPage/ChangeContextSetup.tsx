import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function ChangeContextSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">1. Change context</p>
      <h2>What changed?</h2>
      <select value={state.changeKind} onChange={(event) => onChange({ changeKind: event.target.value as DogfoodSetupState["changeKind"] })}>
        <option value="manual_check">Manual system check</option>
        <option value="pull_request">Pull request</option>
        <option value="branch">Branch</option>
        <option value="release_candidate">Release candidate</option>
      </select>
      <input
        placeholder="Reference, e.g. PR #35, branch name, RC tag"
        value={state.changeRef}
        onChange={(event) => onChange({ changeRef: event.target.value })}
      />
      <textarea
        placeholder="Short summary of the product change or manual check"
        rows={3}
        value={state.changeSummary}
        onChange={(event) => onChange({ changeSummary: event.target.value })}
      />
    </section>
  );
}
