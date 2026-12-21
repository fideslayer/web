import assert from "node:assert/strict";
import { existsSync } from "node:fs";

/** Route files: token access, workspaces and systems. */
export function checkFilePresenceTokenAndSystems() {
  assert.equal(
    existsSync(
      new URL(
        "../../../app/user-settings/token-access/TokenAccessClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/runs/new/NewRunClient.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/settings/SettingsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/release-review/ReleaseReviewClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../app/layout.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/confidence-speedometer/page.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/confidence-speedometer/ConfidenceSpeedometerClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/confidence-speedometer.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(new URL("../../../pages/assistant.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(new URL("../../../pages/onboarding.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/user-settings.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(new URL("../../../pages/settings.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/release-review.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/reports/index.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/[userId]/reports/index.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );

  assert.equal(
    existsSync(new URL("../../../pages/reports/new.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/[userId]/reports/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/reports/new.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/reports/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/reports/[reportId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/reports/[reportId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/reports/[reportId]/ReportDetailClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(new URL("../../../pages/runs/new.next.tsx", import.meta.url)),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/[userId]/runs/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/runs/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/runs/new/WorkspaceNewRunClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/runs/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/runs/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspaces/[workspaceId]/systems/[systemId]/flow.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flow/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
}
