import { NextResponse, type NextRequest } from "next/server";
import { resolveProxyTarget } from "./src/runtime/proxy-target";

/** Proxies API, agent runtime, OTLP and PostHog paths to origins read at request time. */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const target = resolveProxyTarget(pathname, search, process.env);
  if (target === undefined) return NextResponse.next();
  // Unconfigured OTLP is accepted and dropped so browsers see no error; PostHog stays 404.
  if (target === null) {
    return new NextResponse(null, {
      status: pathname.startsWith("/v1/traces") ? 204 : 404,
    });
  }
  return NextResponse.rewrite(new URL(target));
}

export const config = {
  matcher: [
    "/api/:path*",
    "/artifacts/:path*",
    "/v1/traces/:path*",
    "/ingest/:path*",
  ],
};
