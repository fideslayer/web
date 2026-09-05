"use client";

import dynamic from "next/dynamic";

const AssistantRoute = dynamic(
  async () => import("../../src/next/AssistantRoute"),
  {
    ssr: false,
  },
);

export default function AssistantClient() {
  return <AssistantRoute />;
}
