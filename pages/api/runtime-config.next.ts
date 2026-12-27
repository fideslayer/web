import type { NextApiRequest, NextApiResponse } from "next";
import { publicAuthServiceOrigin } from "../../src/auth-service/auth-service-origin";

// Public browser settings. Only the auth-service origin is exposed; no customer registry data passes here.
export default function runtimeConfig(
  _: NextApiRequest,
  response: NextApiResponse,
) {
  // AUTH_SERVICE_PUBLIC_ORIGIN wins over AUTH_SERVICE_ORIGIN. publicAuthServiceOrigin returns "" when
  // the value is unset, unparsable or not https (plain http only for localhost or 127.0.0.1 outside production).
  const authServiceOrigin = publicAuthServiceOrigin(
    process.env.AUTH_SERVICE_PUBLIC_ORIGIN || process.env.AUTH_SERVICE_ORIGIN,
  );
  // Escape "<" so the value cannot close the script tag.
  const value = JSON.stringify(authServiceOrigin).replace(/</g, "\\u003c");
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "text/javascript; charset=utf-8");
  response
    .status(200)
    .send(`globalThis.__AUTH_SERVICE_BASE_URL__ = ${value};\n`);
}
