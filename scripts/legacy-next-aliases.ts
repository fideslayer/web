import { fileURLToPath } from "node:url";
// Only Vite-based legacy/test entry points import these aliases. Next uses its own APIs.
export const legacyNextAliases = {
  "next/link": fileURLToPath(
    new URL("../src/legacy/next-link.tsx", import.meta.url),
  ),
  "next/navigation": fileURLToPath(
    new URL("../src/legacy/next-navigation.ts", import.meta.url),
  ),
};
