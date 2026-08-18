import { describe, expect, it } from "vitest";
import { parseWorkspaceTransfer } from "./workspaceImportTransfer";

const transfer = (overrides: Record<string, unknown> = {}) => ({
  version: 2,
  systems: [
    {
      name: "  Storefront  ",
      flows: [{ name: "  Checkout  ", skill: "  Complete checkout  " }],
      environments: {
        "  staging  ": { prompt: "  Use staging  " },
      },
      ...overrides,
    },
  ],
});

describe("parseWorkspaceTransfer", () => {
  it("normalizes the fields Registry trims before apply", () => {
    expect(parseWorkspaceTransfer(transfer())).toEqual({
      version: 2,
      systems: [
        {
          name: "Storefront",
          flows: [{ name: "Checkout", skill: "Complete checkout" }],
          environments: { staging: { prompt: "Use staging" } },
        },
      ],
    });
  });

  it.each([
    { name: "   " },
    { flows: [{ name: "Checkout", skill: "   " }] },
    { environments: { staging: { prompt: "   " } } },
    { environments: { "   ": { prompt: "Use staging" } } },
  ])("rejects invalid Registry import fields", (invalidSystem) => {
    expect(() => parseWorkspaceTransfer(transfer(invalidSystem))).toThrow(
      "Choose a Registry version 2 workspace export.",
    );
  });
});
