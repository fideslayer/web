"use client";

import dynamic from "next/dynamic";

const DynamicDashboardRoute = dynamic(
  async () => import("../../src/next/entry-routes/DynamicDashboardRoute"),
  { ssr: false },
);

export default function DynamicDashboardClient() {
  return <DynamicDashboardRoute />;
}
