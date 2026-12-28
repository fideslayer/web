import { useParams, useSearchParams } from "next/navigation";
import { flowEditorReturnPath } from "../../../navigation-paths/flow-navigation";

export function useFlowEditorReturnPath(
  workspaceName: string | undefined,
  systemId: string | null | undefined,
): string {
  const { workspaceId } = useParams<Record<string, string>>() ?? {};
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());

  return flowEditorReturnPath(
    workspaceName,
    systemId,
    searchParameters.get("returnTo"),
    workspaceId,
  );
}
