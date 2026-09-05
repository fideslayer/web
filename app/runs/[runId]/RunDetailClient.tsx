"use client";

import dynamic from "next/dynamic";

const RunDetailRoute = dynamic(
  async () => import("../../../src/next/RunDetailRoute"),
  {
    ssr: false,
  },
);

export default function RunDetailClient() {
  return <RunDetailRoute />;
}
