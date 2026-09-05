"use client";

import dynamic from "next/dynamic";

const TokenAccessRoute = dynamic(
  async () => import("../../../src/next/TokenAccessRoute"),
  {
    ssr: false,
  },
);

export default function TokenAccessClient() {
  return <TokenAccessRoute />;
}
