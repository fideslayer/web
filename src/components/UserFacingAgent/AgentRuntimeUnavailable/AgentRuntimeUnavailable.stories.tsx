import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../../i18n";
import { AgentRuntimeUnavailable } from "./AgentRuntimeUnavailable";

const meta = {
  title: "Components/AgentRuntimeUnavailable",
  component: AgentRuntimeUnavailable,
  args: {
    onReconnect: () => {},
    status: "unavailable",
  },
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="en">
        <Story />
      </I18nProvider>
    ),
  ],
} satisfies Meta<typeof AgentRuntimeUnavailable>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unavailable: Story = {};

export const Reconnecting: Story = {
  args: {
    status: "connecting",
  },
};

export const NetworkError: Story = {
  args: {
    status: "network-error",
  },
};
