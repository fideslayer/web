import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemCreationDonePage } from "../app/[workspaceName]/systems/new/done/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemCreationDoneRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  path="/:workspaceName/systems/new/done"
                  element={<SystemCreationDonePage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/new/done"
                  element={<SystemCreationDonePage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
