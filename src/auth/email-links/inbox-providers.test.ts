import { expect, test } from "vitest";
import { detectInboxProvider, inboxProviders } from "./inbox-providers";

test("lists inbox providers in popularity order", () => {
  expect(inboxProviders.map((p) => p.name)).toEqual([
    "Gmail",
    "Outlook",
    "Yahoo Mail",
    "iCloud Mail",
    "Proton Mail",
  ]);
});

test("every provider url parses and uses https", () => {
  for (const provider of inboxProviders) {
    expect(new URL(provider.url).protocol).toBe("https:");
  }
});

test("detects the inbox from the email domain", () => {
  expect(detectInboxProvider("dev@Gmail.com")?.name).toBe("Gmail");
  expect(detectInboxProvider("dev@hotmail.com")?.name).toBe("Outlook");
  expect(detectInboxProvider("dev@acme.dev")).toBeUndefined();
});
