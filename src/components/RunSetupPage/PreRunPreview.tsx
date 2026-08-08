import type { SetupReadiness } from "./runSetupSteps";
import type { RunPreview } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";
interface Props { busy: boolean; error: string | null; preview: RunPreview; readiness: SetupReadiness; onJump?: (index: number) => void; onStart: () => void; }
export function PreRunPreview({ busy, error, preview, readiness, onStart }: Props) {
  const { t } = useTranslation(); const canSave = readiness.environment && readiness.mission && !busy;
  return <section className="setup-preview run-receipt"><div className="receipt-header"><div><p className="eyebrow">Flow summary</p><h2>{t("wf.setup.ready")}</h2></div><span className={`receipt-state ${canSave ? "ready" : "missing"}`}>{canSave ? t("wf.setup.ready") : "Incomplete"}</span></div><dl className="preview-grid compact"><dt><HelpLabel help="The selected System resolves its managed default Environment internally.">{t("wf.setup.system")}</HelpLabel></dt><dd>{preview.environment}</dd><dt>{t("wf.setup.mission")}</dt><dd>{preview.mission}</dd><dt>{t("wf.setup.agentCount")}</dt><dd>{preview.agentCount ?? t("wf.setup.agentCount")}</dd></dl><PreviewList title={t("wf.setup.report")} items={preview.questions} />{error && <div className="error">{error}</div>}<button className="start-run-button" disabled={!canSave} type="button" onClick={onStart}>{busy ? "Saving Flow…" : "Save Flow"}</button><p className="receipt-footnote">This saves a reusable Flow. Choose a Change only when you create a Validation.</p></section>;
}
function PreviewList({ title, items }: { title: string; items: string[] }) { return <div className="receipt-section"><strong>{title}</strong><ul className="preview-list">{items.map((item) => <li key={item}>{item}</li>)}</ul></div>; }
