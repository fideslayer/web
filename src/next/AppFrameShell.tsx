import { AuthScreenFrame } from "../auth/AuthScreen";
import { SignInFormFields } from "../auth/SignInFormFields";
import { TRANSLATIONS } from "../i18n/translation";

// Server-rendered first paint: the same top navbar and brand as AppShell, plus the English sign-in card.
// The card is server HTML; the session hint script hides it for signed-in users (fl-hide-card shows the skeleton).
// Keep it hook-free and free of user data. fideslayer/assets is the single source of truth for brand media, as in AppShell.
const brandIconUrl = new URL(
  "../../assets/logos/fideslayer-placeholder.svg",
  import.meta.url,
).href;

const noop = () => undefined;
const preventDefault = (event: { preventDefault: () => void }) => {
  event.preventDefault();
};

// Server-rendered first paint: the same top navbar and brand as AppShell, plus a neutral skeleton.
// Keep it hook-free and free of user data. Text needs i18n, which only exists after the client mounts.
export function AppFrameShell() {
  return (
    <div className="layout layout--full-width">
      <nav className="top-navbar">
        <span className="brand-lockup">
          <span className="brand-icon" aria-hidden="true" />
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="brand-name">FidesLayer</span>
        </span>
      </nav>
      <AuthScreenFrame
        className="auth-screen-server"
        eyebrow={TRANSLATIONS.en["wf.auth.secureAccess"]}
        title={TRANSLATIONS.en["app.auth.signIn.title"]}
        detail={TRANSLATIONS.en["app.auth.signIn.detail"]}
      >
        {/* Inert until hydration: no input name and a disabled submit, so a pre-JS submit cannot put the email in a URL. */}
        <SignInFormFields
          serverRender
          t={(key) => TRANSLATIONS.en[key]}
          email=""
          onEmailChange={noop}
          onSubmit={preventDefault}
          onMagicLink={noop}
          isSubmitting={false}
          status={null}
          linkSent={false}
        />
      </AuthScreenFrame>
      <div className="app-frame-skeleton" aria-busy="true">
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </div>
    </div>
  );
}
