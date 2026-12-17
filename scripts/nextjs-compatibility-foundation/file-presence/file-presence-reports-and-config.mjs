import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { read } from "../read.mjs";

/** Route files: system reports, then package.json and config values. */
export function checkFilePresenceReportsAndConfig() {
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/reports/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/runs/history.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/runs/history.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/runs/history/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/settings/SystemSettingsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/systems/[systemId]/environments.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/runs/history/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/runs/history/SystemRunHistoryClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/systems/[systemId]/environments/SystemEnvironmentsClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/settings.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/systems/[systemId]/settings/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/workspace/[workspaceName]/systems/[systemId]/environments.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/workspace/[workspaceName]/systems/[systemId]/environments/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/[userId]/workspace/new.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/workspace/new/page.next.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../app/[workspaceName]/workspace/new/NewWorkspaceClient.tsx",
        import.meta.url,
      ),
    ),
    true,
  );
  assert.equal(
    existsSync(
      new URL(
        "../../../pages/user-settings/token-access.next.tsx",
        import.meta.url,
      ),
    ),
    false,
  );

  const packageJson = JSON.parse(read("package.json"));
  assert.equal(packageJson.scripts["dev:next"], "next dev");
  assert.equal(packageJson.scripts["build:next"], "next build");
  assert.equal(packageJson.scripts["start:next"], "next start");

  const config = read("next.config.mjs");
  assert.match(config, /pageExtensions/);
  assert.match(config, /NEXT_PUBLIC_\$\{name\}/);
  assert.match(config, /VITE_AUTH0_DOMAIN/);
  assert.match(config, /async rewrites/);
}
