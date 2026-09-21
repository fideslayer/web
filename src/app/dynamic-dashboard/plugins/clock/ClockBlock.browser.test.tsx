import { createRoot } from "react-dom/client";
import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { I18nProvider } from "../../../../i18n";
import { ClockBlock } from "./ClockBlock";

let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement | undefined;
afterEach(() => {
  act(() => {
    root?.unmount();
  });
  container?.remove();
  vi.useRealTimers();
});
test("ticks real date formatting in the configured timezone, stays quiet and cleans up", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-15T12:34:56Z"));
  const before = vi.getTimerCount();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  act(() => {
    root?.render(
      <I18nProvider initialLocale="en">
        <ClockBlock timeZone="America/New_York" />
      </I18nProvider>,
    );
  });
  const time = container.querySelector("time");
  expect(time?.textContent).toBe(
    new Intl.DateTimeFormat("en", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "America/New_York",
    }).format(new Date()),
  );
  expect(time?.dateTime).toBe("2026-01-15T12:34:56.000Z");
  const date = container.querySelector(".dashboard-clock-date");
  expect(date?.textContent).toBe(
    new Intl.DateTimeFormat("en", {
      dateStyle: "long",
      timeZone: "America/New_York",
    }).format(new Date()),
  );
  expect(time?.getAttribute("aria-label")).toBe(
    `${date?.textContent}, ${time?.textContent} · America/New_York`,
  );
  expect(time?.closest("[aria-live]")?.getAttribute("aria-live")).toBe("off");
  expect(vi.getTimerCount()).toBe(before + 1);
  act(() => {
    vi.advanceTimersByTime(1000);
  });
  expect(time?.dateTime).toBe("2026-01-15T12:34:57.000Z");
  expect(date?.textContent).toBe(
    new Intl.DateTimeFormat("en", {
      dateStyle: "long",
      timeZone: "America/New_York",
    }).format(new Date()),
  );
  act(() => {
    root?.render(
      <I18nProvider initialLocale="en">
        <ClockBlock timeZone="Asia/Tokyo" />
      </I18nProvider>,
    );
  });
  expect(time?.textContent).toContain("09:34:57");
  expect(date?.textContent).toBe(
    new Intl.DateTimeFormat("en", {
      dateStyle: "long",
      timeZone: "Asia/Tokyo",
    }).format(new Date()),
  );
  expect(vi.getTimerCount()).toBe(before + 1);
  act(() => {
    root?.unmount();
  });
  root = undefined;
  expect(vi.getTimerCount()).toBe(before);
});
