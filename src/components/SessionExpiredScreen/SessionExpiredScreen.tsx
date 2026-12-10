import { useState } from "react";
import { useTranslation } from "../../i18n";
import { FidesButton } from "../FidesButton/FidesButton";
import { SESSION_EXPIRED_COPY } from "./session-expired-copy";
import "./SessionExpiredScreen.css";
import "./SessionExpiredScreen.parts.css";

// fideslayer/assets is the single source of truth for brand media.
const markLight = new URL(
  "../../../assets/logos/fideslayer-mark-small.svg",
  import.meta.url,
).href;
const markDark = new URL(
  "../../../assets/logos/fideslayer-mark-small-reversed.svg",
  import.meta.url,
).href;

export function SessionExpiredScreen({
  onSignIn,
  onDifferentAccount,
}: {
  onSignIn: () => void;
  onDifferentAccount: () => void;
}) {
  const { locale } = useTranslation();
  const copy = SESSION_EXPIRED_COPY[locale];
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <main
      className="session-expired-screen"
      aria-labelledby="session-expired-title"
    >
      <header className="session-expired-masthead">
        <span className="session-expired-brand">
          <span className="session-expired-mark">
            <img
              alt=""
              aria-hidden="true"
              className="session-expired-light"
              src={markLight}
            />
            <img
              alt=""
              aria-hidden="true"
              className="session-expired-dark"
              src={markDark}
            />
          </span>
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="session-expired-brand-name">FidesLayer</span>
        </span>
        <span className="session-expired-masthead-label">{copy.masthead}</span>
      </header>
      <hr className="session-expired-heavy-rule" />
      <div className="session-expired-section">
        <hr className="session-expired-rule" />
        <span className="session-expired-label">{copy.section}</span>
      </div>
      <div className="session-expired-body">
        <div className="session-expired-text">
          <h1 id="session-expired-title">{copy.title}</h1>
          <p className="session-expired-detail">{copy.detail}</p>
        </div>
        <div className="session-expired-why">
          <button
            aria-controls="session-expired-why"
            aria-expanded={whyOpen}
            className="session-expired-disclosure"
            onClick={() => {
              setWhyOpen((open) => !open);
            }}
            type="button"
          >
            {copy.whyTrigger}
          </button>
          {whyOpen ? (
            <p className="session-expired-detail" id="session-expired-why">
              {copy.whyDetail}
            </p>
          ) : null}
        </div>
      </div>
      <div className="session-expired-actions">
        <FidesButton size="md" type="button" onClick={onSignIn}>
          {copy.action}
        </FidesButton>
        <button
          className="session-expired-link"
          onClick={onDifferentAccount}
          type="button"
        >
          {copy.differentAccount}
        </button>
      </div>
    </main>
  );
}
