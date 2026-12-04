import "./confidence-speedometer.css";
import { useTranslation } from "../../i18n";
import { confidenceBands } from "./confidence-speedometer-data";
import { ConfidenceContextPanel } from "./ConfidenceContextPanel";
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
          <p>{t("ui.speedometer.intro")}</p>
        </div>
        <span className="confidence-speedometer-lane">
          {t("wf.setup.ready")}
        </span>
      </div>
      <div className="confidence-speedometer-stage">
        <article
          className="confidence-speedometer-gauge-card"
          aria-labelledby="confidence-gauge-title"
        >
          <div className="confidence-speedometer-card-head">
            <div>
              <span>{t("app.layout.confidenceSpeedometer")}</span>
              <strong id="confidence-gauge-title">
                {t("ui.report.runReport")}
              </strong>
            </div>
            <span className="confidence-speedometer-delta">
              {t("ui.report.decisionReadyEvidence")}
            </span>
          </div>
          <div
            className="confidence-gauge"
            role="img"
            aria-label={`${t("ui.report.confidence")} 86%`}
          >
            <svg
              viewBox="0 0 520 330"
              aria-hidden="true"
              className="confidence-gauge-arc"
            >
              <path
                className="confidence-gauge-track"
                d="M 70 260 A 190 190 0 0 1 450 260"
              />
              <path
                className="confidence-gauge-zone blocked"
                d="M 70 260 A 190 190 0 0 1 450 260"
              />
              <path
                className="confidence-gauge-zone investigate"
                d="M 70 260 A 190 190 0 0 1 450 260"
              />
              <path
                className="confidence-gauge-zone review"
                d="M 70 260 A 190 190 0 0 1 450 260"
              />
              <path
                className="confidence-gauge-zone ready"
                d="M 70 260 A 190 190 0 0 1 450 260"
              />
              <line
                className="confidence-gauge-tick major"
                x1="70"
                y1="260"
                x2="96"
                y2="260"
              />
              <line
                className="confidence-gauge-tick"
                x1="104"
                y1="151"
                x2="126"
                y2="164"
              />
              <line
                className="confidence-gauge-tick major"
                x1="260"
                y1="70"
                x2="260"
                y2="98"
              />
              <line
                className="confidence-gauge-tick"
                x1="416"
                y1="151"
                x2="394"
                y2="164"
              />
              <line
                className="confidence-gauge-tick major"
                x1="450"
                y1="260"
                x2="424"
                y2="260"
              />
              <text x="54" y="286">
                0
              </text>
              <text x="82" y="140">
                25
              </text>
              <text x="249" y="52">
                50
              </text>
              <text x="421" y="140">
                75
              </text>
              <text x="452" y="286">
                100
              </text>
            </svg>
            <div className="confidence-gauge-needle" aria-hidden="true" />
            <div className="confidence-gauge-hub" aria-hidden="true" />
            <div className="confidence-gauge-score">
              <strong>86%</strong>
              <span>{t("wf.setup.ready")}</span>
            </div>
          </div>

          <div
            className="confidence-band-list"
            aria-label={t("ui.speedometer.ranges")}
          >
            {confidenceBands.map(([range, label, detail, active]) => (
              <div
                className={`confidence-band${active ? " active" : ""}`}
                key={range}
              >
                <strong>
                  {range} {t(label)}
                </strong>
                <span>{t(detail)}</span>
              </div>
            ))}
          </div>
        </article>

        <ConfidenceContextPanel />
      </div>
    </section>
  );
}
