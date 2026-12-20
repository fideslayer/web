"use client";

import dynamic from "next/dynamic";
import { redirect } from "next/navigation";
import { userFacingAgentEnabled } from "../../src/agent/agentRuntime";
import { APP_PATHS } from "../../src/app/paths";

const AssistantRoute = dynamic(
  async () => import("../../src/next/AssistantRoute"),
  {
    ssr: false,
  },
);

export default function AssistantClient() {
  if (!userFacingAgentEnabled) redirect(APP_PATHS.home);
  return <AssistantRoute />;
}
