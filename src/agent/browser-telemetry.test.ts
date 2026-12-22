import { afterEach, expect, it, vi } from "vitest";
import { bestEffort } from "./browser-telemetry";

afterEach(() => vi.restoreAllMocks());

it("warns once with the error name only when telemetry throws", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  bestEffort(() => {
    throw new TypeError("secret detail");
  });
  expect(warn).toHaveBeenCalledExactlyOnceWith(
    "Browser telemetry dropped an event",
    { name: "TypeError" },
  );
});

it("stays silent when telemetry works", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  bestEffort(() => undefined);
  expect(warn).not.toHaveBeenCalled();
});
