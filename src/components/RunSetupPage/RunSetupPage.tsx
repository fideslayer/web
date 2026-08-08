import { useEffect, useState } from "react";
import type { Flow, Validation, WorkspaceReport } from "../../api";
import { api } from "../../api";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { FlowBundleSetup } from "./FlowBundleSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { ReportContractSetup } from "./ReportContractSetup";
import { loadEnvironmentPrompts } from "./environmentPreferences";
import { selectedEnvironmentKey, systemName } from "./runEnvironment";
import { createInitialRunSetup } from "./runSetup";
import type { RunSetupState } from "./runSetup";
import { buildValidationContext } from "./runSetupValidation";
import { useTranslation } from "../../i18n";

interface Properties {
  existingFlows?: Flow[];
  existingReports?: WorkspaceReport[];
  initialState?: RunSetupState;
  onStarted: (validation: Validation) => Promise<void> | void;
}

export function RunSetupPage({ existingFlows = [], existingReports = [], initialState, onStarted }: Properties) {
  const { t } = useTranslation();
  const [state, setState] = useState<RunSetupState>(() => initialState ?? createInitialRunSetup());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialState) return;
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (active) setState((current) => ({ ...current, environments, selectedSystemName: systemName(environments[0]), selectedEnvironment: environments[0]?.id ?? "" }));
    }).catch((error_) => { if (active) setError(String(error_)); });
    return () => { active = false; };
  }, [initialState]);

  const update = (patch: Partial<RunSetupState>) => setState((current) => ({ ...current, ...patch }));
  const canStart = Boolean(selectedEnvironmentKey(state)) && state.selectedExistingFlowIds.length > 0 && state.selectedReportIds.length > 0;

  async function start() {
    if (!canStart) return;
    setBusy(true);
    setError(null);
    try {
      const result = await api.startValidationRuns({
        change_context: buildValidationContext(state),
        environment_key: selectedEnvironmentKey(state),
        flow_ids: state.selectedExistingFlowIds,
        report_ids: state.selectedReportIds,
      });
      await onStarted(result.validation);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="run-setup redesigned guided">
      <ChangeContextSetup state={state} onChange={update} />
      <IntegratedEnvironmentSetup state={state} onChange={update} />
      <FlowBundleSetup flows={existingFlows} state={state} onChange={update} />
      <ReportContractSetup reports={existingReports} state={state} onChange={update} />
      {error ? <p className="error" role="alert">{error}</p> : null}
      <button disabled={!canStart || busy} type="button" onClick={() => { void start(); }}>
        {busy ? `${t("wf.setup.startValidation")}…` : t("wf.setup.startValidation")}
      </button>
    </div>
  );
}
