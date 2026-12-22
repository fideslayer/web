import type { Flow } from "../../../api";
import type { RunSetupState } from "../runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../../i18n";

interface Props {
  flows: Flow[];
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function FlowBundleSetup({ flows, state, onChange }: Props) {
  // screenshot-policy: nonvisual-query-rewire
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
      <p className="eyebrow">3. {t("wf.setup.flows")}</p>
      <h2>
        <HelpLabel help="Select the saved Flow missions that this Validation should run against the selected Environment. New Flows are created separately and are never created by Run setup.">
          {t("wf.setup.connectFlows")}
        </HelpLabel>
      </h2>
      <p className="muted">{t("wf.setup.connectFlows")}</p>
      <div className="flow-bundle-summary">
        <strong>{state.selectedExistingFlowIds.length}</strong>
        <span>
          <HelpLabel help="The unified trigger starts one Run per selected saved Flow and attaches them to one review surface.">
            {t("wf.setup.flows")}
          </HelpLabel>
        </span>
      </div>
      {flows.length > 0 ? (
        <div
          className="flow-bundle-list"
          aria-label={t("wf.setup.existingFlows")}
        >
          <strong>
            <HelpLabel help="Select saved Flows when this Validation should cover multiple journeys. Leave them unchecked for a focused single-Flow Report.">
              {t("wf.setup.existingFlows")}
            </HelpLabel>
          </strong>
          {flows.map((flow) => (
            <label className="check-row flow-bundle-row" key={flow.id}>
              <input
                checked={selected.has(flow.id)}
                type="checkbox"
                onChange={() => toggle(flow.id)}
              />
              <span>
                <strong>{flow.name}</strong>
                <small>{flow.instructions}</small>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <p className="muted">{t("wf.setup.noSavedFlows")}</p>
      )}
    </section>
  );
}
