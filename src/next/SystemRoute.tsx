import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemPage } from "../app/systems/[systemId]/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <Routes>
              <Route
                element={
                  <AuthenticatedLayout>
                    <SystemPage />
                  </AuthenticatedLayout>
                }
                path="/systems/:systemId"
              />
            </Routes>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
