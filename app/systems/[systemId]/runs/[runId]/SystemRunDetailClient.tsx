"use client";

import dynamic from "next/dynamic";

const SystemRunDetailRoute = dynamic(
  async () => import("../../../../../src/next/run-routes/SystemRunDetailRoute"),
  {
    ssr: false,
  },
);

export default function SystemRunDetailClient() {
  return <SystemRunDetailRoute />;
}
