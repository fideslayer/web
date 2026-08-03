import type { RunSetupState } from "./runSetup";
import { ReportTemplateEditor } from "../ReportTemplateEditor/ReportTemplateEditor";
import { HelpLabel } from "./SetupHelp";

interface Props {
  state: RunSetupState;
  onChange: (patch: Partial<RunSetupState>) => void;
}

export function ReportContractSetup({ state, onChange }: Props) {
  return (
    <section className="setup-card">
      <p className="eyebrow">5. Report contract</p>
      <h2><HelpLabel help="The Report contract defines what the human reviewer should receive after the Runs finish: questions, sections, and Evidence expectations. Better questions produce clearer blockers and uncertainty." label="Report contract">Build the Report from blocks</HelpLabel></h2>
      <p className="muted">Drag sections, questions, and evidence components into the order the reviewer should read them.</p>
      <ReportTemplateEditor blocks={state.reportBlocks} onChange={(reportBlocks) => onChange({ reportBlocks })} />
    </section>
  );
}
