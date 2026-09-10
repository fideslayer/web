import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemSettingsPage } from "../app/systems/[systemId]/settings/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemSettingsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemSettingsPage />}
                  path="/systems/:systemId/settings"
                />
                <Route
                  element={<SystemSettingsPage />}
                  path="/workspace/:workspaceName/systems/:systemId/settings"
                />
                <Route
                  element={<SystemSettingsPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/settings"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
