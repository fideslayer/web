"use client";

import dynamic from "next/dynamic";

const SystemEnvironmentsRoute = dynamic(
  async () => import("../../../../src/next/SystemEnvironmentsRoute"),
  {
    ssr: false,
  },
);

export default function SystemEnvironmentsClient() {
  return <SystemEnvironmentsRoute />;
}
