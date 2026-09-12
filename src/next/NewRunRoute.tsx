import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { NewRunPage } from "../app/runs/new/page";
import { ClientProviders } from "./ClientProviders";

export default function NewRunRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route path="/runs/new" element={<NewRunPage />} />
                <Route
                  path="/:workspaceName/runs/new"
                  element={<NewRunPage />}
                />
                <Route
                  path="/workspace/:workspaceName/runs/new"
                  element={<NewRunPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/runs/new"
                  element={<NewRunPage />}
                />
                <Route
                  path="/workspace/:workspaceName/systems/:systemId/runs/new"
                  element={<NewRunPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/:systemId/runs/new"
                  element={<NewRunPage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
