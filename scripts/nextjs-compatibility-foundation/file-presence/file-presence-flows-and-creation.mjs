import assert from "node:assert/strict";
import { existsSync } from "node:fs";

/** Route files: system flows, system creation and creation done. */
export function checkFilePresenceFlowsAndCreation() {
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flows/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/flows/[flowId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/reports/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flow/WorkspaceSystemFlowClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspaces/[workspaceId]/systems/[systemId]/flow/new.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/flow/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspaces/[workspaceId]/systems/[systemId]/flow/new/WorkspaceNewSystemFlowClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL("../../../pages/[userId]/systems/new.next.tsx", import.meta.url),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/new/WorkspaceNewSystemClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/[userId]/systems/new/done.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/new/done/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/new/done/WorkspaceSystemCreationDoneClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
}
