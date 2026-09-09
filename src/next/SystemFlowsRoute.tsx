import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemFlowsPage } from "../app/systems/[systemId]/flows/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemFlowsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemFlowsPage />}
                  path="/systems/:systemId/flows"
                />
                <Route
                  element={<SystemFlowsPage />}
                  path="/workspace/:workspaceName/systems/:systemId/flows"
                />
                <Route
                  element={<SystemFlowsPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/flows"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
