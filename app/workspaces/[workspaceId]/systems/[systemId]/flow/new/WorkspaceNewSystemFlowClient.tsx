"use client";

import dynamic from "next/dynamic";

const NewSystemFlowRoute = dynamic(
  async () =>
    import("../../../../../../../src/next/workspace-routes/NewSystemFlowRoute"),
  { ssr: false },
);

export default function WorkspaceNewSystemFlowClient() {
  return <NewSystemFlowRoute />;
}
