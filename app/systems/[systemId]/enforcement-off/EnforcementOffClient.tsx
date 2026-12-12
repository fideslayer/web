"use client";

import dynamic from "next/dynamic";

const EnforcementOffRoute = dynamic(
  async () => import("../../../../src/next/EnforcementOffRoute"),
  {
    ssr: false,
  },
);

export default function EnforcementOffClient() {
  return <EnforcementOffRoute />;
}
