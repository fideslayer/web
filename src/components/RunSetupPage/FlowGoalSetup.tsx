import type { RunSetupState } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function FlowGoalSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <section className="setup-card">
      <p className="eyebrow">3. {t("wf.setup.agentMission")}</p>
      <h2><HelpLabel help="The mission tells the agent what user journey or risk to validate. This becomes Flow-owned context and shapes the Report answers and Evidence the reviewer sees.">{t("wf.setup.agentMission")}</HelpLabel></h2>
      <label className="environment-select-field">
        <HelpLabel help="Write the Validation goal in plain language. The backend sends this to the runtime agent for each selected Flow, so specific journeys produce clearer Reports.">{t("wf.setup.agentMission")}</HelpLabel>
        <textarea
          placeholder={t("wf.setup.agentMission")}
          required
          rows={4}
          value={state.goal}
          onChange={(event) => onChange({ goal: event.target.value })}
        />
      </label>
      <label className="check-row">
        <input
          checked={state.privateEnvironment}
          type="checkbox"
          onChange={(event) => onChange({ privateEnvironment: event.target.checked })}
        />
        <HelpLabel help="Mark this when this Flow needs authenticated access or private test data.">{t("wf.setup.privateEnvironment")}</HelpLabel>
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Optional Flow-specific access context. Do not paste secrets; the Flow owns these hints and the run receipt redacts them by default.">{t("wf.setup.authHints")}</HelpLabel>
        <textarea
          placeholder={t("wf.setup.authHints")}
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
        <HelpLabel help="Keep Flow access context redacted in the visible run receipt.">{t("wf.setup.redactHints")}</HelpLabel>
      </label>
      <label className="environment-select-field">
        <HelpLabel help="Optional advanced setting for how many bounded agents should inspect this Flow. More agents can add perspective but the Report still summarizes one human-reviewable outcome.">{t("wf.setup.agentCount")}</HelpLabel>
        <input
          max={3}
          min={1}
          placeholder={t("wf.setup.agentCount")}
          type="number"
          value={state.agentCount}
          onChange={(event) => onChange({ agentCount: event.target.value })}
        />
      </label>
    </section>
  );
}
