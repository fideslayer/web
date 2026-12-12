"use client";

import dynamic from "next/dynamic";

const NewRunRoute = dynamic(
  async () => import("../../../../src/next/NewRunRoute"),
  {
    ssr: false,
  },
);

export default function WorkspaceNewRunClient() {
  return <NewRunRoute />;
}
