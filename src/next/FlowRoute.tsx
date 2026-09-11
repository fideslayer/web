import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { FlowPage } from "../app/flows/[flowId]/page";
import { ClientProviders } from "./ClientProviders";

export default function FlowRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route element={<FlowPage />} path="/flows/:flowId" />
                <Route
                  element={<FlowPage />}
                  path="/:workspaceName/flows/:flowId"
                />
                <Route
                  element={<FlowPage />}
                  path="/workspaces/:workspaceId/systems/:systemId/flows/:flowId"
                />
                <Route
                  element={<FlowPage />}
                  path="/workspace/:workspaceName/systems/:systemId/flows/:flowId"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
