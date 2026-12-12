"use client";

import dynamic from "next/dynamic";

const FlowDetailRoute = dynamic(
  async () => import("../../../src/next/FlowRoute"),
  {
    ssr: false,
  },
);

export default function FlowDetailClient() {
  return <FlowDetailRoute />;
}
