import type { Meta, StoryObj } from "@storybook/react-vite";
import { FidesButton } from "./FidesButton";

const meta = {
  title: "UI/FidesButton",
  component: FidesButton,
  args: {
    children: "Create flow",
  },
} satisfies Meta<typeof FidesButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = {
  args: {
    variant: "default",
    children: "Cancel",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

export const Loading: Story = {
  args: {
    loading: true,
  },
};

export const Narrow: Story = {
  render: (args) => (
    <div style={{ maxWidth: 240 }}>
      <FidesButton {...args} fullWidth>
        Create a flow with a long translated label
      </FidesButton>
    </div>
  ),
};

export const Dark: Story = {
  parameters: {
    backgrounds: { default: "dark" },
  },
};
