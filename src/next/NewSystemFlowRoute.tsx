import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { NewSystemFlowPage } from "../app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page";
import { ClientProviders } from "./ClientProviders";

export default function NewSystemFlowRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route
                  path="/workspace/:workspaceName/systems/:systemId/flow/new"
                  element={<NewSystemFlowPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/:systemId/flow/new"
                  element={<NewSystemFlowPage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
