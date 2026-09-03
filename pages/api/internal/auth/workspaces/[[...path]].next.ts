import type { NextApiRequest, NextApiResponse } from "next";
import { proxyAuthServiceWorkspaces } from "../../../../../src/server/auth-service-workspaces-proxy";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function authServiceWorkspacesProxy(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  try {
    await proxyAuthServiceWorkspaces(request, response);
  } catch {
    if (!response.headersSent) {
      response.status(502).json({ error: "auth_service_unavailable" });
    }
  }
}
