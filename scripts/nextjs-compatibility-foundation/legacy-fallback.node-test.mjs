import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { read } from "./read.mjs";
import { checkFilePresenceCore } from "./file-presence/file-presence-core.mjs";
import { checkFilePresenceTokenAndSystems } from "./file-presence/file-presence-token-and-systems.mjs";
import { checkFilePresenceFlowsAndCreation } from "./file-presence/file-presence-flows-and-creation.mjs";
import { checkFilePresencePagesFallbacks } from "./file-presence/file-presence-pages-fallbacks.mjs";
import { checkFilePresenceReportsAndConfig } from "./file-presence/file-presence-reports-and-config.mjs";
import { checkWiringHomeAndReports } from "./wiring/wiring-home-and-reports.mjs";
import { checkWiringRunsAndSystems } from "./wiring/wiring-runs-and-systems.mjs";
import { checkWiringSystemPages } from "./wiring/wiring-system-pages.mjs";
import { checkWiringSettingsAndAuth } from "./wiring/wiring-settings-and-auth.mjs";
import { checkWiringReviewAndLayout } from "./wiring/wiring-review-and-layout.mjs";

test("Next.js route migration preserves the legacy fallback", () => {
  checkFilePresenceCore();
  checkFilePresenceTokenAndSystems();
  checkFilePresenceFlowsAndCreation();
  checkFilePresencePagesFallbacks();
  checkFilePresenceReportsAndConfig();
  checkWiringHomeAndReports();
  checkWiringRunsAndSystems();
  checkWiringSystemPages();
  checkWiringSettingsAndAuth();
  checkWiringReviewAndLayout();
});

test("bare /settings redirects to the selected workspace settings under the slug", () => {
  const settingsPage = read("app/settings/page.next.tsx");
  assert.doesNotMatch(settingsPage, /notFound\(\)/);
  assert.match(settingsPage, /APP_PATHS\.settings\(/);
  assert.match(settingsPage, /router\.replace\(/);
  assert.equal(
    existsSync(
      new URL(
        "../../app/[workspaceName]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
});
