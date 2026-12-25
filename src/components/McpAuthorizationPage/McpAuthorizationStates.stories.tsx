import type { Meta, StoryObj } from "@storybook/react-vite";
import { I18nProvider } from "../../i18n";
import {
  McpInvalidRequest,
  McpNoWorkspace,
  McpRequestExpired,
} from "./McpAuthorizationStates";
import { MemoryRouter } from "react-router-dom";

const meta = {
  title: "Auth/McpAuthorizationStates",
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  component: McpInvalidRequest,
} satisfies Meta<typeof McpInvalidRequest>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InvalidRequest: Story = {};

export const InvalidRequestHebrew: Story = {
  parameters: { locale: "he" },
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <Story />
      </I18nProvider>
    ),
  ],
};

export const NoWorkspace: Story = {
  render: () => <McpNoWorkspace userId="user-dana" />,
};

export const RequestExpired: Story = {
  render: () => <McpRequestExpired />,
};
