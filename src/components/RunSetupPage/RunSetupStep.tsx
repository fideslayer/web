// screenshot-policy: nonvisual-query-rewire (Registry report type only)
import type { Flow, SystemReport } from "../../api";
import { useTranslation } from "../../i18n";
import { ChangeContextSetup } from "./ChangeContextSetup";
import { FlowBundleSetup } from "./FlowBundleSetup";
import { IntegratedEnvironmentSetup } from "./IntegratedEnvironmentSetup";
import { ReportContractSetup } from "./ReportContractSetup";
import type { RunSetupState } from "./runSetup";
import type { SetupStepKey } from "./runSetupSteps";

interface Props {
  flows: Flow[];
  reports: SystemReport[];
  state: RunSetupState;
  step: SetupStepKey;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function RunSetupStep({ flows, reports, state, step, onChange }: Props) {
  switch (step) {
    case "change":
      return <ChangeContextSetup state={state} onChange={onChange} />;
    case "environment":
      return <IntegratedEnvironmentSetup state={state} onChange={onChange} />;
    case "flows":
      return (
        <FlowBundleSetup flows={flows} state={state} onChange={onChange} />
      );
    case "report":
      return (
        <ReportContractSetup
          reports={reports}
          state={state}
          onChange={onChange}
        />
      );
    case "review":
      return <ReviewStep />;
  }
}

function ReviewStep() {
  const { t } = useTranslation();
  return (
    <div className="setup-card review-step">
      <p className="eyebrow">{t("wf.setup.review")}</p>
      <h2>{t("wf.setup.reviewStart")}</h2>
      <p>{t("wf.setup.ready")}</p>
    </div>
  );
}
