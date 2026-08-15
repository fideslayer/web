import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { SystemCreationSuccess } from "../SystemCreationSuccess";
import { APP_PATHS } from "../../../../paths";

export function SystemCreationDonePage() {
  const { workspaceName } = useParams();
  const [searchParameters] = useSearchParams();
  const systemId = searchParameters.get("systemId");
  const alreadyExisted = searchParameters.get("alreadyExisted") === "true";

  if (!systemId)
    return (
      <Navigate
        replace
        to={workspaceName ? APP_PATHS.newSystem(workspaceName) : APP_PATHS.home}
      />
    );

  return (
    <SystemCreationSuccess
      alreadyExisted={alreadyExisted}
      systemId={systemId}
    />
  );
}
