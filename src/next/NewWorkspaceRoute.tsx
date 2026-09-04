import { BrowserRouter } from "react-router-dom";
import { AuthenticatedRoot } from "../App";
import { AuthenticatedRoute } from "../auth/AuthenticatedApp";
import { AuthenticatedLayout } from "../app/layout";
import { NewWorkspacePage } from "../app/[userId]/workspace/new/page";
import { ClientProviders } from "./ClientProviders";

export default function NewWorkspaceRoute() {
  return (
    <ClientProviders>
      <AuthenticatedRoot>
        <AuthenticatedRoute allowDevAuthBypass>
          <BrowserRouter>
            <AuthenticatedLayout>
              <NewWorkspacePage />
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
