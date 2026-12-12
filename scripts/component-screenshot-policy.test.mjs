import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import {
  evaluateScreenshotPolicy,
  isElevationTokenMigrationOnly,
  isNonVisualPromptExtraction,
  isNonVisualQueryRewire,
  isMotionTokenMigrationOnly,
  isStoryProviderOnly,
  isStrokeTokenMigrationOnly,
  isTypeOnlyRewire,
  isTypographyTokenMigrationOnly,
  isTranslationOnlyRewire,
} from "./component-screenshot-policy.mjs";
import { screenshotPathCollisions } from "./screenshot-paths.mjs";

const webRoot = resolve(import.meta.dirname, "..");

test("global visual changes require at least one screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "src/theme.css",
    "src/components/ReportSurface/report-result.css",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.missingGlobalScreenshots, ["src/theme.css"]);
});

test("component visual changes require a matching component screenshot update", () => {
  const result = evaluateScreenshotPolicy([
    "src/components/RunList/RunList.tsx",
    "src/components/FlowForm/screenshots/empty.png",
  ]);

  assert.equal(result.ok, false);
  assert.deepEqual(result.componentsMissingScreenshots, ["RunList"]);
});

test("component browser interaction tests do not require screenshot updates", () => {
  const result = evaluateScreenshotPolicy([
    "src/components/LanguageToggle/LanguageToggle.browser.test.tsx",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
});

test("component state hooks do not require visual screenshot updates", () => {
  const result = evaluateScreenshotPolicy([
    "src/components/SettingsPage/useEnvironmentSettingsState.ts",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
});

test("matching screenshots satisfy component and global visual changes", () => {
  const result = evaluateScreenshotPolicy([
    "src/theme.css",
    "src/components/RunList/RunList.tsx",
    "src/components/RunList/screenshots/active-runs.png",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
  assert.deepEqual(result.missingGlobalScreenshots, []);
});

test("nested component screenshots satisfy their top-level component policy", () => {
  const result = evaluateScreenshotPolicy([
    "src/components/FlowForm/FlowGoalStep/FlowGoalStep.tsx",
    "src/components/FlowForm/FlowGoalStep/screenshots/goal.png",
  ]);

  assert.equal(result.ok, true);
  assert.deepEqual(result.componentsMissingScreenshots, []);
});

test("startup telemetry wiring does not require irrelevant visual screenshots", () => {
  const result = evaluateScreenshotPolicy([
    "src/next/ClientProviders.tsx",
    "src/observability.ts",
  ]);

  assert.equal(result.ok, true);
});

test("screenshot generators reject colliding story artifact paths", () => {
  assert.deepEqual(
    screenshotPathCollisions([
      {
        id: "agent-default",
        screenshotPath: "src/components/Agent/screenshots/default.png",
      },
      {
        id: "agent-unavailable-default",
        screenshotPath: "src/components/Agent/screenshots/default.png",
      },
      {
        id: "agent-unavailable",
        screenshotPath: "src/components/Agent/screenshots/unavailable.png",
      },
    ]),
    [
      {
        path: "src/components/Agent/screenshots/default.png",
        storyIds: ["agent-default", "agent-unavailable-default"],
      },
    ],
  );
});

test("screenshot generators disable animation and wait for fonts before capture", () => {
  for (const script of ["component-screenshots.mjs", "route-screenshots.mjs"]) {
    const source = readFileSync(resolve(webRoot, "scripts", script), "utf8");
    assert.match(source, /document\.fonts\.ready/);
    assert.match(source, /animation:\s*none !important/);
  }
});

test("nonvisual prompt extractions require an explicit source marker", () => {
  assert.equal(
    isNonVisualPromptExtraction([
      "+  // screenshot-policy: nonvisual-prompt-extraction",
    ]),
    true,
  );
  assert.equal(isNonVisualPromptExtraction(["+ const visible = true;"]), false);
});

test("nonvisual query rewires require an explicit source marker", () => {
  assert.equal(
    isNonVisualQueryRewire(["+  // screenshot-policy: nonvisual-query-rewire"]),
    true,
  );
  assert.equal(isNonVisualQueryRewire(["+ const visible = true;"]), false);
});

test("story provider rewires require an explicit source marker", () => {
  assert.equal(
    isStoryProviderOnly(["+  // screenshot-policy: story-provider-only"]),
    true,
  );
  assert.equal(isStoryProviderOnly(["+ const visible = true;"]), false);
});

test("translation-only rewires do not require a duplicate screenshot", () => {
  assert.equal(
    isTranslationOnlyRewire(['+          {t("wf.setup.selectedSystem")}']),
    true,
  );
  assert.equal(
    isTranslationOnlyRewire(["+        <Text>Selected system</Text>"]),
    false,
  );
});

test("text swapped for translation calls does not require a screenshot", () => {
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p className="k">Workspace copilot</p>',
      '+  <p className="k">{t("agent.shell.kicker")}</p>',
    ]),
    true,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  aria-label="Open"',
      '+  aria-label={t("agent.launcher.open")}',
    ]),
    true,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p className="k">Workspace copilot</p>',
      '+  <p className="k">',
      '+    {t("agent.shell.kicker")}',
      "+  </p>",
    ]),
    true,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '+import { useTranslation } from "../../i18n";',
      '-  <p className="k">Workspace copilot</p>',
      '+  <p className="k">{t("agent.shell.kicker")}</p>',
    ]),
    true,
  );
});

test("hook-only or import-only edits are not translation text swaps", () => {
  assert.equal(
    isTranslationOnlyRewire([
      '+import { useTranslation } from "../../i18n";',
      "+  const { t } = useTranslation();",
    ]),
    false,
  );
});

test("translation rewires that change structure or styling still require a screenshot", () => {
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p className="k-a">Workspace copilot</p>',
      '+  <p className="k-b">{t("agent.shell.kicker")}</p>',
    ]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire(["-  <Badge>Beta</Badge>", '+  {t("ui.x.beta")}']),
    false,
  );
  assert.equal(isTranslationOnlyRewire(["+  <Badge>Beta</Badge>"]), false);
  assert.equal(
    isTranslationOnlyRewire(['-  status = "Ready",', "+  status,"]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  className="launcher-open"',
      '+  className="launcher-open launcher-active"',
    ]),
    false,
  );
});

test("prop, style, cx and text changes are visual even beside a translation call", () => {
  assert.equal(
    isTranslationOnlyRewire([
      '-  <Button size="xs">Save</Button>',
      '+  <Button size="xl">{t("agent.button.save")}</Button>',
    ]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p style={{ color: "red" }}>Save</p>',
      '+  <p style={{ color: "blue" }}>{t("agent.button.save")}</p>',
    ]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p className={cx("a", "b")}>Save</p>',
      '+  <p className={cx("a", "c")}>{t("agent.button.save")}</p>',
    ]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire(["-  <p>Save</p>", "+  <p>Delete everything</p>"]),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire(['-  content: "Save";', '+  content: "Delete";']),
    false,
  );
  assert.equal(
    isTranslationOnlyRewire([
      '-  <p>{t("agent.button.save")}</p>',
      '+  <p>{t("agent.button.delete")}</p>',
    ]),
    false,
  );
});

test("a removed literal replaced by a translation call is translation-only", () => {
  assert.equal(
    isTranslationOnlyRewire([
      "-  <p>Save</p>",
      '+  <p>{t("agent.button.save")}</p>',
    ]),
    true,
  );
});

test("exact typography token substitutions do not require duplicate screenshots", () => {
  assert.equal(
    isTypographyTokenMigrationOnly([
      "-  font-size: 0.8125rem;",
      "+  font-size: var(--fl-typography-font-size-body-sm);",
      "-  font-weight: 700;",
      "+  font-weight: var(--fl-typography-font-weight-bold);",
    ]),
    true,
  );
  assert.equal(
    isTypographyTokenMigrationOnly([
      "-  font-size: 0.8125rem;",
      "+  font-size: var(--fl-typography-font-size-heading-lg);",
    ]),
    false,
  );
});

test("exact stroke token substitutions do not require duplicate screenshots", () => {
  assert.equal(
    isStrokeTokenMigrationOnly([
      "-  border: 0.0625rem solid var(--fl-color-border-default);",
      "+  border: var(--fl-stroke-width-default) solid var(--fl-color-border-default);",
    ]),
    true,
  );
  assert.equal(
    isStrokeTokenMigrationOnly([
      "-  border: 0.0625rem solid var(--fl-color-border-default);",
      "+  border: var(--fl-stroke-width-focus) solid var(--fl-color-border-default);",
    ]),
    false,
  );
});

test("exact motion token substitutions do not require duplicate screenshots", () => {
  assert.equal(
    isMotionTokenMigrationOnly([
      "-  transition: width 220ms ease;",
      "+  transition: width var(--fl-motion-duration-default) var(--fl-motion-easing-default);",
      "-  animation: confidence-spin 0.8s linear infinite;",
      "+  animation: confidence-spin var(--fl-motion-duration-long) var(--fl-motion-easing-linear) infinite;",
    ]),
    true,
  );
  assert.equal(
    isMotionTokenMigrationOnly([
      "-  transition: width 220ms ease;",
      "+  transition: width var(--fl-motion-duration-fast) var(--fl-motion-easing-default);",
    ]),
    false,
  );
});

test("exact elevation token substitutions do not require duplicate screenshots", () => {
  assert.equal(
    isElevationTokenMigrationOnly([
      "-  box-shadow: 0 0.75rem 1.875rem rgba(15, 23, 42, 0.18);",
      "+  box-shadow: var(--fl-elevation-popover);",
    ]),
    true,
  );
  assert.equal(
    isElevationTokenMigrationOnly([
      "-  box-shadow: 0 0.75rem 1.875rem rgba(15, 23, 42, 0.18);",
      "+  box-shadow: var(--fl-elevation-modal);",
    ]),
    false,
  );
});

test("canonical route screenshots satisfy global visual policy and legacy paths do not", () => {
  for (const path of [
    "app/assistant/screenshots/default.desktop.png",
    "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default.desktop.png",
  ]) {
    assert.equal(evaluateScreenshotPolicy(["src/theme.css", path]).ok, true);
  }
  for (const path of [
    "src/app/assistant/screenshots/default.png",
    "src/app/systems/[systemId]/screenshots/default.png",
  ]) {
    assert.equal(evaluateScreenshotPolicy(["src/theme.css", path]).ok, false);
  }
});

test("type-only rewires and test fixtures are not visual sources", () => {
  assert.equal(
    isTypeOnlyRewire(
      'import type { A } from "../a"; export function render(block: A) { return <p>{block.name}</p>; }',
      'import type { B } from "../a"; export function render(block: B) { return <p>{block.name}</p>; }',
    ),
    true,
  );
  assert.equal(isTypeOnlyRewire(["+  color: Red,", "+  <p>hi</p>"]), false);
  assert.equal(isTypeOnlyRewire([]), false);
  assert.equal(
    isTypeOnlyRewire("const x = { color: Red };", "const x = { color: Blue };"),
    false,
  );
  assert.equal(
    isTypeOnlyRewire('import { Red } from "a";', 'import { Blue } from "a";'),
    false,
  );
  assert.equal(
    isTypeOnlyRewire("const x = <p>old</p>;", "const x = <p>new</p>;"),
    false,
  );
  assert.equal(isTypeOnlyRewire("const x: A = ;", "const x: B = ;"), false);
  const result = evaluateScreenshotPolicy([
    "src/components/UserFacingAgent/new-thread.browser-test-fixture.tsx",
  ]);
  assert.deepEqual(result.componentsMissingScreenshots, []);
  assert.deepEqual(
    evaluateScreenshotPolicy([
      "src/components/UserFacingAgent/UserFacingAgent.tsx",
    ]).componentsMissingScreenshots,
    ["UserFacingAgent"],
  );
  assert.deepEqual(
    evaluateScreenshotPolicy([
      "src/components/Example/production-test-fixture.tsx",
    ]).componentsMissingScreenshots,
    ["Example"],
  );
});
