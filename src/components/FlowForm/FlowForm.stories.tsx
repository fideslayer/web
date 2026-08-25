import type { Meta, StoryObj } from "@storybook/react-vite";
import { notifications, Notifications } from "@mantine/notifications";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { ComponentProps } from "react";
import { FlowForm } from "./FlowForm";

const meta = {
  title: "Components/FlowForm",
  component: FlowForm,
} satisfies Meta<typeof FlowForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    onCreated: () => undefined,
    selectedSystemId: "Storefront",
    systemRecords: [
      { id: "Storefront", name: "Storefront" },
      { id: "Help center", name: "Help center" },
    ],
  },
};

export const Created: Story = {
  render: (args) => <CreatedFlowForm {...args} />,
  args: Ready.args,
};

export const SelectedReport: Story = {
  render: (args) => <SelectedReportFlowForm {...args} />,
  args: { ...Ready.args, selectedReportId: "report-checkout" },
};

function CreatedFlowForm(props: ComponentProps<typeof FlowForm>) {
  useEffect(() => {
    notifications.show({ color: "teal", message: "Flow created" });
  }, []);

  return (
    <>
      <Notifications />
      <FlowForm {...props} />
    </>
  );
}

function SelectedReportFlowForm(props: ComponentProps<typeof FlowForm>) {
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.setQueryData(
      ["reports", "Storefront"],
      [
        {
          id: "report-checkout",
          system_id: "Storefront",
          name: "Checkout readiness",
          description: "Confirm payment and receipt evidence.",
          template: { blocks: [] },
          created_at: "2026-08-20T09:00:00Z",
          updated_at: "2026-08-20T09:00:00Z",
        },
      ],
    );
  }, [queryClient]);

  return <FlowForm {...props} />;
}

export const NoSystems: Story = {
  args: {
    onCreated: () => undefined,
    systemRecords: [],
  },
};
