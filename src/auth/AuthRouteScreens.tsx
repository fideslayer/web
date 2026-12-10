import { Masthead } from "../components/Masthead";
import { Rule } from "../components/Rule";
import { SectionHeader } from "../components/SectionHeader";
import { useTranslation } from "../i18n";
import { SwissAuthLayout } from "./SwissAuthLayout";
import "./swiss-auth-error.css";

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
          <HourglassIcon />
          <span className="swiss-auth-label">
            {t("app.auth.checkingSession.progress")}
          </span>
        </div>
        <Rule variant="bar" />
      </div>
    </SwissAuthLayout>
  );
}

function HourglassIcon() {
  return (
    <svg
      aria-hidden="true"
      className="swiss-auth-icon"
      fill="currentColor"
      focusable="false"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M4.5 0C3.67031 0 3 0.670312 3 1.5C3 2.32969 3.67031 3 4.5 3V3.51562C4.5 5.50313 5.29219 7.41094 6.69844 8.81719L9.88125 12L6.69844 15.1828C5.29219 16.5891 4.5 18.4969 4.5 20.4844V21C3.67031 21 3 21.6703 3 22.5C3 23.3297 3.67031 24 4.5 24H19.5C20.3297 24 21 23.3297 21 22.5C21 21.6703 20.3297 21 19.5 21V20.4844C19.5 18.4969 18.7078 16.5891 17.3016 15.1828L14.1187 12L17.3016 8.81719C18.7078 7.41094 19.5 5.50313 19.5 3.51562V3C20.3297 3 21 2.32969 21 1.5C21 0.670312 20.3297 0 19.5 0H4.5ZM7.5 3.51562V3H16.5V3.51562C16.5 4.40625 16.2375 5.26875 15.75 6H8.25C7.76719 5.26875 7.5 4.40625 7.5 3.51562ZM8.25 18C8.41406 17.7516 8.60625 17.5172 8.81719 17.3016L12 14.1188L15.1828 17.3016C15.3984 17.5172 15.5859 17.7516 15.7547 18H8.25Z" />
    </svg>
  );
}

// ponytail: raw error messages can carry provider codes, so the screen shows one fixed safe sentence.
// Drop the detail prop from callers when AuthenticatedRoute.tsx is next edited.
export function AuthErrorScreen({
  onSignOut,
}: {
  detail?: string;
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
      <div className="swiss-auth-column">
        <div className="swiss-auth-status" role="alert">
          <span
            aria-hidden="true"
            className="swiss-auth-icon swiss-auth-icon-xmark"
          />
          <span className="swiss-auth-status-text">
            {t("app.auth.error.status")}
          </span>
        </div>
        <button className="swiss-auth-action" onClick={onSignOut} type="button">
          <span className="swiss-auth-action-label">
            {t("app.auth.signOut")}
          </span>
          <span
            aria-hidden="true"
            className="swiss-auth-icon swiss-auth-icon-arrow"
          />
        </button>
      </div>
    </SwissAuthLayout>
  );
}
