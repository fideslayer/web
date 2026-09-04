import { BrowserRouter } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { SystemSettingsPage } from "../app/systems/[systemId]/settings/page";
import { ClientProviders } from "./ClientProviders";

export default function SystemSettingsRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <SystemSettingsPage />
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
