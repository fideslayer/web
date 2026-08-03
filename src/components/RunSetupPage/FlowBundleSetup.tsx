import type { Flow } from "../../api";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";

interface Props {
  flows: Flow[];
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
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
      <h2><HelpLabel help="A Flow bundle lets one manual Validation run several saved Flow missions against the same selected Environment. The Report can then summarize coverage across Runs instead of treating each Run as a separate user action.">Connect flows to this environment run</HelpLabel></h2>
      <p className="muted">Start this new Flow together with existing Flows on the selected system environment.</p>
      <div className="flow-bundle-summary">
        <strong>{state.selectedExistingFlowIds.length + 1}</strong>
        <span><HelpLabel help="This count includes the new Flow you are defining plus any saved Flows selected below. The unified trigger starts one Run per Flow and attaches them to one review surface.">Flows will run on this environment</HelpLabel></span>
      </div>
      {flows.length > 0 ? (
        <div className="flow-bundle-list" aria-label="Existing flows to include">
          <strong><HelpLabel help="Select saved Flows when this Validation should cover multiple journeys. Leave them unchecked for a focused single-Flow Report.">Existing Flows to include</HelpLabel></strong>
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
