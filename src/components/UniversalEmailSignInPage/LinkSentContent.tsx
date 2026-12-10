import { inboxProviders } from "../../auth/inbox-providers";
import { useTranslation } from "../../i18n";
import { CheckIcon } from "./email-sign-in-icons";
import "./universal-email-link-sent.css";

// Body of the "2 / 2 Check inbox" screen. The parent wraps it in SwissAuthLayout.
export function LinkSentContent({
  email,
  onUseDifferentEmail,
}: {
  email: string;
  onUseDifferentEmail: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="universal-email-sent-title">
          {t("app.auth.magicLink.checkInboxTitle")}
        </h1>
        <p className="swiss-auth-body-text">
          {t("app.auth.magicLink.checkInboxDetail", { email })}
        </p>
      </div>
      <div className="swiss-auth-column">
        <div className="swiss-auth-progress-status ue-success" role="status">
          <CheckIcon />
          <span className="swiss-auth-label">
            {t("app.auth.magicLink.sentTo", { email })}
          </span>
        </div>
        <p className="ue-hint">{t("app.auth.magicLink.spam")}</p>
        <div className="ue-inbox">
          <p className="swiss-auth-label">
            {t("app.auth.magicLink.openInbox")}
          </p>
          <ul className="ue-inbox-links">
            {inboxProviders.map((provider) => (
              <li key={provider.name}>
                <a
                  className="ue-inbox-link"
                  href={provider.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {provider.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <button
          className="ue-button ue-button-ink"
          type="button"
          onClick={onUseDifferentEmail}
        >
          {t("app.auth.magicLink.differentEmail")}
        </button>
      </div>
    </>
  );
}
