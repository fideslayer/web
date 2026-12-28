// cspell:disable

export const TOKEN_ACCESS_TRANSLATIONS = {
  en: {
    "ui.tokenAccess.eyebrow": "Token access",
    "ui.tokenAccess.title": "Token attribute access",
    "ui.tokenAccess.description":
      "Request the capabilities your personal token may use. Your effective access remains controlled by Registry policy.",
    "ui.tokenAccess.loading": "Loading token access…",
    "ui.tokenAccess.loadError":
      "We could not load your token access profile. Please try again.",
    "ui.tokenAccess.retry": "Retry",
    "ui.tokenAccess.requestedTitle": "Requested capabilities",
    "ui.tokenAccess.requestedDescription":
      "Choose the capabilities to request for your token.",
    "ui.tokenAccess.readLabel": "Read access",
    "ui.tokenAccess.readDescription": "View data available to your token.",
    "ui.tokenAccess.writeLabel": "Write access",
    "ui.tokenAccess.writeDescription":
      "Request permission to make changes with your token.",
    "ui.tokenAccess.writeUnavailable":
      "Write access cannot be requested for this account.",
    "ui.tokenAccess.review": "Review changes",
    "ui.tokenAccess.cancel": "Cancel",
    "ui.tokenAccess.confirmTitle": "Confirm token access request",
    "ui.tokenAccess.confirmDescription":
      "Registry will review this request and may apply a more restrictive effective access level.",
    "ui.tokenAccess.confirm": "Confirm request",
    "ui.tokenAccess.saving": "Saving request…",
    "ui.tokenAccess.saveError":
      "We could not save your token access request. Please try again.",
    "ui.tokenAccess.saved": "Your token access request was saved.",
    "ui.tokenAccess.effectiveTitle": "Effective capabilities",
    "ui.tokenAccess.effectiveDescription":
      "These are the capabilities currently applied to your token.",
    "ui.tokenAccess.none": "None",
    "ui.tokenAccess.updatedAt": "Last updated: {updatedAt}",
    "ui.tokenAccess.manage": "Manage token access",
  },
} as const;
export type TokenAccessTranslationKey =
  keyof typeof TOKEN_ACCESS_TRANSLATIONS.en;
