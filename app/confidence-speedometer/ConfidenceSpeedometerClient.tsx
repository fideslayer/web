"use client";

import dynamic from "next/dynamic";

const ConfidenceSpeedometerRoute = dynamic(
  async () => import("../../src/next/ConfidenceSpeedometerRoute"),
  {
    ssr: false,
  },
);

export default function ConfidenceSpeedometerClient() {
  return <ConfidenceSpeedometerRoute />;
}
