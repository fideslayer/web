"use client";

import dynamic from "next/dynamic";

const ReportDetailRoute = dynamic(
  async () => import("../../../src/next/ReportDetailRoute"),
  {
    ssr: false,
  },
);

export default function ReportDetailClient() {
  return <ReportDetailRoute />;
}
