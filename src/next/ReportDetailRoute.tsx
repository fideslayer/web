import { BrowserRouter } from "react-router-dom";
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
              <EditReportPage />
            </AuthenticatedLayout>
          </BrowserRouter>
        </AuthenticatedRoute>
      </AuthenticatedRoot>
    </ClientProviders>
  );
}
