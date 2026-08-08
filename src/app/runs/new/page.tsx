import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../api";
import { ChangeContextSetup } from "../../../components/RunSetupPage/ChangeContextSetup";
import { FlowBundleSetup } from "../../../components/RunSetupPage/FlowBundleSetup";
import { IntegratedEnvironmentSetup } from "../../../components/RunSetupPage/IntegratedEnvironmentSetup";
import { ReportContractSetup } from "../../../components/RunSetupPage/ReportContractSetup";
import { buildValidationContext } from "../../../components/RunSetupPage/runSetupValidation";
import { createInitialRunSetup } from "../../../components/RunSetupPage/runSetup";
import type { RunSetupState } from "../../../components/RunSetupPage/runSetup";
import { loadEnvironmentPrompts } from "../../../components/RunSetupPage/environmentPreferences";
import { selectedEnvironmentKey, systemName } from "../../../components/RunSetupPage/runEnvironment";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useTranslation } from "../../../i18n";

export function NewRunPage() {
  const { flows, reports, refresh } = useAppState();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, setState] = useState<RunSetupState>(createInitialRunSetup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    loadEnvironmentPrompts().then((environments) => {
      if (!active) return;
      setState((current) => ({
        ...current,
        environments,
        selectedSystemName: systemName(environments[0]),
        selectedEnvironment: environments[0]?.id ?? "",
      }));
    }).catch((error_) => { if (active) setError(String(error_)); });
    return () => { active = false; };
  }, []);

  const update = (patch: Partial<RunSetupState>) => setState((current) => ({ ...current, ...patch }));
  const canStart = Boolean(selectedEnvironmentKey(state)) && state.selectedExistingFlowIds.length > 0 && state.selectedReportIds.length > 0;

  async function startValidation() {
    if (!canStart) return;
    setBusy(true);
    setError(null);
    try {
      await api.startValidationRuns({
        change_context: buildValidationContext(state),
        environment_key: selectedEnvironmentKey(state),
        flow_ids: state.selectedExistingFlowIds,
        report_ids: state.selectedReportIds,
      });
      await refresh();
      void navigate(APP_PATHS.releaseReview);
    } catch (error_) {
      setError(error_ instanceof Error ? error_.message : String(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="new-run-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.newRun.eyebrow")}</p>
        <h2>{t("ui.newRun.title")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
      </div>
      <div className="run-setup redesigned guided">
        <ChangeContextSetup state={state} onChange={update} />
        <IntegratedEnvironmentSetup state={state} onChange={update} />
        <FlowBundleSetup flows={flows} state={state} onChange={update} />
        <ReportContractSetup reports={reports} state={state} onChange={update} />
        {error ? <p className="error" role="alert">{error}</p> : null}
        <button disabled={!canStart || busy} type="button" onClick={() => { void startValidation(); }}>
          {busy ? `${t("wf.setup.startValidation")}…` : t("wf.setup.startValidation")}
        </button>
      </div>
    </section>
  );
}
