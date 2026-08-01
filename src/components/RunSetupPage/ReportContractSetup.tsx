import type { RunSetupState } from "./runSetup";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ReportContractSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">5. Report contract</p>
      <h2>Build the Report from blocks</h2>
      <p className="muted">Drag sections, questions, and evidence components into the order the reviewer should read them.</p>
      <ReportTemplateEditor blocks={state.reportBlocks} onChange={(reportBlocks) => onChange({ reportBlocks })} />
    </section>
  );
}
