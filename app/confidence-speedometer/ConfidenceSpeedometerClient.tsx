"use client";

import dynamic from "next/dynamic";

const ConfidenceSpeedometerRoute = dynamic(
  async () => import("../../src/next/report-routes/ConfidenceSpeedometerRoute"),
  {
    ssr: false,
  },
);

export default function ConfidenceSpeedometerClient() {
  return <ConfidenceSpeedometerRoute />;
}
