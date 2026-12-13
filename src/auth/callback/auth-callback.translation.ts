export const AUTH_CALLBACK_TRANSLATIONS = {
  en: {
    "app.auth.callback.detail":
      "We’re securely confirming your session and will take you to your workspace automatically.",
    "app.auth.callback.privacy":
      "Your verification code and sign-in details are never shown on this page.",
    "app.auth.callback.step.establishSession": "Establishing secure session",
    "app.auth.callback.step.openWorkspace": "Opening your workspace",
    "app.auth.callback.step.verifyIdentity": "Confirming your identity",
    "app.auth.callback.title": "Finishing your sign-in",
    "app.auth.checkingSession.progress": "Sign-in progress",
    "app.auth.checkingSession.session": "Session",
    "app.auth.checkingSession.signIn": "Sign in",
    "app.auth.error.body":
      "We could not verify your sign-in. Sign out, then try again.",
    "app.auth.error.section": "Error",
    "app.brand.name": "FidesLayer",
    "app.auth.magicLink.openInbox": "Open your inbox",
    "app.auth.magicLink.send": "Email me a sign-in link",
    "app.auth.magicLink.sent":
      "Check your email. Open the sign-in link in this browser to continue.",
  },
} as const;

export type AuthCallbackTranslationKey =
  keyof (typeof AUTH_CALLBACK_TRANSLATIONS)["en"];
