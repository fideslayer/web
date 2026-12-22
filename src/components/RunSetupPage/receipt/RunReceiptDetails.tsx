import type { RunPreview } from "../runSetup";
import { HelpLabel } from "../setup-steps/SetupHelp";
import { useTranslation } from "../../../i18n";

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
        <HelpLabel help="The selected Environment adds a saved access instruction to this Run.">
          {t("wf.setup.chooseEnvironment")}
        </HelpLabel>
      </dt>
      <dd>{preview.environment}</dd>
      <dt>
        <HelpLabel help="This saved prompt tells the agent how to access the selected environment.">
          {t("wf.settings.initialPrompt")}
        </HelpLabel>
      </dt>
      <dd>{preview.environmentPrompt}</dd>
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
    </dl>
  );
}
