import { matchPath } from "react-router-dom";

const workspaceSystemRoute = "/workspace/:workspaceName/systems/:systemId";

export function workspaceSystemRouteMatch(pathname: string) {
  return (
    matchPath(workspaceSystemRoute, pathname) ??
    matchPath(`${workspaceSystemRoute}/*`, pathname)
  );
}
