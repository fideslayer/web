import { Masthead } from "../../components/Masthead";
import { Rule } from "../../components/Rule";
import { SectionHeader } from "../../components/SectionHeader";
import { useTranslation } from "../../i18n";
import { SwissAuthLayout } from "../swiss-layout/SwissAuthLayout";
import "./missing-auth0-config.css";

export function MissingAuth0ConfigScreen({ missing }: { missing: string[] }) {
  const { t } = useTranslation();
  return (
    <SwissAuthLayout
      labelledBy="auth-config-title"
      masthead={
        <Masthead
          brand={t("app.brand.name")}
          label={t("app.auth.checkingSession.signIn")}
        />
      }
      sectionHeader={
        <div className="missing-auth0-section">
          <SectionHeader label={t("app.auth.config.section")} />
        </div>
      }
    >
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="auth-config-title">
          {t("app.auth.config.title")}
        </h1>
        <p className="swiss-auth-body-text">{t("app.auth.config.detail")}</p>
      </div>
      <div className="swiss-auth-column">
        <p className="missing-auth0-heading">
          {t("app.auth.config.missingSettings")}
        </p>
        <ul className="missing-auth0-list">
          {missing.map((name) => (
            <li className="missing-auth0-list-item" key={name}>
              <Rule />
              <div className="missing-auth0-row">
                <span className="missing-auth0-name">{name}</span>
                <span className="missing-auth0-status">
                  {t("app.auth.config.missingStatus")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SwissAuthLayout>
  );
}
