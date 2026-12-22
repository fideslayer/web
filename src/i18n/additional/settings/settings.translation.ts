// cspell:disable

export const SETTINGS_TRANSLATIONS = {
  en: {
    "ui.settings.workspaceEyebrow": "Workspace settings",
    "ui.settings.workspaceTitle": "Workspace preferences",
    "ui.settings.workspaceDescription":
      "Manage shared workspace configuration separately from user preferences.",
    "ui.settings.workspaceListTitle": "Your workspaces",
    "ui.settings.workspaceListDescription":
      "Select, rename, or archive the workspaces you manage.",
    "ui.settings.newWorkspaceName": "New workspace name",
    "ui.settings.createWorkspace": "Create workspace",
    "ui.settings.createWorkspaceTitle": "Create a workspace",
    "ui.settings.createWorkspaceDescription":
      "Set up a new workspace from your user management page.",
    "ui.settings.createWorkspacePageEyebrow": "Workspace setup",
    "ui.settings.createWorkspacePageTitle": "Create a new workspace",
    "ui.settings.createWorkspacePageDescription":
      "Give the workspace a name. You can manage its systems after it is created.",
    "ui.settings.createError": "We could not create the workspace.",
    "ui.settings.archiveWorkspace": "Archive workspace",
    "ui.settings.cannotArchiveOnlyWorkspace":
      "Create another workspace before archiving this one.",
    "ui.settings.archiveError": "We could not archive the workspace.",
    "ui.settings.systemsTitle": "Systems and environments",
    "ui.settings.systemsDescription":
      "Shared system targets, environment prompts, and runtime choices used by every run.",
    "ui.settings.manageSystems": "Manage systems",
    "ui.settings.renameTitle": "Workspace name",
    "ui.settings.renameDescription":
      "Update the shared name shown to everyone with access to this workspace.",
    "ui.settings.workspaceName": "Workspace name",
    "ui.settings.saveWorkspaceName": "Save workspace name",
    "ui.settings.renameError": "We could not update the workspace name.",
    "ui.settings.noWorkspaceSelected":
      "Select a workspace before changing its name",
    "ui.settings.registryTitle": "Registry",
    "ui.settings.registryDescription":
      "The registry this workspace reads and writes. Only workspace owners can change it.",
    "ui.settings.registryUrlLabel": "Registry URL",
    "ui.settings.registryUrlPlaceholder": "https://registry.example.com",
    "ui.settings.registryUrlHosted":
      "Empty uses the FidesLayer hosted registry.",
    "ui.settings.registryUrlInvalid":
      "Enter an https address, such as https://registry.example.com.",
    "ui.settings.registryUrlError": "We could not update the registry URL.",
    "ui.settings.saveRegistryUrl": "Save registry URL",
  },
} as const;

export type SettingsTranslationKey = keyof typeof SETTINGS_TRANSLATIONS.en;
