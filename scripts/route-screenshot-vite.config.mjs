import { defineConfig, mergeConfig } from "vite";
import baseConfig from "../vite.config";

// The Next route exists, but the legacy Vite router has no named-workspace
// flow-creation entry. Mount the same page only in the capture harness.
export default defineConfig((environment) =>
  mergeConfig(baseConfig(environment), {
    plugins: [
      {
        name: "route-screenshot-next-owner",
        enforce: "pre",
        transform(code, id) {
          if (!id.endsWith("/src/app/router.tsx")) return;
          return code
            .replace(
              'import { lazy, Suspense } from "react";',
              'import { lazy, Suspense } from "react";\nimport { NewSystemFlowPage } from "./workspaces/[workspaceId]/systems/[systemId]/flow/new/page";',
            )
            .replace(
              "...workspaceSystemRoutes,",
              '...workspaceSystemRoutes,\n{ path: "workspace/:workspaceName/systems/:systemId/flow/new", element: <NewSystemFlowPage /> },',
            );
        },
      },
    ],
  }),
);
