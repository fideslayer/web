import type { NextApiRequest, NextApiResponse } from "next";

export default function authorizationServerMetadata(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  const scheme = request.headers["x-forwarded-proto"] ?? "http";
  const host = request.headers.host ?? "localhost";
  const issuer = `${scheme}://${host}`;
  const domain =
    process.env.MCP_AUTH0_DOMAIN ?? process.env.VITE_AUTH0_DOMAIN ?? "";

  response.setHeader("Cache-Control", "no-store");
  response.status(200).json({
    authorization_endpoint: `${issuer}/oauth/mcp/authorize`,
    code_challenge_methods_supported: ["S256"],
    grant_types_supported: ["authorization_code"],
    issuer,
    registration_endpoint: `https://${domain}/oidc/register`,
    response_types_supported: ["code"],
    scopes_supported: [
      "openid",
      "profile",
      "email",
      "offline_access",
      "fideslayer:read",
      "fideslayer:write",
    ],
    token_endpoint: `https://${domain}/oauth/token`,
  });
}
