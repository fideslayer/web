import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { EnvironmentsPage } from "../app/environments/page";
import { AuthenticatedLayout } from "../app/layout";
import { ClientProviders } from "./ClientProviders";

export default function SystemEnvironmentsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<EnvironmentsPage />}
                  path="/systems/:systemId/environments"
                />
                <Route
                  element={<EnvironmentsPage />}
                  path="/workspace/:workspaceName/systems/:systemId/environments"
                />
                <Route
                  element={<EnvironmentsPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/environments"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
