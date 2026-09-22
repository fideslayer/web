import { HttpAgent, RunAgentInputSchema } from "@ag-ui/client";
import { CopilotKit } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Provider } from "react-redux";
import { useState } from "react";
import { WorkspaceContextProvider } from "../../auth/workspace-context";
import { store } from "../../app/store";
import { FlowMermaidAction } from "../../app/flows/[flowId]/FlowMermaidAction";
import { FlowMermaidSession } from "../../app/flows/[flowId]/FlowMermaidSession";

const meta = {
  title: "Flows/MermaidGeneration",
  component: FlowMermaidAction,
  args: { flowId: "flow-story" },
  decorators: [
    (Story) => (
      <Provider store={store}>
        <WorkspaceContextProvider fallbackWorkspaceIds={["workspace-story"]}>
          <Story />
        </WorkspaceContextProvider>
      </Provider>
    ),
  ],
} satisfies Meta<typeof FlowMermaidAction>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Unavailable: Story = {};
export const Approval: Story = {
  render: () => <SessionFixture mode="approval" />,
};
export const Loading: Story = {
  render: () => <SessionFixture mode="loading" />,
};
export const Error: Story = { render: () => <SessionFixture mode="error" /> };

function SessionFixture({ mode }: { mode: "approval" | "loading" | "error" }) {
  const [agent] = useState(
    () =>
      new HttpAgent({
        agentId: "default",
        url: "https://agent.example.test/run",
        fetch: async (_url, init) => {
          const input = RunAgentInputSchema.parse(
            JSON.parse(String(init?.body)),
          );
          const events: object[] = [
            {
              type: "RUN_STARTED",
              threadId: input.threadId,
              runId: input.runId,
            },
          ];
          if (mode === "error")
            events.push({
              type: "RUN_ERROR",
              message: "Fixture connection failed",
            });
          if (mode === "approval")
            events.push({
              type: "RUN_FINISHED",
              threadId: input.threadId,
              runId: input.runId,
              outcome: {
                type: "interrupt",
                interrupts: [
                  {
                    id: "story-approval",
                    reason: "write_approval",
                    metadata: {
                      actionRequests: [
                        {
                          name: "registry__update_flow",
                          args: {
                            path: { flow_id: "flow-story" },
                            workspace_id: "workspace-story",
                            body: {
                              mermaid_flowchart: "flowchart TD\n A --> B",
                            },
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            });
          return new Response(
            new ReadableStream({
              start(controller) {
                for (const event of events)
                  controller.enqueue(
                    new TextEncoder().encode(
                      `data: ${JSON.stringify(event)}\n\n`,
                    ),
                  );
                if (mode !== "loading") controller.close();
              },
            }),
            { headers: { "Content-Type": "text/event-stream" } },
          );
        },
      }),
  );
  return (
    <CopilotKit
      agents__unsafe_dev_only={{ default: agent }}
      enableInspector={false}
    >
      <FlowMermaidSession flowId="flow-story" workspaceId="workspace-story" />
    </CopilotKit>
  );
}
