import type { FormEvent } from "react";
import { Suspense, useRef, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { Masthead } from "../components/Masthead";
import { SectionHeader } from "../components/SectionHeader";
import { EmailEntryContent } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import type { EmailEntryPhase } from "../components/UniversalEmailSignInPage/EmailEntryContent";
import { LinkSentScreen } from "../components/UniversalEmailSignInPage/LinkSentContent";
import { useTranslation } from "../i18n";
import { LazyEmailCodeEntry } from "./EmailCodeEntryOnDemand";
import { EMAIL_SIGN_IN_COPY } from "./email-sign-in-copy";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
  isDefaultAuth0Domain,
} from "./authConfig";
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
  initialDifferentEmail,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo: string;
  initialEmail: string;
  initialPhase: EmailEntryPhase;
  initialLinkSent: boolean;
  initialDifferentEmail: boolean;
}) {
  const { t, locale } = useTranslation();
  const copy = EMAIL_SIGN_IN_COPY[locale];
  const [email, setEmail] = useState(initialEmail);
  const [phase, setPhase] = useState<EmailEntryPhase | "sent">(
    initialLinkSent ? "sent" : initialPhase,
  );
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  // Set after the code is sent: the page then shows the in-app code entry (Figma D5).
  const [codeEmail, setCodeEmail] = useState<string | null>(null);
  // "Use a different email" from the code entry: an empty, focused field (Figma D5 214:3134).
  const [differentEmail, setDifferentEmail] = useState(initialDifferentEmail);
  const formRef = useRef<HTMLFormElement>(null);
  const address = email.trim();

  // Email me a link is the primary action (Figma D3), so Enter sends the link.
  const handleSendLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPhase("sending");
    try {
      await sendMagicLink(address, returnTo, loginWithRedirect);
      setPhase("sent");
    } catch {
      setPhase("error");
    }
  };

  const handleSendCode = async () => {
    if (!formRef.current?.reportValidity()) return;
    setCodeBusy(true);
    setCodeError(null);
    try {
      if (auth0Config && isDefaultAuth0Domain(auth0Config.domain)) {
        await loginWithRedirect({
          appState: { returnTo },
          authorizationParams: {
            audience: auth0Config.audience,
            connection: "email",
            login_hint: address,
            redirect_uri: auth0RedirectUri,
            scope: auth0AuthorizationScope,
          },
        });
        return;
      }
      const { sendEmailCode } = await import("./email-code");
      await sendEmailCode(address);
      setCodeEmail(address);
    } catch {
      setCodeError(copy.codeError);
    } finally {
      setCodeBusy(false);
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
        onEmailChange={setEmail}
        onSendCode={() => {
          void handleSendCode();
        }}
        onSendLink={(event) => {
          void handleSendLink(event);
        }}
        phase={phase}
      />
    </SwissAuthLayout>
  );
}
