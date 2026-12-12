import type { Meta, StoryObj } from "@storybook/react-vite";
import { notifications, Notifications } from "@mantine/notifications";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { ComponentProps } from "react";
import { FlowForm } from "./FlowForm";

const meta = {
  title: "Components/FlowForm",
  component: FlowForm,
} satisfies Meta<typeof FlowForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  render: (args) => <ReadyFlowForm {...args} />,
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

export const ReportsUnavailable: Story = {
  render: (args) => <UnavailableReportsFlowForm {...args} />,
  args: Ready.args,
};

function CreatedFlowForm(props: ComponentProps<typeof FlowForm>) {
  useEffect(() => {
    // The screenshot must not depend on when the toast auto-closes.
    notifications.show({
      color: "teal",
      message: "Flow created",
      autoClose: false,
    });
  }, []);

  return (
    <>
      <Notifications />
      <ReadyFlowForm {...props} />
    </>
  );
}

function SelectedReportFlowForm(props: ComponentProps<typeof FlowForm>) {
  const queryClient = useQueryClient();

  useEffect(() => {
    queryClient.setQueryDefaults(["reports", "Storefront"], {
      staleTime: Infinity,
    });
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

function ReadyFlowForm(props: ComponentProps<typeof FlowForm>) {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queryClient.setQueryDefaults(["reports", "Storefront"], {
      staleTime: Infinity,
    });
    queryClient.setQueryData(["reports", "Storefront"], []);
    setReady(true);
  }, [queryClient]);

  return ready ? <FlowForm {...props} /> : null;
}

function UnavailableReportsFlowForm(props: ComponentProps<typeof FlowForm>) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = () => Promise.reject(new Error("Reports unavailable"));
    setReady(true);

    return () => {
      globalThis.fetch = originalFetch;
    };
  }, []);

  return ready ? <FlowForm {...props} /> : null;
}

export const NoSystems: Story = {
  args: {
    onCreated: () => undefined,
    systemRecords: [],
  },
};
