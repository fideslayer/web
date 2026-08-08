import { Link } from "react-router-dom";
import { Info, Settings2, Sparkles } from "lucide-react";
import { useTranslation } from "../i18n";
import { APP_PATHS } from "./paths";
import "./onboarding.css";

export function OnboardingPage() {
  const { t } = useTranslation();

  return (
    <section className="onboarding-page" aria-labelledby="onboarding-title">
      <div className="onboarding-header">
        <div>
          <p className="eyebrow">{t("onboarding.eyebrow")}</p>
          <h1 id="onboarding-title">{t("onboarding.title")}</h1>
          <p className="onboarding-description">
            {t("onboarding.description")}
          </p>
        </div>
        <Link className="onboarding-back-link" to={APP_PATHS.home}>
          {t("onboarding.back")}
        </Link>
      </div>

      <div className="onboarding-options" aria-label={t("onboarding.options")}>
        <article className="onboarding-choice onboarding-choice-guided">
          <div className="onboarding-choice-icon" aria-hidden="true">
            <Sparkles size={24} strokeWidth={2} />
          </div>
          <div className="onboarding-choice-content">
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <p className="onboarding-choice-label">01 · Guided</p>
            <h2>{t("onboarding.guided.title")}</h2>
            <p>{t("onboarding.guided.description")}</p>
            <Link
              className="onboarding-choice-action onboarding-choice-action-primary"
              to={`${APP_PATHS.assistant}?onboarding=1`}
            >
              {t("onboarding.guided.action")}
            </Link>
          </div>
        </article>

        <article className="onboarding-choice onboarding-choice-manual">
          <div className="onboarding-choice-icon" aria-hidden="true">
            <Settings2 size={24} strokeWidth={2} />
          </div>
          <div className="onboarding-choice-content">
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <p className="onboarding-choice-label">02 · Manual</p>
            <h2>{t("onboarding.manual.title")}</h2>
            <p>{t("onboarding.manual.description")}</p>
            <Link className="onboarding-choice-action" to={APP_PATHS.newSystem}>
              {t("onboarding.manual.action")}
            </Link>
          </div>
        </article>
      </div>

      <p className="onboarding-note">
        <Info aria-hidden="true" size={16} strokeWidth={2} />
        {t("onboarding.note")}
      </p>
    </section>
  );
}
