import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router-dom";
import {
  ProductCards,
  type ProductCard,
} from "../product-action-results/AgentProductActionResults";

const cards: ProductCard[] = [
  {
    id: "payments-api",
    kind: "system",
    path: "/systems/payments-api",
    summary: "Production payment processing boundary",
    title: "Payments API",
  },
  {
    id: "run_42",
    kind: "run",
    path: "/systems/payments-api/runs/run_42",
    summary: "Validation run ready for review",
    title: "Release validation",
  },
  {
    id: "evidence_24",
    kind: "evidence",
    path: "/systems/payments-api/runs/run_42",
    summary: "Evidence captured for the release decision",
    title: "Release evidence",
  },
];

const meta = {
  title: "Agent/ProductActionResults",
  component: ProductCards,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ProductCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LinkedProductCards: Story = {
  args: { cards },
  render: (args) => (
    <MemoryRouter>
      <div style={{ maxWidth: 420 }}>
        <ProductCards {...args} />
      </div>
    </MemoryRouter>
  ),
};

export const Light: Story = {
  args: { cards },
  parameters: { colorScheme: "light" },
  render: (args) => (
    <MemoryRouter>
      <div style={{ maxWidth: 420 }}>
        <ProductCards {...args} />
      </div>
    </MemoryRouter>
  ),
};

export const Hebrew: Story = {
  args: { cards },
  parameters: { colorScheme: "light" },
  render: (args) => (
    <MemoryRouter>
      <div dir="rtl" style={{ maxWidth: 420 }}>
        <ProductCards {...args} />
      </div>
    </MemoryRouter>
  ),
};
