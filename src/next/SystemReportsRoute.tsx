import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemReportsPage } from "../app/systems/[systemId]/reports/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemReportsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemReportsPage />}
                  path="/systems/:systemId/reports"
                />
                <Route
                  element={<SystemReportsPage />}
                  path="/workspace/:workspaceName/systems/:systemId/reports"
                />
                <Route
                  element={<SystemReportsPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/reports"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
