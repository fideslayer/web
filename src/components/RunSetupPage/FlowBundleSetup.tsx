import type { Flow } from "../../api";
import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  flows: Flow[];
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function FlowBundleSetup({ flows, state, onChange }: Props) {
  const { t } = useTranslation();
  const selected = new Set(state.selectedExistingFlowIds);
  const toggle = (flowId: string) => {
    const next = selected.has(flowId)
      ? state.selectedExistingFlowIds.filter((id) => id !== flowId)
      : [...state.selectedExistingFlowIds, flowId];
    onChange({ selectedExistingFlowIds: next });
  };

  return (
    <section className="setup-card flow-bundle-card">
      <p className="eyebrow">4. {t("wf.setup.flows")}</p>
      <h2><HelpLabel help="A Flow bundle lets one manual Validation run several saved Flow missions against the same selected Environment. The Report can then summarize coverage across Runs instead of treating each Run as a separate user action.">{t("wf.setup.connectFlows")}</HelpLabel></h2>
      <p className="muted">{t("wf.setup.connectFlows")}</p>
      <div className="flow-bundle-summary">
        <strong>{state.selectedExistingFlowIds.length + 1}</strong>
        <span><HelpLabel help="This count includes the new Flow you are defining plus any saved Flows selected below. The unified trigger starts one Run per Flow and attaches them to one review surface.">{t("wf.setup.flows")}</HelpLabel></span>
      </div>
      {flows.length > 0 ? (
        <div className="flow-bundle-list" aria-label={t("wf.setup.existingFlows")}>
          <strong><HelpLabel help="Select saved Flows when this Validation should cover multiple journeys. Leave them unchecked for a focused single-Flow Report.">{t("wf.setup.existingFlows")}</HelpLabel></strong>
          {flows.map((flow) => (
            <label className="check-row flow-bundle-row" key={flow.id}>
              <input checked={selected.has(flow.id)} type="checkbox" onChange={() => toggle(flow.id)} />
              <span><strong>{flow.name}</strong><small>{flow.goal}</small></span>
            </label>
          ))}
        </div>
      ) : <p className="muted">{t("wf.setup.noSavedFlows")}</p>}
    </section>
  );
}
