import type { Flow } from "../../api";
import type { DogfoodSetupState } from "./dogfoodSetup";

interface Props {
  flows: Flow[];
  state: DogfoodSetupState;
  onChange: (patch: Partial<DogfoodSetupState>) => void;
}

export function FlowBundleSetup({ flows, state, onChange }: Props) {
  const selected = new Set(state.selectedExistingFlowIds);
  const toggle = (flowId: string) => {
    const next = selected.has(flowId)
      ? state.selectedExistingFlowIds.filter((id) => id !== flowId)
      : [...state.selectedExistingFlowIds, flowId];
    onChange({ selectedExistingFlowIds: next });
  };

  return (
    <section className="setup-card flow-bundle-card">
      <p className="eyebrow">4. Flow bundle</p>
      <h2>Connect flows to this environment run</h2>
      <p className="muted">Start this new Flow together with existing Flows on the selected system environment.</p>
      <div className="flow-bundle-summary">
        <strong>{state.selectedExistingFlowIds.length + 1}</strong>
        <span>Flows will run on this environment</span>
      </div>
      {flows.length > 0 ? (
        <div className="flow-bundle-list" aria-label="Existing flows to include">
          {flows.map((flow) => (
            <label className="check-row flow-bundle-row" key={flow.id}>
              <input checked={selected.has(flow.id)} type="checkbox" onChange={() => toggle(flow.id)} />
              <span><strong>{flow.name}</strong><small>{flow.goal}</small></span>
            </label>
          ))}
        </div>
      ) : <p className="muted">No saved Flows yet. This run will start the new Flow you define below.</p>}
    </section>
  );
}
