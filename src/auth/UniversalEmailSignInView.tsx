import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { Masthead } from "../components/Masthead";
import { SectionHeader } from "../components/SectionHeader";
import { EmailEntryContent } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import type { EmailEntryPhase } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import { LinkSentContent } from "../components/UniversalEmailSignInPage/LinkSentContent";
import "../components/UniversalEmailSignInPage/universal-email-step.css";
import { useTranslation } from "../i18n";
import { startEmailCodeLogin } from "./email-code-login";
import { EMAIL_SIGN_IN_COPY } from "./email-sign-in-copy";
import { sendMagicLink } from "./magic-link";
import { SwissAuthLayout } from "./SwissAuthLayout";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

// Loaded lazily from UniversalEmailSignIn so this code and its copy stay out of the shared app bundle.
export default function UniversalEmailSignInView({
  loginWithRedirect,
  returnTo,
  initialEmail,
  initialPhase,
  initialLinkSent,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo: string;
  initialEmail: string;
  initialPhase: EmailEntryPhase;
  initialLinkSent: boolean;
}) {
  const { t, locale } = useTranslation();
  const copy = EMAIL_SIGN_IN_COPY[locale];
  const [email, setEmail] = useState(initialEmail);
  const [phase, setPhase] = useState<EmailEntryPhase | "sent">(
    initialLinkSent ? "sent" : initialPhase,
  );
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const address = email.trim();

  // sendMagicLink navigates through loginWithRedirect; "sent" is the state after it resolves.
  const handleSendLink = async () => {
    if (!formRef.current?.reportValidity()) return;
    setPhase("sending");
    try {
      await sendMagicLink(address, returnTo, loginWithRedirect);
      setPhase("sent");
    } catch {
      setPhase("error");
    }
  };

  const handleSendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCodeBusy(true);
    setCodeError(null);
    try {
      await startEmailCodeLogin(loginWithRedirect, returnTo, address);
    } catch {
      setCodeError(copy.codeError);
      setCodeBusy(false);
    }
  };

  const masthead = (
    <Masthead
      brand={t("app.brand.name")}
      label={t("app.auth.checkingSession.signIn")}
    />
  );

  if (phase === "sent") {
    return (
      <SwissAuthLayout
        labelledBy="universal-email-sent-title"
        masthead={masthead}
        sectionHeader={
          <div className="ue-step">
            <span className="swiss-auth-label">2 / 2</span>
            <div className="ue-step-rule">
              <SectionHeader label={copy.checkInboxStep} />
            </div>
          </div>
        }
      >
        <LinkSentContent
          copy={copy}
          email={address}
          onUseDifferentEmail={() => {
            setPhase("idle");
          }}
        />
      </SwissAuthLayout>
    );
  }

  return (
    <SwissAuthLayout
      labelledBy="universal-email-title"
      masthead={masthead}
      sectionHeader={
        <div className="ue-step">
          <span className="swiss-auth-label">1 / 2</span>
          <div className="ue-step-rule">
            <SectionHeader label={copy.section} />
          </div>
        </div>
      }
    >
      <EmailEntryContent
        address={address}
        codeBusy={codeBusy}
        codeError={codeError}
        copy={copy}
        email={email}
        formRef={formRef}
        onEmailChange={setEmail}
        onSendCode={(event) => {
          void handleSendCode(event);
        }}
        onSendLink={() => {
          void handleSendLink();
        }}
        phase={phase}
      />
    </SwissAuthLayout>
  );
}
