import type { Meta, StoryObj } from "@storybook/react-vite";
import { evidence } from "../../stories/mockData";
import { partialEvidence } from "../../stories/partialEvidence";
import { RunDetail } from "./RunDetail";

const meta = {
  title: "Components/RunDetail",
  component: RunDetail,
  decorators: [
    (Story, context) => {
      const responseBody = JSON.stringify(context.id.endsWith("--partial-evidence") ? partialEvidence : evidence);
      globalThis.fetch = async () =>
        new Response(responseBody, {
          headers: { "content-type": "application/json" },
          status: 200,
        });

      return <Story />;
    },
  ],
} satisfies Meta<typeof RunDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LoadedEvidence: Story = {
  args: {
    runId: evidence.run.id,
    onChanged: () => undefined,
  },
};

export const PartialEvidence: Story = {
  args: {
    runId: partialEvidence.run.id,
    onChanged: () => undefined,
  },
};
