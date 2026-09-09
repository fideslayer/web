import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemPage } from "../app/systems/[systemId]/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route element={<SystemPage />} path="/systems/:systemId" />
                <Route
                  element={<SystemPage />}
                  path="/workspace/:workspaceName/systems/:systemId"
                />
                <Route
                  element={<SystemPage />}
                  path="/workspaces/:workspaceId/systems/:systemId"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
