import { NewReportPage } from "../../app/reports/new/page";

export default function NewReportRoute({ systemId }: { systemId?: string }) {
  return <NewReportPage routeSystemId={systemId} />;
}
