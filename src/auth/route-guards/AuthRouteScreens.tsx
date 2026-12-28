import { ActionButton } from "../../components/ActionButton/ActionButton";
import { Masthead } from "../../components/Masthead";
import { Rule } from "../../components/Rule";
import { SectionHeader } from "../../components/SectionHeader";
import { StatusLine } from "../../components/StatusLine/StatusLine";
import { SwissAuthLayout } from "../swiss-layout/SwissAuthLayout";
import { useTranslation } from "../../i18n";

export function AuthLoadingScreen() {
  const { t } = useTranslation();
  return (
    <SwissAuthLayout
      labelledBy="auth-loading-title"
      masthead={
        <Masthead
          brand={t("app.brand.name")}
          label={t("app.auth.checkingSession.signIn")}
        />
      }
      sectionHeader={
        <SectionHeader label={t("app.auth.checkingSession.session")} />
      }
    >
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="auth-loading-title">
          {t("app.auth.checkingSession.title")}
        </h1>
        <p className="swiss-auth-body-text">
          {t("app.auth.checkingSession.detail")}
        </p>
      </div>
      <div aria-busy="true" className="swiss-auth-column" role="status">
        <div className="swiss-auth-progress-status">
          {/* Mask from public/, not inline svg: inline path data lands in the JS bundle. */}
          <span aria-hidden="true" className="swiss-auth-icon" />
          <span className="swiss-auth-label">
            {t("app.auth.checkingSession.progress")}
          </span>
        </div>
        <Rule variant="bar" />
      </div>
    </SwissAuthLayout>
  );
}

// Shows only the detail text: provider error codes stay out of the status line.
export function AuthErrorScreen({
  detail,
  onSignOut,
}: {
  detail: string;
  onSignOut: () => void;
}) {
  const { t } = useTranslation();
  return (
    <SwissAuthLayout
      labelledBy="auth-error-title"
      masthead={
        <Masthead
          brand={t("app.brand.name")}
          label={t("app.auth.checkingSession.signIn")}
        />
      }
      sectionHeader={<SectionHeader label={t("app.auth.error.section")} />}
    >
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="auth-error-title">
          {t("app.auth.error.title")}
        </h1>
        <p className="swiss-auth-body-text">{t("app.auth.error.body")}</p>
      </div>
      <StatusLine tone="error">{detail}</StatusLine>
      <ActionButton onClick={onSignOut}>{t("app.auth.signOut")}</ActionButton>
    </SwissAuthLayout>
  );
}
