import NewReportClient from "../../../../reports/new/NewReportClient";

export default async function SystemNewReportPage({
  params,
}: {
  params: Promise<{ systemId: string }>;
}) {
  const { systemId } = await params;
  return <NewReportClient systemId={systemId} />;
}
