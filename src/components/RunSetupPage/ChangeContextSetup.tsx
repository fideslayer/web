import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ChangeContextSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">1. Change context</p>
      <h2><HelpLabel help="This explains what the Validation is evaluating. It is report metadata only: all options still use the same backend run trigger and Evidence flow." label="Change context">What changed?</HelpLabel></h2>
      <label className="environment-select-field">
        <HelpLabel help="Choose the kind of change so the Report can say whether this was a manual sanity check, PR, branch, or release candidate. It does not create a separate trigger path.">Change type</HelpLabel>
        <select value={state.changeKind} onChange={(event) => onChange({ changeKind: event.target.value as RunSetupState["changeKind"] })}>
        <option value="manual_check">Manual system check</option>
        <option value="pull_request">Pull request</option>
        <option value="branch">Branch</option>
        <option value="release_candidate">Release candidate</option>
        </select>
      </label>
      <label className="environment-select-field">
        <HelpLabel help="A human-readable pointer such as a PR number, branch name, or RC tag. It helps reviewers connect Report findings and Evidence back to the change under review.">Reference</HelpLabel>
        <input
          placeholder="PR #35, branch name, or RC tag"
          value={state.changeRef}
          onChange={(event) => onChange({ changeRef: event.target.value })}
        />
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Short context for the agent and reviewer. Use it to explain why this Validation exists and what unusual behavior or risk the Report should pay attention to.">Summary</HelpLabel>
        <textarea
          placeholder="Short summary of the product change or manual check"
          rows={3}
          value={state.changeSummary}
          onChange={(event) => onChange({ changeSummary: event.target.value })}
        />
      </label>
    </section>
  );
}
