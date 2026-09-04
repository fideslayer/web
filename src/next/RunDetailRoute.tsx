import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { RunDetailPage } from "../app/runs/[runId]/page";
import { ClientProviders } from "./ClientProviders";

export default function RunDetailRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <Routes>
              <Route
                element={
                  <AuthenticatedLayout>
                    <RunDetailPage />
                  </AuthenticatedLayout>
                }
                path="/runs/:runId"
              />
            </Routes>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
