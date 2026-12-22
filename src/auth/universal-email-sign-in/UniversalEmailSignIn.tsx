import { lazy, Suspense, useEffect, useState } from "react";
import type { AuthLoginOptions } from "../session/auth-session-types";
import { Masthead } from "../../components/Masthead";
import { SectionHeader } from "../../components/SectionHeader";
import type { EmailEntryPhase } from "../../components/UniversalEmailSignInPage/EmailEntryContent";
import { useTranslation } from "../../i18n";
import { authProviderKind } from "../config/authConfig";
import { SwissAuthLayout } from "../swiss-layout/SwissAuthLayout";
import {
  chooseSignInState,
  readLastSignIn,
  type LastSignIn,
} from "../sign-in-state/last-sign-in";
import { captureSignInEvent } from "../sign-in-state/sign-in-events";
import { OidcSignInPrompt } from "./OidcSignInPrompt";

type LoginWithRedirect = (options?: AuthLoginOptions) => Promise<void>;

const UniversalEmailSignInView = lazy(
  () => import("./UniversalEmailSignInView"),
);

export function UniversalEmailSignIn({
  loginWithRedirect,
  returnTo = "/",
  initialEmail = "",
  initialPhase = "idle",
  initialLinkSent = false,
  initialDifferentEmail = false,
  lastSignIn: lastSignInOverride,
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo?: string;
  // Starting states for stories and tests; the page itself starts idle.
  initialEmail?: string;
  initialPhase?: EmailEntryPhase;
  initialLinkSent?: boolean;
  initialDifferentEmail?: boolean;
  // Overrides the stored last sign-in for stories; null shows the first-visit state.
  lastSignIn?: LastSignIn | null;
}) {
  const { t } = useTranslation();
  const [signInState] = useState(() =>
    chooseSignInState(
      lastSignInOverride === undefined ? readLastSignIn() : lastSignInOverride,
    ),
  );
  useEffect(() => {
    captureSignInEvent("sign_in_viewed");
  }, []);
  // Email-code and magic-link need Auth0 endpoints. OIDC mode signs in by redirect only.
  if (authProviderKind === "oidc") {
    return (
      <OidcSignInPrompt
        loginWithRedirect={loginWithRedirect}
        returnTo={returnTo}
      />
    );
  }
  return (
    <Suspense
      fallback={
        // Same Swiss shell as the loaded view, so the page does not shift when it arrives.
        <SwissAuthLayout
          labelledBy="universal-email-title"
          masthead={
            <Masthead
              brand={t("app.brand.name")}
              label={t("app.auth.checkingSession.signIn")}
            />
          }
          sectionHeader={
            <SectionHeader label={t("app.auth.checkingSession.signIn")} />
          }
        >
          <h1 className="swiss-auth-title" id="universal-email-title">
            {t("app.auth.signIn.title")}
          </h1>
        </SwissAuthLayout>
      }
    >
      <UniversalEmailSignInView
        loginWithRedirect={loginWithRedirect}
        returnTo={returnTo}
        initialEmail={initialEmail}
        initialPhase={initialPhase}
        initialLinkSent={initialLinkSent}
        initialDifferentEmail={initialDifferentEmail}
        signInState={signInState}
      />
    </Suspense>
  );
}
