import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { EditReportPage } from "../app/reports/[reportId]/page";
import { ClientProviders } from "./ClientProviders";

export default function ReportDetailRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route path="/reports/:reportId" element={<EditReportPage />} />
                <Route
                  path="/systems/:systemId/reports/:reportId"
                  element={<EditReportPage />}
                />
                <Route
                  path="/:workspaceName/reports/:reportId"
                  element={<EditReportPage />}
                />
                <Route
                  path="/workspace/:workspaceName/reports/:reportId"
                  element={<EditReportPage />}
                />
                <Route
                  path="/workspaces/:workspaceId/systems/:systemId/reports/:reportId"
                  element={<EditReportPage />}
                />
                <Route
                  path="/workspace/:workspaceName/systems/:systemId/reports/:reportId"
                  element={<EditReportPage />}
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
