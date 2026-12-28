import { lazy } from "react";

// Loaded on demand so the code screen and its Auth0 calls stay out of the first-load bundle.
export const LazyEmailCodeEntry = lazy(async () => {
  const { EmailCodeEntry } = await import("../email-code-entry/EmailCodeEntry");
  return { default: EmailCodeEntry };
});
