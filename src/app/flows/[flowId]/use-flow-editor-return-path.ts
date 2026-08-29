import { useSearchParams } from "react-router-dom";
import { flowEditorReturnPath } from "../../flow-navigation";

export function useFlowEditorReturnPath(
  workspaceName: string | undefined,
  systemId: string | null | undefined,
): string {
  const [searchParameters] = useSearchParams();

  return flowEditorReturnPath(
    workspaceName,
    systemId,
    searchParameters.get("returnTo"),
  );
}
