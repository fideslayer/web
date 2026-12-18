"use client";

import dynamic from "next/dynamic";

const NewWorkspaceRoute = dynamic(
  async () => import("../../../../src/next/workspace-routes/NewWorkspaceRoute"),
  {
    ssr: false,
  },
);

export default function NewWorkspaceClient() {
  return <NewWorkspaceRoute />;
}
