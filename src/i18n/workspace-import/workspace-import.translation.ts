// cspell:disable

import { WORKSPACE_IMPORT_WARNING_TRANSLATIONS } from "./workspace-import-warning.translation";

export const WORKSPACE_IMPORT_TRANSLATIONS = {
  en: {
    ...WORKSPACE_IMPORT_WARNING_TRANSLATIONS.en,
    "ui.workspaceImport.applied":
      "Import applied. Open a System to review its Flows.",
    "ui.workspaceImport.invalidResult":
      "Registry did not confirm that the import was applied. Refresh before trying again.",
    "ui.workspaceImport.action": "Approve and apply",
    "ui.workspaceImport.add": "Add",
    "ui.workspaceImport.additions": "Additions",
    "ui.workspaceImport.blocked": "Blocked",
    "ui.workspaceImport.blockerDescription":
      "Resolve identity and Environment ownership conflicts before applying the handbook.",
    "ui.workspaceImport.cancel": "Deny import",
    "ui.workspaceImport.conflict": "Conflict",
    "ui.workspaceImport.description":
      "Review the changes Registry planned for {workspace}.",
    "ui.workspaceImport.environments": "Environment changes",
    "ui.workspaceImport.existing": "Use existing",
    "ui.workspaceImport.flows": "Flow changes",
    "ui.workspaceImport.noChanges": "No entries in this section.",
    "ui.workspaceImport.ownerConflict": "Currently belongs to {system}",
    "ui.workspaceImport.plan": "Plan import",
    "ui.workspaceImport.planning": "Planning import…",
    "ui.workspaceImport.safeNotice":
      "Registry stored this plan without applying it. Approve to let Registry apply it, or deny to discard it.",
    "ui.workspaceImport.systems": "System changes",
    "ui.workspaceImport.title": "Plan handbook import",
    "ui.workspaceImport.unchanged": "Unchanged",
    "ui.workspaceImport.update": "Update",
    "ui.workspaceImport.updates": "Updates",
  },
} as const;

export type WorkspaceImportTranslationKey =
  keyof typeof WORKSPACE_IMPORT_TRANSLATIONS.en;
