"use client";

import dynamic from "next/dynamic";

const RunReportPage = dynamic(
  async () =>
    import("../../../../../../src/app/systems/[systemId]/runs/[runId]/report/RunReportPage").then(
      (module) => module.RunReportPage,
    ),
  {
    ssr: false,
  },
);

export default function RunReportClient() {
  return <RunReportPage />;
}
