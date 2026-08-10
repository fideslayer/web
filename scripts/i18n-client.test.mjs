import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const sourceDirectory = join(root, "src");

function read(path) {
  return readFileSync(join(sourceDirectory, path), "utf8");
}

function assertFile(path) {
  assert.doesNotThrow(() => statSync(join(sourceDirectory, path)), `${path} should exist`);
}

test("profile menu in the upper right owns settings navigation", () => {
  const layout = read("app/layout.tsx");
  const profileMenu = read("components/ProfileMenu/ProfileMenu.tsx");
  const shellStyles = read("app-shell-layout.css");
  const profileStyles = read("app-shell.part-2.css");
  const styles = read("styles.css");
  const i18n = read("i18nTranslations.ts");
  const surface = `${layout}
${profileMenu}
${shellStyles}
${profileStyles}
${styles}
${i18n}`;

  assert.match(layout, /className="top-navbar"/, "app shell should render a top navigation bar");
  assert.match(profileMenu, /className="profile-menu"/, "navbar should expose a profile menu container");
  assert.match(profileMenu, /<Menu\.Target>/, "profile control should use the adopted accessible menu primitive");
  assert.match(profileMenu, /<button className="profile-trigger"/, "profile trigger should be keyboard-operable");
  assert.match(surface, /"app\.layout\.profile": "Profile"/, "profile trigger should be visibly named");
  assert.match(surface, /grid-area: navbar/, "navbar should live in its own top grid area");
  assert.match(surface, /justify-self: end/, "profile menu should sit in the upper right corner");
  assert.match(surface, /\.profile-menu:not\(\[open\]\) \.profile-menu-panel/, "profile dropdown should stay hidden until the menu opens");
  assert.match(surface, /"app\.layout\.workspaceSettings": "Workspace settings"/, "workspace settings link copy should exist");
  assert.match(surface, /"app\.settings\.userSettings": "User settings"/, "user settings link copy should exist");
  assert.match(surface, /"app\.layout\.systems": "Systems"/, "systems link copy should exist");
  assert.doesNotMatch(layout, /<aside>[\s\S]*app\.layout\.workspaceSettings[\s\S]*<\/aside>/, "sidebar should not show settings as primary navigation links");
});

test("client exposes English and Spanish i18n preferences without server coupling", () => {
  assertFile("i18n.tsx");
  assertFile("i18nTranslations.ts");
  assertFile("components/LanguageToggle/LanguageToggle.tsx");
  const app = read("App.tsx");
  const main = read("main.tsx");
  const i18n = read("i18n.tsx");
  const translations = read("i18nTranslations.ts");
  const localStorageKeys = read("localStorageKeys.ts");
  const layout = read("app/layout.tsx");
  const userSettings = read("components/SettingsPage/UserSettingsPage.tsx");
  const languageToggle = read("components/LanguageToggle/LanguageToggle.tsx");
  const surface = `${app}
${i18n}
${layout}
${userSettings}
${languageToggle}`;

  assert.match(translations, /export type Locale = "en" \| "es" \| "he"/, "client should support English, Spanish, and Hebrew");
  assert.match(translations, /en:\s*{[\s\S]*\.\.\.ENGLISH_TRANSLATIONS,[\s\S]*es:\s*{[\s\S]*he:\s*{/m, "translation bundles should include English, Spanish, and Hebrew dictionaries");
  assert.match(localStorageKeys, /language: "fideslayer:web:language"/, "language choice should persist as a client preference");
  assert.match(main, /<I18nProvider>/, "the React app should mount a client i18n provider");
  assert.match(surface, /useTranslation\(\)/, "user-facing shell copy should read from translations");
  assert.match(userSettings, /LanguageToggle/, "user settings should expose language selection");
  assert.match(languageToggle, /onLocaleChange\("en"\)/, "language toggle should let users choose English");
  assert.match(languageToggle, /onLocaleChange\("es"\)/, "language toggle should let users choose Spanish");
  assert.match(languageToggle, /onLocaleChange\("he"\)/, "language toggle should let users choose Hebrew");
  assert.doesNotMatch(surface, /api\.[a-zA-Z]*Language|\/language|\/locale/, "client language preference should not depend on server APIs yet");
});

test("agent, onboarding, and run setup labels use translated copy", () => {
  const agentPrompts = read("agent/AgentSuggestedPrompts.tsx");
  const onboarding = read("app/onboarding-page.tsx");
  const runSetup = read("components/RunSetupPage/IntegratedEnvironmentSetup.tsx");
  const agentTranslations = read("agentTranslations.ts");
  const onboardingTranslations = read("onboardingTranslations.ts");
  const workflowTranslations = read("workflowTranslations.ts");

  assert.match(agentPrompts, /t\("agent\.suggestions\.aria"\)/, "agent suggestions should localize their accessible name");
  assert.match(agentPrompts, /t\("agent\.suggestions\.prompt"\)/, "agent suggestions should localize their introductory label");
  assert.match(agentTranslations, /"agent\.suggestions\.aria"/, "agent suggestion translations should exist");
  assert.match(onboarding, /t\("onboarding\.guided\.label"\)/, "guided onboarding label should be localized");
  assert.match(onboarding, /t\("onboarding\.manual\.label"\)/, "manual onboarding label should be localized");
  assert.match(onboardingTranslations, /"onboarding\.guided\.label"/, "guided onboarding translation should exist");
  assert.match(onboardingTranslations, /"onboarding\.manual\.label"/, "manual onboarding translation should exist");
  assert.match(runSetup, /t\("wf\.setup\.selectedSystem"\)/, "selected system label should be localized");
  assert.match(runSetup, /t\("wf\.setup\.otherSystems"\)/, "other systems label should be localized");
  assert.match(workflowTranslations, /"wf\.setup\.selectedSystem"/, "run setup translations should include the selected system label");
  assert.match(workflowTranslations, /"wf\.setup\.otherSystems"/, "run setup translations should include the other systems label");
});
