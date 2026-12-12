"use client";

import dynamic from "next/dynamic";

const McpAuthorizationRoute = dynamic(
  async () => import("../../../../src/next/McpAuthorizationRoute"),
  {
    ssr: false,
  },
);

export default function McpAuthorizationClient() {
  return <McpAuthorizationRoute />;
}
