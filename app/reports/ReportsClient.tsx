"use client";

import dynamic from "next/dynamic";

const ReportsRoute = dynamic(
  async () => import("../../src/next/report-routes/ReportsRoute"),
  {
    ssr: false,
  },
);

export default function ReportsClient() {
  return <ReportsRoute />;
}
