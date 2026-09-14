import { RouterProvider } from "react-router-dom";
import { router } from "./app/router";
import { AuthenticatedApp } from "./auth/AuthenticatedApp";
import { AuthenticatedRoot } from "./auth/AuthenticatedRoot";
import { DevelopmentAuthBypass } from "./auth/DevelopmentAuthBypass";
import { McpAuthorizationPage } from "./auth/McpAuthorizationPage";
import { isMcpAuthorizationPath } from "./auth/mcp-authorization-path";
import { devAuthBypassEnabled } from "./auth/authConfig";

export default function App() {
  if (isMcpAuthorizationPath()) return <McpAuthorizationPage />;
  if (devAuthBypassEnabled)
    return (
      <DevelopmentAuthBypass>
        <RouterProvider router={router} />
      </DevelopmentAuthBypass>
    );
  return (
    <AuthenticatedRoot>
      <AuthenticatedApp />
    </AuthenticatedRoot>
  );
}
