import { DEFAULT_THEME, mergeMantineTheme } from "@mantine/core";
import { describe, expect, it } from "vitest";
import { fidesControlDefaults, fidesVariantColors } from "./fides-swiss-theme";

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

  it("gives every variant a visible hover", () => {
    for (const variant of ["light", "outline", "subtle", "transparent"]) {
      expect(resolve(variant).hover).toContain("var(--fl-color-ink) 8%");
    }
    expect(resolve("filled", "red").hover).not.toBe(
      resolve("filled", "red").background,
    );
  });

  it("maps a numbered shade to the same role", () => {
    expect(resolve("filled", "red.9").background).toBe("var(--fl-color-nogo)");
  });

  it("underlines links at rest, since they share the text colour", () => {
    expect(fidesControlDefaults.Anchor.defaultProps).toMatchObject({
      underline: "always",
    });
  });
});
