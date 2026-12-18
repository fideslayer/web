import { describe, expect, it } from "vitest";
import { formatClock } from "./evidence-describe";

describe("formatClock", () => {
  it("formats milliseconds as m:ss", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(33_900)).toBe("0:33");
    expect(formatClock(125_000)).toBe("2:05");
  });
});
