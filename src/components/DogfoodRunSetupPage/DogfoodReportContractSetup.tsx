import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function DogfoodReportContractSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">4. Report contract</p>
      <h2>What must the reviewer learn?</h2>
      <textarea
        placeholder="Report questions, one per line"
        rows={4}
        value={state.reportQuestions}
        onChange={(event) => onChange({ reportQuestions: event.target.value })}
      />
      <textarea
        placeholder="Evidence requirements, one per line"
        rows={4}
        value={state.evidenceRequirements}
        onChange={(event) => onChange({ evidenceRequirements: event.target.value })}
      />
    </section>
  );
}
