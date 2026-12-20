"use client";

import dynamic from "next/dynamic";

const NewSystemRoute = dynamic(
  async () => import("../../../../src/next/workspace-routes/NewSystemRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceNewSystemClient() {
  return <NewSystemRoute />;
}
