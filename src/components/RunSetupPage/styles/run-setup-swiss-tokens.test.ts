import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string): string =>
  readFileSync(join(__dirname, path), "utf8");

const receiptFiles = [
  "../run-setup-bundles-and-preview/run-setup.part-2.part-b.css",
  "./run-setup.part-3.css",
];

describe("run setup receipt and stepper Swiss tokens", () => {
  it("keeps the receipt state square", () => {
    expect(read(receiptFiles[0])).toMatch(
      /\.receipt-state \{[^}]*border-radius:\s*0;/,
    );
  });

  it("keeps the run phases square", () => {
    expect(read(receiptFiles[1])).toMatch(
      /\.run-phases \{[^}]*border-radius:\s*0;/,
    );
  });

  it("uses the Swiss rule token for the mobile stepper border", () => {
    expect(read(receiptFiles[1])).toMatch(
      /@media \(max-width: 47\.5rem\) \{(?:(?!@media)[\s\S])*\.setup-stepper li \{[^}]*solid var\(--fl-color-rule\)/,
    );
  });

  it("uses no legacy colour tokens in the receipt or stepper styles", () => {
    for (const file of receiptFiles) {
      const css = read(file);
      expect(css).not.toMatch(/--fl-color-text-(?:muted|default)\b/);
      expect(css).not.toMatch(/--fl-color-border-default\b/);
    }
  });
});
