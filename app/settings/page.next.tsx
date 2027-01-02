"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { APP_PATHS } from "../../src/app/paths";
import { useWorkspaceContext } from "../../src/auth/workspace-context";
import { workspaceUrlSegment } from "../../src/auth/workspace/workspace-url";

// Bare /settings has no workspace in its URL. Send it to the selected workspace's settings.
// This is client-side because the selected workspace lives in the workspace context, not in the request.
export default function SettingsWithoutWorkspacePage() {
  const router = useRouter();
  const { isLoading, isSuccess, selectedWorkspaceId, workspaces } =
    useWorkspaceContext();
  const workspace = workspaces.find(({ id }) => id === selectedWorkspaceId);

  useEffect(() => {
    if (isLoading || !isSuccess || !workspace) return;
    router.replace(APP_PATHS.settings(workspaceUrlSegment(workspace.name)));
  }, [isLoading, isSuccess, router, workspace]);

  return null;
}
