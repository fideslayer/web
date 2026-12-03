import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { describe, expect, it } from "vitest";
import { upstreamRequestFor } from "./auth-service-workspaces-proxy";

describe("upstreamRequestFor", () => {
  it("uses https for an https auth service origin", () => {
    expect(upstreamRequestFor("https:")).toBe(httpsRequest);
  });

  it("uses http for an http auth service origin", () => {
    expect(upstreamRequestFor("http:")).toBe(httpRequest);
  });
});
