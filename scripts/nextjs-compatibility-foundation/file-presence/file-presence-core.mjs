import assert from "node:assert/strict";
import { existsSync } from "node:fs";

/** Route files and fallbacks: config, home, reports, runs, user settings. */
export function checkFilePresenceCore() {
  assert.equal(
    existsSync(new URL("../../../next.config.mjs", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../pages/[...path].next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../pages/index.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../../../app/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/[userId]/index.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/[workspaceName]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../pages/_app.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/oauth/mcp/authorize.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/oauth/mcp/authorize/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/oauth/mcp/authorize/McpAuthorizationClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../pages/callback.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../../../app/callback/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/callback/CallbackClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/auth/callback.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/auth/callback/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/auth/callback/AuthCallbackClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/onboarding/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../app/settings/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/release-review/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../app/layout.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/confidence-speedometer/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/assistant/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/onboarding/OnboardingClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/user-settings/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/user-settings/token-access/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../app/runs/new/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/runs/[runId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../app/reports/page.next.tsx", import.meta.url)),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/reports/new/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/reports/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/reports/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/reports/new/NewReportClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/reports/ReportsClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/user-settings/UserSettingsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
}
