import { useRoutes } from "react-router";
import { legacyRoutes } from "../app/router";

export default function LegacyRouterRoute() {
  return useRoutes(legacyRoutes);
}
