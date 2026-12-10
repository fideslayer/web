"use client";

import dynamic from "next/dynamic";

const RunVerdictRoute = dynamic(
  async () => import("../../../../../../src/next/RunVerdictRoute"),
  {
    ssr: false,
  },
);

export default function RunVerdictClient() {
  return <RunVerdictRoute />;
}
