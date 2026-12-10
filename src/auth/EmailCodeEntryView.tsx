import { Masthead } from "../components/Masthead";
import { SectionHeader } from "../components/SectionHeader";
import { useTranslation } from "../i18n";
import { fill, useEmailCodeCopy } from "./email-code.translation";
import { EmailCodeCells } from "./EmailCodeCells";
import {
  EmailCodeStatusLine,
  type EmailCodeStatus,
} from "./EmailCodeStatusLine";
import { SwissAuthLayout } from "./SwissAuthLayout";
import "./email-code-actions.css";

// Presentational only: the container owns state, timers and the Auth0 calls.
export function EmailCodeEntryView({
  email,
  status,
  code,
  cooldownSeconds,
  onCodeChange,
  onResend,
  onUseDifferentEmail,
}: {
  email: string;
  status: EmailCodeStatus;
  code: string;
  cooldownSeconds: number;
  onCodeChange: (code: string) => void;
  onResend: () => void;
  onUseDifferentEmail: () => void;
}) {
  const { t } = useTranslation();
  const copy = useEmailCodeCopy();
  const verifying = status === "verifying";
  const cooling = cooldownSeconds > 0;
  const showResendLink = status !== "expired" && status !== "tooMany";

  return (
    <SwissAuthLayout
      footer={
        <>
          {status === "expired" ? (
            <button
              className="email-code-primary"
              disabled={cooling || verifying}
              onClick={onResend}
              type="button"
            >
              {copy.sendNew}
              <ArrowIcon />
            </button>
          ) : null}
          {showResendLink ? (
            <button
              className="email-code-link"
              disabled={cooling || verifying}
              onClick={onResend}
              type="button"
            >
              {cooling
                ? fill(copy.resendIn, { seconds: cooldownSeconds })
                : copy.resend}
            </button>
          ) : null}
          <button
            className="email-code-link"
            disabled={verifying}
            onClick={onUseDifferentEmail}
            type="button"
          >
            {copy.differentEmail}
          </button>
        </>
      }
      labelledBy="email-code-title"
      masthead={
        <Masthead
          brand={t("app.brand.name")}
          label={t("app.auth.checkingSession.signIn")}
        />
      }
      sectionHeader={<SectionHeader label={copy.step} number="2 / 2" />}
    >
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="email-code-title">
          {copy.title}
        </h1>
        <p className="swiss-auth-body-text">{copy.detail}</p>
      </div>
      <div className="swiss-auth-column">
        <EmailCodeStatusLine email={email} status={status} />
        <span className="swiss-auth-label" id="email-code-label">
          {copy.label}
        </span>
        <EmailCodeCells
          code={code}
          disabled={verifying}
          error={status === "wrong"}
          onCodeChange={onCodeChange}
        />
        <p className="email-code-note">{fill(copy.sentTo, { email })}</p>
        <p className="email-code-note">{copy.spamHint}</p>
      </div>
    </SwissAuthLayout>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="email-code-arrow"
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}
