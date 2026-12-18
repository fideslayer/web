"use client";

import dynamic from "next/dynamic";

const SystemEnvironmentsRoute = dynamic(
  async () =>
    import("../../../../src/next/system-routes/SystemEnvironmentsRoute"),
  {
    ssr: false,
  },
);

export default function SystemEnvironmentsClient() {
  return <SystemEnvironmentsRoute />;
}
