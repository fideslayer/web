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
            <Routes>
              <Route
                element={
                  <AuthenticatedLayout>
                    <FlowPage />
                  </AuthenticatedLayout>
                }
                path="/flows/:flowId"
              />
            </Routes>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
