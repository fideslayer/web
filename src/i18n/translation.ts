// cspell:disable
import {
  AUTH_CALLBACK_TRANSLATIONS,
  type AuthCallbackTranslationKey,
} from "../auth/callback/auth-callback.translation";
import {
  PLUGIN_TRANSLATIONS,
  type PluginTranslationKey,
} from "../app/dynamic-dashboard/plugins/plugin-translations";
import {
  ADDITIONAL_TRANSLATIONS,
  type AdditionalTranslationKey,
} from "./additional.translation";
import {
  WORKFLOW_TRANSLATIONS,
  type WorkflowTranslationKey,
} from "./workflow.translation";
import {
  SETUP_DESCRIPTION_TRANSLATIONS,
  type SetupDescriptionTranslationKey,
} from "./setup-description.translation";
import {
  ONBOARDING_TRANSLATIONS,
  type OnboardingTranslationKey,
} from "./onboarding.translation";
import {
  WORKSPACE_REPORT_TRANSLATIONS,
  type WorkspaceReportTranslationKey,
} from "./workspace-report/workspace-report.translation";
import {
  AGENT_TRANSLATIONS,
  type AgentTranslationKey,
} from "./agent.translation";
export type Locale = "en" | "es" | "he" | "hi";
const ENGLISH_TRANSLATIONS = {
  "app.auth.checkingSession.detail": "Preparing secure access to FidesLayer.",
  "app.auth.checkingSession.title": "Checking your session",
  "app.auth.config.detail":
    "Set {missing} before serving the protected product UI.",
  "app.auth.config.missingSettings": "Missing settings",
  "app.auth.config.missingStatus": "Missing",
  "app.auth.config.section": "Config",
  "app.auth.config.title": "Auth0 configuration required",
  "app.auth.error.title": "Authentication failed",
  "app.auth.passwordless.codeHint":
    "It may take a few seconds to arrive. Check your spam folder too.",
  "app.auth.passwordless.codeSentTo": "Code sent to",
  "app.auth.passwordless.codeLabel": "Verification code",
  "app.auth.passwordless.differentEmail": "Use a different email",
  "app.auth.passwordless.emailHint":
    "Use the email linked to your FidesLayer account.",
  "app.auth.passwordless.emailLabel": "Email address",
  "app.auth.passwordless.progress": "Sign-in progress",
  "app.auth.passwordless.resend": "Resend code",
  "app.auth.passwordless.sendCode": "Send verification code",
  "app.auth.passwordless.verify": "Verify",
  "app.auth.passwordless.verifyAndContinue": "Verify and continue",
  "app.auth.passwordless.verifyDetail":
    "Enter the six-digit code we sent to continue.",
  "app.auth.passwordless.verifyTitle": "Check your email",
  "app.auth.signIn.action": "Continue with Auth0",
  "app.auth.signIn.oidcAction": "Sign in with your identity provider",
  "app.auth.signIn.detail":
    "Use your Auth0 account to access protected flows, runs, evidence, and workspace settings.",
  "app.auth.signIn.title": "Sign in to FidesLayer",
  "app.auth.signedIn": "Signed in",
  "app.auth.signOut": "Sign out",
  "app.auth.surface": "Secure access",
  "app.layout.activeSystem": "Active System",
  "app.layout.confidenceSpeedometer": "Confidence speedometer",
  "app.layout.newFlow": "+ New flow",
  "app.layout.create": "Create",
  "app.layout.createMenuAria": "Create menu",
  "app.layout.createIn": "Create in {name}",
  "app.layout.accountSettings": "Account settings",
  "app.layout.createSystem": "Create system",
  "app.layout.createFlow": "Create flow",
  "app.layout.createReport": "Create report",
  "app.layout.createRun": "Create run",
  "app.layout.workspaceTransfer": "System workspace transfer",
  "app.layout.exportWorkspace": "Export workspace",
  "app.layout.importWorkspace": "Import workspace",
  "app.layout.importingWorkspace": "Importing workspace…",
  "app.layout.profile": "Profile",
  "app.layout.profileAria": "Open Profile menu",
  "app.layout.selectSystem": "Select a System",
  "app.layout.systemFlows": "System Flows",
  "app.layout.systemRequired":
    "Select a System on the workspace home before creating Flows or reviewing Runs.",
  "app.layout.systemRuns": "System Runs",
  "app.layout.systems": "Systems",
  "app.layout.tag": "Workspace → System → Flows + Environments → Runs",
  "app.layout.validationReview": "Validation review",
  "app.layout.workspace": "Workspace",
  "app.layout.workspaceSettings": "Workspace settings",
  "app.settings.language.description":
    "Choose the interface language used across this browser.",
  "app.settings.language.title": "Language",
  "app.settings.language.english": "English",
  "app.settings.language.hebrew": "Hebrew",
  "app.settings.language.hindi": "Hindi",
  "app.settings.language.spanish": "Spanish",
  "app.settings.language.groupAria": "Choose interface language",
  "app.settings.language.switcherAria": "Interface language",
  "app.settings.user.description":
    "Control device-specific review preferences for your account only.",
  "app.settings.user.eyebrow": "User settings",
  "app.settings.user.title": "Personal preferences",
  "app.settings.user.appearance.description":
    "Choose the color theme used across FidesLayer on this device.",
  "app.settings.user.appearance.title": "Appearance",
  "app.settings.user.debugging.description":
    "Developer-only visibility for runtime internals.",
  "app.settings.user.debugging.title": "Debugging",
  "app.settings.userSettings": "User settings",
  "app.settings.account.deleteTitle": "Delete account",
  "app.settings.account.deleteDescription":
    "Permanently delete your FidesLayer data and Auth0 account. This cannot be undone.",
  "app.settings.account.deleteAction": "Delete my account",
  "app.settings.account.deleteConfirmTitle":
    "Are you sure you want to delete your account?",
  "app.settings.account.deleteConfirmDescription":
    "All account access and saved workspace data will be permanently deleted.",
  "app.settings.account.confirmDelete": "Permanently delete account",
  "app.settings.account.cancel": "Cancel",
  "app.settings.account.deleting": "Deleting account…",
  "app.settings.account.deleteError":
    "We could not delete your account. Please try again.",
  "app.theme.dark": "Dark",
  "app.theme.groupAria": "Choose color theme",
  "app.theme.label": "Theme",
  "app.theme.light": "Light",
  "app.theme.switcherAria": "Theme mode",
} as const;
export type TranslationKey =
  | keyof typeof ENGLISH_TRANSLATIONS
  | PluginTranslationKey
  | AuthCallbackTranslationKey
  | AdditionalTranslationKey
  | WorkflowTranslationKey
  | SetupDescriptionTranslationKey
  | OnboardingTranslationKey
  | WorkspaceReportTranslationKey
  | AgentTranslationKey;
export type Dictionary = Record<TranslationKey, string>;
// Non-English dictionaries are not in this chunk; translation.locales.ts loads them on demand.
// prettier-ignore
export const TRANSLATIONS: { en: Dictionary } = {
  en: { ...ENGLISH_TRANSLATIONS, ...PLUGIN_TRANSLATIONS.en, ...AUTH_CALLBACK_TRANSLATIONS.en, ...ADDITIONAL_TRANSLATIONS.en, ...WORKFLOW_TRANSLATIONS.en, ...SETUP_DESCRIPTION_TRANSLATIONS.en, ...ONBOARDING_TRANSLATIONS.en, ...WORKSPACE_REPORT_TRANSLATIONS.en, ...AGENT_TRANSLATIONS.en },
};
