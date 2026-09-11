import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemFlowPage } from "../app/workspaces/[workspaceId]/systems/[systemId]/flow/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemFlowRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemFlowPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/flow"
                />
                <Route
                  element={<SystemFlowPage />}
                  path="/workspace/:workspaceName/systems/:systemId/flow"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
