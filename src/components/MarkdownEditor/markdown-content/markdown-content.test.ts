import { describe, expect, it } from "vitest";
import { normalizeMarkdown } from "./markdown-content";

describe("normalizeMarkdown", () => {
  it("preserves Markdown syntax while normalizing line endings for persistence", () => {
    expect(
      normalizeMarkdown("# Release\r\n\r\n- [x] verified\r\n\r\n**Ship it**"),
    ).toBe("# Release\n\n- [x] verified\n\n**Ship it**");
  });
});
