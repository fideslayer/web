import type { AuthLoginOptions } from "../session/auth-session-types";
import { Masthead } from "../../components/Masthead";
import { SectionHeader } from "../../components/SectionHeader";
import { useTranslation } from "../../i18n";
import { SwissAuthLayout } from "../swiss-layout/SwissAuthLayout";
import { captureSignInEvent } from "../sign-in-state/sign-in-events";

// OIDC mode has no email-code or magic-link step. The user signs in at the identity provider.
export function OidcSignInPrompt({
  loginWithRedirect,
  returnTo,
}: {
  loginWithRedirect: (options?: AuthLoginOptions) => Promise<void>;
  returnTo: string;
}) {
  const { t } = useTranslation();
  return (
    <SwissAuthLayout
      labelledBy="oidc-sign-in-title"
      masthead={
        <Masthead
          brand={t("app.brand.name")}
          label={t("app.auth.signIn.title")}
        />
      }
      sectionHeader={<SectionHeader label={t("app.auth.signIn.title")} />}
    >
      <h1 className="swiss-auth-title" id="oidc-sign-in-title">
        {t("app.auth.signIn.title")}
      </h1>
      <button
        type="button"
        onClick={() => {
          captureSignInEvent("sign_in_started");
          void loginWithRedirect({ appState: { returnTo } });
        }}
      >
        {t("app.auth.signIn.oidcAction")}
      </button>
    </SwissAuthLayout>
  );
}
