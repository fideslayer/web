"use client";

import dynamic from "next/dynamic";

const SystemFlowRoute = dynamic(
  async () => import("../../../../../../src/next/flow-routes/SystemFlowRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceSystemFlowClient() {
  return <SystemFlowRoute />;
}
