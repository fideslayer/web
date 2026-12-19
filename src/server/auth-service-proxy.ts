import type { NextApiRequest } from "next";
import { request as httpRequest } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { request as httpsRequest } from "node:https";

const authServiceOrigin =
  process.env.AUTH_SERVICE_ORIGIN ?? "http://auth-service:8788";

export function upstreamPath(
  base: "/v1/account" | "/v1/workspaces",
  path: string[] | undefined,
  query: string,
): string {
  const suffix = path?.map(encodeURIComponent).join("/") ?? "";
  return `${base}${suffix ? `/${suffix}` : ""}${query}`;
}

export function upstreamRequestFor(
  protocol: string,
): typeof httpRequest | typeof httpsRequest {
  return protocol === "https:" ? httpsRequest : httpRequest;
}

type ProxyRequest = IncomingMessage & { query: NextApiRequest["query"] };

function forwardedHeaders(request: ProxyRequest): Record<string, string> {
  const headers: Record<string, string> = {};
  const authorization = request.headers.authorization;
  const contentType = request.headers["content-type"];
  const apiKey = process.env.AUTH_SERVICE_API_KEY;

  if (authorization) headers.authorization = authorization;
  if (typeof contentType === "string") headers["content-type"] = contentType;
  if (apiKey) headers["x-auth-service-key"] = apiKey;

  return headers;
}

function proxyAuthService(
  request: ProxyRequest,
  response: ServerResponse,
  base: "/v1/account" | "/v1/workspaces",
): Promise<void> {
  const upstream = new URL(authServiceOrigin);
  const path = Array.isArray(request.query.path)
    ? request.query.path
    : undefined;
  const queryEntries = Object.entries(request.query).flatMap(
    ([name, value]) => {
      if (name === "path") return [];
      return (Array.isArray(value) ? value : [value])
        .filter((item): item is string => typeof item === "string")
        .map((item): [string, string] => [name, item]);
    },
  );
  const query = new URLSearchParams(queryEntries).toString();
  const requestPath = upstreamPath(base, path, query ? `?${query}` : "");

  return new Promise((resolve, reject) => {
    const upstreamResponse = upstreamRequestFor(upstream.protocol)(
      {
        headers: forwardedHeaders(request),
        hostname: upstream.hostname,
        method: request.method,
        path: requestPath,
        port: upstream.port || undefined,
        protocol: upstream.protocol,
      },
      (result) => {
        response.writeHead(result.statusCode ?? 502, result.headers);
        result.pipe(response);
        result.on("end", resolve);
      },
    );

    upstreamResponse.on("error", reject);
    request.pipe(upstreamResponse);
  });
}

export function proxyAuthServiceWorkspaces(
  request: ProxyRequest,
  response: ServerResponse,
): Promise<void> {
  return proxyAuthService(request, response, "/v1/workspaces");
}

export function proxyAuthServiceAccount(
  request: ProxyRequest,
  response: ServerResponse,
): Promise<void> {
  return proxyAuthService(request, response, "/v1/account");
}
