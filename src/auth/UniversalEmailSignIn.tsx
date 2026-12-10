import type { FormEvent } from "react";
import { useRef, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { Masthead } from "../components/Masthead";
import { SectionHeader } from "../components/SectionHeader";
import "../components/UniversalEmailSignInPage/universal-email-step.css";
import { EmailEntryContent } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import type { EmailEntryPhase } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import { LinkSentContent } from "../components/UniversalEmailSignInPage/LinkSentContent";
import { useTranslation } from "../i18n";
import { startEmailCodeLogin } from "./email-code-login";
import { sendMagicLink } from "./magic-link";
import { SwissAuthLayout } from "./SwissAuthLayout";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

export function UniversalEmailSignIn({
  loginWithRedirect,
  returnTo = "/",
  initialLinkSent = false,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo?: string;
  initialLinkSent?: boolean;
}) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<EmailEntryPhase | "sent">(
    initialLinkSent ? "sent" : "idle",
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
      setCodeError(t("app.auth.magicLink.codeError"));
      setCodeBusy(false);
    }
  };

  const masthead = (
    <Masthead
      brand={t("app.brand.name")}
      label={t("app.auth.signIn.section")}
    />
  );

  if (phase === "sent") {
    return (
      <SwissAuthLayout
        labelledBy="universal-email-sent-title"
        masthead={masthead}
        sectionHeader={
          <StepHeader
            step="2 / 2"
            label={t("app.auth.magicLink.checkInboxStep")}
          />
        }
      >
        <LinkSentContent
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
        <StepHeader step="1 / 2" label={t("app.auth.signIn.section")} />
      }
    >
      <EmailEntryContent
        address={address}
        codeBusy={codeBusy}
        codeError={codeError}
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

function StepHeader({ step, label }: { step: string; label: string }) {
  return (
    <div className="ue-step">
      <span className="swiss-auth-label">{step}</span>
      <div className="ue-step-rule">
        <SectionHeader label={label} />
      </div>
    </div>
  );
}
