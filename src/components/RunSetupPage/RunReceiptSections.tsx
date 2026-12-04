import type { SetupReadiness, SetupStepKey } from "./runSetupSteps";
import { useTranslation } from "../../i18n";

export function ReceiptChecklist({
  onJump,
  readiness,
}: {
  onJump?: (index: number) => void;
  readiness: SetupReadiness;
}) {
  const { t } = useTranslation();
  const items: {
    key: SetupStepKey;
    label: string;
    ready: boolean;
    step: number;
  }[] = [
    {
      key: "change",
      label: t("wf.setup.changeContext"),
      ready: readiness.change,
      step: 0,
    },
    {
      key: "environment",
      label: t("wf.setup.system"),
      ready: readiness.environment,
      step: 1,
    },
    {
      key: "flows",
      label: t("wf.setup.flows"),
      ready: readiness.flows,
      step: 2,
    },
    {
      key: "report",
      label: t("wf.setup.reportContract"),
      ready: readiness.report,
      step: 3,
    },
  ];
  return (
    <ul className="receipt-checklist">
      {items.map((item) => (
        <li className={item.ready ? "ready" : "missing"} key={item.key}>
          <span>
            {item.ready
              ? String.fromCodePoint(0x2713)
              : String.fromCodePoint(0x21)}
          </span>
          <button
            disabled={!onJump || item.ready}
            type="button"
            onClick={() => onJump?.(item.step)}
          >
            {item.ready
              ? item.label
              : t("wf.setup.reviewItem", { label: item.label })}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function RunPhases() {
  const { t } = useTranslation();
  return (
    <div className="run-phases">
      <strong>{t("wf.setup.startValidation")}</strong>
      <ol>
        <li>{t("ui.report.headlineProgress")}</li>
        <li>{t("ui.coverage.state.running")}</li>
        <li>{t("ui.setup.phase.collectingEvidence")}</li>
        <li>{t("ui.setup.phase.reportReady")}</li>
        <li>{t("ui.report.headlineReady")}</li>
      </ol>
    </div>
  );
}
