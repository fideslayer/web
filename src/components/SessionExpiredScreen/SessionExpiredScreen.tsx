import { useState } from "react";
import { SwissAuthLayout } from "../../auth/SwissAuthLayout";
import { useTranslation } from "../../i18n";
import { Masthead } from "../Masthead";
import { SectionHeader } from "../SectionHeader";
import { SESSION_EXPIRED_COPY } from "./session-expired-copy";
import "./SessionExpiredScreen.css";

export function SessionExpiredScreen({
  onSignIn,
  onDifferentAccount,
  returnTo,
}: {
  onSignIn: () => void;
  onDifferentAccount: () => void;
  returnTo: string;
}) {
  const { locale } = useTranslation();
  const copy = SESSION_EXPIRED_COPY[locale];
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <SwissAuthLayout
      footer={
        <div className="session-expired-actions">
          <button
            className="session-expired-action"
            onClick={onSignIn}
            type="button"
          >
            {copy.action}
          </button>
          <button
            className="session-expired-link"
            onClick={onDifferentAccount}
            type="button"
          >
            {copy.differentAccount}
          </button>
        </div>
      }
      labelledBy="session-expired-title"
      masthead={<Masthead brand="FidesLayer" label={copy.masthead} />}
      sectionHeader={<SectionHeader label={copy.section} />}
    >
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="session-expired-title">
          {copy.title}
        </h1>
        <p className="swiss-auth-body-text">{copy.detail}</p>
        <p className="session-expired-return">
          <span className="swiss-auth-label">{copy.afterSignIn}</span>
          <span className="session-expired-return-path">{returnTo}</span>
        </p>
      </div>
      <div className="swiss-auth-column">
        <button
          aria-controls="session-expired-why"
          aria-expanded={whyOpen}
          className="session-expired-disclosure"
          onClick={() => {
            setWhyOpen((open) => !open);
          }}
          type="button"
        >
          <span aria-hidden="true" className="session-expired-chevron" />
          {copy.whyTrigger}
        </button>
        {whyOpen ? (
          <div className="session-expired-why" id="session-expired-why">
            {copy.whyParagraphs.map((paragraph) => (
              <p className="swiss-auth-body-text" key={paragraph}>
                {paragraph}
              </p>
            ))}
          </div>
        ) : null}
      </div>
    </SwissAuthLayout>
  );
}
