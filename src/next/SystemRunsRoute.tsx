import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemRunsPage } from "../app/systems/[systemId]/runs/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRunsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <Routes>
              <Route
                element={
                  <AuthenticatedLayout>
                    <SystemRunsPage />
                  </AuthenticatedLayout>
                }
                path="/systems/:systemId/runs"
              />
            </Routes>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
