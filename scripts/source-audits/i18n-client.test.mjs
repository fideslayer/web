import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "vitest";
import { join } from "node:path";

const root = new URL("../..", import.meta.url).pathname;
const sourceDirectory = join(root, "src");

function read(path) {
  return readFileSync(join(sourceDirectory, path), "utf8");
}

function assertFile(path) {
  assert.doesNotThrow(
    () => statSync(join(sourceDirectory, path)),
    `${path} should exist`,
  );
}

test("profile menu in the upper right owns settings navigation", () => {
  const layout = read("app/AppShell.tsx");
  const navbarControls = read("app/navbar-controls/NavbarControls.tsx");
  const shellStyles = read("app-shell-styles/app-shell.css");
  const shellLayoutStyles = read("app-shell/app-shell.part-1.css");
  const profileMenuStyles = read("app-shell/app-shell.part-2.css");
  const styles = read("styles.css");
  const i18n = read("i18n/translation.ts");
  const profileMenu = read("components/ProfileMenu/ProfileMenu.tsx");
  const surface = `${layout}
${shellStyles}
${shellLayoutStyles}
${profileMenuStyles}
${styles}
${i18n}
${profileMenu}`;

  assert.match(
    layout,
    /className="top-navbar"/,
    "app shell should render a top navigation bar",
  );
  assert.match(
    navbarControls,
    /<ProfileMenu\s*\/>/,
    "navbar should render the profile menu",
  );
  assert.match(
    profileMenu,
    /className="profile-menu"/,
    "profile menu should expose its container",
  );
  assert.match(
    profileMenu,
    /<button[^>]*className="profile-trigger"/,
    "profile control should be a button",
  );
  assert.match(
    profileMenu,
    /<Menu\.Dropdown/,
    "profile control should expose a menu dropdown",
  );
  assert.match(
    surface,
    /"app\.layout\.profile": "Profile"/,
    "profile trigger should be visibly named",
  );
  assert.match(
    surface,
    /grid-area: navbar/,
    "navbar should live in its own top grid area",
  );
  assert.match(
    surface,
    /justify-self: end/,
    "profile menu should sit in the upper right corner",
  );
  assert.match(
    surface,
    /"app\.layout\.workspaceSettings": "Workspace settings"/,
    "workspace settings link copy should exist",
  );
  assert.match(
    surface,
    /"app\.settings\.userSettings": "User settings"/,
    "user settings link copy should exist",
  );
  assert.match(
    surface,
    /"app\.layout\.systems": "Systems"/,
    "systems link copy should exist",
  );
  assert.doesNotMatch(
    layout,
    /<aside>[\s\S]*app\.layout\.workspaceSettings[\s\S]*<\/aside>/,
    "sidebar should not show settings as primary navigation links",
  );
});

test("client exposes English, Spanish, Hebrew, and Hindi i18n preferences without server coupling", () => {
  assertFile("i18n/index.tsx");
  assertFile("i18n/translation.ts");
  assertFile("components/LanguageToggle/LanguageToggle.tsx");
  const clientProviders = read("next/ClientProviders.tsx");
  const i18n = read("i18n/index.tsx");
  const translations = read("i18n/translation.ts");
  const localStorageKeys = read("local-storage/localStorageKeys.ts");
  const layout = read("app/AppShell.tsx");
  const userSettings = read(
    "components/SettingsPage/user-settings/UserSettingsPage.tsx",
  );
  const languageToggle = read("components/LanguageToggle/LanguageToggle.tsx");
  const localeEndonyms = read("i18n/locale-endonyms.ts");
  const languageToggleStory = read(
    "components/LanguageToggle/LanguageToggle.stories.tsx",
  );
  const languageToggleStyles = read(
    "components/LanguageToggle/language-toggle.css",
  );
  const surface = `${i18n}
${layout}
${userSettings}
${languageToggle}
${languageToggleStory}`;

  assert.match(
    translations,
    /export type Locale = "en" \| "es" \| "he" \| "hi"/,
    "client should support English, Spanish, Hebrew, and Hindi",
  );
  assert.match(
    translations,
    /en:\s*{[\s\S]*\.\.\.ENGLISH_TRANSLATIONS,/m,
    "the entry bundle should include the English dictionary",
  );
  assert.match(
    read("i18n/translation.locales.ts"),
    /TRANSLATIONS_LOCALES = {\s*es: [\s\S]*hi: [\s\S]*he: /,
    "non-English dictionaries should live in the on-demand locale bundle",
  );
  for (const locale of ["es", "he", "hi"]) {
    assert.match(
      i18n,
      new RegExp(
        `${locale}: \\(\\) => import\\("\\./locales/${locale}\\.generated"\\)`,
      ),
      `${locale} dictionary should load in its own generated module`,
    );
  }
  assert.match(
    localStorageKeys,
    /language: "fideslayer:web:language"/,
    "language choice should persist as a client preference",
  );
  assert.match(
    clientProviders,
    /<I18nProvider>/,
    "the shared client providers should mount a client i18n provider",
  );
  assert.match(
    surface,
    /useTranslation\(\)/,
    "user-facing shell copy should read from translations",
  );
  assert.match(
    userSettings,
    /LanguageToggle/,
    "user settings should expose language selection",
  );
  assert.match(
    languageToggle,
    /LOCALE_OPTIONS/,
    "language toggle should list every locale option",
  );
  assert.match(
    localeEndonyms,
    /en: "/,
    "language toggle should let users choose English",
  );
  assert.match(
    localeEndonyms,
    /es: "/,
    "language toggle should let users choose Spanish",
  );
  assert.match(
    localeEndonyms,
    /he: "/,
    "language toggle should let users choose Hebrew",
  );
  assert.match(
    localeEndonyms,
    /hi: "/,
    "language toggle should let users choose Hindi",
  );
  assert.match(
    languageToggleStory,
    /I18nProvider initialLocale="hi"/,
    "Hindi Storybook evidence should render localized Hindi copy",
  );
  assert.match(
    languageToggleStyles,
    /flex: 1 1 7rem/,
    "language choices should wrap when their container narrows",
  );
  assert.match(
    languageToggle,
    /<Group[\s\S]*wrap="wrap"/,
    "language choices should use the UI library's responsive group",
  );
  assert.doesNotMatch(
    surface,
    /api\.[a-zA-Z]*Language|["'`]\/(?:language|locale)(?:["'`]|\/)/,
    "client language preference should not depend on server APIs yet",
  );
});

test("agent, onboarding, and run setup labels use translated copy", () => {
  const agentPrompts = read(
    "components/UserFacingAgent/suggested-prompt-list/AgentSuggestedPrompts.tsx",
  );
  const onboarding = read("app/onboarding/onboarding-page.tsx");
  const runSetup = read(
    "components/RunSetupPage/setup-steps/IntegratedEnvironmentSetup.tsx",
  );
  const agentTranslations = read(
    "i18n/agent-translations/agent.translation.ts",
  );
  const onboardingTranslations = read(
    "i18n/onboarding-translations/onboarding.translation.ts",
  );
  const workflowTranslations = read(
    "i18n/workflow-translations/workflow.translation.ts",
  );

  assert.match(
    agentPrompts,
    /t\("agent\.suggestions\.aria"\)/,
    "agent suggestions should localize their accessible name",
  );
  assert.match(
    agentPrompts,
    /t\("agent\.suggestions\.prompt"\)/,
    "agent suggestions should localize their introductory label",
  );
  assert.match(
    agentTranslations,
    /"agent\.suggestions\.aria"/,
    "agent suggestion translations should exist",
  );
  assert.match(
    onboarding,
    /t\("onboarding\.guided\.label"\)/,
    "guided onboarding label should be localized",
  );
  assert.match(
    onboarding,
    /t\("onboarding\.manual\.label"\)/,
    "manual onboarding label should be localized",
  );
  assert.match(
    onboardingTranslations,
    /"onboarding\.guided\.label"/,
    "guided onboarding translation should exist",
  );
  assert.match(
    onboardingTranslations,
    /"onboarding\.manual\.label"/,
    "manual onboarding translation should exist",
  );
  assert.match(
    runSetup,
    /t\("wf\.setup\.selectedSystem"\)/,
    "selected system label should be localized",
  );
  assert.match(
    runSetup,
    /t\("wf\.setup\.otherSystems"\)/,
    "other systems label should be localized",
  );
  assert.match(
    workflowTranslations,
    /"wf\.setup\.selectedSystem"/,
    "run setup translations should include the selected system label",
  );
  assert.match(
    workflowTranslations,
    /"wf\.setup\.otherSystems"/,
    "run setup translations should include the other systems label",
  );
});

test("workspace import section headings render translated labels", () => {
  const view = read("components/PlanImportView/PlanImportView.tsx");
  const section = read("components/PlanImportView/PlanImportSection.tsx");

  assert.match(
    view,
    /title=\{system\.name\}/,
    "System groups must display the Registry-owned System name",
  );
  assert.match(
    view,
    /title=\{t\("ui\.workspaceImport\.flows"\)\}/,
    "flow import heading should be translated before rendering",
  );
  assert.match(
    view,
    /title=\{t\("ui\.workspaceImport\.environments"\)\}/,
    "environment import heading should be translated before rendering",
  );
  assert.match(
    section,
    /<h3>\{title\}<\/h3>/,
    "import sections should render the translated heading",
  );
});
