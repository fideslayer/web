"use client";

import dynamic from "next/dynamic";

const EnforcementOffRoute = dynamic(
  async () => import("../../../../src/next/flow-routes/EnforcementOffRoute"),
  {
    ssr: false,
  },
);

export default function EnforcementOffClient() {
  return <EnforcementOffRoute />;
}
