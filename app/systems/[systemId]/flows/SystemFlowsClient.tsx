"use client";

import dynamic from "next/dynamic";

const SystemFlowsRoute = dynamic(
  async () => import("../../../../src/next/flow-routes/SystemFlowsRoute"),
  {
    ssr: false,
  },
);

export default function SystemFlowsClient() {
  return <SystemFlowsRoute />;
}
