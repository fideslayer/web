import { Navigate, useSearchParams } from "react-router-dom";
import { SystemCreationSuccess } from "../SystemCreationSuccess";
import { APP_PATHS } from "../../../paths";

export function SystemCreationDonePage() {
  const [searchParameters] = useSearchParams();
  const systemId = searchParameters.get("systemId");

  if (!systemId) return <Navigate replace to={APP_PATHS.newSystem} />;

  return <SystemCreationSuccess systemId={systemId} />;
}
