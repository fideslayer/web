"use client";

import dynamic from "next/dynamic";

const SystemReportsRoute = dynamic(
  async () => import("../../../../src/next/system-routes/SystemReportsRoute"),
  {
    ssr: false,
  },
);

export default function SystemReportsClient() {
  return <SystemReportsRoute />;
}
