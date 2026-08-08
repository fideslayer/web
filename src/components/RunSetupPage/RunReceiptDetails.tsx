import type { RunPreview } from "./runSetup";
import { HelpLabel } from "./SetupHelp";
import { useTranslation } from "../../i18n";

interface Props {
  flowCount: number;
  preview: RunPreview;
  reportCount: number;
}

export function RunReceiptDetails({ flowCount, preview, reportCount }: Props) {
  const { t } = useTranslation();
  return (
    <dl className="preview-grid compact">
      <dt>
        <HelpLabel help="The selected System resolves its managed default Environment and target site internally for every Run in this Validation.">
          {t("wf.setup.system")}
        </HelpLabel>
      </dt>
      <dd>{preview.environment}</dd>
      <dt>
        <HelpLabel help={t("wf.settings.accessPolicy")}>
          {t("wf.settings.accessPolicy")}
        </HelpLabel>
      </dt>
      <dd>{preview.accessPolicy}</dd>
      <dt>
        <HelpLabel help="Each selected saved Flow becomes one backend-started Run. The grouped result becomes one reviewable Validation receipt.">
          {t("wf.setup.flows")}
        </HelpLabel>
      </dt>
      <dd>{flowCount}</dd>
      <dt>
        <HelpLabel help="Selected workspace Reports define the reusable questions and evidence requirements for this Validation.">
          {t("wf.setup.report")}
        </HelpLabel>
      </dt>
      <dd>{reportCount}</dd>
      <dt>
        <HelpLabel help="System policy controls who may trigger this Validation and view the resulting Report and Evidence.">
          {t("wf.settings.accessPolicy")}
        </HelpLabel>
      </dt>
      <dd>{t("wf.settings.accessPolicy")}</dd>
    </dl>
  );
}
