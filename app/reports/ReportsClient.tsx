"use client";

import dynamic from "next/dynamic";

const ReportsRoute = dynamic(
  async () => import("../../src/next/ReportsRoute"),
  {
    ssr: false,
  },
);

export default function ReportsClient() {
  return <ReportsRoute />;
}
