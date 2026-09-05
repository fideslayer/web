"use client";

import dynamic from "next/dynamic";

const NewReportRoute = dynamic(
  async () => import("../../../src/next/NewReportRoute"),
  {
    ssr: false,
  },
);

export default function NewReportClient() {
  return <NewReportRoute />;
}
