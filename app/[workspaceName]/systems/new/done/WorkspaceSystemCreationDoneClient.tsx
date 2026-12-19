"use client";

import dynamic from "next/dynamic";

const SystemCreationDoneRoute = dynamic(
  async () =>
    import("../../../../../src/next/system-routes/SystemCreationDoneRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceSystemCreationDoneClient() {
  return <SystemCreationDoneRoute />;
}
