import type { Meta, StoryObj } from "@storybook/react-vite";
import { evidence } from "../../stories/mockData";
import { RunDetail } from "./RunDetail";

const meta = {
  title: "Components/RunDetail",
  component: RunDetail,
  decorators: [
    (Story) => {
      const responseBody = JSON.stringify(evidence);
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
