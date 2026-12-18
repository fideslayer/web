"use client";

import dynamic from "next/dynamic";

const SystemRoute = dynamic(
  async () => import("../../../src/next/system-routes/SystemRoute"),
  {
    ssr: false,
  },
);

export default function SystemClient() {
  return <SystemRoute />;
}
