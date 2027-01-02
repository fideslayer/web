// cspell:disable

export const HOME_TRANSLATIONS = {
  en: {
    "app.layout.dynamicDashboard": "Dynamic dashboard",
    "ui.home.selectedSystem": "Selected System",
    "ui.home.selectedSystemDescription":
      "System owns Flows and Environments. Runs below are only the runs for this selected System.",
    "ui.home.selectedSystemUnavailable": "Selected System is unavailable",
    "ui.home.selectedSystemUnavailableDescription":
      "This System may have been removed or is no longer available to you. Return to your Systems to choose another one.",
    "ui.home.returnToSystems": "Return to Systems",
    "ui.home.loading": "Loading your System overview…",
    "ui.home.loadFailed": "Your System overview could not be loaded",
    "ui.home.loadFailedDescription":
      "We could not load your System overview. Try again. Your saved Systems, Flows, Reports, and Runs have not changed.",
    "ui.home.retry": "Try again",
    "ui.home.errorCheer": "Nothing is lost. We only need a second try.",
    "ui.home.traceCode": "Trace code {code}",
    "ui.home.sessionExpired": "Your session has expired",
    "ui.home.sessionExpiredDescription":
      "Sign in again to load your System overview. Your saved Systems, Flows, Reports, and Runs have not changed.",
    "ui.home.signInAgain": "Sign in again",
    "ui.home.sectionLoadFailed":
      "This part of your overview could not be loaded",
    "ui.home.sectionLoadFailedDescription":
      "We could not load this part of your overview. Try again. The rest of your overview is still shown.",
  },
} as const;

export type HomeTranslationKey = keyof typeof HOME_TRANSLATIONS.en;
