import { Navigate } from "react-router-dom";
import { APP_PATHS } from "../../paths";

/** Legacy entry URL that keeps existing links pointing at the first Flow step. */
export function NewFlowPage() {
  return <Navigate replace to={APP_PATHS.newFlowSystem} />;
}
