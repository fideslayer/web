import type { NextApiRequest, NextApiResponse } from "next";
import { buildAuthorizationServerMetadata } from "../../src/auth/authorization-server-metadata/oauth-authorization-server-metadata";

export default async function authorizationServerMetadata(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  const scheme = request.headers["x-forwarded-proto"] ?? "http";
  const host = request.headers.host ?? "localhost";
  const issuer = `${scheme}://${host}`;

  response.setHeader("Cache-Control", "no-store");
  const metadata = await buildAuthorizationServerMetadata({
    issuer,
    env: process.env,
  });
  if (!metadata) {
    response.status(503).json({ error: "temporarily_unavailable" });
    return;
  }
  response.status(200).json(metadata);
}
