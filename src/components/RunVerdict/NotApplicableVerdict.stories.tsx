import type { Meta, StoryObj } from "@storybook/react-vite";
import { userEvent, within } from "storybook/test";
import { NotApplicableVerdict } from "./NotApplicableVerdict";

const longReason =
  "No Flow covers the changed files. This pull request changes 6 files: README.md, CHANGELOG.md, docs/onboarding.md, docs/images/checkout-step-2.png, .github/CODEOWNERS and .editorconfig. Each Flow tests the running web app through its pages and API. None of the changed files is loaded by the app at build or run time, so no Flow can pass or fail because of this change. I checked the build output for this commit. The bundle hash is the same as on main. This reason applies to this commit only.";

const meta = {
  title: "Components/NotApplicableVerdict",
  component: NotApplicableVerdict,
  args: {
    repository: "acme/shop",
    pr: "718",
    sha: "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f80910",
    pullRequestUrl: "https://github.com/acme/shop/pull/718",
    reason: "Docs only. No Flow covers documentation.",
  },
} satisfies Meta<typeof NotApplicableVerdict>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShortReason: Story = {};

export const LongTitleClamped: Story = {
  args: {
    reason:
      "This pull request changes only generated lock files and vendored dependency snapshots under the vendor directory, and none of them is loaded by any Flow at build time or run time, so no Flow can be affected by it.",
  },
};

export const LongReasonCollapsed: Story = {
  args: { reason: longReason },
};

export const LongReasonExpanded: Story = {
  args: { reason: longReason },
  play: async ({ canvasElement }) => {
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Show full reason" }),
    );
  },
};

export const Hebrew: Story = {
  args: {
    reason: "ה-Pull Request משנה רק קבצי Markdown, ואין Flow שמכסה תיעוד.",
  },
  parameters: { locale: "he" },
};
