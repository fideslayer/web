"use client";

import dynamic from "next/dynamic";

const NewReportRoute = dynamic(
  async () => import("../../../src/next/NewReportRoute"),
  {
    ssr: false,
  },
);

export default function NewReportClient({ systemId }: { systemId?: string }) {
  return <NewReportRoute systemId={systemId} />;
}
