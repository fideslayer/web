import type { RunSetupState } from "./runSetup";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ReportContractSetup({ state, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <section className="setup-card">
      <p className="eyebrow">5. {t("wf.setup.reportContract")}</p>
      <h2><HelpLabel help={t("ui.report.evidenceDetails")} label={t("wf.setup.reportContract")}>{t("wf.setup.reportContract")}</HelpLabel></h2>
      <p className="muted">{t("ui.report.runContext")}</p>
      <ReportTemplateEditor blocks={state.reportBlocks} onChange={(reportBlocks) => onChange({ reportBlocks })} />
    </section>
  );
}
