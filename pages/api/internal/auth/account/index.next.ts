import type { NextApiRequest, NextApiResponse } from "next";
import { proxyAuthServiceAccount } from "../../../../../src/server/auth-service-proxy";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function authServiceAccountProxy(
  request: NextApiRequest,
  response: NextApiResponse,
) {
  try {
    await proxyAuthServiceAccount(request, response);
  } catch (error) {
    console.error(
      "auth service account proxy failed",
      error instanceof Error ? error.message : error,
    );
    if (!response.headersSent) {
      response.status(502).json({ error: "auth_service_unavailable" });
    }
  }
}
