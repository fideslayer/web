import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { NewSystemPage } from "../app/[workspaceName]/systems/new/page";
import { ClientProviders } from "./ClientProviders";

export default function NewSystemRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  path="/:workspaceName/systems/new"
                  element={<NewSystemPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/new"
                  element={<NewSystemPage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
