import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemRunHistoryPage } from "../app/systems/[systemId]/runs/history/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRunHistoryRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<SystemRunHistoryPage />}
                  path="/systems/:systemId/runs/history"
                />
                <Route
                  element={<SystemRunHistoryPage />}
                  path="/workspace/:workspaceName/systems/:systemId/runs/history"
                />
                <Route
                  element={<SystemRunHistoryPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/runs/history"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
