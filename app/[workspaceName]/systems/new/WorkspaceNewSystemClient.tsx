"use client";

import dynamic from "next/dynamic";

const NewSystemRoute = dynamic(
  async () => import("../../../../src/next/NewSystemRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceNewSystemClient() {
  return <NewSystemRoute />;
}
