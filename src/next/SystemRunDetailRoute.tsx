import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { RunDetailPage } from "../app/runs/[runId]/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRunDetailRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  element={<RunDetailPage />}
                  path="/systems/:systemId/runs/:runId"
                />
                <Route
                  element={<RunDetailPage />}
                  path="/workspace/:workspaceName/systems/:systemId/runs/:runId"
                />
                <Route
                  element={<RunDetailPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/runs/:runId"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
