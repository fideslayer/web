import type { Locale } from "../../../i18n/translation";
import type { McpAuthorizationCopy } from "./mcp-authorization-copy.en";
import { en } from "./mcp-authorization-copy.en";
import { es } from "./mcp-authorization-copy.es";
import { he } from "./mcp-authorization-copy.he";
import { hi } from "./mcp-authorization-copy.hi";

// Copy for the MCP approval screens. Only the lazy-loaded approval page imports this module,
// so these strings stay out of the shared bundle.
export const MCP_AUTHORIZATION_COPY: Record<Locale, McpAuthorizationCopy> = {
  en,
  es,
  he,
  hi,
};
