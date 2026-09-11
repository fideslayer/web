import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { ReportsPage } from "../app/reports/page";
import { ClientProviders } from "./ClientProviders";

export default function ReportsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <Routes>
                <Route element={<ReportsPage />} path="/reports" />
                <Route
                  element={<ReportsPage />}
                  path="/:workspaceName/reports"
                />
                <Route
                  element={<ReportsPage />}
                  path="/workspace/:workspaceName/reports"
                />
              </Routes>
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
