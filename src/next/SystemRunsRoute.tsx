import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemRunsPage } from "../app/systems/[systemId]/runs/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRunsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemRunsPage />}
                  path="/systems/:systemId/runs"
                />
                <Route
                  element={<SystemRunsPage />}
                  path="/workspace/:workspaceName/systems/:systemId/runs"
                />
                <Route
                  element={<SystemRunsPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/runs"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
