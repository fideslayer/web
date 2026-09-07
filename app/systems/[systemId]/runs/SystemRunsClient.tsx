"use client";

import dynamic from "next/dynamic";

const SystemRunsRoute = dynamic(
  async () => import("../../../../src/next/SystemRunsRoute"),
  {
    ssr: false,
  },
);

export default function SystemRunsClient() {
  return <SystemRunsRoute />;
}
