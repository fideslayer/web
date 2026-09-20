import {
  fixtureMessages,
  ScreenshotAgent,
} from "./owned-assistant-screenshot-fixture";
import { CopilotChat, CopilotKit } from "@copilotkit/react-core/v2";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ComponentProps } from "react";
import { WriteApprovalInterrupt } from "../../agent/WriteApprovalInterrupt";
import { ConversationWriteGrantsView } from "../WriteApproval/ConversationWriteGrantsView";
import { AgentChatView } from "../../agent/AgentChatView";
import { I18nProvider } from "../../i18n";
import { UserFacingAgentShell } from "./UserFacingAgentShell";
import { NewThreadButton } from "./NewThreadButton";
import "@copilotkit/react-core/v2/styles.css";

const WriteApprovalFixtureView = Object.assign(
  (props: ComponentProps<typeof AgentChatView>) => (
    <>
      <ConversationWriteGrantsView
        tools={[]}
        pending={false}
        disabled={false}
        error={false}
        onRevoke={() => {}}
      />
      <WriteApprovalInterrupt />
      <AgentChatView {...props} />
    </>
  ),
  AgentChatView,
);

/** Screenshot fixtures only: real SDK rendering, no runtime or deployment proof. */
function OwnedAssistantFixture({
  page = false,
  write = false,
}: {
  page?: boolean;
  write?: boolean;
}) {
  const [agents] = useState(() => ({
    default: new ScreenshotAgent({
      agentId: "default",
      threadId: "owned-assistant-screenshot-fixture",
      url: "https://storybook.example.test/fixture-only",
      initialMessages: fixtureMessages,
      // Even an accidental interaction stays local; never delegate to fetch.
      fetch: async (_url, init) => {
        const { threadId, runId } = JSON.parse(String(init?.body));
        const events = [
          { type: "RUN_STARTED", threadId, runId },
          { type: "MESSAGES_SNAPSHOT", messages: fixtureMessages },
          {
            type: "RUN_FINISHED",
            threadId,
            runId,
            ...(write
              ? {
                  outcome: {
                    type: "interrupt",
                    interrupts: [
                      {
                        id: "fixture-write",
                        reason: "write_approval",
                        metadata: {
                          actionRequests: [
                            {
                              name: "create_system",
                              args: { name: "Checkout", workspace: "demo" },
                              description: "Create a system in your workspace",
                            },
                          ],
                        },
                      },
                    ],
                  },
                }
              : {}),
          },
        ];
        return new Response(
          events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""),
          {
            headers: { "Content-Type": "text/event-stream" },
          },
        );
      },
    }),
  }));
  const chat = (
    <CopilotChat
      agentId="default"
      threadId="owned-assistant-screenshot-fixture"
      chatView={write ? WriteApprovalFixtureView : AgentChatView}
      attachments={{ enabled: false }}
    />
  );
  return (
    <I18nProvider initialLocale="en">
      <CopilotKit
        agents__unsafe_dev_only={agents}
        threadId="owned-assistant-screenshot-fixture"
        showDevConsole={false}
        enableInspector={false}
      >
        {page ? (
          <section className="agent-assistant-page" style={{ padding: 18 }}>
            <p className="eyebrow">FidesLayer assistant</p>
            <div className="agent-assistant-title-row">
              <h2>Ask the FidesLayer agent</h2>
              <NewThreadButton onClick={() => {}} />
            </div>
            <p className="agent-assistant-description">
              FIXTURE — full-page SDK chat screenshot. No live runtime.
            </p>
            <div className="agent-assistant-chat">{chat}</div>
          </section>
        ) : (
          <div className="agent-story-frame" style={{ height: 700 }}>
            <UserFacingAgentShell status="Fixture" onNewThread={() => {}}>
              {chat}
            </UserFacingAgentShell>
          </div>
        )}
      </CopilotKit>
    </I18nProvider>
  );
}

const meta = {
  title: "Agent/OwnedAssistant",
  component: OwnedAssistantFixture,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof OwnedAssistantFixture>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OwnedAssistantSidebar: Story = {};
export const OwnedAssistantPage: Story = { args: { page: true } };

export const WriteApprovalSidebar: Story = { args: { write: true } };
export const WriteApprovalPage: Story = { args: { write: true, page: true } };
