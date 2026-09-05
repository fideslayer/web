"use client";

import dynamic from "next/dynamic";

const NewWorkspaceRoute = dynamic(
  async () => import("../../../../src/next/NewWorkspaceRoute"),
  {
    ssr: false,
  },
);

export default function NewWorkspaceClient() {
  return <NewWorkspaceRoute />;
}
