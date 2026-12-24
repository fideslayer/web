import type { FormEvent } from "react";
import { Suspense, useRef, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { Masthead } from "../../components/Masthead";
import { SectionHeader } from "../../components/SectionHeader";
import { EmailEntryContent } from "../../components/UniversalEmailSignInPage/EmailEntryContent";
import type { EmailEntryPhase } from "../../components/UniversalEmailSignInPage/EmailEntryContent";
import { LinkSentScreen } from "../../components/UniversalEmailSignInPage/LinkSentContent";
import { useTranslation } from "../../i18n";
import { LazyEmailCodeEntry } from "../email-sign-in/EmailCodeEntryOnDemand";
import { EMAIL_SIGN_IN_COPY } from "../email-sign-in/email-sign-in-copy";
import { sendMagicLink } from "../magic-link/magic-link";
import { reportSignInFailure } from "../diagnostics/sign-in-failure/report-sign-in-failure";
import { useSendEmailCode } from "../email-sign-in/use-send-email-code";
import { SwissAuthLayout } from "../swiss-layout/SwissAuthLayout";
import type { SignInState } from "../sign-in-state/last-sign-in";
import { captureSignInEvent } from "../sign-in-state/sign-in-events";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

// Loaded lazily from UniversalEmailSignIn so this code and its copy stay out of the shared app bundle.
export default function UniversalEmailSignInView({
  loginWithRedirect,
  returnTo,
  initialEmail,
  initialPhase,
  initialLinkSent,
  initialDifferentEmail,
  signInState,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo: string;
  initialEmail: string;
  initialPhase: EmailEntryPhase;
  initialLinkSent: boolean;
  initialDifferentEmail: boolean;
  signInState: SignInState;
}) {
  const { t, locale } = useTranslation();
  const copy = EMAIL_SIGN_IN_COPY[locale];
  const lastEmail =
    signInState.kind === "welcome-back" ? signInState.email : "";
  const [email, setEmail] = useState(initialEmail || lastEmail);
  const [phase, setPhase] = useState<EmailEntryPhase | "sent">(
    initialLinkSent ? "sent" : initialPhase,
  );
  // Set after the code is sent: the page then shows the in-app code entry (Figma D5).
  const [codeEmail, setCodeEmail] = useState<string | null>(null);
  // "Use a different email" from the code entry: an empty, focused field (Figma D5 214:3134).
  const [differentEmail, setDifferentEmail] = useState(initialDifferentEmail);
  const formRef = useRef<HTMLFormElement>(null);
  const address = email.trim();
  const { codeBusy, codeError, sendCode } = useSendEmailCode({
    address,
    codeErrorText: copy.codeError,
    formRef,
    loginWithRedirect,
    onCodeSent: setCodeEmail,
    returnTo,
  });

  // Email me a link is the primary action (Figma D3), so Enter sends the link.
  const handleSendLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    captureSignInEvent("sign_in_started");
    setPhase("sending");
    try {
      await sendMagicLink(address, returnTo, loginWithRedirect);
      setPhase("sent");
    } catch (error) {
      void reportSignInFailure(error);
      setPhase("error");
    }
  };

  if (codeEmail) {
    return (
      <Suspense fallback={null}>
        <LazyEmailCodeEntry
          email={codeEmail}
          loginWithRedirect={loginWithRedirect}
          onUseDifferentEmail={() => {
            setCodeEmail(null);
            setEmail("");
            setDifferentEmail(true);
          }}
          returnTo={returnTo}
        />
      </Suspense>
    );
  }

  const masthead = (
    <Masthead
      brand={t("app.brand.name")}
      label={t("app.auth.checkingSession.signIn")}
    />
  );

  // The ue-section wrapper draws the step rule in ink, as in Figma D3.
  const step = (label: string, number: string) => (
    <div className="ue-section">
      <SectionHeader label={label} number={number} />
    </div>
  );

  if (phase === "sent") {
    return (
      <LinkSentScreen
        copy={copy}
        email={address}
        masthead={masthead}
        onUseDifferentEmail={() => {
          setPhase("idle");
        }}
        sectionHeader={step(copy.checkInboxStep, "2 / 2")}
      />
    );
  }

  return (
    <SwissAuthLayout
      labelledBy="universal-email-title"
      masthead={masthead}
      sectionHeader={step(copy.section, "1 / 2")}
    >
      <EmailEntryContent
        address={address}
        codeBusy={codeBusy}
        codeError={codeError}
        copy={copy}
        differentEmail={differentEmail}
        email={email}
        formRef={formRef}
        lastUsed={lastEmail !== "" && email === lastEmail}
        signInState={signInState}
        onEmailChange={setEmail}
        onSendCode={() => {
          void sendCode();
        }}
        onSendLink={(event) => {
          void handleSendLink(event);
        }}
        phase={phase}
      />
    </SwissAuthLayout>
  );
}
