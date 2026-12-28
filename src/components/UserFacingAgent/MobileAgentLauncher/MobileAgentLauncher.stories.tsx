import type { Meta, StoryObj } from "@storybook/react-vite";
import { MobileAgentLauncher } from "../mobile-launcher/MobileAgentLauncher";

const meta = {
  title: "Agent/MobileAgentLauncher",
  component: MobileAgentLauncher,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MobileAgentLauncher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { onOpen: () => undefined },
};
