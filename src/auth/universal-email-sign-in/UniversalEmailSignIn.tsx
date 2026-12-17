import { lazy, Suspense, useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { Masthead } from "../../components/Masthead";
import { SectionHeader } from "../../components/SectionHeader";
import type { EmailEntryPhase } from "../../components/UniversalEmailSignInPage/EmailEntryContent";
import { useTranslation } from "../../i18n";
import { SwissAuthLayout } from "../SwissAuthLayout";
import {
  chooseSignInState,
  readLastSignIn,
  type LastSignIn,
} from "../sign-in-state/last-sign-in";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

const UniversalEmailSignInView = lazy(
  () => import("../UniversalEmailSignInView"),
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
