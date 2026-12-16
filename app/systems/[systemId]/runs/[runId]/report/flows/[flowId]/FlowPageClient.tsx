"use client";

import dynamic from "next/dynamic";

const FlowPage = dynamic(
  async () =>
    import("../../../../../../../../src/app/systems/[systemId]/runs/[runId]/report/flows/FlowPage").then(
      (module) => module.FlowPage,
    ),
  {
    ssr: false,
  },
);

export default function FlowPageClient() {
  return <FlowPage />;
}
