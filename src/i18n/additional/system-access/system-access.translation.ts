// cspell:disable

export const SYSTEM_ACCESS_TRANSLATIONS = {
  en: {
    "ui.system.accessTitle": "System access",
    "ui.system.accessDescription":
      "Give teammates a role for this System. Access remains limited to explicit members.",
    "ui.system.accessLoading": "Loading System members…",
    "ui.system.accessReadinessLoading": "Loading access summary…",
    "ui.system.accessReadinessUnavailable":
      "Access summary is unavailable right now.",
    "ui.system.accessReadinessCount":
      "{count} teammates have explicit access to this System.",
    "ui.system.accessReview": "Manage access",
    "ui.system.accessLoadError": "System members could not be loaded",
    "ui.system.accessLoadErrorDescription":
      "Check your connection and try again. Existing access has not changed.",
    "ui.system.accessEmpty": "No teammates have access to this System yet.",
    "ui.system.accessUserIdLabel": "Teammate user ID",
    "ui.system.accessUserIdPlaceholder": "auth0|teammate-id",
    "ui.system.accessUserRequired": "Enter a teammate user ID.",
    "ui.system.accessRoleLabel": "Role",
    "ui.system.accessRoleFor": "Role for {userId}",
    "ui.system.accessRoleOwner": "Owner",
    "ui.system.accessRoleManager": "Manager",
    "ui.system.accessRoleViewer": "Viewer",
    "ui.system.accessAdd": "Add teammate",
    "ui.system.accessRemove": "Remove access",
    "ui.system.accessMemberAdded": "Teammate access saved.",
    "ui.system.accessRoleSaved": "Teammate role saved.",
    "ui.system.accessMemberRemoved": "Teammate access removed.",
    "ui.system.accessSaveError":
      "The teammate role could not be saved. Try again.",
    "ui.system.accessRemoveError":
      "The teammate could not be removed. Try again.",
  },
} as const;
