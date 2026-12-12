import { useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { SystemCreationSuccess } from "../SystemCreationSuccess";
import { APP_PATHS } from "../../../../paths";

export function SystemCreationDonePage() {
  const { workspaceName } = useParams<Record<string, string>>() ?? {};
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const router = useRouter();
  const systemId = searchParameters.get("systemId");
  const alreadyExisted = searchParameters.get("alreadyExisted") === "true";

  useEffect(() => {
    if (!systemId)
      router.replace(
        workspaceName ? APP_PATHS.newSystem(workspaceName) : APP_PATHS.home,
      );
  }, [systemId, workspaceName, router]);
  if (!systemId) return null;

  return (
    <SystemCreationSuccess
      alreadyExisted={alreadyExisted}
      systemId={systemId}
    />
  );
}
