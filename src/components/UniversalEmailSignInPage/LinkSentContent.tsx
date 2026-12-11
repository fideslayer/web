import {
  detectInboxProvider,
  inboxProviders,
} from "../../auth/inbox-providers";
import type { EmailSignInCopy } from "../../auth/email-sign-in-copy";
import { fillEmail } from "../../auth/email-sign-in-copy";
import { ArrowIcon, CheckIcon } from "./email-sign-in-icons";
import "./universal-email-sign-in.css";
import "./universal-email-link-sent.css";

// Body of the "2 / 2 Check inbox" screen. The parent wraps it in SwissAuthLayout.
export function LinkSentContent({
  copy,
  email,
  onUseDifferentEmail,
}: {
  copy: EmailSignInCopy;
  email: string;
  onUseDifferentEmail: () => void;
}) {
  const detected = detectInboxProvider(email);
  return (
    <>
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="universal-email-sent-title">
          {copy.checkInboxTitle}
        </h1>
        <p className="swiss-auth-body-text">
          {fillEmail(copy.checkInboxDetail, email)}
        </p>
      </div>
      <div className="swiss-auth-column">
        <div className="swiss-auth-progress-status ue-success" role="status">
          <CheckIcon />
          <span className="swiss-auth-label">
            {fillEmail(copy.sentTo, email)}
          </span>
        </div>
        <p className="ue-hint">{copy.spam}</p>
        <div className="ue-options" data-visible="true">
          {/* Design 98:6160 always shows "Open inbox"; an unknown mail domain opens the default mail app. */}
          <a
            className="ue-button ue-button-go"
            href={detected?.url ?? "mailto:"}
            target={detected ? "_blank" : undefined}
            rel={detected ? "noopener noreferrer" : undefined}
          >
            {copy.openInbox}
            <ArrowIcon />
          </a>
          <button
            className="ue-button ue-button-ink"
            type="button"
            onClick={onUseDifferentEmail}
          >
            {copy.differentEmail}
          </button>
        </div>
        <div className="ue-inbox">
          <p className="swiss-auth-label">{copy.otherInboxes}</p>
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
      </div>
    </>
  );
}
