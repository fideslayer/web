import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { NewReportPage } from "../app/reports/new/page";
import { ClientProviders } from "./ClientProviders";

export default function NewReportRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route path="/reports/new" element={<NewReportPage />} />
                <Route
                  path="/:workspaceName/reports/new"
                  element={<NewReportPage />}
                />
                <Route
                  path="/workspace/:workspaceName/reports/new"
                  element={<NewReportPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/reports/new"
                  element={<NewReportPage />}
                />
                <Route
                  path="/workspace/:workspaceName/systems/:systemId/reports/new"
                  element={<NewReportPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/:systemId/reports/new"
                  element={<NewReportPage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
