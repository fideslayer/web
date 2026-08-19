import { matchRoutes, type RouteObject } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { navigationContracts } from "./navigation";
import { workspaceNameRoutes } from "./[workspaceName]/router";
import { systemRoutes } from "./systems/[systemId]/router";

const navigationRouteTree: RouteObject[] = [
  {
    path: "/",
    children: [
      { id: "home", index: true },
      ...systemRoutes(true),
      ...workspaceNameRoutes,
    ],
  },
];

describe("navigation contracts", () => {
  it.each(navigationContracts)(
    "$intent resolves to $routeId",
    ({ href, routeId }) => {
      const match = matchRoutes(navigationRouteTree, href)?.at(-1);

      expect(match?.route.id).toBe(routeId);
    },
  );
});
