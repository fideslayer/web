// screenshot-policy: nonvisual-query-rewire
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import { evidence, flows } from "../../stories/sampleData";
import { partialEvidence } from "../../stories/partialEvidence";
import { runningEvidence } from "../../stories/runningEvidence";
import { ArchiveRunButton } from "./ArchiveRunButton";
import { RunDetail } from "./RunDetail";

const archivedEvidence = {
  ...evidence,
  run: {
    ...evidence.run,
    archived_at: "2026-07-26T10:00:00Z",
    id: "run-archived",
  },
};

const storyEvidence = {
  "Archived Evidence": archivedEvidence,
  "Loaded Evidence": evidence,
  "Live Progress": runningEvidence,
  "Partial Evidence": partialEvidence,
};

const meta = {
  title: "Components/RunDetail",
  component: RunDetail,
  decorators: [
    (Story, context) => {
      const isUnavailableEvidence = context.name === "Unavailable Evidence";
      const responseBody = JSON.stringify(
        Object.entries(storyEvidence).find(
          ([name]) => name === context.name,
        )?.[1] ?? evidence,
      );
      globalThis.fetch = async () =>
        new Response(isUnavailableEvidence ? "" : responseBody, {
          headers: { "content-type": "application/json" },
          status: isUnavailableEvidence ? 500 : 200,
        });

      return (
        <MemoryRouter>
          <Story />
        </MemoryRouter>
      );
    },
  ],
} satisfies Meta<typeof RunDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ArchiveActionArchiving: Story = {
  args: {
    flow: flows[1],
    onChanged: () => undefined,
    onDeleted: () => undefined,
    runId: "run-ready",
  },
  play: async ({ canvas, userEvent }) => {
    globalThis.fetch = () => new Promise<Response>(() => {});
    await userEvent.click(
      canvas.getByRole("button", { name: "Manual run actions" }),
    );
  },
  render: () => (
    <ArchiveRunButton
      archived={false}
      onChanged={() => undefined}
      onError={() => undefined}
      runId="run-ready"
    />
  ),
};

export const ArchivedEvidence: Story = {
  args: {
    runId: archivedEvidence.run.id,
    flow: flows[1],
    onChanged: () => undefined,
    onDeleted: () => undefined,
  },
};

export const LoadedEvidence: Story = {
  args: {
    runId: evidence.run.id,
    flow: flows[1],
    onChanged: () => undefined,
    onDeleted: () => undefined,
  },
};

export const LiveProgress: Story = {
  args: {
    runId: runningEvidence.run.id,
    flow: flows[0],
    onChanged: () => undefined,
    onDeleted: () => undefined,
  },
};

export const PartialEvidence: Story = {
  args: {
    runId: partialEvidence.run.id,
    flow: flows[1],
    onChanged: () => undefined,
    onDeleted: () => undefined,
  },
};

export const UnavailableEvidence: Story = {
  args: {
    runId: evidence.run.id,
    flow: flows[1],
    onChanged: () => undefined,
    onDeleted: () => undefined,
  },
};
