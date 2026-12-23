import { VisuallyHidden } from "@mantine/core";
import { detectInboxProvider } from "../../auth/email-links/inbox-providers";
import type { ReactNode } from "react";
import { SwissAuthLayout } from "../../auth/swiss-layout/SwissAuthLayout";
import type { EmailSignInCopy } from "../../auth/email-sign-in/email-sign-in-copy";
import { fillEmail } from "../../auth/email-sign-in/email-sign-in-copy";
import { ArrowIcon } from "./email-sign-in-icons";
import "./styles/universal-email-sign-in.css";
import "./styles/universal-email-link-sent.css";
import "./styles/universal-email-link-sent-track.css";

// Sent, click the link (current), signed in.
function LinkSentTrack({ copy }: { copy: EmailSignInCopy }) {
  return (
    <ol className="ue-track">
      <li className="ue-track-step ue-track-done">
        <span className="ue-track-dot" aria-hidden="true" />
        <span className="swiss-auth-label">{copy.stepSent}</span>
        <VisuallyHidden component="span">{copy.stepDone}</VisuallyHidden>
      </li>
      <li className="ue-track-step ue-track-current" aria-current="step">
        <span className="ue-track-dot" aria-hidden="true" />
        <span className="swiss-auth-label">{copy.stepClick}</span>
        <VisuallyHidden component="span">{copy.stepNotDone}</VisuallyHidden>
      </li>
      <li className="ue-track-step">
        <span className="ue-track-dot" aria-hidden="true" />
        <span className="swiss-auth-label">{copy.stepSignedIn}</span>
        <VisuallyHidden component="span">{copy.stepNotDone}</VisuallyHidden>
      </li>
    </ol>
  );
}

// The "2 / 2 Check inbox" page: one centered column (Figma 5gDIHhJRp7jT7jmJCSWtKA 5:3).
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
  const detected = detectInboxProvider(email);
  return (
    <SwissAuthLayout
      labelledBy="universal-email-sent-title"
      masthead={masthead}
      sectionHeader={sectionHeader}
    >
      <div className="swiss-auth-column ue-link-sent">
        <h1 className="swiss-auth-title" id="universal-email-sent-title">
          {copy.checkInboxTitle}
        </h1>
        <p className="swiss-auth-body-text">
          {fillEmail(copy.checkInboxDetail, email)}
        </p>
        <VisuallyHidden component="p" role="status">
          {fillEmail(copy.sentTo, email)}
        </VisuallyHidden>
        <LinkSentTrack copy={copy} />
        {/* An unknown mail domain has no inbox URL, so it gets no button. */}
        {detected && (
          <a
            className="ue-button ue-button-go"
            href={detected.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {copy.openInbox}
            <ArrowIcon />
          </a>
        )}
        <button
          className="ue-text-link"
          type="button"
          onClick={onUseDifferentEmail}
        >
          {copy.differentEmail}
        </button>
      </div>
      <p className="ue-hint ue-link-sent-spam">{copy.spam}</p>
    </SwissAuthLayout>
  );
}
