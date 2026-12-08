"use client";

import dynamic from "next/dynamic";

const DynamicDashboardRoute = dynamic(
  async () => import("../../src/next/DynamicDashboardRoute"),
  { ssr: false },
);

export default function DynamicDashboardClient() {
  return <DynamicDashboardRoute />;
}
