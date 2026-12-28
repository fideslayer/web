// cspell:disable

const ENGLISH_TRANSLATIONS = {
  "app.dashboard.workspaceSystems": "Workspace systems",
  "app.dashboard.workspaceSystems.cue": "Context",
  "app.dashboard.workspaceSystems.list": "Systems in this workspace",
  "app.dashboard.workspaceSystems.loading": "Loading systems…",
  "app.dashboard.workspaceSystems.error": "We could not load your systems.",
  "app.dashboard.workspaceSystems.retry": "Try again",
  "app.dashboard.workspaceSystems.empty": "This workspace has no systems yet.",
  "app.dashboard.workspaceSystems.select":
    "Use {name} as the conversation context",
  "app.dashboard.workspaceSystems.selectedBadge": "Selected",
  "app.dashboard.workspaceSystems.selected":
    "The assistant is using {name} as context.",
  "app.dashboard.workspaceSystems.none":
    "No system selected. The assistant uses workspace-level context.",
  "app.dashboard.workspaceSystems.clear": "Clear selection",
  "app.dashboard.workspaceSystems.noSelection": "No system selected",
} as const;

export type WorkspaceSystemsTranslationKey = keyof typeof ENGLISH_TRANSLATIONS;

export const WORKSPACE_SYSTEMS_TRANSLATIONS = {
  en: ENGLISH_TRANSLATIONS,
} as const satisfies Record<
  "en",
  Record<WorkspaceSystemsTranslationKey, string>
>;
