import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import { describe, expect, it } from "vitest";
import { fidesVariantColors } from "./fides-swiss-theme";

const theme = mergeMantineTheme(DEFAULT_THEME, {});
const resolve = (variant: string, color?: string) =>
  fidesVariantColors({ variant, color, theme });

describe("Swiss variant colours", () => {
  it("draws the primary button as ink on paper", () => {
    expect(resolve("filled")).toMatchObject({
      background: "var(--fl-color-ink)",
      color: "var(--fl-color-paper)",
    });
  });

  it("maps a danger colour to the nogo role without a tinted fill", () => {
    expect(resolve("light", "red")).toMatchObject({
      background: "transparent",
      color: "var(--fl-color-nogo)",
    });
  });

  it("maps a numbered shade to the same role", () => {
    expect(resolve("filled", "red.9").background).toBe("var(--fl-color-nogo)");
  });
});
