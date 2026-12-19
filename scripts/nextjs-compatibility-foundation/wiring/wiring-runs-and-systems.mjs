import assert from "node:assert/strict";
import { read } from "../read.mjs";

/** Route wiring: run creation, system flows and new system. */
export function checkWiringRunsAndSystems() {
  const workspaceNameNewRunPage = read(
    "app/workspace/[workspaceName]/runs/new/page.next.tsx",
  );
  assert.match(workspaceNameNewRunPage, /NewRunClient/);

  const workspaceNameSystemNewRunPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/new/page.next.tsx",
  );
  assert.match(workspaceNameSystemNewRunPage, /NewRunClient/);
  const workspaceIdSystemNewRunPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/new/page.next.tsx",
  );
  assert.match(workspaceIdSystemNewRunPage, /NewRunClient/);
  const systemNewRunPage = read(
    "app/systems/[systemId]/runs/new/page.next.tsx",
  );
  assert.match(systemNewRunPage, /NewRunClient/);

  const systemFlowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/page.next.tsx",
  );
  const systemFlowClient = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/WorkspaceSystemFlowClient.tsx",
  );
  assert.match(systemFlowPage, /WorkspaceSystemFlowClient/);
  assert.match(systemFlowClient, /"use client"/);
  assert.match(systemFlowClient, /dynamic/);
  assert.match(systemFlowClient, /ssr:\s*false/);
  assert.match(systemFlowClient, /SystemFlowRoute/);

  const systemFlowRoute = read("src/next/flow-routes/SystemFlowRoute.tsx");

  assert.match(systemFlowRoute, /<SystemFlowPage\s*\/>/);

  const workspaceNameSystemFlowPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flow/page.next.tsx",
  );
  assert.match(workspaceNameSystemFlowPage, /WorkspaceSystemFlowClient/);

  const namedWorkspaceSystemFlowPage = read(
    "app/[workspaceName]/systems/[systemId]/flow/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemFlowPage, /WorkspaceSystemFlowClient/);

  const directSystemFlowPage = read(
    "app/systems/[systemId]/flow/page.next.tsx",
  );
  assert.match(directSystemFlowPage, /WorkspaceSystemFlowClient/);

  const workspaceNewSystemFlowPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.next.tsx",
  );
  const workspaceNewSystemFlowClient = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/WorkspaceNewSystemFlowClient.tsx",
  );
  assert.match(workspaceNewSystemFlowPage, /WorkspaceNewSystemFlowClient/);
  assert.match(workspaceNewSystemFlowClient, /"use client"/);
  assert.match(workspaceNewSystemFlowClient, /dynamic/);
  assert.match(workspaceNewSystemFlowClient, /ssr:\s*false/);
  assert.match(workspaceNewSystemFlowClient, /NewSystemFlowRoute/);

  const workspaceNameNewSystemFlowPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flow/new/page.next.tsx",
  );
  assert.match(workspaceNameNewSystemFlowPage, /WorkspaceNewSystemFlowClient/);

  const namedNewSystemFlowPage = read(
    "app/[workspaceName]/systems/[systemId]/flow/new/page.next.tsx",
  );
  assert.match(namedNewSystemFlowPage, /WorkspaceNewSystemFlowClient/);

  const systemNewFlowPage = read(
    "app/systems/[systemId]/flow/new/page.next.tsx",
  );
  assert.match(systemNewFlowPage, /WorkspaceNewSystemFlowClient/);

  const newSystemFlowRoute = read(
    "src/next/workspace-routes/NewSystemFlowRoute.tsx",
  );

  assert.match(newSystemFlowRoute, /<NewSystemFlowPage\s*\/>/);

  const workspaceNewSystemPage = read(
    "app/[workspaceName]/systems/new/page.next.tsx",
  );
  const workspaceNewSystemClient = read(
    "app/[workspaceName]/systems/new/WorkspaceNewSystemClient.tsx",
  );
  assert.match(workspaceNewSystemPage, /WorkspaceNewSystemClient/);
  assert.match(workspaceNewSystemClient, /"use client"/);
  assert.match(workspaceNewSystemClient, /dynamic/);
  assert.match(workspaceNewSystemClient, /ssr:\s*false/);
  assert.match(workspaceNewSystemClient, /NewSystemRoute/);

  const newSystemRoute = read("src/next/workspace-routes/NewSystemRoute.tsx");

  assert.match(newSystemRoute, /<NewSystemPage\s*\/>/);

  const workspaceIdNewSystemPage = read(
    "app/workspaces/[workspaceId]/systems/new/page.next.tsx",
  );
  assert.match(workspaceIdNewSystemPage, /WorkspaceNewSystemClient/);

  const workspaceNameNewSystemPage = read(
    "app/workspace/[workspaceName]/systems/new/page.next.tsx",
  );
  assert.match(
    workspaceNameNewSystemPage,
    /import WorkspaceNewSystemClient from "\.\.\/\.\.\/\.\.\/\.\.\/\[workspaceName\]\/systems\/new\/WorkspaceNewSystemClient"/,
  );
  assert.match(workspaceNameNewSystemPage, /<WorkspaceNewSystemClient\s*\/>/);

  const workspaceSystemCreationDonePage = read(
    "app/[workspaceName]/systems/new/done/page.next.tsx",
  );
  const workspaceSystemCreationDoneClient = read(
    "app/[workspaceName]/systems/new/done/WorkspaceSystemCreationDoneClient.tsx",
  );
  assert.match(
    workspaceSystemCreationDonePage,
    /WorkspaceSystemCreationDoneClient/,
  );
  assert.match(workspaceSystemCreationDoneClient, /"use client"/);
  assert.match(workspaceSystemCreationDoneClient, /dynamic/);
  assert.match(workspaceSystemCreationDoneClient, /ssr:\s*false/);
  assert.match(workspaceSystemCreationDoneClient, /SystemCreationDoneRoute/);

  const systemCreationDoneRoute = read(
    "src/next/system-routes/SystemCreationDoneRoute.tsx",
  );

  assert.match(systemCreationDoneRoute, /<SystemCreationDonePage\s*\/>/);

  const workspaceIdSystemCreationDonePage = read(
    "app/workspaces/[workspaceId]/systems/new/done/page.next.tsx",
  );
  assert.match(
    workspaceIdSystemCreationDonePage,
    /WorkspaceSystemCreationDoneClient/,
  );

  const workspaceNameSystemCreationDonePage = read(
    "app/workspace/[workspaceName]/systems/new/done/page.next.tsx",
  );
  assert.match(
    workspaceNameSystemCreationDonePage,
    /import WorkspaceSystemCreationDoneClient from "\.\.\/\.\.\/\.\.\/\.\.\/\.\.\/\[workspaceName\]\/systems\/new\/done\/WorkspaceSystemCreationDoneClient"/,
  );
  assert.match(
    workspaceNameSystemCreationDonePage,
    /<WorkspaceSystemCreationDoneClient\s*\/>/,
  );

  const newRunRoute = read("src/next/NewRunRoute.tsx");

  assert.match(newRunRoute, /<NewRunPage\s*\/>/);

  const runDetailPage = read("app/runs/[runId]/page.next.tsx");
  assert.match(runDetailPage, /RunDetailClient/);

  const runDetailClient = read("app/runs/[runId]/RunDetailClient.tsx");
  assert.match(runDetailClient, /"use client"/);
  assert.match(runDetailClient, /dynamic/);
  assert.match(runDetailClient, /ssr:\s*false/);
  assert.match(runDetailClient, /RunDetailRoute/);

  const runDetailRoute = read("src/next/run-routes/RunDetailRoute.tsx");

  assert.match(runDetailRoute, /<RunDetailPage\s*\/>/);

  const flowDetailPage = read("app/flows/[flowId]/page.next.tsx");
  const workspaceFlowDetailPage = read(
    "app/[workspaceName]/flows/[flowId]/page.next.tsx",
  );
  const flowDetailClient = read("app/flows/[flowId]/FlowDetailClient.tsx");
  assert.match(flowDetailPage, /FlowDetailClient/);
  assert.match(workspaceFlowDetailPage, /FlowDetailClient/);
  assert.match(flowDetailClient, /"use client"/);
  assert.match(flowDetailClient, /dynamic/);
  assert.match(flowDetailClient, /ssr:\s*false/);
  assert.match(flowDetailClient, /FlowRoute/);

  const flowRoute = read("src/next/flow-routes/FlowRoute.tsx");

  assert.match(flowRoute, /<FlowPage\s*\/>/);

  const settingsPage = read("app/[workspaceName]/settings/page.next.tsx");
  assert.match(settingsPage, /SettingsClient/);

  const settingsClient = read(
    "app/[workspaceName]/settings/SettingsClient.tsx",
  );
  assert.match(settingsClient, /"use client"/);
  assert.match(settingsClient, /dynamic/);
  assert.match(settingsClient, /ssr:\s*false/);
  assert.match(settingsClient, /SettingsRoute/);

  const settingsRoute = read("src/next/account-routes/SettingsRoute.tsx");

  assert.match(settingsRoute, /<SettingsPageRoute\s*\/>/);

  const systemPage = read("app/systems/[systemId]/page.next.tsx");
  assert.match(systemPage, /SystemClient/);
}
