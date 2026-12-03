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
  const environment = preview.environment;
  return (
    <dl className="preview-grid compact">
      <dt>
        <HelpLabel help={t("ui.setup.help.environment")}>
          {t("wf.setup.chooseEnvironment")}
        </HelpLabel>
      </dt>
      <dd>
        {environment
          ? `${environment.system} · ${environment.name ?? t("wf.setup.unnamedEnvironment")}`
          : t("wf.setup.missingEnvironment")}
      </dd>
      <dt>
        <HelpLabel help={t("ui.setup.help.initialPrompt")}>
          {t("wf.settings.initialPrompt")}
        </HelpLabel>
      </dt>
      <dd>{preview.environmentPrompt}</dd>
      <dt>
        <HelpLabel help={t("ui.setup.help.flows")}>
          {t("wf.setup.flows")}
        </HelpLabel>
      </dt>
      <dd>{flowCount}</dd>
      <dt>
        <HelpLabel help={t("ui.setup.help.report")}>
          {t("wf.setup.report")}
        </HelpLabel>
      </dt>
      <dd>{reportCount}</dd>
    </dl>
  );
}
