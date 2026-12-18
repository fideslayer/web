import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { I18nProvider } from "../../i18n";
import { MissReportForm } from "./MissReportForm";

const meta = {
  title: "Components/MissReportForm",
  component: MissReportForm,
  parameters: { colorScheme: "light" },
  args: { onSubmit: () => undefined, onCancel: () => undefined },
} satisfies Meta<typeof MissReportForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const PrefilledFromVerdict: Story = {
  args: {
    initial: {
      area_kind: "email",
      description: "Gmail turns addresses in the invite email into blue links.",
      pr_number: 263,
    },
  },
};

export const Dark: Story = {
  ...PrefilledFromVerdict,
  parameters: { colorScheme: "dark" },
};

// The preview wraps stories in English; this decorator switches the text to Hebrew, right to left.
export const Hebrew: Story = {
  ...PrefilledFromVerdict,
  decorators: [
    (Story) => (
      <I18nProvider initialLocale="he">
        <div dir="rtl">
          <Story />
        </div>
      </I18nProvider>
    ),
  ],
};

// Submit with nothing written: the error shows as text and the field keeps the focus ring.
export const EmptySubmitError: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Review the miss" }),
    );
  },
};

// Tab to the Review the miss button, as a keyboard user does, so its focus ring shows.
const tabToSubmit = async () => {
  for (let i = 0; i < 4; i += 1) await userEvent.tab();
};

export const FocusedSubmit: Story = {
  ...PrefilledFromVerdict,
  play: tabToSubmit,
};

export const FocusedSubmitDark: Story = {
  ...PrefilledFromVerdict,
  parameters: { colorScheme: "dark" },
  play: tabToSubmit,
};
