import { BrowserRouter } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { ConfidenceSpeedometerPage } from "../components/ConfidenceSpeedometer/ConfidenceSpeedometerPage";
import { ClientProviders } from "./ClientProviders";

export default function ConfidenceSpeedometerRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <ConfidenceSpeedometerPage />
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
