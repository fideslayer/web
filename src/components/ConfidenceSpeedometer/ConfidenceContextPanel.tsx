import { useTranslation } from "../../i18n";
import { confidenceSignals } from "./confidence-speedometer-data";

export function ConfidenceContextPanel() {
  const { t } = useTranslation();
  return (
    <aside
      className="confidence-speedometer-context"
      aria-label={t("ui.speedometer.contextLabel")}
    >
      <section className="confidence-context-card">
        <h3>{t("ui.speedometer.inputsTitle")}</h3>
        <ul className="confidence-signal-list">
          {confidenceSignals.map(([label, detail, badge, tone]) => (
            <li key={label}>
              <div>
                <strong>{t(label)}</strong>
                <span>{t(detail)}</span>
              </div>
              <em className={tone}>{t(badge)}</em>
            </li>
          ))}
        </ul>
      </section>

      <section className="confidence-context-card">
        <h3>{t("ui.speedometer.supportingTitle")}</h3>
        <p>{t("ui.speedometer.supportingBody")}</p>
      </section>

      <section className="confidence-speedometer-callout">
        <div>
          <strong>{t("ui.speedometer.calloutTitle")}</strong>
          <span>{t("ui.review.title")}</span>
        </div>
        <button type="button" className="secondary">
          {t("wf.setup.review")}
        </button>
      </section>
    </aside>
  );
}
