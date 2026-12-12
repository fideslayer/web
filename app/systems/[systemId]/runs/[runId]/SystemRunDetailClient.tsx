"use client";

import dynamic from "next/dynamic";

const SystemRunDetailRoute = dynamic(
  async () => import("../../../../../src/next/SystemRunDetailRoute"),
  {
    ssr: false,
  },
);

export default function SystemRunDetailClient() {
  return <SystemRunDetailRoute />;
}
