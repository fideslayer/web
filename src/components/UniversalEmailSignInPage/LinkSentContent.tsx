import {
  detectInboxProvider,
  inboxProviders,
} from "../../auth/email-links/inbox-providers";
import type { ReactNode } from "react";
import { SwissAuthLayout } from "../../auth/swiss-layout/SwissAuthLayout";
import type { EmailSignInCopy } from "../../auth/email-sign-in/email-sign-in-copy";
import { fillEmail } from "../../auth/email-sign-in/email-sign-in-copy";
import { ArrowIcon, CheckIcon } from "./email-sign-in-icons";
import "./styles/universal-email-sign-in.css";
import "./styles/universal-email-link-sent.css";

// Body of the "2 / 2 Check inbox" screen. The parent wraps it in SwissAuthLayout.
function LinkSentContent({
  copy,
  email,
}: {
  copy: EmailSignInCopy;
  email: string;
}) {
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

// Figma 98:6160 anchors these actions to the bottom of the page: SwissAuthLayout footer.
function LinkSentActions({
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
    <div className="ue-link-sent-actions">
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
        <ArrowIcon />
      </button>
    </div>
  );
}

// The "2 / 2 Check inbox" page: content in the body, actions in the footer.
export function LinkSentScreen({
  copy,
  email,
  masthead,
  onUseDifferentEmail,
  sectionHeader,
}: {
  copy: EmailSignInCopy;
  email: string;
  masthead: ReactNode;
  onUseDifferentEmail: () => void;
  sectionHeader: ReactNode;
}) {
  return (
    <SwissAuthLayout
      footer={
        <LinkSentActions
          copy={copy}
          email={email}
          onUseDifferentEmail={onUseDifferentEmail}
        />
      }
      labelledBy="universal-email-sent-title"
      masthead={masthead}
      sectionHeader={sectionHeader}
    >
      <LinkSentContent copy={copy} email={email} />
    </SwissAuthLayout>
  );
}
