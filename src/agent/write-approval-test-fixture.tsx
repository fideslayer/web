import { HttpAgent, type RunAgentInput } from "@ag-ui/client";
import { RunAgentInputSchema } from "@ag-ui/core/schemas";
import { afterEach, vi } from "vitest";
import { mountApprovalFixture } from "./write-approval-mount-fixture";
import type { WriteApproval } from "./write-approval";

export const approval: WriteApproval = {
  id: "approval-1",
  reason: "write_approval",
  metadata: {
    actionRequests: [
      {
        name: "create_system",
        args: { name: "Checkout", workspace: "demo", secret: "[REDACTED]" },
        description: "Create the proposed system",
      },
    ],
  },
};

class RestorableAgent extends HttpAgent {
  connect(input: RunAgentInput) {
    return this.run(input);
  }
}
let cleanup = () => {};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
export function renderApproval(interrupts: WriteApproval[] = [approval]) {
  const requests: RunAgentInput[] = [];
  const grantRequests: {
    method: string;
    url: string;
    authorization: string | null;
  }[] = [];
  let tools: string[] = [];
  let failResume = false;
  let failGrants = false;
  let finish = () => {};
  let snapshot = () => {};
  const fetchRun = async (_url: unknown, init?: RequestInit) => {
    const input = RunAgentInputSchema.parse(JSON.parse(String(init?.body)));
    requests.push(input);
    if (input.resume && failResume)
      throw new Error("fixture transport failure");
    const events = [
      { type: "RUN_STARTED", threadId: input.threadId, runId: input.runId },
      {
        type: "RUN_FINISHED",
        threadId: input.threadId,
        runId: input.runId,
        ...(input.resume ||
        !interrupts.length ||
        input.threadId !== "approval-thread"
          ? {}
          : { outcome: { type: "interrupt", interrupts } }),
      },
    ];
    return new Response(
      new ReadableStream({
        start(controller) {
          const send = (event: object) =>
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`),
            );
          let started = false;
          snapshot = () => {
            if (!started) send(events[0]);
            started = true;
            send({
              type: "STATE_SNAPSHOT",
              snapshot: { writeApproval: { alwaysApprovedTools: tools } },
            });
          };
          const complete = () => {
            for (const event of started ? events.slice(1) : events)
              controller.enqueue(
                new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`),
              );
            controller.close();
          };
          if (input.resume) finish = complete;
          else complete();
        },
      }),
      { headers: { "Content-Type": "text/event-stream" } },
    );
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: URL, init?: RequestInit) => {
      grantRequests.push({
        url: String(url),
        method: init?.method ?? "GET",
        authorization: new Headers(init?.headers).get("Authorization"),
      });
      if (failGrants) return new Response(null, { status: 503 });
      if (init?.method === "DELETE") tools = [];
      return Response.json({ alwaysApprovedTools: tools });
    }),
  );
  const agent = new RestorableAgent({
    agentId: "default",
    threadId: "approval-thread",
    url: "https://agent.test/api/copilotkit",
    fetch: fetchRun,
  });
  const mounted = mountApprovalFixture(agent);
  const { container, render, queryClient } = mounted;
  cleanup = mounted.cleanup;
  return {
    agent,
    requests,
    grantRequests,
    container,
    render,
    finish: () => finish(),
    snapshot: () => snapshot(),
    failResume: () => {
      failResume = true;
    },
    failGrants: (value: boolean) => {
      failGrants = value;
    },
    setTools: (value: string[]) => {
      tools = value;
    },
    refresh: async () => {
      await queryClient.invalidateQueries();
    },
  };
}
