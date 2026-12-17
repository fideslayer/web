import assert from "node:assert/strict";
import { existsSync } from "node:fs";

/** Route files: pages-router fallbacks for workspace reports and flows. */
export function checkFilePresencePagesFallbacks() {
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/new/done/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/flows/[flowId].next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/[userId]/flows/[flowId].next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/flows/[flowId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../app/systems/[systemId]/page.next.tsx", import.meta.url),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/runs.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/runs.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/runs/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/runs/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/runs/[runId].next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/runs/[runId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/runs/[runId].next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/flows.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/flows.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/reports.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/reports/SystemReportsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/reports.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
}
