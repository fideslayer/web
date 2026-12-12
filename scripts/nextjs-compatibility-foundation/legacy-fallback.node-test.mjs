import { test } from "node:test";
import { checkFilePresenceCore } from "./file-presence-core.mjs";
import { checkFilePresenceTokenAndSystems } from "./file-presence-token-and-systems.mjs";
import { checkFilePresenceFlowsAndCreation } from "./file-presence-flows-and-creation.mjs";
import { checkFilePresencePagesFallbacks } from "./file-presence-pages-fallbacks.mjs";
import { checkFilePresenceReportsAndConfig } from "./file-presence-reports-and-config.mjs";
import { checkWiringHomeAndReports } from "./wiring-home-and-reports.mjs";
import { checkWiringRunsAndSystems } from "./wiring-runs-and-systems.mjs";
import { checkWiringSystemPages } from "./wiring-system-pages.mjs";
import { checkWiringSettingsAndAuth } from "./wiring-settings-and-auth.mjs";
import { checkWiringReviewAndLayout } from "./wiring-review-and-layout.mjs";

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
