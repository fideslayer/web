import { ArrowRight } from "lucide-react";
import {
  gatewayOrigin,
  sendDecision,
  type AccessPreset,
  type AuthorizationRequest,
} from "../../auth/mcp-authorization/mcp-authorization-request";
import { useTranslation } from "../../i18n";
import { MCP_AUTHORIZATION_COPY } from "./copy/mcp-authorization-copy";

// The footer sends the decision to the gateway only. Allow and Deny are the only ways out.
export function McpAuthorizationFooter({
  preset,
  request,
}: {
  preset: AccessPreset;
  request: AuthorizationRequest;
}) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  const client = request.clientName;
  const note = client
    ? copy.footerNoteNamed.replace("{client}", client)
    : copy.footerNote;
  // Without a gateway origin sendDecision cannot send either decision, so both buttons stay disabled.
  const gatewayMissing = gatewayOrigin() === null;
  return (
    <footer className="mcp-authorization-footer">
      <p className="mcp-authorization-note">{note}</p>
      <button
        className="mcp-authorization-deny"
        disabled={gatewayMissing}
        onClick={() => sendDecision(request, "deny", preset)}
        type="button"
      >
        {copy.deny}
      </button>
      <button
        className="mcp-authorization-allow"
        disabled={gatewayMissing}
        onClick={() => sendDecision(request, "approve", preset)}
        type="button"
      >
        {copy.allow}
        <ArrowRight aria-hidden="true" size={16} />
      </button>
    </footer>
  );
}
