import type { ReactNode } from "react";
import { useTranslation } from "../../i18n";
import { MCP_AUTHORIZATION_COPY } from "./copy/mcp-authorization-copy";
import "./styles/mcp-authorization-frame.css";

export function McpAuthorizationFrame({ children }: { children: ReactNode }) {
  const { locale } = useTranslation();
  const copy = MCP_AUTHORIZATION_COPY[locale];
  return (
    <main
      className="mcp-authorization-page"
      aria-labelledby="mcp-authorization-title"
    >
      <header className="mcp-authorization-masthead">
        <span>{copy.brand}</span>
        <span className="mcp-authorization-label">{copy.approveLabel}</span>
      </header>
      <div className="mcp-authorization-rule" aria-hidden="true" />
      {children}
    </main>
  );
}
