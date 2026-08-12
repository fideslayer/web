import "./confidence-speedometer.css";
import { useTranslation } from "../../i18n";
import { ConfidenceGaugeCard } from "./ConfidenceGaugeCard";
import { ConfidenceContextPanels } from "./ConfidenceContextPanels";

export function ConfidenceSpeedometerPage() {
  const { t } = useTranslation();
  return (
    <section
      className="confidence-speedometer-page"
      aria-labelledby="confidence-speedometer-title"
    >
      <p className="eyebrow">{t("app.layout.confidenceSpeedometer")}</p>
      <div className="confidence-speedometer-header">
        <div>
          <h2 id="confidence-speedometer-title">{t("ui.report.confidence")}</h2>
          <p>{t("ui.report.confidence")}</p>
        </div>
        <span className="confidence-speedometer-lane">
          {t("wf.setup.ready")}
        </span>
      </div>

      <div className="confidence-speedometer-stage">
        <ConfidenceGaugeCard />
        <ConfidenceContextPanels />
      </div>
    </section>
  );
}
