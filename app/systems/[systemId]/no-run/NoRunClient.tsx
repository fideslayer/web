"use client";

import dynamic from "next/dynamic";

const NoRunRoute = dynamic(
  async () => import("../../../../src/next/run-routes/NoRunRoute"),
  {
    ssr: false,
  },
);

export default function NoRunClient() {
  return <NoRunRoute />;
}
