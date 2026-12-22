// cspell:disable

import { SYSTEM_ACCESS_TRANSLATIONS } from "../system-access/system-access.translation";

export const SYSTEM_SETTINGS_TRANSLATIONS = {
  en: {
    "ui.system.settingsEyebrow": "System settings",
    "ui.system.settingsTitle": "Manage this System",
    "ui.system.settingsDescription":
      "Manage this System's environments and lifecycle.",
    "ui.system.identityTitle": "System identity",
    "ui.system.identityDescription":
      "Use a clear name so teammates can recognize this System across its Flows, Runs, and Reports.",
    "ui.system.nameLabel": "System name",
    "ui.system.saveName": "Save name",
    "ui.system.renameSaved": "System name saved.",
    "ui.system.renameError": "The System name could not be saved. Try again.",
    "ui.system.deleteTitle": "Delete System",
    "ui.system.deleteDescription":
      "Permanently delete this System and its associated data.",
    "ui.system.deleteAction": "Delete System",
    "ui.system.deleteModalTitle": "Delete this System?",
    "ui.system.deleteModalDescription":
      "To confirm, enter the exact System name shown below.",
    "ui.system.deleteConfirmationLabel": "System name",
    "ui.system.deleteError": "The System could not be deleted. Try again.",
    ...SYSTEM_ACCESS_TRANSLATIONS.en,
  },
} as const;
