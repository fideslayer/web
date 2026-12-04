import { expect, test } from "vitest";
import { inboxProviders } from "./inbox-providers";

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
