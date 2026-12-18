"use client";

import dynamic from "next/dynamic";

const FlowDetailRoute = dynamic(
  async () => import("../../../src/next/flow-routes/FlowRoute"),
  {
    ssr: false,
  },
);

export default function FlowDetailClient() {
  return <FlowDetailRoute />;
}
