import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { upstreamPath, upstreamRequestFor } from "./auth-service-proxy";

describe("upstreamRequestFor", () => {
  it("uses https for an https auth service origin", () => {
    expect(upstreamRequestFor("https:")).toBe(httpsRequest);
  });

  it("uses http for an http auth service origin", () => {
    expect(upstreamRequestFor("http:")).toBe(httpRequest);
  });
});

describe("upstreamPath", () => {
  it("keeps the account path bare", () => {
    expect(upstreamPath("/v1/account", undefined, "")).toBe("/v1/account");
  });

  it("appends encoded workspace path segments and the query", () => {
    expect(upstreamPath("/v1/workspaces", ["a b", "archive"], "?x=1")).toBe(
      "/v1/workspaces/a%20b/archive?x=1",
    );
  });
});

function listen(server: Server): Promise<number> {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        throw new Error("The test server has no port.");
      }
      resolve(address.port);
    });
  });
}

describe("proxyAuthServiceAccount", () => {
  const servers: Server[] = [];

  afterEach(() => {
    for (const server of servers.splice(0)) server.close();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("forwards DELETE to /v1/account with the caller token and the service key", async () => {
    const seen: {
      method?: string;
      url?: string;
      headers?: IncomingMessage["headers"];
    } = {};
    const upstream = createServer((request, response) => {
      seen.method = request.method;
      seen.url = request.url;
      seen.headers = request.headers;
      response.writeHead(204).end();
    });
    servers.push(upstream);
    const upstreamPort = await listen(upstream);
    vi.stubEnv("AUTH_SERVICE_ORIGIN", `http://127.0.0.1:${upstreamPort}`);
    vi.stubEnv("AUTH_SERVICE_API_KEY", "service-key");
    vi.resetModules();
    const { proxyAuthServiceAccount } = await import("./auth-service-proxy");

    const front = createServer(
      (request: IncomingMessage, response: ServerResponse) => {
        void proxyAuthServiceAccount(
          Object.assign(request, { query: {} }),
          response,
        );
      },
    );
    servers.push(front);
    const frontPort = await listen(front);

    const result = await fetch(`http://127.0.0.1:${frontPort}/`, {
      headers: { authorization: "Bearer caller-token" },
      method: "DELETE",
    });

    expect(result.status).toBe(204);
    expect(seen.method).toBe("DELETE");
    expect(seen.url).toBe("/v1/account");
    expect(seen.headers?.authorization).toBe("Bearer caller-token");
    expect(seen.headers?.["x-auth-service-key"]).toBe("service-key");
  }, 60_000);
});
